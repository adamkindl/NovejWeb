// Ukázky dokumentů pro stránku /zivotopis/: public/img/prihlaska/{zivotopis,dopis,nahled}-*.webp.
// Skládá je stejný kód jako zákazníkům (worker/prihlaska/dokumenty.ts), osoba je vymyšlená.
// Použití: node scripts/build-zivotopis-ukazky.cjs   (potřebuje Playwright a ffmpeg)
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const KOREN = path.join(__dirname, '..');
const PUBLIC = path.join(KOREN, 'public');
const JAZYKY = ['cs', 'de', 'fr', 'it', 'en'];

const OSOBA = {
  poz: 'obsluha', rod: 'z', jm: 'Jana Nováková', tel: '+420 700 000 000', em: 'jana.novakova@example.com', ul: 'Ukázková 1', psc: '602 00', mes: 'Brno', bz: 'cz', nar: '1996-03-14', ss: '',
  od: '2027-06-01', do: '', sez: 'leto', byt: 'hledam', stat: 'cz', pov: 'n', rid: 'b', foto: '', bezFotky: true, um: [], pom: ['snidane', 'bar'], de: 'A2', en: 'B1', fr: '', it: '',
  sk: 'vyuc', sko: 'obsluha', skn: '', skm: '', skz: 'cz', ska: '2012', skr: '2015', kur: ['barista'], poc: ['pokladna'], vol: [], pri: ['posudky'], hotel: 'Hotel Muster', obec: 'Zermatt', osl: 'z', kon: 'Muster', duv: ['hory', 'vracet'],
  p: [
    { t: 'obsluha', f: 'Restaurace Vzor', v: '80', m: 'rest', c: 'Brno', z: 'cz', a: '05.2024', b: '', u: [0, 1, 3], g: '' },
    { t: 'prodej', f: 'Obchod Vzor', v: '', m: 'obchod', c: 'Olomouc', z: 'cz', a: '09.2019', b: '04.2024', u: [0, 1, 2], g: '' },
  ],
};
async function dokumenty() {
  const esbuild = require(require.resolve('esbuild', { paths: [require.resolve('astro/package.json', { paths: [KOREN] })] }));
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'prihlaska-')), 'd.mjs');
  await esbuild.build({ entryPoints: [path.join(KOREN, 'worker/prihlaska/dokumenty.ts')], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' });
  const slovnik = out.replace('d.mjs', 's.mjs');
  await esbuild.build({ entryPoints: [path.join(KOREN, 'worker/prihlaska/slovnik.ts')], bundle: true, format: 'esm', platform: 'node', outfile: slovnik, logLevel: 'error' });
  const { zivotopis, dopis } = await import(pathToFileURL(out).href);
  const { PRACE } = await import(pathToFileURL(slovnik).href);
  const pr = new Map(Object.entries(PRACE));
  return JAZYKY.map((_, j) => {
    const sablony = [0, 1, 2, 3, 4].map((v) => zivotopis(OSOBA, j, v, pr, true));
    return { sablony, do: dopis(OSOBA, j, pr, true) };
  });
}

const TYPY = { '.webp': 'image/webp', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.css': 'text/css' };
async function stranka(browser, html, [w, h], meritko = 1) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: meritko });
  page.on('pageerror', (e) => { throw e; });
  await page.route('**/*', (r) => {
    const u = new URL(r.request().url()).pathname;
    if (u === '/') return r.fulfill({ contentType: 'text/html', body: html });
    const f = u === '/cv.css' ? path.join(KOREN, 'src/styles/zivotopis.css') : path.join(PUBLIC, u);
    return fs.existsSync(f) ? r.fulfill({ contentType: TYPY[path.extname(f)] ?? 'application/octet-stream', body: fs.readFileSync(f) }) : r.abort();
  });
  await page.goto('http://scena.local/');
  return page;
}

const prikaz = (p, a) => new Promise((ok, ne) => spawn(p, a, { stdio: 'inherit' }).on('exit', (k) => (k ? ne(new Error(`${p}: ${k}`)) : ok())));

const PISMA_CV = ['400 20px "CV Serif"', '400 13px "CV Inter"', '650 13px "CV Inter"', '400 13px "CV Archivo"', '700 13px "CV Archivo"'];
async function obrazky(browser, docs) {
  const page = await stranka(browser, '<!doctype html><link rel="stylesheet" href="/cv.css"><body style="margin:0"><div id="l" style="position:relative;width:794px;height:1123px;overflow:hidden"></div>', [794, 1123], 1400 / 794);
  const uloz = async (html, jmeno, male) => {
    await page.evaluate(async ([html, pisma]) => {
      const l = document.getElementById('l');
      l.innerHTML = html;
      await Promise.all([...pisma.map((f) => document.fonts.load(f, 'Žř')), ...[...l.querySelectorAll('img')].map((i) => i.decode())]);
      const v = l.firstElementChild;
      let k = v.classList.contains('do') ? 1 : 0.86;
      for (; k < 1.6; k += 0.02) { v.style.width = `${794 * k}px`; v.style.height = 'auto'; if (v.scrollHeight <= 1123 * k + 0.5) break; }
      v.style.height = `${1123 * k}px`;
      v.style.transform = `scale(${1 / k})`;
    }, [html, PISMA_CV]);
    const png = path.join(os.tmpdir(), `p-${jmeno}.png`);
    await page.screenshot({ path: png });
    const cil = (n) => path.join(PUBLIC, 'img/prihlaska', `${n}.webp`);
    await prikaz('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-quality', '84', cil(jmeno)]);
    if (male) await prikaz('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-vf', 'scale=480:-1:flags=lanczos', '-quality', '86', cil(male)]);
    fs.unlinkSync(png);
  };
  // zivotopis-<šablona>-<jazyk> a dopis-<jazyk> pro ukázku, nahled-<šablona> do výběru šablony.
  for (const [j, d] of docs.entries()) {
    for (const [v, html] of d.sablony.entries()) await uloz(html, `zivotopis-${v}-${JAZYKY[j]}`, j === 1 && `nahled-${v}`);
    await uloz(d.do, `dopis-${JAZYKY[j]}`);
  }
}

(async () => {
  const docs = await dokumenty();
  fs.mkdirSync(path.join(PUBLIC, 'img/prihlaska'), { recursive: true });
  const browser = await chromium.launch();
  await obrazky(browser, docs);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
