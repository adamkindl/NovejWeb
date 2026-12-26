// Výpočet mzdy pro AI asistenta. Jazykový model počítá nespolehlivě, takže když je v otázce částka nebo kanton,
// spočítáme čísla tady (stejná funkce a stejné tarify jako kalkulačka) a model je jen řekne.
import { calculate } from '../src/lib/calc';
import { cantons, healthPremium, withholdingRate, withholdingTax, type WithholdingTariff } from '../src/data/calculator';

/** Nejnižší mzdy L-GAV od 1. 1. 2027 (DATA-OVERENO.md): bez vyučení a s vyučením. Pro otázky bez částky. */
const L_GAV_MIN = [3735, 4555];

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Jak lidé kantonům a známým místům říkají (bez diakritiky, i ve skloňování). */
const PLACES: [RegExp, string[]][] = [
  [/argau/, ['AG']],
  [/innerrhoden/, ['AI']],
  [/ausserrhoden/, ['AR']],
  [/appenzell(?!.{0,3}(inner|ausser))/, ['AI', 'AR']],
  [/\bbern|interlaken|grindelwald|wengen|gstaad|adelboden/, ['BE']],
  [/(basel|basilej).{0,3}(land|venkov)/, ['BL']],
  [/(basel|basilej)(?!.{0,3}(land|venkov))/, ['BS']],
  [/fribour|freibur|friburk/, ['FR']],
  [/zenev|genev|\bgenf/, ['GE']],
  [/glarus/, ['GL']],
  [/graubund|grison|\bdavos|moritz|\barosa|\blaax|\bchur\b/, ['GR']],
  [/\bjura\b|\bjure\b|\bjury\b/, ['JU']],
  [/luzern|lucern/, ['LU']],
  [/neuchatel|neuenburg/, ['NE']],
  [/nidwald/, ['NW']],
  [/obwald|engelberg/, ['OW']],
  [/gallen|havel\b/, ['SG']],
  [/schaffhaus/, ['SH']],
  [/solothurn/, ['SO']],
  [/schwyz/, ['SZ']],
  [/thurgau/, ['TG']],
  [/ticin|tessin|lugan|locarn|ascon/, ['TI']],
  [/\buri\b|andermatt/, ['UR']],
  [/\bvaud|lausann|montreux/, ['VD']],
  [/valais|wallis|zermatt|verbier|saas.?fee/, ['VS']],
  [/\bzug(u|em)?\b/, ['ZG']],
  [/curych|curich|zurich|zuerich|winterthur/, ['ZH']],
];

export function findCantons(q: string): string[] {
  const t = plain(q);
  return [...new Set(PLACES.flatMap(([re, codes]) => (re.test(t) ? codes : [])))];
}

