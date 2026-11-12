// Vygeneruje pozadí úvodní sekce: noční zasněžený štít v mlze.
//   public/hero-alps.svg – nehybná krajina
//   public/hero-fog.svg  – průhledná vrstva mlhy, která se na webu pomalu posouvá
// Vlastní kresba, žádná cizí fotka ani video. Tvary vznikají ze šumu se stálým seedem,
// takže výsledek je pokaždé stejný. Spuštění: node scripts/build-hero-bg.mjs
import { writeFileSync } from 'node:fs';

const W = 1600;
const H = 900;
let seed = 20261112;
const rnd = () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Zubatý šum: pole n+1 hodnot kolem nuly (midpoint displacement). */
function noise(steps, amp, rough) {
  let pts = [0, 0];
  let a = amp;
  for (let s = 0; s < steps; s++) {
    const next = [];
    for (let i = 0; i < pts.length - 1; i++) next.push(pts[i], (pts[i] + pts[i + 1]) / 2 + (rnd() - 0.5) * a);
    next.push(pts[pts.length - 1]);
    pts = next;
    a *= rough;
  }
  return pts;
}

/** Obrys hory: `shape(x)` dává základní výšku, šum přidá skalnatý okraj. */
function outline(shape, amp, rough) {
  const n = noise(8, amp, rough);
  const dx = W / (n.length - 1);
  const pts = n.map((v, i) => {
    const x = i * dx;
    return `${x.toFixed(1)} ${Math.min(H + 20, shape(x) + v).toFixed(1)}`;
  });
  return `M0 ${H + 20}L${pts.join(' ')}L${W} ${H + 20}Z`;
}

// Hlavní štít vlevo od středu (vykukuje nad nadpisem), nižší vrcholy po stranách.
const AX = 620;
const peak = outline((x) => Math.min(
  70 + Math.pow(Math.abs(x - AX), 0.74) * 4.3,
  300 + Math.pow(Math.abs(x - 1490), 0.78) * 3.4,
  430 + Math.pow(Math.abs(x - 90), 0.8) * 3.2,
), 150, 0.62);
// Tmavé svahy v popředí: masiv vlevo a hřeben vpravo dole.
const left = outline((x) => 610 + x * 0.34, 150, 0.6);
const right = outline((x) => 900 - Math.max(0, x - 600) * 0.27, 130, 0.6);

