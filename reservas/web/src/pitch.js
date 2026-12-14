import { MOODS } from './mood-datos.js'
import { MATERIALES } from './materiales.js'
import layers from './capas.js'

const el = id => document.getElementById(id)
const number = n => String(n).padStart(2,'0')
function mark(id,index){
  Array.from(el(id).children).forEach((btn,i)=>btn.setAttribute('aria-pressed',i===index))
}
function bind(id,action){
  Array.from(el(id).children).forEach((btn,i)=>btn.onclick=()=>{mark(id,i);action(i)})
}
bind('light',i=>{
  const [file,text]=[
    ['habitacion-noche','Cae la tarde. La luz atraviesa el ratán y dibuja sombras sobre el barro.'],
    ['habitacion-dia','Al despertar, el verde de la ladera enmarca la cama.'],
    ['escritorio','Un arco de madera guarda un pequeño lugar para escribir.']
  ][i]
  const image=new Image()
  image.alt=text
  image.src='./img/renders/render-'+file+'.jpg'
  el('back').replaceChildren(image)
  el('caption').textContent=text
})
document.querySelector('input').oninput=e=>e.target.parentNode.style.setProperty('--pos',e.target.value+'%')

function mood(index){
  const {obj,paleta}=MOODS[index]
  const key=['hab','ban','rec'][index]
  el('story').textContent=[
    'El barro filtra la vista y la esterilla aporta textura al cabecero.',
    'La terracota pasa al baño. El metal dorado recoge la luz junto al lavamanos.',
    'La bienvenida empieza bajo pantallas de ratán, entre madera y plantas.'
  ][index]
  el('palette').innerHTML=paleta.map(color=>'<button aria-label="'+color+'" style="background:'+color+'"></button>').join('')
  bind('palette',i=>el('tone').textContent=paleta[i])
  el('tone').textContent='Toca un color para ver su código'
  const items=obj.map(o=>MATERIALES.find(m=>m.code===o.code)||{nombre:o.n,desc:o.d})
  el('board').innerHTML=obj.map((o,i)=>{
    const [x,y,r,b]=layers[key][i].b
    return `<button style="left:${(x-415)/11}%;top:${(y-110)/8.1}%;width:${(r-x)/11}%;height:${(b-y)/8.1}%;z-index:${o.z};animation-delay:${i*.022}s"><img src="./img/mood/capas/${key}-${i}.webp" alt="${items[i].nombre}"></button>`
  }).join('')
  let current
  function show(i){
    current=(i+items.length)%items.length
    const m=items[current]
    mark('board',current)
    el('card').innerHTML=`<h3>${m.nombre}</h3>${[m.desc,m.acabado,m.uso].filter(Boolean).join(' · ')}${m.url?`<br><a href="${m.url}" target="_blank" rel="noopener">Ver en ${m.proveedor} ↗</a>`:''}`
    el('count').textContent=number(current+1)+' / '+number(items.length)
  }
  bind('board',show)
  el('prev').onclick=()=>show(current-1)
  el('next').onclick=()=>show(current+1)
  show(0)
}
bind('tabs',mood)
el('tabs').firstElementChild.click()

