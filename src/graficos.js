// Gráficos SVG interactivos del clima y entorno de Namay (Open-Meteo ERA5 2023–2025)
// typical[mes][hora] = [t °C, HR %, viento km/h, dir °, GHI, DNI, difusa, nubes %, lluvia mm/h]
import gsap from 'gsap';

export const MES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const MES_FULL = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const DIAS = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const f1 = (n) => n.toLocaleString('es-CO', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const f0 = (n) => Math.round(n).toLocaleString('es-CO');

export const ZN = {
  confort: { n: 'Confort sin ayuda', c: '#9cb36f', d: '20–26 °C con humedad aceptable' },
  internas: { n: 'Ganancias internas + inercia', c: '#d9a441', d: '17–20 °C: masa térmica, ocupantes y cerrar bien' },
  solar: { n: 'Calentamiento solar pasivo', c: '#c0703f', d: '12–17 °C: guardar el sol del día en pisos y muros' },
  deshum: { n: 'Control de humedad', c: '#7fb2cc', d: 'Temperatura buena pero HR > 80 %: ventilar, materiales transpirables' },
  ventilacion: { n: 'Ventilación natural', c: '#4f8fb0', d: '> 26 °C con humedad: ventilación cruzada' },
  masa: { n: 'Masa térmica + ventilación nocturna', c: '#96674b', d: '> 26 °C en aire seco' },
  frio: { n: 'Calefacción', c: '#6fa3c7', d: '< 12 °C' }
};

export function resumen(D) {
  const all = D.typical.flat();
  const tMed = all.reduce((s, r) => s + r[0], 0) / all.length;
  const hr = all.reduce((s, r) => s + r[1], 0) / all.length;
  const lluviaMes = D.typical.map((m, i) => m.reduce((s, r) => s + r[8], 0) * DIAS[i]);
  const hrMes = D.typical.map((m) => m.reduce((s, r) => s + r[1], 0) / 24);
  const tMes = D.typical.map((m) => m.reduce((s, r) => s + r[0], 0) / 24);
  let max = { t: -99 }, min = { t: 99 };
  D.typical.forEach((m, i) => m.forEach((r, h) => { if (r[0] > max.t) max = { t: r[0], m: i, h }; if (r[0] < min.t) min = { t: r[0], m: i, h }; }));
  const amp = D.typical.map((m) => Math.max(...m.map((r) => r[0])) - Math.min(...m.map((r) => r[0])));
  const fac = ['N', 'E', 'S', 'O', 'H'].reduce((o, k) => (o[k] = D.facade.reduce((s, f) => s + f[k], 0) / 12, o), {});
  return { tMed, hr, lluviaMes, hrMes, tMes, max, min, ampMed: amp.reduce((a, b) => a + b, 0) / 12, fac, lluviaAnual: lluviaMes.reduce((a, b) => a + b, 0) };
}

// ───────── Tooltip flotante compartido
let tipEl = null;
function getTip() {
  if (!tipEl) {
    tipEl = document.createElement('div');
    tipEl.className = 'g-tip';
    document.body.appendChild(tipEl);
  }
  return tipEl;
}
function showTip(e, html) {
  const t = getTip();
  t.innerHTML = html;
  t.classList.add('on');
  const pad = 16;
  const w = t.offsetWidth || 210, h = t.offsetHeight || 110;
  let x = e.clientX + pad, y = e.clientY + pad;
  if (x + w > innerWidth - 12) x = e.clientX - w - pad;
  if (y + h > innerHeight - 12) y = e.clientY - h - pad;
  t.style.left = Math.max(8, x) + 'px';
  t.style.top = Math.max(8, y) + 'px';
}
export function hideTip() {
  if (tipEl) tipEl.classList.remove('on');
}

// ───────── Escalas de color
const ramp = (v, stops) => {
  if (v <= stops[0][0]) return `rgb(${stops[0][1].join(',')})`;
  for (let i = 1; i < stops.length; i++) {
    if (v <= stops[i][0]) {
      const [a, ca] = stops[i - 1], [b, cb] = stops[i];
      const k = (v - a) / (b - a);
      return `rgb(${ca.map((c, j) => Math.round(c + (cb[j] - c) * k)).join(',')})`;
    }
  }
  return `rgb(${stops.at(-1)[1].join(',')})`;
};

const colT = (t) => ramp(t, [[12, [70, 110, 150]], [16, [110, 150, 160]], [19, [170, 180, 140]], [22, [217, 185, 143]], [25, [214, 140, 86]], [28, [180, 90, 60]], [32, [120, 40, 30]]]);
const colHR = (h) => ramp(h, [[55, [217, 185, 143]], [70, [154, 165, 142]], [80, [127, 178, 204]], [90, [79, 143, 176]], [100, [42, 82, 118]]]);
const colLL = (l) => ramp(l, [[0, [34, 26, 22]], [0.15, [62, 92, 116]], [0.4, [96, 150, 184]], [0.8, [127, 178, 204]], [1.5, [196, 224, 240]]]);
const colGHI = (g) => ramp(g, [[0, [26, 20, 16]], [120, [94, 62, 42]], [320, [180, 112, 62]], [560, [217, 164, 65]], [850, [245, 224, 168]]]);

const HM_MODOS = {
  t: { idx: 0, label: 'Temperatura', unit: '°C', min: 12, max: 31, col: colT, fmt: (v) => `${f1(v)} °C`, lo: '12 °C', hi: '31 °C' },
  hr: { idx: 1, label: 'Humedad', unit: '%', min: 55, max: 100, col: colHR, fmt: (v) => `${Math.round(v)} %`, lo: '55 %', hi: '100 %' },
  ll: { idx: 8, label: 'Lluvia', unit: 'mm/h', min: 0, max: 1.5, col: colLL, fmt: (v) => `${f1(v)} mm/h`, lo: '0 mm/h', hi: '1,5 mm/h' },
  ghi: { idx: 4, label: 'Radiación', unit: 'W/m²', min: 0, max: 850, col: colGHI, fmt: (v) => `${Math.round(v)} W/m²`, lo: '0 W/m²', hi: '850 W/m²' }
};

function confortTag(t, hr) {
  if (t >= 20 && t <= 26 && hr <= 80) return 'Confort';
  if (t >= 20 && t <= 26 && hr > 80) return 'Húmedo';
  if (t > 26) return 'Cálido';
  if (t >= 17) return 'Fresco';
  return 'Frío';
}

// ───────── 1. HEATMAP INTERACTIVO
export function heatmap(D) {
  const W = 760, cw = 26, ch = 28, x0 = 44, y0 = 10;
  let s = `<div class="g-bar">
    <div class="g-pills" data-hm-modos>
      <button class="g-pill on" data-m="t"><i style="background:#d68c56"></i>Temperatura</button>
      <button class="g-pill" data-m="hr"><i style="background:#7fb2cc"></i>Humedad</button>
      <button class="g-pill" data-m="ll"><i style="background:#4f8fb0"></i>Lluvia</button>
      <button class="g-pill" data-m="ghi"><i style="background:#d9a441"></i>Radiación</button>
    </div>
    <span class="g-hint">Pasa el cursor · clic en un mes para ver su curva 24h</span>
  </div>`;
  s += `<svg class="hm-svg" viewBox="0 0 ${W} ${y0 + ch * 12 + 44}">`;
  D.typical.forEach((m, i) => {
    s += `<text class="hm-lbl hm-row" data-m="${i}" x="${x0 - 10}" y="${y0 + i * ch + ch / 2 + 4}" text-anchor="end">${MES[i]}</text>`;
    m.forEach((r, h) => {
      s += `<rect class="hm" data-m="${i}" data-h="${h}" x="${x0 + h * cw}" y="${y0 + i * ch}" width="${cw - 2}" height="${ch - 2}" rx="2" fill="${colT(r[0])}"/>`;
    });
  });
  for (let h = 0; h < 24; h += 3) s += `<text class="hm-lbl hm-col" data-h="${h}" x="${x0 + h * cw + cw / 2}" y="${y0 + 12 * ch + 16}" text-anchor="middle">${h}h</text>`;
  s += `<g class="hm-escala"></g></svg>`;
  s += `<div class="g-detalle" data-hm-det>
    <div class="gd-info"><span class="gd-tit">Perfil horario anual</span><span class="gd-txt">Haz clic en cualquier mes o celda para comparar su curva de 24 horas contra el promedio del año.</span></div>
    <svg class="spark" viewBox="0 0 220 42"></svg>
  </div>`;
  return s;
}

export function montarHeatmap(el, D) {
  const svg = el.querySelector('.hm-svg');
  if (!svg) return;
  const cells = [...svg.querySelectorAll('.hm')];
  const rowLbls = [...svg.querySelectorAll('.hm-row')];
  const colLbls = [...svg.querySelectorAll('.hm-col')];
  const escG = svg.querySelector('.hm-escala');
  const det = el.querySelector('[data-hm-det]');
  const yEsc = 10 + 12 * 28 + 26;
  let modo = 't', mesFijo = null;

  const drawEscala = () => {
    const M = HM_MODOS[modo];
    let h = '';
    for (let k = 0; k < 20; k++) {
      const v = M.min + (k / 19) * (M.max - M.min);
      h += `<rect x="${44 + k * 17}" y="${yEsc}" width="17" height="7" fill="${M.col(v)}"/>`;
    }
    h += `<text x="44" y="${yEsc + 17}">${M.lo}</text><text x="${44 + 20 * 17}" y="${yEsc + 17}" text-anchor="end">${M.hi}</text>`;
    escG.innerHTML = h;
  };

  const drawSpark = (mIdx) => {
    const M = HM_MODOS[modo];
    const avg24 = Array.from({ length: 24 }, (_, h) => D.typical.reduce((s, m) => s + m[h][M.idx], 0) / 12);
    const cur24 = mIdx == null ? avg24 : D.typical[mIdx].map((r) => r[M.idx]);
    const all = [...avg24, ...cur24];
    const mn = Math.min(...all), mx = Math.max(...all), span = Math.max(0.1, mx - mn);
    const px = (h) => 4 + (h / 23) * 212, py = (v) => 36 - ((v - mn) / span) * 30;
    const ptsAvg = avg24.map((v, h) => `${px(h).toFixed(1)},${py(v).toFixed(1)}`).join(' ');
    const ptsCur = cur24.map((v, h) => `${px(h).toFixed(1)},${py(v).toFixed(1)}`).join(' ');
    const maxV = Math.max(...cur24), minV = Math.min(...cur24);
    const hMax = cur24.indexOf(maxV), hMin = cur24.indexOf(minV);
    const tit = det.querySelector('.gd-tit'), txt = det.querySelector('.gd-txt'), sp = det.querySelector('.spark');
    tit.textContent = mIdx == null ? `Promedio anual · ${M.label}` : `${MES_FULL[mIdx]} · ${M.label} (24h)`;
    txt.innerHTML = `Mín <b>${M.fmt(minV)}</b> (${hMin}:00) · Máx <b>${M.fmt(maxV)}</b> (${hMax}:00)${mIdx != null ? ' · línea punteada = promedio anual' : ''}`;
    sp.innerHTML = `
      <polyline points="${ptsAvg}" fill="none" stroke="rgba(243,236,226,.3)" stroke-width="1.2" stroke-dasharray="3 3"/>
      <polyline points="${ptsCur}" fill="none" stroke="#d9b98f" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="${px(hMax)}" cy="${py(maxV)}" r="3" fill="#d9b98f"/>
      <circle cx="${px(hMin)}" cy="${py(minV)}" r="3" fill="#7fb2cc"/>`;
  };

  const setModo = (m) => {
    modo = m;
    const M = HM_MODOS[modo];
    el.querySelectorAll('[data-hm-modos] button').forEach((b) => b.classList.toggle('on', b.dataset.m === m));
    cells.forEach((c) => {
      const r = D.typical[+c.dataset.m][+c.dataset.h];
      c.setAttribute('fill', M.col(r[M.idx]));
    });
    drawEscala();
    drawSpark(mesFijo);
  };

  const setMes = (mIdx) => {
    mesFijo = mesFijo === mIdx ? null : mIdx;
    svg.classList.toggle('con-foco', mesFijo != null);
    cells.forEach((c) => c.classList.toggle('row-on', +c.dataset.m === mesFijo));
    rowLbls.forEach((l) => l.classList.toggle('on', +l.dataset.m === mesFijo));
    drawSpark(mesFijo);
  };

  el.querySelectorAll('[data-hm-modos] button').forEach((b) => (b.onclick = () => setModo(b.dataset.m)));
  rowLbls.forEach((l) => (l.onclick = () => setMes(+l.dataset.m)));

  cells.forEach((c) => {
    const m = +c.dataset.m, h = +c.dataset.h, r = D.typical[m][h];
    c.addEventListener('pointerenter', (e) => {
      c.classList.add('act');
      rowLbls[m]?.classList.add('on');
      const colH = Math.round(h / 3) * 3;
      colLbls.forEach((l) => l.classList.toggle('on', +l.dataset.h === colH));
      showTip(e, `
        <div class="gt-t"><span>${MES[m]} · ${String(h).padStart(2, '0')}:00</span><span class="gt-badge">${confortTag(r[0], r[1])}</span></div>
        <div class="gt-grid">
          <span class="gt-k">Temperatura</span><span class="gt-v">${f1(r[0])} °C</span>
          <span class="gt-k">Humedad rel.</span><span class="gt-v">${Math.round(r[1])} %</span>
          <span class="gt-k">Viento</span><span class="gt-v">${f1(r[2])} km/h</span>
          <span class="gt-k">Lluvia</span><span class="gt-v">${f1(r[8])} mm/h</span>
          <span class="gt-k">Radiación</span><span class="gt-v">${Math.round(r[4])} W/m²</span>
        </div>`);
    });
    c.addEventListener('pointermove', (e) => {
      if (tipEl?.classList.contains('on')) showTip(e, tipEl.innerHTML);
    });
    c.addEventListener('pointerleave', () => {
      c.classList.remove('act');
      if (mesFijo !== m) rowLbls[m]?.classList.remove('on');
      colLbls.forEach((l) => l.classList.remove('on'));
      hideTip();
    });
    c.addEventListener('click', () => setMes(m));
  });

  drawEscala();
  drawSpark(null);
  gsap.from(cells, { opacity: 0, scale: 0.25, transformOrigin: 'center', duration: 0.45, stagger: { each: 0.002, from: 'start' }, ease: 'power2.out' });
  return () => hideTip();
}

// ───────── 2. LLUVIA, HUMEDAD Y TEMPERATURA INTERACTIVO
export function lluvia(D, R) {
  const W = 760, H = 300, x0 = 44, y0 = 20, bw = 48, gap = 12, mx = Math.max(...R.lluviaMes) * 1.14;
  const pyHR = (hr) => y0 + H - ((hr - 60) / 40) * H;
  const pyT = (t) => y0 + H - ((t - 15) / 10) * H;
  const cx = (i) => x0 + 10 + i * (bw + gap) + bw / 2;

  let s = `<div class="g-bar">
    <div class="g-pills" data-ll-capas>
      <button class="g-pill on" data-c="ll"><i style="background:#7fb2cc"></i>Lluvia (mm)</button>
      <button class="g-pill on" data-c="hr"><i style="background:#9cc3e6"></i>Humedad (%)</button>
      <button class="g-pill" data-c="tm"><i style="background:#d9b98f"></i>Temp. media (°C)</button>
    </div>
    <span class="g-hint">Pasa el cursor o haz clic en un mes</span>
  </div>`;

  s += `<svg class="ll-svg" viewBox="0 0 ${W} ${H + 38}">`;
  for (let v = 0; v <= mx; v += 100) {
    const y = y0 + H - (v / mx) * H;
    s += `<line class="eje" x1="${x0}" x2="${W - 44}" y1="${y}" y2="${y}"/><text x="${x0 - 8}" y="${y + 4}" text-anchor="end">${v}</text>`;
  }

  // columnas interactivas de fondo + barras
  R.lluviaMes.forEach((v, i) => {
    const h = (v / mx) * H, x = x0 + 10 + i * (bw + gap);
    s += `<g class="mes-col" data-i="${i}">
      <rect class="mes-bg" x="${x - gap / 2}" y="${y0}" width="${bw + gap}" height="${H}" rx="2"/>
      <rect class="barra capa-ll" data-h="${h}" x="${x}" y="${y0 + H - h}" width="${bw}" height="${h}" rx="2" fill="url(#gl)"/>
      <text x="${x + bw / 2}" y="${y0 + H + 18}" text-anchor="middle">${MES[i]}</text>
      <text class="capa-ll" x="${x + bw / 2}" y="${y0 + H - h - 7}" text-anchor="middle" style="fill:#f3ece2;font-size:10.5px">${Math.round(v)}</text>
    </g>`;
  });

  // línea HR
  const ptsHR = R.hrMes.map((hr, i) => `${cx(i)},${pyHR(hr)}`).join(' ');
  s += `<g class="capa-hr"><polyline class="linea-hr" points="${ptsHR}" fill="none" stroke="#9cc3e6" stroke-width="2.2"/>`;
  R.hrMes.forEach((hr, i) => (s += `<circle class="pt-hr" data-i="${i}" cx="${cx(i)}" cy="${pyHR(hr)}" r="4" fill="#9cc3e6" stroke="#120d0a" stroke-width="1.5"/>`));
  s += `<text x="${W - 38}" y="${pyHR(100) + 4}">100 %</text><text x="${W - 38}" y="${pyHR(60) + 4}">60 %</text></g>`;

  // línea Temp media (oculta al inicio, activable)
  const ptsT = R.tMes.map((t, i) => `${cx(i)},${pyT(t)}`).join(' ');
  s += `<g class="capa-tm" style="opacity:0;pointer-events:none"><polyline class="linea-tm" points="${ptsT}" fill="none" stroke="#d9b98f" stroke-width="2.2" stroke-dasharray="5 3"/>`;
  R.tMes.forEach((t, i) => (s += `<circle class="pt-tm" data-i="${i}" cx="${cx(i)}" cy="${pyT(t)}" r="4" fill="#d9b98f" stroke="#120d0a" stroke-width="1.5"/>`));
  s += `</g>`;

  s += `<defs><linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb2cc"/><stop offset="1" stop-color="#3d6a86"/></linearGradient></defs></svg>`;
  s += `<div class="g-detalle" data-ll-det>
    <div class="gd-info"><span class="gd-tit">Balance hídrico anual · ${f0(R.lluviaAnual)} mm</span><span class="gd-txt">Picos bimodales en <b>Abr–May</b> y <b>Oct–Nov</b>. Selecciona un mes para comparar su lluvia, humedad y temperatura.</span></div>
  </div>`;
  return s;
}

export function montarLluvia(el, D, R) {
  const svg = el.querySelector('.ll-svg');
  if (!svg) return;
  const cols = [...svg.querySelectorAll('.mes-col')];
  const det = el.querySelector('[data-ll-det]');
  const medLluvia = R.lluviaAnual / 12;
  let activo = null;

  // toggles de series
  el.querySelectorAll('[data-ll-capas] button').forEach((b) => {
    b.onclick = () => {
      b.classList.toggle('on');
      const on = b.classList.contains('on');
      svg.querySelectorAll('.capa-' + b.dataset.c).forEach((n) => {
        gsap.to(n, { opacity: on ? 1 : 0, duration: 0.35 });
      });
    };
  });

  const renderDet = (i) => {
    const tit = det.querySelector('.gd-tit'), txt = det.querySelector('.gd-txt');
    if (i == null) {
      tit.textContent = `Balance hídrico anual · ${f0(R.lluviaAnual)} mm`;
      txt.innerHTML = `Promedio mensual: <b>${f0(medLluvia)} mm</b> · HR media <b>${f0(R.hr)} %</b> · Temp. media <b>${f1(R.tMed)} °C</b>.`;
      return;
    }
    const ll = R.lluviaMes[i], pct = (ll / R.lluviaAnual) * 100;
    const temp = ll > medLluvia * 1.15 ? 'Temporada lluviosa' : ll < medLluvia * 0.75 ? 'Temporada seca' : 'Transición';
    tit.textContent = `${MES_FULL[i]} · ${temp}`;
    txt.innerHTML = `Lluvia <b>${Math.round(ll)} mm</b> (${f1(pct)} % del año) · Humedad <b>${Math.round(R.hrMes[i])} %</b> · Temp. media <b>${f1(R.tMes[i])} °C</b>`;
  };

  cols.forEach((g) => {
    const i = +g.dataset.i;
    const ll = R.lluviaMes[i], hr = R.hrMes[i], tm = R.tMes[i];
    const pct = (ll / R.lluviaAnual) * 100;
    const badge = ll > medLluvia * 1.15 ? 'Lluvioso' : ll < medLluvia * 0.75 ? 'Seco' : 'Transición';

    g.addEventListener('pointerenter', (e) => {
      svg.querySelector(`.pt-hr[data-i="${i}"]`)?.setAttribute('r', '6.5');
      svg.querySelector(`.pt-tm[data-i="${i}"]`)?.setAttribute('r', '6.5');
      showTip(e, `
        <div class="gt-t"><span>${MES_FULL[i]}</span><span class="gt-badge">${badge}</span></div>
        <div class="gt-grid">
          <span class="gt-k">Lluvia mensual</span><span class="gt-v">${Math.round(ll)} mm (${f1(pct)} %)</span>
          <span class="gt-k">Humedad media</span><span class="gt-v">${Math.round(hr)} %</span>
          <span class="gt-k">Temp. media</span><span class="gt-v">${f1(tm)} °C</span>
        </div>`);
    });
    g.addEventListener('pointermove', (e) => {
      if (tipEl?.classList.contains('on')) showTip(e, tipEl.innerHTML);
    });
    g.addEventListener('pointerleave', () => {
      if (activo !== i) {
        svg.querySelector(`.pt-hr[data-i="${i}"]`)?.setAttribute('r', '4');
        svg.querySelector(`.pt-tm[data-i="${i}"]`)?.setAttribute('r', '4');
      }
      hideTip();
    });
    g.addEventListener('click', () => {
      activo = activo === i ? null : i;
      cols.forEach((c) => c.classList.toggle('on', +c.dataset.i === activo));
      svg.querySelectorAll('.pt-hr, .pt-tm').forEach((p) => p.setAttribute('r', +p.dataset.i === activo ? '6.5' : '4'));
      renderDet(activo);
    });
  });

  gsap.from(svg.querySelectorAll('.barra'), { scaleY: 0, transformOrigin: 'bottom', duration: 0.9, stagger: 0.05, ease: 'expo.out' });
  const l = svg.querySelector('.linea-hr');
  if (l) { const L = l.getTotalLength(); gsap.fromTo(l, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.6, delay: 0.45 }); }
  return () => hideTip();
}