const fogFilter = (id, seedNo, fx, fy, gain, bias, blur) =>
  `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
  `<feTurbulence type="fractalNoise" baseFrequency="${fx} ${fy}" numOctaves="5" seed="${seedNo}"/>` +
  `<feColorMatrix values="0 0 0 0 .86  0 0 0 0 .9  0 0 0 0 .95  ${gain} 0 0 0 ${bias}"/>` +
  `<feGaussianBlur stdDeviation="${blur}"/></filter>`;

const scene = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">` +
  `<defs>` +
  `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#040b14"/><stop offset=".55" stop-color="#0b1c2e"/><stop offset="1" stop-color="#132a42"/></linearGradient>` +
  `<radialGradient id="glow" cx=".39" cy=".15" r=".5"><stop offset="0" stop-color="#5a7896" stop-opacity=".55"/><stop offset="1" stop-color="#5a7896" stop-opacity="0"/></radialGradient>` +
  `<linearGradient id="snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3eaf1"/><stop offset=".3" stop-color="#9fb2c5"/><stop offset=".62" stop-color="#3f5873"/><stop offset="1" stop-color="#0f2135"/></linearGradient>` +
  `<linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#040b14" stop-opacity=".9"/><stop offset=".3" stop-color="#040b14" stop-opacity=".62"/><stop offset=".39" stop-color="#040b14" stop-opacity=".14"/><stop offset=".5" stop-color="#040b14" stop-opacity="0"/></linearGradient>` +
  `<linearGradient id="dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1624"/><stop offset="1" stop-color="#040a12"/></linearGradient>` +
  `<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".4" stop-color="#fff"/><stop offset=".65" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
  `<mask id="bandA" maskUnits="userSpaceOnUse" x="0" y="150" width="${W}" height="600"><rect y="150" width="${W}" height="600" fill="url(#fade)"/></mask>` +
  `<mask id="bandB" maskUnits="userSpaceOnUse" x="0" y="400" width="${W}" height="520"><rect y="400" width="${W}" height="520" fill="url(#fade)"/></mask>` +
  `<clipPath id="peakClip"><path d="${peak}"/></clipPath>` +
  // skalní žebra ve sněhu: protáhlý šum, šikmo po svahu
  `<filter id="rock" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".006 .035" numOctaves="5" seed="11"/><feColorMatrix values="0 0 0 0 .03  0 0 0 0 .07  0 0 0 0 .12  3.2 0 0 0 -1.35"/></filter>` +
  fogFilter('fogA', 3, 0.0035, 0.011, 2.4, -0.95, 7) +
  fogFilter('fogB', 21, 0.0028, 0.008, 2.2, -0.8, 12) +
  `<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .07 0"/></filter>` +
  `</defs>` +
  `<rect width="${W}" height="${H}" fill="url(#sky)"/><rect width="${W}" height="${H}" fill="url(#glow)"/>` +
  `<path d="${peak}" fill="url(#snow)"/>` +
  `<g clip-path="url(#peakClip)">` +
  `<svg x="0" y="0" width="${AX}" height="${H}" viewBox="0 0 ${AX} ${H}"><g transform="rotate(-40 ${AX} 70)"><rect x="-1400" y="-1400" width="4400" height="3800" filter="url(#rock)" opacity=".9"/></g></svg>` +
  `<svg x="${AX}" y="0" width="${W - AX}" height="${H}" viewBox="${AX} 0 ${W - AX} ${H}"><g transform="rotate(38 ${AX} 70)"><rect x="-1400" y="-1400" width="4400" height="3800" filter="url(#rock)" opacity=".75"/></g></svg>` +
  `<rect width="${W}" height="${H}" fill="url(#shade)"/></g>` +
  `<g mask="url(#bandA)"><rect y="150" width="${W}" height="600" filter="url(#fogA)" opacity=".7"/></g>` +
  `<path d="${left}" fill="url(#dark)"/><path d="${right}" fill="url(#dark)"/>` +
  `<g mask="url(#bandB)"><rect y="400" width="${W}" height="520" filter="url(#fogB)" opacity=".68"/></g>` +
  `<rect width="${W}" height="${H}" filter="url(#grain)"/>` +
  `</svg>\n`;

// Pohyblivá mlha: širší než obrazovka, na webu se pomalu posouvá do strany.
const FW = 2400;
const fog = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FW} ${H}" preserveAspectRatio="none">` +
  `<defs>` +
  `<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".4" stop-color="#fff"/><stop offset=".75" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
  `<linearGradient id="sides" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".12" stop-color="#fff"/><stop offset=".88" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>` +
  `<mask id="rows" maskUnits="userSpaceOnUse" x="0" y="200" width="${FW}" height="620"><rect y="200" width="${FW}" height="620" fill="url(#fade)"/></mask>` +
  `<mask id="cols" maskUnits="userSpaceOnUse" x="0" y="0" width="${FW}" height="${H}"><rect width="${FW}" height="${H}" fill="url(#sides)"/></mask>` +
  fogFilter('fog', 42, 0.0022, 0.009, 2.3, -1.0, 10) +
  `</defs>` +
  `<g mask="url(#cols)"><g mask="url(#rows)"><rect y="200" width="${FW}" height="620" filter="url(#fog)" opacity=".55"/></g></g>` +
  `</svg>\n`;

writeFileSync(new URL('../public/hero-alps.svg', import.meta.url), scene);
writeFileSync(new URL('../public/hero-fog.svg', import.meta.url), fog);
console.log(`Hotovo: hero-alps.svg (${(scene.length / 1024).toFixed(1)} kB), hero-fog.svg (${(fog.length / 1024).toFixed(1)} kB)`);
