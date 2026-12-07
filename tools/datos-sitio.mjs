// Datos reales del entorno: rutas OSRM desde ciudades emisoras + POIs OSM (Overpass) en 12 km
import fs from 'fs';
const S = [4.932766, -74.446546];
const ORIG = {
  'Bogotá (Pl. Bolívar)': [4.5981, -74.0760], 'Bogotá (Calle 80 / Autopista Medellín)': [4.6950, -74.0840],
  'Facatativá': [4.8136, -74.3545], 'Villeta': [5.0127, -74.4706], 'Albán (casco urbano)': [4.8783, -74.4386],
  'Sasaima': [4.9650, -74.4350], 'Medellín': [6.2442, -75.5812]
};
const out = { rutas: {}, pois: [] };
for (const [k, [la, lo]] of Object.entries(ORIG)) {
  try {
    const r = await (await fetch(`https://router.project-osrm.org/route/v1/driving/${lo},${la};${S[1]},${S[0]}?overview=simplified&geometries=geojson`)).json();
    const ro = r.routes[0];
    out.rutas[k] = { km: +(ro.distance / 1000).toFixed(1), min: Math.round(ro.duration / 60), geo: ro.geometry.coordinates.map(([x, y]) => [+y.toFixed(5), +x.toFixed(5)]) };
    console.log(k, out.rutas[k].km, 'km', out.rutas[k].min, 'min');
  } catch (e) { console.log('ruta falla', k, e.message); }
}
const q = `[out:json][timeout:60];(
 nwr(around:12000,${S[0]},${S[1]})[tourism~"hotel|guest_house|chalet|motel|hostel|camp_site|attraction|viewpoint"];
 nwr(around:12000,${S[0]},${S[1]})[leisure~"water_park|park|nature_reserve"];
 nwr(around:12000,${S[0]},${S[1]})[place~"town|village"];
 nwr(around:3000,${S[0]},${S[1]})[waterway~"river|stream"][name];
);out center tags;`;
try {
  const r = await (await fetch('https://overpass.kumi.systems/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'User-Agent': 'presentacion-arq/1.0' } })).json();
  out.pois = r.elements.map(e => ({ n: e.tags.name || '', t: e.tags.tourism || e.tags.leisure || e.tags.place || e.tags.waterway, lat: e.lat ?? e.center?.lat, lon: e.lon ?? e.center?.lon })).filter(p => p.lat);
  console.log('pois', out.pois.length); out.pois.forEach(p => console.log(' ', p.t, p.n));
} catch (e) { console.log('overpass falla', e.message); }
fs.writeFileSync('public/data/entorno.json', JSON.stringify(out));