// ───────── 3. ROSA DE VIENTOS INTERACTIVA (ANUAL + 12 MESES + FILTRO VELOCIDAD)
const DIR_16 = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];
const VEL_COLS = ['#d9b98f', '#c08a5b', '#9a5a3a', '#5a2f20'];
const VEL_LBL = ['< 5 km/h', '5–10 km/h', '10–15 km/h', '> 15 km/h'];

export function rosa(D) {
  let s = `<div class="g-bar" style="justify-content:center;margin-bottom:8px">
    <div class="g-pills" data-rosa-mes>
      <button class="g-pill sm on" data-idx="12">Anual</button>
      ${MES.map((m, i) => `<button class="g-pill sm" data-idx="${i}">${m}</button>`).join('')}
    </div>
  </div>`;
  s += `<svg class="rosa-svg" viewBox="0 0 400 410"></svg>`;
  return s;
}

export function montarRosa(el, D) {
  const svg = el.querySelector('.rosa-svg');
  if (!svg) return;
  const C = 200, R0 = 28;
  let idx = 12, filtroVel = null;

  // Hacer la leyenda de la columna izquierda interactiva para filtrar velocidades
  const ley = el.querySelector('.leyenda');
  if (ley) {
    ley.innerHTML = VEL_LBL.map((lbl, j) => `<button class="ley-btn" data-v="${j}"><i style="background:${VEL_COLS[j]}"></i>${lbl}</button>`).join('');
    ley.querySelectorAll('.ley-btn').forEach((b) => {
      b.onclick = () => {
        const v = +b.dataset.v;
        filtroVel = filtroVel === v ? null : v;
        ley.querySelectorAll('.ley-btn').forEach((x) => {
          const xv = +x.dataset.v;
          x.classList.toggle('on', filtroVel === xv);
          x.classList.toggle('off', filtroVel != null && filtroVel !== xv);
        });
        render(false);
      };
    });
  }

  const render = (anim = true) => {
    const r = D.rose[idx];
    const totals = r.d.map((b) => b.reduce((a, c, j) => a + (filtroVel == null || filtroVel === j ? c : 0), 0));
    const mx = Math.max(1, ...totals);
    const domIdx = totals.indexOf(Math.max(...totals));

    let s = '';
    [.25, .5, .75, 1].forEach((k) => {
      s += `<circle cx="${C}" cy="${C}" r="${R0 + k * 145}" fill="none" class="eje"/>`;
      s += `<text x="${C + 4}" y="${C - R0 - k * 145 + 11}" style="font-size:9.5px">${f1(mx * k)} %</text>`;
    });
    // líneas cardinales suaves
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      s += `<line x1="${C + R0 * Math.cos(a)}" y1="${C + R0 * Math.sin(a)}" x2="${C + (R0 + 145) * Math.cos(a)}" y2="${C + (R0 + 145) * Math.sin(a)}" stroke="rgba(243,236,226,.07)" stroke-width="1"/>`;
    }

    r.d.forEach((b, i) => {
      let acc = 0;
      const a0 = ((i - 0.42) / 16) * Math.PI * 2 - Math.PI / 2;
      const a1 = ((i + 0.42) / 16) * Math.PI * 2 - Math.PI / 2;
      b.forEach((v, j) => {
        if (!v || (filtroVel != null && filtroVel !== j)) return;
        const ri = R0 + (acc / mx) * 145, ro = R0 + ((acc + v) / mx) * 145;
        acc += v;
        const p = (rr, a) => `${(C + rr * Math.cos(a)).toFixed(2)},${(C + rr * Math.sin(a)).toFixed(2)}`;
        s += `<path class="petalo" data-dir="${i}" data-vel="${j}" data-v="${v}" data-tot="${totals[i]}" d="M${p(ri, a0)} L${p(ro, a0)} A${ro} ${ro} 0 0 1 ${p(ro, a1)} L${p(ri, a1)} A${ri} ${ri} 0 0 0 ${p(ri, a0)}Z" fill="${VEL_COLS[j]}"/>`;
      });
    });

    ['N', 'E', 'S', 'O'].forEach((t, i) => {
      const a = (i / 4) * Math.PI * 2 - Math.PI / 2;
      s += `<text x="${C + 186 * Math.cos(a)}" y="${C + 186 * Math.sin(a) + 4}" text-anchor="middle" style="fill:#d9b98f;font-weight:600;font-size:12px">${t}</text>`;
    });
    s += `<circle cx="${C}" cy="${C}" r="${R0}" fill="#120d0a" stroke="rgba(217,185,143,.35)"/>`;
    s += `<text x="${C}" y="${C - 2}" text-anchor="middle" style="font-size:9px;letter-spacing:.1em;text-transform:uppercase">calma</text>`;
    s += `<text x="${C}" y="${C + 12}" text-anchor="middle" style="fill:#f3ece2;font-size:12px;font-weight:600">${f1(r.calm)} %</text>`;
    s += `<text x="${C}" y="405" text-anchor="middle" style="font-size:10px;fill:rgba(243,236,226,.55)">Dominante: ${DIR_16[domIdx]} (${f1(totals[domIdx])} %) · ${idx === 12 ? 'Promedio anual' : MES_FULL[idx]}</text>`;
    svg.innerHTML = s;

    const petalos = [...svg.querySelectorAll('.petalo')];
    petalos.forEach((p) => {
      const dir = +p.dataset.dir, vel = +p.dataset.vel, v = +p.dataset.v, tot = +p.dataset.tot;
      p.addEventListener('pointerenter', (e) => {
        svg.classList.add('con-foco');
        petalos.forEach((x) => x.classList.toggle('on', +x.dataset.dir === dir));
        showTip(e, `
          <div class="gt-t"><span>Dirección ${DIR_16[dir]}</span><span class="gt-badge">${idx === 12 ? 'Anual' : MES[idx]}</span></div>
          <div class="gt-grid">
            <span class="gt-k">Rango ${VEL_LBL[vel]}</span><span class="gt-v">${f1(v)} %</span>
            <span class="gt-k">Total sector ${DIR_16[dir]}</span><span class="gt-v">${f1(tot)} %</span>
            <span class="gt-k">Calma del periodo</span><span class="gt-v">${f1(r.calm)} %</span>
          </div>`);
      });
      p.addEventListener('pointermove', (e) => {
        if (tipEl?.classList.contains('on')) showTip(e, tipEl.innerHTML);
      });
      p.addEventListener('pointerleave', () => {
        svg.classList.remove('con-foco');
        petalos.forEach((x) => x.classList.remove('on'));
        hideTip();
      });
    });

    if (anim) gsap.from(petalos, { scale: 0, transformOrigin: `${C}px ${C}px`, duration: 0.7, stagger: 0.008, ease: 'back.out(1.3)' });
  };

  el.querySelectorAll('[data-rosa-mes] button').forEach((b) => {
    b.onclick = () => {
      idx = +b.dataset.idx;
      el.querySelectorAll('[data-rosa-mes] button').forEach((x) => x.classList.toggle('on', x === b));
      render(true);
    };
  });

  render(true);
  return () => hideTip();
}