// Centros en la planta a 1800 px, recortada desde (300,170).
const rooms=[
  [252,112,1,'Junto al extremo del corredor, cerca de la terraza con mesas.'],
  [200,256,2,'Entre las habitaciones 01 y 03, junto a una pequeña franja de vegetación.'],
  [184,410,2,'Frente a la plaza circular y junto a la cocineta.'],
  [277,651,2,'Al otro lado de la cocineta, donde el corredor gira hacia la zona de estar.'],
  [393,740,2,'La habitación tipo del recorrido, entre las habitaciones 04 y 06.'],
  [516,829,1,'En el extremo del ala, al lado de la zona de estar.']
]
el('plan').insertAdjacentHTML('beforeend',rooms.map(([x,y],i)=>`<button style="left:${x/6.5}%;top:${y/10}%" aria-label="Habitación ${i+1}">${number(i+1)}</button>`).join(''))
const pins=Array.from(el('plan').querySelectorAll('button'))
// El recorrido relaciona cada decisión con una pieza del tablero.
const scenes=[
  ['habitacion-dia',[
    [18,39,'Luz filtrada','La persiana permite graduar la luz junto al ventanal sin cerrar la vista al jardín.',4],
    [58,78,'Textiles claros','El tejido de la cama retoma los tonos claros del cielo y suaviza el contraste con el piso.',6],
    [91,28,'Un límite permeable','La celosía deja pasar luz entre la cama y el rincón de trabajo.',0]
  ]],
  ['escritorio',[
    [64,66,'Un lugar para escribir','El escritorio aprovecha el espacio detrás del cabecero. La división resguarda la cama de la luz de trabajo.',13],
    [70,23,'Luz sobre la mesa','Las luminarias cuelgan a distintas alturas para concentrar la luz sobre el escritorio.',3],
    [22,88,'La tierra bajo los pies','El piso en tonos cotto da continuidad al paso entre la ventana y el escritorio.',2]
  ]],
  ['habitacion-noche',[
    [74,55,'Un fondo más cálido','La pared terracota recoge la luz de las lámparas a cada lado de la cama.',11],
    [87,69,'La trama encendida','La fibra deja una sombra tejida sobre el muro. Explora la familia de luminarias que inspiró este efecto.',3],
    [64,37,'Sombras en relieve','Cada abertura del barro se lee de otra manera cuando la luz llega desde arriba.',0]
  ]]
]
let sceneIndex=0,detailIndex=0
const motion=matchMedia('(prefers-reduced-motion:no-preference)').matches
function detail(i){
  detailIndex=i
  const [x,y,title,description,item]=scenes[sceneIndex][1][i]
  mark('spots',i)
  el('feature').textContent=title
  el('reason').textContent=description
  if(motion) el('feature').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:350})
  el('match').onclick=()=>{
    el('tabs').firstElementChild.click()
    el('board').children[item].click()
    el('return').hidden=false
    el('board').scrollIntoView({block:'center'})
  }
}
bind('views',i=>{
  sceneIndex=i
  const [file,points]=scenes[i]
  el('view').src='./img/renders/render-'+file+'.jpg'
  if(motion) el('view').animate([{opacity:.45},{opacity:1}],{duration:500})
  el('spots').innerHTML=points.map(([x,y,title])=>`<button style="left:${x}%;top:${y}%" aria-label="${title}" title="${title}">+</button>`).join('')
  bind('spots',detail)
  detail(0)
})
el('views').firstElementChild.click()
el('advance').onclick=()=>{
  if(detailIndex===2) el('views').children[(sceneIndex+1)%3].click()
  else detail(detailIndex+1)
}
const links=Array.from(document.querySelectorAll('aside a'))
function progress(){
  el('progress').style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%'
  const current=links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<=innerHeight*.45).pop()
  links.forEach(a=>a.classList.toggle('active',a===current))
}
addEventListener('scroll',progress,{passive:true})
progress()
if(motion&&matchMedia('(hover:hover)').matches){
  for(const id of ['inicio','board']){
    const container=el(id)
    function move(x,y){
      if(id==='inicio') el('back').style.transform=`translate(${x*3}%,${y*3}%)`
      else Array.from(container.children).forEach((piece,i)=>{
        const depth=MOODS[[...el('tabs').children].findIndex(btn=>btn.getAttribute('aria-pressed')==='true')].obj[i].z
        piece.style.translate=`${x*depth*4}px ${y*depth*4}px`
      })
    }
    container.onpointermove=e=>{
      const rect=container.getBoundingClientRect()
      move((e.clientX-rect.left)/rect.width-.5,(e.clientY-rect.top)/rect.height-.5)
    }
    container.onpointerleave=()=>move(0,0)
  }
}

