// Capa de textos y piezas animadas de «Tierra tejida» (X = API que usan las frases del guion)
import CAPAS from './capas.json';
import { MOODS } from './mood-datos.js';
import { MATERIALES } from './materiales.js';
import { icono } from './iconos.js';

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

  X.limpiar = (rapido) => { pend.splice(0).forEach((d) => d.kill()); [...tj.children].forEach((n) => { if (rapido || X.R.rapido) return n.remove(); n.removeAttribute('data-id'); if (/\b(pantalla|triptico|dianoche|perfiles)\b/.test(n.className)) { n.classList.add('saliendo'); return gsap.to(n, { opacity: 0, duration: 0.6, delay: 1.3, ease: 'power1.inOut', onComplete: () => n.remove() }); } gsap.to(n, { opacity: 0, filter: 'blur(12px)', y: -20, duration: 0.45, ease: 'power2.in', onComplete: () => n.remove() }); }); };
  X.quitar = (id) => { const n = tj.querySelector(`[data-id="${id}"]`); if (!n) return; n.removeAttribute('data-id'); if (X.R.rapido) return n.remove(); gsap.to(n, { opacity: 0, duration: 0.4, onComplete: () => n.remove() }); };
  X.terminar = () => { for (let k = 0; k < 3; k++) gsap.globalTimeline.getChildren(true, true, false).forEach((t) => { const tg = t.targets?.() || []; if (!tg.length || tg.some((x) => x instanceof Element && (tj.contains(x) || x.id === 'tj'))) t.progress(1); }); };
  X.corte = () => { if (X.R.rapido) return; const c = document.createElement('div'); c.className = 'corte'; document.body.appendChild(c); gsap.fromTo(c, { opacity: 0.4 }, { opacity: 0, duration: 0.6, ease: 'power2.out', onComplete: () => c.remove() }); };
  X.temblor = () => { if (X.R.rapido) return; gsap.fromTo('#tj', { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1.2, 0.25)' }); };
  const pend = []; X.luego = (s, fn) => (X.R.rapido ? fn() : pend.push(gsap.delayedCall(s, fn)));
  // los iconos entran con rebote
  // los pictogramas se dibujan trazo a trazo (como un plano), sin rebotes
  const pop = (n, d = 0) => { if (X.R.rapido || !n) return; const tr = n.querySelectorAll('.ico svg > *'); if (!tr.length) return;
    gsap.fromTo(tr, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut', stagger: 0.012, delay: d + 0.2, onComplete: () => tr.forEach((e) => { e.style.strokeDasharray = ''; e.style.strokeDashoffset = ''; }) });
    gsap.from(n.querySelectorAll('.ico'), { opacity: 0, duration: 0.6, delay: d + 0.1, stagger: 0.06 }); };
  const resaltarEn3D = (re) => { try { W.resaltar(re); } catch (e) {} };

  // ---- tipografía
  X.mega = (id, txt, sub, cls = '') => { const old = tj.querySelector('.mega-w'); if (old && old.dataset.id !== id) old.remove();
    const n = pieza(id, `<div class="mega ${cls}">${txt}</div>${sub ? `<div class="mega-l">${sub}</div>` : ''}`, {}, 'mega-w', 0, false);
    if (!X.R.rapido) gsap.from(n.firstChild, { scale: 1.25, opacity: 0, filter: 'blur(24px)', duration: 0.9, ease: 'expo.out', clearProps: 'filter' }); return n; };
  X.titulo = (id, txt, o = {}) => { const n = pieza(id, `<div class="tit-w">${o.kick ? `<div class="kick">${o.kick}</div>` : ''}<div class="tit ${o.cls || ''}">${em(txt)}</div>${o.bajada ? `<div class="bajada">${em(o.bajada)}</div>` : ''}</div>`, o.pos || { left: '6vw', top: '30vh', width: '50vw' }, 'tit-w ' + (o.centro ? 'centro' : ''), 0, false);
    n.innerHTML = n.firstChild.innerHTML; palabras(n, o.delay || 0.05);
    if (!X.R.rapido) n.querySelectorAll('.kick,.bajada').forEach((k, j) => ent(k, 0.25 + j * 0.2)); return n; };
  X.tarjeta = (id, o) => { const n = pieza(id, `${o.ico ? icono(o.ico, 'grande') : ''}<div class="k">${o.k || ''}</div><div class="t">${em(o.t)}</div>${o.d ? `<div class="d">${o.d}</div>` : ''}${o.sw ? `<div class="sw">${o.sw.map((c) => `<i style="background:${c}"></i>`).join('')}</div>` : ''}${o.img ? `<img src="${o.img}" style="width:100%;margin-top:8px">` : ''}`, o.pos, 'tarjeta ' + (o.cls || '') + (o.ico ? ' con-ico' : ''), o.delay || 0); pop(n, o.delay || 0); return n; };
  X.marcar = (id, cls, on = true) => tj.querySelector(`[data-id="${id}"]`)?.classList.toggle(cls, on);
  // dato: icono con anillo de medida (o.p 0–1) + cifra que se decodifica; al pasar el cursor muestra la lectura (o.det)
  X.dato = (id, o) => { const ring = o.p != null ? `<svg class="anillo" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><circle class="arc" cx="50" cy="50" r="44" pathLength="100" style="stroke-dasharray:0 100"/></svg>` : '';
    const n = pieza(id, `<div class="d-ico">${ring}${o.ico ? icono(o.ico) : ''}</div><div class="v">0<small>${o.suf || ''}</small></div><div class="l">${o.l}</div>${o.det ? `<div class="det">${o.det}</div>` : ''}${o.f ? `<div class="fuente" style="margin-top:8px">${o.f}</div>` : ''}`, o.pos, 'dato' + (o.det ? ' inter' : ''), o.delay || 0);
    const v = n.querySelector('.v').firstChild, c = { x: 0 }, fmt = (x) => x.toLocaleString('es-CO', { minimumFractionDigits: o.dec || 0, maximumFractionDigits: o.dec || 0 });
    const arc = n.querySelector('.arc'), fin = Math.round((o.p || 0) * 100);
    if (X.R.rapido) { v.textContent = fmt(o.v); if (arc) arc.style.strokeDasharray = `${fin} 100`; }
    else { gsap.to(c, { x: o.v, duration: 1.8, delay: (o.delay || 0) + 0.2, ease: 'expo.out', onUpdate: () => (v.textContent = fmt(c.x)) }); if (arc) gsap.to(arc, { strokeDasharray: `${fin} 100`, duration: 2, delay: (o.delay || 0) + 0.3, ease: 'expo.out' }); pop(n, o.delay || 0); }
    return n; };
  // lista: cada fila con icono flat; al pasar el cursor la fila se enciende
  X.lista = (id, o) => { const n = pieza(id, o.items.map((t, k) => `<div class="${o.ico ? 'inter' : ''}">${o.ico ? icono(o.ico[k], 'chico') : ''}<span>${o.n ? o.n[k] : String(k + 1).padStart(2, '0')}</span>${em(t)}</div>`).join(''), o.pos, 'lista' + (o.ico ? ' con-ico' : ''), 0, false);
    if (!X.R.rapido) { gsap.from(n.children, { x: -40, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: o.stagger ?? 0.14, delay: o.delay || 0.1 }); pop(n, o.delay || 0.1); } return n; };
  X.foto = (id, o) => { const media = o.video ? `<video src="${o.video}" poster="${o.poster || ''}" autoplay muted loop playsinline></video>` : `<img src="${o.src}" alt="">`;
    const n = pieza(id, `${media}${o.cap ? `<figcaption>${o.cap}</figcaption>` : ''}`, o.pos, 'foto ' + (o.cls || ''), 0, false);
    if (!X.R.rapido) { gsap.from(n, { clipPath: 'inset(100% 0 0 0)', duration: 1.3, delay: o.delay || 0, ease: 'expo.inOut' }); gsap.from(n.firstChild, { scale: 1.25, duration: 4, delay: o.delay || 0, ease: 'power2.out' }); } return n; };
  X.pantalla = (id, src, cap) => { const n = pieza(id, `<figure class="foto"><img src="${src}" alt="">${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`, {}, 'pantalla', 0, false); const ant = [...tj.querySelectorAll('.pantalla')].filter((x) => x !== n).pop(); if (ant) ant.after(n); else tj.prepend(n);
    if (!X.R.rapido) { gsap.from(n, { opacity: 0, duration: 1.2 }); } gsap.fromTo(n.querySelector('img'), { scale: 1.12 }, { scale: 1, duration: 12, ease: 'none' }); return n; };

  // ---- piezas del guion
  // perfiles: dos mitades que se expanden al pasar el cursor; necesidades como fichas con icono
  X.perfiles = () => { const n = pieza('perf', `<div class="perfil inter" data-p="fam"><img src="./img/r/fam-camarote.jpg" alt="">${icono('familia', 'perf-ico')}<div class="kick">Perfil 01</div><h3>Familias</h3><div class="nec"></div></div>
    <div class="perfil inter" data-p="par"><img src="./img/r/par-jardin.jpg" alt="">${icono('pareja', 'perf-ico')}<div class="kick">Perfil 02</div><h3>Parejas</h3><div class="nec"></div></div>`, {}, 'perfiles'); pop(n, 0.3); return n; };
  X.necesidades = (p, items, d = 0) => { const c = tj.querySelector(`.perfil[data-p="${p}"] .nec`); if (!c || c.children.length) return;
    c.innerHTML = items.map(([ic, t]) => `<span>${icono(ic, 'chico')}${t}</span>`).join('');
    if (!X.R.rapido) { gsap.from(c.children, { y: 30, opacity: 0, scale: 0.8, duration: 0.8, stagger: 0.2, delay: d, ease: 'back.out(1.8)' }); pop(c, d); } };
  // tres materias: palabras gigantes con icono; al pasar el cursor el modelo 3D enciende esa materia
  const REM = { tierra: /terracota|r[uú]stico|estuco|guardaescoba|cotto/i, fibra: /rat[aá]n|rattan|jacinto|palma|bamb|persiana|cannage|cuerda/i, verde: /plantas|eucalipto|oliva|verde|ceren/i };
  X.materias = () => { const n = pieza('mat3', ['tierra', 'fibra', 'verde'].map((m, k) => `<div class="t${k + 1} inter" data-m="${m}">${icono(m, 'mat-ico')}<b>${m}</b></div>`).join(''), {}, 'materias', 0, false);
    n.querySelectorAll('[data-m]').forEach((e) => { e.onmouseenter = () => { n.classList.add('foco'); e.classList.add('on'); resaltarEn3D(REM[e.dataset.m]); }; e.onmouseleave = () => { n.classList.remove('foco'); e.classList.remove('on'); resaltarEn3D(null); }; });
    if (!X.R.rapido) { gsap.from(n.children, { yPercent: 80, opacity: 0, filter: 'blur(14px)', duration: 1.1, stagger: 0.32, ease: 'expo.out', clearProps: 'filter' }); pop(n, 0.2); } return n; };
  X.tejido = () => { const H = [], V = []; for (let k = 0; k < 14; k++) H.push(`<line x1="0" x2="1600" y1="${60 + k * 60}" y2="${60 + k * 60}" stroke="#fbf8f3" stroke-width="1" opacity=".28"/>`); for (let k = 0; k < 24; k++) V.push(`<line y1="0" y2="900" x1="${40 + k * 66}" x2="${40 + k * 66}" stroke="#fbf8f3" stroke-width="1" opacity=".18"/>`);
    const n = pieza('tejido', `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${H.join('')}${V.join('')}</svg>`, {}, 'tejido', 0, false);
    n.querySelectorAll('line').forEach((l) => { const len = 1600; l.style.strokeDasharray = len; l.style.strokeDashoffset = X.R.rapido ? 0 : len; });
    if (!X.R.rapido) gsap.to(n.querySelectorAll('line'), { strokeDashoffset: 0, duration: 1.6, ease: 'expo.inOut', stagger: { each: 0.03, from: 'random' } }); return n; };
  // sistema: tres círculos que se cruzan; cursor = crece y lista sus materiales; clic = se enciende en el modelo 3D
  const MATS = { tierra: ['Barro cocido', 'Terracota', 'Estuco', 'Baldosa de barro'], fibra: ['Ratán', 'Bambú', 'Esterillas', 'Cannage'], verde: ['Plantas vivas', 'Cerámica oliva', 'Vistas al bosque'] };
  X.venn = (id, pos) => {
    const n = pieza(id, `<div class="venn2"><svg class="orbita" viewBox="0 0 400 400"><circle cx="200" cy="200" r="196"/>${[0, 120, 240].map((a) => `<circle class="sat" r="5" cx="200" cy="4" transform="rotate(${a} 200 200)"/>`).join('')}</svg>
      ${['tierra', 'fibra', 'verde'].map((m) => `<div class="vc inter ${m}" data-m="${m}">${icono(m, 'vc-ico')}<b>${m}</b><ul>${MATS[m].map((x) => `<li>${x}</li>`).join('')}</ul></div>`).join('')}
      <div class="centro"><span>sistema</span><small>tierra × fibra × verde</small></div></div>`, pos, '', 0, false);
    n.querySelectorAll('.vc').forEach((c) => { c.onmouseenter = () => n.firstChild.classList.add('foco-' + c.dataset.m); c.onmouseleave = () => n.firstChild.classList.remove('foco-' + c.dataset.m);
      c.onclick = (ev) => { ev.stopPropagation(); const on = !c.classList.contains('sel'); n.querySelectorAll('.vc').forEach((x) => x.classList.remove('sel')); c.classList.toggle('sel', on); resaltarEn3D(on ? REM[c.dataset.m] : /terracota|cotto|rat[aá]n|rattan|bamb|plantas|oliva/i); }; });
    if (!X.R.rapido) { gsap.from(n.querySelectorAll('.vc'), { scale: 0, duration: 1.2, stagger: 0.25, ease: 'back.out(1.6)' }); gsap.from(n.querySelector('.centro'), { scale: 0, opacity: 0, duration: 0.8, delay: 1, ease: 'back.out(2)' }); pop(n, 0.4); }
    return n; };
  // comparación: filas con icono; al pasar el cursor por una fila se ilumina la misma fila del otro lado
  const lado = (img, cap, tit, filas) => `<div class="lado"><figure class="foto"><img src="${img}" alt=""><figcaption>${cap}</figcaption></figure><div><h4>${tit}</h4><div class="filas">${filas.map(([ic, k, t], j) => `<div class="inter" data-f="${j}">${icono(ic, 'chico')}<span><b>${k}</b>${t}</span></div>`).join('')}</div></div></div>`;
  X.compara = () => { const n = pieza('cmp', lado('./img/r/fam-camarote.jpg', 'Habitación familiar', 'Familia · <em>densidad</em>', [['camarote', 'Organización', 'vertical: camarotes, almacenamiento integrado'], ['plegable', 'Escala', 'mobiliario compacto y plegable'], ['convivencia', 'Habitabilidad', 'convivencia y privacidad graduada']])
      + lado('./img/r/par-dia.jpg', 'Habitación para parejas', 'Pareja · <em>intimidad</em>', [['estadia', 'Organización', 'más espacio para el descanso y el entorno'], ['mobiliario', 'Escala', 'cama amplia, piezas de mayor formato'], ['luz', 'Habitabilidad', 'luz regulada, intimidad y vistas']]), {}, 'compara');
    n.querySelectorAll('[data-f]').forEach((f) => { f.onmouseenter = () => n.querySelectorAll(`[data-f="${f.dataset.f}"]`).forEach((x) => x.classList.add('on')); f.onmouseleave = () => n.querySelectorAll('[data-f]').forEach((x) => x.classList.remove('on')); });
    pop(n, 0.3); return n; };
  X.triptico = (id, items) => { const n = pieza(id, items.map(([s, c]) => `<figure class="foto"><img src="${s}" alt=""><figcaption>${c}</figcaption></figure>`).join(''), {}, 'triptico', 0, false); n.style.setProperty('--n', items.length);
    if (!X.R.rapido) { gsap.from(n.children, { clipPath: 'inset(0 0 100% 0)', duration: 1.4, stagger: 0.18, ease: 'expo.inOut' }); gsap.from(n.querySelectorAll('img'), { scale: 1.2, duration: 5, stagger: 0.18, ease: 'power2.out' }); } return n; };
  X.comun = () => pieza('comun', 'Identidad material común · tierra · fibra · verde', {}, 'comun', 0.4);
  X.dianoche = (fase) => { const n = pieza('dn', `<figure class="foto d"><img src="./img/r/par-dia.jpg" alt=""></figure><figure class="foto n"><img src="./img/r/par-noche.jpg" alt=""></figure><i class="linea"></i><span class="et" style="left:5vw">Día · luz natural regulada</span><span class="et en" style="right:5vw;opacity:0">Noche · luz localizada</span>`, {}, 'dianoche', 0, false);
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

  // estrategias: tarjetas con icono que se levantan; barra que mide el dato climático
  X.estrategias = () => { const amp = R.ampMed / (D.tMax - D.tMin);
    const n = pieza('estr', [
      ['inercia', 'Acabados minerales', 'Inercia térmica', `Barro cocido y terracota amortiguan la oscilación entre el día y la noche.`, `${f1(R.ampMed)} °C`, 'amplitud diaria media', amp],
      ['ceramica', 'Revestimientos cerámicos', 'Humedad', `Superficies que toleran la humedad, antideslizantes en zonas húmedas.`, `${f0(R.hr)} %`, 'humedad relativa media', R.hr / 100],
      ['acustica', 'Fibras y textiles', 'Luz y acústica', `Celosías, persianas y textiles filtran la luz y absorben el sonido.`, `${f1(R.fac.H)} kWh`, 'por m² y día en la cubierta', R.fac.H / 7],
    ].map(([ic, m, a, d, v, vl, p]) => `<div class="es inter">${icono(ic, 'grande')}<div class="m">${m}</div><div class="a">→ ${a}</div><div class="d">${d}</div><div class="medida"><b>${v}</b><span>${vl}</span><i><u style="--p:${p}"></u></i></div></div>`).join('') + `<div class="fuente" style="grid-column:1/-1">Open-Meteo ERA5 2023–2025 · Albán, ${f0(D.elevation)} m</div>`, {}, 'estr', 0.2);
    if (!X.R.rapido) { gsap.from(n.querySelectorAll('.es'), { y: 60, opacity: 0, duration: 1, stagger: 0.2, ease: 'expo.out' }); gsap.from(n.querySelectorAll('.medida u'), { scaleX: 0, transformOrigin: 'left', duration: 1.6, stagger: 0.2, delay: 0.8, ease: 'expo.out' }); pop(n, 0.2); }
    return n; };

  // ciclo de vida: anillo con un pulso que recorre los tres nodos; cada nodo (icono) se puede tocar y explica su criterio
  const CICLO = [['conservar', 'Conservar', 'la infraestructura', 'La estructura curva, la implantación y las visuales se mantienen: se interviene lo interior.'],
    ['durabilidad', 'Durabilidad', 'de los materiales', 'Minerales, cerámicos y maderas que resisten la humedad y el uso intenso de un hotel.'],
    ['mantener', 'Mantener', 'y reponer', 'Referencias comerciales con proveedor: cada pieza se puede limpiar, reparar o reponer.']];
  X.ciclo = (pos) => {
    const arcos = [0, 1, 2].map((k) => { const a0 = -90 + k * 120 + 24, a1 = a0 + 72, r = 150, p = (a) => [Math.cos((a * Math.PI) / 180) * r, Math.sin((a * Math.PI) / 180) * r]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `<path class="tramo" d="M${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}" marker-end="url(#flecha)"/>`; }).join('');
    const n = pieza('ciclo', `<svg viewBox="-200 -200 400 400"><defs><marker id="flecha" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#fbf8f3"/></marker></defs>
        <circle r="150" class="pista"/>${arcos}<circle class="pulso" r="7"><animateMotion dur="5s" repeatCount="indefinite" path="M0 -150A150 150 0 1 1 -0.01 -150"/></circle></svg>
      ${CICLO.map(([ic, a, b], k) => { const ang = -Math.PI / 2 + (k * 2 * Math.PI) / 3; return `<button class="nodo inter" data-k="${k}" style="left:${50 + Math.cos(ang) * 37.5}%;top:${50 + Math.sin(ang) * 37.5}%">${icono(ic)}<b>${a}</b><small>${b}</small></button>`; }).join('')}
      <div class="cen"><small>ciclo de vida</small><p></p></div>`, pos, 'ciclo', 0.2);
    const cen = n.querySelector('.cen p'), elegir = (k) => { n.querySelectorAll('.nodo').forEach((x) => x.classList.toggle('on', +x.dataset.k === k)); cen.textContent = CICLO[k][3]; if (!X.R.rapido) gsap.fromTo(cen, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5 }); };
    n.querySelectorAll('.nodo').forEach((b) => (b.onclick = (ev) => { ev.stopPropagation(); clearInterval(n._iv); elegir(+b.dataset.k); }));
    let k = 0; elegir(0); n._iv = setInterval(() => { if (!n.isConnected) return clearInterval(n._iv); k = (k + 1) % 3; elegir(k); }, 3600);
    if (!X.R.rapido) { gsap.from(n.querySelectorAll('.tramo'), { opacity: 0, duration: 1, stagger: 0.3 }); pop(n, 0.4); }
    return n; };

  // servicio: línea de tiempo con iconos, un pulso que la recorre y detalle al tocar cada paso
  const PASOS = [['busqueda', 'Búsqueda', 'El huésped compara destinos', 'La tipología ya se comunica: fotos, renders y la promesa de cada habitación.'],
    ['seleccion', 'Selección', 'Elige la habitación', 'Elige por capacidad, camas y convivencia (familia) o por privacidad y descanso (pareja).'],
    ['reserva', 'Reserva', 'Confirma su estadía', 'La plataforma muestra las decisiones de arquitectura antes de confirmar.'],
    ['llegada', 'Llegada', 'Primer contacto físico', 'La recepción repite el lenguaje de tierra, fibra y verde.'],
    ['estadia', 'Estadía', 'Habita la tipología', 'La habitación cumple lo que prometió la reserva.']];
  X.servicio = (hasta = 0, llave = false) => {
    const n = pieza('serv', `<div class="pasos"><div class="riel"><u></u><i class="viaje"></i></div>${PASOS.map(([ic, h, p], k) => `<button class="paso inter" data-k="${k}"><span class="n">0${k + 1}</span>${icono(ic)}<h5>${h}</h5><p>${p}</p></button>`).join('')}<div class="llave" style="left:0;width:59%;opacity:0"><span>la arquitectura entra antes de llegar</span></div></div><div class="detalle"></div>`, {}, 'servicio', 0.1);
    const det = n.querySelector('.detalle');
    n.querySelectorAll('.paso').forEach((p) => (p.onclick = (ev) => { ev.stopPropagation(); n.querySelectorAll('.paso').forEach((x) => x.classList.toggle('sel', x === p)); const P = PASOS[+p.dataset.k]; det.innerHTML = `${icono(P[0], 'chico')}<span><b>${P[1]}</b> · ${P[3]}</span>`; gsap.fromTo(det, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, ease: 'expo.out' }); }));
    n.querySelectorAll('.paso').forEach((p, k) => { if (k >= hasta || p.classList.contains('on')) return; X.luego(k * 0.55, () => { p.classList.add('on'); if (!X.R.rapido) gsap.fromTo(p.querySelector('.ico'), { scale: 0.4, rotate: -30 }, { scale: 1, rotate: 0, duration: 0.8, ease: 'back.out(2.4)' }); }); });
    gsap.to(n.querySelector('.riel u'), { scaleX: hasta / 5, duration: X.R.rapido ? 0 : Math.max(0.01, hasta * 0.55), ease: 'none' });
    if (hasta) n.classList.add('vivo');
    if (llave) { const l = n.querySelector('.llave'); gsap.to(l, { opacity: 1, duration: X.R.rapido ? 0 : 0.8 }); if (!X.R.rapido) gsap.from(l, { scaleX: 0, transformOrigin: 'left', duration: 1, ease: 'expo.out' }); n.querySelectorAll('.paso').forEach((p, k) => p.classList.toggle('arq', k < 3)); }
    pop(n, 0.1); return n; };

  // plataforma de reservas: lista de habitaciones → ficha; la familiar abre el recorrido 3D real (sitio de Diana)
  const TOUR = 'https://dianafonseca0908-lang.github.io/HACIENDA-NAMAY/';
  const HAB = {
    familia: { t: 'Habitación familiar', sub: 'Módulo 2 · habitación grupal con baño', cap: 'Familias · camarotes + cama doble', img: ['./img/r/fam-camarote.jpg', './img/r/fam-celosia.jpg', './img/r/fam-tv.jpg'],
      hl: [['camarote', 'Camarotes en roble y ratán'], ['almacen', 'Almacenamiento integrado'], ['plegable', 'Superficies plegables'], ['celosia', 'Celosías: privacidad graduada']], tour: true },
    pareja: { t: 'Habitación para parejas', sub: 'Intimidad, descanso y paisaje', cap: '2 huéspedes · cama amplia', img: ['./img/r/par-dia.jpg', './img/r/par-jardin.jpg', './img/r/par-noche.jpg', './img/r/par-escritorio.jpg'],
      hl: [['vista', 'Ventanales al jardín y la ladera'], ['luz', 'Luz regulada con celosía y bambú'], ['descanso', 'Iluminación cálida para la noche'], ['ceramica', 'Baño en terracota, mármol y oro']] },
  };
  const tarjeta = (k) => { const H = HAB[k]; return `<article class="p-card" data-m="${k}">
      <div class="p-img">${H.img.map((s, i) => `<img src="${s}" alt="" style="opacity:${i ? 0 : 1}">`).join('')}${H.tour ? '<span class="p-tag">● Recorrido 3D</span>' : ''}<span class="p-dots">${H.img.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</span></div>
      <div class="p-cbody"><div class="p-cap">${H.cap}</div><h4>${H.t}</h4><p>${H.sub}</p>
      <div class="p-hls">${H.hl.slice(0, 3).map(([ic, t]) => `<span title="${t}">${icono(ic, 'chico')}</span>`).join('')}</div>
      <div class="p-cta">Ver habitación <b>→</b></div></div></article>`; };
  X.reservas = (modo = 'buscar') => {
    const n = pieza('res', `<div class="p-top"><div class="p-logo">${'<svg class="mk" viewBox="0 0 40 40"><path d="M20 4v32M6 12l28 16M34 12L6 28M4 20h32"/></svg>'}NAMAY</div>
        <nav><span class="on">Habitaciones</span><span>Experiencias</span><span>Cómo llegar</span></nav><div class="p-btn">Reservar</div></div>
      <div class="p-vista p-lista">
        <div class="p-hero"><div><div class="p-kick">Hacienda Namay · Albán, Cundinamarca</div><h3>¿Cómo vas a habitar Namay?</h3></div>
          <div class="p-busca"><div><small>Llegada</small>Viernes</div><div><small>Salida</small>Domingo</div><div><small>Huéspedes</small><span class="p-hues">—</span></div>
            <div class="p-seg"><button data-m="familia">${icono('familia', 'chico')}En familia</button><button data-m="pareja">${icono('pareja', 'chico')}En pareja</button></div></div></div>
        <div class="p-grid">${tarjeta('familia')}${tarjeta('pareja')}</div></div>
      <div class="p-vista p-det"><div class="p-media"><iframe class="p-tour" title="Recorrido 3D de la habitación familiar" src="${TOUR}" allow="fullscreen; autoplay; xr-spatial-tracking" loading="eager"></iframe><div class="p-gal"></div>
          <div class="p-media-tag"></div></div>
        <aside class="p-info"><a class="p-volver">← Habitaciones</a><div class="p-cap"></div><h3></h3><p class="p-sub"></p><ul class="p-hl"></ul>
          <div class="p-reserva"><div><small>Viernes → Domingo</small><b>2 noches</b></div><div class="p-btn grande">Reservar esta habitación</div></div>
          <div class="p-nota">Prototipo de la propuesta · tarifas y disponibilidad según la hacienda</div></aside></div>`, {}, 'plat inter', 0, false);
    if (!X.R.rapido && !n.dataset.vista) gsap.from(n, { y: 60, opacity: 0, scale: 0.97, duration: 1.1, ease: 'expo.out' });
    n.dataset.vista = 1;
    // carrusel suave en las tarjetas
    if (!n._iv) n._iv = setInterval(() => { if (!n.isConnected) return clearInterval(n._iv); n.querySelectorAll('.p-card').forEach((c) => { const im = c.querySelectorAll('.p-img img'), d = c.querySelectorAll('.p-dots i'); const k = c._k || 0, s = (k + 1) % im.length; c._k = s; gsap.to(im[k], { opacity: 0, duration: 1 }); gsap.to(im[s], { opacity: 1, duration: 1 }); d.forEach((x, j) => x.classList.toggle('on', j === s)); }); }, 3400);
    const lista = n.querySelector('.p-lista'), det = n.querySelector('.p-det');
    const abrir = (m) => {
      n.querySelectorAll('.p-seg button').forEach((b) => b.classList.toggle('on', b.dataset.m === m));
      n.querySelector('.p-hues').textContent = m === 'familia' ? 'Familia' : m === 'pareja' ? '2 adultos' : '—';
      if (!HAB[m]) { det.classList.remove('on'); lista.classList.add('on'); if (!X.R.rapido) gsap.from(lista.querySelectorAll('.p-card'), { y: 30, opacity: 0, duration: 0.8, stagger: 0.12, ease: 'expo.out' }); return; }
      const H = HAB[m];
      det.querySelector('.p-cap').textContent = H.cap; det.querySelector('h3').textContent = H.t; det.querySelector('.p-sub').textContent = H.sub;
      det.querySelector('.p-hl').innerHTML = H.hl.map(([ic, t]) => `<li>${icono(ic, 'chico')}<span>${t}</span></li>`).join('');
      det.classList.toggle('con-tour', !!H.tour);
      det.querySelector('.p-media-tag').innerHTML = H.tour ? '<b>Recorrido 3D</b> · clic adentro y camina con W A S D · clic afuera para seguir la presentación' : '<b>Galería</b> · renders de la propuesta';
      det.querySelector('.p-gal').innerHTML = H.tour ? '' : H.img.map((s, i) => `<img src="${s}" alt="" class="${i ? '' : 'on'}">`).join('');
      if (!H.tour) { const g = det.querySelectorAll('.p-gal img'); let k = 0; clearInterval(det._iv); det._iv = setInterval(() => { if (!n.isConnected) return clearInterval(det._iv); g[k].classList.remove('on'); k = (k + 1) % g.length; g[k].classList.add('on'); }, 3000); }
      lista.classList.remove('on'); det.classList.add('on');
      if (!X.R.rapido) { gsap.from(det.querySelector('.p-media'), { clipPath: 'inset(0 0 0 100%)', duration: 1.1, ease: 'expo.inOut' }); gsap.from(det.querySelectorAll('.p-info > *'), { x: 30, opacity: 0, duration: 0.8, stagger: 0.07, delay: 0.3, ease: 'expo.out' }); }
    };
    n.querySelectorAll('.p-card, .p-seg button').forEach((b) => (b.onclick = (ev) => { ev.stopPropagation(); abrir(b.dataset.m); }));
    n.querySelector('.p-volver').onclick = (ev) => { ev.stopPropagation(); abrir('buscar'); };
    abrir(modo); return n; };

  return X;
}