// ───────── 4. RADIACIÓN POR FACHADAS INTERACTIVA (SINCRONIZADA CON FECHA SOLAR)
const FACH_INFO = {
  N: { nom: 'Norte', tip: 'Recibe sol directo principalmente entre mayo y julio.' },
  E: { nom: 'Oriente', tip: 'Sol suave de la mañana: ideal para despertar y ventilar.' },
  S: { nom: 'Sur', tip: 'Recibe sol bajo entre noviembre y enero.' },
  O: { nom: 'Occidente', tip: 'Sol de la tarde: conviene filtrar con celosías y aleros.' },
  H: { nom: 'Cubierta', tip: 'Mayor carga térmica todo el año: exige alero, sombra y aislamiento.' }
};

export function fachadas(R) {
  const k = ['N', 'E', 'S', 'O', 'H'], mx = 6.2;
  let s = `<div class="graf-fach"><svg class="fach-svg" viewBox="0 0 420 228">`;
  k.forEach((c, i) => {
    const v = R.fac[c], w = (v / mx) * 280, y = 12 + i * 40;
    s += `<g class="f-row" data-k="${c}">
      <rect x="0" y="${y - 4}" width="420" height="34" fill="transparent"/>
      <text x="72" y="${y + 16}" text-anchor="end">${FACH_INFO[c].nom}</text>
      <rect x="82" y="${y}" width="280" height="22" rx="2" fill="rgba(243,236,226,.06)"/>
      <rect class="hb" data-k="${c}" x="82" y="${y}" width="${w}" height="22" rx="2" fill="${c === 'H' ? '#d9a441' : '#c0703f'}" opacity="${c === 'H' ? 1 : 0.65 + v / 12}"/>
      <text class="hv" data-k="${c}" x="${88 + w}" y="${y + 15}" style="fill:#f3ece2;font-weight:600">${f1(v)}</text>
    </g>`;
  });
  s += `<text class="f-sub" x="82" y="220" style="font-size:10px;fill:rgba(243,236,226,.55)">kWh/m²·día · promedio anual (pasa el cursor)</text></svg></div>`;
  return s;
}

