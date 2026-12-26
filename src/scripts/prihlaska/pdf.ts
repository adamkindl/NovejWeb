// PDF z hotové HTML stránky, vyrábí se v prohlížeči. Fotka tak z počítače zákazníka nikam neodchází.
// Prohlížeč stránku rozloží, my přečteme polohu každého slova a na stejné místo ho nakreslíme do PDF.
// Text v PDF zůstane textem, takže jde kopírovat a hledat.
import { PDFDocument, rgb, setCharacterSpacing, type PDFFont, type PDFPage } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { SIRKA, vejdiSe } from './velikost';

const A4 = [595.28, 841.89] as const;
const PX = A4[0] / SIRKA;

const FONTY = {
  inter: '/fonts/cv/Inter-400.ttf', interB: '/fonts/cv/Inter-650.ttf',
  serif: '/fonts/cv/SourceSerif4-400.ttf',
  archivo: '/fonts/cv/Archivo-400.ttf', archivoB: '/fonts/cv/Archivo-700.ttf',
};
type Klic = keyof typeof FONTY;
type Fonty = Partial<Record<Klic, PDFFont>>;

/** Které písmo prvek používá. Rozhoduje první rodina v seznamu. */
function pismo(s: CSSStyleDeclaration): Klic {
  const rodina = s.fontFamily.split(',')[0];
  const r = rodina.includes('Serif') ? 'serif' : rodina.includes('Archivo') ? 'archivo' : 'inter';
  return r !== 'serif' && Number(s.fontWeight) >= 600 ? `${r}B` : r;
}

const soubory = new Map<Klic, Promise<ArrayBuffer>>();
/** Stáhne jen písma, která vybraná šablona opravdu používá. */
function nactiFont(k: Klic) {
  let p = soubory.get(k);
  if (!p) {
    p = fetch(FONTY[k]).then((r) => {
      if (!r.ok) throw new Error(`${FONTY[k]}: ${r.status}`);
      return r.arrayBuffer();
    });
    // Nepovedené stažení se nesmí zapamatovat, příště se zkusí znovu.
    p.catch(() => soubory.delete(k));
    soubory.set(k, p);
  }
  return p;
}

const barva = (css: string) => {
  const [r = 0, g = 0, b = 0, a = 1] = (css.match(/[\d.]+/g) ?? []).map(Number);
  return { barva: rgb(r / 255, g / 255, b / 255), videt: a > 0 };
};

