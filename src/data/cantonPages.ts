// Stránky kantonů (/kanton/<slug>): adresa a krátký název pro nadpisy. Kódy odpovídají `cantons` v calculator.ts.
export interface CantonPage {
  code: string;
  slug: string;
  /** Krátký název do vět a nadpisů („Kolik ti zbyde v kantonu Valais?“). */
  short: string;
  /** Úřední jazyky kantonu, hlavní první. Zdroj: EDA/FDFA About Switzerland, „Languages“ (ověřeno 16. 12. 2026). */
  langs: Lang[];
}

export type Lang = 'de' | 'fr' | 'it' | 'rm';
export const langNames: Record<Lang, string> = { de: 'němčina', fr: 'francouzština', it: 'italština', rm: 'rétorománština' };

export const cantonPages: CantonPage[] = [
  { code: 'AG', slug: 'aargau', short: 'Aargau', langs: ['de'] },
  { code: 'AI', slug: 'appenzell-innerrhoden', short: 'Appenzell Innerrhoden', langs: ['de'] },
  { code: 'AR', slug: 'appenzell-ausserrhoden', short: 'Appenzell Ausserrhoden', langs: ['de'] },
  { code: 'BE', slug: 'bern', short: 'Bern', langs: ['de', 'fr'] },
  { code: 'BL', slug: 'basel-landschaft', short: 'Basel-Landschaft', langs: ['de'] },
  { code: 'BS', slug: 'basel-stadt', short: 'Basel-Stadt', langs: ['de'] },
  { code: 'FR', slug: 'fribourg', short: 'Fribourg', langs: ['fr', 'de'] },
  { code: 'GE', slug: 'zeneva', short: 'Ženeva', langs: ['fr'] },
  { code: 'GL', slug: 'glarus', short: 'Glarus', langs: ['de'] },
  { code: 'GR', slug: 'graubunden', short: 'Graubünden', langs: ['de', 'rm', 'it'] },
  { code: 'JU', slug: 'jura', short: 'Jura', langs: ['fr'] },
  { code: 'LU', slug: 'luzern', short: 'Luzern', langs: ['de'] },
  { code: 'NE', slug: 'neuchatel', short: 'Neuchâtel', langs: ['fr'] },
  { code: 'NW', slug: 'nidwalden', short: 'Nidwalden', langs: ['de'] },
  { code: 'OW', slug: 'obwalden', short: 'Obwalden', langs: ['de'] },
  { code: 'SG', slug: 'st-gallen', short: 'St. Gallen', langs: ['de'] },
  { code: 'SH', slug: 'schaffhausen', short: 'Schaffhausen', langs: ['de'] },
  { code: 'SO', slug: 'solothurn', short: 'Solothurn', langs: ['de'] },
  { code: 'SZ', slug: 'schwyz', short: 'Schwyz', langs: ['de'] },
  { code: 'TG', slug: 'thurgau', short: 'Thurgau', langs: ['de'] },
  { code: 'TI', slug: 'ticino', short: 'Ticino', langs: ['it'] },
  { code: 'UR', slug: 'uri', short: 'Uri', langs: ['de'] },
  { code: 'VD', slug: 'vaud', short: 'Vaud', langs: ['fr'] },
  { code: 'VS', slug: 'valais', short: 'Valais', langs: ['fr', 'de'] },
  { code: 'ZG', slug: 'zug', short: 'Zug', langs: ['de'] },
  { code: 'ZH', slug: 'curych', short: 'Curych', langs: ['de'] },
];

export const cantonPage = (code: string) => cantonPages.find((c) => c.code === code);
