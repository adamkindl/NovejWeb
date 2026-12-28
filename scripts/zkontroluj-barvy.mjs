// Kontrola barev šablon životopisu: každý text musí mít proti své ploše kontrast aspoň 4,5 : 1. Použití: node scripts/zkontroluj-barvy.mjs
import fs from 'node:fs';
const css = fs.readFileSync(new URL('../src/styles/zivotopis.css', import.meta.url), 'utf8');
const jas = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
const kontrast = (a, b) => { const [x, y] = [jas(a), jas(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
let chyb = 0;
for (const [, jmeno, telo] of css.matchAll(/^\.cv(\.b\d)? \{ (--t:.*?) \}/gm)) {
  const c = Object.fromEntries([...telo.matchAll(/--(\w): (#\w{6})/g)].map((m) => [m[1], m[2]]));
  const dvojice = { 'tmavá na bílé': [c.t, '#ffffff'], 'tmavá na světlé': [c.t, c.p], 'střední na bílé': [c.s, '#ffffff'], 'střední na světlé': [c.s, c.p], 'světlá na tmavé': [c.m, c.t], 'šedá na světlé': ['#565d66', c.p] };
  for (const [n, [a, b]] of Object.entries(dvojice)) { const k = kontrast(a, b); if (k < 4.5) { chyb++; console.log(`${jmeno ?? '.b0'}: ${n} jen ${k.toFixed(2)}`); } }
}
console.log(chyb ? `Málo čitelných dvojic: ${chyb}` : 'Všechny barvy jsou čitelné.');
process.exitCode = chyb ? 1 : 0;