export function montarFachadas(el, D, R) {
  const svg = el.querySelector('.fach-svg');
  if (!svg) return { setPeriodo: () => {}, destroy: () => {} };
  const mx = 6.2;
  let curData = R.fac, curLabel = 'Promedio anual';

  const setPeriodo = (mesIdx) => {
    curData = mesIdx == null ? R.fac : D.facade[mesIdx];
    curLabel = mesIdx == null ? 'Promedio anual' : MES_FULL[mesIdx];
    svg.querySelector('.f-sub').textContent = `kWh/m²·día · ${curLabel} (pasa el cursor)`;
    ['N', 'E', 'S', 'O', 'H'].forEach((c) => {
      const v = curData[c], w = (v / mx) * 280;
      const bar = svg.querySelector(`.hb[data-k="${c}"]`);
      const val = svg.querySelector(`.hv[data-k="${c}"]`);
      gsap.to(bar, { attr: { width: w }, duration: 0.75, ease: 'expo.out' });
      gsap.to(val, { attr: { x: 88 + w }, duration: 0.75, ease: 'expo.out' });
      val.textContent = f1(v);
    });
  };

  const rows = [...svg.querySelectorAll('.f-row')];
  rows.forEach((row) => {
    const k = row.dataset.k;
    row.addEventListener('pointerenter', (e) => {
      svg.classList.add('con-foco');
      rows.forEach((r) => r.classList.toggle('on', r === row));
      const v = curData[k], pctH = (v / curData.H) * 100;
      showTip(e, `
        <div class="gt-t"><span>${FACH_INFO[k].nom}</span><span class="gt-badge">${curLabel}</span></div>
        <div class="gt-grid">
          <span class="gt-k">Radiación diaria</span><span class="gt-v">${f1(v)} kWh/m²</span>
          <span class="gt-k">Respecto a cubierta</span><span class="gt-v">${Math.round(pctH)} %</span>
        </div>
        <div class="gt-sub">${FACH_INFO[k].tip}</div>`);
    });
    row.addEventListener('pointermove', (e) => {
      if (tipEl?.classList.contains('on')) showTip(e, tipEl.innerHTML);
    });
    row.addEventListener('pointerleave', () => {
      svg.classList.remove('con-foco');
      rows.forEach((r) => r.classList.remove('on'));
      hideTip();
    });
  });

  gsap.from(svg.querySelectorAll('.hb'), { attr: { width: 0 }, duration: 1.1, stagger: 0.08, ease: 'expo.out', delay: 0.35 });
  return { setPeriodo, destroy: () => hideTip() };
}

