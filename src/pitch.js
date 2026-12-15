// Pitch de 10 láminas (PDF) — guía narrativa: el abstract de la lámina 1.
import './pitch.css';
import { icono } from './iconos.js';
import { MATERIALES } from './materiales.js';
import { resumen } from './graficos.js';

const f0 = (n) => Math.round(n).toLocaleString('es-CO'), f1 = (n) => n.toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const MK = '<svg class="mk" viewBox="0 0 40 40"><path d="M20 4v32M6 12l28 16M34 12L6 28M4 20h32"/></svg>';
const R = (n) => `./img/r/${n}.jpg`;
const ETAPAS = ['01 · Diagnóstico → oportunidad · Alejandra', '02 · Oportunidad → transformación · Diego', '03 · Transformación → valor · Diana'];
const ETAPA_DE = [0, 0, 0, 0, 1, 1, 1, 1, 2, 2];
const marco = (k, tono) => `<div class="barra">${MK}<span class="marca">NAMAY</span><span class="sep"></span><span class="mini" style="opacity:.7">Tierra tejida</span><span class="etapa">Etapa ${ETAPAS[ETAPA_DE[k]]}</span><span class="sep"></span><span class="n">${String(k + 1).padStart(2, '0')} / 10</span></div>
  <div class="pie">${[0, 1, 2].map((e) => `<i class="${e === ETAPA_DE[k] ? 'on' : ''}"></i>`).join('')}</div>`;

