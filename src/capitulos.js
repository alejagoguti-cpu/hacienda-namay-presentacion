// Guion de la presentación: cada beat es un clic. Cifras solo de fuentes reales (citadas en cada lámina).
import { heatmap, lluvia, rosa, zonas, fachadas, rutas, dispersion, MES } from './graficos.js';
import { MOODS } from './mood-datos.js';
import { montarMood } from './mood.js';
import gsap from 'gsap';

const f1 = (n) => n.toLocaleString('es-CO', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const f0 = (n) => Math.round(n).toLocaleString('es-CO');
const foto = (f, t, cls = '') => `<figure data-lupa="./img/hoy/${f}.jpg" data-t="${t}" class="${cls}"><img src="./img/hoy/${f}.jpg" alt="${t}" loading="lazy"><figcaption>${t}</figcaption></figure>`;
const rev = (f) => `./img/revit/${f}.jpg`;
const FOTOS_MAPS = 'Fotos de la ficha pública de Hacienda Namay en Google Maps (2025)';

export const CAPS = ['Portada', 'Estado actual', 'Clima', 'Usuarios', 'Mercado', 'Diagnóstico', 'Concepto', 'Criterios de diseño', 'Moodboard', 'La propuesta', 'Cierre'];

export function guion(C) {
  const { D, R, E, MK } = C;
  const ru = E.rutas, bog = ru['Bogotá (Calle 80 / Autopista Medellín)'];
  const precios = MK.comp.filter((c) => c.precio).sort((a, b) => a.precio - b.precio);
  const conR = MK.comp.filter((c) => c.r), prom = conR.reduce((s, c) => s + c.r, 0) / conR.length;
  const med = conR.map((c) => c.nr).sort((a, b) => a - b)[conR.length >> 1];
  const cerca = MK.comp.filter((c) => c.km < 5);
  const B = [];
  const add = (cap, o) => B.push({ cap, ...o });

  // ───────── PORTADA
  add(0, { t: 'Portada', fondo: 'mundo', cam: { az: 205, el: 26, d: 1300, giro: 2.2 }, capas: { marca: 1 }, html: () => `
    <div class="esc izq"><div class="col">
      <div class="k" data-a="up">Presentación introductoria · Proyecto de remodelación</div>
      <h1 data-a="words">Hacienda <em>Namay</em></h1>
      <div class="linea" data-a="line"></div>
      <p class="lead" data-a="up">Finca de descanso en la vereda Chimbe, Albán (Cundinamarca). Lo que es hoy, lo que dice su clima y su gente, y hacia dónde la llevamos.</p>
      <div class="tags" data-a="stagger"><span class="tag"><i></i>4,932 7° N · 74,446 5° O</span><span class="tag"><i></i>${f0(D.elevation)} m s. n. m.</span><span class="tag"><i></i>Paisaje real · fotogrametría Google</span></div>
    </div></div>` });
  add(0, { t: 'Lo que ya funciona', fondo: 'medio', cam: { az: 150, el: 34, d: 900, giro: 1.5 }, capas: { marca: 1 }, html: () => `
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
  add(1, { t: 'Localización', fondo: 'mundo', cam: { az: 200, el: 58, d: 26000 }, capas: { marca: 1 }, html: () => `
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
  add(1, { t: 'Accesibilidad', fondo: 'medio', cam: { az: 230, el: 62, d: 70000 }, capas: { marca: 1 }, html: () => `
    <div class="esc izq"><div class="col">
      <div class="k" data-a="up">01 · Estado actual — Cómo se llega</div>
      <h2 data-a="words">A hora y media de <em>Bogotá</em></h2>
      <p data-a="up">La finca queda dentro del radio de una escapada de fin de semana desde la capital, y a pocos minutos de los cascos urbanos del Gualivá.</p>
      <div class="cifras" style="--n:2" data-a="stagger">
        ${[['Bogotá (Calle 80)', bog], ['Facatativá', ru['Facatativá']], ['Villeta', ru['Villeta']], ['Sasaima', ru['Sasaima']]].map(([n, r]) => `<div class="cifra"><b>${r.min}<small>min</small></b><span>${n} · ${f1(r.km)} km</span></div>`).join('')}
      </div>
      <div class="fuente">Rutas calculadas con OSRM sobre OpenStreetMap; tiempos sin tráfico</div>
    </div><div class="graf" data-a="fade">${rutas(E)}</div></div>`,
    enter: (el) => el.querySelectorAll('.ruta').forEach((p, i) => { const L = p.getTotalLength(); gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 2.2, delay: 0.3 + i * 0.25, ease: 'power2.inOut' }); }) });
  add(1, { t: 'El lote', fondo: 'mundo', cam: { az: 120, el: 30, d: 520, giro: 3 }, capas: { marca: 1 }, html: () => `
    <div class="esc izq"><div class="col">
      <div class="k" data-a="up">01 · Estado actual — El terreno</div>
      <h2 data-a="words">Una ladera entre <em>bosque</em> y potrero</h2>
      <p class="lead" data-a="up">El terreno cae hacia el valle y mira a las montañas. Desnivel medido sobre la fotogrametría en un radio de 150 m: <b data-desnivel>calculando…</b></p>
      <p data-a="up">La imagen satelital es anterior a la construcción actual: sirve para leer topografía y vegetación, no el estado de las edificaciones (eso lo muestran las fotos).</p>
      <div class="fuente">Google Photorealistic 3D Tiles · medición por rayos sobre la malla</div>
    </div></div>`,
    enter: (el, C) => { const go = () => { const ys = []; for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.283, r = 30 + (i % 4) * 40; const y = C.W.alturaEn(Math.cos(a) * r, Math.sin(a) * r); if (y != null) ys.push(y); } const t = el.querySelector('[data-desnivel]'); if (ys.length > 10 && t) t.textContent = `≈ ${f0(Math.max(...ys) - Math.min(...ys))} m`; else setTimeout(go, 1500); }; setTimeout(go, 1800); } });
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
  add(2, { t: 'Clima en cifras', fondo: 'mundo', cam: { az: 170, el: 48, d: 1100, giro: 1.2 }, capas: { marca: 1 }, html: () => `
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
    enter: (el) => gsap.from(el.querySelectorAll('.hm'), { opacity: 0, scale: 0.2, transformOrigin: 'center', duration: 0.5, stagger: { each: 0.0025, from: 'start' }, ease: 'power2.out' }) });
  add(2, { t: 'Lluvia y humedad', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:380px">
      <div class="k" data-a="up">02 · Clima — Agua</div>
      <h2 data-a="words">Dos temporadas de <em>lluvia</em></h2>
      <p data-a="up">Barras: lluvia mensual (mm). Línea: humedad relativa media (eje derecho). La humedad casi nunca baja del 75 %.</p>
      <p data-a="up">Para el diseño: acabados que respiren y se limpien fácil, ventilación cruzada y protección de la madera exterior.</p>
      <div class="fuente">Open-Meteo ERA5 2023–2025</div>
    </div><div class="graf" data-a="fade">${lluvia(D, R)}</div></div>`,
    enter: (el) => { gsap.from(el.querySelectorAll('.barra'), { scaleY: 0, transformOrigin: 'bottom', duration: 1, stagger: 0.06, ease: 'expo.out' }); const l = el.querySelector('.linea-hr'); if (l) { const L = l.getTotalLength(); gsap.fromTo(l, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.8, delay: 0.6 }); } } });
  add(2, { t: 'Sol', fondo: 'libre', cam: { az: 200, el: 26, d: 520 }, capas: { marca: 1, solar: 1 }, html: () => `
    <div class="esc izq"><div class="col vidrio" style="max-width:400px;padding:28px">
      <div class="k" data-a="up">02 · Clima — Trayectoria solar real</div>
      <h2 data-a="words" style="font-size:46px">El sol pasa casi <em>por encima</em></h2>
      <p data-a="up">A 4,9° de latitud el sol recorre el cielo muy alto todo el año: la <b>cubierta</b> recibe ${f1(R.fac.H)} kWh/m²·día, más que cualquier fachada. Mueve el día y la hora:</p>
      <div class="control" data-a="up"><div class="dias"><button data-d="172">21 jun</button><button data-d="80" class="on">Equinoccio</button><button data-d="355">21 dic</button></div>
        <label>Hora <output>10:00</output><input type="range" min="6" max="18" step="0.25" value="10"></label><div class="nota" data-sol></div></div>
      <div data-a="fade" style="margin-top:12px">${fachadas(R)}</div>
      <div class="fuente">Cálculo astronómico en el sitio · radiación ERA5 por orientación</div>
    </div></div>`,
    enter: (el, C) => { let doy = 80; const inp = el.querySelector('input'), out = el.querySelector('output'), nota = el.querySelector('[data-sol]');
      const up = () => { const h = +inp.value, s = C.W.solHora(doy, h); out.textContent = `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`; nota.textContent = s.alt > 0 ? `Altura solar ${f0(s.alt * 57.3)}° · azimut ${f0(s.az * 57.3)}°` : 'Sol bajo el horizonte'; };
      inp.oninput = up; el.querySelectorAll('.dias button').forEach((b) => b.onclick = () => { doy = +b.dataset.d; el.querySelectorAll('.dias button').forEach((x) => x.classList.toggle('on', x === b)); up(); }); up();
      gsap.from(el.querySelectorAll('.hb'), { attr: { width: 0 }, duration: 1.2, stagger: 0.1, ease: 'expo.out', delay: 0.4 });
      C.W.arcos.forEach((a, i) => { a.ln.geometry.setDrawRange(0, 0); gsap.to({ n: 0 }, { n: a.n, duration: 2.2, delay: 0.3 + i * 0.3, ease: 'power2.inOut', onUpdate() { a.ln.geometry.setDrawRange(0, Math.round(this.targets()[0].n)); } }); }); } });
  add(2, { t: 'Viento', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:400px">
      <div class="k" data-a="up">02 · Clima — Viento</div>
      <h2 data-a="words">Brisas suaves de <em>valle</em></h2>
      <p data-a="up">Rosa de vientos anual: frecuencia por dirección y velocidad. El <b>${f1(D.rose[12].calm)} %</b> del tiempo hay calma; el resto son brisas débiles (colores claros = menos de 5 km/h).</p>
      <p data-a="up">Para el diseño: la ventilación cruzada debe abrirse a las direcciones dominantes; no hay que protegerse de vientos fuertes.</p>
      <div class="leyenda" data-a="up"><span><i style="background:#d9b98f"></i>&lt; 5 km/h</span><span><i style="background:#c08a5b"></i>5–10</span><span><i style="background:#9a5a3a"></i>10–15</span><span><i style="background:#5a2f20"></i>&gt; 15</span></div>
      <div class="fuente">Open-Meteo ERA5, viento a 10 m, 2023–2025</div>
    </div><div class="graf" data-a="fade" style="width:40vw">${rosa(D)}</div></div>`,
    enter: (el) => gsap.from(el.querySelectorAll('.petalo'), { scale: 0, transformOrigin: '200px 200px', duration: 1, stagger: 0.012, ease: 'back.out(1.4)' }) });
  add(2, { t: 'Confort', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:380px">
      <div class="k" data-a="up">02 · Clima — Confort</div>
      <h2 data-a="words">Qué necesita el cuerpo, <em>hora a hora</em></h2>
      <p data-a="up">Clasificamos cada hora del año en la zona de la carta bioclimática que le corresponde. Solo el ${f0(D.zones.confort)} % es confortable sin ayuda; el ${f0(D.zones.internas)} % se resuelve con <b>inercia térmica y ganancias internas</b> y el ${f0(D.zones.deshum)} % pide <b>controlar la humedad</b>.</p>
      <p data-a="up">Ninguna hora exige calefacción ni aire acondicionado.</p>
      <div class="fuente">Carta bioclimática sobre datos horarios ERA5 (módulo de confort, Diplomado PUJ)</div>
    </div><div class="graf" data-a="fade">${zonas(D)}</div></div>`,
    enter: (el) => gsap.from(el.querySelectorAll('.zb i'), { width: 0, duration: 1.3, stagger: 0.12, ease: 'expo.out' }) });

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
  add(4, { t: 'Competencia', fondo: 'mundo', cam: { az: 200, el: 60, d: 30000 }, capas: { marca: 1, comp: 1 }, html: () => `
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
  add(4, { t: 'Calidad vs. visibilidad', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:380px">
      <div class="k" data-a="up">04 · Mercado — Posición</div>
      <h2 data-a="words">Muy bien calificada, <em>poco vista</em></h2>
      <p data-a="up">Namay está en la franja más alta de calificación, pero con menos reseñas que la mayoría. Precios por noche que Google mostraba ese día: <b>$${precios[0].precio} mil</b> a <b>$${precios.at(-1).precio} mil</b> (${precios.length} alojamientos con precio visible).</p>
      <p data-a="up">Una imagen propia y coherente ayuda a convertir esa calidad en reconocimiento.</p>
      <div class="fuente">Google Maps, 7-dic-2026 · precios orientativos de un día</div>
    </div><div class="graf" data-a="fade">${dispersion(MK)}</div></div>`,
    enter: (el) => gsap.from(el.querySelectorAll('.pt'), { scale: 0, transformOrigin: 'center', opacity: 0, duration: 0.6, stagger: 0.02, ease: 'back.out(2)' }) });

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

  // ───────── 06 CONCEPTO
  add(6, { t: 'Concepto', fondo: 'denso', html: () => `
    <div class="esc centro"><div class="col ancha">
      <div class="k" data-a="up">06 · Concepto</div>
      <h1 data-a="words" style="font-size:clamp(64px,10vw,150px)">Tierra <em>tejida</em></h1>
      <div class="linea" data-a="line" style="margin:26px auto;width:180px"></div>
      <p class="lead" data-a="up">Una casa de campo que se siente hecha a mano: la <b>tierra</b> en muros y pisos, la <b>fibra</b> en la luz y el mobiliario, y el <b>verde</b> que entra desde la ladera. Materiales honestos que envejecen bien y responden al clima.</p>
      <div class="fuente" style="text-align:center">Filosofía de diseño del brand book de Hacienda Namay</div>
    </div></div>` });
  add(6, { t: 'Tierra · Fibra · Verde', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:340px">
      <div class="k" data-a="up">06 · Concepto — Tres materiales base</div>
      <h2 data-a="words">Tres materias, <em>un lugar</em></h2>
      <p data-a="up">Toda decisión de la remodelación se apoya en una de estas tres materias.</p>
    </div><div class="tres" data-a="stagger">
      <div><div class="fondo" style="background-image:url(${rev('hab-muro-terracota')})"></div><h3>Tierra</h3><p>Baldosa de barro, terracota, pintura mineral y cuero.</p><div class="sw"><i style="background:#8b5a3c"></i><i style="background:#b07a58"></i><i style="background:#623022"></i></div></div>
      <div><div class="fondo" style="background-image:url(${rev('bano-lampara-rattan')})"></div><h3>Fibra</h3><p>Ratán, palma, yute y esterilla en lámparas y muebles.</p><div class="sw"><i style="background:#cda377"></i><i style="background:#8a5433"></i><i style="background:#dfab63"></i></div></div>
      <div><div class="fondo" style="background-image:url(${rev('hab-plantas-celosia')})"></div><h3>Verde</h3><p>Cerámica oliva, baldosa hidráulica salvia y plantas vivas.</p><div class="sw"><i style="background:#465221"></i><i style="background:#667063"></i><i style="background:#89885d"></i></div></div>
    </div></div>`,
    enter: (el) => gsap.to(el.querySelectorAll('.fondo'), { scale: 1, duration: 6, ease: 'power1.out' }) });
  add(6, { t: 'Antes / después', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:340px">
      <div class="k" data-a="up">06 · Concepto — De lo genérico a lo propio</div>
      <h2 data-a="words">La misma habitación, <em>otra historia</em></h2>
      <p data-a="up">Arrastra la línea: a la izquierda la habitación de hoy (foto), a la derecha la propuesta modelada en Revit.</p>
      <div class="fuente">Foto: Google Maps · Propuesta: modelo Revit, vista realista</div>
    </div><div class="comp" data-a="fade"><img src="./img/hoy/habitacion.jpg" alt="Habitación actual"><div class="desp"><img src="${rev('hab-completa-b')}" alt="Habitación propuesta"></div><div class="barra"></div><span class="et a">Hoy</span><span class="et b">Propuesta</span></div></div>`,
    enter: (el) => { const c = el.querySelector('.comp'); const set = (x) => c.style.setProperty('--x', x + '%'); let on = false;
      const mv = (e) => { const r = c.getBoundingClientRect(); set(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100))); };
      c.addEventListener('pointerdown', (e) => { on = true; mv(e); }); addEventListener('pointerup', () => (on = false)); c.addEventListener('pointermove', (e) => on && mv(e));
      gsap.fromTo({ x: 92 }, { x: 92 }, { x: 45, duration: 2.4, delay: 0.6, ease: 'expo.inOut', onUpdate() { set(this.targets()[0].x); } }); } });

  // ───────── 07 CRITERIOS DE DISEÑO
  const crit = (n, titulo, txt, img, por, contain) => `<div class="esc izq"><div class="col" style="max-width:380px">
      <div class="k" data-a="up">07 · Criterios de diseño</div><div class="num" data-a="up">0${n}</div>
      <h2 data-a="words" style="margin-top:6px">${titulo}</h2><p data-a="up">${txt}</p></div>
    <div class="criterio" data-a="fade"><div class="img"><img class="${contain ? 'contain' : ''}" src="${rev(img)}" alt=""></div><dl class="por">${por.map(([a, b]) => `<div class="vidrio"><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></div>`;
  add(7, { t: 'Criterio 1', fondo: 'denso', html: () => crit(1, 'La <em>tierra</em> envuelve', 'Pisos en baldosa de barro y muros en terracota mate. Son la identidad del lugar y, a la vez, masa térmica que guarda el calor de la tarde para la noche.', 'hab-muro-terracota', [['Dato', `${f0(D.zones.internas)} % de las horas se resuelven con inercia y ganancias internas`], ['Material', 'Azulejo cotto, pintura terracota, pared estructurada'], ['Usuario', 'Calidez y sensación de casa de campo']]) });
  add(7, { t: 'Criterio 2', fondo: 'denso', html: () => crit(2, 'Luz <em>tamizada</em>', 'Celosías de barro, persianas de bambú y lámparas de fibra filtran el sol alto y la luz de la tarde, y dibujan sombras cálidas en la noche.', 'hab-celosia-curvo', [['Dato', `La cubierta recibe ${f1(R.fac.H)} kWh/m²·día; occidente ${f1(R.fac.O)}`], ['Material', 'Celosía terracota, persiana de bambú, lámparas en palma y ratán'], ['Usuario', 'Ambiente íntimo y fresco']]) });
  add(7, { t: 'Criterio 3', fondo: 'denso', html: () => crit(3, 'Materiales que <em>respiran</em>', 'Acabados minerales y cerámicos que toleran la humedad, antideslizantes en zonas húmedas y madera protegida; ventilación cruzada en cada habitación.', 'bano-ducha-dorada', [['Dato', `HR media ${f0(R.hr)} %; ${f0(D.zones.deshum)} % de horas piden controlar humedad`], ['Material', 'Azulejo Terre Tandoori, baldosa Creta Flora antideslizante'], ['Usuario', 'Baños limpios y durables']]) });
  add(7, { t: 'Criterio 4', fondo: 'denso', html: () => crit(4, 'El <em>verde</em> entra', 'Plantas vivas, cerámica oliva y vistas enmarcadas hacia el bosque: el paisaje que ya enamora a los huéspedes se vuelve parte del interior.', 'hab-plantas-celosia', [['Dato', 'Bosque nativo alrededor del conjunto (fotos y fotogrametría)'], ['Material', 'Baldosa Kelp Forest oliva, materas en madera, plantas'], ['Usuario', 'Conexión con la naturaleza']]) });
  add(7, { t: 'Criterio 5', fondo: 'denso', html: () => crit(5, 'Silencio y <em>descanso</em>', 'Textiles naturales, esterillas y cabeceros tejidos ayudan a absorber el sonido; camas y camarotes a medida para dormir bien en familia.', 'render-camarote', [['Dato', '«Ruido» y «tranquilidad» son temas de las reseñas'], ['Material', 'Lino, tejidos en fibra, esterilla de bambú'], ['Usuario', 'Pareja que escapa y familia grande']]) });
  add(7, { t: 'Criterio 6', fondo: 'denso', html: () => crit(6, 'Remodelar, <em>no rehacer</em>', 'Se conserva la estructura curva, los decks, la piscina y los kioscos. La intervención se concentra en acabados interiores, mobiliario, iluminación y paisajismo.', 'render-vista-general', [['Dato', 'Infraestructura en buen estado y bien calificada'], ['Alcance', 'Interiores de habitaciones, baños, recepción y zonas sociales'], ['Usuario', 'Continuidad: lo que ya gusta, mejor']], true) });

  // ───────── 08 MOODBOARD
  MOODS.forEach((M, i) => add(8, { t: 'Moodboard · ' + M.titulo, fondo: 'denso', mood: true, html: () => `<div class="esc" style="padding:0"><div class="mood-host" style="position:absolute;inset:0"></div></div>`,
    enter: (el) => montarMood(el.querySelector('.mood-host'), M) }));

  // ───────── 09 PROPUESTA
  const galeriaRev = (imgs) => `<div class="galeria g4" data-a="fotos">${imgs.map(([f, t]) => `<figure data-lupa="${rev(f)}" data-t="${t}"><img src="${rev(f)}" alt="${t}" loading="lazy"><figcaption>${t}</figcaption></figure>`).join('')}</div>`;
  add(9, { t: 'La habitación', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:360px">
      <div class="k" data-a="up">09 · La propuesta — Habitación</div>
      <h2 data-a="words">Habitar la <em>tierra tejida</em></h2>
      <p data-a="up">Camarote en madera, muro de TV con nicho, escritorio con arco y celosía curva: la habitación tipo modelada pieza por pieza.</p>
      <div class="fuente">Modelo Revit · vistas realistas</div>
    </div>${galeriaRev([['render-camarote', 'Camarote'], ['render-muro-tv', 'Muro TV y nicho'], ['render-escritorio', 'Rincón de escritorio'], ['fugado-hab05-esquina', 'Corte fugado · habitación 05'], ['hab-lampara-noche', 'Lámpara de mesa de noche']])}</div>` });
  add(9, { t: 'El baño', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:360px">
      <div class="k" data-a="up">09 · La propuesta — Baño</div>
      <h2 data-a="words">Terracota, <em>oro</em> y fibra</h2>
      <p data-a="up">Muro de ducha en azulejo terracota, grifería dorada, lavamanos tipo vessel y lámpara lineal en mimbre.</p>
      <div class="fuente">Modelo Revit · vistas realistas</div>
    </div>${galeriaRev([['fugado-bano-aparatos', 'Corte fugado · aparatos'], ['bano-ducha-dorada', 'Ducha dorada'], ['bano-lavamanos-espejo', 'Lavamanos y espejo'], ['bano-lampara-rattan', 'Lámpara de mimbre'], ['fugado-bano-ducha', 'Hacia la ducha']])}</div>` });
  add(9, { t: 'Axonometría', fondo: 'denso', html: () => `
    <div class="esc izq"><div class="col" style="max-width:340px">
      <div class="k" data-a="up">09 · La propuesta — Por capas</div>
      <h2 data-a="words">La habitación, <em>desarmada</em></h2>
      <p data-a="up">Piso, muros y cubierta se separan para leer cómo se combinan los materiales.</p>
      <div class="fuente">Axonometría explotada del brand book</div>
    </div><div class="explo" data-a="fade"><img data-c="base" src="./img/x-base.webp" alt=""><img data-c="wallL" src="./img/x-wallL.webp" alt=""><img data-c="wallR" src="./img/x-wallR.webp" alt=""><img data-c="roof" src="./img/x-roof.webp" alt=""></div></div>`,
    enter: (el) => { const q = (c) => el.querySelector(`[data-c=${c}]`); const tl = gsap.timeline({ delay: 0.5, repeat: -1, yoyo: true, repeatDelay: 1.6 });
      tl.to(q('roof'), { y: -110, duration: 1.6, ease: 'expo.inOut' }, 0).to(q('wallL'), { x: -70, y: -20, duration: 1.6, ease: 'expo.inOut' }, 0.1).to(q('wallR'), { x: 70, y: -20, duration: 1.6, ease: 'expo.inOut' }, 0.1).to(q('base'), { y: 50, duration: 1.6, ease: 'expo.inOut' }, 0.15); } });

  // ───────── CIERRE
  add(10, { t: 'Cierre', fondo: 'mundo', cam: { az: 260, el: 24, d: 1500, giro: 2.5 }, capas: { marca: 1 }, html: () => `
    <div class="esc centro"><div class="col ancha">
      <img src="./img/logo.jpg" alt="Hacienda Namay" data-a="up" style="width:120px;height:120px;border-radius:50%;margin:0 auto 24px;box-shadow:0 0 0 1px rgba(217,185,143,.4)">
      <h1 data-a="words" style="font-size:clamp(56px,8vw,120px)">Gracias</h1>
      <p class="lead" data-a="up">Hacienda Namay · Finca de descanso · Albán, Cundinamarca</p>
    </div></div>` });
  return B;
}
