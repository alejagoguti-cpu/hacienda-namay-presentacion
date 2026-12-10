// Guion de la presentación: cada beat es un clic. Cifras solo de fuentes reales (citadas en cada lámina).
import { heatmap, lluvia, rosa, zonas, fachadas, rutas, dispersion, MES, montarHeatmap, montarLluvia, montarRosa, montarFachadas, montarRutas } from './graficos.js';
import { MOODS } from './mood-datos.js';
import { montarMood } from './mood.js';
import gsap from 'gsap';

const f1 = (n) => n.toLocaleString('es-CO', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const f0 = (n) => Math.round(n).toLocaleString('es-CO');
const foto = (f, t, cls = '') => `<figure data-lupa="./img/hoy/${f}.jpg" data-t="${t}" class="${cls}"><img src="./img/hoy/${f}.jpg" alt="${t}" loading="lazy"><figcaption>${t}</figcaption></figure>`;
const render = (f, t, cls = '') => `<figure data-lupa="./img/renders/${f}.jpg" data-t="${t}" class="${cls}"><img src="./img/renders/${f}.jpg" alt="${t}" loading="lazy"><figcaption>${t}</figcaption></figure>`;
const rev = (f) => `./img/revit/${f}.jpg`;
const FOTOS_MAPS = 'Fotos de la ficha pública de Hacienda Namay en Google Maps (2025)';

export const CAPS = ['Portada', 'Estado actual', 'Clima', 'Usuarios', 'Mercado', 'Diagnóstico', 'Concepto', 'Moodboard', 'Criterios de diseño', 'La propuesta', 'Cierre'];

export function guion(C) {
  const { D, R, E, MK } = C;
  const ru = E.rutas, bog = ru['Bogotá (Calle 80 / Autopista Medellín)'];
  const precios = MK.comp.filter((c) => c.precio).sort((a, b) => a.precio - b.precio);
  const conR = MK.comp.filter((c) => c.r), prom = conR.reduce((s, c) => s + c.r, 0) / conR.length;
  const med = conR.map((c) => c.nr).sort((a, b) => a - b)[conR.length >> 1];
  const cerca = MK.comp.filter((c) => c.km < 5);
  const B = [];
  const add = (cap, o) => B.push({ cap, ...o });
  // habitación 05 y su baño dentro del hotel completo (coordenadas locales de Revit → mundo)
  const OFS = { hab05: [-10.96, 2.94, 14.03], bano05: [-14.5, 2.75, 12.83] };
  const aMundo = (v) => { const [ox, oy, oz] = OFS[v.modelo]; const c = v.cam;
    return { cam: { az: c.az, el: Math.max(c.el, 34), d: c.d * 1.35, tx: (c.tx || 0) + ox, ty: (c.ty || 0) + oy, tz: (c.tz || 0) + oz, giro: v.giro ?? 1.2 },
      corte: oy + (v.corte ?? 2.3), barrido: v.barrido && [oy + v.barrido[0], oy + v.barrido[1]], resaltar: v.resaltar || null,
      puntos: (v.puntos || []).map((q) => ({ ...q, p: [q.p[0] + ox, q.p[1] + oy, q.p[2] + oz] })) }; };
  const mostrarInterior = (v) => { const m = aMundo(v); C.W.ir(m.cam, 2.2); C.W.resaltar(m.resaltar); C.W.corteA(m.corte); };

  // ───────── PORTADA
  add(0, { t: 'Portada', fondo: 'mundo', cam: { az: 340, el: 28, d: 260, tx: -60, tz: 14, giro: 0 }, capas: { marca: 1, modelo: 1 }, html: () => `
    <div class="esc izq"><div class="col">
      <div class="k" data-a="up">Presentación introductoria · Proyecto de remodelación</div>
      <h1 data-a="words">Hacienda <em>Namay</em></h1>
      <div class="linea" data-a="line"></div>
      <p class="lead" data-a="up">Finca de descanso en la vereda Chimbe, Albán (Cundinamarca). Lo que es hoy, lo que dice su clima y su gente, y hacia dónde la llevamos.</p>
      <div class="tags" data-a="stagger"><span class="tag"><i></i>4,932 7° N · 74,446 5° O</span><span class="tag"><i></i>${f0(D.elevation)} m s. n. m.</span><span class="tag"><i></i>Paisaje real · fotogrametría Google</span></div>
    </div></div>` });
  add(0, { t: 'Lo que ya funciona', fondo: 'medio', cam: { az: 20, el: 26, d: 200, tx: -65, tz: -10, giro: 0 }, capas: { marca: 1, modelo: 1 }, html: () => `
    <div class="esc izq"><div class="col ancha">
      <div class="k" data-a="up">Punto de partida</div>
      <h2 data-a="words">Una finca que <em>ya enamora</em>. Ahora, que se sienta propia.</h2>
      <p class="lead" data-a="up">No partimos de cero: la estructura, la piscina, los decks y el paisaje están. La remodelación trabaja sobre lo construido para darle identidad.</p>
      <div class="cifras" style="--n:3" data-a="stagger">
        <div class="cifra"><b data-n="4.9" data-d="1">4,9<small>★</small></b><span>Calificación en Google con 18 reseñas</span></div>
        <div class="cifra"><b data-n="${bog.min}">${bog.min}<small>min</small></b><span>Desde Bogotá (Calle 80), ${f1(bog.km)} km por carretera</span></div>
        <div class="cifra"><b data-n="${f1(R.tMed)}" data-d="1">${f1(R.tMed)}<small>°C</small></b><span>Temperatura media del año</span></div>
      </div>
      <div class="fuente">Google Maps (consulta 7-dic-2026) · ruta OSRM sin tráfico · Open-Meteo ERA5 2023–2025</div>
    </div></div>` });

  // ───────── 01 ESTADO ACTUAL
  add(1, { t: 'Localización', fondo: 'mundo', cam: { az: 200, el: 58, d: 26000 }, capas: { marca: 1, modelo: 1 }, html: () => `
    <div class="esc izq"><div class="col">
      <div class="k" data-a="up">01 · Estado actual — Localización</div>
      <h2 data-a="words">En la ladera del <em>Gualivá</em></h2>
      <p class="lead" data-a="up">Vereda ${D.place.vereda}, municipio de ${D.place.municipio}, provincia del Gualivá, ${D.place.depto}. Un valle de montaña de clima medio entre la sabana de Bogotá y el Magdalena.</p>
      <div class="cifras" style="--n:2" data-a="stagger">
        <div class="cifra"><b>${f0(D.elevation)}<small>m</small></b><span>Altitud sobre el nivel del mar</span></div>
        <div class="cifra"><b>${f1(D.pressure_kPa)}<small>kPa</small></b><span>Presión atmosférica media</span></div>
      </div>
      <div class="fuente">Open-Meteo (elevación) · Nominatim/OpenStreetMap · fotogrametría Google 3D Tiles</div>
    </div></div>` });
  add(1, { t: 'Accesibilidad', fondo: 'medio', cam: { az: 230, el: 62, d: 70000 }, capas: { marca: 1, modelo: 1 }, html: () => `
    <div class="esc izq"><div class="col">
      <div class="k" data-a="up">01 · Estado actual — Cómo se llega</div>
      <h2 data-a="words">A hora y media de <em>Bogotá</em></h2>
      <p data-a="up">La finca queda dentro del radio de una escapada de fin de semana desde la capital, y a pocos minutos de los cascos urbanos del Gualivá.</p>
      <div class="cifras" style="--n:2" data-a="stagger">
        ${[['Bogotá (Calle 80)', 'Bogotá (Calle 80 / Autopista Medellín)', bog], ['Facatativá', 'Facatativá', ru['Facatativá']], ['Villeta', 'Villeta', ru['Villeta']], ['Sasaima', 'Sasaima', ru['Sasaima']]].map(([n, k, r]) => `<div class="cifra clic" data-r="${k}"><b>${r.min}<small>min</small></b><span>${n} · ${f1(r.km)} km</span></div>`).join('')}
      </div>
      <div class="fuente">Rutas calculadas con OSRM sobre OpenStreetMap; tiempos sin tráfico</div>
    </div><div class="graf" data-a="fade">${rutas(E)}</div></div>`,
    enter: (el, C) => montarRutas(el, C.E) });
  add(1, { t: 'El lote', fondo: 'mundo', cam: { az: 120, el: 30, d: 520, giro: 3 }, capas: { marca: 1, modelo: 1 }, html: () => `
    <div class="esc izq"><div class="col">
      <div class="k" data-a="up">01 · Estado actual — El terreno</div>
      <h2 data-a="words">Una ladera entre <em>bosque</em> y potrero</h2>
      <p class="lead" data-a="up">El terreno cae hacia el valle y mira a las montañas. Desnivel medido sobre la fotogrametría en un radio de 150 m: <b data-desnivel>calculando…</b></p>
      <p data-a="up">La imagen satelital es anterior a la construcción actual: sirve para leer topografía y vegetación, no el estado de las edificaciones (eso lo muestran las fotos).</p>
      <div class="fuente">Google Photorealistic 3D Tiles · medición por rayos sobre la malla</div>
    </div></div>`,
    enter: (el, C) => { const go = () => { const ys = []; for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.283, r = 30 + (i % 4) * 40; const y = C.W.alturaEn(Math.cos(a) * r, Math.sin(a) * r); if (y != null) ys.push(y); } const t = el.querySelector('[data-desnivel]'); if (ys.length > 10 && t) t.textContent = `≈ ${f0(Math.max(...ys) - Math.min(...ys))} m`; else setTimeout(go, 1500); }; setTimeout(go, 1800); } });
  add(1, { t: 'El conjunto', fondo: 'libre', cam: { az: 345, el: 36, d: 150, tx: -22, tz: 14, giro: 0 }, foco: 130, capas: { modelo: 1 }, etiquetas: 1, html: () => `
    <div class="esc izq"><div class="col vidrio" style="max-width:380px;padding:28px">
      <div class="k" data-a="up">01 · Estado actual — El conjunto en su paisaje</div>
      <h2 data-a="words" style="font-size:clamp(24px,2.7vw,36px)">Un anillo abierto a las <em>montañas</em></h2>
      <p data-a="up">El hotel se organiza en abanico alrededor de una plaza circular: habitaciones hacia la ladera, restaurante y cocina en el abanico oriental y la piscina en el extremo. Arrastra para recorrerlo.</p>
      <div class="fuente">Modelo Revit del proyecto sobre la fotogrametría real del sitio (ubicación aproximada)</div>
    </div></div>` });
  add(1, { t: 'Hospedaje hoy', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:380px">
      <div class="k" data-a="up">01 · Estado actual — Hospedaje</div>
      <h2 data-a="words">Lo que hay <em>hoy</em></h2>
      <ul class="obs" data-a="stagger">
        <li>Conjunto de volúmenes curvos de dos niveles, cubiertas metálicas y fachada clara con aleros.</li>
        <li>Habitación: muros blancos, cama en madera, cubrelecho a cuadros y ventana amplia hacia el bosque.</li>
        <li>Corredores en deck sintético con baranda metálica.</li>
        <li class="mas">El paisaje entra por las ventanas; el interior aún no cuenta la historia del lugar.</li>
      </ul>
      <div class="fuente">${FOTOS_MAPS}</div>
    </div><div class="galeria g3" data-a="fotos">${foto('conjunto', 'Vista general del conjunto')}${foto('habitacion', 'Habitación actual')}${foto('fachada', 'Fachada y corredor')}</div></div>` });
  add(1, { t: 'Agua y recreación', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:380px">
      <div class="k" data-a="up">01 · Estado actual — Agua</div>
      <h2 data-a="words">Piscina, jacuzzi y <em>senderos</em></h2>
      <ul class="obs" data-a="stagger">
        <li>Piscina rectangular con jacuzzi anexo, borde en piedra clara y baranda curva hacia el talud.</li>
        <li>Puente metálico de acceso entre jardines; asoleadoras en deck.</li>
        <li class="mas">Es uno de los temas que más mencionan las reseñas.</li>
      </ul>
      <div class="fuente">${FOTOS_MAPS}</div>
    </div><div class="galeria g3" data-a="fotos">${foto('piscina', 'Piscina y jacuzzi')}${foto('jacuzzi', 'Jacuzzi')}${foto('puente', 'Puente hacia la piscina')}</div></div>` });
  add(1, { t: 'Social y eventos', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:380px">
      <div class="k" data-a="up">01 · Estado actual — Zonas sociales</div>
      <h2 data-a="words">Kioscos que ya <em>reúnen</em></h2>
      <ul class="obs" data-a="stagger">
        <li>Kiosco-comedor con estructura metálica a la vista y vista abierta al valle.</li>
        <li>Mobiliario mixto: mesas negras y sillas plásticas amarillas y grises.</li>
        <li>Pabellón usado para celebraciones, con montaje decorativo temporal.</li>
        <li class="mas">El espacio funciona; el mobiliario no habla el mismo idioma que el paisaje.</li>
      </ul>
      <div class="fuente">${FOTOS_MAPS}</div>
    </div><div class="galeria g4" data-a="fotos">${foto('kiosko', 'Kiosco-comedor')}${foto('comedor', 'Mobiliario actual')}${foto('pabellon', 'Pabellón en un evento')}${foto('deck', 'Terraza con sombrillas')}${foto('caballos', 'Caballos en el predio')}</div></div>` });
  add(1, { t: 'Exterior y paisaje', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:380px">
      <div class="k" data-a="up">01 · Estado actual — Exterior</div>
      <h2 data-a="words">El paisaje es el <em>protagonista</em></h2>
      <ul class="obs" data-a="stagger">
        <li>Decks y terrazas orientados a las montañas, con asoleadoras en madera.</li>
        <li>Bosque nativo alrededor y vegetación tropical en los bordes.</li>
        <li class="mas">El reto es llevar esa calidad al interior.</li>
      </ul>
      <div class="fuente">${FOTOS_MAPS}</div>
    </div><div class="galeria g4" data-a="fotos">${foto('asoleadoras', 'Asoleadoras en deck')}${foto('terraza', 'Terraza con jardín')}${foto('mirador', 'Deck mirador')}${foto('deck', 'Terraza principal')}${foto('piscina', 'Vista aérea de la piscina')}</div></div>` });
  add(1, { t: 'Planimetría', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:360px">
      <div class="k" data-a="up">01 · Estado actual — El conjunto</div>
      <h2 data-a="words">Un <em>anillo</em> alrededor de la plaza</h2>
      <p data-a="up">Planta 0 con servicios y almacenamiento; primer piso con habitaciones, restaurante y cocina en abanico; cubiertas inclinadas al 7 % hacia el exterior del anillo. Piscina en el extremo oriental.</p>
      <div class="fuente">Modelo Revit «PRUEBA 1 texturas v2» · vistas de presentación realistas, escala 1:170</div>
    </div><div class="planos" data-a="fade"><div class="pestanas"><button data-p="planta-primer-piso" class="on">Primer piso</button><button data-p="planta-0">Planta 0</button><button data-p="planta-cubiertas">Cubiertas</button><button data-p="render-vista-general">Volumetría</button></div><div class="lienzo"><img src="${rev('planta-primer-piso')}" alt="Planta primer piso"></div></div></div>`,
    enter: (el) => { const img = el.querySelector('.lienzo img'); el.querySelectorAll('.pestanas button').forEach((b) => b.onclick = () => { el.querySelectorAll('.pestanas button').forEach((x) => x.classList.toggle('on', x === b)); img.classList.add('fuera'); setTimeout(() => { img.src = rev(b.dataset.p); img.onload = () => img.classList.remove('fuera'); }, 350); });
      let s = 1, tx = 0, ty = 0; const lz = el.querySelector('.lienzo'); const ap = () => (img.style.transform = `translate(${tx}px,${ty}px) scale(${s})`);
      lz.addEventListener('wheel', (e) => { e.preventDefault(); s = Math.max(1, Math.min(5, s * (e.deltaY < 0 ? 1.15 : 0.87))); if (s === 1) tx = ty = 0; ap(); }, { passive: false });
      let d = null; lz.addEventListener('pointerdown', (e) => (d = { x: e.clientX - tx, y: e.clientY - ty })); addEventListener('pointerup', () => (d = null)); lz.addEventListener('pointermove', (e) => { if (d && s > 1) { tx = e.clientX - d.x; ty = e.clientY - d.y; ap(); } }); } });

  // ───────── 02 CLIMA
  add(2, { t: 'Clima en cifras', fondo: 'mundo', cam: { az: 170, el: 48, d: 1100, giro: 1.2 }, capas: { marca: 1, modelo: 1 }, html: () => `
    <div class="esc izq"><div class="col ancha">
      <div class="k" data-a="up">02 · Análisis climático</div>
      <h2 data-a="words">Clima medio, <em>húmedo</em> y lluvioso</h2>
      <p data-a="up">Analizamos ${f0(D.hours)} horas reales (${D.period}) en las coordenadas exactas del predio.</p>
      <div class="cifras" style="--n:4" data-a="stagger">
        <div class="cifra"><b>${f1(R.tMed)}<small>°C</small></b><span>Temperatura media anual</span></div>
        <div class="cifra"><b>${f1(D.tMin)}–${f0(D.tMax)}<small>°C</small></b><span>Mínima y máxima registradas</span></div>
        <div class="cifra"><b>${f0(R.hr)}<small>%</small></b><span>Humedad relativa media</span></div>
        <div class="cifra"><b>${f0(D.rainYear)}<small>mm</small></b><span>Lluvia al año</span></div>
      </div>
      <div class="fuente">Open-Meteo Historical (reanálisis ERA5), ${D.period}</div>
    </div></div>` });
  add(2, { t: 'Temperatura', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:380px">
      <div class="k" data-a="up">02 · Clima — Temperatura</div>
      <h2 data-a="words">Días tibios, <em>noches frescas</em></h2>
      <p data-a="up">Cada celda es la temperatura típica de una hora en un mes. La oscilación diaria media es de <b>${f1(R.ampMed)} °C</b>: el pico típico llega a <b>${f1(R.max.t)} °C</b> (${MES[R.max.m]}, ${R.max.h}:00) y la madrugada baja a <b>${f1(R.min.t)} °C</b> (${MES[R.min.m]}, ${R.min.h}:00).</p>
      <p data-a="up">Para el diseño: guardar calor del día para la noche, sin sobrecalentar la tarde.</p>
      <div class="fuente">Open-Meteo ERA5, promedio horario por mes 2023–2025</div>
    </div><div class="graf" data-a="fade">${heatmap(D)}</div></div>`,
    enter: (el, C) => montarHeatmap(el, C.D) });
  add(2, { t: 'Lluvia y humedad', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:380px">
      <div class="k" data-a="up">02 · Clima — Agua</div>
      <h2 data-a="words">Dos temporadas de <em>lluvia</em></h2>
      <p data-a="up">Barras: lluvia mensual (mm). Línea: humedad relativa media (eje derecho). La humedad casi nunca baja del 75 %.</p>
      <p data-a="up">Para el diseño: acabados que respiren y se limpien fácil, ventilación cruzada y protección de la madera exterior.</p>
      <div class="fuente">Open-Meteo ERA5 2023–2025</div>
    </div><div class="graf" data-a="fade">${lluvia(D, R)}</div></div>`,
    enter: (el, C) => montarLluvia(el, C.D, C.R) });
  add(2, { t: 'Sol', fondo: 'libre', cam: { az: 200, el: 26, d: 520 }, capas: { marca: 1, modelo: 1, solar: 1 }, html: () => `
    <div class="esc izq"><div class="col vidrio" style="max-width:400px;padding:28px">
      <div class="k" data-a="up">02 · Clima — Trayectoria solar real</div>
      <h2 data-a="words" style="font-size:clamp(22px,2.4vw,32px)">El sol pasa casi <em>por encima</em></h2>
      <p data-a="up">A 4,9° de latitud el sol recorre el cielo muy alto todo el año: la <b>cubierta</b> recibe ${f1(R.fac.H)} kWh/m²·día, más que cualquier fachada. Mueve el día y la hora:</p>
      <div class="control" data-a="up"><div class="dias"><button data-d="172" data-mes="5">21 jun</button><button data-d="80" data-mes="2" class="on">Equinoccio</button><button data-d="355" data-mes="11">21 dic</button></div>
        <label>Hora <output>10:00</output><input type="range" min="6" max="18" step="0.25" value="10"></label><div class="nota" data-sol></div></div>
      <div data-a="fade" style="margin-top:12px">${fachadas(R)}</div>
      <div class="fuente">Cálculo astronómico en el sitio · radiación ERA5 por orientación</div>
    </div></div>`,
    enter: (el, C) => { let doy = 80; const inp = el.querySelector('input'), out = el.querySelector('output'), nota = el.querySelector('[data-sol]');
      const fach = montarFachadas(el, C.D, C.R);
      const up = () => { const h = +inp.value, s = C.W.solHora(doy, h); out.textContent = `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`; nota.textContent = s.alt > 0 ? `Altura solar ${f0(s.alt * 57.3)}° · azimut ${f0(s.az * 57.3)}°` : 'Sol bajo el horizonte'; };
      inp.oninput = up; el.querySelectorAll('.dias button').forEach((b) => b.onclick = () => { doy = +b.dataset.d; el.querySelectorAll('.dias button').forEach((x) => x.classList.toggle('on', x === b)); up(); fach.setPeriodo(+b.dataset.mes); }); up();
      C.W.arcos.forEach((a, i) => { a.ln.geometry.setDrawRange(0, 0); gsap.to({ n: 0 }, { n: a.n, duration: 2.2, delay: 0.3 + i * 0.3, ease: 'power2.inOut', onUpdate() { a.ln.geometry.setDrawRange(0, Math.round(this.targets()[0].n)); } }); });
      return () => fach.destroy(); } });
  add(2, { t: 'Viento', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:400px">
      <div class="k" data-a="up">02 · Clima — Viento</div>
      <h2 data-a="words">Brisas suaves de <em>valle</em></h2>
      <p data-a="up">Rosa de vientos anual: frecuencia por dirección y velocidad. El <b>${f1(D.rose[12].calm)} %</b> del tiempo hay calma; el resto son brisas débiles (colores claros = menos de 5 km/h).</p>
      <p data-a="up">Para el diseño: la ventilación cruzada debe abrirse a las direcciones dominantes; no hay que protegerse de vientos fuertes.</p>
      <div class="leyenda" data-a="up"><span><i style="background:#d9b98f"></i>&lt; 5 km/h</span><span><i style="background:#c08a5b"></i>5–10</span><span><i style="background:#9a5a3a"></i>10–15</span><span><i style="background:#5a2f20"></i>&gt; 15</span></div>
      <div class="fuente">Open-Meteo ERA5, viento a 10 m, 2023–2025</div>
    </div><div class="graf" data-a="fade" style="width:44vw">${rosa(D)}</div></div>`,
    enter: (el, C) => montarRosa(el, C.D) });
  // ───────── 03 USUARIOS
  add(3, { t: 'Lo que dicen', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:400px">
      <div class="k" data-a="up">03 · Usuarios — Voz de los huéspedes</div>
      <h2 data-a="words"><em>4,9</em> de 5 en Google</h2>
      <p data-a="up">18 reseñas. Los temas que Google identifica en ellas:</p>
      <div class="temas" data-a="stagger"><span>clima<b>${MK.namay.temas.clima}</b></span><span>piscina<b>${MK.namay.temas.piscina}</b></span><span>tranquilidad<b>${MK.namay.temas.tranquilidad}</b></span><span>ruido<b>${MK.namay.temas.ruido}</b></span></div>
      <div class="fuente">Ficha de Google Maps, consultada el 7-dic-2026</div>
    </div><div class="citas" data-a="stagger">${MK.namay.resenas.slice(0, 4).map((r) => `<blockquote class="cita">“${r.t}”<small>Reseña de 5 ★ · ${r.c.toLowerCase()}</small></blockquote>`).join('')}</div></div>` });
  const persona = (n, rol, img, d) => `<div class="persona" data-a="fade"><div class="foto"><img src="./img/hoy/${img}.jpg" alt=""></div><div class="ficha"><h3>${n}</h3><div class="rol">${rol}</div><dl>${d.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div></div>`;
  const intro = (i) => `<div class="col" style="max-width:360px"><div class="k" data-a="up">03 · Usuarios — Buyer persona ${i}/3</div><h2 data-a="words">¿Quién <em>llega</em> a Namay?</h2><p data-a="up">Perfiles construidos con la distancia a Bogotá, las reseñas reales y lo que ofrece la finca. Son <b>hipótesis de trabajo</b> para validar con los datos de reservas.</p></div>`;
  add(3, { t: 'Persona · pareja', fondo: 'denso', html: () => `<div class="esc izq">${intro(1)}${persona('La pareja que escapa', 'Bogotanos de 30 a 45 años · fin de semana o puente', 'deck', [
    ['Busca', 'Clima cálido, silencio y paisaje a menos de dos horas de la ciudad.'], ['Evidencia', '«Clima» y «tranquilidad» son temas de las reseñas; «cerca de Bogotá».'],
    ['Le incomoda', 'El ruido (también aparece entre los temas) y las habitaciones impersonales.'], ['La remodelación le da', 'Una habitación con identidad, luz cálida y textiles que amortiguan el sonido.']])}</div>` });
  add(3, { t: 'Persona · familia', fondo: 'denso', html: () => `<div class="esc izq">${intro(2)}${persona('La familia grande', 'Padres, hijos y abuelos · vacaciones y festivos', 'piscina', [
    ['Busca', 'Habitaciones para varios, piscina y espacio exterior seguro para los niños.'], ['Evidencia', 'La habitación tipo del proyecto tiene camarotes; «piscina» es tema de las reseñas.'],
    ['Le incomoda', 'Muebles poco resistentes y espacios que no se adaptan a distintas edades.'], ['La remodelación le da', 'Camarotes en madera a medida, superficies durables y fáciles de limpiar.']])}</div>` });
  add(3, { t: 'Persona · celebración', fondo: 'denso', html: () => `<div class="esc izq">${intro(3)}${persona('El grupo que celebra', 'Cumpleaños, reuniones y eventos pequeños', 'pabellon', [
    ['Busca', 'Un lugar bonito para reunirse, comer bien y quedarse a dormir.'], ['Evidencia', 'El pabellón se usa en eventos; reseñas: «cocina espectacular», «se presta para cualquier ocasión».'],
    ['Le incomoda', 'Zonas sociales que se ven provisionales y mobiliario disparejo.'], ['La remodelación le da', 'Recepción y zonas comunes con el mismo lenguaje de tierra y fibra.']])}</div>` });

  // ───────── 04 MERCADO
  add(4, { t: 'Competencia', fondo: 'mundo', cam: { az: 200, el: 60, d: 30000 }, capas: { marca: 1, modelo: 1, comp: 1 }, html: () => `
    <div class="esc izq"><div class="col">
      <div class="k" data-a="up">04 · Contexto competitivo</div>
      <h2 data-a="words"><em>${MK.comp.length}</em> alojamientos alrededor</h2>
      <p data-a="up">Fincas y hoteles campestres que aparecen en Google Maps en Albán, Sasaima, Villeta y La Vega. ${cerca.length} están a menos de 5 km. Los anillos dorados tienen 4,8 ★ o más; la altura del haz crece con el número de reseñas.</p>
      <div class="cifras" style="--n:2" data-a="stagger">
        <div class="cifra"><b>${f1(prom)}<small>★</small></b><span>Calificación promedio de la competencia (Namay: 4,9)</span></div>
        <div class="cifra"><b>${med}</b><span>Reseñas, mediana de la competencia (Namay: 18)</span></div>
      </div>
      <div class="fuente">Búsqueda «hoteles y fincas» en Google Maps, 7-dic-2026</div>
    </div></div>` });
  // ───────── 05 DIAGNÓSTICO
  add(5, { t: 'DOFA', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:320px">
      <div class="k" data-a="up">05 · Diagnóstico</div>
      <h2 data-a="words">Lo que <em>leemos</em></h2>
      <p data-a="up">Cada punto sale de un dato de las láminas anteriores.</p>
    </div><div class="dofa" data-a="stagger">
      <div class="vidrio"><h3>Fortalezas <b>F</b></h3><ul><li>4,9 ★, por encima del promedio cercano (${f1(prom)})<small>Google Maps</small></li><li>Clima medio de ${f1(R.tMed)} °C y paisaje de montaña<small>ERA5 · fotos</small></li><li>${bog.min} min desde Bogotá<small>OSRM</small></li><li>Piscina, jacuzzi, decks y kioscos ya construidos<small>Fotos</small></li></ul></div>
      <div class="vidrio"><h3>Debilidades <b>D</b></h3><ul><li>Pocas reseñas (18 frente a una mediana de ${med})<small>Google Maps</small></li><li>Interiores genéricos: muros blancos y textiles estándar<small>Fotos</small></li><li>Mobiliario disparejo en zonas sociales<small>Fotos</small></li><li>«Ruido» aparece entre los temas de las reseñas<small>Google Maps</small></li></ul></div>
      <div class="vidrio"><h3>Oportunidades <b>O</b></h3><ul><li>Turismo de fin de semana desde Bogotá<small>Accesibilidad</small></li><li>Precios visibles muy dispersos: hay espacio para diferenciarse por diseño<small>Google Maps</small></li><li>Materiales locales (barro, fibras, madera) como identidad<small>Brand book</small></li><li>El ${f0(D.zones.internas)} % de horas se resuelve con inercia: materiales de tierra<small>Carta bioclimática</small></li></ul></div>
      <div class="vidrio"><h3>Amenazas <b>A</b></h3><ul><li>${MK.comp.length} alojamientos en la zona, ${cerca.length} a menos de 5 km<small>Google Maps</small></li><li>Humedad media del ${f0(R.hr)} %: riesgo de hongos en textiles y madera<small>ERA5</small></li><li>${f0(D.rainYear)} mm de lluvia al año: desgaste de exteriores<small>ERA5</small></li></ul></div>
    </div></div>` });

  // ───────── 06 CONCEPTO (todo en 3D: la habitación exportada de Revit con sus texturas)
  const TIERRA = /terracota|r[uú]stico|estuco|guardaescoba|cotto/i, FIBRA = /rat[aá]n|rattan|jacinto|palma|bamb|persiana|cannage|cuerda|rejilla lino/i, VERDE = /plantas|eucalipto|oliva|verde|ceren - cer[aá]mica/i;
  const CAM = { aerea: { tx: 0, ty: 0.4, tz: 0, az: 35, el: 58, d: 11.5 }, cabecero: { tx: -0.9, ty: 0.9, tz: 1.6, az: 205, el: 46, d: 8.4 }, tv: { tx: 1.2, ty: 1.2, tz: -0.9, az: 15, el: 30, d: 6.2 }, plantas: { tx: 1.8, ty: 0.7, tz: -1.2, az: 25, el: 30, d: 4.2 }, cama: { tx: -1.4, ty: 1.1, tz: 1.5, az: 140, el: 36, d: 6.2 } };
  const PT_HAB = [{ t: 'Camarote', sub: 'roble y ratán', p: [-1.9, 2.15, 1.3] }, { t: 'Muro TV y nicho', sub: 'nogal macizo', p: [0.95, 1.95, -1.0] }, { t: 'Celosía', sub: 'barro en tres tonos', p: [1.6, 2.4, -1.15] }, { t: 'Escritorio con arco', sub: 'ratán cannage', p: [2.9, 1.9, -1.0] }, { t: 'Lámpara Ceren', sub: 'cerámica oliva', p: [0.83, 1.3, 2.86] }, { t: 'Baño', sub: 'terracota y oro', p: [-2.6, 1.6, -0.8] }];
  const ayuda3d = '<div class="ayuda3d" data-a="up"><i></i>Arrastra para girar · rueda para acercar</div>';
  add(6, { t: 'Concepto', fondo: 'denso', interior: { modelo: 'hab05', cam: CAM.aerea, corte: 2.3, corteDesde: 0.1, giro: 4 }, html: () => `
    <div class="esc izq"><div class="col" style="max-width:420px">
      <div class="k" data-a="up">06 · Concepto</div>
      <h1 data-a="words" style="font-size:clamp(40px,5.4vw,84px)">Tierra <em>tejida</em></h1>
      <div class="linea" data-a="line" style="margin:22px 0;width:160px"></div>
      <p class="lead" data-a="up">Una casa de campo que se siente hecha a mano: la <b>tierra</b> en muros y pisos, la <b>fibra</b> en la luz y el mobiliario, y el <b>verde</b> que entra desde la ladera.</p>
      <div class="fuente">Habitación tipo 05 · modelo Revit en 3D con sus materiales</div>
    </div>${ayuda3d}</div>` });
  add(6, { t: 'Tierra · Fibra · Verde', fondo: 'denso', interior: { modelo: 'hab05', cam: CAM.cabecero, corte: 2.3, resaltar: TIERRA }, html: () => `
    <div class="esc izq"><div class="col" style="max-width:360px">
      <div class="k" data-a="up">06 · Concepto — Tres materias</div>
      <h2 data-a="words">Tres materias, <em>un lugar</em></h2>
      <p data-a="up">Toca cada materia: la habitación muestra dónde vive.</p>
      <div class="materias" data-a="stagger">
        <button class="on" data-m="tierra"><b>Tierra</b><span>Baldosa de barro, terracota, estuco</span><div class="sw"><i style="background:#8b5a3c"></i><i style="background:#b07a58"></i><i style="background:#623022"></i></div></button>
        <button data-m="fibra"><b>Fibra</b><span>Ratán, palma, jacinto y bambú</span><div class="sw"><i style="background:#cda377"></i><i style="background:#8a5433"></i><i style="background:#dfab63"></i></div></button>
        <button data-m="verde"><b>Verde</b><span>Plantas vivas y cerámica oliva</span><div class="sw"><i style="background:#465221"></i><i style="background:#667063"></i><i style="background:#89885d"></i></div></button>
      </div>
    </div>${ayuda3d}</div>`,
    enter: (el) => { const M = { tierra: [TIERRA, CAM.cabecero], fibra: [FIBRA, CAM.tv], verde: [VERDE, CAM.plantas] };
      el.querySelectorAll('.materias button').forEach((bt) => (bt.onclick = () => { el.querySelectorAll('.materias button').forEach((x) => x.classList.toggle('on', x === bt)); const [r, cam] = M[bt.dataset.m]; mostrarInterior({ modelo: 'hab05', cam, corte: 2.3, resaltar: r }); })); } });
  add(6, { t: 'Antes / después', fondo: 'denso', interior: { modelo: 'hab05', cam: { tx: 0.3, ty: 1.1, tz: 0.4, az: 300, el: 24, d: 6.5 }, corte: 2.3, giro: 3 }, html: () => `
    <div class="esc izq"><div class="col" style="max-width:340px">
      <div class="k" data-a="up">06 · Concepto — De lo genérico a lo propio</div>
      <h2 data-a="words">La misma habitación, <em>otra historia</em></h2>
      <p data-a="up">Hoy: muros blancos y textiles estándar. Propuesta: tierra, fibra y verde, en un modelo que puedes recorrer.</p>
      <figure class="hoy-mini" data-a="up" data-lupa="./img/hoy/habitacion.jpg" data-t="Habitación hoy"><img src="./img/hoy/habitacion.jpg" alt="Habitación hoy"><figcaption>Hoy · foto Google Maps</figcaption></figure>
    </div><span class="et-prop" data-a="up">Propuesta · 3D</span>${ayuda3d}</div>` });

  // ───────── 07 MOODBOARD
  MOODS.forEach((M, i) => add(7, { t: 'Moodboard · ' + M.titulo, fondo: 'denso', mood: true, html: () => `<div class="esc" style="padding:0"><div class="mood-host" style="position:absolute;inset:0"></div></div>`,
    enter: (el) => montarMood(el.querySelector('.mood-host'), M) }));

  // ───────── 08 CRITERIOS DE DISEÑO (cada criterio se lee sobre el modelo 3D)
  const crit = (n, titulo, txt, por) => `<div class="esc izq"><div class="col" style="max-width:380px">
      <div class="k" data-a="up">08 · Criterios de diseño</div><div class="num" data-a="up">0${n}</div>
      <h2 data-a="words" style="margin-top:6px">${titulo}</h2><p data-a="up">${txt}</p></div>
    <dl class="por por3d" data-a="stagger">${por.map(([a, b]) => `<div class="vidrio"><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>${ayuda3d}</div>`;
  add(8, { t: 'Criterio 1', fondo: 'denso', interior: { modelo: 'hab05', cam: CAM.cabecero, corte: 2.3, resaltar: TIERRA, puntos: [{ t: 'Estuco terracota', sub: 'muro cabecero', p: [-1.2, 1.9, 3.2] }, { t: 'Piso rústico', sub: 'barro 45×45', p: [-0.4, 0.15, 0.6] }] }, html: () => crit(1, 'La <em>tierra</em> envuelve', 'Pisos en baldosa de barro y muros en terracota mate. Son la identidad del lugar y, a la vez, masa térmica que guarda el calor de la tarde para la noche.', [['Dato', `${f0(D.zones.internas)} % de las horas se resuelven con inercia y ganancias internas`], ['Material', 'Piso rústico terracota, estuco veneciano, pintura terracota'], ['Usuario', 'Calidez y sensación de casa de campo']]) });
  add(8, { t: 'Criterio 2', fondo: 'denso', interior: { modelo: 'hab05', cam: CAM.tv, corte: 2.3, resaltar: /celos[ií]a|persiana|rattan|opal/i, puntos: [{ t: 'Celosía de barro', sub: 'filtra el sol', p: [1.6, 2.4, -1.15] }, { t: 'Persiana de bambú', sub: 'cedro y algodón', p: [2.3, 2.2, 0.4] }, { t: 'Lámpara de ratán', sub: 'luz cálida', p: [0.73, 2.15, -0.15] }] }, html: () => crit(2, 'Luz <em>tamizada</em>', 'Celosías de barro, persianas de bambú y lámparas de fibra filtran el sol alto y la luz de la tarde, y dibujan sombras cálidas en la noche.', [['Dato', `La cubierta recibe ${f1(R.fac.H)} kWh/m²·día; occidente ${f1(R.fac.O)}`], ['Material', 'Celosía terracota, persiana de bambú, lámparas en ratán'], ['Usuario', 'Ambiente íntimo y fresco']]) });
  add(8, { t: 'Criterio 3', fondo: 'denso', interior: { modelo: 'bano05', cam: { tx: 0.15, ty: 0.8, tz: 0.1, az: 225, el: 60, d: 5.8 }, corte: 2.25, resaltar: /azulejo|baldosa|m[aá]rmol|estuco/i, puntos: [{ t: 'Azulejo terracota', sub: 'muro de ducha', p: [-0.5, 2.1, 0.9] }, { t: 'Baldosa estrella', sub: 'antideslizante', p: [0.6, 0.3, 0.9] }, { t: 'Mármol veteado', sub: 'mesón', p: [0.25, 1.05, -0.65] }] }, html: () => crit(3, 'Materiales que <em>respiran</em>', 'Acabados minerales y cerámicos que toleran la humedad, antideslizantes en zonas húmedas y madera protegida; ventilación cruzada en cada habitación.', [['Dato', `HR media ${f0(R.hr)} %; ${f0(D.zones.deshum)} % de horas piden controlar humedad`], ['Material', 'Azulejo terracota 7,5×30, baldosa estrella 20×20, mármol'], ['Usuario', 'Baños limpios y durables']]) });
  add(8, { t: 'Criterio 4', fondo: 'denso', interior: { modelo: 'hab05', cam: CAM.plantas, corte: 2.3, resaltar: VERDE, puntos: [{ t: 'Palma rhapis', sub: 'canasto de jacinto', p: [1.8, 1.25, -1.3] }, { t: 'Espatifilo', sub: 'planta viva', p: [1.85, 0.8, -1.0] }] }, html: () => crit(4, 'El <em>verde</em> entra', 'Plantas vivas, cerámica oliva y vistas enmarcadas hacia el bosque: el paisaje que ya enamora a los huéspedes se vuelve parte del interior.', [['Dato', 'Bosque nativo alrededor del conjunto (fotos y fotogrametría)'], ['Material', 'Plantas en canasto de jacinto, cerámica oliva, vidrio verde'], ['Usuario', 'Conexión con la naturaleza']]) });
  add(8, { t: 'Criterio 5', fondo: 'denso', interior: { modelo: 'hab05', cam: CAM.cama, corte: 2.3, resaltar: /lino|s[aá]bana|duvet|almohada|manta|bordado|borla|camarote/i, puntos: [{ t: 'Lino y algodón', sub: 'textiles naturales', p: [-0.4, 1.0, 1.5] }, { t: 'Camarote a medida', sub: 'familia grande', p: [-2.2, 2.15, 1.0] }] }, html: () => crit(5, 'Silencio y <em>descanso</em>', 'Textiles naturales, esterillas y cabeceros tejidos ayudan a absorber el sonido; camas y camarotes a medida para dormir bien en familia.', [['Dato', '«Ruido» y «tranquilidad» son temas de las reseñas'], ['Material', 'Lino, algodón, ratán tejido, roble natural'], ['Usuario', 'Pareja que escapa y familia grande']]) });
  add(8, { t: 'Criterio 6', fondo: 'libre', cam: { az: 20, el: 30, d: 190, tx: -40, tz: 0, giro: 2 }, foco: 130, capas: { modelo: 1 }, etiquetas: 1, html: () => `<div class="esc izq"><div class="col" style="max-width:380px">
      <div class="k" data-a="up">08 · Criterios de diseño</div><div class="num" data-a="up">06</div>
      <h2 data-a="words" style="margin-top:6px">Remodelar, <em>no rehacer</em></h2><p data-a="up">Se conserva la estructura curva, los decks, la piscina y los kioscos. La intervención se concentra en acabados interiores, mobiliario, iluminación y paisajismo.</p></div>
    <dl class="por por3d" data-a="stagger">${[['Dato', 'Infraestructura en buen estado y bien calificada'], ['Alcance', 'Interiores de habitaciones, baños, recepción y zonas sociales'], ['Usuario', 'Continuidad: lo que ya gusta, mejor']].map(([a, b]) => `<div class="vidrio"><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>` });

  // ───────── 09 PROPUESTA (recorrido 3D libre)
  add(9, { t: 'La habitación', fondo: 'denso', interior: { modelo: 'hab05', cam: { tx: 0, ty: 0.8, tz: 0.2, az: 320, el: 48, d: 10 }, corte: 2.3, puntos: PT_HAB, giro: 2.5 }, html: () => `
    <div class="esc izq"><div class="col" style="max-width:340px">
      <div class="k" data-a="up">09 · La propuesta — Habitación</div>
      <h2 data-a="words">Habitar la <em>tierra tejida</em></h2>
      <p data-a="up">Camarote en roble y ratán, muro de TV con nicho, escritorio con arco y celosía de barro: la habitación tipo, pieza por pieza. Recórrela.</p>
      <div class="fuente">Modelo Revit · materiales y texturas del proyecto</div>
    </div>${ayuda3d}</div>` });
  add(9, { t: 'El baño', fondo: 'denso', interior: { modelo: 'bano05', cam: { tx: 0.15, ty: 0.8, tz: 0.1, az: 205, el: 62, d: 5.6 }, corte: 2.25, giro: 3, puntos: [{ t: 'Ducha dorada', sub: 'oro pulido', p: [-0.2, 2.15, 0.0] }, { t: 'Lavamanos vessel', sub: 'cerámica arena', p: [0.21, 1.3, -0.78] }, { t: 'Espejo', sub: 'marco en bronce', p: [0, 2.25, -0.9] }, { t: 'Lámpara de mimbre', sub: 'ratán', p: [0.6, 2.3, -0.35] }, { t: 'Nicho', sub: 'azulejo terracota', p: [-0.9, 1.3, 1.45] }] }, html: () => `
    <div class="esc izq"><div class="col" style="max-width:340px">
      <div class="k" data-a="up">09 · La propuesta — Baño</div>
      <h2 data-a="words">Terracota, <em>oro</em> y fibra</h2>
      <p data-a="up">Muro de ducha en azulejo terracota, grifería dorada, lavamanos tipo vessel sobre mármol y lámpara en mimbre.</p>
      <div class="fuente">Modelo Revit · materiales y texturas del proyecto</div>
    </div>${ayuda3d}</div>` });
  add(9, { t: 'Por capas', fondo: 'denso', interior: { modelo: 'hab05', cam: { tx: 0, ty: 0.6, tz: 0, az: 40, el: 40, d: 10.5 }, corte: 2.6, barrido: [0.12, 2.6] }, html: () => `
    <div class="esc izq"><div class="col" style="max-width:340px">
      <div class="k" data-a="up">09 · La propuesta — Por capas</div>
      <h2 data-a="words">La habitación, <em>capa por capa</em></h2>
      <p data-a="up">Un plano de corte sube desde el piso de barro: primero el suelo, luego el mobiliario, después los muros, la celosía y la luz.</p>
    </div>${ayuda3d}</div>` });
  add(9, { t: 'Renders', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:380px">
      <div class="k" data-a="up">09 · La propuesta — Renders</div>
      <h2 data-a="words">Luz, <em>tierra</em> y atmósfera</h2>
      <ul class="obs" data-a="stagger">
        <li><b>De día:</b> ventanales abiertos a la ladera, cielo raso en esterilla y ventilador en fibra tejida.</li>
        <li><b>De noche:</b> luminarias de ratán proyectando sombras cálidas sobre el muro terracota y la celosía.</li>
        <li><b>Acceso y trabajo:</b> muro divisorio con ratán cannage, luminarias tubulares en madera y piso en baldosa de barro.</li>
        <li class="mas">Haz clic en cualquier render para verlo en pantalla completa.</li>
      </ul>
      <div class="fuente">Renders de la propuesta interior · Hacienda Namay</div>
    </div><div class="galeria g3" data-a="fotos">${render('render-habitacion-noche', 'Habitación de noche · luz cálida y celosía')}${render('render-habitacion-dia', 'Habitación de día · apertura al paisaje')}${render('render-escritorio', 'Acceso, escritorio y muro divisorio en terracota')}</div></div>` });

  // ───────── CIERRE
  add(10, { t: 'Cierre', fondo: 'mundo', cam: { az: 260, el: 24, d: 1500, giro: 2.5 }, capas: { marca: 1, modelo: 1 }, html: () => `
    <div class="esc centro"><div class="col ancha">
      <img src="./img/logo.jpg" alt="Hacienda Namay" data-a="up" style="width:120px;height:120px;border-radius:50%;margin:0 auto 24px;box-shadow:0 0 0 1px rgba(217,185,143,.4)">
      <h1 data-a="words" style="font-size:clamp(42px,5.8vw,92px)">Gracias</h1>
      <p class="lead" data-a="up">Hacienda Namay · Finca de descanso · Albán, Cundinamarca</p>
    </div></div>` });
  // las láminas interiores se vuelven vuelos dentro del hotel real: corte de cubierta, foco y etiquetas
  B.forEach((b) => { if (!b.interior) return; const m = aMundo(b.interior); Object.assign(b, { cam: m.cam, corte: m.corte, barrido: m.barrido, resaltar: m.resaltar, puntos: m.puntos, capas: { modelo: 1 }, foco: 80, fondo: 'lado', etiquetas: 1 }); delete b.interior; });
  // el concepto abre con TODO el hotel sin cubiertas: se leen todas las habitaciones a la vez
  const bc = B.find((b) => b.t === 'Concepto'); if (bc) Object.assign(bc, { cam: { az: 200, el: 52, d: 150, tx: -6, ty: 0, tz: 6, giro: 1.6 }, puntos: [], foco: 120 });
  return B;
}
