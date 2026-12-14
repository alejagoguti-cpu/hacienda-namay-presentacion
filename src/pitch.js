import { MOODS } from './mood-datos.js'
import { MATERIALES } from './materiales.js'
import layers from './capas.json' with {type:'json'}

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
function select(i){
  pins.forEach((p,j)=>p.setAttribute('aria-pressed',i===j))
  const [,,beds,location]=rooms[i]
  el('room').innerHTML=`<h3>Habitación ${number(i+1)}</h3><b>${beds===1?'Una cama':'Dos camas'} en planta</b><p>${location}</p>`
  el('result').textContent=''
  el('choose').onclick=()=>el('result').textContent='Elegiste la habitación '+number(i+1)+'. Puedes cambiar tu selección en la planta.'
}
pins.forEach((pin,i)=>pin.onclick=()=>select(i))
bind('filters',beds=>{
  pins.forEach((p,i)=>p.disabled=!!beds&&rooms[i][2]!==beds)
  select(beds?pins.findIndex(p=>!p.disabled):4)
})
el('filters').firstElementChild.click()