(async () => {
  const D = await (await fetch('./data/namay-clima.json')).json();
  const C = resumen(D);
  const ABSTRACT = ['Hacienda Namay ya tiene paisaje, infraestructura y una valoración de 4,9/5, pero sus interiores no cuentan esa riqueza ni distinguen a sus dos huéspedes: familias y parejas.',
    'Tierra tejida transforma el interior con tierra, fibra y verde en dos tipologías —una familiar de alta densidad y otra para parejas centrada en la intimidad— conservando la estructura existente.',
    'La diferenciación llega hasta la reserva: el diseño interior se convierte en un activo arquitectónico y comercial.'];

  const S = [];
  // 01 — portada + abstract
  S.push(['foto', `<img class="cover" src="${R('fam-celosia')}" alt=""><div class="velo-izq" style="position:absolute;inset:0"></div>
    <div style="position:absolute;left:72px;bottom:150px;color:var(--blanco);z-index:2">
      <div class="kick" style="margin-bottom:26px">Hacienda Namay · Albán, Cundinamarca</div>
      <div style="font:300 150px/.9 var(--w);letter-spacing:.08em">NAMAY</div>
      <div style="font:300 44px var(--w);letter-spacing:.2em;opacity:.8;margin-top:14px">TIERRA TEJIDA</div>
      <div class="mini" style="margin-top:40px;opacity:.85">Alejandra · Diego · Diana</div></div>
    <div class="panel" style="position:absolute;right:72px;top:150px;width:640px;padding:52px 56px 90px;z-index:2">
      <div class="kick" style="margin-bottom:26px">Abstract</div>
      ${ABSTRACT.map((t, i) => `<p style="font:300 23px/1.5 var(--f);margin-top:${i ? 18 : 0}px"><span style="font:400 13px var(--f);letter-spacing:.14em;color:var(--oxido);margin-right:12px">0${i + 1}</span>${t}</p>`).join('')}</div>`]);

  // 02 — lugar: planta de implantación + cifras
  S.push(['claro', `<div style="position:absolute;left:72px;top:170px;width:620px">
      <div class="kick">El punto de partida</div><h2 style="margin-top:24px">Un anillo abierto a las <em>montañas</em></h2>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:40px 46px;margin-top:64px;color:var(--salvia)">
        <div class="cifra"><div class="v">1 h<small>30</small></div><div class="l">desde Bogotá</div></div>
        <div class="cifra"><div class="v">4,9<small>/5</small></div><div class="l">valoración de visitantes</div></div>
        <div class="cifra"><div class="v">${f0(D.elevation)}<small>m</small></div><div class="l">sobre el nivel del mar</div></div>
        <div class="cifra"><div class="v">2<small>niveles</small></div><div class="l">estructura curva existente</div></div>
      </div></div>
    <div style="position:absolute;right:72px;top:150px;width:1060px;height:742px">
      <img src="./img/plano-2.jpg" alt="" style="width:100%;height:100%;object-fit:cover;border-top-left-radius:var(--curva)">
      <div class="rot" style="left:24%;top:30%"><b>1</b><span>Habitaciones</span></div>
      <div class="rot" style="left:41%;top:43%"><b>2</b><span>Plaza central</span></div>
      <div class="rot" style="left:57%;top:62%"><b>3</b><span>Restaurante y social</span></div>
      <div class="rot" style="left:70%;top:82%"><b>4</b><span>Piscina</span></div>
      <div class="fuente" style="position:absolute;left:0;bottom:-30px;color:var(--salvia)">Planta 1 · proyecto Revit</div></div>`]);

  // 03 — diagnóstico: el valor está afuera; adentro aún no + clima
  S.push(['oscura', `<div style="position:absolute;left:72px;top:160px"><div class="kick">Diagnóstico</div><h2 style="margin-top:22px">Afuera, <em>todo</em>. Adentro, aún no.</h2></div>
    <div style="position:absolute;left:72px;top:390px;display:grid;grid-template-columns:repeat(3,330px);gap:18px">
      ${[['piscina', 'Piscina'], ['terraza', 'Terrazas'], ['mirador', 'Visuales']].map(([f, c]) => `<figure style="position:relative;height:300px"><img class="cover" src="./img/hoy/${f}.jpg" alt=""><figcaption class="rot" style="left:0;bottom:0"><span>${c}</span></figcaption></figure>`).join('')}
      <div class="mini" style="grid-column:1/-1;opacity:.6">Exteriores hoy · fotos Google Maps</div></div>
    <figure style="position:absolute;right:72px;top:160px;width:620px;height:430px"><img class="cover" src="./img/hoy/habitacion.jpg" alt="" style="border-top-right-radius:var(--curva)"><figcaption class="rot" style="left:0;bottom:0"><span>Interior hoy · sin identidad</span></figcaption></figure>
    <div style="position:absolute;left:72px;right:72px;bottom:120px;display:grid;grid-template-columns:repeat(3,1fr);gap:60px;color:var(--blanco)">
      ${[['humedad', f0(C.hr), '%', 'humedad relativa media'], ['dianoche', f1(C.ampMed), '°C', 'variación entre el día y la noche'], ['sol', f1(C.fac.H), 'kWh', 'radiación diaria por m² en cubierta']].map(([ic, v, u, l]) => `<div style="display:flex;gap:26px;align-items:flex-end">${icono(ic)}<div class="cifra"><div class="v" style="font-size:96px">${v}<small>${u}</small></div><div class="l">${l}</div></div></div>`).join('')}</div>
    <div class="fuente" style="position:absolute;right:72px;bottom:86px;color:var(--blanco)">Open-Meteo ERA5 2023–2025</div>`]);

  // 04 — usuarios → dos tipologías
  const perfil = (img, n, t, nec, lado) => `<div style="position:relative;height:100%;overflow:hidden${lado ? ';border-left:1px solid var(--linea)' : ''}"><img class="cover" src="${R(img)}" alt="">
    <div style="position:absolute;inset:0;background:linear-gradient(0deg,rgba(20,18,15,.9),rgba(20,18,15,.45) 45%,rgba(20,18,15,.1) 75%)"></div>
    <div style="position:absolute;left:64px;right:64px;bottom:120px;color:var(--blanco)"><div class="kick">Perfil ${n}</div><div style="font:300 120px/.9 var(--f);letter-spacing:-.05em;margin:18px 0 34px">${t}</div>
    <div style="display:flex;gap:16px;border-top:1px solid var(--linea);padding-top:24px">${nec.map(([ic, x]) => `<div style="display:flex;align-items:center;gap:12px;font:400 15px var(--f);letter-spacing:.14em;text-transform:uppercase;background:rgba(20,18,15,.55);padding:8px 18px 8px 8px">${icono(ic, 'chico')}${x}</div>`).join('')}</div></div></div>`;
  S.push(['foto', `<div style="position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr">${perfil('fam-camarote', '01', 'Familias', [['capacidad', 'Capacidad'], ['flexible', 'Flexibilidad'], ['convivencia', 'Convivencia']])}${perfil('par-jardin', '02', 'Parejas', [['privacidad', 'Privacidad'], ['intimidad', 'Intimidad'], ['descanso', 'Descanso']], 1)}</div>
    <div class="oxido" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-62%);width:300px;height:300px;display:flex;flex-direction:column;justify-content:space-between;padding:36px;z-index:3"><div class="mini" style="opacity:.8">mismo destino</div><div><div style="font:200 120px/.8 var(--f);letter-spacing:-.06em">2</div><div style="font:400 16px var(--f);letter-spacing:.16em;text-transform:uppercase;margin-top:12px">tipologías de habitación</div></div></div>`]);

  // 05 — concepto: tierra · fibra · verde
  const materia = (img, ic, t, d, sw) => `<div style="position:relative;display:grid;grid-template-rows:420px auto"><div style="position:relative;overflow:hidden"><img class="cover" src="${R(img)}" alt=""></div>
    <div style="padding:30px 0 0"><div style="display:flex;align-items:center;gap:20px">${icono(ic)}<div style="font:200 64px/1 var(--f);letter-spacing:-.05em">${t}</div></div><p class="lead" style="margin:18px 0 20px;font-size:21px">${d}</p><div class="sw">${sw.map((c) => `<i style="background:${c}"></i>`).join('')}</div></div></div>`;
  S.push(['claro', `<div style="position:absolute;left:72px;top:150px;right:72px;display:flex;justify-content:space-between;align-items:flex-end"><div><div class="kick">El concepto</div><h1 style="margin-top:18px;color:var(--salvia)">Tierra <em>tejida</em></h1></div>
      <p class="lead" style="max-width:600px;color:var(--salvia)">Un sistema de diseño que reinterpreta la materia del territorio y mantiene la unidad del conjunto.</p></div>
    <div style="position:absolute;left:72px;right:72px;top:360px;display:grid;grid-template-columns:repeat(3,1fr);gap:40px;color:var(--salvia)">
      ${materia('fam-tv', 'tierra', 'tierra', 'Peso, textura y continuidad: barro cocido y terracota.', ['#8b5a3c', '#b07a58', '#623022'])}
      ${materia('fam-ventana', 'fibra', 'fibra', 'Ligereza y filtración: ratán, bambú y esterillas.', ['#cda377', '#8a5433', '#dfab63'])}
      ${materia('par-jardin', 'verde', 'verde', 'Relación con el paisaje: plantas, jardín interior y vistas.', ['#465221', '#667063', '#89885d'])}</div>`]);

  // 06 — habitación familiar: axonometría explotada + render
  S.push(['hueso', `<div style="position:absolute;left:72px;top:160px;width:560px"><div class="kick">Tipología 01 · Habitación familiar</div><h2 style="margin-top:22px">Densidad sin perder <em>convivencia</em></h2>
      <div class="lineas" style="margin-top:46px">${[['camarote', 'Camarotes en roble y ratán'], ['almacen', 'Almacenamiento integrado'], ['plegable', 'Superficies plegables'], ['celosia', 'Celosías: privacidad graduada']].map(([ic, t], i) => `<div>${icono(ic, 'chico')}<span class="k">0${i + 1}</span>${t}</div>`).join('')}</div></div>
    <div style="position:absolute;left:690px;top:140px;width:560px;height:800px;display:grid;place-items:center"><img src="./img/explotada.jpg" alt="" style="max-width:100%;max-height:100%;mix-blend-mode:multiply"><div class="fuente" style="position:absolute;bottom:0;left:0">Axonometría explotada · modelo Revit</div></div>
    <figure style="position:absolute;right:72px;top:150px;width:560px;height:790px;overflow:hidden;border-top-right-radius:var(--curva)"><img class="cover" src="${R('fam-camarote')}" alt=""><figcaption class="rot" style="left:0;bottom:0"><span>Render · camarotes y closet</span></figcaption></figure>`]);

  // 07 — habitación para parejas: día / noche
  S.push(['foto', `<div style="position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr">
      <div style="position:relative"><img class="cover" src="${R('par-dia')}" alt=""></div><div style="position:relative;border-left:1px solid var(--linea)"><img class="cover" src="${R('par-noche')}" alt=""></div></div>
    <div style="position:absolute;inset:0;background:linear-gradient(0deg,rgba(20,18,15,.82),rgba(20,18,15,0) 55%),linear-gradient(180deg,rgba(20,18,15,.5),transparent 20%)"></div>
    <div class="rot" style="left:72px;top:140px"><span>Día · luz natural filtrada por celosía y bambú</span></div>
    <div class="rot" style="left:calc(50% + 40px);top:140px"><span>Noche · luz localizada para el descanso</span></div>
    <div style="position:absolute;left:72px;bottom:120px;color:var(--blanco);width:760px"><div class="kick">Tipología 02 · Habitación para parejas</div><h2 style="margin-top:20px">Más espacio para la <em>intimidad</em></h2></div>
    <div style="position:absolute;left:calc(50% + 40px);right:72px;bottom:120px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px;color:var(--blanco)">
      ${[['pareja', 'Dos huéspedes'], ['vista', 'Relación con el entorno'], ['luz', 'Día y noche distintos']].map(([ic, t]) => `<div style="border-top:1px solid var(--linea);padding-top:20px">${icono(ic, 'chico')}<div style="font:300 24px/1.2 var(--f);margin-top:14px">${t}</div></div>`).join('')}</div>`]);

  // 08 — baño: condición técnica
  S.push(['oscura', `<div style="position:absolute;left:0;top:0;bottom:0;width:58%;display:grid;grid-template-columns:1fr 1fr;gap:2px">
      <div style="position:relative"><img class="cover" src="${R('banoB-ducha')}" alt=""></div>
      <div style="display:grid;grid-template-rows:1fr 1fr;gap:2px"><div style="position:relative"><img class="cover" src="${R('banoB-lavamanos')}" alt=""></div><div style="position:relative"><img class="cover" src="${R('banoA-ducha')}" alt="" style="object-position:50% 40%"></div></div></div>
    <div style="position:absolute;left:calc(58% + 80px);right:72px;top:170px;color:var(--blanco)"><div class="kick">El baño</div><h2 style="margin-top:22px">Una condición <em>técnica</em></h2>
      <p class="lead" style="margin-top:26px;opacity:.85">El agua traslada la terracota a la cerámica, sin romper la continuidad con la habitación.</p>
      <div class="lineas" style="margin-top:44px">${[['ceramica', 'Revestimiento cerámico'], ['agua', 'Piso antideslizante'], ['nicho', 'Nichos integrados'], ['marmol', 'Mármol · grifería dorada · fibras']].map(([ic, t]) => `<div>${icono(ic, 'chico')}${t}</div>`).join('')}</div></div>`]);

  // 09 — especificación: moodboards recortados + clima en cifras grandes
  const nomEsp = { habitacion: 'Habitación', bano: 'Baño', recepcion: 'Recepción' };
  const MOODS9 = [['hab', 'habitacion'], ['ban', 'bano'], ['rec', 'recepcion']];
  S.push(['hueso', `<div style="position:absolute;left:72px;top:150px;right:72px;display:flex;justify-content:space-between;align-items:flex-end">
      <div><div class="kick">Especificación</div><h2 style="margin-top:20px">${MATERIALES.length} referencias <em>con proveedor</em></h2></div>
      <p class="lead" style="max-width:560px;font-size:22px">Acabados, mobiliario y luminarias elegidos por el clima del lugar y por su mantenimiento.</p></div>
    <div style="position:absolute;left:72px;right:72px;top:330px;height:430px;display:grid;grid-template-columns:repeat(3,1fr)">
      ${MOODS9.map(([f, e], i) => `<div style="position:relative;${i ? 'border-left:1px solid var(--lineaO);' : ''}display:grid;grid-template-rows:1fr auto;padding:0 26px">
        <img src="./img/mood/${f}.webp" alt="" style="width:100%;height:100%;object-fit:contain">
        <div style="display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid var(--salvia);padding-top:12px;margin-top:8px"><span style="font:300 26px var(--f)">${nomEsp[e]}</span><span class="mini" style="opacity:.8">${MATERIALES.filter((m) => m.espacio === e).length} referencias</span></div></div>`).join('')}</div>
    <div style="position:absolute;left:72px;right:72px;top:810px;display:grid;grid-template-columns:repeat(3,1fr)">
      ${[['inercia', f1(C.ampMed), '°C', 'Acabados minerales', 'inercia térmica'], ['ceramica', f0(C.hr), '%', 'Revestimientos cerámicos', 'humedad'], ['acustica', f1(C.fac.H), 'kWh', 'Fibras y textiles', 'luz y acústica']].map(([ic, v, u, m, a], i) => `<div style="display:flex;gap:26px;align-items:center;padding:0 26px;${i ? 'border-left:1px solid var(--lineaO)' : ''}">${icono(ic)}
        <div><div style="font:200 74px/.9 var(--f);letter-spacing:-.05em">${v}<small style="font-size:.32em;letter-spacing:0;margin-left:4px">${u}</small></div><div style="font:300 19px var(--f);margin-top:8px">${m} <span style="color:var(--oxido)">→ ${a}</span></div></div></div>`).join('')}</div>`]);

  // 10 — servicio, reserva y alcance
  const PASOS = [['busqueda', 'Búsqueda'], ['seleccion', 'Selección'], ['reserva', 'Reserva'], ['llegada', 'Llegada'], ['estadia', 'Estadía']];
  S.push(['oscura', `<div style="position:absolute;right:0;top:0;bottom:180px;width:42%"><img class="cover" src="${R('par-dia')}" alt=""></div>
    <div class="panel" style="position:absolute;right:96px;top:250px;width:470px;padding:34px 38px 56px;z-index:2">
      <div style="display:flex;align-items:center"><span style="font:400 17px var(--w);letter-spacing:.3em">namay<span style="color:var(--oxido)">.</span></span><span class="mini" style="margin-left:auto">Reservar</span></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;margin-top:26px;border:1px solid var(--lineaO)">
        <div style="padding:14px 16px;font:400 15px var(--f);letter-spacing:.08em">En familia</div><div class="oxido" style="padding:14px 16px;font:400 15px var(--f);letter-spacing:.08em">En pareja</div></div>
      <div style="font:300 36px/1.05 var(--f);letter-spacing:-.03em;margin-top:28px">Habitación para parejas</div>
      <div class="mini" style="margin-top:12px;color:var(--oxido);opacity:1">Privacidad · intimidad · descanso</div>
      <div class="oxido" style="display:inline-block;margin-top:28px;padding:14px 26px;font:400 13px var(--f);letter-spacing:.16em;text-transform:uppercase;border-bottom-right-radius:20px">Reservar esta habitación</div></div>
    <div style="position:absolute;left:72px;top:160px;width:960px;color:var(--blanco)"><div class="kick">Diseño del servicio</div>
      <h2 style="margin-top:22px">La arquitectura entra <em>antes de llegar</em></h2></div>
    <div style="position:absolute;left:72px;top:500px;width:980px;color:var(--blanco)">
      <div style="position:absolute;left:0;width:59%;top:-46px;height:22px;border:1px solid var(--arcilla);border-bottom:0"></div>
      <div class="mini" style="position:absolute;left:0;top:-82px;color:var(--arcilla);opacity:1">La tipología se elige al reservar</div>
      <div style="position:absolute;left:44px;right:150px;top:44px;height:1px;background:var(--linea)"></div>
      <div style="position:relative;display:grid;grid-template-columns:repeat(5,1fr)">
        ${PASOS.map(([ic, t], i) => `<div>${icono(ic).replace('class="ico ', `class="ico grande9 ${i < 3 ? 'arq' : 'neg'} `)}<div style="font:300 28px var(--f);margin-top:22px">${t}</div><div class="mini" style="margin-top:6px">0${i + 1}</div></div>`).join('')}</div></div>
    <div class="oxido" style="position:absolute;left:0;right:0;bottom:0;height:180px;display:grid;grid-template-columns:180px repeat(5,1fr);align-items:center;padding:0 72px 30px">
      <div class="mini" style="opacity:.85">Alcance</div>
      ${[['tipologias', 'Dos tipologías'], ['materialidad', 'Sistema de materialidad'], ['mobiliario', 'Mobiliario a medida'], ['clima', 'Acondicionamiento interior'], ['digital', 'Propuesta digital']].map(([ic, t]) => `<div style="display:flex;align-items:center;gap:16px;border-left:1px solid rgba(230,223,210,.35);padding-left:22px">${icono(ic, 'chico')}<span style="font:300 20px/1.2 var(--f)">${t}</span></div>`).join('')}</div>`]);

  document.getElementById('deck').innerHTML = S.map(([cls, html], k) => `<section class="s ${cls}">${html}${marco(k)}</section>`).join('');
  // espera a que carguen imágenes y fuentes (para el PDF)
  await Promise.all([...document.images].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; }))));
  await document.fonts.ready; document.body.dataset.listo = '1';
})();
