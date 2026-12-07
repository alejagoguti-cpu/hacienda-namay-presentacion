// Recolecta URLs de fotos de la ficha de Google Maps de Hacienda Namay
const puppeteer = require('C:/Users/aleja/Documents/BACOHLF/node_modules/puppeteer-core');
const fs = require('fs');
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new', args: ['--lang=es-CO', '--window-size=1400,900'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1400, height: 900 });
  const urls = new Set();
  p.on('response', r => { const u = r.url(); if (/googleusercontent\.com\/(grass-cs|p|gps-cs|geougc)/.test(u)) urls.add(u.split('=')[0]); });
  await p.goto('https://www.google.com/maps/place/HACIENDA+NAMAY/@4.9326916,-74.4464493,17z/data=!4m6!3m5!1s0x8e409d0021d5ae73:0x99a0bdaacd808e3b!8m2!3d4.9326916!4d-74.4464493!16s%2Fg%2F11yh21qh6_?hl=es', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 4000));
  await p.screenshot({ path: process.argv[2] + '/maps1.png' });
  // abrir galería de fotos
  const clicked = await p.evaluate(() => {
    const el = [...document.querySelectorAll('button')].find(x => /foto/i.test(x.getAttribute('aria-label') || '') || /Fotos/i.test(x.textContent));
    if (el) { el.click(); return el.getAttribute('aria-label') || el.textContent; } return null;
  });
  console.log('click', clicked);
  await new Promise(r => setTimeout(r, 5000));
  for (let i = 0; i < 25; i++) {
    await p.evaluate(() => { document.querySelectorAll('div[role="main"] *').forEach(d => { if (d.scrollHeight > d.clientHeight + 50) d.scrollTop += 1500; }); });
    await new Promise(r => setTimeout(r, 900));
  }
  await p.screenshot({ path: process.argv[2] + '/maps2.png' });
  const fromDom = await p.evaluate(() => [...document.querySelectorAll('[style*="googleusercontent"], img[src*="googleusercontent"]')].map(e => (e.src || e.style.backgroundImage.replace(/^url\("?|"?\)$/g, ''))));
  fromDom.forEach(u => urls.add(u.split('=')[0]));
  const list = [...urls].filter(u => !/\/a\/|\/a-\//.test(u));
  fs.writeFileSync(process.argv[2] + '/urls.json', JSON.stringify(list, null, 1));
  console.log(list.length);
  await b.close();
})();