// ───────── 5. MAPA DE RUTAS INTERACTIVO
const RUTA_COLS = {
  'Bogotá (Calle 80 / Autopista Medellín)': '#d9b98f',
  'Facatativá': '#c08a5b',
  'Villeta': '#9cb36f',
  'Sasaima': '#9aa58e',
  'Albán (casco urbano)': '#7fb2cc'
};

export function rutas(E) {
  const all = Object.values(E.rutas).filter((r) => r.km < 120).flatMap((r) => r.geo);
  const la = all.map((p) => p[0]), lo = all.map((p) => p[1]);
  const [a0, a1, o0, o1] = [Math.min(...la), Math.max(...la), Math.min(...lo), Math.max(...lo)];
  const W = 560, H = 400, k = Math.min(W / (o1 - o0), H / (a1 - a0)) * 0.9;
  const P = ([y, x]) => [20 + (x - o0) * k, H - 10 - (y - a0) * k];

  let s = `<div class="g-bar">
    <div class="g-pills" data-rutas-btns>
      <button class="g-pill sm on" data-r="all">Todas</button>
      ${Object.entries(RUTA_COLS).map(([n, c]) => {
        const short = n.replace(' (Calle 80 / Autopista Medellín)', '').replace(' (casco urbano)', '');
        return `<button class="g-pill sm" data-r="${n}"><i style="background:${c}"></i>${short}</button>`;
      }).join('')}
    </div>
  </div>`;

  s += `<svg class="rutas-svg" viewBox="0 0 ${W + 40} ${H + 20}">`;
  for (const [n, r] of Object.entries(E.rutas)) {
    if (!RUTA_COLS[n]) continue;
    const pts = r.geo.map((p) => P(p).map((v) => v.toFixed(1)).join(',')).join(' ');
    const o = P(r.geo[0]);
    const short = n.replace(' (Calle 80 / Autopista Medellín)', '').replace(' (casco urbano)', '');
    s += `<g class="ruta-g" data-r="${n}">
      <polyline class="ruta-hit" points="${pts}"/>
      <polyline class="ruta" points="${pts}" fill="none" stroke="${RUTA_COLS[n]}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <circle class="ruta-dot" cx="${o[0]}" cy="${o[1]}" r="5" fill="${RUTA_COLS[n]}" stroke="#120d0a" stroke-width="1.5"/>
      <text x="${o[0] + 10}" y="${o[1] + 4}" style="fill:#f3ece2;font-weight:500">${short}</text>
      <circle class="ruta-mov" r="4" fill="#f3ece2" opacity="0"/>
    </g>`;
  }
  const d = P(E.rutas['Villeta'].geo.at(-1));
  s += `<circle cx="${d[0]}" cy="${d[1]}" r="12" fill="none" stroke="#f3d9a8" stroke-width="1.5" class="pulso"/>
    <circle cx="${d[0]}" cy="${d[1]}" r="4.5" fill="#f3d9a8"/>
    <text x="${d[0] - 12}" y="${d[1] - 14}" text-anchor="end" style="fill:#f3d9a8;font-weight:600">Hacienda Namay</text>`;
  return s + '</svg>';
}

