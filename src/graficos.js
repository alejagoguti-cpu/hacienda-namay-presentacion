// Gráficos SVG del clima de Namay (Open-Meteo ERA5 2023–2025, ya procesado en namay-clima.json)
// typical[mes][hora] = [t °C, HR %, viento km/h, dir °, GHI, DNI, difusa, nubes %, lluvia mm/h]
export const MES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const DIAS = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const f1 = (n) => n.toLocaleString('es-CO', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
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

const colT = (t) => { // 12 °C azul frío → 22 verde-arena → 31 terracota
  const s = [[12, [70, 110, 150]], [16, [110, 150, 160]], [19, [170, 180, 140]], [22, [217, 185, 143]], [25, [214, 140, 86]], [28, [180, 90, 60]], [32, [120, 40, 30]]];
  for (let i = 1; i < s.length; i++) if (t <= s[i][0]) { const [a, ca] = s[i - 1], [b, cb] = s[i]; const k = (t - a) / (b - a); return `rgb(${ca.map((v, j) => Math.round(v + (cb[j] - v) * k)).join(',')})`; }
  return 'rgb(120,40,30)';
};

export function heatmap(D) {
  const W = 760, cw = 26, ch = 30, x0 = 44, y0 = 10;
  let s = `<svg viewBox="0 0 ${W} ${y0 + ch * 12 + 46}">`;
  D.typical.forEach((m, i) => {
    s += `<text x="${x0 - 10}" y="${y0 + i * ch + ch / 2 + 4}" text-anchor="end">${MES[i]}</text>`;
    m.forEach((r, h) => { s += `<rect class="hm" data-d="${(i * 24 + h) * 4}" x="${x0 + h * cw}" y="${y0 + i * ch}" width="${cw - 2}" height="${ch - 2}" rx="2" fill="${colT(r[0])}"><title>${MES[i]} ${h}:00 · ${f1(r[0])} °C · HR ${Math.round(r[1])} %</title></rect>`; });
  });
  for (let h = 0; h < 24; h += 3) s += `<text x="${x0 + h * cw + cw / 2}" y="${y0 + 12 * ch + 16}" text-anchor="middle">${h}h</text>`;
  // escala
  for (let t = 12; t <= 31; t++) s += `<rect x="${x0 + (t - 12) * 18}" y="${y0 + 12 * ch + 28}" width="18" height="8" fill="${colT(t)}"/>`;
  s += `<text x="${x0}" y="${y0 + 12 * ch + 46}">12 °C</text><text x="${x0 + 19 * 18}" y="${y0 + 12 * ch + 46}" text-anchor="end">31 °C</text>`;
  return s + '</svg>';
}

export function lluvia(D, R) {
  const W = 760, H = 330, x0 = 44, y0 = 20, bw = 48, gap = 12, mx = Math.max(...R.lluviaMes) * 1.12;
  let s = `<svg viewBox="0 0 ${W} ${H + 40}">`;
  for (let v = 0; v <= mx; v += 100) { const y = y0 + H - (v / mx) * H; s += `<line class="eje" x1="${x0}" x2="${W - 40}" y1="${y}" y2="${y}"/><text x="${x0 - 8}" y="${y + 4}" text-anchor="end">${v}</text>`; }
  R.lluviaMes.forEach((v, i) => {
    const h = (v / mx) * H, x = x0 + 10 + i * (bw + gap);
    s += `<rect class="barra" data-h="${h}" x="${x}" y="${y0 + H - h}" width="${bw}" height="${h}" rx="2" fill="url(#gl)"><title>${MES[i]}: ${Math.round(v)} mm</title></rect>`;
    s += `<text x="${x + bw / 2}" y="${y0 + H + 18}" text-anchor="middle">${MES[i]}</text><text x="${x + bw / 2}" y="${y0 + H - h - 8}" text-anchor="middle" style="fill:#f3ece2;font-size:10.5px">${Math.round(v)}</text>`;
  });
  // HR (eje derecho 60–100 %)
  const py = (hr) => y0 + H - ((hr - 60) / 40) * H;
  const pts = R.hrMes.map((hr, i) => `${x0 + 10 + i * (bw + gap) + bw / 2},${py(hr)}`).join(' ');
  s += `<polyline class="linea-hr" points="${pts}" fill="none" stroke="#9cc3e6" stroke-width="2.2"/>`;
  R.hrMes.forEach((hr, i) => (s += `<circle cx="${x0 + 10 + i * (bw + gap) + bw / 2}" cy="${py(hr)}" r="3.5" fill="#9cc3e6"><title>HR ${Math.round(hr)} %</title></circle>`));
  s += `<text x="${W - 34}" y="${py(100) + 4}">100 %</text><text x="${W - 34}" y="${py(60) + 4}">60 %</text>`;
  s += `<defs><linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb2cc"/><stop offset="1" stop-color="#3d6a86"/></linearGradient></defs>`;
  return s + '</svg>';
}

export function rosa(D) {
  const r = D.rose[12], C = 200, R0 = 26, mx = Math.max(...r.d.map((b) => b.reduce((a, c) => a + c, 0)));
  const cols = ['#d9b98f', '#c08a5b', '#9a5a3a', '#5a2f20'], DIR = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];
  let s = `<svg viewBox="0 0 400 420">`;
  [.25, .5, .75, 1].forEach((k) => (s += `<circle cx="${C}" cy="${C}" r="${R0 + k * 150}" fill="none" class="eje"/><text x="${C + 4}" y="${C - R0 - k * 150 + 12}" style="font-size:9.5px">${f1(mx * k)} %</text>`));
  r.d.forEach((b, i) => {
    let acc = 0; const a0 = ((i - 0.42) / 16) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 0.42) / 16) * Math.PI * 2 - Math.PI / 2;
    b.forEach((v, j) => {
      if (!v) return; const ri = R0 + (acc / mx) * 150, ro = R0 + ((acc + v) / mx) * 150; acc += v;
      const p = (rr, a) => `${C + rr * Math.cos(a)},${C + rr * Math.sin(a)}`;
      s += `<path class="petalo" d="M${p(ri, a0)} L${p(ro, a0)} A${ro} ${ro} 0 0 1 ${p(ro, a1)} L${p(ri, a1)} A${ri} ${ri} 0 0 0 ${p(ri, a0)}Z" fill="${cols[j]}"><title>${DIR[i]}: ${f1(v)} %</title></path>`;
    });
  });
  ['N', 'E', 'S', 'O'].forEach((t, i) => { const a = (i / 4) * Math.PI * 2 - Math.PI / 2; s += `<text x="${C + 190 * Math.cos(a)}" y="${C + 190 * Math.sin(a) + 4}" text-anchor="middle" style="fill:#d9b98f;font-weight:600">${t}</text>`; });
  s += `<circle cx="${C}" cy="${C}" r="${R0}" fill="#120d0a" stroke="rgba(243,236,226,.2)"/><text x="${C}" y="${C + 4}" text-anchor="middle" style="font-size:10px">calma</text><text x="${C}" y="${C + 16}" text-anchor="middle" style="fill:#f3ece2;font-size:11px">${f1(r.calm)} %</text>`;
  return s + '</svg>';
}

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

