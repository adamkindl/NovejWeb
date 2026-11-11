// Konfigurace kalkulačky „kolik ti zbyde".
//
// PRAVIDLO (viz PLAN.md a DATA-OVERENO.md): žádné číslo se nesmí vymyslet.
// Sem patří jen hodnoty ověřené u oficiálních zdrojů. Co ověřené není,
// má `value: null`, `verified: false` a poznámku `TODO: ověřit`;
// kalkulačka u toho zobrazí upozornění a nechá uživatele zadat vlastní hodnotu.

export interface Source {
  label: string;
  url: string;
}

export interface ConfigItem {
  id: string;
  label: string;
  /** Hodnota v jednotce `unit`. `null` = zatím neověřeno, nepočítat. */
  value: number | null;
  unit: '%' | 'CHF/rok' | 'CHF/měsíc';
  verified: boolean;
  /** Datum ověření (ISO), `null` u neověřených položek. */
  verifiedOn: string | null;
  sources: Source[];
  /** Krátké vysvětlení pro návštěvníka. */
  note: string;
}

/** Datum, ke kterému tým hodnoty naposledy ověřil. */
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

export const withholdingTax: ConfigItem = {
  id: 'quellensteuer',
  label: 'Srážková daň (Quellensteuer)',
  value: null, // TODO: ověřit – sazby jsou kantonální, viz `withholdingTaxA0ByCanton`
  unit: '%',
  verified: false,
  verifiedOn: null,
  sources: [{ label: 'ESTV – Quellensteuer, tarify kantonů', url: 'https://www.estv.admin.ch/de/quellensteuer' }],
  note: 'Sazba závisí na kantonu, výši mzdy, rodinném stavu a dětech (tarif A0 = svobodný bez dětí). Ověřené tabulky zatím nemáme – zadej sazbu z tarifu svého kantonu.',
};

export const healthInsurance: ConfigItem = {
  id: 'kvg',
  label: 'Zdravotní pojištění',
  value: null, // TODO: ověřit – měsíční pojistné i to, jestli do 3 měsíců stačí EHIC a české pojištění
  unit: 'CHF/měsíc',
  verified: false,
  verifiedOn: null,
  sources: [
    {
      label: 'Vischer – povinné zdravotní pojištění',
      url: 'https://www.vischer.com/en/knowledge/blog/compulsory-health-insurance-is-an-exemption-possible',
    },
    { label: 'Společná instituce KVG', url: 'https://www.kvg.org' },
  ],
  note: 'Kdo pracuje ve Švýcarsku, podléhá obecně švýcarskému povinnému pojištění. Jestli při pobytu do 3 měsíců stačí české pojištění a evropský průkaz (EHIC), ještě ověřujeme. Zadej částku, kterou budeš opravdu platit.',
};

export const bvg: ConfigItem = {
  id: 'bvg',
  label: 'BVG (penzijní pojištění)',
  value: null, // TODO: ověřit – vstupní práh a jak se týká krátkých pobytů
  unit: '%',
  verified: false,
  verifiedOn: null,
  sources: [],
  note: 'Kalkulačka ho zatím nepočítá. Jestli a kdy se u krátkých pobytů strhává, ještě ověřujeme.',
};

/** Položky, které se zobrazují v sekci „Odkud čísla bereme". */
export const verifiedItems: ConfigItem[] = [ahvIvEo, alv, alvCeiling];
export const unverifiedItems: ConfigItem[] = [withholdingTax, nbu, healthInsurance, bvg];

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

/**
 * Sazba srážkové daně v % pro tarif A0 podle kantonu.
 * TODO: ověřit – doplnit z tarifních tabulek kantonů (ESTV). Sazba se navíc mění
 * s výší mzdy, takže sem nakonec přijde tabulka pásem, ne jedno číslo.
 * Dokud tu hodnota pro kanton není, zadává sazbu uživatel ručně.
 */
export const withholdingTaxA0ByCanton: Record<string, number | null> = {};
