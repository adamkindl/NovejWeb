// Konfigurace kalkulačky „kolik ti zbyde".
//
// PRAVIDLO (viz PLAN.md a DATA-OVERENO.md): žádné číslo se nesmí vymyslet.
// Sem patří jen hodnoty ověřené u oficiálních zdrojů. Co ověřené není,
// má `value: null`, `verified: false` a poznámku `TODO: ověřit`;
// kalkulačka u toho zobrazí upozornění a nechá uživatele zadat vlastní hodnotu.

import withholdingTaxMeta from './withholdingTaxMeta.json';
import healthPremiums from './healthPremiums.json';

export interface Source {
  label: string;
  url: string;
}

export interface ConfigItem {
  id: string;
  label: string;
  /** Hodnota v jednotce `unit`. `null` = zatím neověřeno, nepočítat. */
  value: number | null;
  unit: '%' | 'CHF/rok' | 'CHF/měsíc' | 'Kč/měsíc';
  verified: boolean;
  /** Datum ověření (ISO), `null` u neověřených položek. */
  verifiedOn: string | null;
  sources: Source[];
  /** Krátké vysvětlení pro návštěvníka. */
  note: string;
}

/** Datum, ke kterému jsou hodnoty naposledy ověřené. */
export const VERIFIED_ON = '2026-11-11';
/** Rok, pro který sazby platí. Pro 2027 se mění tarify srážkové daně – znovu zkontrolovat. */
export const VALID_FOR_YEAR = 2026;

const SRC_RATES_2026: Source = {
  label: 'Federální sociální pojištění – sazby k 1. 1. 2026',
  url: 'https://sozialversicherungen.admin.ch/de/d/6877/download',
};

// ---------- Ověřeno ----------

export const ahvIvEo: ConfigItem = {
  id: 'ahv-iv-eo',
  label: 'AHV/IV/EO (důchodové, invalidní a náhrada výdělku)',
  value: 5.3, // AHV 4,35 + IV 0,7 + EO 0,25
  unit: '%',
  verified: true,
  verifiedOn: VERIFIED_ON,
  sources: [SRC_RATES_2026],
  note: 'Podíl zaměstnance, strhává se z celé hrubé mzdy.',
};

export const alv: ConfigItem = {
  id: 'alv',
  label: 'ALV (pojištění v nezaměstnanosti)',
  value: 1.1,
  unit: '%',
  verified: true,
  verifiedOn: VERIFIED_ON,
  sources: [
    SRC_RATES_2026,
    { label: 'ahv-iv.ch – Merkblatt 2.08', url: 'https://www.ahv-iv.ch/p/2.08.d' },
  ],
  note: 'Podíl zaměstnance, jen z části mzdy do ročního stropu.',
};

export const alvCeiling: ConfigItem = {
  id: 'alv-ceiling',
  label: 'Strop mzdy pro ALV',
  value: 148200,
  unit: 'CHF/rok',
  verified: true,
  verifiedOn: VERIFIED_ON,
  sources: alv.sources,
  note: 'Z části mzdy nad tento strop se ALV neplatí.',
};

// ---------- Neověřeno – zadává uživatel ----------

export const nbu: ConfigItem = {
  id: 'nbu',
  label: 'NBU (úrazové pojištění mimo práci)',
  value: null, // TODO: ověřit – výše není pevná, závisí na odvětví a pojišťovně zaměstnavatele
  unit: '%',
  verified: false,
  verifiedOn: null,
  sources: [
    {
      label: 'Beobachter – úrazové pojištění',
      url: 'https://www.beobachter.ch/geld/versicherungen/so-sind-sie-bei-unfallen-richtig-abgesichert-606468',
    },
  ],
  note: 'Povinné od průměrně 8 hodin týdně u jednoho zaměstnavatele a strhává se ze mzdy. Výše se liší podle zaměstnavatele – najdeš ji ve smlouvě nebo na výplatní pásce.',
};

// ---------- Srážková daň: oficiální tarify ESTV ----------

/**
 * Sazby srážkové daně bereme z oficiálních tarifních souborů ESTV (tarif A0 = svobodný, bez dětí).
 * Soubory pro jednotlivé kantony jsou v `public/data/qst/<rok>/` a generuje je
 * `scripts/build-withholding-tax.mjs`. Pro rok 2027 se tarify mění – stáhnout nové soubory a skript pustit znovu.
 */
