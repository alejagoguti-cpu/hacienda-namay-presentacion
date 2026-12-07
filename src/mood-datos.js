// Moodboards de Canva "HABITACIÓN" (DAHanruo390, 3 láminas 1920×1080). Cajas en unidades de la lámina: [x1, y1, x2, y2].
// code → fila de la matriz de materiales del brand book (proveedor y enlace reales). Sin code = referencia visual del moodboard.
export const MOODS = [
  {
    id: 'habitacion', titulo: 'Habitación', img: './img/mood/hab.webp',
    paleta: ['#633b34', '#ab8e75', '#865d46', '#ac9f97', '#623022', '#c9c1b3', '#af886b', '#472816', '#cda377', '#465221', '#364220', '#3f2017', '#b4835d', '#dfab63'],
    obj: [
      { n: 'Celosía en barro cocido', d: 'Bloque calado terracota para divisiones y filtro de luz', b: [579, 191, 869, 603], z: 1 },
      { code: 'HAB-02', b: [811, 224, 969, 460], z: 2 },
      { code: 'HAB-01', b: [969, 267, 1309, 603], z: 2 },
      { code: 'HAB-09', b: [1047, 340, 1445, 580], z: 5 },
      { n: 'Persiana enrollable de bambú', d: 'Control de luz tamizada en ventanas', b: [723, 318, 841, 505], z: 4 },
      { n: 'Lámpara de mesa vidriada verde', d: 'Acento verde oliva en mesa de noche', b: [931, 344, 1048, 524], z: 5 },
      { code: 'HAB-07', b: [783, 460, 1003, 700], z: 3 },
      { code: 'HAB-10', b: [522, 302, 702, 681], z: 4 },
      { code: 'HAB-08', b: [701, 576, 800, 767], z: 3 },
      { code: 'HAB-05', b: [755, 611, 789, 670], z: 6 },
      { code: 'HAB-06', b: [950, 602, 1059, 809], z: 3 },
      { code: 'HAB-04', b: [1059, 602, 1198, 790], z: 3 },
      { n: 'Consola en madera y rejilla', d: 'Mueble bajo con puertas en esterilla', b: [462, 677, 815, 779], z: 5 },
      { n: 'Escritorio plegable con arco', d: 'Mueble en madera clara con puertas de rejilla', b: [830, 546, 991, 831], z: 5 },
      { n: 'Silla en madera y rejilla', d: 'Estructura en madera, respaldo tejido', b: [1160, 595, 1348, 828], z: 6 },
      { n: 'Tallas en madera', d: 'Objetos decorativos hechos a mano', b: [1016, 737, 1126, 824], z: 6 },
      { n: 'Discos decorativos tejidos', d: 'Objetos en fibra sobre la consola', b: [492, 625, 571, 693], z: 6 }
    ]
  },
  {
    id: 'bano', titulo: 'Baño', img: './img/mood/ban.webp',
    paleta: ['#cdcccc', '#683926', '#b98452', '#dedfde', '#5c5746', '#645a4f', '#5f4e35'],
    obj: [
      { code: 'BAN-03', b: [860, 242, 1269, 550], z: 1 },
      { code: 'BAN-02', b: [674, 377, 974, 681], z: 2 },
      { code: 'BAN-07', b: [665, 175, 1149, 370], z: 4 },
      { code: 'BAN-01', b: [560, 411, 841, 839], z: 5 },
      { code: 'BAN-05', b: [826, 434, 1044, 557], z: 5 },
      { code: 'BAN-04', b: [1062, 449, 1141, 580], z: 5 },
      { code: 'BAN-06', b: [987, 546, 1415, 801], z: 6 }
    ]
  },
  {
    id: 'recepcion', titulo: 'Recepción', img: './img/mood/rec.webp',
    paleta: ['#5a3a28', '#667063', '#89885d', '#a87446', '#7a4e2f', '#b29366', '#cfbeac', '#6b6d48'],
    obj: [
      { code: 'REC-04', b: [875, 198, 1205, 749], z: 1 },
      { code: 'REC-01', b: [596, 278, 798, 483], z: 2 },
      { code: 'REC-02', b: [650, 351, 1010, 711], z: 2 },
      { code: 'REC-03', b: [862, 166, 1034, 453], z: 3 },
      { code: 'REC-05', b: [1134, 310, 1309, 520], z: 3 },
      { code: 'REC-06', b: [700, 531, 892, 820], z: 4 },
      { code: 'REC-08', b: [462, 321, 721, 861], z: 5 },
      { code: 'REC-07', b: [986, 520, 1310, 828], z: 6 }
    ]
  }
];
