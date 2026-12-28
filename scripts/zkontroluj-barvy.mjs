// Kontrola barev šablon životopisu: každý text musí mít proti své ploše kontrast aspoň 4,5 : 1, a to u všech políček palety i všech poloh posuvníku.
// Použití: node scripts/zkontroluj-barvy.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const esbuild = require(require.resolve('esbuild', { paths: [require.resolve('astro/package.json')] }));
const { outputFiles } = await esbuild.build({ entryPoints: [new URL('../src/scripts/prihlaska/barvy.ts', import.meta.url).pathname], bundle: true, format: 'esm', write: false });
const { PALETA, odstiny, kontrast } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`);
let chyb = 0, nejmin = 99;
for (const [i, [jmeno]] of PALETA.entries()) for (let sv = 0; sv <= 100; sv++) {
  const c = odstiny([i, sv]);
  const dvojice = { 'písmo na ploše': [c.n, c.a], 'slabší písmo na ploše': [c.m, c.a], 'nadpis na bílé': [c.t, '#ffffff'], 'nadpis na světlé': [c.t, c.p], 'velké písmo na bílé': [c.v, '#ffffff'], 'drobnosti na bílé': [c.s, '#ffffff'], 'drobnosti na světlé': [c.s, c.p], 'šedá na světlé': ['#565d66', c.p] };
  for (const [n, [a, b]] of Object.entries(dvojice)) { const k = kontrast(a, b); nejmin = Math.min(nejmin, k); if (k < 4.5) { chyb++; if (chyb < 30) console.log(`${jmeno} ${sv}: ${n} jen ${k.toFixed(2)}`); } }
}
console.log(chyb ? `Málo čitelných dvojic: ${chyb}` : `Všechny barvy jsou čitelné, nejnižší kontrast ${nejmin.toFixed(2)}.`);
process.exitCode = chyb ? 1 : 0;
