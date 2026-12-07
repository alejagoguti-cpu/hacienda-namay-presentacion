// Moodboard inmersivo: cada objeto de la lámina de Canva es una capa con profundidad real (CSS 3D)
import gsap from 'gsap';
import { MATERIALES } from './materiales.js';
import CAPAS from './capas.json';

const OX = 450, OY = 150, W = 950, H = 720; // recorte de la lámina 1920×1080
const PREF = { habitacion: 'hab', bano: 'ban', recepcion: 'rec' };

export function montarMood(raiz, M) {
  const pref = PREF[M.id], capas = CAPAS[pref];
  const info = (o) => {
    if (o.code) { const m = MATERIALES.find((x) => x.code === o.code); if (m) return { cod: m.code, n: m.nombre, d: m.desc, acabado: m.acabado, uso: m.uso, prov: m.proveedor, url: m.url, color: m.color }; }
    return { cod: 'Referencia del moodboard', n: o.n, d: o.d };
  };
  raiz.innerHTML = `<div class="mood">
    <canvas class="polvo"></canvas>
    <div class="titulo"><div class="k" data-a="up">Moodboard interactivo</div><h2 data-a="words">${M.titulo}</h2><p data-a="up">Pasa el cursor para levantar cada pieza; haz clic para ver el material, el acabado y el proveedor.</p></div>
    <div class="esc3d"><div class="mesa"></div></div>
    <div class="paleta">${M.paleta.map((c) => `<button style="background:${c}"><span>${c.toUpperCase()}</span></button>`).join('')}</div>
    <div class="modo"><button data-m="lamina" class="on">Lámina</button><button data-m="explo">Explosión 3D</button></div>
    <div class="pista">arrastra para girar · clic en un objeto</div>
  </div>`;
  const mood = raiz.querySelector('.mood'), esc = mood.querySelector('.esc3d'), mesa = mood.querySelector('.mesa');
  const objs = M.obj.map((o, i) => {
    const c = capas[i] || { b: o.b }; const [x1, y1, x2, y2] = c.b;
    const el = document.createElement('div'); el.className = 'obj';
    Object.assign(el.style, { left: x1 - OX + 'px', top: y1 - OY + 'px', width: x2 - x1 + 'px', height: y2 - y1 + 'px' });
    el.innerHTML = `<img src="./img/mood/capas/${pref}-${i}.webp" alt="${info(o).n}" draggable="false">`;
    mesa.appendChild(el);
    return { o, el, z: o.z || 1, cx: (x1 + x2) / 2 - OX - W / 2, cy: (y1 + y2) / 2 - OY - H / 2 };
  });
  // escala para que la lámina llene la vista
  const ajustar = () => { const s = Math.min((innerWidth * (innerWidth < 1000 ? 0.95 : 0.6)) / W, (innerHeight * 0.74) / H); esc.style.transform = `translate(-50%,-50%) translateX(${innerWidth < 1000 ? 0 : innerWidth * 0.06}px) scale(${s})`; };
  ajustar(); addEventListener('resize', ajustar);

  const E = { rx: 0, ry: 0, trx: 0, try: 0, explo: 0, drag: null, auto: 0 };
  const zDe = (k) => k.z * (28 + E.explo * 110);
  const pos = (k, extra = 0) => `translate3d(${k.cx * E.explo * 0.25}px, ${k.cy * E.explo * 0.18}px, ${zDe(k) + extra}px)`;
  objs.forEach((k) => (k.el.style.transform = pos(k)));
  // entrada: las piezas llegan desde el espacio y se arman por capas
  gsap.from(objs.map((k) => k.el), {
    opacity: 0, duration: 1.6, ease: 'expo.out', stagger: { each: 0.06, from: 'random' },
    x: () => gsap.utils.random(-700, 700), y: () => gsap.utils.random(-500, 500), z: () => gsap.utils.random(500, 1200),
    rotationY: () => gsap.utils.random(-70, 70), rotationX: () => gsap.utils.random(-40, 40), clearProps: 'opacity'
  });
  // inclinación con el cursor y luz que sigue
  const mover = (e) => {
    const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
    mood.style.setProperty('--lx', (50 + nx * 60) + '%'); mood.style.setProperty('--ly', (45 + ny * 50) + '%');
    if (E.drag) { E.try = E.drag.ry + (e.clientX - E.drag.x) * 0.25; E.trx = Math.max(-60, Math.min(60, E.drag.rx - (e.clientY - E.drag.y) * 0.2)); return; }
    if (!E.explo) { E.try = nx * 16; E.trx = -ny * 11; }
  };
  mood.addEventListener('pointermove', mover);
  mood.addEventListener('pointerdown', (e) => { if (e.target.closest('.obj,.ficha,.modo,.paleta')) return; E.drag = { x: e.clientX, y: e.clientY, rx: E.trx, ry: E.try }; });
  addEventListener('pointerup', () => (E.drag = null));
  let vivo = true;
  (function loop() {
    if (!vivo) return;
    E.rx += (E.trx - E.rx) * 0.08; E.ry += (E.try - E.ry) * 0.08;
    mesa.style.transform = `rotateX(${E.rx}deg) rotateY(${E.ry}deg)`;
    requestAnimationFrame(loop);
  })();
  // hover y selección
  let sel = null, ficha = null;
  objs.forEach((k) => {
    k.el.addEventListener('pointerenter', () => gsap.to(k.el, { transform: pos(k, 60) + ' scale(1.04)', duration: 0.5, ease: 'power3.out' }));
    k.el.addEventListener('pointerleave', () => { if (sel !== k) gsap.to(k.el, { transform: pos(k), duration: 0.6, ease: 'power3.out' }); });
    k.el.addEventListener('click', (e) => { e.stopPropagation(); elegir(k); });
  });
  function elegir(k) {
    if (sel && sel !== k) { sel.el.classList.remove('sel'); gsap.to(sel.el, { transform: pos(sel), duration: 0.5 }); }
    sel = k; k.el.classList.add('sel'); mood.classList.add('foco');
    gsap.to(k.el, { transform: pos(k, 120) + ' scale(1.08)', duration: 0.7, ease: 'expo.out' });
    const d = info(k.o);
    ficha?.remove(); ficha = document.createElement('div'); ficha.className = 'ficha vidrio';
    ficha.innerHTML = `<button class="x" aria-label="Cerrar">×</button><div class="cod">${d.cod}</div><h3>${d.n}</h3>${d.color ? `<div class="swatch" style="background:${d.color}"></div>` : ''}
      <dl>${d.d ? `<dt>Qué es</dt><dd>${d.d}</dd>` : ''}${d.acabado ? `<dt>Acabado</dt><dd>${d.acabado}</dd>` : ''}${d.uso ? `<dt>Uso</dt><dd>${d.uso}</dd>` : ''}${d.prov ? `<dt>Proveedor</dt><dd>${d.prov}</dd>` : ''}</dl>
      ${d.url ? `<a href="${d.url}" target="_blank" rel="noopener">Ver producto <span>↗</span></a>` : ''}`;
    mood.appendChild(ficha);
    gsap.from(ficha, { x: 40, opacity: 0, filter: 'blur(8px)', duration: 0.7, ease: 'expo.out' });
    ficha.querySelector('.x').onclick = soltar;
  }
  function soltar() { if (sel) { sel.el.classList.remove('sel'); gsap.to(sel.el, { transform: pos(sel), duration: 0.6 }); } sel = null; mood.classList.remove('foco'); if (ficha) { const f = ficha; gsap.to(f, { x: 30, opacity: 0, duration: 0.4, onComplete: () => f.remove() }); ficha = null; } }
  mood.addEventListener('click', (e) => { if (!e.target.closest('.obj,.ficha,.modo,.paleta')) soltar(); });
  // modo explosión 3D
  mood.querySelectorAll('.modo button').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation(); mood.querySelectorAll('.modo button').forEach((x) => x.classList.toggle('on', x === b));
    const on = b.dataset.m === 'explo';
    gsap.to(E, { explo: on ? 1 : 0, duration: 1.6, ease: 'expo.inOut', onUpdate: () => objs.forEach((k) => { if (k !== sel) k.el.style.transform = pos(k); }) });
    E.trx = on ? 22 : 0; E.try = on ? -32 : 0;
  }));
  // paleta: resalta las piezas cuyo color se parece
  mood.querySelectorAll('.paleta button').forEach((b, i) => b.addEventListener('click', (e) => { e.stopPropagation(); navigator.clipboard?.writeText(M.paleta[i]).catch(() => {}); gsap.fromTo(b, { scale: 1.4 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1,.4)' }); }));
  // polvo en suspensión
  const cv = mood.querySelector('.polvo'), cx = cv.getContext('2d'); let P = [];
  const rs = () => { cv.width = innerWidth; cv.height = innerHeight; P = Array.from({ length: 70 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 1.6 + 0.3, v: Math.random() * 0.25 + 0.05, a: Math.random() })); };
  rs(); addEventListener('resize', rs);
  (function polvo() { if (!vivo) return; cx.clearRect(0, 0, cv.width, cv.height); for (const p of P) { p.y -= p.v; p.x += Math.sin(p.y * 0.01 + p.a * 6) * 0.2; if (p.y < -5) p.y = innerHeight + 5; cx.globalAlpha = 0.25 + 0.35 * Math.sin(p.a * 6 + p.y * 0.02) ** 2; cx.fillStyle = '#e8c79a'; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill(); } requestAnimationFrame(polvo); })();
  return () => { vivo = false; removeEventListener('resize', ajustar); removeEventListener('resize', rs); };
}
