// node tools/cap.cjs <url> <png> [espera_s] [w] [h]
const puppeteer = require('C:/Users/aleja/Documents/BACOHLF/node_modules/puppeteer-core');
(async () => {
  const [url, png, esp = '25', w = '1600', h = '900'] = process.argv.slice(2);
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); await p.setViewport({ width: +w, height: +h });
  p.on('console', m => { if (/error|warn/i.test(m.type())) console.log('[' + m.type() + ']', m.text().slice(0, 200)); });
  p.on('pageerror', e => console.log('[pageerror]', e.message));
  await p.goto(url, { waitUntil: 'load', timeout: 90000 });
  await new Promise(r => setTimeout(r, +esp * 1000));
  const info = await p.evaluate(() => window.W ? { cargadas: W.cargadas, errores: W.errores, foto: W.fotoLista } : (window.__info || {}));
  console.log(JSON.stringify(info));
  await p.screenshot({ path: png });
  await b.close();
})();