export const withholdingTax = {
  id: 'quellensteuer',
  label: 'Srážková daň (Quellensteuer)',
  year: withholdingTaxMeta.year,
  /** Datum, kdy jsme soubory stáhli z webu ESTV. */
  downloadedOn: '2026-11-11',
  dataPath: `/data/qst/${withholdingTaxMeta.year}`,
  cantons: withholdingTaxMeta.cantons as Record<string, { fileDate: string; validFrom: string; tariffs: string[] }>,
  sources: [
    {
      label: `ESTV – tarify srážkové daně ${withholdingTaxMeta.year} (soubory pro mzdové systémy)`,
      url: 'https://www.estv.admin.ch/de/quellensteuertarife-import-in-lohnbuchhaltungssysteme',
    },
  ] as Source[],
  note: 'Sazba závisí na regionu a výši měsíční hrubé mzdy. Počítáme tarif A0 (svobodný, bez dětí). Máš-li jinou rodinnou situaci, zadej vlastní sazbu.',
};

/** Jeden tarif z JSON souboru kantonu: `bands` = [mzda od (CHF/měsíc), sazba v %]. */
export interface WithholdingTariff {
  min: number;
  bands: [number, number][];
}

/** Sazba pro danou hrubou měsíční mzdu: poslední pásmo, které začíná nejvýš na této mzdě. */
export function withholdingRate(tariff: WithholdingTariff, gross: number): number {
  let lo = 0;
  let hi = tariff.bands.length - 1;
  if (gross < tariff.bands[0][0]) return tariff.bands[0][1];
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (tariff.bands[mid][0] <= gross) lo = mid;
    else hi = mid - 1;
  }
  return tariff.bands[lo][1];
}

/** Datum, kdy jsme pravidla a prémie zdravotního pojištění ověřili na webu BAG. */
export const HEALTH_VERIFIED_ON = '2026-11-12';

export const healthInsurance: ConfigItem = {
  id: 'kvg',
  label: 'Zdravotní pojištění',
  value: null, // zadává uživatel, nebo se předvyplní průměrná prémie regionu (healthPremiums.json)
  unit: 'CHF/měsíc',
  verified: true,
  verifiedOn: HEALTH_VERIFIED_ON,
  sources: [
    {
      label: 'BAG – Kurzarbeitende in der Schweiz',
      url: 'https://www.bag.admin.ch/de/krankenversicherung-kurzarbeitende-in-der-schweiz',
    },
    {
      label: 'BAG – Prämienvergleich (průměrné prémie podle regionů)',
      url: 'https://www.bag.admin.ch/de/krankenversicherung-praemienvergleich',
    },
  ],
  note: 'Podle BAG musí mít švýcarské zdravotní pojištění i občané EU/EFTA, kteří pracují do 3 měsíců, a to od začátku práce. Výjimka platí jen při rovnocenném soukromém pojištění pro léčbu ve Švýcarsku, o osvobození rozhoduje region. Skutečná cena závisí na pojišťovně, franšíze a modelu, zadej proto částku, kterou budeš platit.',
};

/** Průměrné měsíční prémie OKP podle kantonu (BAG), generované skriptem scripts/build-health-premiums.mjs. */
export const healthPremiumData = healthPremiums;
export type PremiumAge = 'young' | 'adult';
export function healthPremium(year: number, age: PremiumAge, canton: string): number | undefined {
  const forYear = (healthPremiums.years as Record<string, Record<PremiumAge, Record<string, number>>>)[String(year)];
  return forYear?.[age]?.[canton];
}

export const bvg: ConfigItem = {
  id: 'bvg',
  label: 'BVG (penzijní pojištění)',
  value: null, // Výši srážky určuje pensijní fond zaměstnavatele, jednotná sazba neexistuje.
  unit: '%',
  verified: false,
  verifiedOn: null,
  sources: [
    { label: 'BSV – Eintrittsschwelle', url: 'https://www.bsv.admin.ch/bsv/de/home/glossar/eintrittsschwelle.html' },
    { label: 'BVV 2, čl. 1j (fedlex)', url: 'https://www.fedlex.admin.ch/eli/cc/1984/543_543_543/de' },
  ],
  note: 'Smlouva nejvýš na 3 měsíce se do BVG nepojišťuje. Delší smlouva ano (při roční mzdě nad 22 680 CHF), výši srážky ale určuje fond zaměstnavatele, proto ji kalkulačka nepočítá.',
};

/** Do kolika měsíců smlouvy se BVG nestrhává (BVV 2, čl. 1j odst. 1 písm. b). */
export const BVG_FREE_MONTHS = 3;

/** Průměrná hrubá měsíční mzda v Česku (ČSÚ, předběžné údaje). Jen pro srovnání ve výsledku kalkulačky. */
export const czAverageWage: ConfigItem = {
  id: 'cz-average-wage',
  label: 'Průměrná hrubá mzda v Česku (2. čtvrtletí 2026)',
  value: 51966,
  unit: 'Kč/měsíc',
  verified: true,
  verifiedOn: '2026-11-18',
  sources: [{ label: 'ČSÚ – Průměrné mzdy 2. čtvrtletí 2026', url: 'https://csu.gov.cz/rychle-informace/prumerne-mzdy-2-ctvrtleti-2026' }],
  note: 'Předběžný údaj ČSÚ ze 3. 9. 2026, hrubá mzda. Kalkulačka s ní srovnává, kolik ti ve Švýcarsku zbyde za měsíc.',
};

