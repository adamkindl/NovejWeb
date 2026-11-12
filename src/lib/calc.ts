import { ahvIvEo, alv, alvCeiling } from '../data/calculator';

export interface CalcInput {
  /** Hrubá měsíční mzda v CHF. */
  gross: number;
  months: number;
  /** Srážková daň v % z hrubé měsíční mzdy (z tarifu kantonu, nebo zadaná uživatelem). */
  taxPct: number;
  /** Minimální srážková daň v CHF za měsíc, pokud ji tarif kantonu má. */
  taxMin?: number;
  /** NBU v % z hrubé mzdy (zadává uživatel). */
  nbuPct: number;
  /** Měsíční náklady v CHF. */
  housing: number;
  food: number;
  transport: number;
  health: number;
  /** Jednorázově: cesta tam a zpět v CHF. */
  travel: number;
  /** Vlastní náklady přidané uživatelem: součet měsíčních a součet jednorázových, v CHF. */
  extraMonthly?: number;
  extraOnce?: number;
}

export interface CalcResult {
  grossTotal: number;
  ahvIvEo: number;
  alv: number;
  nbu: number;
  tax: number;
  netTotal: number;
  costsTotal: number;
  left: number;
  travel: number;
  leftAfterTravel: number;
}

/** Vše za celý pobyt, v CHF. Výsledek je orientační odhad. */
export function calculate(i: CalcInput): CalcResult {
  const pct = (base: number, p: number) => (base * p) / 100;

  const grossTotal = i.gross * i.months;
  const ahv = pct(i.gross, ahvIvEo.value!) * i.months;
  // ALV se platí jen z části mzdy do stropu (roční strop přepočtený na měsíc).
  const alvBase = Math.min(i.gross, alvCeiling.value! / 12);
  const alvTotal = pct(alvBase, alv.value!) * i.months;
  const nbu = pct(i.gross, i.nbuPct) * i.months;
  // Pravidlo z dokumentace ESTV: když mzda × sazba vyjde pod minimální daň, platí minimální daň.
  const tax = Math.max(pct(i.gross, i.taxPct), i.taxMin ?? 0) * i.months;

  const netTotal = grossTotal - ahv - alvTotal - nbu - tax;
  const costsTotal = (i.housing + i.food + i.transport + i.health + (i.extraMonthly ?? 0)) * i.months + (i.extraOnce ?? 0);
  const left = netTotal - costsTotal;

  return {
    grossTotal,
    ahvIvEo: ahv,
    alv: alvTotal,
    nbu,
    tax,
    netTotal,
    costsTotal,
    left,
    travel: i.travel,
    leftAfterTravel: left - i.travel,
  };
}
