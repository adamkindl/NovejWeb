// Vygeneruje pozadí úvodní sekce: ranní Alpy s údolím a říčkou.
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

// Ranní Alpy: světlá modrozelená obloha, broskvová záře u obzoru, vrstvy hřebenů v oparu,
// údolí s říčkou a klidná prázdná plocha uprostřed pro text.
const far = [
  { d: outline((x) => 500 + Math.sin(x / 260) * 30, 190, 0.6), top: '#dbe7ef', bottom: '#c9dbe6' },
  { d: outline((x) => 560 + Math.cos(x / 310) * 26, 170, 0.58), top: '#bcd3df', bottom: '#a6c4d2' },
  { d: outline((x) => 625 + Math.sin(x / 200 + 1) * 22, 150, 0.56), top: '#8fb4c3', bottom: '#789fb0' },
];
// Nejbližší hřebeny (ostré): zleva a zprava se svažují do údolí kolem x ≈ 900.
const nearLeft = outline((x) => 585 + Math.max(0, x) * 0.36, 120, 0.62);
const nearRight = outline((x) => 925 - Math.max(0, x - 880) * 0.46, 120, 0.62);
const valley = `M0 ${H + 20}L0 760C300 742 600 752 880 778S1400 760 ${W} 740L${W} ${H + 20}Z`;
const river = 'M905 920C900 880 935 862 925 838C915 816 880 808 888 790C894 778 906 774 903 768L899 768C900 774 886 778 880 790C870 808 905 818 912 838C920 860 880 880 880 920Z';

const cloud = (id, seedNo) =>
  `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
  `<feTurbulence type="fractalNoise" baseFrequency=".006 .02" numOctaves="4" seed="${seedNo}"/>` +
  `<feColorMatrix values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .94  3.4 0 0 0 -2.05"/><feGaussianBlur stdDeviation="5"/></filter>`;

const scene = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">` +
  `<defs>` +
  `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ccbe8"/><stop offset=".3" stop-color="#b9e3ea"/><stop offset=".5" stop-color="#e6f1e6"/><stop offset=".6" stop-color="#ffdcc4"/><stop offset=".68" stop-color="#ffc2a6"/></linearGradient>` +
  `<radialGradient id="sun" cx=".64" cy=".6" r=".42"><stop offset="0" stop-color="#fff1e2" stop-opacity=".95"/><stop offset=".35" stop-color="#ffc9a8" stop-opacity=".6"/><stop offset="1" stop-color="#ffc9a8" stop-opacity="0"/></radialGradient>` +
  far.map((l, i) => `<linearGradient id="f${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${l.top}"/><stop offset="1" stop-color="${l.bottom}"/></linearGradient>`).join('') +
  `<linearGradient id="near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d6676"/><stop offset=".5" stop-color="#2c5160"/><stop offset="1" stop-color="#1c3a47"/></linearGradient>` +
  `<linearGradient id="meadow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc0b2"/><stop offset="1" stop-color="#4f8a7e"/></linearGradient>` +
  `<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0e4" stop-opacity="0"/><stop offset=".5" stop-color="#fff0e4" stop-opacity=".55"/><stop offset="1" stop-color="#fff0e4" stop-opacity="0"/></linearGradient>` +
  `<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff"/><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
  `<mask id="cloudBand" maskUnits="userSpaceOnUse" x="0" y="60" width="${W}" height="330"><rect y="60" width="${W}" height="330" fill="url(#fade)"/></mask>` +
  `<clipPath id="nearClip"><path d="${nearLeft}"/><path d="${nearRight}"/></clipPath>` +
  cloud('clouds', 9) +
  // textura lesa a skal na nejbližším hřebeni
  `<filter id="rock" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".02 .05" numOctaves="5" seed="11"/><feColorMatrix values="0 0 0 0 .06  0 0 0 0 .16  0 0 0 0 .2  2.6 0 0 0 -1.2"/></filter>` +
  `<filter id="soft"><feGaussianBlur stdDeviation="2.2"/></filter>` +
  `<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .05 0"/></filter>` +
  `</defs>` +
  `<rect width="${W}" height="${H}" fill="url(#sky)"/><rect width="${W}" height="${H}" fill="url(#sun)"/>` +
  `<g mask="url(#cloudBand)"><rect y="60" width="${W}" height="330" filter="url(#clouds)" opacity=".85"/></g>` +
  // vzdálené hřebeny: lehce rozostřené, mezi nimi teplý opar
  `<g filter="url(#soft)">` +
  far.map((l, i) => `<path d="${l.d}" fill="url(#f${i})"/><rect y="${470 + i * 60}" width="${W}" height="260" fill="url(#haze)" opacity="${(0.9 - i * 0.22).toFixed(2)}"/>`).join('') +
  `</g>` +
  `<path d="${valley}" fill="url(#meadow)"/><path d="${river}" fill="#eef8f9" opacity=".92"/>` +
  `<rect y="690" width="${W}" height="160" fill="url(#haze)" opacity=".5"/>` +
  `<path d="${nearLeft}" fill="url(#near)"/><path d="${nearRight}" fill="url(#near)"/>` +
  `<g clip-path="url(#nearClip)"><rect width="${W}" height="${H}" filter="url(#rock)" opacity=".55"/></g>` +
  `<rect width="${W}" height="${H}" filter="url(#grain)"/>` +
  `</svg>\n`;

const fogFilter = (id, seedNo, fx, fy, gain, bias, blur) =>
  `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
  `<feTurbulence type="fractalNoise" baseFrequency="${fx} ${fy}" numOctaves="5" seed="${seedNo}"/>` +
  `<feColorMatrix values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .94  ${gain} 0 0 0 ${bias}"/>` +
  `<feGaussianBlur stdDeviation="${blur}"/></filter>`;

// Pohyblivá mlha: širší než obrazovka, na webu se pomalu posouvá do strany.
const FW = 2400;
const fog = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FW} ${H}" preserveAspectRatio="none">` +
  `<defs>` +
  `<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".4" stop-color="#fff"/><stop offset=".75" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
  `<linearGradient id="sides" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".12" stop-color="#fff"/><stop offset=".88" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>` +
  `<mask id="rows" maskUnits="userSpaceOnUse" x="0" y="200" width="${FW}" height="620"><rect y="200" width="${FW}" height="620" fill="url(#fade)"/></mask>` +
  `<mask id="cols" maskUnits="userSpaceOnUse" x="0" y="0" width="${FW}" height="${H}"><rect width="${FW}" height="${H}" fill="url(#sides)"/></mask>` +
  fogFilter('fog', 42, 0.0022, 0.009, 2.0, -0.95, 12) +
  `</defs>` +
  `<g mask="url(#cols)"><g mask="url(#rows)"><rect y="200" width="${FW}" height="620" filter="url(#fog)" opacity=".55"/></g></g>` +
  `</svg>\n`;

writeFileSync(new URL('../public/hero-alps.svg', import.meta.url), scene);
writeFileSync(new URL('../public/hero-fog.svg', import.meta.url), fog);
console.log(`Hotovo: hero-alps.svg (${(scene.length / 1024).toFixed(1)} kB), hero-fog.svg (${(fog.length / 1024).toFixed(1)} kB)`);
