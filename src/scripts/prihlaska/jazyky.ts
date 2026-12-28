// Jazyky v životopise: libovolný jazyk ze seznamu a úroveň.
import type { Radek } from '../../../worker/prihlaska/profese';
import { bezDiakritiky } from './hledani';
import { JAZYKY_CS } from './jazyky-seznam';
import { MAX_JAZYKU, UROVNE, type ZnalostJazyka } from './typy';

/** Jak lidé jazyku říkají, když to není jeho název v seznamu. */
const JINAK: Record<string, string> = {
  de: 'nemecky', gsw: 'svycarstina | svycarsky | schwyzerdutsch', nl: 'holandstina | holandsky | vlamstina | vlamsky | flamstina', zh: 'mandarinstina | mandarinsky', fil: 'tagalog', fa: 'farsi',
  ro: 'moldavstina | moldavsky', cse: 'znakova rec', svk: 'znakova rec', rm: 'romansstina',
};
/** „spanelstina“ → „spanelsky“, „turectina“ → „turecky“ */
const jakMluvi = (n: string) => n.replace(/ctina$/, 'cky').replace(/stina$/, 'sky');

/** Řádky ve stejném tvaru jako profese, ať je hledá stejná funkce. */
export const JAZYKY_RADKY = JAZYKY_CS.map(([k, n]): Radek => [k, n, n, [jakMluvi(bezDiakritiky(n)), JINAK[k]].filter(Boolean).join(' | ')]);
export const nazevJazyka = (k: string) => JAZYKY_CS.find((x) => x[0] === k)?.[1] ?? '';

/** Čím formulář začíná. Bez úrovně se jazyk do životopisu nepíše. */
export const ZACATEK = ['de', 'en'];
export const prazdneJazyky = (): ZnalostJazyka[] => ZACATEK.map((k) => ({ k, u: '' }));

/** Jazyky z uložených údajů, z odkazu nebo z požadavku. Starší verze měla napevno čtyři pole. */
export function ctiJazyky(o: Record<string, unknown>): ZnalostJazyka[] {
  if (!Array.isArray(o.jaz)) {
    const stare = ['de', 'en', 'fr', 'it'].filter((k) => o[k]).map((k) => ({ k, u: o[k] }));
    return stare.length ? ctiJazyky({ jaz: [...stare, ...prazdneJazyky()] }) : prazdneJazyky();
  }
  const jaz: ZnalostJazyka[] = [];
  for (const x of o.jaz as (Partial<ZnalostJazyka> | null)[]) {
    const k = typeof x?.k === 'string' && nazevJazyka(x.k) ? x.k : '';
    const u = ([...UROVNE, 'M'] as unknown[]).includes(x?.u) ? x!.u! : '';
    if ((k || u) && !jaz.some((y) => k && y.k === k) && jaz.length < MAX_JAZYKU) jaz.push({ k, u });
  }
  return jaz;
}