function kresli(page: PDFPage, koren: HTMLElement, k: number, f: Fonty, obrazky: Map<string, Awaited<ReturnType<PDFDocument['embedJpg']>>>) {
  const nula = koren.getBoundingClientRect();
  const m = PX / k;
  const X = (x: number) => (x - nula.left) * m;
  const Y = (y: number) => A4[1] - (y - nula.top) * m;
  const platno = document.createElement('canvas').getContext('2d')!;

  const prvek = (el: HTMLElement) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const bg = barva(s.backgroundColor);
    if (bg.videt && r.width && r.height) page.drawRectangle({ x: X(r.left), y: Y(r.bottom), width: r.width * m, height: r.height * m, color: bg.barva });
    for (const [w, c, y] of [[s.borderTopWidth, s.borderTopColor, r.top], [s.borderBottomWidth, s.borderBottomColor, r.bottom - parseFloat(s.borderBottomWidth)]] as const) {
      const v = parseFloat(w);
      if (v) page.drawRectangle({ x: X(r.left), y: Y(y + v), width: r.width * m, height: v * m, color: barva(c).barva });
    }
    if (el instanceof HTMLImageElement) {
      const o = obrazky.get(el.src);
      if (o) page.drawImage(o, { x: X(r.left), y: Y(r.bottom), width: r.width * m, height: r.height * m });
    }
    for (const n of el.childNodes) {
      if (n instanceof HTMLElement) prvek(n);
      else if (n.nodeType === Node.TEXT_NODE) slova(n as Text, s);
    }
  };

  const slova = (n: Text, s: CSSStyleDeclaration) => {
    const px = parseFloat(s.fontSize);
    const font = f[pismo(s)]!;
    const color = barva(s.color).barva;
    platno.font = `${s.fontWeight} ${px}px ${s.fontFamily}`;
    const nad = platno.measureText('H');
    const vyska = nad.fontBoundingBoxAscent + nad.fontBoundingBoxDescent;
    const mezery = parseFloat(s.letterSpacing) || 0;
    const rozsah = document.createRange();
    const kus = (od: number, po: number) => {
      rozsah.setStart(n, od);
      rozsah.setEnd(n, po);
      const rr = [...rozsah.getClientRects()].filter((r) => r.width > 0);
      if (!rr.length) return;
      // Slovo zalomené uprostřed (dlouhý e-mail) a velké nadpisy se kreslí po písmenech.
      if (po - od > 1 && (rr.length > 1 || px > 20)) { for (let i = od; i < po; i++) kus(i, i + 1); return; }
      const r = rr[0];
      const ucari = r.top + (r.height - vyska) / 2 + nad.fontBoundingBoxAscent;
      // Každý prohlížeč měří písmo trochu jinak (Safari, Linux). Slovo se proto rozestupem písmen srovná přesně na šířku, kterou má na stránce.
      const text = n.data.slice(od, po);
      const size = px * m;
      const rozdil = (r.width * m - font.widthOfTextAtSize(text, size)) / text.length;
      const rozestup = Math.min(Math.max(rozdil, mezery * m - size * 0.08), mezery * m + size * 0.08);
      page.pushOperators(setCharacterSpacing(rozestup));
      page.drawText(text, { x: X(r.left), y: Y(ucari), size, font, color });
      page.pushOperators(setCharacterSpacing(0));
    };
    for (const w of n.data.matchAll(/[^\s\u00a0]+/g)) kus(w.index, w.index + w[0].length);
  };

  prvek(koren);
}

export async function vyrobPdf(html: string, info: { nazev: string; autor: string; jazyk: string; foto: string }): Promise<Uint8Array> {
  // Neviditelná stránka ve skutečné velikosti.
  const list = document.createElement('div');
  list.className = 'cv-list';
  list.lang = info.jazyk;
  list.innerHTML = html;
  document.body.append(list);
  // Písma, která jsou na stránce vidět, a jejich načtení v prohlížeči (kvůli rozložení) i pro PDF.
  const pouzita = new Map<Klic, string>();
  for (const el of list.querySelectorAll<HTMLElement>('*')) {
    if (![...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim())) continue;
    const s = getComputedStyle(el);
    pouzita.set(pismo(s), `${s.fontWeight} 13px ${s.fontFamily.split(',')[0]}`);
  }
  try {
    await Promise.all([...pouzita.values()].map((x) => document.fonts.load(x, 'Žř')));
    const doc = await PDFDocument.create();
    doc.registerFontkit(fontkit as never);
    doc.setTitle(info.nazev);
    doc.setAuthor(info.autor);
    doc.setLanguage(info.jazyk);
    // Bez slitků (fi, fl), ať se text z PDF dobře kopíruje.
    const vloz = (b: ArrayBuffer) => doc.embedFont(b, { features: { liga: false, clig: false, calt: false }, subset: false });
    const f: Fonty = {};
    for (const k of pouzita.keys()) f[k] = await vloz(await nactiFont(k));
    const obrazky = new Map();
    for (const i of list.querySelectorAll('img')) {
      i.src = info.foto;
      await i.decode();
      obrazky.set(i.src, await doc.embedJpg(i.src));
    }
    const k = vejdiSe(list);
    kresli(doc.addPage([...A4]), list.firstElementChild as HTMLElement, k, f, obrazky);
    return await doc.save();
  } finally {
    list.remove();
  }
}
