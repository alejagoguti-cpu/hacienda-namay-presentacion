import http from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync,statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import worker from './worker/index.js'
import {homedir} from 'node:os'
const root=fileURLToPath(new URL('.',import.meta.url))
const db=new DatabaseSync(join(homedir(),'namay-pruebas.sqlite'))
if(!db.prepare("SELECT 1 FROM sqlite_master WHERE name='bookings'").get())db.exec(readFileSync(join(root,'drizzle/0001_bookings.sql'),'utf8'))
const DB={prepare(sql){return {bind(...args){return {first:()=>db.prepare(sql).get(...args),all:()=>({results:db.prepare(sql).all(...args)})}}}}}
http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost:8787')
  if(url.pathname.startsWith('/api/')){
   const request=new Request(url,{method:req.method,headers:req.headers,...req.method==='POST'?{body:req,duplex:'half'}:{}})
   const reply=await worker.fetch(request,{DB})
   res.writeHead(reply.status,Object.fromEntries(reply.headers))
   return res.end(await reply.text())
  }
  const f=url.pathname==='/'?'index.html':url.pathname.slice(1)
  if(!/^(index\.html|pitch\.css|src\/[\w-]+\.js|img\/[\w/-]+\.(jpg|webp))$/.test(f))throw Error()
  const path=join(root,['index.html','pitch.css','src/pitch.js'].includes(f)?'web':'../docs',f)
  const body=readFileSync(path)
  res.setHeader('Content-Type',{html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',jpg:'image/jpeg'}[f.split('.').pop()])
  res.end(body)
 }catch{res.writeHead(404);res.end()}
}).listen(8787,'127.0.0.1',()=>console.log('http://127.0.0.1:8787'))
