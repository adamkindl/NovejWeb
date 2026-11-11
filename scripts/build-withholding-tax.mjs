// Převede oficiální tarifní soubory srážkové daně (ESTV) na malé JSON soubory pro kalkulačku.
//
// Použití:
//   1. Stáhni a rozbal „Schweiz <rok> TXT" (tar<rok>txt.zip) ze stránky
//      https://www.estv.admin.ch/de/quellensteuertarife-import-in-lohnbuchhaltungssysteme
//   2. node scripts/build-withholding-tax.mjs <složka s tarRRkt.txt> <rok>
//
// Výstup: public/data/qst/<rok>/<kanton>.json a src/data/withholdingTaxMeta.json.
// Formát souborů popisuje dokument ESTV „Aufbau und Recordformate der Quellensteuer-Tarife"
// (Recordart 06: pozice 7–16 kód tarifu, 25–33 příjem od, 34–42 krok, 46–54 minimální daň, 55–59 sazba v %).
// Bereme jen tarif A0 (svobodný, bez dětí): A0N bez církevní daně, A0Y s církevní daní.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const [dir, year] = process.argv.slice(2);
if (!dir || !/^\d{4}$/.test(year ?? '')) {
  console.error('Použití: node scripts/build-withholding-tax.mjs <složka s tarRRkt.txt> <rok>');
  process.exit(1);
}

const outDir = join('public', 'data', 'qst', year);
mkdirSync(outDir, { recursive: true });
const iso = (d) => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;
const meta = { year: Number(year), cantons: {} };

for (const file of readdirSync(dir).filter((f) => /^tar\d\d[a-z]{2}\.txt$/.test(f)).sort()) {
  const lines = readFileSync(join(dir, file), 'latin1').split(/\r?\n/);
  let canton = null;
  let fileDate = null;
  let validFrom = null;
  const variants = { N: [], Y: [] };

  for (const line of lines) {
    const type = line.slice(0, 2);
    if (type === '00') {
      canton = line.slice(2, 4);
      fileDate = iso(line.slice(19, 27));
    } else if (type === '06') {
      const code = line.slice(6, 16).trim();
      if (code !== 'A0N' && code !== 'A0Y') continue;
      validFrom = iso(line.slice(16, 24));
      variants[code[2]].push({
        from: Number(line.slice(24, 33)) / 100, // CHF měsíčně
        min: Number(line.slice(45, 54)) / 100, // minimální daň v CHF
        rate: Number(line.slice(54, 59)) / 100, // sazba v %
      });
    }
  }
  if (!canton) throw new Error(`${file}: chybí úvodní záznam`);

  const out = { canton, year: Number(year), validFrom, fileDate, tariffs: {} };
  for (const [key, rows] of Object.entries(variants)) {
    if (rows.length === 0) continue;
    const mins = new Set(rows.map((r) => r.min));
    if (mins.size !== 1) throw new Error(`${file} A0${key}: minimální daň není v celém tarifu stejná`);
    if (rows.some((r, i) => i > 0 && r.from <= rows[i - 1].from)) throw new Error(`${file} A0${key}: pásma nejsou vzestupně`);
    // Sousední pásma se stejnou sazbou sloučíme; stačí si pamatovat, odkud sazba platí.
    const bands = [];
    for (const r of rows) {
      if (bands.length === 0 || bands[bands.length - 1][1] !== r.rate) bands.push([r.from, r.rate]);
    }
    out.tariffs[`A0${key}`] = { min: rows[0].min, bands };
  }
  if (Object.keys(out.tariffs).length === 0) throw new Error(`${file}: žádný tarif A0`);

  writeFileSync(join(outDir, `${canton.toLowerCase()}.json`), JSON.stringify(out));
  meta.cantons[canton] = { fileDate, validFrom, tariffs: Object.keys(out.tariffs) };
  console.log(canton, fileDate, Object.entries(out.tariffs).map(([k, t]) => `${k}: ${t.bands.length} pásem, min ${t.min}`).join('; '));
}

if (Object.keys(meta.cantons).length !== 26) throw new Error(`Čekal jsem 26 kantonů, mám ${Object.keys(meta.cantons).length}`);
writeFileSync(join('src', 'data', 'withholdingTaxMeta.json'), JSON.stringify(meta, null, 2) + '\n');
