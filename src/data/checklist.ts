// Obsah PDF checklistu. Z tohohle souboru se skládá tisková stránka `/checklist-tisk`
// a z ní `public/checklist-wayvya.pdf` (příkaz `npm run checklist:pdf`).
//
// Pravidlo z PLAN.md platí i tady: žádné vymyšlené číslo ani právní tvrzení.
// Fakta jsou doložená v DATA-OVERENO.md. Co ověřené není, patří do sekce `unverified: true`
// a je to formulované jako „zjisti si", ne jako rada.

import { ahvIvEo, alv, alvCeiling, PERMIT_FREE_MONTHS, type Source } from './calculator';

export interface ChecklistItem {
  /** Co si člověk odškrtne. */
  text: string;
  /** Krátké vysvětlení pod tím. */
  note?: string;
}

export interface ChecklistSection {
  id: string;
  title: string;
  intro?: string;
  /** Témata, která ještě nemáme ověřená z oficiálních zdrojů. */
  unverified?: boolean;
  items: ChecklistItem[];
}

const pct = (n: number) => `${n.toLocaleString('cs-CZ')} %`;

// Stropy poplatků švýcarských agentur: GebV-AVG (SR 823.113) čl. 2 a 3, viz DATA-OVERENO.md.
const SWISS_AGENCY_MAX_REGISTRATION_CHF = 45;
const SWISS_AGENCY_MAX_COMMISSION_PCT = 5;

export const checklist: ChecklistSection[] = [
  {
    id: 'smlouva',
    title: 'Než podepíšeš smlouvu',
    items: [
      { text: 'Znám přesný název a adresu zaměstnavatele.' },
      {
        text: 'Mám písemnou smlouvu a rozumím jí.',
        note: 'Hledej hrubou mzdu, pracovní dobu a srážky za ubytování a stravu.',
      },
      {
        text: 'Smlouvu mám se švýcarským zaměstnavatelem, nebo se švýcarskou agenturou s povolením.',
        note: 'Česká agentura tě nemůže zaměstnat a „půjčit" švýcarské firmě. Švýcarský zákon pronájem pracovníků ze zahraničí nedovoluje.',
      },
      {
        text: 'Agentura, přes kterou jdu, má povolení.',
        note: 'Českou najdeš ve vyhledávání agentur práce na webu MPSV, švýcarskou v seznamu SECO.',
      },
      {
        text: 'Agentura po mně nechce peníze, které chtít nesmí.',
        note: `Česká agentura za zprostředkování práce nesmí chtít nic. Švýcarská nejvýš ${SWISS_AGENCY_MAX_REGISTRATION_CHF} CHF zápisné a provizi ${SWISS_AGENCY_MAX_COMMISSION_PCT} % z první hrubé roční mzdy, a tu až po uzavření smlouvy.`,
      },
      { text: 'Nikomu jsem neposlal peníze předem ani originály dokladů.' },
      {
        text: 'Spočítal jsem si, kolik mi zbyde.',
        note: 'Kalkulačka na webu Wayvya odečte srážky i náklady za celý pobyt.',
      },
    ],
  },
  {
    id: 'odjezd',
    title: 'Než odjedeš',
    items: [
      {
        text: 'Vím, jestli potřebuju povolení.',
        note: `Do ${PERMIT_FREE_MONTHS} měsíců v roce ho jako občan EU nepotřebuješ. Na ${PERMIT_FREE_MONTHS} až 12 měsíců potřebuješ povolení L.`,
      },
      {
        text: 'Zaměstnavatel mě nahlásil úřadům.',
        note: `Při práci do ${PERMIT_FREE_MONTHS} měsíců to musí udělat nejpozději den před nástupem. Požádej o potvrzení.`,
      },
      {
        text: 'Znám sazbu NBU.',
        note: 'Pojištění úrazů mimo práci se ti strhává ze mzdy, pokud pracuješ průměrně aspoň 8 hodin týdně. Sazba je ve smlouvě.',
      },
      {
        text: 'Vím, kde budu bydlet a kolik za to zaplatím.',
        note: 'Když bydlení zajišťuje zaměstnavatel, chtěj cenu písemně.',
      },
      { text: 'Mám platný cestovní doklad.', note: 'Zkontroluj, do kdy platí.' },
      { text: 'Kopie smlouvy a dokladů mám v telefonu i online.' },
    ],
  },
  {
    id: 'vyplata',
    title: 'Po první výplatě',
    intro: 'Vezmi si výplatní pásku a porovnej ji se smlouvou.',
    items: [
      { text: `AHV/IV/EO je ${pct(ahvIvEo.value!)} z hrubé mzdy.` },
      {
        text: `ALV je ${pct(alv.value!)} z hrubé mzdy.`,
        note: `Platí se jen z části mzdy do ${alvCeiling.value!.toLocaleString('cs-CZ')} CHF ročně.`,
      },
      { text: 'NBU odpovídá sazbě ze smlouvy.' },
      { text: 'Za úraz v práci (BU) se mi nic nestrhává.', note: 'To platí zaměstnavatel.' },
      {
        text: 'Srážková daň odpovídá tarifu mého regionu.',
        note: 'Sazbu pro svobodného bez dětí ti po výběru regionu ukáže kalkulačka.',
      },
      { text: 'Srážky za ubytování a stravu sedí se smlouvou.' },
      { text: 'Schovávám si smlouvu a všechny výplatní pásky.' },
      {
        text: `Když se pobyt protáhne přes ${PERMIT_FREE_MONTHS} měsíce, řeším povolení L.`,
      },
    ],
  },
  {
    id: 'zjisti',
    title: 'Na co se ještě zeptat',
    intro: 'Tohle zatím nemáme ověřené z oficiálních zdrojů, takže ti neporadíme jak. Jen ať na to nezapomeneš.',
    unverified: true,
    items: [
      {
        text: 'Zdravotní pojištění: jak ho budeš mít.',
        note: 'Podle BAG je švýcarské pojištění povinné od začátku práce, i do 3 měsíců. Výjimka je jen při rovnocenném soukromém pojištění pro léčbu ve Švýcarsku. Zeptej se zaměstnavatele, kdo ho zařídí, a svého regionu, jak se žádá o osvobození.',
      },
      {
        text: 'Daně a sociální pojištění v Česku.',
        note: 'Zjisti, jestli máš práci v zahraničí někde hlásit a jak se švýcarský příjem řeší v českém daňovém přiznání.',
      },
      {
        text: 'Penzijní pojištění BVG.',
        note: 'Zeptej se zaměstnavatele, jestli se ti bude strhávat.',
      },
      {
        text: 'Účet na výplatu.',
        note: 'Zeptej se zaměstnavatele, na jaký účet ti může mzdu posílat.',
      },
    ],
  },
];

