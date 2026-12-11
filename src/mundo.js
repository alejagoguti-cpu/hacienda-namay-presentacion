// Mundo 3D: fotogrametría de Google (Photorealistic 3D Tiles) centrada en Hacienda Namay.
// Marco local ENU en el sitio: x = este, y = arriba, z = sur (norte = -z). Unidades: metros.
import * as THREE from 'three';
import { TilesRenderer, WGS84_ELLIPSOID } from '3d-tiles-renderer';
import { GoogleCloudAuthPlugin, GLTFExtensionsPlugin } from '3d-tiles-renderer/plugins';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import gsap from 'gsap';
import { GKEY } from './clave.js';

export const SITIO = { lat: 4.932766, lon: -74.446546, alt: 1335 };
const D2R = Math.PI / 180;
const MX = 111320 * Math.cos(SITIO.lat * D2R), MY = 110540;
export const geo2xz = (lat, lon) => [(lon - SITIO.lon) * MX, -(lat - SITIO.lat) * MY];

export function crearMundo(canvas) {
  const MOVIL = innerWidth < 900 || /Android|iPhone|iPad/i.test(navigator.userAgent);
  const r = new THREE.WebGLRenderer({ canvas, antialias: !MOVIL, logarithmicDepthBuffer: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, MOVIL ? 1.5 : 1.75));
  r.setSize(innerWidth, innerHeight, false);
  r.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const cielo = new THREE.Color('#9fb7cc');
  scene.background = cielo;
  scene.fog = new THREE.FogExp2('#b9c6cf', 0.000045);
  const cam = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 1, 400000);
  const W = { r, scene, cam, MOVIL, objetivo: new THREE.Vector3(), fotoLista: false, capas: {} };

  // cúpula de cielo con degradado (sin texturas inventadas: solo luz)
  const cup = new THREE.Mesh(new THREE.SphereGeometry(300000, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uArriba: { value: new THREE.Color('#2f5f93') }, uHorizonte: { value: new THREE.Color('#d7dde0') }, uSol: { value: new THREE.Vector3(0.3, 0.6, -0.7).normalize() } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }',
    fragmentShader: `varying vec3 vD; uniform vec3 uArriba, uHorizonte, uSol;
      void main(){ float h = clamp(vD.y, -0.2, 1.0); vec3 c = mix(uHorizonte, uArriba, pow(max(h,0.0), 0.55));
      float s = max(dot(vD, uSol), 0.0); c += vec3(1.0,0.85,0.6) * (pow(s, 700.0) * 2.5 + pow(s, 8.0) * 0.18);
      if (h < 0.0) c = mix(uHorizonte, vec3(0.32,0.34,0.3), clamp(-h*6.0,0.0,1.0));
      gl_FragColor = vec4(c, 1.0); }`
  }));
  cup.renderOrder = -10; scene.add(cup); W.cupula = cup;

  // ---------- teselas fotorrealistas
  const tiles = new TilesRenderer();
  tiles.registerPlugin(new GoogleCloudAuthPlugin({ apiToken: GKEY, autoRefreshToken: true }));
  tiles.registerPlugin(new GLTFExtensionsPlugin({ dracoLoader: new DRACOLoader().setDecoderPath('./draco/') }));
  tiles.setCamera(cam); tiles.setResolutionFromRenderer(cam, r);
  tiles.errorTarget = MOVIL ? 14 : 8;
  const frame = new THREE.Matrix4(); WGS84_ELLIPSOID.getEastNorthUpFrame(SITIO.lat * D2R, SITIO.lon * D2R, frame);
  frame.multiply(new THREE.Matrix4().makeTranslation(0, 0, SITIO.alt + 4));
  const M = new THREE.Matrix4().makeRotationX(-Math.PI / 2).multiply(frame.invert());
  tiles.group.matrixAutoUpdate = false;
  let dy = 0;
  const aplicar = () => { tiles.group.matrix.makeTranslation(0, dy, 0).multiply(M); tiles.group.matrixWorldNeedsUpdate = true; tiles.group.updateMatrixWorld(true); };
  aplicar(); scene.add(tiles.group);
  W.subirFoto = (d) => { dy += d; aplicar(); };
  W.U = { uLuz: { value: 1.0 }, uSat: { value: 1.0 }, uFoco: { value: 0 }, uGris: { value: 0 }, uHueco: { value: 0 }, uHC: { value: new THREE.Vector2(2.8, -2.8) } };
  tiles.addEventListener('load-model', ({ scene: s }) => {
    W.cargadas = (W.cargadas || 0) + 1;
    s.traverse((c) => {
      const m = c.isMesh && c.material; if (!m || !m.map) return;
      m.map.anisotropy = r.capabilities.getMaxAnisotropy(); m.toneMapped = false;
      if (!m.isMeshBasicMaterial) { m.emissiveMap = m.map; m.emissive.setScalar(1); m.color.setScalar(0); m.roughness = 1; m.metalness = 0; }
      m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, W.U);
        sh.vertexShader = 'varying vec3 vWP; uniform float uHueco; uniform vec2 uHC;\n' + sh.vertexShader.replace('#include <project_vertex>', `vec4 wpos = modelMatrix * vec4(transformed, 1.0);
          vWP = wpos.xyz;
          vec4 mvPosition = viewMatrix * wpos; gl_Position = projectionMatrix * mvPosition;`);
        sh.fragmentShader = 'varying vec3 vWP; uniform float uLuz, uSat, uFoco, uGris, uHueco; uniform vec2 uHC;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
          if (uHueco > 0.0) {
            float dH = distance(vWP.xz, uHC);
            if (dH < uHueco * 0.86) discard;
          }
          vec3 c = outgoingLight;
          float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
          c = max(mix(vec3(l), c, uSat * 1.08), 0.0);
          c = pow(c, vec3(1.04)) * vec3(1.03, 1.0, 0.95) * uLuz;
          float d = length(vWP.xz);
          float f = uFoco > 0.0 ? 1.0 - smoothstep(uFoco * 0.6, uFoco, d) : 1.0;
          c = mix(c * 0.45 + vec3(0.02,0.018,0.015), c, f);
          float g = dot(c, vec3(0.299, 0.587, 0.114));
          c = mix(c, vec3(g) * 0.8, uGris);
          outgoingLight = c;
          #include <opaque_fragment>`);
      };
      m.customProgramCacheKey = () => 'namayFoto3'; m.needsUpdate = true;
    });
  });
  tiles.addEventListener('load-error', () => { W.errores = (W.errores || 0) + 1; });
  W.tiles = tiles;

  // el suelo de la foto se calibra a y = 0 en el sitio (percentil bajo de varios rayos: no techos ni copas)
  const rc = new THREE.Raycaster(), abajo = new THREE.Vector3(0, -1, 0);
  W.alturaEn = (x, z) => { rc.set(new THREE.Vector3(x, 4000, z), abajo); const h = rc.intersectObject(tiles.group, true).filter((q) => Math.abs(q.point.y) < 1500); return h.length ? h[0].point.y : null; };
  let calib = 0, tCal = 0;
  function calibrar() {
    const h = [];
    for (let i = 0; i < 25; i++) { const a = (i / 25) * Math.PI * 2, rr = 20 + (i % 5) * 18; const y = W.alturaEn(Math.cos(a) * rr, Math.sin(a) * rr); if (y != null) h.push(y); }
    if (h.length < 8) return false; h.sort((a, b) => a - b); const aj = h[Math.floor(h.length * 0.3)];
    if (Math.abs(aj) > 600) return false; dy -= aj; aplicar(); return true;
  }

  // ---------- luces (para las capas propias)
  scene.add(new THREE.HemisphereLight('#fff8ee', '#3d472e', 1.5));
  const sol = new THREE.DirectionalLight('#ffecd0', 2.4); sol.position.set(300, 500, -200); scene.add(sol);

  // ---------- capa: marcador del sitio (anillo + haz, nada de bolas)
  const marca = new THREE.Group();
  const anillo = new THREE.Mesh(new THREE.RingGeometry(58, 62, 96), new THREE.MeshBasicMaterial({ color: '#f3d9a8', transparent: true, opacity: 0.95, depthTest: false, side: THREE.DoubleSide }));
  anillo.rotation.x = -Math.PI / 2; anillo.renderOrder = 20; marca.add(anillo);
  const anillo2 = anillo.clone(); anillo2.material = anillo.material.clone(); anillo2.material.opacity = 0.5; anillo2.scale.setScalar(1.6); marca.add(anillo2);
  const haz = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 260, 12, 1, true), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
    vertexShader: 'varying float vY; void main(){ vY = position.y / 260.0 + 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying float vY; void main(){ gl_FragColor = vec4(1.0, 0.86, 0.62, (1.0 - vY) * 0.9); }'
  }));
  haz.position.y = 130; haz.renderOrder = 21; marca.add(haz);
  marca.visible = false; scene.add(marca); W.capas.marca = marca;
  W.marcaAnim = (t) => { const k = (t * 0.45) % 1; anillo2.scale.setScalar(1 + k * 2.2); anillo2.material.opacity = 0.55 * (1 - k); };

  // ---------- capa: trayectoria solar real sobre el sitio (21-jun, equinoccio, 21-dic)
  const solar = new THREE.Group(); solar.visible = false; scene.add(solar); W.capas.solar = solar;
  const R = 170;
  const sunPos = (doy, h) => {
    const B = 2 * Math.PI * (doy - 81) / 364, eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
    const solarT = h + (4 * (SITIO.lon + 75) + eot) / 60;
    const d = 23.45 * Math.sin(2 * Math.PI * (284 + doy) / 365) * D2R, phi = SITIO.lat * D2R, H = 15 * (solarT - 12) * D2R;
    const sA = Math.sin(phi) * Math.sin(d) + Math.cos(phi) * Math.cos(d) * Math.cos(H), alt = Math.asin(sA);
    let az = Math.acos(Math.max(-1, Math.min(1, (Math.sin(d) - sA * Math.sin(phi)) / (Math.cos(alt) * Math.cos(phi))))); if (H > 0) az = 2 * Math.PI - az;
    return { alt, az };
  };
  W.sunPos = sunPos;
  const dirSol = (alt, az) => new THREE.Vector3(Math.sin(az) * Math.cos(alt), Math.sin(alt), -Math.cos(az) * Math.cos(alt));
  const arcos = [[172, '#ffb15c', '21 jun'], [80, '#f3ece2', 'Equinoccio'], [355, '#9cc3e6', '21 dic']];
  W.arcos = [];
  for (const [doy, col] of arcos) {
    const pts = []; for (let h = 5.5; h <= 18.5; h += 0.1) { const s = sunPos(doy, h); if (s.alt > -0.02) pts.push(dirSol(s.alt, s.az).multiplyScalar(R)); }
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const ln = new THREE.Line(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.95, depthTest: false }));
    ln.renderOrder = 22; solar.add(ln); W.arcos.push({ ln, n: pts.length });
    for (let h = 6; h <= 18; h++) { const s = sunPos(doy, h); if (s.alt < 0) continue; const p = new THREE.Mesh(new THREE.CircleGeometry(2.4, 16), new THREE.MeshBasicMaterial({ color: col, depthTest: false, side: THREE.DoubleSide })); p.position.copy(dirSol(s.alt, s.az).multiplyScalar(R)); p.renderOrder = 23; p.userData.cara = true; solar.add(p); }
  }
  // brújula en el suelo
  const brj = new THREE.Mesh(new THREE.RingGeometry(R - 1, R + 1, 128), new THREE.MeshBasicMaterial({ color: '#f3ece2', transparent: true, opacity: 0.55, depthTest: false, side: THREE.DoubleSide }));
  brj.rotation.x = -Math.PI / 2; brj.renderOrder = 22; solar.add(brj);
  for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, l = i % 18 === 0 ? 14 : 5; const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(Math.sin(a) * R, 0, -Math.cos(a) * R), new THREE.Vector3(Math.sin(a) * (R - l), 0, -Math.cos(a) * (R - l))]); const ln = new THREE.Line(g, brj.material); ln.renderOrder = 22; solar.add(ln); }
  const astro = new THREE.Mesh(new THREE.SphereGeometry(5, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff1c9', depthTest: false })); astro.renderOrder = 24; solar.add(astro);
  W.solHora = (doy, h) => { const s = sunPos(doy, h); astro.visible = s.alt > 0; astro.position.copy(dirSol(s.alt, s.az).multiplyScalar(R)); return s; };
  W.solHora(80, 10);

  // ---------- capa: competencia (anillos en el suelo según distancia real)
  W.capas.comp = new THREE.Group(); W.capas.comp.visible = false; scene.add(W.capas.comp);
  W.ponerCompetencia = (lista) => {
    for (const c of lista) {
      const [x, z] = geo2xz(c.lat, c.lon);
      const col = c.r >= 4.8 ? '#d9b98f' : '#9aa5a0';
      const m = new THREE.Mesh(new THREE.RingGeometry(55, 75, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, depthTest: false, side: THREE.DoubleSide }));
      m.rotation.x = -Math.PI / 2; m.position.set(x, 0, z); m.renderOrder = 19; m.userData = c; W.capas.comp.add(m);
      const h = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 1, 8, 1, true), haz.material); h.scale.y = 1.2 + (c.nr || 1) * 2.2; h.position.set(x, h.scale.y / 2, z); h.renderOrder = 19; W.capas.comp.add(h);
    }
  };
  // radios de distancia
  for (const km of [2, 5, 10]) { const m = new THREE.Mesh(new THREE.RingGeometry(km * 1000 - 12, km * 1000 + 12, 160), new THREE.MeshBasicMaterial({ color: '#f3ece2', transparent: true, opacity: 0.35, depthTest: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.renderOrder = 18; W.capas.comp.add(m); }

  // ---------- capa: modelo del hotel (Revit) sobre el paisaje real, con revelado por plano de corte
  const corte = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0); W.corte = corte;
  r.localClippingEnabled = true;
  W.capas.modelo = new THREE.Group(); W.capas.modelo.visible = false; scene.add(W.capas.modelo);
  W.cargarModelo = async (base) => {
    const [meta, buf] = await Promise.all([fetch(base + '.json').then((x) => x.json()), fetch(base + '.bin').then((x) => x.arrayBuffer())]);
    const pos = new Float32Array(buf), NT = pos.length / 10;
    const [mn, mx] = meta.bbox, cx = meta.cx ?? (mn[0] + mx[0]) / 2, cy = meta.cy ?? (mn[1] + mx[1]) / 2;
    const z0 = meta.z0 ?? mn[2];
    const cuenta = new Array(meta.mats.length).fill(0);
    for (let t = 0; t < NT; t++) cuenta[pos[t * 10 + 9]]++;
    const bufs = cuenta.map((n) => new Float32Array(n * 9)), k = new Array(meta.mats.length).fill(0);
    for (let t = 0; t < NT; t++) { const s = t * 10, mi = pos[s + 9], a = bufs[mi]; for (let v = 0; v < 3; v++) { const o = k[mi]; a[o] = pos[s + v * 3] - cx; a[o + 1] = pos[s + v * 3 + 2] - z0; a[o + 2] = -(pos[s + v * 3 + 1] - cy); k[mi] += 3; } }
    meta.grupos = meta.mats.map((m, i) => ({ ...m, arr: bufs[i] })).filter((g) => g.arr.length);
    const g = new THREE.Group();
    for (const gr of meta.grupos) {
      const arr = gr.arr;
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(arr, 3)); geo.computeVertexNormals();
      const vidrio = gr.alpha < 0.95;
      const m = new THREE.MeshStandardMaterial({ color: gr.color, roughness: vidrio ? 0.1 : 0.82, metalness: vidrio ? 0.3 : 0, transparent: vidrio, opacity: vidrio ? Math.max(0.25, gr.alpha) : 1, side: THREE.DoubleSide, clippingPlanes: [corte], envMapIntensity: 0.6 });
      const mesh = new THREE.Mesh(geo, m); mesh.castShadow = !vidrio; mesh.receiveShadow = true; mesh.userData.cat = gr.cat; g.add(mesh);
    }
    g.rotation.y = -(meta.norte || 0) * D2R + (meta.giro || 0) * D2R;
    // piscina y deck según la planta (no están modelados en Revit): 14×7 m de agua, girada como en el plano
    const pis = new THREE.Group(); pis.position.set(42, 0.15, 29); pis.rotation.y = 0.68;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(24, 0.3, 12), new THREE.MeshStandardMaterial({ color: '#cbbfae', roughness: 0.9, clippingPlanes: [corte] })); deck.receiveShadow = true; pis.add(deck);
    const agua = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshStandardMaterial({ color: '#2fa3b8', emissive: '#1b7f92', emissiveIntensity: 0.55, roughness: 0.08, metalness: 0.2, clippingPlanes: [corte] }));
    agua.rotation.x = -Math.PI / 2; agua.position.y = 0.17; pis.add(agua);
    const jac = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), agua.material); jac.rotation.x = -Math.PI / 2; jac.position.set(9, 0.17, 2.2); pis.add(jac);
    // la piscina sí está en el modelo de Revit: no se duplica
    // terreno arquitectónico sólido bajo el lote (reemplaza el recorte de fotogrametría: 0 saltos, 0 picos LOD, sombras reales)
    const cvG = document.createElement('canvas'); cvG.width = cvG.height = 512; const gx = cvG.getContext('2d');
    gx.fillStyle = '#47592f'; gx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 32000; i++) { const v = Math.random(); gx.fillStyle = `rgba(${52 + v * 46},${72 + v * 44},${32 + v * 26},${0.16 + Math.random() * 0.22})`; gx.fillRect(Math.random() * 512, Math.random() * 512, 1.5 + Math.random() * 2.5, 1.5 + Math.random() * 4); }
    for (let i = 0; i < 70; i++) { gx.fillStyle = `rgba(${Math.random() < 0.55 ? '32,46,18' : '98,112,52'},0.14)`; gx.beginPath(); gx.arc(Math.random() * 512, Math.random() * 512, 18 + Math.random() * 58, 0, 7); gx.fill(); }
    const txG = new THREE.CanvasTexture(cvG); txG.wrapS = txG.wrapT = THREE.RepeatWrapping; txG.repeat.set(10, 10); txG.colorSpace = THREE.SRGBColorSpace; txG.anisotropy = 8;
    const radSeg = 96, ringSeg = 14, rMax = 66, rFlat = 52;
    const tPos = [], tUv = [], tIdx = [];
    for (let j = 0; j <= ringSeg; j++) {
      const rr = (j / ringSeg) * rMax;
      const y = rr <= rFlat ? -0.14 : -0.14 - Math.pow((rr - rFlat) / (rMax - rFlat), 1.6) * 5.5;
      for (let i = 0; i <= radSeg; i++) {
        const a = (i / radSeg) * Math.PI * 2;
        const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
        tPos.push(x, y, z); tUv.push(x / 18, z / 18);
      }
    }
    for (let j = 0; j < ringSeg; j++) for (let i = 0; i < radSeg; i++) {
      const a = j * (radSeg + 1) + i, b = a + radSeg + 1;
      tIdx.push(a, b, a + 1, a + 1, b, b + 1);
    }
    const geoTer = new THREE.BufferGeometry();
    geoTer.setAttribute('position', new THREE.Float32BufferAttribute(tPos, 3));
    geoTer.setAttribute('uv', new THREE.Float32BufferAttribute(tUv, 2));
    geoTer.setIndex(tIdx); geoTer.computeVertexNormals();
    const terreno = new THREE.Mesh(geoTer, new THREE.MeshStandardMaterial({ map: txG, roughness: 0.96, metalness: 0, clippingPlanes: [corte] }));
    terreno.position.set(2.8, 0, -2.8); terreno.receiveShadow = true; g.add(terreno);
    // plaza circular central (adoquín claro)
    const plaza = new THREE.Mesh(new THREE.CircleGeometry(15.5, 64), new THREE.MeshStandardMaterial({ color: '#b9ad9a', roughness: 0.95, clippingPlanes: [corte] })); plaza.rotation.x = -Math.PI / 2; plaza.position.set(2.8, 0.05, -2.8); plaza.receiveShadow = true; g.add(plaza);
    const fuente = new THREE.Mesh(new THREE.RingGeometry(2.6, 4.2, 48), new THREE.MeshStandardMaterial({ color: '#e8e1d4', roughness: 0.6, clippingPlanes: [corte] })); fuente.rotation.x = -Math.PI / 2; fuente.position.set(2.8, 0.12, -2.8); g.add(fuente);
    W.capas.modelo.add(g); W.modeloMeta = meta; W.modeloCentro = [cx, cy, z0];
    // borde luminoso del corte (anillo de luz que sube con el revelado)
    const alto = mx[2] - z0;
    W.modeloAlto = alto; corte.constant = alto + 1;
    return g;
  };
  // hotel completo exportado de Revit con materiales y texturas reales (reemplaza la envolvente gris)
  W.cargarHotel = async (url) => {
    const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
    const { MeshoptDecoder } = await import('three/examples/jsm/libs/meshopt_decoder.module.js');
    const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url);
    const h = gltf.scene, mats = new Set(), celdas = new Set(), v = new THREE.Vector3();
    h.updateMatrixWorld(true);
    h.traverse((n) => {
      if (!n.isMesh) return; n.castShadow = !n.material.transparent; n.receiveShadow = true;
      const m = n.material; m.side = THREE.DoubleSide; m.shadowSide = THREE.FrontSide; m.clippingPlanes = [corte]; m.envMapIntensity = 0.7;
      if (m.map) { m.map.anisotropy = r.capabilities.getMaxAnisotropy(); m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; }
      m.emissive = new THREE.Color(0xffb36b); m.emissiveIntensity = 0; if (m.transparent) m.depthWrite = false; mats.add(m);
      // huella en planta (celdas de 1,5 m) para no plantar árboles dentro del edificio
      const pa = n.geometry.attributes.position;
      for (let i = 0; i < pa.count; i += 2) { v.fromBufferAttribute(pa, i).applyMatrix4(n.matrixWorld); if (v.y > 0.3 && v.y < 6) celdas.add(Math.round(v.x / 1.5) + ',' + Math.round(v.z / 1.5)); }
    });
    W.huella = (x, z) => { const i = Math.round(x / 1.5), k = Math.round(z / 1.5); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (celdas.has(i + a + ',' + (k + b))) return true; return false; };
    const g = W.capas.modelo.children[0];
    if (g) { g.children.forEach((c) => { if (c.isMesh && c.geometry.type === 'BufferGeometry') c.visible = false; }); g.add(h); } else W.capas.modelo.add(h);
    W.hotel = h; W.hotelMats = [...mats];
    return h;
  };
  // resaltar materiales del hotel (pulso cálido) y bajar el plano de corte para ver adentro
  W.resaltados = [];
  W.resaltar = (re) => { W.resaltados.forEach((m) => (m.emissiveIntensity = 0)); W.resaltados = re && W.hotelMats ? W.hotelMats.filter((m) => re.test(m.name)) : []; };
  W.corteA = (y, dur = 2.2) => { gsap.killTweensOf(corte); gsap.to(corte, { constant: y, duration: dur, ease: 'expo.inOut' }); };
  W.barrido = (a, b) => { gsap.killTweensOf(corte); corte.constant = a; gsap.to(corte, { constant: b, duration: 5, ease: 'sine.inOut', repeat: -1, yoyo: true, repeatDelay: 1.2 }); };
  // etiquetas HTML ancladas a puntos 3D del modelo
  const capaEt = document.createElement('div'); capaEt.id = 'etiquetas'; document.body.appendChild(capaEt);
  W.etiquetas = []; W.etiquetasOn = false;
  W.ponerEtiquetas = (lista) => { // [{t, sub, p:[x,y,z] mundo}]
    capaEt.innerHTML = ''; W.etiquetas = lista.map((e) => { const d = document.createElement('div'); d.className = 'eti'; d.innerHTML = `<i></i><span><b>${e.t}</b>${e.sub ? `<small>${e.sub}</small>` : ''}</span>`; capaEt.appendChild(d); return { ...e, d, v: new THREE.Vector3(...e.p) }; });
  };
  const tmp = new THREE.Vector3();
  W.actualizarEtiquetas = () => {
    capaEt.classList.toggle('on', W.etiquetasOn);
    if (!W.etiquetasOn) return;
    for (const e of W.etiquetas) { tmp.copy(e.v); W.capas.modelo.children[0]?.localToWorld?.(tmp.copy(e.v)); tmp.project(cam); const vis = tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1; e.d.style.opacity = vis ? 1 : 0; e.d.style.transform = `translate(${(tmp.x * 0.5 + 0.5) * innerWidth}px, ${(-tmp.y * 0.5 + 0.5) * innerHeight}px)`; }
  };
  W.revelar = (dur = 3.2) => { corte.constant = -1; gsap.to(corte, { constant: (W.modeloAlto || 20) + 2, duration: dur, ease: 'power2.inOut' }); };
  // sol con sombras para el modelo
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); const sc = sol.shadow.camera; sc.left = sc.bottom = -140; sc.right = sc.top = 140; sc.near = 10; sc.far = 1500; sol.shadow.bias = -0.0005;
  r.shadowMap.enabled = !MOVIL; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.06;

  // ---------- cámara: pos/objetivo con interpolación esférica suave
  const Pc = new THREE.Vector3(0, 9000, 14000), Tc = new THREE.Vector3();
  cam.position.copy(Pc); cam.lookAt(Tc);
  W.estado = { az: 0, el: 40, d: 18000, tx: 0, ty: 0, tz: 0, giro: 0 };
  W.ir = (v, dur = 2.6) => {
    gsap.killTweensOf(W.estado);
    const e = W.estado; let az = v.az ?? e.az; while (az - e.az > 180) az -= 360; while (az - e.az < -180) az += 360;
    gsap.to(e, { az, el: v.el ?? e.el, d: v.d ?? e.d, tx: v.tx ?? 0, ty: v.ty ?? 0, tz: v.tz ?? 0, giro: v.giro ?? 0, duration: dur, ease: 'power2.inOut' });
  };
  // arrastre libre (mirar alrededor en cualquier momento)
  let arr = null;
  canvas.addEventListener('pointerdown', (e) => { arr = { x: e.clientX, y: e.clientY, az: W.estado.az, el: W.estado.el, mov: 0 }; });
  addEventListener('pointermove', (e) => { if (!arr) return; const dx = e.clientX - arr.x, dy = e.clientY - arr.y; arr.mov = Math.abs(dx) + Math.abs(dy); if (arr.mov < 4) return; gsap.killTweensOf(W.estado); W.estado.az = arr.az - dx * 0.25; W.estado.el = Math.max(8, Math.min(88, arr.el + dy * 0.15)); W.arrastrado = true; });
  addEventListener('pointerup', () => { setTimeout(() => (W.arrastrado = false), 30); arr = null; });
  canvas.addEventListener('wheel', (e) => { gsap.killTweensOf(W.estado, 'd'); W.estado.d = Math.max(4, Math.min(60000, W.estado.d * (1 + Math.sign(e.deltaY) * 0.12))); }, { passive: true });

  const reloj = new THREE.Clock();
  let t = 0;
  W.loop = (extra) => {
    const dt = Math.min(reloj.getDelta(), 0.1); t += dt;
    const e = W.estado; e.az += e.giro * dt;
    const az = e.az * D2R, el = e.el * D2R;
    Tc.set(e.tx, e.ty, e.tz);
    cam.position.set(Tc.x + Math.sin(az) * Math.cos(el) * e.d, Tc.y + Math.sin(el) * e.d, Tc.z + Math.cos(az) * Math.cos(el) * e.d);
    scene.fog.density = 0.000045 * Math.min(1, 2500 / e.d);
    cam.lookAt(Tc); cam.near = Math.max(0.5, e.d / 2000); cam.far = Math.max(60000, e.d * 30); cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    tiles.setResolutionFromRenderer(cam, r); tiles.update();
    tCal += dt; if (calib < 1 && !W.claro && tCal > 1.8) { if (calibrar()) { calib = 1; W.fotoLista = true; W.calibN = calib; } tCal = 0; }
    W.marcaAnim(t); W.actualizarEtiquetas();
    if (W.resaltados.length) { const p = 0.5 + 0.5 * Math.sin(t * 2.6); W.resaltados.forEach((m) => (m.emissiveIntensity = 0.1 + p * 0.25)); }
    if (W.vientoArboles) W.vientoArboles.value = t;
    if (W.piscina && W.fotoLista && (W._asentar = (W._asentar || 0) - dt) <= 0) { W._asentar = 2; const v = new THREE.Vector3(42, 0, 29).applyMatrix4(W.capas.modelo.children[0].matrixWorld); const y = W.alturaEn(v.x, v.z); if (y != null && Math.abs(y) < 40) W.piscina.position.y = y + 0.3; }
    extra && extra(dt, t);
    r.render(scene, cam);
  };
  addEventListener('resize', () => { r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); });
  W.atribucion = () => { const a = tiles.getAttributions?.() || []; return a.filter((x) => x.type === 'string').map((x) => x.value).join(' · '); };
  return W;
}
