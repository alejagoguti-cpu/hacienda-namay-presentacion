// Gráficos SVG arquitectónicos e interactivos · Hacienda Namay (Open-Meteo ERA5 2023–2025)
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

// ───────── Helpers: curva suave Catmull-Rom → Bezier cúbico SVG
function smoothPath(pts) {
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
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

// ───────── Paletas editoriales (tierra, arena, salvia, pizarra)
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

const colT = (t) => ramp(t, [
  [12, [42, 62, 82]], [16, [66, 98, 108]], [19, [112, 134, 108]],
  [22, [196, 166, 124]], [25, [202, 126, 76]], [28, [168, 78, 52]], [32, [118, 42, 32]]
]);
const colHR = (h) => ramp(h, [
  [55, [196, 166, 124]], [70, [132, 148, 126]], [80, [104, 150, 174]], [90, [68, 118, 148]], [100, [38, 72, 102]]
]);
const colLL = (l) => ramp(l, [
  [0, [30, 23, 19]], [0.15, [54, 78, 98]], [0.4, [84, 132, 162]], [0.8, [120, 168, 194]], [1.5, [186, 216, 232]]
]);
const colGHI = (g) => ramp(g, [
  [0, [26, 20, 16]], [120, [86, 58, 40]], [320, [166, 102, 58]], [560, [212, 160, 74]], [850, [242, 218, 162]]
]);

const HM_MODOS = {
  t: { idx: 0, label: 'Temperatura', min: 12, max: 31, col: colT, fmt: (v) => `${f1(v)} °C`, lo: '12 °C', hi: '31 °C' },
  hr: { idx: 1, label: 'Humedad', min: 55, max: 100, col: colHR, fmt: (v) => `${Math.round(v)} %`, lo: '55 %', hi: '100 %' },
  ll: { idx: 8, label: 'Lluvia', min: 0, max: 1.5, col: colLL, fmt: (v) => `${f1(v)} mm/h`, lo: '0 mm/h', hi: '1,5 mm/h' },
  ghi: { idx: 4, label: 'Radiación', min: 0, max: 850, col: colGHI, fmt: (v) => `${Math.round(v)} W/m²`, lo: '0 W/m²', hi: '850 W/m²' }
};

function confortTag(t, hr) {
  if (t >= 20 && t <= 26 && hr <= 80) return 'Confort';
  if (t >= 20 && t <= 26 && hr > 80) return 'Húmedo';
  if (t > 26) return 'Cálido';
  if (t >= 17) return 'Fresco';
  return 'Frío';
}

// ───────── 1. HEATMAP CLIMÁTICO EDITORIAL
export function heatmap(D) {
  const W = 740, cw = 27.5, ch = 25, x0 = 42, y0 = 8;
  let s = `<div class="g-card"><div class="g-bar">
    <span class="g-head-t">Matriz horaria · 12 meses × 24h</span>
    <div class="g-pills" data-hm-modos>
      <button class="g-pill on" data-m="t"><i style="background:#ca7e4c"></i>Temp.</button>
      <button class="g-pill" data-m="hr"><i style="background:#6896ae"></i>Humedad</button>
      <button class="g-pill" data-m="ll"><i style="background:#5484a2"></i>Lluvia</button>
      <button class="g-pill" data-m="ghi"><i style="background:#d4a04a"></i>Sol</button>
    </div>
  </div>`;
  s += `<svg class="hm-svg" viewBox="0 0 ${W} ${y0 + ch * 12 + 44}">`;
  D.typical.forEach((m, i) => {
    s += `<text class="hm-lbl hm-row" data-m="${i}" x="${x0 - 10}" y="${y0 + i * ch + ch / 2 + 3.5}" text-anchor="end">${MES[i]}</text>`;
    m.forEach((r, h) => {
      s += `<rect class="hm" data-m="${i}" data-h="${h}" x="${(x0 + h * cw).toFixed(1)}" y="${y0 + i * ch}" width="${(cw - 3).toFixed(1)}" height="${ch - 3}" rx="4" fill="${colT(r[0])}"/>`;
    });
  });
  for (let h = 0; h < 24; h += 3) s += `<text class="hm-lbl hm-col" data-h="${h}" x="${(x0 + h * cw + (cw - 3) / 2).toFixed(1)}" y="${y0 + 12 * ch + 15}" text-anchor="middle">${String(h).padStart(2, '0')}h</text>`;
  s += `<g class="hm-escala"></g></svg>`;
  s += `<div class="g-detalle" data-hm-det>
    <div class="gd-info"><span class="gd-tit">Perfil horario anual</span><span class="gd-txt">Haz clic en cualquier mes o celda para comparar su curva 24h.</span></div>
    <svg class="spark" viewBox="0 0 210 40"></svg>
  </div></div>`;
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
  const yEsc = 8 + 12 * 25 + 26;
  let modo = 't', mesFijo = null;

  const drawEscala = () => {
    const M = HM_MODOS[modo];
    let h = `<defs><linearGradient id="hm-grad" x1="0" y1="0" x2="1" y2="0">`;
    for (let k = 0; k <= 10; k++) {
      const v = M.min + (k / 10) * (M.max - M.min);
      h += `<stop offset="${k * 10}%" stop-color="${M.col(v)}"/>`;
    }
    h += `</linearGradient></defs>`;
    h += `<rect x="42" y="${yEsc}" width="260" height="6" rx="3" fill="url(#hm-grad)"/>`;
    h += `<text x="42" y="${yEsc + 17}" style="font-size:9.5px">${M.lo}</text>`;
    h += `<text x="302" y="${yEsc + 17}" text-anchor="end" style="font-size:9.5px">${M.hi}</text>`;
    h += `<text x="700" y="${yEsc + 11}" text-anchor="end" style="font-size:9.5px;fill:rgba(243,236,226,.38)">Clic en una fila para fijar el mes</text>`;
    escG.innerHTML = h;
  };

  const drawSpark = (mIdx) => {
    const M = HM_MODOS[modo];
    const avg24 = Array.from({ length: 24 }, (_, h) => D.typical.reduce((s, m) => s + m[h][M.idx], 0) / 12);
    const cur24 = mIdx == null ? avg24 : D.typical[mIdx].map((r) => r[M.idx]);
    const all = [...avg24, ...cur24];
    const mn = Math.min(...all), mx = Math.max(...all), span = Math.max(0.1, mx - mn);
    const px = (h) => 4 + (h / 23) * 202, py = (v) => 34 - ((v - mn) / span) * 28;
    const ptsAvg = avg24.map((v, h) => [px(h), py(v)]);
    const ptsCur = cur24.map((v, h) => [px(h), py(v)]);
    const dCur = smoothPath(ptsCur), dAvg = smoothPath(ptsAvg);
    const dArea = `${dCur} L ${px(23).toFixed(1)} 38 L ${px(0).toFixed(1)} 38 Z`;
    const maxV = Math.max(...cur24), minV = Math.min(...cur24);
    const hMax = cur24.indexOf(maxV), hMin = cur24.indexOf(minV);
    det.querySelector('.gd-tit').textContent = mIdx == null ? `Promedio anual · ${M.label}` : `${MES_FULL[mIdx]} · ${M.label} (24h)`;
    det.querySelector('.gd-txt').innerHTML = `Mín <b>${M.fmt(minV)}</b> (${hMin}h) · Máx <b>${M.fmt(maxV)}</b> (${hMax}h)${mIdx != null ? ' · punteada: anual' : ''}`;
    det.querySelector('.spark').innerHTML = `
      <defs><linearGradient id="sp-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9b98f" stop-opacity=".35"/><stop offset="1" stop-color="#d9b98f" stop-opacity="0"/></linearGradient></defs>
      <path d="${dArea}" fill="url(#sp-g)"/>
      <path d="${dAvg}" fill="none" stroke="rgba(243,236,226,.28)" stroke-width="1.2" stroke-dasharray="3 3"/>
      <path d="${dCur}" fill="none" stroke="#d9b98f" stroke-width="2" stroke-linecap="round"/>
      <circle cx="${px(hMax)}" cy="${py(maxV)}" r="3.2" fill="#d9b98f" stroke="#120d0a" stroke-width="1.2"/>
      <circle cx="${px(hMin)}" cy="${py(minV)}" r="3.2" fill="#7fb2cc" stroke="#120d0a" stroke-width="1.2"/>`;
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
    c.addEventListener('pointermove', (e) => { if (tipEl?.classList.contains('on')) showTip(e, tipEl.innerHTML); });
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
  gsap.from(cells, { opacity: 0, scale: 0.4, transformOrigin: 'center', duration: 0.45, stagger: { each: 0.0018, from: 'start' }, ease: 'power2.out' });
  return () => hideTip();
}

// ───────── 2. LLUVIA, HUMEDAD Y TEMPERATURA (CURVAS SUAVES + BARRAS CRISTAL)
export function lluvia(D, R) {
  const W = 740, H = 275, x0 = 42, y0 = 18, step = 54, bw = 28, mx = Math.max(...R.lluviaMes) * 1.18;
  const cx = (i) => x0 + 24 + i * step;
  const pyHR = (hr) => y0 + H - ((hr - 60) / 40) * H;
  const pyT = (t) => y0 + H - ((t - 15) / 10) * H;

  let s = `<div class="g-card"><div class="g-bar">
    <span class="g-head-t">Régimen hídrico y humedad</span>
    <div class="g-pills" data-ll-capas>
      <button class="g-pill on" data-c="ll"><i style="background:#7fb2cc"></i>Lluvia</button>
      <button class="g-pill on" data-c="hr"><i style="background:#b9d8ec"></i>Humedad</button>
      <button class="g-pill" data-c="tm"><i style="background:#d9b98f"></i>Temp.</button>
    </div>
  </div>`;

  s += `<svg class="ll-svg" viewBox="0 0 ${W} ${H + 34}">
    <defs>
      <linearGradient id="gl-bar" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#8ec0da" stop-opacity=".85"/>
        <stop offset="100%" stop-color="#3a637d" stop-opacity=".18"/>
      </linearGradient>
      <linearGradient id="gl-hr" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#b9d8ec" stop-opacity=".22"/>
        <stop offset="100%" stop-color="#b9d8ec" stop-opacity="0"/>
      </linearGradient>
    </defs>`;

  for (let v = 0; v <= mx; v += 100) {
    const y = y0 + H - (v / mx) * H;
    s += `<line class="eje" x1="${x0}" x2="${W - 44}" y1="${y}" y2="${y}"/><text x="${x0 - 8}" y="${y + 3.5}" text-anchor="end">${v}</text>`;
  }

  R.lluviaMes.forEach((v, i) => {
    const h = (v / mx) * H, x = cx(i) - bw / 2;
    s += `<g class="mes-col" data-i="${i}">
      <rect class="mes-bg" x="${cx(i) - step / 2}" y="${y0}" width="${step}" height="${H}" rx="4"/>
      <g class="capa-ll">
        <rect class="barra" x="${x}" y="${y0 + H - h}" width="${bw}" height="${h}" rx="4" fill="url(#gl-bar)"/>
        <rect class="barra" x="${x}" y="${y0 + H - h}" width="${bw}" height="2.5" rx="1.2" fill="#a8d4ec"/>
        <text class="mes-val" x="${cx(i)}" y="${y0 + H - h - 7}" text-anchor="middle" style="font-size:9.5px">${Math.round(v)}</text>
      </g>
      <text x="${cx(i)}" y="${y0 + H + 18}" text-anchor="middle">${MES[i]}</text>
    </g>`;
  });

  // curva suave HR + área sutil
  const ptsHR = R.hrMes.map((hr, i) => [cx(i), pyHR(hr)]);
  const dHR = smoothPath(ptsHR);
  const dHRArea = `${dHR} L ${cx(11)} ${y0 + H} L ${cx(0)} ${y0 + H} Z`;
  s += `<g class="capa-hr" style="pointer-events:none">
    <path d="${dHRArea}" fill="url(#gl-hr)"/>
    <path class="linea-hr" d="${dHR}" fill="none" stroke="#b9d8ec" stroke-width="2.2" stroke-linecap="round"/>
    ${ptsHR.map(([x, y], i) => `<circle class="pt-hr" data-i="${i}" cx="${x}" cy="${y}" r="3.8" fill="#b9d8ec" stroke="#140e0a" stroke-width="1.8"/>`).join('')}
    <text x="${W - 38}" y="${pyHR(100) + 4}" style="fill:#9cc3e6;font-size:9.5px">100%</text>
    <text x="${W - 38}" y="${pyHR(80) + 4}" style="fill:rgba(156,195,230,.55);font-size:9.5px">80%</text>
    <text x="${W - 38}" y="${pyHR(60) + 4}" style="fill:rgba(156,195,230,.4);font-size:9.5px">60%</text>
  </g>`;

  // curva suave Temp media (activable)
  const ptsT = R.tMes.map((t, i) => [cx(i), pyT(t)]);
  const dT = smoothPath(ptsT);
  s += `<g class="capa-tm" style="opacity:0;pointer-events:none">
    <path class="linea-tm" d="${dT}" fill="none" stroke="#d9b98f" stroke-width="2.2" stroke-dasharray="5 3" stroke-linecap="round"/>
    ${ptsT.map(([x, y], i) => `<circle class="pt-tm" data-i="${i}" cx="${x}" cy="${y}" r="3.8" fill="#d9b98f" stroke="#140e0a" stroke-width="1.8"/>`).join('')}
  </g></svg>`;

  s += `<div class="g-detalle" data-ll-det>
    <div class="gd-info"><span class="gd-tit">Balance anual · ${f0(R.lluviaAnual)} mm</span><span class="gd-txt">Picos bimodales en <b>Abr–May</b> y <b>Oct–Nov</b>. Haz clic en un mes para fijar sus cifras.</span></div>
  </div></div>`;
  return s;
}

export function montarLluvia(el, D, R) {
  const svg = el.querySelector('.ll-svg');
  if (!svg) return;
  const cols = [...svg.querySelectorAll('.mes-col')];
  const det = el.querySelector('[data-ll-det]');
  const medLluvia = R.lluviaAnual / 12;
  let activo = null;

  el.querySelectorAll('[data-ll-capas] button').forEach((b) => {
    b.onclick = () => {
      b.classList.toggle('on');
      const on = b.classList.contains('on');
      svg.querySelectorAll('.capa-' + b.dataset.c).forEach((n) => gsap.to(n, { opacity: on ? 1 : 0, duration: 0.35 }));
    };
  });

  const renderDet = (i) => {
    const tit = det.querySelector('.gd-tit'), txt = det.querySelector('.gd-txt');
    if (i == null) {
      tit.textContent = `Balance anual · ${f0(R.lluviaAnual)} mm`;
      txt.innerHTML = `Promedio mensual: <b>${f0(medLluvia)} mm</b> · HR media <b>${f0(R.hr)} %</b> · Temp. media <b>${f1(R.tMed)} °C</b>.`;
      return;
    }
    const ll = R.lluviaMes[i], pct = (ll / R.lluviaAnual) * 100;
    const temp = ll > medLluvia * 1.15 ? 'Temporada lluviosa' : ll < medLluvia * 0.75 ? 'Temporada seca' : 'Transición';
    tit.textContent = `${MES_FULL[i]} · ${temp}`;
    txt.innerHTML = `Lluvia <b>${Math.round(ll)} mm</b> (${f1(pct)} % del año) · Humedad <b>${Math.round(R.hrMes[i])} %</b> · Temp. <b>${f1(R.tMes[i])} °C</b>`;
  };

  cols.forEach((g) => {
    const i = +g.dataset.i;
    const ll = R.lluviaMes[i], hr = R.hrMes[i], tm = R.tMes[i];
    const pct = (ll / R.lluviaAnual) * 100;
    const badge = ll > medLluvia * 1.15 ? 'Lluvioso' : ll < medLluvia * 0.75 ? 'Seco' : 'Transición';

    g.addEventListener('pointerenter', (e) => {
      svg.querySelector(`.pt-hr[data-i="${i}"]`)?.setAttribute('r', '6');
      svg.querySelector(`.pt-tm[data-i="${i}"]`)?.setAttribute('r', '6');
      showTip(e, `
        <div class="gt-t"><span>${MES_FULL[i]}</span><span class="gt-badge">${badge}</span></div>
        <div class="gt-grid">
          <span class="gt-k">Lluvia mensual</span><span class="gt-v">${Math.round(ll)} mm (${f1(pct)} %)</span>
          <span class="gt-k">Humedad media</span><span class="gt-v">${Math.round(hr)} %</span>
          <span class="gt-k">Temp. media</span><span class="gt-v">${f1(tm)} °C</span>
        </div>`);
    });
    g.addEventListener('pointermove', (e) => { if (tipEl?.classList.contains('on')) showTip(e, tipEl.innerHTML); });
    g.addEventListener('pointerleave', () => {
      if (activo !== i) {
        svg.querySelector(`.pt-hr[data-i="${i}"]`)?.setAttribute('r', '3.8');
        svg.querySelector(`.pt-tm[data-i="${i}"]`)?.setAttribute('r', '3.8');
      }
      hideTip();
    });
    g.addEventListener('click', () => {
      activo = activo === i ? null : i;
      cols.forEach((c) => c.classList.toggle('on', +c.dataset.i === activo));
      svg.querySelectorAll('.pt-hr, .pt-tm').forEach((p) => p.setAttribute('r', +p.dataset.i === activo ? '6' : '3.8'));
      renderDet(activo);
    });
  });

  gsap.from(svg.querySelectorAll('.barra'), { scaleY: 0, transformOrigin: 'bottom', duration: 0.85, stagger: 0.03, ease: 'expo.out' });
  const l = svg.querySelector('.linea-hr');
  if (l) { const L = l.getTotalLength(); gsap.fromTo(l, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.5, delay: 0.35 }); }
  return () => hideTip();
}

// ───────── 3. ROSA DE VIENTOS (BRÚJULA ARQUITECTÓNICA + STEPPER LIMPIO)
const DIR_16 = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];
const VEL_COLS = ['#d9b98f', '#c08a5b', '#9a5a3a', '#683624'];
const VEL_LBL = ['< 5 km/h', '5–10 km/h', '10–15 km/h', '> 15 km/h'];

