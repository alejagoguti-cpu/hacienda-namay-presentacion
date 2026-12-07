const puppeteer = require('C:/Users/aleja/Documents/BACOHLF/node_modules/puppeteer-core');
const fs = require('fs');
const TEX = ['HAB-01','HAB-02','HAB-07','HAB-08','HAB-06','HAB-04','Persiana enrollable de bambú','BAN-03','BAN-02','REC-04','REC-01','REC-02','REC-06'];
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new', protocolTimeout: 1800000 });
  const p = await b.newPage();
  p.on('console', m => console.log('[c]', m.text().slice(0, 200))); p.on('pageerror', e => console.log('[err]', e.message));
  const solo = process.argv[2] ? '&solo=' + process.argv[2] : '';
  await p.goto('http://localhost:4340/tools/separar.html?tex=' + encodeURIComponent(JSON.stringify(TEX)) + solo, { waitUntil: 'load' });
  let last = '';
  for (let t = 0; t < 1500; t++) { const i = await p.evaluate(() => window.__info); if (i && i.estado !== last) { last = i.estado; console.log(last); } if (i && i.estado === 'listo') break; await new Promise(r => setTimeout(r, 1000)); }
  const res = await p.evaluate(() => window.__res);
  fs.mkdirSync('raw/capas', { recursive: true });
  const meta = {};
  for (const [id, L] of Object.entries(res || {})) { meta[id] = L.map(c => ({ i: c.i, b: c.b })); for (const c of L) fs.writeFileSync(`raw/capas/${id}-${c.i}.png`, Buffer.from(c.png.split(',')[1], 'base64')); }
  fs.writeFileSync('raw/capas/meta.json', JSON.stringify(meta));
  await b.close();
})();
