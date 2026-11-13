// Ukázkové výpočty na úvodní stránce. Počítá je stejná funkce jako kalkulačka (calc.ts), z oficiálních
// tarifů srážkové daně a průměrné prémie zdravotního pojištění (dospělý 26+). Mzdy jsou jen vstup příkladu,
// netvrdíme, že jsou typické. Bez ubytování, jídla a cesty (ty zadává člověk v kalkulačce sám).
import { calculate } from './calc';
import { ahvIvEo, alv, cantons, healthPremium, withholdingRate, withholdingTax } from '../data/calculator';

type Tariff = { min: number; bands: [number, number][] };
const files = import.meta.glob('../../public/data/qst/2026/*.json', { eager: true, import: 'default' }) as Record<
  string,
  { tariffs: Record<string, Tariff> }
>;

export interface Example {
  canton: string;
  cantonName: string;
  gross: number;
  months: number;
  taxPct: number;
  ahvPerMonth: number;
  alvPerMonth: number;
  taxPerMonth: number;
  healthPerMonth: number;
  /** Co zbyde za celý pobyt po odvodech, srážkové dani a zdravotním pojištění. */
  left: number;
  /** Odkaz do kalkulačky s předvyplněnými údaji. */
  href: string;
  query: string;
}

export function computeExample(canton: string, gross: number, months: number): Example {
  const entry = Object.entries(files).find(([path]) => path.endsWith(`/${canton.toLowerCase()}.json`));
  const tariff = entry?.[1].tariffs.A0N;
  if (!tariff) throw new Error(`Chybí tarif A0N pro region ${canton}`);
  const taxPct = withholdingRate(tariff, gross);
  const health = healthPremium(withholdingTax.year, 'adult', canton);
  if (health === undefined) throw new Error(`Chybí prémie zdravotního pojištění pro ${canton}`);
  const r = calculate({
    gross,
    months,
    taxPct,
    taxMin: tariff.min,
    nbuPct: 0,
    housing: 0,
    food: 0,
    transport: 0,
    travel: 0,
    health,
  });
  const query = `mzda=${gross}&region=${canton}&mesicu=${months}`;
  return {
    canton,
    cantonName: cantons.find((c) => c.code === canton)?.name ?? canton,
    gross,
    months,
    taxPct,
    ahvPerMonth: (gross * ahvIvEo.value!) / 100,
    alvPerMonth: (Math.min(gross, 148200 / 12) * alv.value!) / 100,
    taxPerMonth: Math.max((gross * taxPct) / 100, tariff.min),
    healthPerMonth: health,
    left: Math.round(r.leftAfterTravel),
    query,
    href: `/?${query}#kalkulacka`,
  };
}

export const EXAMPLES: Example[] = [
  computeExample('VS', 4000, 3),
  computeExample('ZH', 4500, 3),
  computeExample('GR', 4200, 6),
];
