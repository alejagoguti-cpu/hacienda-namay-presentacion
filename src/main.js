import './estilos.css';
import gsap from 'gsap';
import { crearMundo } from './mundo.js';
import { guion, CAPS } from './capitulos.js';
import { resumen } from './graficos.js';
import { montarArboles } from './arboles.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const carga = $('#carga i');
const json = (u) => fetch(u).then((r) => r.json());

(async () => {
  const W = crearMundo($('#c'));
  const [D, E, MK] = await Promise.all([json('./data/namay-clima.json'), json('./data/entorno.json'), json('./data/mercado.json')]);
  const C = { W, D, E, MK, R: resumen(D) };
  W.cargarModelo('./modelo/namay_modelo').then(async () => {
    const et = [{ t: 'Habitaciones', sub: 'ala occidental', p: [-25, 9, -6] }, { t: 'Restaurante y cocina', sub: 'abanico oriental', p: [12, 9, 16] }, { t: 'Plaza central', sub: 'encuentro', p: [2.8, 2, -2.8] }, { t: 'Piscina', sub: 'y jacuzzi', p: [31, 3, 21] }];
    W.etHotel = et; W.ponerEtiquetas(et); W.modeloListo = true; aplicarModelo();
    W.U.uHueco.value = 62;
    if (!location.search.includes('sinhotel')) W.cargarHotel('./modelo/hotel.glb').then(() => { aplicarModelo(); const plantar = () => location.search.includes('sinarb') ? 0 : (W.fotoLista ? montarArboles(W).catch((e) => console.warn('arboles', e)) : setTimeout(plantar, 800)); setTimeout(plantar, 1200); }).catch((e) => console.warn('hotel', e));
  }).catch((e) => console.warn('modelo', e));
  const B = guion(C);
  window.W = W; window.__B = B;

  // ---------- barra de capítulos e índice
  const cuenta = CAPS.map((_, i) => B.filter((b) => b.cap === i).length);
  $('#barra').innerHTML = CAPS.map((c, i) => `<button style="--f:${Math.max(1, cuenta[i])}" data-cap="${i}" aria-label="${c}"><i></i><span>${c}</span></button>`).join('');
  $$('#barra button').forEach((b) => (b.onclick = () => ir(B.findIndex((x) => x.cap === +b.dataset.cap))));
  $('#lista').innerHTML = B.map((b, i) => `<li data-i="${i}"><b>${String(i + 1).padStart(2, '0')}</b>${CAPS[b.cap]} · ${b.t}</li>`).join('');
  $$('#lista li').forEach((li) => (li.onclick = () => { $('#indice').hidden = true; ir(+li.dataset.i); }));
  $$('[data-cerrar]').forEach((b) => (b.onclick = () => { $('#indice').hidden = true; $('#lupa').hidden = true; }));

  // ---------- motor de beats
  let i = -1, actual = null, limpiar = null, ocupado = false;
  function animarEntrada(el) {
    const tl = gsap.timeline();
    $$('[data-a]', el).forEach((n, k) => {
      const a = n.dataset.a, d = 0.15 + k * 0.08;
      if (a === 'words') {
        n.innerHTML = n.innerHTML.replace(/(<[^>]+>)|([^\s<]+)/g, (m, tag, w) => (tag ? tag : `<span class="w" style="display:inline-block">${w}</span>`));
        tl.from($$('.w', n), { y: 24, opacity: 0, filter: 'blur(6px)', duration: 0.9, ease: 'expo.out', stagger: 0.045, clearProps: 'transform,filter' }, d);
      } else if (a === 'up') tl.from(n, { y: 26, opacity: 0, filter: 'blur(6px)', duration: 1, ease: 'expo.out', clearProps: 'transform,filter' }, d);
      else if (a === 'line') tl.from(n, { scaleX: 0, duration: 1.2, ease: 'expo.inOut' }, d);
      else if (a === 'fade') tl.from(n, { opacity: 0, x: 40, filter: 'blur(10px)', duration: 1.3, ease: 'expo.out' }, d);
      else if (a === 'stagger') tl.from(n.children, { y: 30, opacity: 0, filter: 'blur(6px)', duration: 0.9, ease: 'expo.out', stagger: 0.09 }, d);
      else if (a === 'fotos') { tl.from(n.children, { clipPath: 'inset(100% 0 0 0)', duration: 1.3, ease: 'expo.inOut', stagger: 0.12 }, d); tl.to($$('img', n), { scale: 1, duration: 3.5, ease: 'power2.out', stagger: 0.12 }, d); }
    });
    // contadores
    $$('.cifra b', el).forEach((b) => { const t = b.firstChild; if (!t || t.nodeType !== 3) return; const m = t.textContent.match(/^([\d.,]+)$/); if (!m) return; const fin = parseFloat(m[1].replace(/\./g, '').replace(',', '.')); if (!isFinite(fin)) return; const dec = (m[1].split(',')[1] || '').length; const o = { v: 0 }; gsap.to(o, { v: fin, duration: 1.8, delay: 0.5, ease: 'expo.out', onUpdate: () => (t.textContent = o.v.toLocaleString('es-CO', { minimumFractionDigits: dec, maximumFractionDigits: dec })) }); });
    return tl;
  }
  function ir(n) {
    n = Math.max(0, Math.min(B.length - 1, n)); if (n === i || ocupado) return;
    const dir = n > i ? 1 : -1; i = n; const b = B[i]; ocupado = true; setTimeout(() => (ocupado = false), 450);
    // salida
    if (actual) { const viejo = actual; const lim = limpiar; gsap.to(viejo, { opacity: 0, y: -24 * dir, filter: 'blur(10px)', duration: 0.5, ease: 'power2.in', onComplete: () => { viejo.remove(); lim?.(); } }); }
    // mundo
    document.body.dataset.fondo = b.fondo || 'mundo';
    if (b.cam) W.ir(b.cam, b.mood ? 1 : 2.8);
    W.capas.marca.visible = !!b.capas?.marca && !W.modeloListo; aplicarModelo(); W.capas.solar.visible = !!b.capas?.solar; W.capas.comp.visible = !!b.capas?.comp;
    gsap.to(W.U.uLuz, { value: b.fondo === 'denso' ? 0.6 : 1, duration: 1.5 });
    $('#c').style.visibility = b.mood || b.interior ? 'hidden' : 'visible';
    W.pausado = !!b.mood;
    W.bajoConsumo = b.fondo === 'denso' && !b.capas?.modelo && !b.mood;
    // entrada
    const el = document.createElement('div'); el.innerHTML = b.html(C); const esc = el.firstElementChild; $('#capa').appendChild(esc); actual = esc;
    animarEntrada(esc); const r = b.enter?.(esc, C); limpiar = typeof r === 'function' ? r : null;
    $$('figure[data-lupa]', esc).forEach((f) => (f.onclick = () => { $('#lupa img').src = f.dataset.lupa; $('#lupa p').textContent = f.dataset.t; $('#lupa').hidden = false; }));
    // interfaz
    $('#capNum').textContent = String(b.cap).padStart(2, '0'); $('#capNom').textContent = CAPS[b.cap]; $('#beatN').textContent = `${i + 1} / ${B.length}`;
    $$('#barra button').forEach((x, k) => { x.classList.toggle('on', k === b.cap); const tot = cuenta[k], hechos = B.slice(0, i + 1).filter((y) => y.cap === k).length; x.querySelector('i').style.width = (k < b.cap ? 100 : k === b.cap ? (hechos / tot) * 100 : 0) + '%'; });
    history.replaceState(null, '', '#' + (i + 1));
  }
  function aplicarModelo() { const b = B[i]; if (!b) return; const on = !!b.capas?.modelo && W.modeloListo; W.capas.modelo.visible = on; W.etiquetasOn = on && !!b.etiquetas; if (on && !W.revelado) { W.revelado = true; W.revelar(); } else if (on) { if (b.barrido) W.barrido(...b.barrido); else W.corteA(b.corte ?? (W.modeloAlto || 20) + 2); }
    W.resaltar(on ? b.resaltar : null); if (W.etHotel) W.ponerEtiquetas(b.puntos?.length ? b.puntos : W.etHotel); if (W.modeloListo) W.capas.marca.visible = !!b.capas?.marca && !on; gsap.to(W.U.uFoco, { value: on ? (b.foco || 140) : 0, duration: 1.6 }); if (on) W.actSombra?.(); }
  window.__ir = (n) => { ocupado = false; ir(n); };
  const sig = () => ir(i + 1), ant = () => ir(i - 1);
  $('#sig').onclick = sig; $('#ant').onclick = ant;
  addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); sig(); }
    if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); ant(); }
    if (e.key === 'm' || e.key === 'M') $('#indice').hidden = !$('#indice').hidden;
    if (e.key === 'Escape') { $('#indice').hidden = true; $('#lupa').hidden = true; }
    if (e.key === 'Home') ir(0); if (e.key === 'End') ir(B.length - 1);
  });
  let tx = null; addEventListener('touchstart', (e) => (tx = e.touches[0].clientX), { passive: true });
  addEventListener('touchend', (e) => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 60 && !e.target.closest('.comp,.mood,.lienzo,input')) dx < 0 ? sig() : ant(); tx = null; });

  // ---------- carga
  let listo = false; const t0 = performance.now();
  W.ir({ az: 205, el: 70, d: 60000 }, 0.01);
  (function f() { W.loop(); if (!listo) { const p = Math.min(1, (W.cargadas || 0) / 28); carga.style.width = p * 100 + '%'; if (p >= 1 || W.fotoLista || performance.now() - t0 > 3500) { listo = true; $('#carga').classList.add('fuera'); ir(Math.max(0, (parseInt(location.hash.slice(1)) || 1) - 1)); } } requestAnimationFrame(f); })();
  setInterval(() => { const a = W.atribucion(); $('#atrib').textContent = a ? 'Fotogrametría: Google · ' + a : ''; }, 3000);
})();
