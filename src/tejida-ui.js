// Capa de textos y piezas animadas de «Tierra tejida» (X = API que usan las frases del guion)
import CAPAS from './capas.json';
import { MOODS } from './mood-datos.js';
import { MATERIALES } from './materiales.js';

const f0 = (n) => Math.round(n).toLocaleString('es-CO');
const f1 = (n) => n.toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const em = (s) => s.replace(/\*(.+?)\*/g, '<em>$1</em>');
const estilo = (p = {}) => Object.entries(p).map(([k, v]) => `${k}:${typeof v === 'number' ? v + 'vw' : v}`).join(';');

export function crearX({ W, D, R, gsap }) {
  const tj = document.getElementById('tj');
  const X = { R: { rapido: false }, gsap, W, D, R, f0, f1 };
  const ent = (n, d = 0) => { if (X.R.rapido) return; gsap.from(n, { opacity: 0, y: 34, filter: 'blur(10px)', duration: 1.1, delay: d, ease: 'expo.out', clearProps: 'filter' }); };
  // crea (o devuelve si ya existe) una pieza en la capa
  const pieza = (id, html, pos, cls = '', d = 0, animar = true) => {
    let n = tj.querySelector(`[data-id="${id}"]`); if (n) return n;
    n = document.createElement('div'); n.dataset.id = id; n.className = cls; n.style.cssText = estilo(pos); n.innerHTML = html; tj.appendChild(n);
    if (animar) ent(n, d); return n;
  };
  const palabras = (n, d = 0.1) => { if (X.R.rapido) return; const t = n.querySelector('.tit'); if (!t) return;
    t.innerHTML = t.innerHTML.replace(/(<[^>]+>)|([^\s<]+)/g, (m, tag, w) => (tag ? tag : `<span class="w">${w}</span>`));
    gsap.from(t.querySelectorAll('.w'), { yPercent: 70, opacity: 0, rotate: 4, filter: 'blur(8px)', duration: 1, ease: 'expo.out', stagger: 0.05, delay: d, clearProps: 'filter' }); };

  X.limpiar = (rapido) => { pend.splice(0).forEach((d) => d.kill()); [...tj.children].forEach((n) => { if (rapido || X.R.rapido) return n.remove(); n.removeAttribute('data-id'); gsap.to(n, { opacity: 0, filter: 'blur(12px)', y: -20, duration: 0.45, ease: 'power2.in', onComplete: () => n.remove() }); }); };
  X.quitar = (id) => { const n = tj.querySelector(`[data-id="${id}"]`); if (!n) return; n.removeAttribute('data-id'); if (X.R.rapido) return n.remove(); gsap.to(n, { opacity: 0, duration: 0.4, onComplete: () => n.remove() }); };
  X.terminar = () => { for (let k = 0; k < 3; k++) gsap.globalTimeline.getChildren(true, true, false).forEach((t) => { const tg = t.targets?.() || []; if (!tg.length || tg.some((x) => x instanceof Element && (tj.contains(x) || x.id === 'tj'))) t.progress(1); }); };
  X.corte = () => { if (X.R.rapido) return; const c = document.createElement('div'); c.className = 'corte'; document.body.appendChild(c); gsap.fromTo(c, { opacity: 0.95 }, { opacity: 0, duration: 0.3, ease: 'power2.out', onComplete: () => c.remove() }); };
  X.temblor = () => { if (X.R.rapido) return; gsap.fromTo('#tj', { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1.2, 0.25)' }); };
  const pend = []; X.luego = (s, fn) => (X.R.rapido ? fn() : pend.push(gsap.delayedCall(s, fn)));

  // ---- tipografía
  X.mega = (id, txt, sub, cls = '') => { const old = tj.querySelector('.mega-w'); if (old && old.dataset.id !== id) old.remove();
    const n = pieza(id, `<div class="mega ${cls}">${txt}</div>${sub ? `<div class="mega-l">${sub}</div>` : ''}`, {}, 'mega-w', 0, false);
    if (!X.R.rapido) gsap.from(n.firstChild, { scale: 1.25, opacity: 0, filter: 'blur(24px)', duration: 0.9, ease: 'expo.out', clearProps: 'filter' }); return n; };
  X.titulo = (id, txt, o = {}) => { const n = pieza(id, `<div class="tit-w">${o.kick ? `<div class="kick">${o.kick}</div>` : ''}<div class="tit ${o.cls || ''}">${em(txt)}</div>${o.bajada ? `<div class="bajada">${em(o.bajada)}</div>` : ''}</div>`, o.pos || { left: '6vw', top: '30vh', width: '50vw' }, 'tit-w ' + (o.centro ? 'centro' : ''), 0, false);
    n.innerHTML = n.firstChild.innerHTML; palabras(n, o.delay || 0.05);
    if (!X.R.rapido) n.querySelectorAll('.kick,.bajada').forEach((k, j) => ent(k, 0.25 + j * 0.2)); return n; };
  X.tarjeta = (id, o) => pieza(id, `<div class="k">${o.k || ''}</div><div class="t">${em(o.t)}</div>${o.d ? `<div class="d">${o.d}</div>` : ''}${o.sw ? `<div class="sw">${o.sw.map((c) => `<i style="background:${c}"></i>`).join('')}</div>` : ''}${o.img ? `<img src="${o.img}" style="width:100%;margin-top:8px">` : ''}`, o.pos, 'tarjeta ' + (o.cls || ''), o.delay || 0);
  X.marcar = (id, cls, on = true) => tj.querySelector(`[data-id="${id}"]`)?.classList.toggle(cls, on);
  X.dato = (id, o) => { const n = pieza(id, `<div class="v">0<small>${o.suf || ''}</small></div><div class="l">${o.l}</div>${o.f ? `<div class="fuente" style="margin-top:8px">${o.f}</div>` : ''}`, o.pos, 'dato', o.delay || 0);
    const v = n.querySelector('.v').firstChild, c = { x: 0 }, fmt = (x) => x.toLocaleString('es-CO', { minimumFractionDigits: o.dec || 0, maximumFractionDigits: o.dec || 0 });
    if (X.R.rapido) v.textContent = fmt(o.v); else gsap.to(c, { x: o.v, duration: 1.8, delay: (o.delay || 0) + 0.2, ease: 'expo.out', onUpdate: () => (v.textContent = fmt(c.x)) }); return n; };
  X.lista = (id, o) => { const n = pieza(id, o.items.map((t, k) => `<div><span>${o.n ? o.n[k] : String(k + 1).padStart(2, '0')}</span>${em(t)}</div>`).join(''), o.pos, 'lista', 0, false);
    if (!X.R.rapido) gsap.from(n.children, { x: -40, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: o.stagger ?? 0.14, delay: o.delay || 0.1 }); return n; };
  X.foto = (id, o) => { const media = o.video ? `<video src="${o.video}" poster="${o.poster || ''}" autoplay muted loop playsinline></video>` : `<img src="${o.src}" alt="">`;
    const n = pieza(id, `${media}${o.cap ? `<figcaption>${o.cap}</figcaption>` : ''}`, o.pos, 'foto ' + (o.cls || ''), 0, false);
    if (!X.R.rapido) { gsap.from(n, { clipPath: 'inset(100% 0 0 0)', duration: 1.3, delay: o.delay || 0, ease: 'expo.inOut' }); gsap.from(n.firstChild, { scale: 1.25, duration: 4, delay: o.delay || 0, ease: 'power2.out' }); } return n; };
  X.pantalla = (id, src, cap) => { const n = pieza(id, `<figure class="foto"><img src="${src}" alt="">${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`, {}, 'pantalla', 0, false); tj.prepend(n);
    if (!X.R.rapido) { gsap.from(n, { opacity: 0, duration: 1.2 }); } gsap.fromTo(n.querySelector('img'), { scale: 1.12 }, { scale: 1, duration: 12, ease: 'none' }); return n; };

  // ---- piezas del guion
  X.perfiles = () => pieza('perf', `<div class="perfil" data-p="fam"><img src="./img/hoy/piscina.jpg" alt=""><div class="kick">Perfil 01</div><h3>Familias</h3><div class="nec"></div></div>
    <div class="perfil" data-p="par"><img src="./img/hoy/deck.jpg" alt=""><div class="kick">Perfil 02</div><h3>Parejas</h3><div class="nec"></div></div>`, {}, 'perfiles');
  X.necesidades = (p, items, d = 0) => { const c = tj.querySelector(`.perfil[data-p="${p}"] .nec`); if (!c || c.children.length) return; c.innerHTML = items.map((t) => `<span>${t}</span>`).join('');
    if (!X.R.rapido) gsap.from(c.children, { y: 20, opacity: 0, duration: 0.7, stagger: 0.18, delay: d, ease: 'expo.out' }); };
  X.materias = () => { const n = pieza('mat3', '<div class="t1">tierra</div><div class="t2">fibra</div><div class="t3">verde</div>', {}, 'materias', 0, false);
    if (!X.R.rapido) gsap.from(n.children, { yPercent: 80, opacity: 0, filter: 'blur(14px)', duration: 1.1, stagger: 0.32, ease: 'expo.out', clearProps: 'filter' }); return n; };
  X.tejido = () => { const H = [], V = []; for (let k = 0; k < 14; k++) H.push(`<line x1="0" x2="1600" y1="${60 + k * 60}" y2="${60 + k * 60}" stroke="#ff7444" stroke-width="2" opacity=".35"/>`); for (let k = 0; k < 24; k++) V.push(`<line y1="0" y2="900" x1="${40 + k * 66}" x2="${40 + k * 66}" stroke="#e6bd7a" stroke-width="2" opacity=".28"/>`);
    const n = pieza('tejido', `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${H.join('')}${V.join('')}</svg>`, {}, 'tejido', 0, false);
    n.querySelectorAll('line').forEach((l) => { const len = 1600; l.style.strokeDasharray = len; l.style.strokeDashoffset = X.R.rapido ? 0 : len; });
    if (!X.R.rapido) gsap.to(n.querySelectorAll('line'), { strokeDashoffset: 0, duration: 1.6, ease: 'expo.inOut', stagger: { each: 0.03, from: 'random' } }); return n; };
  X.venn = (id, pos) => { const c = (cx, cy, col, t) => `<circle cx="${cx}" cy="${cy}" r="120" fill="${col}" fill-opacity=".28" stroke="${col}" stroke-width="2"/><text x="${cx + (cx - 250) * 0.5}" y="${cy + (cy - 230) * 0.55}" text-anchor="middle" fill="${col}" style="font:800 26px Manrope;letter-spacing:-.04em">${t}</text>`;
    const n = pieza(id, `<svg viewBox="0 0 500 460" class="venn">${c(180, 190, '#ff7444', 'tierra')}${c(320, 190, '#e6bd7a', 'fibra')}${c(250, 310, '#a9c46c', 'verde')}<text x="250" y="236" text-anchor="middle" fill="#f2ece3" style="font:500 13px JetBrains Mono;letter-spacing:.2em">SISTEMA</text></svg>`, pos, '', 0, false);
    if (!X.R.rapido) gsap.from(n.querySelectorAll('circle'), { scale: 0, transformOrigin: '50% 50%', duration: 1.2, stagger: 0.25, ease: 'back.out(1.6)' }); return n; };
  X.compara = () => pieza('cmp', `
    <div class="lado"><figure class="foto"><img src="./img/revit/render-camarote.jpg" alt=""><figcaption>Habitación familiar</figcaption></figure><div><h4>Familia · <em>densidad</em></h4><div class="filas"><div><b>Organización</b>vertical: camarotes, almacenamiento integrado</div><div><b>Escala</b>mobiliario compacto y plegable</div><div><b>Habitabilidad</b>convivencia y privacidad graduada</div></div></div></div>
    <div class="lado"><figure class="foto"><img src="./img/renders/render-habitacion-noche.jpg" alt=""><figcaption>Habitación para parejas</figcaption></figure><div><h4>Pareja · <em>intimidad</em></h4><div class="filas"><div><b>Organización</b>más espacio para el descanso y el entorno</div><div><b>Escala</b>cama amplia, piezas de mayor formato</div><div><b>Habitabilidad</b>luz regulada, intimidad y vistas</div></div></div></div>`, {}, 'compara');
  X.comun = () => pieza('comun', 'Identidad material común · tierra · fibra · verde', {}, 'comun', 0.4);
  X.dianoche = (fase) => { const n = pieza('dn', `<figure class="foto d"><img src="./img/renders/render-habitacion-dia.jpg" alt=""></figure><figure class="foto n"><img src="./img/renders/render-habitacion-noche.jpg" alt=""></figure><i class="linea"></i><span class="et" style="left:5vw">Día · luz natural regulada</span><span class="et en" style="right:5vw;opacity:0">Noche · luz localizada</span>`, {}, 'dianoche', 0, false);
    if (fase === 'dia') { if (!X.R.rapido) gsap.from(n, { opacity: 0, duration: 1.2 }); gsap.fromTo(n.querySelector('.d img'), { scale: 1.1 }, { scale: 1, duration: 10, ease: 'none' }); }
    if (fase === 'noche') { const dur = X.R.rapido ? 0 : 3.2; gsap.to(n.querySelector('.n'), { clipPath: 'inset(0 0 0 0%)', duration: dur, ease: 'power2.inOut', delay: 0.6 }); gsap.to(n.querySelector('.linea'), { left: '0%', duration: dur, ease: 'power2.inOut', delay: 0.6, onComplete: () => gsap.to(n.querySelector('.linea'), { opacity: 0 }) }); gsap.to(n.querySelector('.en'), { opacity: 1, delay: dur + 0.6 }); }
    return n; };

  // moodboard: cada objeto de la lámina es una pieza con profundidad que flota y se puede tocar
  X.mood = (cual = 'hab') => {
    const M = MOODS.find((m) => m.id === { hab: 'habitacion', ban: 'bano', rec: 'recepcion' }[cual]), caps = CAPAS[cual];
    const OX = 450, OY = 150, BW = 950, BH = 720;
    const n = pieza('mood', `<div class="mesa"></div><div class="ficha"></div><div class="ayuda">Moodboard ${M.titulo} · toca una pieza</div>`, {}, 'mood', 0, false);
    const mesa = n.querySelector('.mesa'), s = Math.min((innerWidth * 0.6) / BW, (innerHeight * 0.72) / BH);
    mesa.style.transform = `translate(${innerWidth * 0.04}px,0) scale(${s})`;
    const info = (o) => { const m = o.code && MATERIALES.find((x) => x.code === o.code); return m ? { k: m.code + ' · ' + m.proveedor, t: m.nombre, d: `${m.acabado} · ${m.uso}`, sw: [m.color] } : { k: 'Referencia del moodboard', t: o.n, d: o.d }; };
    const pz = M.obj.map((o, k) => { const [x1, y1, x2, y2] = (caps[k] || { b: o.b }).b; const e = document.createElement('div'); e.className = 'pz';
      Object.assign(e.style, { left: x1 - OX - BW / 2 + 'px', top: y1 - OY - BH / 2 + 'px', width: x2 - x1 + 'px', height: y2 - y1 + 'px', transform: `translateZ(${(o.z || 1) * 40}px)` });
      e.innerHTML = `<img src="./img/mood/capas/${cual}-${k}.webp" alt="" draggable="false">`; mesa.appendChild(e);
      e.onclick = (ev) => { ev.stopPropagation(); const f = info(o), c = n.querySelector('.ficha'); c.innerHTML = `<div class="tarjeta on" style="width:100%"><div class="k">${f.k}</div><div class="t">${f.t}</div><div class="d">${f.d || ''}</div>${f.sw ? `<div class="sw"><i style="background:${f.sw[0]}"></i></div>` : ''}</div>`; gsap.from(c.firstChild, { y: 20, opacity: 0, duration: 0.6, ease: 'expo.out' }); gsap.fromTo(e, { z: (o.z || 1) * 40 }, { z: (o.z || 1) * 40 + 160, duration: 0.5, yoyo: true, repeat: 1, ease: 'power2.out' }); };
      return { e, o }; });
    if (!X.R.rapido) gsap.from(pz.map((p) => p.e), { z: -1800, opacity: 0, rotationY: () => gsap.utils.random(-50, 50), duration: 1.8, ease: 'expo.out', stagger: 0.08 });
    const rot = { x: 8, y: -14 }; const mov = (e) => { gsap.to(rot, { x: 10 - (e.clientY / innerHeight - 0.5) * 18, y: -14 + (e.clientX / innerWidth - 0.5) * 34, duration: 1.2, overwrite: true }); };
    addEventListener('pointermove', mov);
    const tick = () => { if (!n.isConnected) { removeEventListener('pointermove', mov); return gsap.ticker.remove(tick); } mesa.style.transform = `translate(${innerWidth * 0.04}px,0) scale(${s}) rotateX(${rot.x}deg) rotateY(${rot.y}deg)`; };
    gsap.ticker.add(tick); return n; };

  X.matriz = (esp = 'habitacion') => {
    const n = pieza('matriz', `<div class="tabs">${[['habitacion', 'Habitación'], ['bano', 'Baño'], ['recepcion', 'Recepción']].map(([k, t]) => `<button data-e="${k}">${t} · ${MATERIALES.filter((m) => m.espacio === k).length}</button>`).join('')}</div><div class="filas"></div>`, { left: '5vw', right: '5vw', top: '27vh', bottom: '9vh' }, 'matriz inter', 0.2);
    const pintar = (e) => { n.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.e === e)); const f = n.querySelector('.filas');
      f.innerHTML = `<div class="fila cab"><span>Código</span><span></span><span>Referencia</span><span>Acabado</span><span>Uso</span><span>Proveedor</span></div>` + MATERIALES.filter((m) => m.espacio === e).map((m) => `<div class="fila"><span class="c">${m.code}</span><i style="background:${m.color}"></i><span class="n">${m.nombre}</span><span>${m.acabado}</span><span>${m.uso}</span><a href="${m.url}" target="_blank" rel="noopener">${m.proveedor}</a></div>`).join('');
      if (!X.R.rapido) gsap.from(f.querySelectorAll('.fila:not(.cab)'), { x: 30, opacity: 0, duration: 0.6, stagger: 0.05, ease: 'expo.out' }); };
    n.querySelectorAll('.tabs button').forEach((b) => (b.onclick = (ev) => { ev.stopPropagation(); pintar(b.dataset.e); }));
    pintar(esp); return n; };

  X.estrategias = () => pieza('estr', [
    ['Acabados minerales', 'Inercia térmica', `Barro cocido y terracota amortiguan la oscilación entre el día y la noche: ${f1(R.ampMed)} °C de amplitud diaria media.`],
    ['Revestimientos cerámicos', 'Humedad', `Superficies que toleran una humedad relativa media del ${f0(R.hr)} %; antideslizantes en zonas húmedas.`],
    ['Fibras y textiles', 'Luz y acústica', `Celosías, persianas y textiles filtran una radiación de ${f1(R.fac.H)} kWh/m²·día en cubierta y absorben el sonido.`],
  ].map(([m, a, d]) => `<div><div class="m">${m}</div><div class="a">→ ${a}</div><div class="d">${d}</div></div>`).join('') + `<div class="fuente" style="grid-column:1/-1;border:0">Open-Meteo ERA5 2023–2025 · Albán, ${f0(D.elevation)} m</div>`, {}, 'estr', 0.2);
  X.ciclo = (pos) => { const t = [['Conservar', 'la infraestructura'], ['Durabilidad', 'de los materiales'], ['Mantener', 'y reponer']];
    const n = pieza('ciclo', `<svg viewBox="-200 -200 400 400"><circle r="150" fill="none" stroke="rgba(242,236,227,.18)" stroke-width="2"/><circle class="arco" r="150" fill="none" stroke="#ff7444" stroke-width="3" stroke-dasharray="120 822" transform="rotate(-90)"/>
      ${t.map(([a, b], k) => { const ang = -Math.PI / 2 + (k * 2 * Math.PI) / 3, x = Math.cos(ang) * 150, y = Math.sin(ang) * 150; return `<g transform="translate(${x},${y})"><circle r="9" fill="#ff7444"/><text y="${y < 0 ? -22 : 34}" text-anchor="middle">${a}</text><text y="${y < 0 ? -4 : 52}" text-anchor="middle" style="font:500 11px JetBrains Mono;fill:#bdb4a8;letter-spacing:.1em">${b.toUpperCase()}</text></g>`; }).join('')}
      <text text-anchor="middle" y="6" style="font:500 12px JetBrains Mono;fill:#bdb4a8;letter-spacing:.2em">CICLO DE VIDA</text></svg>`, pos, 'ciclo', 0.2);
    gsap.to(n.querySelector('.arco'), { rotation: 360, svgOrigin: '0 0', duration: 6, repeat: -1, ease: 'none' }); return n; };

  const PASOS = [['Búsqueda', 'El huésped compara destinos'], ['Selección', 'Elige la habitación'], ['Reserva', 'Confirma su estadía'], ['Llegada', 'Primer contacto físico'], ['Estadía', 'Habita la tipología']];
  X.servicio = (hasta = 0, llave = false) => {
    const n = pieza('serv', `<div class="pasos">${PASOS.map(([h, p], k) => `<div class="paso"><span class="n">0${k + 1}</span><i></i><h5>${h}</h5><p>${p}</p></div>`).join('')}<div class="llave" style="left:0;width:58%;opacity:0"><span>la arquitectura entra antes de llegar</span></div></div>`, {}, 'servicio', 0.1);
    n.querySelectorAll('.paso').forEach((p, k) => { if (k >= hasta || p.classList.contains('on')) return; X.luego(k * 0.55, () => p.classList.add('on')); });
    if (llave) { const l = n.querySelector('.llave'); gsap.to(l, { opacity: 1, duration: X.R.rapido ? 0 : 0.8 }); if (!X.R.rapido) gsap.from(l, { scaleX: 0, transformOrigin: 'left', duration: 1, ease: 'expo.out' }); }
    return n; };

  // plataforma de reservas (prototipo): la elección de tipología con las decisiones de arquitectura
  const HAB = {
    familia: { t: 'Habitación familiar', chips: ['Familias', 'Camarotes', 'Convivencia'], img: ['./img/revit/render-camarote.jpg', './img/revit/camarote-perspectiva.jpg', './img/revit/hab-completa-b.jpg'],
      li: ['Camarotes en roble y ratán: más plazas sin perder circulación', 'Almacenamiento integrado en el mobiliario', 'Superficies de trabajo plegables', 'Celosías de barro y divisiones tejidas: privacidad dentro del espacio compartido'] },
    pareja: { t: 'Habitación para parejas', chips: ['2 huéspedes', 'Privacidad', 'Descanso'], img: ['./img/renders/render-habitacion-noche.jpg', './img/renders/render-habitacion-dia.jpg', './img/renders/render-escritorio.jpg'],
      li: ['Más espacio para la intimidad, el descanso y el entorno', 'Luz natural regulada con celosías y persianas de bambú', 'Iluminación localizada para la noche', 'Baño en cerámica terracota, mármol y grifería dorada'] },
  };
  X.reservas = (modo = 'buscar') => {
    const n = pieza('res', `<div class="barra"><i></i><i></i><i></i><div class="url">reservas · hacienda namay — prototipo</div></div>
      <div class="top"><div class="lg">namay<span>.</span></div><div class="busca"><div><small>Destino</small>Albán, Cundinamarca</div><div><small>Cuándo</small>Fin de semana</div><div><small>Viajo</small><span class="vj">—</span></div></div></div>
      <div class="cuerpo"><div class="lado"><h6>¿Con quién viajas?</h6><button class="op" data-m="familia"><span class="ic">F</span><span><b>En familia</b><small>capacidad · camas · convivencia</small></span></button><button class="op" data-m="pareja"><span class="ic">P</span><span><b>En pareja</b><small>privacidad · intimidad · descanso</small></span></button></div><div class="det"></div></div>`,
      {}, 'res inter', 0, false);
    if (!X.R.rapido && !n.dataset.vista) gsap.from(n, { y: 80, scale: 0.92, opacity: 0, duration: 1.2, ease: 'expo.out' });
    n.dataset.vista = 1;
    const pintar = (m) => { n.querySelectorAll('.op').forEach((b) => b.classList.toggle('on', b.dataset.m === m)); const det = n.querySelector('.det');
      n.querySelector('.vj').textContent = m === 'familia' ? 'En familia' : m === 'pareja' ? 'En pareja' : '—';
      if (!HAB[m]) { det.className = 'det vacio'; det.innerHTML = '<div><b>Elige cómo viajas</b>La habitación se recomienda según el perfil del huésped.</div>'; return; }
      const H = HAB[m]; det.className = 'det hab';
      det.innerHTML = `<div class="gal">${H.img.map((s, k) => `<img src="${s}" alt="" style="opacity:${k ? 0 : 1}">`).join('')}<span class="chip">${H.t}</span></div>
        <div class="info"><h3>${H.t}</h3><div class="cap">${H.chips.map((c) => `<span>${c}</span>`).join('')}</div><ul>${H.li.map((l) => `<li>${l}</li>`).join('')}</ul><span class="btn">Reservar esta habitación</span><div class="dis">Prototipo de la propuesta · sin tarifas ni disponibilidad reales</div></div>`;
      if (!X.R.rapido) { gsap.from(det.querySelector('.gal'), { clipPath: 'inset(0 100% 0 0)', duration: 1, ease: 'expo.inOut' }); gsap.from(det.querySelectorAll('.info > *'), { y: 20, opacity: 0, duration: 0.7, stagger: 0.08, delay: 0.3, ease: 'expo.out' }); }
      const imgs = det.querySelectorAll('.gal img'); let k = 0; clearInterval(n._iv); n._iv = setInterval(() => { if (!n.isConnected) return clearInterval(n._iv); gsap.to(imgs[k], { opacity: 0, duration: 1 }); k = (k + 1) % imgs.length; gsap.to(imgs[k], { opacity: 1, duration: 1 }); }, 3200); };
    n.querySelectorAll('.op').forEach((b) => (b.onclick = (ev) => { ev.stopPropagation(); pintar(b.dataset.m); }));
    pintar(modo); return n; };

  return X;
}
