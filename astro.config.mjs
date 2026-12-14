import { defineConfig } from 'astro/config';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Číslo a jednotka (25 %, 45 CHF) ani předložka a slovo za ní se nesmí rozdělit na dva řádky. Po buildu se mezi ně v HTML dá pevná mezera,
// ať na to nemusíme myslet v každém textu a článku.
const nbspUnits = () => ({
  name: 'nbsp-units',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const root = fileURLToPath(dir);
      const walk = async (d) => {
        for (const e of await readdir(d, { withFileTypes: true })) {
          const p = join(d, e.name);
          if (e.isDirectory()) await walk(p);
          else if (e.name.endsWith('.html')) {
            const html = await readFile(p, 'utf8');
            // Mění se jen text mezi značkami. Styly, skripty a atributy (třídy, cesty v SVG) zůstávají beze změny.
            const out = html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<title[\s\S]*?<\/title>|<textarea[\s\S]*?<\/textarea>|<[^>]*>)/).map((part, i) => (i % 2 ? part : part
              .replace(/(\d) (%|CHF|EUR|CZK|Kč|hodin|týdn[ůy]|měsíc[ůe]?|dn[ůí]|let)(?=[\s<.,;:)–-]|$)/g, '$1\u00a0$2')
              // Jednopísmenné předložky a spojky (a, v, k, s, z, o, u, i) nezůstanou na konci řádku.
              .replace(/(^|[\s(])([aikosuvzAIKOSUVZ]) (?=[^\s<])/g, '$1$2\u00a0')
              // „e-mail“ se nerozdělí za spojovníkem na „e-“ a „mail“.
              .replace(/(^|[^\w@.-])([eE]-mail\p{L}*)/gu, '$1<span class="nw">$2</span>'))).join('');
            if (out !== html) await writeFile(p, out);
          }
        }
      };
      await walk(root);
    },
  },
});

export default defineConfig({
  site: 'https://wayvya.cz',
  // Styly přímo v HTML: stránka se vykreslí bez čekání na další soubory (styly mají jen pár kB).
  build: { inlineStylesheets: 'always' },
  integrations: [nbspUnits()],
});