export function fachadas(R) {
  const k = ['N', 'E', 'S', 'O', 'H'], nom = { N: 'Norte', E: 'Oriente', S: 'Sur', O: 'Occidente', H: 'Cubierta' }, mx = 6;
  let s = `<svg viewBox="0 0 420 230">`;
  k.forEach((c, i) => {
    const v = R.fac[c], w = (v / mx) * 300, y = 14 + i * 42;
    s += `<text x="70" y="${y + 16}" text-anchor="end">${nom[c]}</text><rect class="hb" data-w="${w}" x="80" y="${y}" width="${w}" height="24" rx="2" fill="${c === 'H' ? '#d9a441' : '#c0703f'}" opacity="${c === 'H' ? 1 : 0.55 + v / 10}"/><text x="${86 + w}" y="${y + 16}" style="fill:#f3ece2">${f1(v)}</text>`;
  });
  return s + `<text x="80" y="226" style="font-size:10px">kWh/m²·día · promedio anual</text></svg>`;
}

// mapa de rutas (proyección simple lat/lon)
export function rutas(E) {
  const all = Object.values(E.rutas).filter((r) => r.km < 120).flatMap((r) => r.geo);
  const la = all.map((p) => p[0]), lo = all.map((p) => p[1]);
  const [a0, a1, o0, o1] = [Math.min(...la), Math.max(...la), Math.min(...lo), Math.max(...lo)];
  const W = 560, H = 420, k = Math.min(W / (o1 - o0), H / (a1 - a0)) * 0.9;
  const P = ([y, x]) => [20 + (x - o0) * k, H - 10 - (y - a0) * k];
  let s = `<svg viewBox="0 0 ${W + 40} ${H + 20}">`;
  const col = { 'Bogotá (Calle 80 / Autopista Medellín)': '#d9b98f', 'Facatativá': '#c08a5b', 'Villeta': '#9cb36f', 'Sasaima': '#9aa58e', 'Albán (casco urbano)': '#7fb2cc' };
  for (const [n, r] of Object.entries(E.rutas)) {
    if (!col[n]) continue;
    s += `<polyline class="ruta" points="${r.geo.map((p) => P(p).join(',')).join(' ')}" fill="none" stroke="${col[n]}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    const o = P(r.geo[0]); s += `<circle cx="${o[0]}" cy="${o[1]}" r="4" fill="${col[n]}"/><text x="${o[0] + 8}" y="${o[1] + 4}" style="fill:#f3ece2">${n.replace(' (Calle 80 / Autopista Medellín)', '').replace(' (casco urbano)', '')}</text>`;
  }
  const d = P(E.rutas['Villeta'].geo.at(-1)); s += `<circle cx="${d[0]}" cy="${d[1]}" r="9" fill="none" stroke="#f3d9a8" stroke-width="2"/><circle cx="${d[0]}" cy="${d[1]}" r="3.5" fill="#f3d9a8"/><text x="${d[0] - 12}" y="${d[1] - 14}" text-anchor="end" style="fill:#f3d9a8;font-weight:600">Hacienda Namay</text>`;
  return s + '</svg>';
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