/** Zdroje k faktům v checklistu (stejné jako u kalkulačky a článků). */
export const checklistSources: Source[] = [
  { label: 'Sazby AHV/IV/EO a ALV 2026', url: 'https://www.ahv-iv.ch/p/2.01.d' },
  { label: 'Tarify srážkové daně 2026 (ESTV)', url: 'https://www.estv.admin.ch/de/quellensteuertarife-import-in-lohnbuchhaltungssysteme' },
  { label: 'Úrazové pojištění (Beobachter)', url: 'https://www.beobachter.ch/geld/versicherungen/so-sind-sie-bei-unfallen-richtig-abgesichert-606468' },
  { label: 'Práce cizinců ve Švýcarsku (ch.ch)', url: 'https://www.ch.ch/de/arbeit/als-auslander-in-der-schweiz-arbeiten/' },
  { label: 'Ohlášení práce do 3 měsíců (SEM)', url: 'https://www.sem.admin.ch/de/meldeverfahren' },
  { label: 'Zákon o zaměstnanosti, § 58', url: 'https://www.zakonyprolidi.cz/cs/2004-435' },
  { label: 'Švýcarský zákon AVG, čl. 9 a 12', url: 'https://www.fedlex.admin.ch/eli/cc/1991/392_392_392/de' },
  { label: 'Vyhláška GebV-AVG, čl. 2 a 3', url: 'https://www.fedlex.admin.ch/eli/cc/1991/425_425_425/de' },
  { label: 'Seznam agentur SECO', url: 'https://www.seco.admin.ch/de/private-arbeitsvermittlung-und-personalverleih' },
  { label: 'Vyhledávání agentur práce (MPSV)', url: 'https://mpsv.gov.cz/hledani-agentur-prace' },
];

/**
 * Osnova ručně dodaného PDF (`public/checklist-wayvya.pdf`), ukazuje se u formuláře na úvodní stránce.
 * Když se PDF změní, uprav i tohle.
 */
export const pdfOutline = [
  { title: 'Než podepíšeš smlouvu', when: 'Doma' },
  { title: 'Co si zabalit a zařídit', when: 'Před odjezdem' },
  { title: 'Prvních čtrnáct dní', when: 'Na místě' },
  { title: 'Zdravotní pojištění', when: 'Do 3 měsíců' },
  { title: 'První výplata', when: 'Konec měsíce' },
];

/** Cesta k PDF v `public/`. */
export const CHECKLIST_PDF_PATH = '/checklist-wayvya.pdf';
