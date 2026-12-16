// Vygeneruje src/data/switzerlandMap.json: zjednodušené obrysy 26 regionů (a větší jezera).
// Zdroj: balíček swiss-maps (Interactive Things, BSD-3-Clause), data swisstopo. Čísla regionů jsou úřední číslování BFS (1 = ZH … 26 = JU).
// Použití (mimo projekt, v prázdné složce): npm i swiss-maps@4.7.0 topojson-client topojson-simplify d3-geo
//   a pak spustit tento skript ze složky, kde jsou nainstalované. Výstup zkopírovat do src/data/.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const topo = require('topojson-client');
const simp = require('topojson-simplify');
const d3 = require('d3-geo');
let t = require('./node_modules/swiss-maps/2026/ch-combined.json');
// Zjednodušení geometrie (sdílené hranice zůstanou sdílené, mezi kantony nevzniknou mezery).
t = simp.presimplify(t);
const minW = simp.quantile(t, 0.55);
t = simp.simplify(t, minW);

const CODES = {1:'ZH',2:'BE',3:'LU',4:'UR',5:'SZ',6:'OW',7:'NW',8:'GL',9:'ZG',10:'FR',11:'SO',12:'BS',13:'BL',14:'SH',15:'AR',16:'AI',17:'SG',18:'GR',19:'AG',20:'TG',21:'TI',22:'VD',23:'VS',24:'NE',25:'GE',26:'JU'};
const country = topo.feature(t, t.objects.country);
const W = 640;
const proj = d3.geoMercator().fitWidth(W, country);
const path = d3.geoPath(proj).digits(1);
const [[x0, y0], [x1, y1]] = path.bounds(country);
const H = Math.ceil(y1) + 2;
const cantons = {};
for (const f of topo.feature(t, t.objects.cantons).features) {
  const code = CODES[f.id];
  if (!code) throw new Error('Neznámé id ' + f.id);
  const [cx, cy] = path.centroid(f);
  cantons[code] = { d: path(f), cx: +cx.toFixed(1), cy: +cy.toFixed(1), area: Math.round(path.area(f)) };
}
// Větší jezera (nad 60 px² plochy v mapě), od největšího. Kreslí se přes regiony barvou pozadí.
const lakes = topo.feature(t, t.objects.lakes).features
  .map((f) => ({ d: path(f), area: Math.round(path.area(f)) }))
  .filter((l) => l.area > 60)
  .sort((a, b) => b.area - a.area)
  .map((l) => l.d);
const out = { lakes, viewBox: `0 0 ${W} ${H}`, width: W, height: H, cantons, source: 'swisstopo přes interactivethings/swiss-maps (BSD-3-Clause), zjednodušeno; jen větší jezera' };
writeFileSync('map.json', JSON.stringify(out));
console.log('codes', Object.keys(cantons).length, 'bytes', JSON.stringify(out).length, 'H', H);
console.log(Object.entries(cantons).map(([k, v]) => `${k}:${v.area}`).join(' '));
