import { defineConfig } from 'astro/config';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Zdroje, které se přestěhovaly. Přepisují se až po buildu, protože stejné řádky v článcích mění připravená větev s čísly 2027.
// Po jejím sloučení (1. 1. 2027) tu nejsou potřeba, smazat.
const MOVED = [
  ['https://www.hotelleriesuisse.ch/de/leistungen-und-support/recht/arbeitsrecht/mindestloehne-mustervertraege/', 'https://my.hotelleriesuisse.ch/de/recht-und-l-gav/arbeitsrecht-l-gav/'],
  ['https://www.estv.admin.ch/dam/estv/fr/dokumente/bundessteuer/merkblaetter/M-N2-2007.pdf.download.pdf/M-N2-2007-d.pdf', 'https://www.estv.admin.ch/dam/de/sd-web/ZVmW0a6DHqu8/dbst-mb-n2-2007-de.pdf'],
];

// Číslo a jednotka (25 %, 45 CHF) ani předložka a slovo za ní se nesmí rozdělit na dva řádky. Po buildu se mezi ně v HTML dá pevná mezera,
// ať na to nemusíme myslet v každém textu a článku.
// Starší prohlížeče (iPhone s iOS 15 a starším, Android z doby před rokem 2022) neznají jednotku cqw a celou hodnotu by zahodily:
// drobná čísla, chybějící mezery. Před každou hodnotu s cqw se proto dá stejná s vw, nové prohlížeče použijí tu druhou.
const vwFallback = (css) => css.replace(/([{;]\s*)([a-z][\w-]*\s*:[^;{}]*?\dcqw[^;{}]*)/g, (m, pre, decl) => `${pre}${decl.replace(/cqw/g, 'vw')};${decl}`);

const nbspUnits = () => ({
  name: 'nbsp-units',
  hooks: {
    'astro:build:done': async ({ dir, pages: built }) => {
      const root = fileURLToPath(dir);
      const pages = new Set(built.map((b) => `/${b.pathname.replace(/\/$/, '')}`));
      const walk = async (d) => {
        for (const e of await readdir(d, { withFileTypes: true })) {
          const p = join(d, e.name);
          if (e.isDirectory()) await walk(p);
          else if (e.name.endsWith('.html')) {
            const html = await readFile(p, 'utf8');
            // Mění se jen text mezi značkami. Styly, skripty a atributy (třídy, cesty v SVG) zůstávají beze změny.
            const out = html.replace(/<style[\s\S]*?<\/style>/g, vwFallback).split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<title[\s\S]*?<\/title>|<textarea[\s\S]*?<\/textarea>|<[^>]*>)/).map((part, i) => (i % 2 ? part : part
              .replace(/(\d) (%|CHF|EUR|CZK|Kč|hodin|týdn[ůy]|měsíc[ůe]?|dn[ůí]|let)(?=[\s<.,;:)–-]|$)/g, '$1\u00a0$2')
              // Tisíce v čísle (3 415,95) zůstanou pohromadě.
              .replace(/(?<=(?<!\d)\d{1,3}) (?=\d{3}(?!\d))/g, '\u00a0')
              // Jednopísmenné předložky a spojky (a, v, k, s, z, o, u, i) nezůstanou na konci řádku.
              .replace(/(^|[\s(])([aikosuvzAIKOSUVZ]) (?=[^\s<])/g, '$1$2\u00a0')
              // „e-mail“ se nerozdělí za spojovníkem na „e-“ a „mail“.
              .replace(/(^|[^\w@.-])([eE]-mail\p{L}*)/gu, '$1<span class="nw">$2</span>'))).join('');
            // Odkazy na vlastní stránky dostanou lomítko na konec (/faq → /faq/), jinak by je Cloudflare pokaždé přesměroval.
            const linked = out.replace(/(<a\b[^>]*?\shref=")(\/[a-z0-9][a-z0-9/-]*[a-z0-9])(?=["#?])/g, (m, pre, path) => (pages.has(path) ? `${pre}${path}/` : m));
            const final = MOVED.reduce((h, [from, to]) => h.replaceAll(from, to), linked);
            if (final !== html) await writeFile(p, final);
          }
        }
      };
      await walk(root);
    },
  },
});

// Články: text pod každým nadpisem h2 se zabalí do kapitoly (<section class="kap">), ať může být na počítači název vlevo a text vpravo.
const kapitoly = () => (tree) => {
  const box = (tagName, className, children) => ({ type: 'element', tagName, properties: { className }, children });
  const out = [];
  let text = null;
  for (const node of tree.children) {
    const h2 = node.type === 'element' && node.tagName === 'h2';
    if (h2 || !text) {
      if (!h2 && node.type === 'text' && !node.value.trim()) continue;
      text = box('div', ['kap-text'], []);
      out.push(box('section', h2 ? ['kap'] : ['kap', 'kap-uvod'], h2 ? [node, text] : [text]));
      if (h2) continue;
    }
    text.children.push(node);
  }
  tree.children = out;
};

export default defineConfig({
  site: 'https://wayvya.cz',
  // Styly přímo v HTML: stránka se vykreslí bez čekání na další soubory (styly mají jen pár kB).
  build: { inlineStylesheets: 'always' },
  markdown: { rehypePlugins: [kapitoly] },
  integrations: [nbspUnits()],
  // Skripty a styly i pro starší telefony (Safari 14, Chrome 87 a novější).
  vite: { build: { target: ['es2020', 'safari14', 'chrome87', 'firefox78'], cssTarget: ['safari14', 'chrome87', 'firefox78'] } },
});
