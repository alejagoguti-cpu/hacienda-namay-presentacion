// Tierra tejida — motor frase por frase (estilo kennedy-video) sobre el mundo real de Namay
import './tejida.css';
import gsap from 'gsap';
import { crearMundo } from './mundo.js';
import { resumen } from './graficos.js';
import { montarArboles } from './arboles.js';
import { PARTES, guion } from './tejida.js';
import { crearX } from './tejida-ui.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const json = (u) => fetch(u).then((r) => r.json());
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

(async () => {
  const W = crearMundo($('#c'));
  const irBase = W.ir; W.ir = (v, d) => irBase({ ...v, giro: 0 }, d);
  const D = await json('./data/namay-clima.json');
  const R = resumen(D);
  const B = guion({ D, R });
  window.W = W; window.__B = B;

  W.cargarModelo('./modelo/namay_modelo').then(() => {
    W.modeloListo = true; W.U.uHueco.value = 62; aplicarMundo(true); iniciarHotel();
  }).catch((e) => console.warn('modelo', e));
  // el hotel pesado (Blender, 20 MB) se carga al pulsar «Comenzar»: así no traba el video de la portada
  let hotelIniciado = false;
  function iniciarHotel() {
    if (hotelIniciado || !W.modeloListo || !arrancado) return; hotelIniciado = true;
    if (!location.search.includes('sinhotel')) W.cargarHotel('./modelo/hotel.glb').then(() => {
      aplicarMundo(true);
      const plantar = () => (location.search.includes('sinarb') || W.MOVIL ? 0 : W.fotoLista ? montarArboles(W).catch((e) => console.warn('arboles', e)) : setTimeout(plantar, 600));
      setTimeout(plantar, 400);
    }).catch((e) => console.warn('hotel', e));
  }

  // estado del mundo acumulado: cada frase hereda lo de la anterior y cambia solo lo que declara
  const WS = []; B.forEach((b, k) => { WS[k] = { ...(WS[k - 1] || { cam: null, corte: null, resaltar: null, puntos: null, foco: 0, velo: 0, noche: 0 }), ...(b.w || {}) }; });

  const X = crearX({ W, D, R, gsap });
  let i = -1, previo = null;
  function aplicarMundo(forzar = false, rapido = false) {
    const s = WS[i]; if (!s) return;
    if (s.cam && (forzar || s.cam !== previo?.cam)) W.ir(s.cam, rapido ? 1.2 : s.cam.dur || 2.8);
    W.capas.marca.visible = false;
    const on = !!W.modeloListo; W.capas.modelo.visible = on;
    if (on) W.corteA(s.corte ?? (W.modeloAlto || 20) + 2, s.corteDur || 2.4);
    W.resaltar(s.resaltar || null);
    W.etiquetasOn = !!s.puntos?.length; if (s.puntos?.length) W.ponerEtiquetas(s.puntos);
    gsap.to(W.U.uFoco, { value: s.foco || 0, duration: 1.6, overwrite: true });
    document.getElementById('velo').classList.toggle('pleno', (s.velo || 0) >= 0.85); gsap.to('#velo', { overwrite: true, opacity: s.velo || 0, duration: rapido ? 0.3 : 1.2 });
    document.body.classList.toggle('noche', !!s.noche);
    gsap.to(W.U.uLuz, { value: s.noche ? 0.35 : 1, duration: 2.2, overwrite: true });
    gsap.to(W.r, { toneMappingExposure: s.noche ? 0.55 : 1.06, duration: 2.2, overwrite: true });
    previo = s;
  }

  // ---------- HUD
  const cuenta = PARTES.map((_, k) => B.filter((b) => b.cap === k).length);
  $('#hud-prog').innerHTML = PARTES.map((_, k) => `<div style="--f:${cuenta[k]}"><i></i></div>`).join('');
  function hud() {
    const b = B[i], P = PARTES[b.cap];
    $('#hud-sec b').textContent = `0${b.cap + 1} · ${P.quien}`; $('#hud-sec span').textContent = P.tema;
    $('#hud-n').textContent = `${String(i + 1).padStart(2, '0')} / ${B.length}`;
    $$('#hud-prog i').forEach((x, k) => { const hechos = B.slice(0, i + 1).filter((y) => y.cap === k).length; x.style.width = (hechos / cuenta[k]) * 100 + '%'; });
    $('#subtitulo').textContent = b.t;
    pres();
  }

  // ---------- avanzar / retroceder (← reconstruye el estado exacto)
  function ir(n) {
    n = Math.max(0, Math.min(B.length - 1, n)); if (n === i) return;
    const adelante = n === i + 1; i = n; const b = B[i];
    aplicarMundo(false, !adelante);
    if (adelante && b.mantener) { X.R.rapido = false; b.a?.(X); }
    else {
      let k = i; while (k > 0 && B[k].mantener) k--;
      X.limpiar(!adelante);
      if (k < i) { X.R.rapido = true; for (let j = k; j < i; j++) B[j].a?.(X); X.terminar(); }
      X.R.rapido = !adelante; b.a?.(X); if (!adelante) X.terminar(); X.R.rapido = false;
    }
    document.body.classList.toggle('sinret', !b.ret);
    hud();
  }
  window.__ir = ir;
  const sig = () => ir(i + 1), ant = () => ir(i - 1);
  const teclas = (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (!arrancado) { if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); empezar(); } return; }
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); sig(); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); ant(); }
    else if (e.key === 'f' || e.key === 'F') (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
    else if (e.key === 't' || e.key === 'T') document.body.classList.toggle('subs');
    else if (e.key === 'b' || e.key === 'B') document.body.classList.toggle('sintexto');
    else if (e.key === 'p' || e.key === 'P') abrirPres();
    else if (e.key === 'Home') ir(0); else if (e.key === 'End') ir(B.length - 1);
  };
  addEventListener('keydown', teclas);
  addEventListener('click', (e) => { if (!arrancado || W.arrastrado || e.target.closest('.inter,#inicio')) return; sig(); });
  addEventListener('contextmenu', (e) => { if (!arrancado) return; e.preventDefault(); ant(); });

  // ---------- cronómetro (tiempos del guion: 0–2:30 · 2:30–6:00 · 6:00–10:00)
  let t0 = null, arrancado = false;
  setInterval(() => {
    if (t0 == null || i < 0) return; const s = (performance.now() - t0) / 1000, P = PARTES[B[i].cap];
    const el = $('#hud-reloj'); el.textContent = `${mmss(s)} / ${mmss(P.fin)}`; el.classList.toggle('tarde', s > P.fin);
    if (pv && !pv.closed) { const r = pv.document.getElementById('reloj'); r.textContent = mmss(s); r.style.color = s > P.fin ? '#d7a58a' : '#f2ece3'; pv.document.getElementById('meta').textContent = `${P.quien}: ${mmss(P.ini)} – ${mmss(P.fin)}`; }
  }, 250);

  // ---------- vista de presentador (P): frase actual, acción en escena, siguiente, cronómetro
  let pv = null;
  function abrirPres() {
    pv = open('', 'namay-presentador', 'width=980,height=640'); if (!pv) return;
    pv.document.title = 'Presentador · Tierra tejida';
    pv.document.body.innerHTML = `<style>body{margin:0;background:#1f1d19;color:#f2ece3;font:16px/1.5 'Inter Tight',system-ui;padding:28px;display:grid;gap:18px}
      .k{font:500 11px 'Inter Tight',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#d7a58a}#reloj{font:200 72px 'Inter Tight',system-ui;letter-spacing:-.05em}
      #actual{font:300 28px/1.3 'Inter Tight',system-ui;letter-spacing:-.02em}#dir{color:#c9bfae;font-style:italic}#sigt{color:#8d8378}
      button{all:unset;cursor:pointer;padding:14px 26px;border:1px solid #d7a58a;color:#d7a58a;font:700 14px system-ui;margin-right:8px}.fila{display:flex;justify-content:space-between;align-items:end}</style>
      <div class="fila"><div><div class="k" id="quien"></div><div id="reloj">00:00</div><div class="k" id="meta" style="color:#8d8378"></div></div><div><button id="ant">← Anterior</button><button id="sig">Siguiente →</button></div></div>
      <div><div class="k">Acción en escena</div><div id="dir"></div></div>
      <div><div class="k">Ahora</div><div id="actual"></div></div>
      <div><div class="k">Sigue</div><div id="sigt"></div></div>`;
    pv.document.getElementById('sig').onclick = sig; pv.document.getElementById('ant').onclick = ant;
    pv.addEventListener('keydown', teclas); pres();
  }
  function pres() {
    if (!pv || pv.closed || i < 0) return; const b = B[i], d = pv.document;
    d.getElementById('quien').textContent = `0${b.cap + 1} · ${PARTES[b.cap].quien} · frase ${i + 1}/${B.length}`;
    d.getElementById('dir').textContent = b.dir || '—'; d.getElementById('actual').textContent = b.t;
    d.getElementById('sigt').textContent = B[i + 1] ? (B[i + 1].dir ? `[${B[i + 1].dir}] ` : '') + B[i + 1].t : 'Fin';
  }

  // ---------- carga e inicio
  W.ir({ az: 230, el: 62, d: 70000 }, 0.01);
  const barra = $('#inicio .carga i'); const tc = performance.now();
  let cuadro = 0; (function f() { if (arrancado || cuadro++ % 3 === 0) W.loop(); barra.style.width = Math.min(100, ((W.cargadas || 0) / 160) * 100 + ((performance.now() - tc) / 120)) + '%'; requestAnimationFrame(f); })();
  // siempre empieza en la frase 1 (para ensayar desde otra: guion.html?f=20)
  const n0 = Math.max(0, (parseInt(new URLSearchParams(location.search).get('f')) || 1) - 1);
  function empezar() {
    if (arrancado) return; arrancado = true; t0 = performance.now(); iniciarHotel();
    // precarga en segundo plano el recorrido 3D de Diana (lo usa la plataforma de reservas al final)
    setTimeout(() => { const T = 'https://dianafonseca0908-lang.github.io/HACIENDA-NAMAY/', mov = W.MOVIL;
      [T, T + 'habitacion.glb', T + (mov ? 'contexto_m.glb' : 'contexto.glb'), T + (mov ? 'techo_bambu_m.glb' : 'techo_bambu.glb'), T + 'materials.json', T + 'tour.js'].forEach((h) => { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = h; document.head.appendChild(l); }); }, 25000);
    $('#inicio').classList.add('fuera'); setTimeout(() => $('#inicio').remove(), 1400);
    if (n0 > 0) { i = -1; ir(n0); } else ir(0);
  }
  $('#empezar').onclick = (e) => { e.stopPropagation(); empezar(); };
  setInterval(() => { const a = W.atribucion(); $('#atrib').textContent = a ? 'Fotogrametría: Google · ' + a : ''; }, 3000);
})();
