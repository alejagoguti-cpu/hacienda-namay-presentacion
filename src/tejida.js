// HACIENDA NAMAY — TIERRA TEJIDA. Cada frase del guion es un clic; `dir` = acción en escena (se ve en la vista de presentador).
// w = estado del mundo 3D (hereda de la frase anterior). Cifras: solo las del guion o de los datos reales (ERA5, matriz de materiales).

export const PARTES = [
  { quien: 'Alejandra', tema: 'Del diagnóstico a la oportunidad', ini: 0, fin: 150 },
  { quien: 'Diego', tema: 'De la oportunidad a la transformación arquitectónica', ini: 150, fin: 360 },
  { quien: 'Diana', tema: 'De la transformación arquitectónica a la generación de valor', ini: 360, fin: 600 },
];

// hotel Revit en el mundo: habitación 05 (familiar) y su baño
const OFS = { hab: [-10.96, 2.94, 14.03], ban: [-14.5, 2.75, 12.83] };
const en = (m, c) => { const [ox, oy, oz] = OFS[m]; return { az: c.az, el: Math.max(c.el, 34), d: c.d * 1.35, tx: (c.tx || 0) + ox, ty: (c.ty || 0) + oy, tz: (c.tz || 0) + oz, giro: c.giro ?? 1.2 }; };
const pts = (m, l) => l.map((q) => ({ ...q, p: q.p.map((v, k) => v + OFS[m][k]) }));
const PISO = OFS.hab[1] + 2.3, PISO_B = OFS.ban[1] + 2.25;
const CAM = {
  territorio: { az: 230, el: 62, d: 70000, dur: 0.01 }, valle: { az: 205, el: 48, d: 9000, giro: 0.6, dur: 5 },
  llegada: { az: 340, el: 24, d: 260, tx: -60, tz: 14, giro: 1.4, dur: 6 }, alto: { az: 20, el: 30, d: 210, tx: -40, giro: 1.2 },
  piscina: { az: 300, el: 26, d: 95, tx: 31, ty: 2, tz: 21, giro: 1.6 }, conjunto: { az: 200, el: 52, d: 150, tx: -6, tz: 6, giro: 1.6 },
  orbita: { az: 120, el: 40, d: 190, tx: -6, tz: 6, giro: 3 },
  habAerea: en('hab', { tx: 0, ty: 0.4, tz: 0, az: 35, el: 58, d: 11.5, giro: 2 }), cabecero: en('hab', { tx: -0.9, ty: 0.9, tz: 1.6, az: 205, el: 46, d: 8.4 }),
  tv: en('hab', { tx: 1.2, ty: 1.2, tz: -0.9, az: 15, el: 30, d: 6.2 }), plantas: en('hab', { tx: 1.8, ty: 0.7, tz: -1.2, az: 25, el: 30, d: 4.2 }),
  cama: en('hab', { tx: -1.4, ty: 1.1, tz: 1.5, az: 140, el: 36, d: 6.2 }), bano: en('ban', { tx: 0.15, ty: 0.8, tz: 0.1, az: 205, el: 62, d: 5.6, giro: 3 }),
};
const TIERRA = /terracota|r[uú]stico|estuco|guardaescoba|cotto/i, FIBRA = /rat[aá]n|rattan|jacinto|palma|bamb|persiana|cannage|cuerda|rejilla lino/i, VERDE = /plantas|eucalipto|oliva|verde|ceren - cer[aá]mica/i;
const PT_HAB = pts('hab', [{ t: 'Camarote', sub: 'roble y ratán', p: [-1.9, 2.15, 1.3] }, { t: 'Almacenamiento', sub: 'integrado', p: [0.95, 1.95, -1.0] }, { t: 'Escritorio', sub: 'superficie de trabajo', p: [2.9, 1.9, -1.0] }]);
const PT_CEL = pts('hab', [{ t: 'Celosía de barro', sub: 'privacidad graduada', p: [1.6, 2.4, -1.15] }, { t: 'División tejida', sub: 'ratán', p: [2.3, 2.2, 0.4] }]);
const PT_BAN = pts('ban', [{ t: 'Revestimiento cerámico', sub: 'terracota', p: [-0.5, 2.1, 0.9] }, { t: 'Piso antideslizante', sub: 'baldosa', p: [0.6, 0.3, 0.9] }, { t: 'Nicho integrado', sub: 'almacenamiento', p: [-0.9, 1.3, 1.45] }]);
const PT_BAN2 = pts('ban', [{ t: 'Mármol', sub: 'mesón', p: [0.25, 1.05, -0.65] }, { t: 'Grifería dorada', sub: 'ducha', p: [-0.2, 2.15, 0] }, { t: 'Fibra natural', sub: 'lámpara de mimbre', p: [0.6, 2.3, -0.35] }]);

