import fs from 'fs';
const R = JSON.parse(fs.readFileSync('raw/rondas.json'));
const PG = { 1: 'PBxZh4tGq02sK2Cx', 2: 'PBHzT7dfKTG2x1vG', 3: 'PBzdKQCpVPvw7DSn' };
const r = +process.argv[2]; // 0..5, 6 = restaurar
const out = {};
for (const p of ['1', '2', '3']) {
  const D = R[p], ids = k => D.obj[k].ids;
  const vis = new Set((D.rondas[r] || []).flatMap(ids));
  const prev = new Set(r > 0 ? (D.rondas[r - 1] || []).flatMap(ids) : []);
  const ops = [];
  const op = (id, o) => ops.push({ type: 'update_opacity', locator_id: PG[p] + '-' + id, opacity: o });
  if (r === 6) { D.todos.forEach(id => op(id, 1)); D.otros.forEach(id => op(id, 1)); }
  else if (r === 0) { D.todos.forEach(id => { if (!vis.has(id)) op(id, 0); }); D.otros.forEach(id => op(id, 0)); }
  else { prev.forEach(id => { if (!vis.has(id)) op(id, 0); }); vis.forEach(id => { if (!prev.has(id)) op(id, 1); }); }
  out[p] = ops;
}
console.log(JSON.stringify(out));
