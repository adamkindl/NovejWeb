// Hlavní číslo / odpověď ke každému článku. Používá výpis článků i hlavička článku.
// Hodnoty jsou z ověřené konfigurace, ať se nerozejdou s kalkulačkou.
import { ahvIvEo, alv, PERMIT_FREE_MONTHS } from './calculator';

const pct = (n: number) => `${n.toLocaleString('cs-CZ')} %`;

export const articleFigs: Record<string, { fig: string; figNote: string }> = {
  'jak-poznat-neduveryhodnou-agenturu': { fig: '45 CHF + 5 %', figNote: 'víc si švýcarská agentura vzít nesmí' },
  'co-se-ti-strhne-ze-mzdy': { fig: `${pct(ahvIvEo.value!)} + ${pct(alv.value!)}`, figNote: 'na pojištění, k tomu daň podle kantonu' },
  'prace-do-3-mesicu-ohlaseni': { fig: `${PERMIT_FREE_MONTHS} měsíce`, figNote: 'v roce můžeš pracovat bez povolení' },
  'zdravotni-pojisteni': { fig: 'Ano, od 1. dne', figNote: 'i na pár měsíců, zhruba 418–740 CHF měsíčně' },
  'prescasy-a-dovolena': { fig: '+25 %', figNote: 'za přesčas, k tomu aspoň 4 týdny dovolené' },
  'uraz-v-praci-a-mimo-ni': { fig: 'Firma i ty', figNote: 'úraz v práci platí firma, mimo práci ty ze mzdy' },
  'cisnik-ve-svycarsku': { fig: '3 713 CHF', figNote: 'nejnižší hrubá mzda v restauraci podle L-GAV 2026' },
  'kuchar-ve-svycarsku': { fig: '4 528 CHF', figNote: 'nejnižší hrubá mzda vyučeného kuchaře podle L-GAV 2026' },
  'pokojska-ve-svycarsku': { fig: '3 713 CHF', figNote: 'nejnižší hrubá mzda v hotelu podle L-GAV 2026' },
  'instruktor-lyzovani-ve-svycarsku': { fig: 'Bez povolení', figNote: 'na sjezdovce, mimo ni potřebuješ povolení kantonu' },
  'ubytovani-a-strava': { fig: 'Max. 990 CHF', figNote: 'měsíčně za pokoj a jídlo v gastru, když nemáte nic písemně' },
  'kolik-stoji-zivot-ve-svycarsku': { fig: 'Asi 2× dráž', figNote: 'než v Česku podle Eurostatu za rok 2025' },
  'podpora-v-nezamestnanosti-po-navratu': { fig: 'Formulář U1', figNote: 'švýcarská práce se ti v Česku započítá' },
  'prace-ve-svycarsku-bez-agentury': { fig: '0 CHF', figNote: 'za zprostředkování, když si práci najdeš sám' },
  'dane-v-cesku-z-prace-ve-svycarsku': { fig: 'Většinou ne', figNote: 'mzdu zdaněnou ve Švýcarsku Česko už nedaní' },
};
