// Vyfotí náhledové obrázky pro sdílení: stránky dist/og/<slug>/ → public/share/v2/<slug>.jpg (1200×630).
// Stránky servíruje přes malý lokální server, aby se správně načetla písma z /_astro/.
// Složka v2: aplikace (Discord, WhatsApp) si obrázek pamatují podle adresy. Po změně vzhledu zvyš číslo tady,
// v Base.astro a v clanky/[slug].astro.
// Použití: npm run og
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const out = path.join(root, 'public', 'share', 'v2');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };

const server = http.createServer((req, res) => {
  let p = path.join(dist, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(dist)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  if (!fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

server.listen(0, async () => {
  const port = server.address().port;
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  const dir = path.join(dist, 'og');
  for (const slug of fs.readdirSync(dir).filter((f) => fs.statSync(path.join(dir, f)).isDirectory())) {
    await p.goto(`http://127.0.0.1:${port}/og/${slug}/`);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(out, slug + '.jpg'), type: 'jpeg', quality: 88 });
    console.log('og', slug);
  }
  await b.close();
  server.close();
});
