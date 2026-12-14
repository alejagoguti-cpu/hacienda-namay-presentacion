import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import worker from './worker/index.js'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync(new URL('drizzle/0001_bookings.sql',import.meta.url),'utf8'))
const DB={prepare(sql){return {bind(...args){return {first:()=>db.prepare(sql).get(...args),all:()=>({results:db.prepare(sql).all(...args)})}}}}}
const data={room:5,arrival:'2098-05-10',departure:'2098-05-13',holder:'Test',email:'test@example.com',guests:2}
const send=(path,d=data)=>worker.fetch(new Request('https://site/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}),{DB})
const r=await Promise.all(Array.from({length:15},()=>send('book')))
assert.equal(r.filter(x=>x.status===201).length,1)
assert.equal(r.filter(x=>x.status===409).length,14)
const key=await r.find(x=>x.status===201).json()
assert.deepEqual((await (await send('check')).json()).busy,[5])
assert.equal((await send('book',{...data,arrival:'2098-05-09',departure:'2098-05-11'})).status,409)
assert.equal((await send('book',{...data,arrival:data.departure,departure:'2098-05-14'})).status,201)
assert.equal((await send('book',{...data,arrival:'2098-02-30'})).status,400)
assert.equal((await send('find',key)).status,200)
assert.equal((await send('cancel',key)).status,200)
assert.equal((await send('find',key)).status,404)
assert.equal((await send('book')).status,201)
console.log('OK')
