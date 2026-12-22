// Ukázkové výpočty na úvodní stránce. Počítá je stejná funkce jako kalkulačka (calc.ts), z oficiálních
// tarifů srážkové daně a průměrné prémie zdravotního pojištění (dospělý 26+). Mzdy jsou jen vstup příkladu,
// netvrdíme, že jsou typické. Bez ubytování, jídla a cesty (ty zadává člověk v kalkulačce sám).
import { calculate } from './calc';
import { ahvIvEo, alv, alvCeiling, cantons, healthPremium, withholdingRate, withholdingTax } from '../data/calculator';

type Tariff = { min: number; bands: [number, number][] };
// Všechny roky; bere se ten, pro který platí withholdingTaxMeta.json (přechod na nový rok = jen přegenerovat data).
const files = import.meta.glob('../../public/data/qst/*/*.json', { eager: true, import: 'default' }) as Record<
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
  /** Kanton má v ESTV jen tarif s církevní daní (JU). */
  churchOnly: boolean;
  /** Odkaz do kalkulačky s předvyplněnými údaji. */
  href: string;
  query: string;
}

export function computeExample(canton: string, gross: number, months: number): Example {
  const entry = Object.entries(files).find(([path]) => path.endsWith(`/${withholdingTax.year}/${canton.toLowerCase()}.json`));
  // JU má v ESTV jen tarif s církevní daní (A0Y); ostatní bez ní (A0N).
  const tariffs = entry?.[1].tariffs ?? {};
  const tariff = tariffs.A0N ?? tariffs.A0Y;
  if (!tariff) throw new Error(`Chybí tarif A0 pro kanton ${canton}`);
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
  const query = `mzda=${gross}&kanton=${canton}&mesicu=${months}`;
  return {
    canton,
    cantonName: cantons.find((c) => c.code === canton)?.name ?? canton,
    gross,
    months,
    taxPct,
    ahvPerMonth: (gross * ahvIvEo.value!) / 100,
    alvPerMonth: (Math.min(gross, alvCeiling.value! / 12) * alv.value!) / 100,
    taxPerMonth: Math.max((gross * taxPct) / 100, tariff.min),
    healthPerMonth: health,
    left: Math.round(r.leftAfterTravel),
    churchOnly: !tariffs.A0N,
    query,
    href: `/?${query}#kalkulacka`,
  };
}

// Ukázka pro výplatní pásku: jeden měsíc ve Valais.
export const EXAMPLES: Example[] = [computeExample('VS', 4000, 1)];

/** Kolik zbyde při dané mzdě v každém kantonu (srážková daň + zdravotní pojištění 26+; bez ubytování, jídla a cesty). */
export const MAP_GROSS = 4000;
export const MAP_MONTHS = 1;
export function leftByRegion(gross = MAP_GROSS, months = MAP_MONTHS) {
  const out: Record<string, { left: number; taxPct: number; health: number; churchOnly: boolean }> = {};
  for (const c of cantons) {
    const entry = Object.entries(files).find(([path]) => path.endsWith(`/${withholdingTax.year}/${c.code.toLowerCase()}.json`));
    const tariffs = entry?.[1].tariffs ?? {};
    // JU má v ESTV jen tarif s církevní daní (A0Y); ostatní bez ní (A0N).
    const tariff = tariffs.A0N ?? tariffs.A0Y;
    if (!tariff) throw new Error(`Chybí tarif pro ${c.code}`);
    const health = healthPremium(withholdingTax.year, 'adult', c.code);
    if (health === undefined) throw new Error(`Chybí prémie pro ${c.code}`);
    const taxPct = withholdingRate(tariff, gross);
    const r = calculate({ gross, months, taxPct, taxMin: tariff.min, nbuPct: 0, housing: 0, food: 0, transport: 0, travel: 0, health });
    out[c.code] = { left: Math.round(r.leftAfterTravel), taxPct, health, churchOnly: !tariffs.A0N };
  }
  return out;
}
