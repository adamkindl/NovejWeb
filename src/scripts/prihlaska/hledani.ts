// Hledání profese v českém rejstříku. Používá ho formulář i server (automatické vyplnění).
import type { Radek } from '../../../worker/prihlaska/profese';

export const bezDiakritiky = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function najdi(radky: Radek[], dotaz: string, kolik = 8): Radek[] {
  const slova = bezDiakritiky(dotaz).split(/[^a-z0-9]+/).filter(Boolean);
  if (!slova.length) return radky.slice(0, kolik);
  const cely = slova.join(' ');
  const vysledky: [number, number, Radek][] = [];
  radky.forEach((r, i) => {
    const nazvy = [bezDiakritiky(r[1]), bezDiakritiky(r[2])];
    const vse = ` ${nazvy.join(' | ')} | ${r[3]}`;
    // Každé napsané slovo musí začínat některé slovo v názvu.
    if (!slova.every((s) => vse.includes(` ${s}`))) return;
    const dalsi = r[3].split(' | ');
    const body =
      nazvy.includes(cely) ? 0
      : dalsi.includes(cely) ? 1
      : nazvy.some((n) => n.startsWith(cely)) ? 2
      : dalsi.some((n) => n.startsWith(cely)) ? 3
      : slova.every((s) => nazvy.some((n) => ` ${n}`.includes(` ${s}`))) ? 4 : 5;
    // Vlastní slovník (krátké id slovem) má přednost, pak kratší název.
    vysledky.push([body * 1000 + (/^[0-9a-f]{8}$/.test(r[0]) ? 100 : 0) + r[1].length, i, r]);
  });
  return vysledky.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, kolik).map((x) => x[2]);
}