export function rosa(D) {
  return `<div class="g-card" style="align-items:center">
    <div class="g-bar" style="width:100%">
      <span class="g-head-t">Rosa de vientos · 16 rumbos</span>
      <div class="g-step" data-rosa-step>
        <button data-dir="-1" aria-label="Mes anterior">‹</button>
        <span class="gs-lbl" data-rosa-lbl>Anual</span>
        <button data-dir="1" aria-label="Mes siguiente">›</button>
        <button class="gs-all on" data-all>Anual</button>
      </div>
    </div>
    <svg class="rosa-svg" viewBox="0 0 420 420" style="max-width:410px"></svg>
  </div>`;
}

export function montarRosa(el, D) {
  const svg = el.querySelector('.rosa-svg');
  if (!svg) return;
  const C = 210, R0 = 32, RMAX = 148;
  let idx = 12, filtroVel = null;
  const lbl = el.querySelector('[data-rosa-lbl]');
  const btnAll = el.querySelector('[data-all]');

  const ley = el.querySelector('.leyenda');
  if (ley) {
    ley.innerHTML = VEL_LBL.map((t, j) => `<button class="ley-btn" data-v="${j}"><i style="background:${VEL_COLS[j]}"></i>${t}</button>`).join('');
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
    if (lbl) lbl.textContent = idx === 12 ? 'Anual' : MES_FULL[idx];
    if (btnAll) btnAll.classList.toggle('on', idx === 12);

    let s = `<defs><radialGradient id="rosa-bg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#2b1e16" stop-opacity=".6"/><stop offset="100%" stop-color="#120d0a" stop-opacity="0"/></radialGradient></defs>`;
    s += `<circle cx="${C}" cy="${C}" r="${R0 + RMAX + 8}" fill="url(#rosa-bg)" stroke="rgba(217,185,143,.14)" stroke-width="1"/>`;

    // marcas de grados en el bisel exterior
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2 - Math.PI / 2;
      const major = i % 2 === 0;
      const r1 = R0 + RMAX + (major ? 2 : 5), r2 = R0 + RMAX + 9;
      s += `<line x1="${(C + r1 * Math.cos(a)).toFixed(1)}" y1="${(C + r1 * Math.sin(a)).toFixed(1)}" x2="${(C + r2 * Math.cos(a)).toFixed(1)}" y2="${(C + r2 * Math.sin(a)).toFixed(1)}" stroke="rgba(217,185,143,${major ? .35 : .14})" stroke-width="${major ? 1.2 : .8}"/>`;
    }
    // ejes radiales sutiles
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      s += `<line x1="${(C + R0 * Math.cos(a)).toFixed(1)}" y1="${(C + R0 * Math.sin(a)).toFixed(1)}" x2="${(C + (R0 + RMAX) * Math.cos(a)).toFixed(1)}" y2="${(C + (R0 + RMAX) * Math.sin(a)).toFixed(1)}" stroke="rgba(243,236,226,.06)" stroke-width="1"/>`;
    }
    // anillos concéntricos
    [.25, .5, .75, 1].forEach((k) => {
      const rad = R0 + k * RMAX;
      s += `<circle cx="${C}" cy="${C}" r="${rad}" fill="none" class="eje"/>`;
      s += `<text x="${C + 5}" y="${C - rad + 10}" style="font-size:9px;fill:rgba(243,236,226,.42)">${f1(mx * k)}%</text>`;
    });

    // pétalos
    r.d.forEach((b, i) => {
      let acc = 0;
      const a0 = ((i - 0.38) / 16) * Math.PI * 2 - Math.PI / 2;
      const a1 = ((i + 0.38) / 16) * Math.PI * 2 - Math.PI / 2;
      b.forEach((v, j) => {
        if (!v || (filtroVel != null && filtroVel !== j)) return;
        const ri = R0 + (acc / mx) * RMAX, ro = R0 + ((acc + v) / mx) * RMAX;
        acc += v;
        const p = (rr, a) => `${(C + rr * Math.cos(a)).toFixed(2)},${(C + rr * Math.sin(a)).toFixed(2)}`;
        s += `<path class="petalo" data-dir="${i}" data-vel="${j}" data-v="${v}" data-tot="${totals[i]}" d="M${p(ri, a0)} L${p(ro, a0)} A${ro} ${ro} 0 0 1 ${p(ro, a1)} L${p(ri, a1)} A${ri} ${ri} 0 0 0 ${p(ri, a0)}Z" fill="${VEL_COLS[j]}" fill-opacity=".9"/>`;
      });
    });

    // puntos cardinales + intercardinales
    [['N', 0, 1], ['NE', 1, 0], ['E', 2, 1], ['SE', 3, 0], ['S', 4, 1], ['SO', 5, 0], ['O', 6, 1], ['NO', 7, 0]].forEach(([t, i, big]) => {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const rr = R0 + RMAX + 22;
      s += `<text x="${(C + rr * Math.cos(a)).toFixed(1)}" y="${(C + rr * Math.sin(a) + 4).toFixed(1)}" text-anchor="middle" style="fill:${big ? '#d9b98f' : 'rgba(243,236,226,.38)'};font-weight:${big ? 600 : 400};font-size:${big ? 12 : 9.5}px">${t}</text>`;
    });

    // núcleo central
    s += `<circle cx="${C}" cy="${C}" r="${R0}" fill="#140e0a" stroke="rgba(217,185,143,.45)" stroke-width="1.2"/>`;
    s += `<text x="${C}" y="${C - 4}" text-anchor="middle" style="font-size:8.5px;letter-spacing:.14em;text-transform:uppercase;fill:rgba(217,185,143,.75)">Calma</text>`;
    s += `<text x="${C}" y="${C + 12}" text-anchor="middle" style="fill:#f3ece2;font-size:13px;font-weight:600">${f1(r.calm)}%</text>`;
    s += `<text x="${C}" y="414" text-anchor="middle" style="font-size:10px;fill:rgba(243,236,226,.55)">Dominante: ${DIR_16[domIdx]} (${f1(totals[domIdx])} %)</text>`;
    svg.innerHTML = s;

    const petalos = [...svg.querySelectorAll('.petalo')];
    petalos.forEach((p) => {
      const dir = +p.dataset.dir, vel = +p.dataset.vel, v = +p.dataset.v, tot = +p.dataset.tot;
      p.addEventListener('pointerenter', (e) => {
        svg.classList.add('con-foco');
        petalos.forEach((x) => x.classList.toggle('on', +x.dataset.dir === dir));
        showTip(e, `
          <div class="gt-t"><span>Rumbo ${DIR_16[dir]}</span><span class="gt-badge">${idx === 12 ? 'Anual' : MES[idx]}</span></div>
          <div class="gt-grid">
            <span class="gt-k">Rango ${VEL_LBL[vel]}</span><span class="gt-v">${f1(v)} %</span>
            <span class="gt-k">Total sector ${DIR_16[dir]}</span><span class="gt-v">${f1(tot)} %</span>
            <span class="gt-k">Calma del periodo</span><span class="gt-v">${f1(r.calm)} %</span>
          </div>`);
      });
      p.addEventListener('pointermove', (e) => { if (tipEl?.classList.contains('on')) showTip(e, tipEl.innerHTML); });
      p.addEventListener('pointerleave', () => {
        svg.classList.remove('con-foco');
        petalos.forEach((x) => x.classList.remove('on'));
        hideTip();
      });
    });

    if (anim) gsap.from(petalos, { scale: 0, transformOrigin: `${C}px ${C}px`, duration: 0.65, stagger: 0.007, ease: 'back.out(1.25)' });
  };

  el.querySelectorAll('[data-rosa-step] button[data-dir]').forEach((b) => {
    b.onclick = () => {
      const d = +b.dataset.dir;
      idx = idx === 12 ? (d > 0 ? 0 : 11) : (idx + d + 12) % 12;
      render(true);
    };
  });
  if (btnAll) btnAll.onclick = () => { idx = 12; render(true); };

  render(true);
  return () => hideTip();
}