export function montarRutas(el, E) {
  const svg = el.querySelector('.rutas-svg');
  if (!svg) return;
  const groups = [...svg.querySelectorAll('.ruta-g')];
  const btns = [...el.querySelectorAll('[data-rutas-btns] button')];
  const cards = [...el.querySelectorAll('.cifra[data-r]')];
  let sel = null, anims = [];

  const stopDot = () => {
    anims.forEach((a) => a.kill());
    anims = [];
    svg.querySelectorAll('.ruta-mov').forEach((c) => c.setAttribute('opacity', '0'));
  };

  const animateDot = (g) => {
    stopDot();
    const line = g.querySelector('.ruta'), dot = g.querySelector('.ruta-mov');
    if (!line || !dot) return;
    const L = line.getTotalLength();
    dot.setAttribute('opacity', '1');
    const obj = { t: 0 };
    anims.push(gsap.to(obj, {
      t: 1, duration: 2.2, repeat: -1, ease: 'power1.inOut',
      onUpdate: () => {
        const pt = line.getPointAtLength(obj.t * L);
        dot.setAttribute('cx', pt.x);
        dot.setAttribute('cy', pt.y);
      }
    }));
  };

  const activar = (nombre, pin = false) => {
    if (pin) sel = sel === nombre ? null : nombre;
    const target = nombre ?? sel;
    svg.classList.toggle('con-foco', !!target);
    groups.forEach((g) => {
      const on = g.dataset.r === target;
      g.classList.toggle('on', on);
      if (on) animateDot(g);
    });
    if (!target) stopDot();
    btns.forEach((b) => b.classList.toggle('on', (!target && b.dataset.r === 'all') || b.dataset.r === target));
    cards.forEach((c) => c.classList.toggle('on', c.dataset.r === target));
  };

  const tipFor = (n) => {
    const r = E.rutas[n];
    if (!r) return '';
    const vel = (r.km / (r.min / 60));
    const short = n.replace(' (Calle 80 / Autopista Medellín)', '').replace(' (casco urbano)', '');
    return `<div class="gt-t"><span>${short} → Namay</span></div>
      <div class="gt-grid">
        <span class="gt-k">Tiempo estimado</span><span class="gt-v">${r.min} min</span>
        <span class="gt-k">Distancia</span><span class="gt-v">${f1(r.km)} km</span>
        <span class="gt-k">Vel. media ruta</span><span class="gt-v">${f0(vel)} km/h</span>
      </div>`;
  };

  groups.forEach((g) => {
    const n = g.dataset.r;
    g.addEventListener('pointerenter', (e) => {
      activar(n, false);
      showTip(e, tipFor(n));
    });
    g.addEventListener('pointermove', (e) => {
      if (tipEl?.classList.contains('on')) showTip(e, tipEl.innerHTML);
    });
    g.addEventListener('pointerleave', () => {
      activar(null, false);
      hideTip();
    });
    g.addEventListener('click', () => activar(n, true));
  });

  btns.forEach((b) => {
    b.onclick = () => {
      if (b.dataset.r === 'all') { sel = null; activar(null, false); }
      else activar(b.dataset.r, true);
    };
  });

  cards.forEach((c) => {
    c.addEventListener('pointerenter', () => activar(c.dataset.r, false));
    c.addEventListener('pointerleave', () => activar(null, false));
    c.addEventListener('click', () => activar(c.dataset.r, true));
  });

  svg.querySelectorAll('.ruta').forEach((p, i) => {
    const L = p.getTotalLength();
    gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.8, delay: 0.25 + i * 0.2, ease: 'power2.inOut', onComplete: () => (p.style.strokeDasharray = 'none') });
  });

  return () => { stopDot(); hideTip(); };
}

