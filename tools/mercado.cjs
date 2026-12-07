const d=require('../raw/maps-info.json');const fs=require('fs');const o=require('../public/data/mercado.json');
const P={};for(const c of d.cercanos){const p=c.txt.match(/\$\s*(\d+)\s*k/);if(p)P[c.n]=+p[1];}
o.comp.forEach(c=>c.precio=P[c.n]||null);fs.writeFileSync('public/data/mercado.json',JSON.stringify(o));
const pr=o.comp.filter(c=>c.precio);console.log(pr.map(c=>c.n+' '+c.precio).join('\n'));