const layerText=[
 ['Bajo la <i>cubierta.</i>','La habitación conserva su perímetro. Desliza para descubrir cómo cambia por dentro.'],
 ['Abrir la <i>luz.</i>','La cubierta se eleva. Aparecen el ventanal y el eje que une la entrada con el paisaje.'],
 ['Habitar el <i>centro.</i>','Al separar los muros se ve el mueble que organiza la habitación. De un lado queda la cama. Al otro, un escritorio resguardado.']
]
function explode(v){
 const stage=el('capas')
 stage.style.setProperty('--open',v)
 const [title,copy]=layerText[v<.28?0:v<.68?1:2]
 if(el('layerCopy').textContent!==copy){
   el('layerTitle').innerHTML=title
   el('layerCopy').textContent=copy
   if(motion)el('layerCopy').animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:450})
 }
 el('explode').value=v*100
}
function scrub(){
 const rect=el('capas').getBoundingClientRect()
 explode(Math.min(1,Math.max(0,-rect.top/(rect.height-innerHeight))))
 if(motion&&scrollY<innerHeight*1.5){
   el('back').style.scale=1+.18*scrollY/innerHeight
   document.querySelector('.intro').style.translate='0 '+scrollY*.22+'px'
 }
}
el('explode').oninput=e=>explode(+e.target.value/100)
addEventListener('scroll',scrub,{passive:true})
scrub()
if(motion){
 const reveals=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(!entry.isIntersecting)return
  entry.target.animate([{opacity:0,transform:'translateY(45px)'},{opacity:1,transform:'none'}],{duration:850,easing:'cubic-bezier(.22,1,.36,1)'})
  reveals.unobserve(entry.target)
 }))
 document.querySelectorAll('#cambio article,.compare,#materia h2,.tourHead,#photo,#estancia h2,.mapWrap').forEach(node=>reveals.observe(node))
}
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Bogota'}).format(new Date())
const plus=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10)
const dates=()=>({arrival:el('arrival').value,departure:el('departure').value,guests:+el('guests').value})
el('arrival').min=today
el('arrival').value=plus(today,1)
el('departure').value=plus(today,3)
let selected=4,filter=0,busy=null,revision=0
async function call(route,data){
 const response=await fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 const result=await response.json()
 if(!response.ok)throw Error(result.error||'No se pudo completar la solicitud.')
 return result
}
function refresh(){
 const options=[]
 pins.forEach((pin,i)=>{
  const occupied=busy?.includes(i+1)
  const match=[true,rooms[i][2]===1,rooms[i][2]===2,i===2||i===3,i===5][filter]
  pin.disabled=!busy||occupied||!match
  pin.textContent=occupied?'×':number(i+1)
  pin.classList.toggle('occupied',!!occupied)
  if(!pin.disabled)options.push(i)
 })
 if(!options.includes(selected))selected=options[0]
 pins.forEach((p,i)=>p.setAttribute('aria-pressed',i===selected))
 el('choose').disabled=selected===undefined
 el('room').replaceChildren()
 if(!busy)return
 const d=dates()
 const nights=(Date.parse(d.departure)-Date.parse(d.arrival))/86400000
 el('status').textContent=options.length+' de 6 disponibles · '+nights+(nights===1?' noche':' noches')
 if(selected===undefined){el('room').textContent='Prueba otras fechas u otra distribución.';return}
 const [,,beds,location]=rooms[selected]
 el('room').innerHTML='<h3>Habitación '+number(selected+1)+'</h3><b>'+(beds===1?'Una cama':'Dos camas')+'</b><p>'+location+'</p>'
}
async function check(){
 const id=++revision
 busy=null
 refresh()
 const d=dates()
 if(!d.arrival||d.arrival<today){el('status').textContent='Selecciona una llegada válida.';return}
 el('departure').min=plus(d.arrival,1)
 if(!d.departure||d.departure<=d.arrival){el('status').textContent='Elige una salida posterior a la llegada.';return}
 el('status').textContent='Consultando disponibilidad…'
 try{
  const result=await call('check',d)
  if(id===revision){busy=result.busy;refresh()}
 }catch{if(id===revision)el('status').textContent='No se pudo consultar. Vuelve a seleccionar las fechas.'}
}
pins.forEach((p,i)=>p.onclick=()=>{selected=i;refresh();if(innerWidth<851)el('room').scrollIntoView({block:'center'})})
bind('filters',i=>{filter=i;refresh()})
mark('filters',0)
for(const id of ['arrival','departure','guests'])el(id).onchange=()=>{
 if(id==='arrival'&&dates().arrival&&dates().arrival>=dates().departure)el('departure').value=plus(dates().arrival,1)
 check()
}
check()
const modal=el('modal')
let reservation,secret
function panel(mode,title,summary=''){
 for(const key of ['guestForm','lookup','ticket'])el(key).hidden=mode!==key
 el('heading').textContent=title
 el('summary').textContent=summary
 el('message').textContent=''
 if(!modal.open)modal.showModal()
}
const describe=d=>'Habitación '+number(d.room)+' · '+d.arrival+' → '+d.departure+' · '+d.guests+(d.guests===1?' huésped':' huéspedes')
el('choose').onclick=()=>{
 reservation={...dates(),room:selected+1}
 panel('guestForm','Revisa tu estancia',describe(reservation))
}
el('manage').onclick=()=>panel('lookup','Mi reserva')
el('close').onclick=()=>modal.close()
function ticket(data,token){
 secret=token
 panel('ticket','Reserva de prueba registrada',describe(data))
 el('ref').textContent=token
 el('code').value=token
 el('cancel').textContent='Cancelar reserva'
}
let pending=false
modal.oncancel=e=>{if(pending)e.preventDefault()}
async function submit(action){
 if(pending)return
 pending=true
 modal.querySelectorAll('button').forEach(b=>b.disabled=true)
 el('message').textContent='Procesando…'
 try{await action()}catch(e){el('message').textContent=e.message;check()}
 finally{pending=false;modal.querySelectorAll('button').forEach(b=>b.disabled=false)}
}
el('guestForm').onsubmit=e=>{
 e.preventDefault()
 const data=Object.fromEntries(new FormData(e.target))
 submit(async()=>{
  const result=await call('book',{...reservation,...data})
  ticket(reservation,result.token)
  el('guestForm').reset()
  check()
 })
}
el('lookup').onsubmit=e=>{
 e.preventDefault()
 const token=el('code').value.trim()
 submit(async()=>ticket(await call('find',{token}),token))
}
el('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(secret);el('message').textContent='Código copiado.'}
 catch{el('message').textContent='Selecciona y copia el código de arriba.'}
}
el('cancel').onclick=()=>{
 if(el('cancel').textContent!=='Confirmar cancelación'){el('cancel').textContent='Confirmar cancelación';return}
 submit(async()=>{
  await call('cancel',{token:secret})
  panel('done','Reserva cancelada','Las fechas volvieron a quedar libres.')
  el('code').value=''
  check()
 })
}
