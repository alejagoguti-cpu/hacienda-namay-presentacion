// Claro real alrededor del hotel: se recorta el dosel de la fotogrametría, se baja el suelo al nivel del lote,
// se pone pasto y talud, y se plantan árboles 3D reales en las posiciones del proyecto (no los RPC de Revit).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const R = 50, RT = 56; // radio del claro y del borde del talud (m), centro = plaza
export async function montarClaro(W) {
  const C = W.U.uHC.value, cx = C.x, cz = C.y;
  // 1) altura del dosel en el borde → el suelo del lote queda ~12 m por debajo del dosel más bajo
  const hs = [];
  for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; const y = W.alturaEn(cx + Math.cos(a) * (RT + 6), cz + Math.sin(a) * (RT + 6)); if (y != null && Math.abs(y) < 150) hs.push(y); }
  if (hs.length < 12) return false;
  hs.sort((a, b) => a - b);
  const borde = hs[Math.floor(hs.length * 0.5)], bajo = hs[Math.floor(hs.length * 0.1)];
  const hc = []; for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 6 + (i % 5) * 7; const y = W.alturaEn(cx + Math.cos(a) * r, cz + Math.sin(a) * r); if (y != null && Math.abs(y) < 150) hc.push(y); }
  hc.sort((a, b) => a - b); const centro = hc.length ? hc[hc.length >> 1] : borde;
  const suelo = centro - 8;
  W.subirFoto(-suelo); // el lote queda en y = 0
  const hBorde = borde - suelo;
  W.U.uHueco.value = R;

  // 2) pasto procedural (sin texturas de stock) y talud de tierra/sotobosque
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d');
  g.fillStyle = '#56683a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26000; i++) { const v = Math.random(); g.fillStyle = `rgba(${70 + v * 40},${88 + v * 40},${45 + v * 25},${0.15 + Math.random() * 0.2})`; g.fillRect(Math.random() * 512, Math.random() * 512, 1.2 + Math.random() * 2, 1 + Math.random() * 4); }
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '40,55,22' : '120,130,60'},0.12)`; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, 20 + Math.random() * 60, 0, 7); g.fill(); }
  const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(7, 7); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const pasto = new THREE.Mesh(new THREE.CircleGeometry(110, 96), new THREE.MeshStandardMaterial({ map: tx, roughness: 1 }));
  pasto.rotation.x = -Math.PI / 2; pasto.position.set(cx, -0.05, cz); pasto.receiveShadow = true;
  // talud: anillo que sube del pasto al borde del bosque
  const tal = new THREE.CylinderGeometry(RT, R + 2, Math.max(1, hBorde), 128, 6, true); tal.translate(0, Math.max(1, hBorde) / 2, 0);
  const cols = []; const p = tal.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = p.getY(i) / Math.max(1, hBorde); const c = new THREE.Color().lerpColors(new THREE.Color('#556b30'), new THREE.Color('#2c3a1c'), k); cols.push(c.r, c.g, c.b); }
  tal.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const talud = new THREE.Mesh(tal, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide, map: tx })); talud.position.set(cx, 0, cz); talud.receiveShadow = true;
  const grupo = new THREE.Group(); grupo.add(pasto); W.capas.modelo.add(grupo);

  // 3) árboles reales (instanciados)
  const ld = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const carga = (n) => ld.loadAsync(`./arboles/${n}.glb`).then((x) => x.scene).catch(() => null);
  const ESP = {
    0: ['island_tree_01_L1_madera', 'island_tree_01_L1_hojas'], 1: ['jacaranda_L1_madera', 'jacaranda_L1_hojas'],
    4: ['island_tree_02_L1_madera', 'island_tree_02_L1_hojas'], 2: ['arbolpeq_L1_madera', 'arbolpeq_L1_hojas'], 3: ['calathea_orbifolia_01']
  };
  const plantillas = {};
  await Promise.all(Object.entries(ESP).map(async ([k, ns]) => {
    const partes = (await Promise.all(ns.map(carga))).filter(Boolean); if (!partes.length) return;
    const raiz = new THREE.Group(); partes.forEach((q) => raiz.add(q)); raiz.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(raiz), h = bb.max.y - bb.min.y;
    const mallas = []; raiz.traverse((m) => { if (m.isMesh) mallas.push({ geo: m.geometry.clone().applyMatrix4(m.matrixWorld).translate(0, -bb.min.y, 0), mat: m.material }); });
    plantillas[k] = { mallas, h };
  }));
  const pos = await fetch('./arboles/posiciones.json').then((x) => x.json()).catch(() => []);
  const lista = [];
  const rnd = (a) => { const x = Math.sin(a * 12.9898) * 43758.5453; return x - Math.floor(x); };
  for (const [x, z, alto, t] of pos) {
    const d = Math.hypot(x - cx, z - cz);
    if (d > RT + 4) continue;
    if (t !== 3 && d > 9 && d < 46) continue; if (d > R + 6) continue; // fuera de la huella del edificio
    const esp = t === 1 ? (rnd(x + z) < 0.5 ? 1 : 4) : t;
    lista.push({ esp, x, z, h: t === 3 ? 1.6 : t === 2 ? 3.5 : Math.min(13, alto * 0.7) * (0.8 + rnd(x * z) * 0.4), y: 0 });
  }
  // cortina de árboles sobre el talud para que el claro se funda con el bosque real
  for (let i = 0; i < 130; i++) {
    const a = (i / 130) * Math.PI * 2 + rnd(i) * 0.04, rr = R - 3 + rnd(i + 7) * 10;
    lista.push({ esp: [0, 1, 4, 0][i % 4], x: cx + Math.cos(a) * rr, z: cz + Math.sin(a) * rr, h: 13 + rnd(i * 3) * 8, y: 0 });
  }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  for (const [k, pl] of Object.entries(plantillas)) {
    const L = lista.filter((e) => String(e.esp) === k); if (!L.length) continue;
    for (const { geo, mat } of pl.mallas) {
      const im = new THREE.InstancedMesh(geo, mat, L.length); im.castShadow = true; im.receiveShadow = true;
      L.forEach((e, i) => { const s = e.h / pl.h; q.setFromAxisAngle(up, rnd(e.x * 3.1 + e.z) * 6.28); m4.compose(v.set(e.x, e.y, e.z), q, sc.set(s, s * (0.9 + rnd(e.z) * 0.2), s)); im.setMatrixAt(i, m4); });
      if (mat) { if (mat.map && 'emissive' in mat) { mat.emissiveMap = mat.map; mat.emissive = new THREE.Color(0x444444); } mat.clippingPlanes = [W.corte]; mat.side = THREE.DoubleSide; if (mat.map) mat.map.anisotropy = 8; mat.alphaTest = mat.alphaTest || 0.4; }
      grupo.add(im);
    }
  }
  W.claro = { suelo, hBorde, arboles: lista.length };
  return true;
}