/** Částky, které můžou být měsíční hrubá mzda ve francích: 1 000 až 20 000. Letopočty, koruny, eura a roční mzdy ne. */
export function findWages(q: string): number[] {
  const t = plain(q).replace(/\u00a0/g, ' ');
  const out: number[] = [];
  const take = (n: number, before: string, after: string) => {
    if (/^\s*(kc|korun|czk|eur|€|%)/.test(after) || /^.{0,14}(rocne|za rok)/.test(after)) return;
    const chf = /^\s*(chf|fr)/.test(after) || /(chf|fr\.?)\s*$/.test(before);
    if (n >= 2024 && n <= 2035 && !chf) return;
    if (n >= 1000 && n <= 20000 && !out.includes(n)) out.push(n);
  };
  for (const m of t.matchAll(/(?<![\d.,])(\d{1,2}[ .'’]\d{3}|\d{4,5})(?![\d]|[.,]\d)/g))
    take(Number(m[1].replace(/\D/g, '')), t.slice(0, m.index), t.slice(m.index + m[0].length));
  for (const m of t.matchAll(/(?<![\d.,])(\d{1,2}(?:[.,]\d)?)\s*(?:tisice?|tis\.?|k)(?![a-z])/g))
    take(Math.round(Number(m[1].replace(',', '.')) * 1000), t.slice(0, m.index), t.slice(m.index + m[0].length));
  return out.slice(0, 2);
}

/** Ptá se člověk na to, kolik mu zbyde? */
const asksNet = (q: string) => /zbyd|zbud|zustan|cist|na ruku|na ucet|vyplat|strhn|srazk|\bdan(e|i)?\b/.test(plain(q));

type TariffLoader = (canton: string) => Promise<WithholdingTariff>;

export interface WageDoc { title: string; url: string; text: string }

const chf = (n: number) => `${Math.round(n).toLocaleString('cs-CZ').replace(/\s/g, ' ')} CHF`;

/**
 * Podklad s výpočtem k otázce, nebo `null`, když není co počítat.
 * `earlier` jsou předchozí otázky (nejnovější první): z nich se doplní částka nebo kanton, na které člověk navazuje („a v Zugu?“).
 */
export async function wageDoc(question: string, earlier: string[], load: TariffLoader): Promise<WageDoc | null> {
  let wages = findWages(question);
  let codes = findCantons(question);
  const net = asksNet(question);
  if (!wages.length && !codes.length && !net) return null;
  // Samotný kanton bez řeči o penězích („jak se mluví v Bernu“) výpočet nepotřebuje.
  if (!wages.length && !net && !earlier.some((q) => findWages(q).length || asksNet(q))) return null;
  if (!wages.length) wages = earlier.map(findWages).find((w) => w.length) ?? [];
  if (!codes.length) codes = earlier.map(findCantons).find((c) => c.length) ?? [];
  if (!wages.length && !codes.length) return null;

  const guessed = !wages.length;
  if (guessed) {
    // Bez vyučení, s vyučením, nebo obojí, když to člověk nenapsal.
    const t = plain(question);
    const untrained = /bez (vyuc|praxe|skol)|nevyuc/.test(t);
    wages = untrained ? L_GAV_MIN.slice(0, 1) : /vyuc/.test(t) ? L_GAV_MIN.slice(1) : L_GAV_MIN;
  }
  codes = codes.slice(0, 4);
  const all = !codes.length;
  const list = all ? cantons.map((c) => c.code) : codes;
  const tariffs = await Promise.all(list.map(load));
  const year = withholdingTax.year;
  const name = (code: string) => cantons.find((c) => c.code === code)!.name;

  const lines = [
    `Přesný výpočet z kalkulačky webu pro rok ${year}: svobodný člověk bez dětí, bez církevní daně (v kantonu Jura s ní), celý měsíc, bez 13. platu.`,
    guessed
      ? 'V otázce není mzda. Počítáme s nejnižší hrubou mzdou v restauraci nebo hotelu: 3 735 CHF bez vyučení, 4 555 CHF s vyučením (se sezónní smlouvou je to do 30. 4. 2027 o něco míň). Řekni to v odpovědi.'
      : 'Částku z otázky bereme jako hrubou měsíční mzdu ve francích. Když ji člověk myslel jinak, výpočet nepoužij.',
    'V čisté mzdě ještě není odečtený úraz mimo práci (NBU, sazba je ve smlouvě), u smlouvy nad 3 měsíce ani penzijní pojištění (BVG).',
  ];

  for (const gross of wages) {
    const rows = list.map((code, i) => {
      const t = tariffs[i];
      const health = healthPremium(year, 'adult', code) ?? 0;
      const r = calculate({ gross, months: 1, taxPct: withholdingRate(t, gross), taxMin: t.min, nbuPct: 0, housing: 0, food: 0, transport: 0, travel: 0, health });
      return { code, r, health, young: healthPremium(year, 'young', code) ?? 0 };
    });
    const { ahvIvEo, alv } = rows[0].r;
    lines.push('', `Hrubá mzda ${chf(gross)} za měsíc: sociální pojištění ${chf(ahvIvEo)}, nezaměstnanost ${chf(alv)}.`);
    if (all) {
      const net = [...rows].sort((a, b) => b.r.netTotal - a.r.netTotal);
      const left = [...rows].sort((a, b) => b.r.left - a.r.left);
      const [hi, lo] = [net[0], net[net.length - 1]];
      const [best, worst] = [left[0], left[left.length - 1]];
      lines.push(
        `Kanton v otázce není, proto rozmezí. Čistá mzda po dani: od ${chf(lo.r.netTotal)} (${name(lo.code)}) do ${chf(hi.r.netTotal)} (${name(hi.code)}).`,
        `Po zaplacení průměrného zdravotního pojištění (od 26 let) zbyde od ${chf(worst.r.left)} (${name(worst.code)}) do ${chf(best.r.left)} (${name(best.code)}).`,
      );
    } else {
      for (const { code, r, health, young } of rows)
        lines.push(
          `${name(code)}: srážková daň ${chf(r.tax)}, čistá mzda ${chf(r.netTotal)}. Průměrné zdravotní pojištění si platí sám: ${chf(health)} (od 26 let) nebo ${chf(young)} (19–25 let). Po něm zbyde ${chf(r.netTotal - health)} nebo ${chf(r.netTotal - young)}.`,
        );
    }
  }

  const params = new URLSearchParams({ mzda: String(wages[0]) });
  if (codes.length === 1) params.set('kanton', codes[0]);
  return { title: 'Kalkulačka s tvými čísly', url: `/?${params}`, text: lines.join('\n') };
}
