// Údaje z formuláře a české popisky. Sdílí je prohlížeč i server.
// Cizojazyčné texty sem nepatří: prohlížeč je dostane až po zaplacení (worker/prihlaska).

export type Rod = 'z' | 'm';
export interface Zkusenost { t: string; f: string; m: string; c: string; z: string; a: string; b: string; u: number[] }
export interface Udaje {
  poz: string; rod: Rod; jm: string; tel: string; em: string; nar: string; od: string;
  byt: string; stat: string; rid: string; foto: string; bezFotky: boolean;
  p: Zkusenost[]; de: string; en: string; fr: string; it: string; sk: string; sko: string; skr: string;
  hotel: string; obec: string;
}

export const JAZYK = ['cs', 'de', 'fr', 'it', 'en'] as const;
export const JAZYK_NAZEV = ['Česky', 'Německy', 'Francouzsky', 'Italsky', 'Anglicky'] as const;
export const VZHLEDY = ['Klasický', 'Boční sloupec', 'Tmavá hlavička', 'První práce'] as const;
export const UROVNE = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;

export const MISTA_CS = { firma: 'Firma', hotel: 'Hotel', rest: 'Restaurace', bar: 'Kavárna nebo bar', jid: 'Jídelna', lyze: 'Lyžařská škola', obchod: 'Obchod', sklad: 'Sklad', stavba: 'Stavba', dilna: 'Dílna', tovarna: 'Továrna', farma: 'Farma', nemocnice: 'Nemocnice', skola: 'Škola', urad: 'Úřad', domacnost: 'Domácnost' } as const;
export const ZEME_CS = { cz: 'Česko', sk: 'Slovensko', at: 'Rakousko', de: 'Německo', ch: 'Švýcarsko', it: 'Itálie', fr: 'Francie', gb: 'Velká Británie', pl: 'Polsko', nl: 'Nizozemsko', es: 'Španělsko', ie: 'Irsko', no: 'Norsko', us: 'USA' } as const;
export const SKOLY_CS = { zs: 'Základní škola', vyuc: 'Výuční list', mat: 'Střední škola s maturitou', vos: 'Vyšší odborná škola', vs: 'Vysoká škola' } as const;

/** Kolik prací a kolik úkolů u jedné práce se vejde, aby životopis zůstal na jedné straně. */
export const MAX_PRACI = 4;
export const MAX_UKOLU = 6;

/** „5/2024“, „5. 2024“ i „05.2024“ → „05.2024“. Samotný rok zůstane rokem. Jinak null. */
export function mesic(s: string): string | null {
  const t = s.replace(/\s/g, '');
  if (/^(19|20)\d\d$/.test(t)) return t;
  const m = /^(\d{1,2})[./-]+((?:19|20)\d\d)$/.exec(t);
  return m && +m[1] >= 1 && +m[1] <= 12 ? `${m[1].padStart(2, '0')}.${m[2]}` : null;
}
