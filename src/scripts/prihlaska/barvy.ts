// Barvy šablon. Člověk si vybere políčko z palety a posune ho do tmavší nebo světlejší. Všechny odstíny, které šablona
// potřebuje, se dopočítají tady tak, aby byl každý text čitelný i na žluté nebo skoro bílé. Kontrola: scripts/zkontroluj-barvy.mjs.

/** Políčka palety: název a barva. Horní řada tmavší, dolní světlejší. */
export const PALETA: readonly (readonly [string, string])[] = [
  ['Tmavě modrá', '#021325'], ['Modrá', '#2b62a6'], ['Petrolejová', '#1d6473'], ['Zelená', '#2c6b56'], ['Hnědá', '#80612b'], ['Červená', '#c4161c'], ['Vínová', '#8c2c47'], ['Černá', '#3c3f44'],
  ['Fialová', '#7b5ea7'], ['Nebeská', '#5b9bd5'], ['Tyrkysová', '#3fa79f'], ['Olivová', '#8fa53e'], ['Žlutá', '#f0c02e'], ['Oranžová', '#e58338'], ['Růžová', '#d9799f'], ['Šedá', '#98a1ab'],
];
/** Políčko a světlost, které má šablona, dokud si člověk nevybere jinou barvu. */
const VYCHOZI: readonly (readonly [number, number])[] = [[0, 50], [1, 50], [3, 22], [5, 50], [4, 50], [0, 50], [1, 50], [2, 22], [6, 20], [7, 50], [2, 22], [3, 22]];

/** Vybraná barva jako „políčko-světlost“. Prázdná nebo rozbitá hodnota znamená barvu šablony. */
export function barvaSablony(vz: number, volba: string): readonly [number, number] {
  const m = /^(\d{1,2})-(\d{1,3})$/.exec(volba);
  return m && PALETA[+m[1]] && +m[2] <= 100 ? [+m[1], +m[2]] : VYCHOZI[vz] ?? VYCHOZI[0];
}

