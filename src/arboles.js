// Árboles 3D reales alrededor del hotel (no los RPC de Revit): instanciados, con viento suave,
// asentados sobre el pasto aplanado del claro o sobre la fotogrametría en el borde.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export async function montarArboles(W) {
  const C = W.U.uHC.value, cx = C.x, cz = C.y, R = W.U.uHueco.value || 62;
  const ld = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const carga = (n) => ld.loadAsync(`./arboles2/${n}.glb`).then((x) => x.scene).catch(() => null);
  const ESP = { 0: ['island_tree_01'], 1: ['jacaranda_tree'], 4: ['island_tree_02'], 2: ['tree_small_02'] };
  const plantillas = {};
  await Promise.all(Object.entries(ESP).map(async ([k, ns]) => {
    const partes = (await Promise.all(ns.map(carga))).filter(Boolean); if (!partes.length) return;
    const raiz = new THREE.Group(); partes.forEach((q) => raiz.add(q)); raiz.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(raiz), h = bb.max.y - bb.min.y;
    // los GLB vienen cuantizados (Int16 normalizado): pasar a Float32 antes de hornear la transformación, si no se recortan a un cubo
    const aFloat = (g) => { for (const k of Object.keys(g.attributes)) { const a = g.attributes[k]; if (a.array instanceof Float32Array && !a.normalized) continue; const f = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let j = 0; j < a.itemSize; j++) f[i * a.itemSize + j] = a.getComponent(i, j); g.setAttribute(k, new THREE.BufferAttribute(f, a.itemSize)); } return g; };
    const mallas = []; raiz.traverse((m) => { if (m.isMesh) mallas.push({ geo: aFloat(m.geometry.clone()).applyMatrix4(m.matrixWorld).translate(0, -bb.min.y, 0), mat: m.material }); });
    plantillas[k] = { mallas, h };
  }));
  const MOV = innerWidth < 900;
  const rnd = (a) => { const x = Math.sin(a * 12.9898) * 43758.5453; return x - Math.floor(x); };
  // altura del suelo igual a la del shader de aplanado (pasto en y = -0.25 dentro del claro)
  const suelo = (x, z) => { const d = Math.hypot(x - cx, z - cz); const kc = 1 - THREE.MathUtils.smoothstep(d, R * 0.62, R); const h = W.alturaEn(x, z); return h == null ? -0.25 : THREE.MathUtils.lerp(h, -0.25, kc); };
  const libre = (x, z) => !(W.huella && W.huella(x, z));
  const lista = [];
  const pos = await fetch('./arboles/posiciones.json').then((x) => x.json()).catch(() => []);
  for (const [x, z, alto, t] of pos) {
    const d = Math.hypot(x - cx, z - cz); if (d > R + 10 || t === 3 || !libre(x, z) || lista.length > (MOV ? 6 : 14)) continue;
    const esp = t === 1 ? (rnd(x + z) < 0.5 ? 1 : 4) : t;
    lista.push({ esp, x, z, h: t === 2 ? 3.5 + rnd(x) * 1.5 : Math.min(14, alto * 0.75) * (0.8 + rnd(x * z) * 0.4) });
  }
  // borde del claro: bosque denso que funde el pasto con la fotogrametría

  for (let i = 0; i < (MOV ? 6 : 14); i++) {
    const a = (i / (MOV ? 6 : 14)) * Math.PI * 2 + rnd(i) * 0.12, rr = R * 0.7 + rnd(i + 7) * R * 0.32;
    const x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr; if (!libre(x, z)) continue;
    lista.push({ esp: [0, 1, 4, 0, 2][i % 5], x, z, h: 11 + rnd(i * 3) * 9 });
  }
  // árboles sueltos de jardín dentro del claro
  for (let i = 0; i < (MOV ? 3 : 8); i++) {
    const a = rnd(i * 5.1) * Math.PI * 2, rr = 14 + rnd(i * 2.3) * R * 0.5, x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr;
    if (!libre(x, z)) continue; lista.push({ esp: i % 3 ? 2 : 1, x, z, h: 4 + rnd(i) * 5 });
  }
  lista.forEach((e) => (e.y = suelo(e.x, e.z) - 0.1));
  const grupo = new THREE.Group(); grupo.name = 'arboles';
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const viento = { value: 0 }; W.vientoArboles = viento;
  for (const [k, pl] of Object.entries(plantillas)) {
    const L = lista.filter((e) => String(e.esp) === k); if (!L.length) continue;
    for (const { geo, mat } of pl.mallas) {
      const im = new THREE.InstancedMesh(geo, mat, L.length); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
      L.forEach((e, i) => { const s = e.h / pl.h; q.setFromAxisAngle(up, rnd(e.x * 3.1 + e.z) * 6.28); m4.compose(v.set(e.x, e.y, e.z), q, sc.set(s, s * (0.9 + rnd(e.z) * 0.2), s)); im.setMatrixAt(i, m4); });
      if (mat) {
        mat.clippingPlanes = [W.corte]; mat.side = THREE.DoubleSide; if (mat.map) mat.map.anisotropy = 8; mat.alphaTest = mat.alphaTest || 0.4;
        // vaivén del follaje con el viento (solo desplaza puntos altos)
        mat.onBeforeCompile = (sh) => { sh.uniforms.uViento = viento; sh.vertexShader = 'uniform float uViento;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
          float alto = max(position.y, 0.0); vec4 wp0 = instanceMatrix * vec4(0.0,0.0,0.0,1.0);
          transformed.x += sin(uViento * 1.3 + wp0.x * 0.21) * 0.012 * alto * alto * 0.08; transformed.z += cos(uViento * 1.1 + wp0.z * 0.17) * 0.01 * alto * alto * 0.08;`); };
      }
      grupo.add(im);
    }
  }
  W.capas.modelo.add(grupo);
  return lista.length;
}
