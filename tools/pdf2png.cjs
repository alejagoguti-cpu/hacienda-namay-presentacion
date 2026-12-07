// node tools/pdf2png.cjs <pdf> <outPrefix> <ancho>  → outPrefix-1.jpg, -2.jpg ...
const puppeteer = require('C:/Users/aleja/Documents/BACOHLF/node_modules/puppeteer-core');
const fs = require('fs');
const [pdf, out, ancho = '2880'] = process.argv.slice(2);
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new' });
  const p = await b.newPage();
  await p.setContent('<html><body></body></html>');
  await p.addScriptTag({ url: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js' });
  const b64 = fs.readFileSync(pdf).toString('base64');
  const pages = await p.evaluate(async (b64, ancho) => {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const doc = await pdfjsLib.getDocument({ data: bin }).promise;
    const res = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const pg = await doc.getPage(i); const v0 = pg.getViewport({ scale: 1 });
      const v = pg.getViewport({ scale: ancho / v0.width });
      const c = document.createElement('canvas'); c.width = v.width; c.height = v.height;
      const cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, c.width, c.height); await pg.render({ canvasContext: cx, viewport: v, background: 'white' }).promise;
      res.push(c.toDataURL('image/jpeg', 0.88));
    }
    return res;
  }, b64, +ancho);
  pages.forEach((d, i) => fs.writeFileSync(`${out}-${i + 1}.jpg`, Buffer.from(d.split(',')[1], 'base64')));
  console.log(pages.length, 'páginas');
  await b.close();
})();