const R_ = (n) => `./img/r/${n}.jpg`;
const L = (o) => ({ left: '6vw', top: '28vh', width: '48vw', ...o });

export function guion({ D, R }) {
  const f0 = (n) => Math.round(n).toLocaleString('es-CO'), f1 = (n) => n.toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const B = []; let cap = 0; const add = (b) => B.push({ cap, ...b });

  /* ═════════════════════════════ 01 · ALEJANDRA — 00:00–02:30 */
  cap = 0;
  add({ dir: 'Iniciar con el modelo territorial y la aproximación cinematográfica a la hacienda.', w: { cam: CAM.territorio, velo: 0.25 },
    t: 'A una hora y media de Bogotá, en medio del paisaje montañoso de Albán, encontramos Hacienda Namay.',
    a: (X) => { X.W.ir(CAM.valle, X.R.rapido ? 0.01 : 5); X.luego(4.2, () => X.W.ir(CAM.llegada, 6));
      X.mega('ap', '1 h <em>30</em>', 'desde Bogotá · <b>Albán, Cundinamarca</b>', 'med');
      X.luego(3.4, () => { X.corte(); X.quitar('ap'); X.titulo('nm', 'Hacienda *Namay*', { kick: `Albán · ${f0(D.elevation)} m s. n. m.`, pos: L({ top: '62vh' }) }); }); } });
  add({ w: { cam: CAM.llegada, velo: 0.2 },
    t: 'Una finca de descanso que cuenta con una infraestructura consolidada, una relación privilegiada con el paisaje y una valoración de 4,9 sobre 5 por parte de sus visitantes.',
    a: (X) => { X.lista('fort', { pos: { left: '6vw', top: '30vh' }, items: ['Infraestructura *consolidada*', 'Relación privilegiada con el *paisaje*'], n: ['01', '02'], ico: ['implantacion', 'vista'] });
      X.dato('49', { v: 4.9, dec: 1, suf: '/5', ico: 'estrella', p: 4.9 / 5, l: 'valoración de sus visitantes', pos: { right: '7vw', top: '30vh' }, delay: 0.5 }); } });
  add({ w: { cam: CAM.alto, velo: 0.35 },
    t: 'El potencial de la hacienda ya existe. Nuestro interés fue determinar cómo, desde la arquitectura interior, podíamos potenciarlo.',
    a: (X) => X.titulo('pot', 'El potencial *ya existe*', { kick: 'punto de partida', bajada: '¿Cómo potenciarlo desde la *arquitectura interior*?' }) });
  add({ dir: 'Transición hacia el estado actual.', w: { cam: CAM.piscina, velo: 0.3 },
    t: 'Encontramos que gran parte del valor de Namay se concentra en sus espacios exteriores: la piscina, las terrazas y las visuales hacia las montañas.',
    a: (X) => { X.titulo('ext', 'El valor está *afuera*', { kick: 'estado actual', pos: L({ top: '16vh', width: '40vw' }), cls: 'chico' });
      [['piscina', 'Piscina'], ['terraza', 'Terrazas'], ['mirador', 'Visuales a las montañas']].forEach(([f, c], k) => X.foto('fx' + k, { src: `./img/hoy/${f}.jpg`, cap: c, pos: { left: 6 + k * 30 + 'vw', top: '44vh', width: '27vw', height: '38vh' }, delay: 0.3 + k * 0.18 })); } });
  add({ w: { velo: 0.6 },
    t: 'Sin embargo, esta riqueza territorial todavía no se traduce plenamente en la identidad de sus interiores.',
    a: (X) => { X.foto('hab', { src: './img/hoy/habitacion.jpg', cap: 'Habitación hoy · Google Maps', pos: { right: '6vw', top: '18vh', width: '42vw', height: '64vh' } });
      X.titulo('int', 'Afuera, *todo*. Adentro, aún no.', { kick: 'los interiores', pos: L({ top: '34vh', width: '42vw' }) }); } });
  add({ w: { cam: CAM.valle, velo: 0.55 },
    t: 'A esto se suman unas condiciones climáticas particulares: humedad elevada, variaciones térmicas entre el día y la noche y una incidencia solar que condiciona la habitabilidad.',
    a: (X) => { X.dato('hr', { v: R.hr, suf: '%', ico: 'humedad', p: R.hr / 100, l: 'humedad relativa media', pos: { left: '6vw', top: '34vh' } });
      X.dato('amp', { v: R.ampMed, dec: 1, suf: '°C', ico: 'dianoche', p: R.ampMed / (D.tMax - D.tMin), l: 'variación media entre el día y la noche', pos: { left: '37vw', top: '34vh' }, delay: 0.35 });
      X.dato('sol', { v: R.fac.H, dec: 1, suf: 'kWh', ico: 'sol', p: R.fac.H / 7, l: 'radiación diaria por m² sobre la cubierta', pos: { left: '68vw', top: '34vh' }, delay: 0.7, f: 'Open-Meteo ERA5 2023–2025' }); } });
  add({ w: { velo: 0.7 }, t: 'Pero el factor que realmente determinó nuestra intervención fue el usuario.',
    a: (X) => { X.corte(); X.temblor(); X.mega('usr', 'el <em>usuario</em>', 'el factor que determinó la intervención', 'chica'); } });
  add({ dir: 'Activar los dos perfiles de huéspedes.', w: { velo: 0.9 },
    t: 'Identificamos dos perfiles potenciales: las familias y las parejas. Ambos llegan al mismo destino, pero tienen necesidades de alojamiento diferentes.',
    ret: true, a: (X) => X.perfiles() });
  add({ mantener: true, t: 'Una familia necesita capacidad, flexibilidad y espacios de convivencia. Una pareja prioriza la privacidad, la intimidad y el descanso.',
    a: (X) => { X.necesidades('fam', [['capacidad', 'Capacidad'], ['flexible', 'Flexibilidad'], ['convivencia', 'Convivencia']]); X.necesidades('par', [['privacidad', 'Privacidad'], ['intimidad', 'Intimidad'], ['descanso', 'Descanso']], 1.6); } });
  add({ w: { cam: CAM.conjunto, velo: 0.6 }, t: 'Esta diferencia nos llevó a replantear el programa interior y desarrollar dos tipologías de habitación.',
    a: (X) => { X.corte(); X.mega('2t', '<em>2</em>', 'tipologías de habitación'); } });
  add({ w: { velo: 0.4 },
    t: 'Nuestra propuesta de valor consiste en convertir esa diferenciación espacial en una ventaja competitiva para Hacienda Namay, conservando su infraestructura y concentrando la intervención en aquellos componentes que inciden directamente sobre la experiencia del huésped.',
    a: (X) => { X.titulo('pv', 'Diferenciación espacial → *ventaja competitiva*', { kick: 'propuesta de valor', cls: 'chico', pos: L({ top: '22vh', width: '52vw' }) });
      X.tarjeta('pv1', { ico: 'conservar', k: 'Se conserva', t: 'La infraestructura', pos: { left: '6vw', top: '58vh' }, delay: 0.6 });
      X.tarjeta('pv2', { ico: 'estadia', k: 'Se interviene', t: 'Lo que vive *el huésped*', pos: { left: '33vw', top: '58vh' }, delay: 0.9, cls: 'on' }); } });
  add({ w: { cam: CAM.orbita, velo: 0.35 },
    t: 'Para lograrlo, necesitábamos un concepto capaz de mantener la unidad arquitectónica del conjunto sin limitar las particularidades de cada espacio.',
    a: (X) => X.titulo('uni', 'La *unidad* del conjunto, la *particularidad* de cada espacio', { kick: 'un concepto', cls: 'chico' }) });
  add({ w: { velo: 0.75 }, t: 'Ese concepto es Tierra tejida.',
    a: (X) => { X.tejido(); X.luego(1.1, () => { X.corte(); X.temblor(); X.mega('tt', 'Tierra <em>tejida</em>', 'el concepto', 'med'); }); } });

  /* ═════════════════════════════ 02 · DIEGO — 02:30–06:00 */
  cap = 1;
  add({ dir: 'Retirar las cubiertas del modelo tridimensional y revelar los interiores.', w: { cam: CAM.conjunto, corte: null, foco: 120, velo: 0.15 },
    t: 'Tierra tejida surge de una lectura del territorio y de la posibilidad de reinterpretar sus cualidades materiales dentro de una arquitectura contemporánea.',
    a: (X) => X.titulo('lec', 'Leer el *territorio*, reinterpretar su *materia*', { kick: '02 · tierra tejida', cls: 'chico', pos: L({ top: '64vh', width: '46vw' }) }) });
  add({ w: { velo: 0.55 }, t: 'Trabajamos con tres componentes: tierra, fibra y verde.', a: (X) => X.materias() });
  add({ dir: 'Activar progresivamente las capas de materialidad.', w: { velo: 0, foco: 0 },
    t: 'La tierra aporta peso, textura y continuidad mediante el barro cocido y la terracota.',
    a: (X) => { X.pantalla('pm1', R_('fam-celosia')); X.tarjeta('m1', { ico: 'tierra', k: '01 · Tierra', t: 'Peso · textura · continuidad', d: 'barro cocido y terracota', sw: ['#8b5a3c', '#b07a58', '#623022'], pos: { left: '6vw', top: '20vh' }, cls: 'on' }); } });
  add({ mantener: true, t: 'La fibra introduce ligereza, transparencia y diferentes posibilidades de filtración a través del ratán, el bambú y las esterillas.',
    a: (X) => { X.pantalla('pm2', R_('fam-ventana')); X.marcar('m1', 'on', false); X.tarjeta('m2', { ico: 'fibra', k: '02 · Fibra', t: 'Ligereza · transparencia · filtración', d: 'ratán, bambú y esterillas', sw: ['#cda377', '#8a5433', '#dfab63'], pos: { left: '6vw', top: '52vh' }, cls: 'fibra on' }); } });
  add({ mantener: true, t: 'El verde establece una relación con el paisaje que rodea la hacienda.',
    a: (X) => { X.pantalla('pm3', R_('par-jardin')); X.marcar('m2', 'on', false); X.tarjeta('m3', { ico: 'verde', k: '03 · Verde', t: 'Relación con el paisaje', d: 'plantas vivas, jardín interior y vistas', sw: ['#465221', '#667063', '#89885d'], pos: { right: '6vw', top: '20vh' }, cls: 'verde on' }); } });
  add({ w: { cam: CAM.conjunto, resaltar: /terracota|r[uú]stico|estuco|cotto|rat[aá]n|rattan|bamb|plantas|oliva/i, foco: 120, velo: 0.45 },
    t: 'La combinación de estos componentes nos permitió construir un sistema de diseño aplicable a diferentes espacios y escalas de intervención.',
    a: (X) => { X.venn('venn', { right: '6vw', top: '20vh' }); X.titulo('sis', 'Un *sistema* de diseño', { kick: 'espacios y escalas', cls: 'chico', pos: L({ top: '62vh', width: '40vw' }) }); } });
  add({ w: { cam: CAM.orbita, corte: null, corteDur: 3.5, resaltar: null, foco: 0, velo: 0.3 },
    t: 'Desde la ética del diseño, decidimos conservar la estructura existente. La configuración curva del conjunto, su implantación y sus visuales ya constituyen activos arquitectónicos.',
    a: (X) => { X.titulo('eti', 'Conservar la *estructura*', { kick: 'ética del diseño', cls: 'chico', pos: L({ top: '22vh', width: '40vw' }) });
      X.lista('act', { pos: { left: '6vw', top: '48vh' }, items: ['Configuración *curva*', '*Implantación*', '*Visuales*'], n: ['A1', 'A2', 'A3'], ico: ['curva', 'implantacion', 'vista'], delay: 0.5 }); } });
  add({ w: { velo: 0.6 }, t: 'Nuestra intervención debía potenciar estas condiciones.', a: (X) => X.titulo('ptn', '*Potenciar*, no reemplazar', { centro: true, pos: { top: '42vh' } }) });
  add({ dir: 'Acercamiento tridimensional a la habitación familiar.', w: { cam: CAM.habAerea, corte: null, foco: 80, velo: 0 },
    t: 'En la habitación familiar, la variable determinante fue la densidad de ocupación.',
    a: (X) => { X.pantalla('hf', R_('fam-camarote'), 'Habitación familiar'); X.titulo('den', 'Densidad de *ocupación*', { kick: 'habitación familiar', cls: 'chico', pos: L({ top: '16vh', width: '34vw' }) }); } });
  add({ mantener: true, t: 'El reto consistía en incorporar una mayor cantidad de plazas de alojamiento sin sacrificar la superficie destinada a la circulación y la convivencia.',
    a: (X) => { X.tarjeta('r1', { ico: 'camarote', k: 'Más', t: 'Plazas de alojamiento', pos: { left: '6vw', top: '46vh' }, cls: 'on' }); X.tarjeta('r2', { ico: 'convivencia', k: 'Sin perder', t: 'Circulación y convivencia', pos: { left: '6vw', top: '67vh' }, delay: 0.4 }); } });
  add({ t: 'Por eso trabajamos el mobiliario desde la dimensión vertical, incorporando camarotes en roble y ratán, almacenamiento integrado y superficies de trabajo plegables.',
    a: (X) => { X.pantalla('hv', R_('fam-celosia')); X.titulo('ver', 'La dimensión *vertical*', { kick: 'mobiliario', cls: 'chico', pos: L({ top: '16vh', width: '34vw' }) });
      X.lista('mv', { pos: { left: '6vw', top: '44vh' }, items: ['Camarotes en *roble y ratán*', 'Almacenamiento *integrado*', 'Superficies *plegables*'], ico: ['camarote', 'almacen', 'plegable'], delay: 0.4 }); } });
  add({ mantener: true, t: 'Cada elemento responde a una necesidad funcional y, simultáneamente, forma parte de la composición arquitectónica.',
    a: (X) => { X.pantalla('hc', R_('fam-ventana')); X.tarjeta('fn', { ico: 'materialidad', k: 'Cada pieza', t: 'Necesidad funcional + composición arquitectónica', pos: { right: '6vw', bottom: '12vh' }, cls: 'panel' }); } });
  add({ t: 'Las celosías de barro y las divisiones tejidas nos permiten trabajar distintos grados de privacidad dentro de un espacio compartido.',
    a: (X) => { X.pantalla('hp', R_('fam-tv')); X.tarjeta('prv', { ico: 'celosia', k: 'Celosías y divisiones tejidas', t: 'Grados de privacidad en un espacio compartido', pos: { left: '6vw', bottom: '12vh' }, cls: 'panel' }); } });
  add({ dir: 'Transición hacia la habitación para parejas.', t: 'En la segunda tipología cambia la lógica de ocupación.',
    a: (X) => { X.pantalla('pn', R_('par-cabecero'), 'Habitación para parejas'); X.titulo('par', 'Habitación para *parejas*', { kick: 'segunda tipología', pos: L({ top: '60vh', width: '44vw' }) }); } });
  add({ t: 'Al trabajar con dos huéspedes, podemos destinar una mayor proporción del espacio a la intimidad, el descanso y la relación con el entorno.',
    a: (X) => { X.pantalla('pd', R_('par-jardin')); X.tarjeta('2h', { ico: 'pareja', k: 'Dos huéspedes', t: 'Más espacio para la intimidad, el descanso y el entorno', pos: { left: '6vw', top: '18vh' }, cls: 'panel' }); } });
  add({ w: { velo: 0.92 },
    t: 'La diferenciación entre ambas habitaciones se produce desde la organización espacial, la escala del mobiliario y las condiciones de habitabilidad, manteniendo una identidad material común.',
    a: (X) => { X.compara(); X.comun(); } });
  add({ dir: 'Ingresar al baño mediante el modelo tridimensional.', w: { cam: CAM.bano, corte: null, foco: 60, velo: 0, puntos: null },
    t: 'En el baño, el concepto adquiere una condición técnica diferente.',
    a: (X) => { X.pantalla('bn0', R_('banoB-ducha'), 'Baño · terracota y oro'); X.titulo('bn', 'El baño: una condición *técnica*', { kick: 'baño', cls: 'chico', pos: L({ top: '16vh', width: '34vw' }) });
      X.foto('vb', { video: './vid/bano-recorrido.mp4', poster: './vid/bano-recorrido.jpg', cap: 'Recorrido · baño en bloque de vidrio', pos: { right: '6vw', top: '13vh' }, cls: 'movil', delay: 0.4 }); } });
  add({ mantener: true,
    t: 'La exposición al agua nos llevó a trasladar la terracota hacia revestimientos cerámicos, incorporar superficies antideslizantes y resolver el almacenamiento mediante nichos integrados.',
    a: (X) => { X.pantalla('bn1', R_('banoB-nicho')); X.lista('bl', { pos: { left: '6vw', top: '44vh' }, items: ['Revestimientos *cerámicos*', 'Superficies *antideslizantes*', '*Nichos* integrados'], ico: ['ceramica', 'agua', 'nicho'] }); } });
  add({ w: { velo: 0 },
    t: 'El mármol, la grifería dorada y las fibras naturales complementan esta composición sin perder la continuidad con la habitación.',
    ret: true, a: (X) => X.triptico('bt', [[R_('banoB-lavamanos'), 'Mármol'], [R_('banoB-ducha'), 'Grifería dorada'], [R_('banoA-techo'), 'Fibras naturales']]) });
  add({ dir: 'Activar transición entre iluminación diurna y nocturna.', w: { cam: CAM.conjunto, corte: null, resaltar: null, puntos: null, foco: 0, velo: 0 },
    t: 'También trabajamos la transformación del espacio durante el día.',
    a: (X) => { X.dianoche('dia'); X.titulo('dnT', 'El espacio *cambia*', { kick: 'día', pos: L({ top: '62vh', width: '40vw' }) }); } });
  add({ mantener: true, w: { noche: 1 },
    t: 'La luz natural se regula mediante celosías y persianas de bambú. Durante la noche, la iluminación localizada modifica la percepción de las texturas y establece distintas condiciones para el descanso.',
    a: (X) => { X.quitar('dnT'); X.dianoche('noche'); } });
  add({ w: { noche: 0, cam: CAM.orbita, velo: 0.6 }, t: 'El resultado son dos tipologías que responden a diferentes formas de habitar Hacienda Namay.',
    ret: true, a: (X) => X.triptico('dos', [[R_('fam-camarote'), 'Familias · densidad'], [R_('par-dia'), 'Parejas · intimidad']]) });
  add({ w: { velo: 0.45 }, t: 'Sin embargo, esta diferenciación arquitectónica también abre una oportunidad desde la operación y la comercialización del alojamiento.',
    a: (X) => X.titulo('op', 'Una oportunidad en la *operación* y la *comercialización*', { kick: 'sin embargo', cls: 'chico' }) });

  /* ═════════════════════════════ 03 · DIANA — 06:00–10:00 */
  cap = 2;
  add({ dir: 'Activar el moodboard interactivo.', w: { velo: 0.94 },
    t: 'Para que Tierra tejida pueda consolidarse como una identidad de Hacienda Namay, era necesario trasladar el concepto a decisiones concretas de especificación.',
    a: (X) => { X.mood('hab'); X.titulo('esp', 'Del concepto a la *especificación*', { kick: 'moodboard', cls: 'chico', pos: { left: '5vw', top: '14vh', width: '30vw' } }); } });
  add({ w: { velo: 0 }, t: 'Desarrollamos una matriz de materiales que relaciona acabados, mobiliario, luminarias, referencias comerciales y proveedores.',
    a: (X) => { X.pantalla('mz0', R_('par-escritorio')); X.tarjeta('mz', { ico: 'materialidad', k: 'Matriz de materiales', t: 'Acabados · mobiliario · luminarias · referencias · proveedores', pos: { left: '6vw', top: '18vh' }, cls: 'panel' }); } });
  add({ mantener: true, t: 'Esto permite proyectar la intervención hacia una futura etapa de ejecución y mantener criterios comunes en las habitaciones, los baños y la recepción.',
    a: (X) => X.lista('esp3', { pos: { right: '6vw', bottom: '12vh' }, items: ['Habitaciones', 'Baños', 'Recepción'], ico: ['estadia', 'agua', 'llegada'], delay: 0.2 }) });
  add({ w: { cam: CAM.valle, velo: 0.6 }, t: 'La selección también responde a las condiciones climáticas identificadas inicialmente.',
    a: (X) => X.titulo('cl', 'Materiales que responden al *clima*', { kick: `humedad ${f0(R.hr)} % · ${f1(R.ampMed)} °C día-noche`, cls: 'chico', pos: L({ top: '18vh', width: '60vw' }) }) });
  add({ mantener: true,
    t: 'Los acabados minerales se plantean como una estrategia de aprovechamiento de la inercia térmica; los revestimientos cerámicos responden a la exposición a la humedad, y las fibras y los textiles complementan las estrategias de control lumínico y acondicionamiento acústico.',
    a: (X) => X.estrategias() });
  add({ w: { cam: CAM.orbita, velo: 0.9 },
    t: 'Desde el ciclo de vida, priorizamos la conservación de la infraestructura, la durabilidad de los materiales y sus posibilidades de mantenimiento y reposición.',
    a: (X) => { X.ciclo({ right: '10vw', top: '24vh' }); X.titulo('cv', 'Ciclo de *vida*', { kick: 'criterio', cls: 'chico', pos: L({ top: '38vh', width: '36vw' }) }); } });
  add({ w: { velo: 0.5 }, t: 'De esta manera, la identidad de marca también se construye desde las decisiones arquitectónicas y las condiciones de operación de la hacienda.',
    a: (X) => X.titulo('mk', 'La *marca* se construye desde la arquitectura', { kick: 'identidad', cls: 'chico' }) });
  add({ dir: 'Transición del modelo arquitectónico al diagrama del servicio.', w: { velo: 0.85 },
    t: 'Ahora bien, durante el desarrollo del proyecto encontramos que existía otra oportunidad de intervención.',
    a: (X) => { X.corte(); X.mega('otra', 'otra <em>oportunidad</em>', 'de intervención', 'chica'); } });
  add({ t: 'Habíamos diseñado dos habitaciones para dos perfiles específicos de usuario, pero esa diferenciación debía estar presente desde el primer contacto del huésped con Hacienda Namay.',
    a: (X) => X.titulo('pc', 'Desde el *primer contacto*', { kick: 'dos habitaciones · dos perfiles', centro: true, pos: { top: '38vh' } }) });
  add({ w: { velo: 0.94 }, t: 'Por eso extendimos nuestra propuesta hacia el diseño del servicio.',
    a: (X) => { X.titulo('ds', 'Diseño del *servicio*', { kick: 'la propuesta se extiende', cls: 'chico', pos: { left: '5vw', top: '16vh', width: '60vw' } }); X.servicio(0); } });
  add({ mantener: true, t: 'Analizamos la experiencia desde la búsqueda del alojamiento, la selección de la habitación, la reserva, la llegada y la estadía.', a: (X) => X.servicio(5) });
  add({ mantener: true, t: 'Identificamos que la arquitectura podía intervenir incluso antes de que el huésped llegara físicamente a la hacienda.', a: (X) => X.servicio(5, true) });
  add({ dir: 'Abrir la plataforma de reservas.', t: 'Supongamos que queremos pasar un fin de semana en Hacienda Namay.', a: (X) => X.reservas('buscar') });
  add({ dir: 'Seleccionar habitación familiar y explorar su diseño.', mantener: true,
    t: 'Si viajamos en familia, podemos seleccionar una habitación a partir de su capacidad, la distribución de las camas y las posibilidades de convivencia.', a: (X) => X.reservas('familia') });
  add({ dir: 'Cambiar a la habitación para parejas.', mantener: true,
    t: 'Si viajamos en pareja, podemos orientar nuestra selección hacia otras condiciones de alojamiento.', a: (X) => X.reservas('pareja') });
  add({ mantener: true, t: 'La plataforma incorpora las decisiones arquitectónicas al proceso de reserva y permite que el usuario reconozca el valor de cada tipología antes de seleccionarla.',
    a: (X) => { const n = document.querySelector('#tj [data-id="res"] .p-hl'); if (n && !X.R.rapido) X.gsap.fromTo(n.children, { backgroundColor: 'rgba(255,116,68,.25)' }, { backgroundColor: 'rgba(255,116,68,0)', duration: 1.4, stagger: 0.3 }); } });
  add({ w: { cam: CAM.conjunto, velo: 0.6 },
    t: 'Para Hacienda Namay, esto representa una oportunidad de segmentar su oferta, comunicar el valor de la remodelación y establecer una relación más directa entre el producto arquitectónico y su comercialización.',
    a: (X) => [['Segmentar', 'la oferta'], ['Comunicar', 'el valor de la remodelación'], ['Relacionar', 'producto arquitectónico y comercialización']].forEach(([k, t], j) => X.tarjeta('o' + j, { ico: ['segmentar', 'comunicar', 'relacionar'][j], k, t, pos: { left: 6 + j * 30 + 'vw', top: '40vh' }, delay: j * 0.3, cls: j === 2 ? 'on' : '' })) });
  add({ dir: 'Mostrar las fases y los desembolsos de la habitación sencilla.', w: { velo: 0.95 },
    t: 'Para ejecutar la habitación sencilla planteamos tres fases: preparar la obra, renovar los espacios y entregar la habitación equipada. El presupuesto total es de 45,9 millones de pesos, con un plazo de 30 días hábiles.', a: () => window.mostrarFasesNamay() });
  add({ dir: 'Regresar al modelo general y finalizar con los renders.', w: { cam: CAM.orbita, velo: 0.45 },
    t: 'El alcance del proyecto comprende dos tipologías de alojamiento, un sistema de materialidad, mobiliario a medida, criterios de acondicionamiento interior y una propuesta digital vinculada al servicio hotelero.',
    a: (X) => { X.titulo('alc', 'Alcance', { kick: 'el proyecto', pos: { left: '6vw', top: '16vh' } }); X.lista('al', { pos: { left: '6vw', top: '36vh' }, items: ['Dos *tipologías* de alojamiento', 'Sistema de *materialidad*', 'Mobiliario *a medida*', 'Acondicionamiento *interior*', 'Propuesta *digital* del servicio'], ico: ['tipologias', 'materialidad', 'mobiliario', 'clima', 'digital'], stagger: 0.25 }); } });
  add({ w: { velo: 0.4 }, t: 'Partimos de una infraestructura existente y desarrollamos una estrategia que permite potenciarla desde la arquitectura, la identidad y la operación.',
    a: (X) => { X.titulo('es', 'Potenciar lo *existente*', { kick: 'estrategia', cls: 'chico', pos: L({ top: '24vh', width: '40vw' }) }); X.lista('tri', { pos: { left: '6vw', top: '50vh' }, items: ['Arquitectura', 'Identidad', 'Operación'], ico: ['estadia', 'materialidad', 'mantener'] }); } });
  add({ w: { velo: 0 }, t: 'Tierra tejida constituye una propuesta de transformación para Hacienda Namay, en la que el diseño interior se convierte en un activo arquitectónico y comercial.',
    ret: true, a: (X) => { const R3 = ['fam-celosia', 'par-dia', 'banoB-ducha', 'fam-camarote', 'par-noche']; X.pantalla('fin0', R_(R3[0])); R3.slice(1).forEach((r, k) => X.luego(2.6 + k * 2.6, () => X.pantalla('fin' + (k + 1), R_(r))));
      X.titulo('act', 'El diseño interior como *activo* arquitectónico y comercial', { kick: 'tierra tejida', cls: 'chico', pos: L({ top: '60vh', width: '46vw' }) }); } });
  add({ w: { cam: CAM.llegada, velo: 0.35 }, t: 'Muchas gracias.',
    a: (X) => { X.tejido(); X.luego(0.9, () => { X.corte(); X.mega('gr', 'Gracias', 'Hacienda Namay · <b>Tierra tejida</b> · Alejandra · Diego · Diana', 'med'); }); } });
  return B;
}
