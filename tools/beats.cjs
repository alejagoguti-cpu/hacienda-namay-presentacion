// node tools/beats.cjs <dir> 1,5,9 [w h]  → capturas de beats (1-index)
const puppeteer = require('C:/Users/aleja/Documents/BACOHLF/node_modules/puppeteer-core');
(async () => {
  const [dir, lista, w = '1600', h = '900', base = 'http://localhost:4340/'] = process.argv.slice(2);
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); await p.setViewport({ width: +w, height: +h });
  p.on('pageerror', e => console.log('[pageerror]', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('[err]', m.text().slice(0, 200)); });
  await p.goto(base + '#1', { waitUntil: 'load', timeout: 90000 });
  await new Promise(r => setTimeout(r, 14000));
  for (const n of lista.split(',')) {
    await p.evaluate((n) => { location.hash = '#' + n; }, n);
    await p.evaluate((n) => { const ev = new KeyboardEvent('keydown', { key: 'Home' }); }, n);
    await p.evaluate((n) => window.__ir && window.__ir(n - 1), +n);
    await new Promise(r => setTimeout(r, 4500));
    await p.screenshot({ path: `${dir}/b${n}.png` });
    console.log('ok', n);
  }
  await b.close();
})();