type Lch = [number, number, number];
const doLin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const zLin = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const lin = (hex: string) => [1, 3, 5].map((i) => doLin(parseInt(hex.slice(i, i + 2), 16) / 255));
const jas = (hex: string) => { const [r, g, b] = lin(hex); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const kontrast = (a: string, b: string): number => { const [x, y] = [jas(a), jas(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

// Prostor OKLCH: světlost se dá měnit, aniž by se měnil odstín.
function naLch(hex: string): Lch {
  const [r, g, b] = lin(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)];
}
function naHex([L, C, h]: Lch): string {
  // Barvu, kterou obrazovka neumí, zbavíme jen tolika sytosti, kolik je potřeba.
  for (let c = C; ; c -= 0.004) {
    const a = Math.max(c, 0) * Math.cos(h), b = Math.max(c, 0) * Math.sin(h);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (c <= 0 || rgb.every((v) => v > -0.0005 && v < 1.0005)) return `#${rgb.map((v) => Math.round(zLin(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, '0')).join('')}`;
  }
}
const smichej = (a: string, b: string, k: number) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * k + parseInt(b.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('')}`;
/** Ztmavuje, dokud barva nejde dobře číst na bílé i na světlé ploše. */
const citelna = ([L, C, h]: Lch, plocha: string) => { let l = L; while (kontrast(naHex([l, C, h]), plocha) < 4.6) l -= 0.01; return naHex([l, C, h]); };

export const TMAVE_PISMO = '#10151c';
/** a = barevná plocha, n = písmo na ní, m = slabší písmo na ní, p = světlá plocha, l = linka, t = nadpisy, v = velké barevné písmo, s = drobnosti. */
export type Odstiny = Record<'a' | 'n' | 'm' | 'p' | 'l' | 't' | 'v' | 's', string>;
export function odstiny([i, svetlost]: readonly [number, number]): Odstiny {
  const [L0, C0, h] = naLch(PALETA[i][1]), k = (svetlost - 50) / 50;
  let L = k < 0 ? L0 + (Math.min(L0, 0.16) - L0) * -k : L0 + (0.93 - L0) * k;
  // U krajů je barev k dispozici míň, sytost proto plynule klesá.
  const C = C0 * (1 - (k < 0 ? 0.35 : 0.55) * Math.abs(k));
  let a = naHex([L, C, h]), n = kontrast('#ffffff', a) >= kontrast(TMAVE_PISMO, a) ? '#ffffff' : TMAVE_PISMO;
  while (kontrast(n, a) < 4.6) { L -= 0.005; a = naHex([L, C, h]); n = kontrast('#ffffff', a) >= kontrast(TMAVE_PISMO, a) ? '#ffffff' : TMAVE_PISMO; }
  let slabsi = 0.7;
  while (slabsi < 1 && kontrast(smichej(n, a, slabsi), a) < 4.6) slabsi += 0.02;
  const p = naHex([0.945, Math.min(C0 * 0.2, 0.03), h]);
  return {
    a, n, m: smichej(n, a, Math.min(slabsi, 1)), p, l: naHex([0.85, Math.min(C0 * 0.35, 0.05), h]),
    t: naHex([Math.min(L, 0.35), Math.min(C, 0.13) * 0.8, h]), v: citelna([L, C, h], p), 
    // Skoro černé drobnosti by vedle nadpisu zanikly, proto jsou o něco světlejší a sytější.
    s: citelna([Math.max(L, 0.42 + 0.25 * (L - 0.16)), Math.max(C, Math.min(0.11, C * (1 + Math.min(1, Math.max(0, (0.42 - L) / 0.2))))), h], p),
  };
}
export const styl = (o: Odstiny): string => Object.entries(o).map(([k, v]) => `--${k}:${v}`).join(';');
/** Barva se přidává až v prohlížeči, takže její změna nečeká na server. */
export const obarvi = (html: string, o: Odstiny): string => html.replace('class="cv ', `style="${styl(o)}" class="cv `);

/** Přebarví už vykreslené dokumenty, třeba při tažení posuvníku. */
export const prebarvi = (kde: ParentNode, o: Odstiny): void => kde.querySelectorAll<HTMLElement>('.cv').forEach((x) => { for (const [k, v] of Object.entries(o)) x.style.setProperty(`--${k}`, v); });

/** Obrázky šablon a ukázka jsou SVG se značkami místo barev. Vrátí adresu obrázku v zadané barvě. */
const svg = new Map<string, Promise<string>>();
async function obrazekSvg(jmeno: string, o: Odstiny): Promise<string> {
  let s = svg.get(jmeno);
  if (!s) {
    s = fetch(`/img/prihlaska/${jmeno}.svg`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.text(); });
    svg.set(jmeno, s);
    s.catch(() => svg.delete(jmeno));
  }
  const text = (await s).replace(/\{([anmpltvs])\}/g, (_, z: keyof Odstiny) => o[z]);
  return URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
}
/** Vymění obrázek, až když je nový připravený, takže nic neproblikne. Při tažení posuvníku se dělá vždy jen jeden a pak rovnou ten poslední. */
const cekaji = new WeakMap<HTMLImageElement, { bezi: boolean; dalsi?: [string, Odstiny]; ted?: string }>();
export async function vymen(img: HTMLImageElement, jmeno: string, o: Odstiny): Promise<void> {
  let x = cekaji.get(img);
  if (!x) cekaji.set(img, x = { bezi: false });
  x.dalsi = [jmeno, o];
  if (x.bezi) return;
  x.bezi = true;
  while (x.dalsi) {
    const [j, b]: [string, Odstiny] = x.dalsi, klic = j + styl(b);
    x.dalsi = undefined;
    if (klic === x.ted) continue;
    try {
      const url = await obrazekSvg(j, b);
      const novy = new Image();
      novy.src = url;
      await novy.decode().catch(() => undefined);
      const stary = img.src;
      img.src = url;
      x.ted = klic;
      if (stary.startsWith('blob:')) URL.revokeObjectURL(stary);
    } catch { /* bez připojení zůstane předchozí obrázek */ }
  }
  x.bezi = false;
}

/** Paleta a posuvník, stejné na stránce s ukázkou i ve vyplňování. Vybrané políčko a jezdec se nastaví v ukazPaletu(). */
export const paletaHtml = (): string => `<div class="bar"><div class="pal" role="group" aria-label="Barva životopisu a dopisu">${PALETA.map(([n, h], i) => `<button type="button" data-b="${i}" aria-label="${n}" title="${n}" style="--o:${h}"></button>`).join('')}</div>
  <label class="svet"><span>Tmavší</span><input type="range" min="0" max="100" aria-label="Světlost barvy"><span>Světlejší</span></label></div>`;
export function ukazPaletu(kde: ParentNode, [i, svetlost]: readonly [number, number]): void {
  kde.querySelectorAll<HTMLElement>('.pal button').forEach((x, n) => x.setAttribute('aria-pressed', String(n === i)));
  kde.querySelectorAll<HTMLInputElement>('.svet input').forEach((x) => { if (x.value !== String(svetlost)) x.value = String(svetlost); x.style.setProperty('--o', odstiny([i, svetlost]).a); });
}
