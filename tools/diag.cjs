const puppeteer = require('C:/Users/aleja/Documents/BACOHLF/node_modules/puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); await p.setViewport({ width: 1600, height: 900 });
  p.on('console', m => { const t = m.text(); if (/error|warn|ERROR/i.test(m.type() + t)) console.log('[' + m.type() + ']', t.slice(0, 300)); });
  p.on('pageerror', e => console.log('[pageerror]', e.message));
  await p.goto('http://localhost:4340/#6', { waitUntil: 'load' });
  for (let k = 0; k < 4; k++) { await new Promise(r => setTimeout(r, 5000)); console.log(JSON.stringify(await p.evaluate(() => ({ t: Math.round(performance.now() / 1000), cal: W.calibN, foto: W.fotoLista, claro: W.claro, cargadas: W.cargadas, hueco: W.U.uHueco.value })))); }
  await p.screenshot({ path: 'raw/cap/diag.png' }); await b.close();
})();
