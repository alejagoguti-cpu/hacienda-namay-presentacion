// Lámina del presupuesto de la habitación sencilla (alcoba 05 y baño).
window.mostrarFasesNamay = function () {
  const capa = document.getElementById('tj');
  if (capa.querySelector('[data-id="fases-obra"]')) return;
  const lamina = document.createElement('section');
  lamina.dataset.id = 'fases-obra';
  lamina.className = 'fases-namay';
  lamina.setAttribute('aria-labelledby', 'fases-titulo');
  lamina.innerHTML = `
    <header class="fases-cabecera">
      <div><p class="fases-kicker">Habitación sencilla · Alcoba 05 y baño</p><h2 id="fases-titulo">Fases de ejecución</h2></div>
      <div class="fases-total"><span>Presupuesto total · AIU incluido</span><strong>$45.925.702 <small>COP</small></strong></div>
    </header>
    <ol class="fases-plan">
      <li>
        <p class="fases-kicker">Fase 1</p><h3>Preparar la obra</h3>
        <p>Protección del área, desmontes y retiro inicial de escombros.</p>
        <footer><strong>50%</strong><span>Anticipo · Inicio</span></footer>
      </li>
      <li>
        <p class="fases-kicker">Fase 2</p><h3>Ejecutar la renovación</h3>
        <p>Adecuación de redes, acabados en alcoba y baño, cielo raso y celosías.</p>
        <footer><strong>25%</strong><span>A los 15 días del anticipo</span></footer>
      </li>
      <li>
        <p class="fases-kicker">Fase 3</p><h3>Equipar y entregar</h3>
        <p>Mobiliario, luminarias, aparatos sanitarios, remates y aseo final.</p>
        <footer><strong>25%</strong><span>Contra entrega</span></footer>
      </li>
    </ol>
    <p class="fases-plazo"><strong>30 días hábiles</strong> de ejecución desde el desembolso del anticipo.</p>`;
  capa.appendChild(lamina);
};
