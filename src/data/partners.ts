// Partnerské (affiliate) odkazy.
//
// Pravidla:
// - `url` je prázdný, dokud nemáme skutečný partnerský odkaz z partnerského programu.
//   Prázdný = partner se nikde na webu nezobrazí. Nikdy sem nedávej vymyšlený nebo zkušební odkaz.
// - Odkaz z programu „pozvi kamaráda“ (Wise, Revolut) sem nepatří: podmínky těchto programů
//   zakazují sdílet ho veřejně. Patří sem jen odkaz z partnerského programu (Partnerize, Rakuten, Impact).
// - Každé tvrzení v `facts` musí mít zdroj a datum ověření, stejně jako zbytek webu.
// - Jakmile je aspoň jeden odkaz vyplněný, web sám přepne texty „nebereme provize“
//   a na stránce O webu ukáže, jak partnerské odkazy fungují (viz `hasPartners`).

export interface Partner {
  name: string;
  /** Partnerský odkaz. Prázdný = vypnuto. */
  url: string;
  /** K čemu to je, krátce. */
  what: string;
  /** Ověřená fakta, 1–2 krátké věty. */
  facts: string;
  sources: { label: string; url: string }[];
  verifiedOn: string;
}

export const partners = {
  wise: {
    name: 'Wise',
    url: '',
    what: 'Když chceš poslat franky z výplaty domů v korunách.',
    facts: 'Směňuje za středový kurz a poplatek ti ukáže předem. Založení a vedení účtu nic nestojí.',
    sources: [{ label: 'ceník Wise', url: 'https://wise.com/cz/pricing/' }],
    verifiedOn: '2026-12-17',
  },
  revolut: {
    name: 'Revolut',
    url: '',
    what: 'Když chceš kartou platit ve frankách.',
    facts: 'Tarif Standard je zdarma. Ve všední dny směníš bez poplatku do 25 000 Kč měsíčně, nad to a o víkendu zaplatíš 1 %.',
    sources: [{ label: 'ceník Revolut Standard', url: 'https://www.revolut.com/en-CZ/legal/standard-fees/' }],
    verifiedOn: '2026-12-17',
  },
  airalo: {
    name: 'Airalo',
    url: '',
    what: 'Když chceš mít data v mobilu hned po příjezdu.',
    facts: 'Švýcarsko nepatří do roamingu EU, data z české SIM se tam platí podle ceníku operátora. Airalo prodává datovou eSIM pro Švýcarsko, telefon ji ale musí umět.',
    sources: [
      { label: 'roaming v EU (europa.eu)', url: 'https://europa.eu/youreurope/citizens/consumers/internet-telecoms/mobile-roaming-costs/index_cs.htm' },
      { label: 'eSIM pro Švýcarsko (Airalo)', url: 'https://www.airalo.com/switzerland-esim' },
    ],
    verifiedOn: '2026-12-17',
  },
} satisfies Record<string, Partner>;

export type PartnerId = keyof typeof partners;

/** Jen partneři se skutečným odkazem. */
export const activePartners = (ids: string[]) =>
  ids.flatMap((id) => {
    const p = (partners as Record<string, Partner>)[id];
    return p && p.url ? [{ id, ...p }] : [];
  });

/** Má web aspoň jeden živý partnerský odkaz? Podle toho se mění texty o provizích. */
export const hasPartners = Object.values(partners).some((p: Partner) => p.url !== '');

/** Věta o nezávislosti: dokud nejsou partnerské odkazy, platí „nebereme provize“. */
export const independenceShort = hasPartners
  ? 'Nejsme agentura a od agentur ani zaměstnavatelů nic nebereme.'
  : 'Nejsme agentura a nebereme provize.';
