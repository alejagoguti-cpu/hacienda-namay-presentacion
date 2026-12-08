// Escena 3D interior (habitación / baño exportados de Revit con sus texturas reales).
// Un solo renderer persistente; cada lámina pide un modelo, una vista y qué materiales resaltar.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';

let S = null;
function crear() {
  const cv = document.createElement('canvas'); cv.id = 'c3'; document.body.insertBefore(cv, document.getElementById('velo'));
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(innerWidth, innerHeight);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const esc = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r); esc.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; esc.environmentIntensity = 0.42;
  const cam = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.05, 200);
  // sol de tarde entrando por la fachada + relleno cálido
  const sol = new THREE.DirectionalLight(0xffe2b8, 3.4); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02;
  const sc = sol.shadow.camera; sc.left = sc.bottom = -8; sc.right = sc.top = 8; sc.near = 0.5; sc.far = 40;
  esc.add(sol, sol.target, new THREE.HemisphereLight(0xfff1dd, 0x5a4636, 0.35));
  const lamparas = new THREE.Group(); esc.add(lamparas);
  const ld = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const modelos = {}, raiz = new THREE.Group(); esc.add(raiz);
  // cámara orbital propia: objetivo, azimut, elevación, distancia (con inercia)
  const o = { tx: 0, ty: 1.2, tz: 0, az: 30, el: 20, d: 6 }, q = { ...o };
  let arr = null;
  cv.addEventListener('pointerdown', (e) => { arr = { x: e.clientX, y: e.clientY, az: q.az, el: q.el }; cv.setPointerCapture(e.pointerId); S.tocado = true; });
  cv.addEventListener('pointermove', (e) => { if (!arr) return; q.az = arr.az - (e.clientX - arr.x) * 0.25; q.el = Math.max(-5, Math.min(80, arr.el + (e.clientY - arr.y) * 0.2)); });
  cv.addEventListener('pointerup', () => (arr = null));
  cv.addEventListener('wheel', (e) => { e.preventDefault(); q.d = Math.max(1.2, Math.min(25, q.d * (1 + e.deltaY * 0.001))); }, { passive: false });
  addEventListener('resize', () => { r.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); });
  const etiq = document.createElement('div'); etiq.id = 'etiq3'; document.body.appendChild(etiq);
  S = { px: new THREE.Plane(new THREE.Vector3(1, 0, 0), 1e4), pz: new THREE.Plane(new THREE.Vector3(0, 0, 1), 1e4), r, esc, cam, sol, ld, modelos, raiz, o, q, cv, etiq, lamparas, activo: false, puntos: [], resaltados: [], t: 0 };
  const v = new THREE.Vector3();
  (function loop() {
    requestAnimationFrame(loop); if (!S.activo) return; S.t += 0.016;
    if (!arr && S.giro) q.az += S.giro * 0.016;
    for (const k in o) o[k] += (q[k] - o[k]) * 0.07;
    const a = THREE.MathUtils.degToRad(o.az), e = THREE.MathUtils.degToRad(o.el);
    cam.position.set(o.tx + o.d * Math.cos(e) * Math.sin(a), o.ty + o.d * Math.sin(e), o.tz + o.d * Math.cos(e) * Math.cos(a)); cam.lookAt(o.tx, o.ty, o.tz);
    const off = innerWidth > 900 ? -innerWidth * 0.16 : 0; if (cam.view?.offsetX !== off) { cam.setViewOffset(innerWidth, innerHeight, off, 0, innerWidth, innerHeight); }
    // maqueta: se recortan los dos muros que miran a la cámara
    if (S.bbAct) { const bb = S.bbAct, w = S.muro, sa = Math.sin(a), ca = Math.cos(a), lejos = o.el > 72;
      if (!lejos && sa > 0.2) S.px.set(S.px.normal.set(-1, 0, 0), bb.max.x - w); else if (!lejos && sa < -0.2) S.px.set(S.px.normal.set(1, 0, 0), -(bb.min.x + w)); else S.px.constant = 1e4;
      if (!lejos && ca > 0.2) S.pz.set(S.pz.normal.set(0, 0, -1), bb.max.z - w); else if (!lejos && ca < -0.2) S.pz.set(S.pz.normal.set(0, 0, 1), -(bb.min.z + w)); else S.pz.constant = 1e4; }
    // resaltado: pulso suave del material
    const p = 0.5 + 0.5 * Math.sin(S.t * 2.6);
    S.resaltados.forEach((m) => { m.emissiveIntensity = 0.12 + p * 0.22; });
    // etiquetas 3D
    S.puntos.forEach((pt) => { v.set(...pt.p).project(cam); const vis = v.z < 1; pt.el.style.opacity = vis ? 1 : 0; pt.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * innerWidth}px,${(-v.y * 0.5 + 0.5) * innerHeight}px)`; });
    r.render(esc, cam);
  })();
}

const pend = {};
function cargar(nombre) { return (pend[nombre] ||= cargar0(nombre)); }
async function cargar0(nombre) {
  const g = await S.ld.loadAsync(`./modelo/${nombre}.glb`);
  const m = g.scene;
  m.traverse((n) => {
    if (!n.isMesh) return; n.castShadow = n.receiveShadow = true;
    const mt = n.material; if (mt.map) { mt.map.anisotropy = 8; mt.map.wrapS = mt.map.wrapT = THREE.RepeatWrapping; }
    mt.emissive = new THREE.Color(0xffb36b); mt.emissiveIntensity = 0; mt.side = THREE.DoubleSide; n.material.shadowSide = THREE.FrontSide;
    if (mt.transparent) { mt.depthWrite = false; mt.envMapIntensity = 1.4; }
    // las lámparas del modelo dan luz real
    if (/l[aá]mpara|colgante|bombillo|luz/i.test(n.name + ' ' + mt.name)) { mt.emissive = new THREE.Color(0xffc887); mt.emissiveIntensity = 0.35; mt.userData.lampara = true; }
  });
  // alinear el recinto a los ejes: rectángulo mínimo del piso terminado (el hotel es curvo y cada habitación gira)
  const pts = []; const vv = new THREE.Vector3();
  m.updateMatrixWorld(true);
  m.traverse((n) => { if (n.isMesh && /^(piso r[uú]stico|baldosa ba[ñn]o)/i.test(n.material.name)) { const pa = n.geometry.attributes.position; for (let i = 0; i < pa.count; i += 3) { vv.fromBufferAttribute(pa, i).applyMatrix4(n.matrixWorld); pts.push(vv.x, vv.z); } } });
  let mejor = 0, area = 1e9;
  for (let g = -45; g < 45; g += 0.25) { const f = g * Math.PI / 180, c = Math.cos(f), sn = Math.sin(f); let a = 1e9, b = -1e9, d = 1e9, e = -1e9; for (let i = 0; i < pts.length; i += 2) { const x = pts[i] * c + pts[i + 1] * sn, z = -pts[i] * sn + pts[i + 1] * c; if (x < a) a = x; if (x > b) b = x; if (z < d) d = z; if (z > e) e = z; } const A = (b - a) * (e - d); if (A < area) { area = A; mejor = f; } }
  m.rotation.y = mejor; m.userData.rot = mejor;
  m.visible = false; S.raiz.add(m); S.modelos[nombre] = m;
  const bb = new THREE.Box3().setFromObject(m); m.userData.bb = bb;
  return m;
}

// vista: { modelo, cam:{tx,ty,tz,az,el,d}, giro, resaltar: RegExp de nombre de material, puntos:[{t,sub,p:[x,y,z]}], corte: altura de corte (m) para quitar cubierta }
export async function mostrarInterior(vista) {
  if (!S) crear();
  S.activo = true; S.cv.style.visibility = 'visible'; gsap.to(S.cv, { opacity: 1, duration: 0.9 });
  const tok = (S.tok = (S.tok || 0) + 1);
  const m = await cargar(vista.modelo);
  if (tok !== S.tok || !S.activo) return;
  for (const k in S.modelos) S.modelos[k].visible = k === vista.modelo;
  const bb = m.userData.bb, c = bb.getCenter(new THREE.Vector3());
  S.sol.position.set(c.x - 6, c.y + 7, c.z + 5); S.sol.target.position.copy(c);
  // corte horizontal para ver desde arriba sin cubierta
  if (S.plano) gsap.killTweensOf(S.plano);
  const plano = S.plano = new THREE.Plane(new THREE.Vector3(0, -1, 0), vista.corte ?? 1e3);
  S.r.localClippingEnabled = true;
  // el recorte de muros se calcula sobre el piso terminado (no sobre la caja total, que incluye losas y deck vecinos)
  if (!m.userData.bbPiso) { const bp = new THREE.Box3(); m.traverse((n) => { if (n.isMesh && /^(piso r[uú]stico|baldosa ba[ñn]o)/i.test(n.material.name)) bp.expandByObject(n, true); }); m.userData.bbPiso = bp.isEmpty() ? bb : bp; }
  S.bbAct = m.userData.bbPiso; S.muro = vista.muro ?? 0.12;
  m.traverse((n) => { if (n.isMesh) n.material.clippingPlanes = vista.sinCorteMuros ? [plano] : [plano, S.px, S.pz]; });
  if (vista.corteDesde != null) { plano.constant = vista.corteDesde; gsap.to(plano, { constant: vista.corte ?? 1e3, duration: 2.2, ease: 'expo.inOut' }); }
  if (vista.barrido) { plano.constant = vista.barrido[0]; gsap.to(plano, { constant: vista.barrido[1], duration: 5, ease: 'sine.inOut', repeat: -1, yoyo: true, repeatDelay: 1.2, delay: 0.6 }); }
  const R = m.userData.rot || 0, rc = Math.cos(R), rs = Math.sin(R), rot = (x, z) => [x * rc + z * rs, -x * rs + z * rc];
  const cam = { ...vista.cam }; [cam.tx, cam.tz] = rot(cam.tx || 0, cam.tz || 0); { const [dx, dz] = rot(Math.sin(cam.az * Math.PI / 180), Math.cos(cam.az * Math.PI / 180)); cam.az = Math.atan2(dx, dz) * 180 / Math.PI; while (cam.az - S.q.az > 180) cam.az -= 360; while (cam.az - S.q.az < -180) cam.az += 360; }
  Object.assign(S.q, cam); S.giro = vista.giro ?? 0; S.tocado = false;
  // resaltar materiales
  S.resaltados.forEach((mt) => (mt.emissiveIntensity = mt.userData.lampara ? 0.35 : 0)); S.resaltados = [];
  if (vista.resaltar) m.traverse((n) => { if (n.isMesh && vista.resaltar.test(n.material.name) && !S.resaltados.includes(n.material)) S.resaltados.push(n.material); });
  // etiquetas
  S.etiq.innerHTML = ''; S.puntos = (vista.puntos || []).map((pt) => { const el = document.createElement('div'); el.className = 'eti3'; el.innerHTML = `<i></i><b>${pt.t}</b>${pt.sub ? `<small>${pt.sub}</small>` : ''}`; S.etiq.appendChild(el); gsap.from(el, { opacity: 0, y: 10, duration: 0.8, delay: 0.8 + Math.random() * 0.5 }); const [x, z] = rot(pt.p[0], pt.p[2]); return { ...pt, p: [x, pt.p[1], z], el }; });
  return () => {};
}
export function precargar(nombres) { if (!S) crear(); return Promise.all(nombres.map(cargar)); }
export function ocultarInterior() {
  if (!S || !S.activo) return;
  S.etiq.innerHTML = ''; S.puntos = [];
  gsap.to(S.cv, { opacity: 0, duration: 0.5, onComplete: () => { S.activo = false; S.cv.style.visibility = 'hidden'; } });
}
export function materialesDe(nombre) { const s = new Set(); S?.modelos[nombre]?.traverse((n) => n.isMesh && s.add(n.material.name)); return [...s]; }
