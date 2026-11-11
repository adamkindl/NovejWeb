// Vygeneruje public/checklist-waywya.pdf z tiskové stránky /checklist-tisk.
//
// Použití: npm run checklist:pdf
//
// Potřebuje Playwright s Chromiem. Když ho nemáš:
//   npm install --no-save playwright && npx playwright install chromium
// Bez Playwrightu to jde i ručně: `npm run dev`, otevřít /checklist-tisk,
// dát Tisk → Uložit jako PDF (A4, s grafikou na pozadí) a soubor uložit do public/.

import { createRequire } from 'node:module';
import { build, preview } from 'astro';

const OUT = 'public/checklist-waywya.pdf';
const PORT = 4399;

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  console.error('Chybí Playwright. Nainstaluj ho: npm install --no-save playwright && npx playwright install chromium');
  process.exit(1);
}

await build({ logLevel: 'error' });
const server = await preview({ logLevel: 'error', server: { port: PORT } });

try {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(`http://localhost:${server.port}/checklist-tisk/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: OUT, format: 'A4', printBackground: true, preferCSSPageSize: true });
  await browser.close();
  console.log(`Hotovo: ${OUT}`);
} finally {
  await server.stop();
}
