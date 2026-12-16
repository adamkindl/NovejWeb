// Stránky kantonů (/kanton/<slug>): adresa a krátký název pro nadpisy. Kódy odpovídají `cantons` v calculator.ts.
export interface CantonPage {
  code: string;
  slug: string;
  /** Krátký název do vět a nadpisů („Kolik ti zbyde v kantonu Valais?“). */
  short: string;
}

export const cantonPages: CantonPage[] = [
  { code: 'AG', slug: 'aargau', short: 'Aargau' },
  { code: 'AI', slug: 'appenzell-innerrhoden', short: 'Appenzell Innerrhoden' },
  { code: 'AR', slug: 'appenzell-ausserrhoden', short: 'Appenzell Ausserrhoden' },
  { code: 'BE', slug: 'bern', short: 'Bern' },
  { code: 'BL', slug: 'basel-landschaft', short: 'Basel-Landschaft' },
  { code: 'BS', slug: 'basel-stadt', short: 'Basel-Stadt' },
  { code: 'FR', slug: 'fribourg', short: 'Fribourg' },
  { code: 'GE', slug: 'zeneva', short: 'Ženeva' },
  { code: 'GL', slug: 'glarus', short: 'Glarus' },
  { code: 'GR', slug: 'graubunden', short: 'Graubünden' },
  { code: 'JU', slug: 'jura', short: 'Jura' },
  { code: 'LU', slug: 'luzern', short: 'Luzern' },
  { code: 'NE', slug: 'neuchatel', short: 'Neuchâtel' },
  { code: 'NW', slug: 'nidwalden', short: 'Nidwalden' },
  { code: 'OW', slug: 'obwalden', short: 'Obwalden' },
  { code: 'SG', slug: 'st-gallen', short: 'St. Gallen' },
  { code: 'SH', slug: 'schaffhausen', short: 'Schaffhausen' },
  { code: 'SO', slug: 'solothurn', short: 'Solothurn' },
  { code: 'SZ', slug: 'schwyz', short: 'Schwyz' },
  { code: 'TG', slug: 'thurgau', short: 'Thurgau' },
  { code: 'TI', slug: 'ticino', short: 'Ticino' },
  { code: 'UR', slug: 'uri', short: 'Uri' },
  { code: 'VD', slug: 'vaud', short: 'Vaud' },
  { code: 'VS', slug: 'valais', short: 'Valais' },
  { code: 'ZG', slug: 'zug', short: 'Zug' },
  { code: 'ZH', slug: 'curych', short: 'Curych' },
];

export const cantonPage = (code: string) => cantonPages.find((c) => c.code === code);
