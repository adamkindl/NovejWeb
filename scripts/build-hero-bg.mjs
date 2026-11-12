// Vygeneruje pozadí úvodní sekce: alpské hřebeny za soumraku (public/hero-alps.svg).
// Vlastní kresba, žádná cizí fotka. Hřebeny vznikají „lámáním" úsečky (midpoint displacement)
// se stálým seedem, takže výsledek je pokaždé stejný. Spuštění: node scripts/build-hero-bg.mjs
import { writeFileSync } from 'node:fs';

const W = 1600;
const H = 900;
let seed = 20261112;
const rnd = () => {
  // mulberry32
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

function ridge(base, amp, rough, steps) {
  let pts = [base + (rnd() - 0.5) * amp, base + (rnd() - 0.5) * amp];
  let a = amp;
  for (let s = 0; s < steps; s++) {
    const next = [];
    for (let i = 0; i < pts.length - 1; i++) {
      next.push(pts[i], (pts[i] + pts[i + 1]) / 2 + (rnd() - 0.5) * a);
    }
    next.push(pts[pts.length - 1]);
    pts = next;
    a *= rough;
  }
  const dx = W / (pts.length - 1);
  return `M0 ${H}L` + pts.map((y, i) => `${(i * dx).toFixed(1)} ${y.toFixed(1)}`).join(' ') + `L${W} ${H}Z`;
}

const layers = [
  { base: 470, amp: 340, rough: 0.62, steps: 8, top: '#9db4cb', bottom: '#587797' },
  { base: 570, amp: 260, rough: 0.6, steps: 8, top: '#5d7d9d', bottom: '#38587a' },
  { base: 660, amp: 200, rough: 0.56, steps: 7, top: '#34557a', bottom: '#213f5f' },
  { base: 740, amp: 150, rough: 0.48, steps: 7, top: '#1b3856', bottom: '#12283f' },
  { base: 830, amp: 110, rough: 0.48, steps: 7, top: '#0e2236', bottom: '#091827' },
];

const defs = layers
  .map((l, i) => `<linearGradient id="g${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${l.top}"/><stop offset="1" stop-color="${l.bottom}"/></linearGradient>`)
  .join('');
const body = layers
  .map((l, i) => {
    const top = l.base - l.amp / 2;
    return `<path d="${ridge(l.base, l.amp, l.rough, l.steps)}" fill="url(#g${i})"/>` +
      // opar mezi hřebeny
      `<rect x="0" y="${(top + 60).toFixed(0)}" width="${W}" height="${(H - top).toFixed(0)}" fill="url(#haze)" opacity="${(0.38 - i * 0.07).toFixed(2)}"/>`;
  })
  .join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice">` +
  `<defs>` +
  `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#081a2d"/><stop offset=".45" stop-color="#17395a"/><stop offset=".72" stop-color="#4b739c"/><stop offset="1" stop-color="#8fb0cf"/></linearGradient>` +
  `<radialGradient id="glow" cx=".72" cy=".62" r=".55"><stop offset="0" stop-color="#e6eef6" stop-opacity=".55"/><stop offset=".5" stop-color="#9fbbd6" stop-opacity=".18"/><stop offset="1" stop-color="#9fbbd6" stop-opacity="0"/></radialGradient>` +
  `<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c7d7e6" stop-opacity="0"/><stop offset=".5" stop-color="#c7d7e6" stop-opacity=".28"/><stop offset="1" stop-color="#c7d7e6" stop-opacity="0"/></linearGradient>` +
  `<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .09 0"/></filter>` +
  defs +
  `</defs>` +
  `<rect width="${W}" height="${H}" fill="url(#sky)"/><rect width="${W}" height="${H}" fill="url(#glow)"/>` +
  body +
  `<rect width="${W}" height="${H}" filter="url(#grain)"/>` +
  `</svg>\n`;

writeFileSync(new URL('../public/hero-alps.svg', import.meta.url), svg);
console.log(`Hotovo: public/hero-alps.svg (${(svg.length / 1024).toFixed(1)} kB)`);
