// Ajustes del recorrido de guion.html. El modelo conserva su cota de proyecto.
window.ajustarRecorridoNamay = function (mundo) {
  const { r, cam, tiles, capas, U, scene, cupula } = mundo;
  const cieloOriginal = scene.background;
  const fondoGuion = cieloOriginal.clone().set('#1c211a');
  let claroOriginal, ultimoCuadro = null;
  mundo.enfoqueGuion = false;
  mundo.enfocarGuion = (activo) => {
    if (activo === mundo.enfoqueGuion) return;
    mundo.enfoqueGuion = activo;
    ultimoCuadro = null;
    document.body.classList.toggle('guion-enfoque', activo);
    tiles.group.visible = !activo;
    cupula.visible = !activo;
    scene.background = activo ? fondoGuion : cieloOriginal;
    if (activo) {
      claroOriginal = mundo.claro;
      mundo.claro = true; // Pausa los rayos de calibración mientras el paisaje está oculto.
    } else {
      mundo.claro = claroOriginal;
    }
    const arboles = capas.modelo.getObjectByName('arboles');
    if (arboles) arboles.visible = !activo;
    mundo.actSombra();
  };

  const moverCamara = mundo.ir;
  mundo.ir = (vista, duracion) => moverCamara(vista, mundo.enfoqueGuion ? 0 : duracion);
  // Reduce la resolución interna solo si el equipo pierde cuadros de forma sostenida.
  const escalaMaxima = Math.min(window.devicePixelRatio || 1, mundo.MOVIL ? 0.9 : 1);
  let escala = escalaMaxima;
  let anterior = 0, cuadros = 0, tiempo = 0, muestrasLentas = 0;
  function ajustarResolucion() {
    r.setPixelRatio(escala);
    tiles.setResolutionFromRenderer(cam, r);
  }
  ajustarResolucion();
  scene.traverse((objeto) => {
    if (objeto.isDirectionalLight && objeto.castShadow) objeto.shadow.mapSize.set(768, 768);
  });
  // El plano de corte no necesita regenerar las sombras en cada cuadro.
  const actualizarSombra = mundo.actSombra;
  let ultimaSombra = -Infinity, sombraPendiente;
  mundo.actSombra = () => {
    const ahora = performance.now();
    const restante = 140 - (ahora - ultimaSombra);
    if (restante <= 0) {
      clearTimeout(sombraPendiente);
      sombraPendiente = undefined;
      ultimaSombra = ahora;
      actualizarSombra();
    } else if (sombraPendiente === undefined) {
      sombraPendiente = setTimeout(() => {
        sombraPendiente = undefined;
        ultimaSombra = performance.now();
        actualizarSombra();
      }, restante);
    }
  };
  function ajustarSegunCuadros() {
    const ahora = performance.now();
    const intervalo = anterior ? ahora - anterior : 0;
    anterior = ahora;
    if (intervalo <= 0 || intervalo > 250) return;
    tiempo += intervalo;
    cuadros++;
    if (tiempo < 1250) return;
    muestrasLentas = tiempo / cuadros > 26 ? muestrasLentas + 1 : 0;
    if (muestrasLentas >= 2 && escala > 0.65) {
      escala = Math.max(0.65, escala - 0.15);
      ajustarResolucion();
      muestrasLentas = 0;
    }
    tiempo = cuadros = 0;
  }
  document.addEventListener('visibilitychange', () => {
    anterior = tiempo = cuadros = muestrasLentas = 0;
  });
  window.addEventListener('resize', ajustarResolucion);

  const actualizarTeselas = tiles.update.bind(tiles);
  let ultimaActualizacion = -Infinity;
  tiles.update = () => {
    if (mundo.enfoqueGuion) return;
    const ahora = performance.now();
    if (ahora - ultimaActualizacion < (mundo.MOVIL ? 85 : 55)) return;
    ultimaActualizacion = ahora;
    actualizarTeselas();
  };
  tiles.errorTarget = mundo.MOVIL ? 24 : 16;

  // El suelo propio cubre el centro del claro y se difumina hacia la fotogrametría.
  // Recortar solo los fragmentos que invaden la plataforma preserva el relieve exterior.
  const radio = { value: 0 };
  const materiales = new WeakSet();
  tiles.addEventListener('load-model', ({ scene }) => {
    scene.traverse((objeto) => {
      const material = objeto.isMesh && objeto.material;
      if (!material?.map || materiales.has(material)) return;
      materiales.add(material);
      const compilar = material.onBeforeCompile;
      const clave = material.customProgramCacheKey.bind(material);
      material.onBeforeCompile = function (shader, renderer) {
        compilar.call(this, shader, renderer);
        shader.uniforms.uRadioPlataforma = radio;
        shader.fragmentShader = 'uniform float uRadioPlataforma;\n' +
          shader.fragmentShader.replace('#include <opaque_fragment>', `
            if (uRadioPlataforma > 0.0 && vWP.y > -0.14 &&
                distance(vWP.xz, uHC) < uRadioPlataforma) discard;
            #include <opaque_fragment>`);
      };
      material.customProgramCacheKey = () => clave() + ':plataforma-namay';
      material.needsUpdate = true;
    });
  });

  const renderizar = mundo.loop;
  mundo.loop = (extra) => {
    radio.value = capas.modelo.visible && mundo.corte.constant > -0.14
      ? Math.min(U.uHueco.value, 51) : 0;
    if (!mundo.enfoqueGuion) {
      if (!document.hidden && !mundo.pausado && !mundo.bajoConsumo) ajustarSegunCuadros();
      renderizar(extra);
      return;
    }
    // Solo repinta si aparece la geometría o cambia el tamaño de pantalla.
    if (document.hidden || mundo.pausado) return;
    const estado = mundo.hotel || capas.modelo.children[0] || null;
    const { width, height } = r.domElement;
    if (ultimoCuadro?.estado === estado && ultimoCuadro.width === width && ultimoCuadro.height === height) return;
    renderizar(extra);
    ultimoCuadro = { estado, width, height };
  };
};
