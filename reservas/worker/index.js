const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}})
const invalid=()=>json({error:'Revisa los datos y las fechas.'},400)
function validDate(s){
 return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s)
}
async function api(req,db,path){
 if(req.method!=='POST'||req.headers.get('content-type')!=='application/json')return invalid()
 const data=await req.json().catch(()=>null)
 if(!data)return invalid()
 const {arrival,departure,guests,holder,email,room,token}=data
 if(path==='/api/cancel'||path==='/api/find'){
  if(typeof token!=='string'||!/^[a-f0-9-]{36}$/.test(token))return invalid()
  const record=await db.prepare((path==='/api/find'?'SELECT room,arrival,departure,guests FROM bookings WHERE token=?':'DELETE FROM bookings WHERE token=? RETURNING room')).bind(token).first()
  return record?json(record):json({error:'Código no encontrado o reserva cancelada.'},404)
 }
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Bogota'}).format(new Date())
 if(!validDate(arrival)||!validDate(departure)||arrival<today||departure<=arrival||!Number.isInteger(guests)||guests<1||guests>2)return invalid()
 if(path==='/api/check'){
  const rows=await db.prepare('SELECT DISTINCT room FROM bookings WHERE arrival < ? AND departure > ?').bind(departure,arrival).all()
  return json({busy:rows.results.map(x=>x.room)})
 }
 if(path!=='/api/book'||!Number.isInteger(room)||room<1||room>6||typeof holder!=='string'||!holder.trim()||holder.length>90||typeof email!=='string'||email.length>180||!/^\S+@\S+\.\S+$/.test(email))return invalid()
 const id=crypto.randomUUID()
 // A single SQLite write serializes the overlap check and insert.
 const row=await db.prepare('INSERT INTO bookings(token,room,arrival,departure,guests,holder,email) SELECT ?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM bookings WHERE room=? AND arrival < ? AND departure > ?) RETURNING token').bind(id,room,arrival,departure,guests,holder.trim(),email,room,departure,arrival).first()
 return row?json(row,201):json({error:'Otra persona reservó esas fechas. Elige otra habitación.'},409)
}
export default {async fetch(req,env){
 const path=new URL(req.url).pathname
 if(path.startsWith('/api/')){
  try{return await api(req,env.DB,path)}catch{return json({error:'Error de conexión con el registro. Vuelve a consultar.'},503)}
 }
 if(Object.hasOwn(files,path)){
  const [type,body]=files[path]
  return new Response(Uint8Array.from(atob(body),c=>c.charCodeAt(0)),{headers:{'content-type':type,'cache-control':type.startsWith('image')?'public,max-age=3600':'no-cache'}})
 }
 return new Response('No encontrado',{status:404})
}}
