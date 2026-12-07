// Ficha de Hacienda Namay (calificación, reseñas) + alojamientos cercanos (competencia) desde Google Maps
const puppeteer = require('C:/Users/aleja/Documents/BACOHLF/node_modules/puppeteer-core');
const fs = require('fs');
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new', args: ['--lang=es-CO'] });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 1000 });
  const out = {};
  await p.goto('https://www.google.com/maps/place/HACIENDA+NAMAY/@4.9326916,-74.4464493,17z/data=!4m6!3m5!1s0x8e409d0021d5ae73:0x99a0bdaacd808e3b!8m2!3d4.9326916!4d-74.4464493!16s%2Fg%2F11yh21qh6_?hl=es', { waitUntil: 'networkidle2', timeout: 60000 });
  await wait(3000);
  out.ficha = await p.evaluate(() => {
    const t = s => document.querySelector(s)?.textContent?.trim() || '';
    const main = document.querySelector('div[role="main"]');
    return { nombre: t('h1'), texto: main ? main.innerText.slice(0, 3000) : '' };
  });
  // pestaña reseñas
  const ok = await p.evaluate(() => { const b = [...document.querySelectorAll('button[role="tab"]')].find(x => /Reseñas|Opiniones/i.test(x.textContent)); if (b) { b.click(); return true } return false; });
  await wait(3500);
  for (let i = 0; i < 12; i++) { await p.evaluate(() => { document.querySelectorAll('div[role="main"] div').forEach(d => { if (d.scrollHeight > d.clientHeight + 200 && d.clientHeight > 300) d.scrollTop = d.scrollHeight; }); }); await wait(900); }
  await p.evaluate(() => document.querySelectorAll('button[aria-label="Ver más"], button.w8nwRe').forEach(b => b.click()));
  await wait(800);
  out.resenas = await p.evaluate(() => [...document.querySelectorAll('div[data-review-id]')].map(r => ({
    estrellas: r.querySelector('[role="img"][aria-label*="estrella"]')?.getAttribute('aria-label') || '',
    cuando: r.querySelector('.rsqaWe')?.textContent || '',
    texto: (r.querySelector('.wiI7pd')?.textContent || '').trim()
  })).filter((x, i, a) => x.texto && a.findIndex(y => y.texto === x.texto) === i));
  console.log('tab', ok, 'reseñas', out.resenas.length);
  await p.screenshot({ path: 'raw/maps-resenas.png' });
  // competencia
  await p.goto('https://www.google.com/maps/search/hoteles+y+fincas/@4.9327,-74.4465,12z?hl=es', { waitUntil: 'networkidle2', timeout: 60000 });
  await wait(4000);
  for (let i = 0; i < 6; i++) { await p.evaluate(() => { const f = document.querySelector('div[role="feed"]'); if (f) f.scrollTop = f.scrollHeight; }); await wait(1200); }
  out.cercanos = await p.evaluate(() => [...document.querySelectorAll('div[role="feed"] > div')].map(d => {
    const a = d.querySelector('a[href*="/maps/place/"]'); if (!a) return null;
    const m = a.href.match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/);
    return { n: a.getAttribute('aria-label'), lat: m ? +m[1] : null, lon: m ? +m[2] : null, txt: d.innerText.replace(/\n+/g, ' | ').slice(0, 220) };
  }).filter(Boolean));
  console.log('cercanos', out.cercanos.length);
  fs.writeFileSync('raw/maps-info.json', JSON.stringify(out, null, 1));
  await b.close();
})();