// ───────── 4. RADIACIÓN POR FACHADAS (SOL)
const FACH_INFO = {
  N: { nom: 'Norte', tip: 'Sol directo principalmente entre mayo y julio.' },
  E: { nom: 'Oriente', tip: 'Sol suave de la mañana: ideal para despertar y ventilar.' },
  S: { nom: 'Sur', tip: 'Sol bajo entre noviembre y enero.' },
  O: { nom: 'Occidente', tip: 'Sol de la tarde: filtrar con celosías y aleros.' },
  H: { nom: 'Cubierta', tip: 'Mayor carga térmica del edificio: exige alero y aislamiento.' }
};

export function fachadas(R) {
  const k = ['N', 'E', 'S', 'O', 'H'], mx = 6.2;
  let s = `<div class="graf-fach"><svg class="fach-svg" viewBox="0 0 400 184">
    <defs>
      <linearGradient id="fg-h" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#c0703f"/><stop offset="100%" stop-color="#e8bd74"/></linearGradient>
      <linearGradient id="fg-f" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#7c442c"/><stop offset="100%" stop-color="#c98050"/></linearGradient>
    </defs>`;
  k.forEach((c, i) => {
    const v = R.fac[c], w = (v / mx) * 255, y = 8 + i * 31;
    s += `<g class="f-row" data-k="${c}">
      <rect x="0" y="${y - 3}" width="400" height="28" fill="transparent"/>
      <text x="68" y="${y + 13}" text-anchor="end" style="font-size:10px">${FACH_INFO[c].nom}</text>
      <rect x="78" y="${y + 2}" width="255" height="14" rx="7" fill="rgba(243,236,226,.06)"/>
      <rect class="hb" data-k="${c}" x="78" y="${y + 2}" width="${w}" height="14" rx="7" fill="${c === 'H' ? 'url(#fg-h)' : 'url(#fg-f)'}"/>
      <text class="hv" data-k="${c}" x="342" y="${y + 13}" style="fill:#f3ece2;font-weight:600;font-size:10.5px">${f1(v)}</text>
    </g>`;
  });
  s += `<text class="f-sub" x="78" y="176" style="font-size:9.5px;fill:rgba(243,236,226,.48)">kWh/m²·día · Promedio anual</text></svg></div>`;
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
    svg.querySelector('.f-sub').textContent = `kWh/m²·día · ${curLabel}`;
    ['N', 'E', 'S', 'O', 'H'].forEach((c) => {
      const v = curData[c], w = (v / mx) * 255;
      gsap.to(svg.querySelector(`.hb[data-k="${c}"]`), { attr: { width: w }, duration: 0.7, ease: 'expo.out' });
      svg.querySelector(`.hv[data-k="${c}"]`).textContent = f1(v);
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
    row.addEventListener('pointermove', (e) => { if (tipEl?.classList.contains('on')) showTip(e, tipEl.innerHTML); });
    row.addEventListener('pointerleave', () => {
      svg.classList.remove('con-foco');
      rows.forEach((r) => r.classList.remove('on'));
      hideTip();
    });
  });

  gsap.from(svg.querySelectorAll('.hb'), { attr: { width: 0 }, duration: 1, stagger: 0.08, ease: 'expo.out', delay: 0.3 });
  return { setPeriodo, destroy: () => hideTip() };
}

