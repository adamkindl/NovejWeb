// PDF z hotové HTML stránky, vyrábí se v prohlížeči. Fotka tak z počítače zákazníka nikam neodchází.
// Prohlížeč stránku rozloží, my přečteme polohu každého slova a na stejné místo ho nakreslíme do PDF.
// Text v PDF zůstane textem, takže jde kopírovat a hledat.
import { PDFDocument, rgb, setCharacterSpacing, type PDFFont, type PDFPage } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { SIRKA, vejdiSe } from './velikost';

const A4 = [595.28, 841.89] as const;
const PX = A4[0] / SIRKA;

const FONTY = { inter: '/fonts/cv/Inter-400.ttf', interB: '/fonts/cv/Inter-650.ttf', serif: '/fonts/cv/SourceSerif4-400.ttf' };
type Fonty = Record<keyof typeof FONTY, PDFFont>;

let soubory: Promise<Record<keyof typeof FONTY, ArrayBuffer>> | null = null;
function nactiFonty() {
  soubory ??= Promise.all(Object.entries(FONTY).map(async ([k, url]) => {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url}: ${r.status}`);
    return [k, await r.arrayBuffer()] as const;
  })).then((a) => Object.fromEntries(a) as Record<keyof typeof FONTY, ArrayBuffer>);
  // Nepovedené stažení se nesmí zapamatovat, příště se zkusí znovu.
  soubory.catch(() => { soubory = null; });
  return soubory;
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
    const font = s.fontFamily.includes('Serif') ? f.serif : Number(s.fontWeight) >= 600 ? f.interB : f.inter;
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
      if (mezery) page.pushOperators(setCharacterSpacing(mezery * m));
      page.drawText(n.data.slice(od, po), { x: X(r.left), y: Y(ucari), size: px * m, font, color });
      if (mezery) page.pushOperators(setCharacterSpacing(0));
    };
    for (const w of n.data.matchAll(/[^\s\u00a0]+/g)) kus(w.index, w.index + w[0].length);
  };

  prvek(koren);
}

export async function vyrobPdf(html: string, info: { nazev: string; autor: string; jazyk: string; foto: string }): Promise<Uint8Array> {
  const data = await nactiFonty();
  await Promise.all(['400 13px "CV Inter"', '650 13px "CV Inter"', '400 23px "CV Serif"'].map((x) => document.fonts.load(x, 'Žř')));

  // Neviditelná stránka ve skutečné velikosti.
  const list = document.createElement('div');
  list.className = 'cv-list';
  list.lang = info.jazyk;
  list.innerHTML = html;
  document.body.append(list);
  try {
    const doc = await PDFDocument.create();
    doc.registerFontkit(fontkit as never);
    doc.setTitle(info.nazev);
    doc.setAuthor(info.autor);
    doc.setLanguage(info.jazyk);
    // Bez slitků (fi, fl), ať se text z PDF dobře kopíruje.
    const vloz = (b: ArrayBuffer) => doc.embedFont(b, { features: { liga: false, clig: false, calt: false }, subset: false });
    const f: Fonty = { inter: await vloz(data.inter), interB: await vloz(data.interB), serif: await vloz(data.serif) };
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
