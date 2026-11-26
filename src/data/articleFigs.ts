// Hlavní číslo / odpověď ke každému článku. Používá výpis článků i hlavička článku.
// Hodnoty jsou z ověřené konfigurace, ať se nerozejdou s kalkulačkou.
import { ahvIvEo, alv, PERMIT_FREE_MONTHS } from './calculator';

const pct = (n: number) => `${n.toLocaleString('cs-CZ')} %`;

export const articleFigs: Record<string, { fig: string; figNote: string }> = {
  'jak-poznat-neduveryhodnou-agenturu': { fig: '45 CHF + 5 %', figNote: 'víc si švýcarská agentura vzít nesmí' },
  'co-se-ti-strhne-ze-mzdy': { fig: `${pct(ahvIvEo.value!)} + ${pct(alv.value!)}`, figNote: 'na pojištění, k tomu daň podle regionu' },
  'prace-do-3-mesicu-ohlaseni': { fig: `${PERMIT_FREE_MONTHS} měsíce`, figNote: 'v roce můžeš pracovat bez povolení' },
  'zdravotni-pojisteni': { fig: 'Ano, od 1. dne', figNote: 'i na pár měsíců, zhruba 418–740 CHF měsíčně' },
  'prescasy-a-dovolena': { fig: '+25 %', figNote: 'za přesčas, k tomu aspoň 4 týdny dovolené' },
  'uraz-v-praci-a-mimo-ni': { fig: 'Firma i ty', figNote: 'úraz v práci platí firma, mimo práci ty ze mzdy' },
};