/** Položky, které se zobrazují v sekci „Odkud čísla bereme". */
export const verifiedItems: ConfigItem[] = [ahvIvEo, alv, alvCeiling, czAverageWage];
export const unverifiedItems: ConfigItem[] = [nbu, bvg];

// ---------- Pravidla pro povolení (ověřeno, bez čísel do výpočtu) ----------

/** Do kolika měsíců v roce lze pracovat bez povolení (jen ohlášení zaměstnavatelem). */
export const PERMIT_FREE_MONTHS = 3;

export interface Fact {
  id: string;
  title: string;
  text: string;
  verifiedOn: string;
  sources: Source[];
}

export const facts: Fact[] = [
  {
    id: 'kvg',
    title: 'Zdravotní pojištění',
    text: 'Švýcarské pojištění je povinné i při práci do 3 měsíců, od začátku práce. Výjimka je jen při rovnocenném soukromém pojištění pro léčbu ve Švýcarsku. Průměrné prémie regionů jsou z tabulky BAG.',
    verifiedOn: HEALTH_VERIFIED_ON,
    sources: healthInsurance.sources,
  },
  {
    id: 'quellensteuer',
    title: `Srážková daň ${withholdingTaxMeta.year}`,
    text: 'Tarif A0 (svobodný, bez dětí) pro všech 26 regionů, přímo z tarifních souborů federální daňové správy.',
    verifiedOn: VERIFIED_ON,
    sources: withholdingTax.sources,
  },
  {
    id: 'meldeverfahren',
    title: 'Práce do 3 měsíců v roce',
    text: 'Jako občan EU nepotřebuješ povolení. Zaměstnavatel tě ale musí nahlásit (Meldeverfahren), nejpozději den před nástupem.',
    verifiedOn: VERIFIED_ON,
    sources: [
      { label: 'ch.ch', url: 'https://www.ch.ch/de/arbeit/als-auslander-in-der-schweiz-arbeiten/' },
      {
        label: 'SEM – Meldeverfahren',
        url: 'https://www.sem.admin.ch/sem/de/home/themen/fza_schweiz-eu-efta/meldeverfahren/ref_faq.html',
      },
    ],
  },
  {
    id: 'permit-l',
    title: 'Práce na 3 až 12 měsíců',
    text: 'Potřebuješ povolení L (Kurzaufenthaltsbewilligung).',
    verifiedOn: VERIFIED_ON,
    sources: [
      {
        label: 'WEKA – povolení L',
        url: 'https://www.weka.ch/themen/personal/arbeitsvertraege-und-reglemente/arbeitsbewilligungen/article/kurzaufenthaltsbewilligung-euefta-die-bestimmungen-der-l-bewilligung/',
      },
    ],
  },
  {
    id: 'bu',
    title: 'Úraz v práci',
    text: 'Pojištění pracovních úrazů (BU) platí zaměstnavatel. Ze mzdy se ti neodečítá.',
    verifiedOn: VERIFIED_ON,
    sources: [
      {
        label: 'Beobachter – UVG',
        url: 'https://www.beobachter.ch/geld/versicherungen/unfallversicherung-knie-kaputt-unfall-oder-nicht',
      },
    ],
  },
];

// ---------- Kantony ----------

export interface Canton {
  code: string;
  name: string;
}

export const cantons: Canton[] = [
  { code: 'AG', name: 'Aargau' },
  { code: 'AI', name: 'Appenzell Innerrhoden' },
  { code: 'AR', name: 'Appenzell Ausserrhoden' },
  { code: 'BE', name: 'Bern' },
  { code: 'BL', name: 'Basel-Landschaft' },
  { code: 'BS', name: 'Basel-Stadt' },
  { code: 'FR', name: 'Fribourg' },
  { code: 'GE', name: 'Ženeva (Genève)' },
  { code: 'GL', name: 'Glarus' },
  { code: 'GR', name: 'Graubünden' },
  { code: 'JU', name: 'Jura' },
  { code: 'LU', name: 'Luzern' },
  { code: 'NE', name: 'Neuchâtel' },
  { code: 'NW', name: 'Nidwalden' },
  { code: 'OW', name: 'Obwalden' },
  { code: 'SG', name: 'St. Gallen' },
  { code: 'SH', name: 'Schaffhausen' },
  { code: 'SO', name: 'Solothurn' },
  { code: 'SZ', name: 'Schwyz' },
  { code: 'TG', name: 'Thurgau' },
  { code: 'TI', name: 'Ticino' },
  { code: 'UR', name: 'Uri' },
  { code: 'VD', name: 'Vaud' },
  { code: 'VS', name: 'Wallis (Valais)' },
  { code: 'ZG', name: 'Zug' },
  { code: 'ZH', name: 'Curych (Zürich)' },
];
