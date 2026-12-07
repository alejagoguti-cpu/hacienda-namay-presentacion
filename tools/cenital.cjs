const puppeteer = require('C:/Users/aleja/Documents/BACOHLF/node_modules/puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); await p.setViewport({ width: 1200, height: 1200 });
  await p.goto('http://localhost:4340/#6', { waitUntil: 'load' }); await new Promise(r => setTimeout(r, 15000));
  const info = await p.evaluate(() => { W.ir({ az: 0, el: 89.9, d: 110, giro: 0 }, 0.01); document.querySelector('#capa').style.display = 'none'; const g = W.capas.modelo.children[0]; let a=[1e9,1e9,1e9,-1e9,-1e9,-1e9]; g.children.forEach(m => { m.geometry.computeBoundingBox(); const q=m.geometry.boundingBox; a=[Math.min(a[0],q.min.x),Math.min(a[1],q.min.y),Math.min(a[2],q.min.z),Math.max(a[3],q.max.x),Math.max(a[4],q.max.y),Math.max(a[5],q.max.z)]; }); return a; });
  console.log(JSON.stringify(info));
  await new Promise(r => setTimeout(r, 5000)); await p.screenshot({ path: 'raw/cap/cenital.png' }); await b.close();
})();
