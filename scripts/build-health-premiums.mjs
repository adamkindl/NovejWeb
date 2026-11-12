// Převod oficiální tabulky BAG „Kantonale monatliche Durchschnittsprämien" na src/data/healthPremiums.json.
//
// Postup (každý rok na podzim, po zveřejnění prémií na další rok):
//   1. Z https://www.bag.admin.ch/de/krankenversicherung-praemienvergleich stáhni PDF
//      „Kantonale monatliche Durchschnittsprämien 2026/2027 … für Erwachsene mit Franchise 300 … und Unfall".
//   2. pdftotext -layout tabulka.pdf tabulka.txt
//   3. node scripts/build-health-premiums.mjs tabulka.txt 2026 2027 2026-09-29
//      (rok sloupce vlevo, rok sloupce vpravo, datum zveřejnění BAG)
import { readFileSync, writeFileSync } from 'node:fs';

const [file, yearA, yearB, publishedOn] = process.argv.slice(2);
if (!file || !yearA || !yearB || !publishedOn) {
  console.error('Použití: node scripts/build-health-premiums.mjs <tabulka.txt> <rok1> <rok2> <datum zveřejnění RRRR-MM-DD>');
  process.exit(1);
}

const CANTONS = ['AG','AI','AR','BE','BL','BS','FR','GE','GL','GR','JU','LU','NE','NW','OW','SG','SH','SO','SZ','TG','TI','UR','VD','VS','ZG','ZH'];
const out = { [yearA]: { adult: {}, young: {} }, [yearB]: { adult: {}, young: {} } };
const num = '(\\d{2,3}\\.\\d)';

for (const line of readFileSync(file, 'utf8').split('\n')) {
  const m = line.trim().match(/^([A-Z]{2})\s+(.*?)\s+\1$/);
  if (!m || !CANTONS.includes(m[1])) continue;
  const n = m[2].split(/\s+/).map(Number);
  // sloupce: dospělí rok1, rok2, změna CHF, změna %, mladí dospělí rok1, rok2, změna CHF, změna %, děti …
  if (n.length < 12 || n.some((x) => !Number.isFinite(x))) throw new Error(`Nečekaný řádek: ${line}`);
  const [a1, a2, aChg, , y1, y2, yChg] = n;
  // Kontrola: změna musí odpovídat rozdílu (zaokrouhlení na 0,1 CHF).
  if (Math.abs(a2 - a1 - aChg) > 0.15 || Math.abs(y2 - y1 - yChg) > 0.15) throw new Error(`Rozdíl neodpovídá: ${line}`);
  out[yearA].adult[m[1]] = a1; out[yearB].adult[m[1]] = a2;
  out[yearA].young[m[1]] = y1; out[yearB].young[m[1]] = y2;
}
for (const y of [yearA, yearB]) {
  const missing = CANTONS.filter((c) => !(c in out[y].adult));
  if (missing.length) throw new Error(`Chybí kantony: ${missing.join(', ')}`);
}

writeFileSync(
  new URL('../src/data/healthPremiums.json', import.meta.url),
  JSON.stringify({
    source: 'BAG – Kantonale monatliche Durchschnittsprämien der obligatorischen Krankenpflegeversicherung für Erwachsene mit Franchise 300 und Unfall',
    sourceUrl: 'https://www.bag.admin.ch/de/krankenversicherung-praemienvergleich',
    publishedOn,
    note: 'adult = Erwachsene ab 26 Jahre (Standardprämie), young = Junge Erwachsene 19–25 Jahre; CHF pro Monat, gerundet.',
    years: out,
  }, null, 2) + '\n',
);
console.log(`Hotovo: ${CANTONS.length} kantonů pro roky ${yearA}, ${yearB}.`);
