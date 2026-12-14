// Vegetación 3D densa y multicapa alrededor de Hacienda Namay:
// árboles altos de bosque (4 especies), árboles medianos de jardín y sotobosque tropical (helechos y calatheas),
// instanciados con viento suave y asentados sobre el claro y el borde de la fotogrametría.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export async function montarArboles(W) {
  const C = W.U.uHC.value, cx = C.x, cz = C.y, R = W.U.uHueco.value || 62;
  const ld = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const carga = (ruta) => ld.loadAsync(ruta).then((x) => x.scene).catch(() => null);

  // 4 especies de árboles + 2 especies de sotobosque tropical
  const ESP = {
    0: ['./arboles2/island_tree_01.glb'],
    1: ['./arboles2/jacaranda_tree.glb'],
    4: ['./arboles2/island_tree_02.glb'],
    2: ['./arboles2/tree_small_02.glb'],
    5: ['./arboles/fern_02.glb'],
    6: ['./arboles/calathea_orbifolia_01.glb']
  };

  const aFloat = (g) => {
    for (const k of Object.keys(g.attributes)) {
      const a = g.attributes[k];
      if (a.array instanceof Float32Array && !a.normalized) continue;
      const f = new Float32Array(a.count * a.itemSize);
      for (let i = 0; i < a.count; i++) for (let j = 0; j < a.itemSize; j++) f[i * a.itemSize + j] = a.getComponent(i, j);
      g.setAttribute(k, new THREE.BufferAttribute(f, a.itemSize));
    }
    return g;
  };

  const plantillas = {};
  await Promise.all(Object.entries(ESP).map(async ([k, rutas]) => {
    const partes = (await Promise.all(rutas.map(carga))).filter(Boolean);
    if (!partes.length) return;
    const raiz = new THREE.Group();
    partes.forEach((q) => raiz.add(q));
    raiz.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(raiz), h = Math.max(0.2, bb.max.y - bb.min.y);
    const mallas = [];
    raiz.traverse((m) => {
      if (m.isMesh) mallas.push({
        geo: aFloat(m.geometry.clone()).applyMatrix4(m.matrixWorld).translate(0, -bb.min.y, 0),
        mat: m.material
      });
    });
    plantillas[k] = { mallas, h };
  }));

  const MOV = innerWidth < 900;
  const rnd = (a) => { const x = Math.sin(a * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  const suelo = (x, z) => {
    const d = Math.hypot(x - cx, z - cz);
    if (d <= 52) return -0.14;
    const h = W.alturaEn(x, z);
    if (h == null || Math.abs(h) > 35) return -0.14;
    const k = THREE.MathUtils.smoothstep(d, 52, 60);
    return THREE.MathUtils.lerp(-0.14, h, k);
  };

  // proteger huella del hotel, plaza circular central y espejo de agua de piscina
  const enPlaza = (x, z) => Math.hypot(x - 2.8, z + 2.8) < 15.8;
  const enPiscina = (x, z) => Math.hypot(x - 31, z - 21) < 10.5;
  const libre = (x, z) => !(W.huella && W.huella(x, z)) && !enPlaza(x, z) && !enPiscina(x, z);

  const lista = [];
  const ocupado = (x, z, minD) => {
    for (let i = 0; i < lista.length; i++) {
      if (lista[i].esp >= 5) continue;
      const dx = lista[i].x - x, dz = lista[i].z - z;
      if (dx * dx + dz * dz < minD * minD) return true;
    }
    return false;
  };

  // 1. Todas las posiciones reales del levantamiento (sin recortar a 14)
  const pos = await fetch('./arboles/posiciones.json').then((x) => x.json()).catch(() => []);
  const maxPos = MOV ? 30 : 85;
  let nPos = 0;
  for (const [x, z, alto, t] of pos) {
    const d = Math.hypot(x - cx, z - cz);
    if (d > R + 24 || t === 3 || !libre(x, z) || nPos >= maxPos) continue;
    const esp = t === 1 ? (rnd(x + z) < 0.5 ? 1 : 4) : t;
    lista.push({
      esp, x, z,
      h: t === 2 ? 4.2 + rnd(x) * 2.4 : Math.min(18, Math.max(8, alto * 0.85)) * (0.85 + rnd(x * z) * 0.35),
      sotobosque: true
    });
    nPos++;
  }

  // 2. Cinturón de bosque denso (3 anillos orgánicos que borran el borde "calvo" del claro)
  const anillos = MOV
    ? [[0.60, 0.78, 16, 9, 15], [0.76, 0.98, 20, 12, 19], [0.95, 1.18, 16, 13, 21]]
    : [[0.56, 0.76, 32, 9, 16], [0.74, 0.96, 44, 12, 20], [0.94, 1.18, 36, 14, 22]];

  anillos.forEach(([rMin, rMax, cant, hMin, hMax], idxA) => {
    for (let i = 0; i < cant; i++) {
      const seed = idxA * 1000 + i * 7.31;
      // agrupación orgánica: ligera modulación angular para crear macizos naturales
      const a = (i / cant) * Math.PI * 2 + (rnd(seed) - 0.5) * (Math.PI * 2 / cant) * 1.3;
      const rr = R * (rMin + rnd(seed + 13) * (rMax - rMin));
      const x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr;
      if (!libre(x, z) || ocupado(x, z, 3.6)) continue;
      const esp = [0, 1, 4, 0, 4, 2, 1][Math.floor(rnd(seed + 29) * 7)];
      lista.push({ esp, x, z, h: hMin + rnd(seed + 41) * (hMax - hMin), sotobosque: true });
    }
  });

  // 3. Árboles de jardín y copa media dentro del claro (enmarcando alas, senderos y piscina)
  const nJardin = MOV ? 12 : 30;
  for (let i = 0; i < nJardin; i++) {
    const seed = 5000 + i * 11.7;
    const a = rnd(seed) * Math.PI * 2;
    const rr = 16.5 + rnd(seed + 5) * (R * 0.45);
    const x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr;
    if (!libre(x, z) || ocupado(x, z, 4.2)) continue;
    const esp = [2, 1, 4, 2, 0][i % 5];
    lista.push({ esp, x, z, h: 4.5 + rnd(seed + 19) * 6.5, sotobosque: true });
  }

  // 4. Sotobosque tropical (helechos y calatheas en la base de los árboles y bordes de jardín)
  const arbBase = [...lista];
  const nBajoPorArb = 1;
  for (let i = 0; i < arbBase.length; i++) {
    const b = arbBase[i];
    for (let k = 0; k < nBajoPorArb; k++) {
      const seed = 9000 + i * 17 + k * 31;
      const a = rnd(seed) * Math.PI * 2, dist = 1.2 + rnd(seed + 3) * 3.8;
      const x = b.x + Math.cos(a) * dist, z = b.z + Math.sin(a) * dist;
      if (!libre(x, z)) continue;
      lista.push({ esp: rnd(seed + 7) < 0.55 ? 5 : 6, x, z, h: 0.9 + rnd(seed + 11) * 1.4 });
    }
  }
  // macizos de helechos bordeando la plaza y terrazas
  const nBorde = MOV ? 16 : 40;
  for (let i = 0; i < nBorde; i++) {
    const seed = 15000 + i * 9.3;
    const a = (i / nBorde) * Math.PI * 2 + rnd(seed) * 0.15;
    const rr = 16.0 + rnd(seed + 4) * 3.5;
    const x = 2.8 + Math.cos(a) * rr, z = -2.8 + Math.sin(a) * rr;
    if (!libre(x, z)) continue;
    lista.push({ esp: i % 2 ? 5 : 6, x, z, h: 0.8 + rnd(seed + 8) * 1.1 });
  }

  // Asentar cada instancia en la elevación real del terreno
  lista.forEach((e) => (e.y = suelo(e.x, e.z) - (e.esp >= 5 ? 0.05 : 0.18)));

  const grupo = new THREE.Group();
  grupo.name = 'arboles';
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), qLean = new THREE.Quaternion(), sc = new THREE.Vector3(), v = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0), tiltAxis = new THREE.Vector3();
  const viento = { value: 0 };
  W.vientoArboles = viento;

  for (const [k, pl] of Object.entries(plantillas)) {
    const L = lista.filter((e) => String(e.esp) === k);
    if (!L.length) continue;
    const esSotobosque = +k >= 5;
    for (const { geo, mat } of pl.mallas) {
      const im = new THREE.InstancedMesh(geo, mat, L.length);
      im.castShadow = !esSotobosque;
      im.receiveShadow = true;
      im.frustumCulled = false;
      L.forEach((e, i) => {
        const s = e.h / pl.h;
        const seed = e.x * 3.1 + e.z * 1.7 + i;
        q.setFromAxisAngle(up, rnd(seed) * 6.283);
        tiltAxis.set(rnd(seed + 2) - 0.5, 0, rnd(seed + 4) - 0.5).normalize();
        qLean.setFromAxisAngle(tiltAxis, (rnd(seed + 6) - 0.5) * (esSotobosque ? 0.14 : 0.08));
        q.multiply(qLean);
        const sx = s * (0.88 + rnd(seed + 8) * 0.28);
        const sy = s * (0.9 + rnd(seed + 10) * 0.22);
        const sz = s * (0.88 + rnd(seed + 12) * 0.28);
        m4.compose(v.set(e.x, e.y, e.z), q, sc.set(sx, sy, sz));
        im.setMatrixAt(i, m4);
      });
      if (mat) {
        mat.clippingPlanes = [W.corte];
        mat.side = THREE.DoubleSide;
        if (mat.map) mat.map.anisotropy = 4;
        mat.alphaTest = mat.alphaTest || 0.35;
        mat.onBeforeCompile = (sh) => {
          sh.uniforms.uViento = viento;
          sh.vertexShader = 'uniform float uViento;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
            float alto = max(position.y, 0.0); vec4 wp0 = instanceMatrix * vec4(0.0,0.0,0.0,1.0);
            transformed.x += sin(uViento * 1.3 + wp0.x * 0.21) * 0.012 * alto * alto * 0.08;
            transformed.z += cos(uViento * 1.1 + wp0.z * 0.17) * 0.01 * alto * alto * 0.08;`);
        };
      }
      grupo.add(im);
    }
  }
  W.capas.modelo.add(grupo);
  W.actSombra?.();
  return lista.length;
}