// ───────── Zonas bioclimáticas y dispersión (compatibilidad)
export function zonas(D) {
  const orden = ['internas', 'confort', 'deshum', 'solar', 'ventilacion', 'masa', 'frio'];
  const mx = Math.max(...orden.map((k) => D.zones[k]));
  let s = '<div class="zonas">';
  for (const k of orden) {
    const z = ZN[k], v = D.zones[k];
    s += `<div class="zona"><div class="zt"><b>${z.n}</b><span>${f1(v)} %</span></div><div class="zb"><i style="--w:${(v / mx) * 100}%;background:${z.c}"></i></div><small>${z.d}</small></div>`;
  }
  return s + '</div>';
}

export function dispersion(M) {
  const W = 620, H = 340, x0 = 50, y0 = 16, xs = (n) => x0 + (Math.log10(n + 1) / Math.log10(500)) * (W - x0 - 20), ys = (r) => y0 + H - ((r - 3.4) / 1.7) * H;
  let s = `<svg viewBox="0 0 ${W} ${H + 50}">`;
  for (let r = 3.5; r <= 5.01; r += 0.5) s += `<line class="eje" x1="${x0}" x2="${W - 20}" y1="${ys(r)}" y2="${ys(r)}"/><text x="${x0 - 8}" y="${ys(r) + 4}" text-anchor="end">${f1(r)}</text>`;
  [1, 10, 50, 100, 300].forEach((n) => (s += `<text x="${xs(n)}" y="${y0 + H + 18}" text-anchor="middle">${n}</text>`));
  s += `<text x="${W / 2}" y="${y0 + H + 40}" text-anchor="middle" style="font-size:10px">número de reseñas en Google (escala log)</text>`;
  for (const c of M.comp) if (c.r) s += `<circle class="pt" cx="${xs(c.nr)}" cy="${ys(c.r)}" r="${c.km < 5 ? 6 : 4.5}" fill="${c.km < 5 ? '#c08a5b' : 'rgba(243,236,226,.35)'}"><title>${c.n} · ${f1(c.r)} ★ · ${c.nr} reseñas · ${f1(c.km)} km</title></circle>`;
  const n = M.namay; s += `<circle cx="${xs(n.nr)}" cy="${ys(n.r)}" r="16" fill="none" stroke="#f3d9a8" stroke-width="1.5" class="pulso"/><circle cx="${xs(n.nr)}" cy="${ys(n.r)}" r="7" fill="#f3d9a8"/><text x="${xs(n.nr) + 22}" y="${ys(n.r) + 4}" style="fill:#f3d9a8;font-weight:600">Hacienda Namay · 4,9 ★ · 18</text>`;
  return s + '</svg>';
}