// ───────── 5. MAPA TOPOGRÁFICO DE RUTAS (ACCESIBILIDAD)
const RUTA_COLS = {
  'Bogotá (Calle 80 / Autopista Medellín)': '#d9b98f',
  'Facatativá': '#c98658',
  'Villeta': '#9cb36f',
  'Sasaima': '#8ea89b',
  'Albán (casco urbano)': '#7fb2cc'
};

export function rutas(E) {
  const all = Object.values(E.rutas).filter((r) => r.km < 120).flatMap((r) => r.geo);
  const la = all.map((p) => p[0]), lo = all.map((p) => p[1]);
  const [a0, a1, o0, o1] = [Math.min(...la), Math.max(...la), Math.min(...lo), Math.max(...lo)];
  const W = 560, H = 370, padX = 40, padY = 34;
  const k = Math.min((W - padX * 2) / (o1 - o0), (H - padY * 2) / (a1 - a0));
  const P = ([y, x]) => [padX + (x - o0) * k, H - padY - (y - a0) * k];
  const dest = P(E.rutas['Villeta'].geo.at(-1));

  let s = `<div class="g-card"><div class="g-bar">
    <span class="g-head-t">Corredor regional · Gualivá</span>
    <div class="g-pills" data-rutas-btns>
      <button class="g-pill sm on" data-r="all">Todas</button>
      ${Object.entries(RUTA_COLS).map(([n, c]) => {
        const short = n.replace(' (Calle 80 / Autopista Medellín)', '').replace(' (casco urbano)', '');
        return `<button class="g-pill sm" data-r="${n}"><i style="background:${c}"></i>${short}</button>`;
      }).join('')}
    </div>
  </div>`;

  s += `<svg class="rutas-svg" viewBox="0 0 ${W} ${H}">
    <defs>
      <pattern id="map-grid" width="32" height="32" patternUnits="userSpaceOnUse">
        <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(217,185,143,.05)" stroke-width="1"/>
      </pattern>
      <radialGradient id="map-rad" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stop-color="#d9b98f" stop-opacity=".1"/>
        <stop offset="100%" stop-color="#120d0a" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${W}" height="${H}" rx="6" fill="url(#map-grid)"/>
    <circle cx="${dest[0]}" cy="${dest[1]}" r="220" fill="url(#map-rad)"/>`;

  // anillos de distancia radiales alrededor de Hacienda Namay
  [65, 130, 195].forEach((rad) => {
    s += `<circle cx="${dest[0]}" cy="${dest[1]}" r="${rad}" fill="none" stroke="rgba(217,185,143,.1)" stroke-dasharray="3 6"/>`;
  });

  // mini brújula en esquina superior izquierda
  s += `<g transform="translate(34,34)" opacity=".55">
    <circle r="14" fill="none" stroke="rgba(217,185,143,.35)" stroke-width="1"/>
    <path d="M0 -10 L3 0 L0 -2 L-3 0 Z" fill="#d9b98f"/>
    <text y="-17" text-anchor="middle" style="font-size:8.5px;fill:#d9b98f;font-weight:600">N</text>
  </g>`;

  for (const [n, r] of Object.entries(E.rutas)) {
    if (!RUTA_COLS[n]) continue;
    const pts = r.geo.map((p) => P(p).map((v) => v.toFixed(1)).join(',')).join(' ');
    const o = P(r.geo[0]);
    const short = n.replace(' (Calle 80 / Autopista Medellín)', '').replace(' (casco urbano)', '');
    const right = o[0] > W * 0.65;
    const lx = right ? o[0] - 10 : o[0] + 10;
    const anchor = right ? 'end' : 'start';
    s += `<g class="ruta-g" data-r="${n}">
      <polyline class="ruta-hit" points="${pts}"/>
      <polyline class="ruta-glow" points="${pts}" stroke="${RUTA_COLS[n]}"/>
      <polyline class="ruta" points="${pts}" stroke="${RUTA_COLS[n]}"/>
      <circle cx="${o[0]}" cy="${o[1]}" r="5.5" fill="${RUTA_COLS[n]}" stroke="#140e0a" stroke-width="2"/>
      <text x="${lx}" y="${o[1] + 4}" text-anchor="${anchor}" style="fill:#f3ece2;font-weight:600;font-size:11px;paint-order:stroke;stroke:#140e0a;stroke-width:4px;stroke-linejoin:round">${short}</text>
      <circle class="ruta-mov" r="4.2" fill="#fff6e8" opacity="0"/>
    </g>`;
  }

  s += `<circle cx="${dest[0]}" cy="${dest[1]}" r="14" fill="none" stroke="#f3d9a8" stroke-width="1.5" class="pulso"/>
    <circle cx="${dest[0]}" cy="${dest[1]}" r="5.5" fill="#f3d9a8" stroke="#140e0a" stroke-width="2"/>
    <text x="${dest[0]}" y="${dest[1] - 16}" text-anchor="middle" style="fill:#f3d9a8;font-weight:700;font-size:11.5px;paint-order:stroke;stroke:#140e0a;stroke-width:4px">Hacienda Namay</text>
  </svg></div>`;
  return s;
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
    const vel = r.km / (r.min / 60);
    const short = n.replace(' (Calle 80 / Autopista Medellín)', '').replace(' (casco urbano)', '');
    return `<div class="gt-t"><span>${short} → Namay</span></div>
      <div class="gt-grid">
        <span class="gt-k">Tiempo estimado</span><span class="gt-v">${r.min} min</span>
        <span class="gt-k">Distancia</span><span class="gt-v">${f1(r.km)} km</span>
        <span class="gt-k">Velocidad media</span><span class="gt-v">${f0(vel)} km/h</span>
      </div>`;
  };

  groups.forEach((g) => {
    const n = g.dataset.r;
    g.addEventListener('pointerenter', (e) => { activar(n, false); showTip(e, tipFor(n)); });
    g.addEventListener('pointermove', (e) => { if (tipEl?.classList.contains('on')) showTip(e, tipEl.innerHTML); });
    g.addEventListener('pointerleave', () => { activar(null, false); hideTip(); });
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
    gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.6, delay: 0.2 + i * 0.18, ease: 'power2.inOut', onComplete: () => (p.style.strokeDasharray = 'none') });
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
