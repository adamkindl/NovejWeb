// Životopis do Švýcarska: vyplnění, náhled, objednávka a stažení.
// Vyplněné údaje a fotka jsou uložené jen v prohlížeči. Dokumenty skládá server (worker/prihlaska), před zaplacením bez textu.
import { orez, otevri } from './foto';
import { najdi } from './hledani';
import { JAZYKY_RADKY, ZACATEK, ctiJazyky, nazevJazyka, prazdneJazyky } from './jazyky';
import { jazykMista } from './mista';
import { PREFIX, rozbal, sbal, veVnitrnim } from './prenos';
import {
  DUVODY_CS, DUVODY_SKUPINY, JAZYK, JAZYK_NAZEV, KURZY_CS, MAX_DUVODU, MAX_JAZYKU, MAX_PRACI, MAX_UKOLU, MAX_UMIM, MAX_VLASTNI, MAX_VYBER, MEZERY_CS, MISTA_CS, OSLOVENI_CS, POCITAC_CS, POMOC_CS, POVOLENI_CS, PRACI_S_UKOLY, PRILOHY_CS, SABLONY, SEZONY_CS, SKOLY_CS,
  STAV_CS, VELIKOST_CS, VOLNO_CS, ZEME_CS, mesic, mezera, type Udaje, type Zkusenost, type ZnalostJazyka,
} from './typy';
import { barvaSablony, obarvi, odstiny, paletaHtml, prebarvi, ukazPaletu, vymen } from './barvy';
import { SIRKA, vejdiSe } from './velikost';
import type { Radek } from '../../../worker/prihlaska/profese';

const root = document.getElementById('prihlaska')!;
const CENA = Number(root.dataset.cena);
const DNI = Number(root.dataset.dni);
const OTEVRENO = root.dataset.otevreno === '1';
const PRODEJCE = root.dataset.prodejce ?? '';
const API = '/api/prihlaska/';
const N = '\u00a0';

const ULOZENO = 'wayvya-prihlaska-2';
const KLIC = 'wayvya-prihlaska-klic';
/** Kolik úkolů je vidět, než člověk klikne na další. */
const UKOLU_HNED = 6;

type Obrazovka = 'napsat' | 'udaje' | 'nahled' | 'odemknout' | 'hotovo';
/** psat: člověk byl naposledy u psaní textu, po znovunačtení se tam vrátí. */
interface Stav { text: string; psat: boolean; jz: number; jzRucne: boolean; vz: number; barva: string; co: 'cv' | 'do' | 'em'; c: Udaje }
interface Klic { s: string; do: number; odemceno: boolean }
interface Dokumenty { cele: boolean; cv: string; dopis: string; email?: { predmet: string; telo: string }; duvod?: string; nejde?: number[] }

const novaPrace = (): Zkusenost => ({ t: '', f: '', v: '', m: 'firma', c: '', z: 'cz', a: '', b: '', u: [], g: '' });
const novy = (): Stav => ({
  text: '', psat: false, jz: 1, jzRucne: false, vz: 0, barva: '', co: 'cv',
  c: {
    poz: '', rod: 'z', jm: '', tel: '', em: '', ul: '', psc: '', mes: '', bz: 'cz', nar: '', ss: '', od: '', do: '', sez: '', byt: '', stat: 'cz', pov: 'n', rid: 'ne', foto: '', bezFotky: true,
    p: [], um: [], pom: [], jaz: prazdneJazyky(), sk: '', sko: '', skn: '', skm: '', skz: 'cz', ska: '', skr: '', kur: [], poc: [], vol: [], pri: [], hotel: '', obec: '', osl: '', kon: '', duv: [], vl: [],
  },
});

const cti = <X,>(k: string): X | null => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') as X; } catch { return null; } };
const pis = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* soukromé okno: jede se bez ukládání */ } };

let S = novy();
{
  const u = cti<Partial<Stav>>(ULOZENO);
  if (u?.c && Array.isArray(u.c.p)) S = { ...S, ...u, c: { ...S.c, ...u.c, p: u.c.p.map((x) => ({ ...novaPrace(), ...x, u: x.u.slice(0, MAX_UKOLU) })), jaz: ctiJazyky(u.c as unknown as Record<string, unknown>) } };
  for (const k of ['de', 'en', 'fr', 'it']) delete (S.c as unknown as Record<string, unknown>)[k];
  if (!SABLONY[S.vz]) S.vz = 0;
}
let klic = cti<Klic>(KLIC);
let hlaska = '';
let chyby: Record<string, string> = {};
let radky: Radek[] = [];
const ukolyPrace = new Map<string, string[]>();
const vsechnyUkoly = new Set<string>();
/** Člen Wayvya Plus má místo čísla platby přihlášení. */
const CLEN = 'clen';
const API_PLUS = '/api/plus/';
const zaplaceno = () => !!klic && klic.do * 1000 > Date.now();
const odemceno = () => zaplaceno() && klic!.odemceno;
const uloz = () => pis(ULOZENO, S);

const $ = <E extends HTMLElement = HTMLElement>(s: string) => root.querySelector<E>(s);
const esc = (s: unknown) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const kc = (n: number) => `${n}${N}Kč`;
const den = (d: Date) => `${d.getDate()}.${N}${d.getMonth() + 1}.${N}${d.getFullYear()}`;
const volej = async <X,>(adresa: string, telo?: unknown, api = API): Promise<{ status: number; d: X & { error?: string } }> => {
  const r = await fetch(api + adresa, telo === undefined ? undefined : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(telo) });
  return { status: r.status, d: await r.json() };
};

/* ---------- profese ---------- */

const profese = (id: string) => radky.find((r) => r[0] === id);
const nazev = (id: string) => profese(id)?.[S.c.rod === 'z' ? 2 : 1] ?? '';
/** Pole se seznamem je na profesi, nebo na jazyk („j“ a pořadí). */
const jeJazyk = (kam: string) => /^j\d$/.test(kam);
const nazevPole = (kam: string, id: string) => (jeJazyk(kam) ? nazevJazyka(id) : nazev(id));
async function nactiUkoly(id: string) {
  if (!id || ukolyPrace.has(id)) return;
  const { status, d } = await volej<{ kde?: string; u: string[] }>(`profese?id=${id}`);
  if (status === 200) ukolyPrace.set(id, d.u);
}

/* ---------- kontrola údajů ---------- */

const poradi = (s: string) => { const [a, b] = s.split('.'); return b ? +b * 12 + +a : +a * 12; };

function zkontroluj(): Record<string, string> {
  const e: Record<string, string> = {};
  const c = S.c;
  const povinne = (k: 'jm' | 'tel' | 'em' | 'ul' | 'psc' | 'mes' | 'nar' | 'od' | 'sk' | 'hotel' | 'obec', t: string) => { if (!c[k].trim()) e[k] = t; };
  if (!c.poz) e.poz = 'Vyber práci ze seznamu.';
  povinne('hotel', 'Napiš, komu píšeš.');
  povinne('obec', 'Napiš místo.');
  povinne('jm', 'Napiš jméno a příjmení.');
  povinne('tel', 'Bez telefonu ti nezavolají.');
  povinne('em', 'Bez e-mailu ti neodpoví.');
  if (c.em && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.em.trim())) e.em = 'Tenhle e-mail nevypadá správně.';
  if (c.tel && c.tel.replace(/\D/g, '').length < 9) e.tel = 'Číslo je moc krátké.';
  else if (c.tel && !/^\s*(\+|00)/.test(c.tel)) e.tel = 'Přidej předvolbu, třeba +420.';
  povinne('ul', 'Napiš ulici a číslo.');
  povinne('psc', 'Napiš PSČ.');
  povinne('mes', 'Napiš město.');
  povinne('nar', 'Vyber datum narození.');
  if (c.nar && (c.nar > new Date().toISOString().slice(0, 10) || c.nar < '1930')) e.nar = 'Zkontroluj datum narození.';
  povinne('od', 'Napiš, od kdy můžeš.');
  if (c.do && c.od && c.do <= c.od) e.do = 'Konec je dřív než začátek.';
  c.p.forEach((x, i) => {
    if (!x.f.trim() && x.m !== 'domacnost') e[`p${i}f`] = 'Napiš, jak se podnik jmenoval.';
    if (i < PRACI_S_UKOLY && !x.u.length && ukolyPrace.get(x.t)?.length) e[`p${i}u`] = 'Vyber aspoň jednu věc.';
    if (!x.t) e[`p${i}t`] = 'Vyber práci ze seznamu, nebo ji odeber.';
    if (!x.c.trim()) e[`p${i}c`] = 'Napiš město.';
    const a = mesic(x.a);
    const b = x.b.trim() ? mesic(x.b) : '';
    if (!a) e[`p${i}a`] = 'Napiš měsíc a rok, třeba 05.2024.';
    if (b === null) e[`p${i}b`] = 'Napiš měsíc a rok, nebo nech prázdné.';
    if (a && b && poradi(b) < poradi(a)) e[`p${i}b`] = 'Konec je dřív než začátek.';
  });
  c.jaz.forEach((x, i) => {
    if (x.u && !x.k) e[`j${i}`] = 'Vyber jazyk ze seznamu.';
    if (x.k && !x.u && !ZACATEK.includes(x.k)) e[`j${i}u`] = 'Vyber, jak ho umíš.';
  });
  povinne('sk', 'Vyber vzdělání.');
  if (c.sk && !mesic(c.skr)) e.skr = 'Napiš rok nebo měsíc a rok, třeba 06.2019.';
  if (c.ska.trim() && !mesic(c.ska)) e.ska = 'Napiš rok, nebo nech prázdné.';
  else if (c.ska.trim() && !e.skr && poradi(mesic(c.skr)!) < poradi(mesic(c.ska)!)) e.skr = 'Konec je dřív než začátek.';
  return e;
}
const vporadku = () => !Object.keys(zkontroluj()).length;

/** Co ještě není vyplněné, ukáže v náhledu vzor, ať je vidět, jak stránka bude vypadat. */
function proServer(): Udaje {
  const c = S.c;
  return { ...c, vl: c.vl.map((v) => ({ ...v, cs: ['', ''] })), foto: c.foto ? '1' : '', jm: c.jm.trim() || 'Jméno Příjmení', tel: c.tel || '+420 …', em: c.em || 'e-mail', hotel: c.hotel.trim() || 'Firma', ska: mesic(c.ska) ?? '', skr: mesic(c.skr) ?? '', p: c.p.map((x) => ({ ...x, a: mesic(x.a) ?? x.a, b: (x.b && mesic(x.b)) ?? x.b })) };
}

/* ---------- dokumenty ze serveru ---------- */

let doc: Dokumenty | null = null;
let docKlic = '';
async function nactiDokumenty(): Promise<void> {
  const telo = { c: proServer(), j: S.jz, vz: S.vz, ...(odemceno() ? { s: klic!.s } : {}) };
  const k = JSON.stringify(telo);
  if (k === docKlic && doc) return;
  docKlic = k;
  const { status, d } = await volej<Dokumenty>('dokument', telo);
  // Mezitím mohl člověk něco změnit, starší odpověď se zahodí.
  if (docKlic !== k) return;
  if (status !== 200) { docKlic = ''; throw new Error(String(status)); }
  doc = d;
  // Vlastní důvod, který server neumí přečíst (změnil se klíč), by z dopisu tiše zmizel. Raději to řekneme.
  if (d.nejde?.length) {
    S.c.vl = S.c.vl.filter((_, i) => !d.nejde!.includes(i));
    hlaska = 'Vlastní důvod do dopisu se nenačetl. Napiš ho prosím znovu.';
    kresli();
  }
}
let odklad = 0;
function obnov(cekat = 0) {
  clearTimeout(odklad);
  odklad = window.setTimeout(() => void nactiDokumenty().then(papiry, () => {
    const m = $('[data-papir]:not(.vyr)');
    if (m && !doc) m.innerHTML = '<p class="nic">Náhled se nenačetl. Zkontroluj připojení a zkus to znovu.</p>';
  }), cekat);
}
const list = (html: string) => `<div class="cv-obal"><div class="cv-papir" lang="${JAZYK[S.jz]}">${html}</div></div>`;
function papiry() {
  if (!doc) return;
  root.querySelectorAll<HTMLElement>('[data-papir]').forEach((el) => {
    const co = el.dataset.papir === 'ukaz' ? S.co : el.dataset.papir === 'vyr' ? 'cv' : (el.dataset.papir as Stav['co']);
    const m = doc!.email;
    el.innerHTML = co === 'em' && m
      ? `<div class="mejl" lang="${JAZYK[S.jz]}"><p class="pre">${esc(m.predmet)}</p>${m.telo.split('\n\n').map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('')}<button type="button" class="btn tm" data-kopie lang="cs">Zkopírovat text</button></div>`
      : list(obarvi(co === 'do' ? doc!.dopis : doc!.cv, odstiny(barva())));
    fotka(el);
  });
  srovnej();
  const chybi = $('#zmena');
  if (chybi) chybi.textContent = posledni === 'hotovo' && !doc.cele ? DUVODY[doc.duvod ?? 'odkaz'] ?? DUVODY.odkaz : '';
}
const fotka = (kde: ParentNode) => kde.querySelectorAll<HTMLImageElement>('img[data-foto]').forEach((i) => { i.src = S.c.foto; });

/* ---------- stavebnice formuláře ---------- */

type Volby = Record<string, string>;
const opt = (o: Volby, v: string) => Object.entries(o).map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${esc(t)}</option>`).join('');
const chyba = (k: string) => (chyby[k] ? `<em class="chy" id="ch-${k}">${chyby[k]}</em>` : '');
const aria = (k: string) => (chyby[k] ? ` aria-invalid="true" aria-describedby="ch-${k}"` : '');
// Políčko má popisek uvnitř nahoře. Poslední údaj je šířka: h = polovina řádku, t = třetina, c = dvě třetiny, jinak celý řádek.
const pole = (t: string, k: keyof Udaje, x = '', w = '') => `<label class="fl ${w}"><span>${t}</span><input data-c="${k}" value="${esc(S.c[k])}" ${x}${aria(k)}>${chyba(k)}</label>`;
const vyber = (t: string, k: keyof Udaje, o: Volby, w = '') => `<label class="fl ${w}"><span>${t}</span><select data-c="${k}"${aria(k)}>${opt(o, String(S.c[k]))}</select>${chyba(k)}</label>`;
const prac = (i: number, t: string, k: 'f' | 'v' | 'c' | 'a' | 'b', x = '', w = 'h') => `<label class="fl ${w}"><span>${t}</span><input data-p="${k}" data-i="${i}" value="${esc(S.c.p[i][k])}" ${x}${aria(`p${i}${k}`)}>${chyba(`p${i}${k}`)}</label>`;
const pracV = (i: number, t: string, k: 'm' | 'z', o: Volby, w = 'h') => `<label class="fl ${w}"><span>${t}</span><select data-p="${k}" data-i="${i}">${opt(o, S.c.p[i][k])}</select></label>`;
const prepinac = (k: 'jz' | 'co', o: [string, string][], v: string | number, popis: string) => `<div class="seg" role="group" aria-label="${popis}">${o.map(([a, t]) => `<button type="button" data-set="${k}" data-v="${a}" aria-pressed="${a === String(v)}">${t}</button>`).join('')}</div>`;
/** Pole na profesi: píše se do něj a pod ním se ukazují názvy ze seznamu. */
const profesePole = (t: string, kam: string, id: string, k: string, priklad: string, w = '') => `<div class="fl prof ${w}"><label><span>${t}</span><input data-prof="${kam}" value="${esc(nazevPole(kam, id))}" placeholder="${priklad}" autocomplete="off" role="combobox" aria-expanded="false" aria-autocomplete="list"${aria(k)}></label><div class="nab" role="listbox" hidden></div>${chyba(k)}</div>`;

type Vic = 'pom' | 'kur' | 'poc' | 'vol' | 'pri';
/** Další jazyk a nepovinné věci se přidávají z jedné nabídky, ve formuláři je vidět jen to, co si člověk vybral. */
const DALSI: [Vic, string, Volby, string][] = [
  ['kur', 'Kurzy a průkazy', KURZY_CS, ''], ['poc', 'Počítač', POCITAC_CS, ''], ['vol', 'Volný čas', VOLNO_CS, ''],
  ['pom', 'Kde ještě pomůžeš', POMOC_CS, 'Pomůžu '], ['pri', 'Co přiložíš', PRILOHY_CS, 'Přiložím: '],
];
function dalsiHtml(): string {
  const nabidka = DALSI.map(([k, t, o]) => {
    const plno = S.c[k].length >= MAX_VYBER;
    return `<optgroup label="${t}${plno ? `, nejvýš ${MAX_VYBER}` : ''}">${Object.entries(o).filter(([a]) => !S.c[k].includes(a)).map(([a, n]) => `<option value="${k}-${a}"${plno ? ' disabled' : ''}>${n}</option>`).join('')}</optgroup>`;
  }).join('');
  const vybrane = DALSI.flatMap(([k, , o, pred]) => S.c[k].filter((a) => o[a]).map((a) => `<button type="button" data-sti="${k}" data-v="${a}" aria-label="Odebrat ${o[a]}">${pred}${o[a]}</button>`));
  return `${vybrane.length ? `<div class="sti">${vybrane.join('')}</div>` : ''}<label class="plus"><span>+ Jazyk, kurz, koníček</span><select data-dalsi aria-label="Přidat jazyk, kurz nebo koníček"><option value=""></option><option value="jaz-"${S.c.jaz.length < MAX_JAZYKU ? '' : ' disabled'}>další jazyk</option>${nabidka}</select></label>`;
}
/** Rozepsaný vlastní důvod: ve které skupině je pole otevřené a co v něm je. */
let vlastni: { g: number; t: string; chy: string; jede: boolean } | null = null;
const VLASTNI_TREBA = ['třeba: mám tam kamarády', 'třeba: rychle se učím', 'třeba: práce v zimě'];
const vybrano = () => S.c.duv.length + S.c.vl.length;
function vlastniHtml(g: number, plno: boolean): string {
  const hotove = S.c.vl.map((v, i) => (v.g === g ? `<button type="button" class="moje" data-ubvl="${i}" aria-label="Odebrat z dopisu: ${esc(v.cs[zena() ? 0 : 1])}">${esc(v.cs[zena() ? 0 : 1])}</button>` : '')).join('');
  const pridat = `<button type="button" class="vl" data-vl="${g}" aria-label="Napsat vlastní důvod" aria-expanded="${vlastni?.g === g}"${plno ? ' disabled' : ''}>+ vlastní</button>`;
  return hotove + pridat;
}
const vlastniPole = (g: number) => (vlastni?.g !== g ? '' : `<div class="vlp"><div><input data-vlt aria-label="Vlastní důvod" maxlength="${MAX_VLASTNI}" value="${esc(vlastni.t)}" placeholder="${VLASTNI_TREBA[g]}" autocomplete="off"${vlastni.chy ? ' aria-invalid="true" aria-describedby="ch-vl"' : ''}${vlastni.jede ? ' readonly' : ''}><button type="button" class="btn" data-vlok${vlastni.jede ? ' disabled' : ''}>${vlastni.jede ? 'Přidáváme…' : 'Přidat'}</button></div>${vlastni.chy ? `<em class="chy" id="ch-vl" role="alert">${vlastni.chy}</em>` : ''}<p class="mut sm">Napiš to česky. Text jednou zpracuje umělá inteligence, udělá z něj větu do dopisu a my ho neukládáme.</p></div>`);
async function pridejVlastni() {
  if (!vlastni || vlastni.jede) return;
  const v = vlastni;
  v.t = v.t.trim();
  if (v.t.length < 3) { v.chy = 'Napiš aspoň pár slov.'; kresli(); $('[data-vlt]')?.focus({ preventScroll: true }); return; }
  v.jede = true;
  v.chy = '';
  kresli();
  try {
    const { status, d } = await volej<{ stav?: string; cs?: [string, string]; z?: string }>('veta', { text: v.t, g: v.g });
    if (status === 200 && d.stav === 'ok' && d.cs && d.z) {
      if (vybrano() < MAX_DUVODU) S.c.vl.push({ g: v.g, cs: d.cs, z: d.z });
      if (vlastni === v) vlastni = null;
    } else v.chy = status === 429 ? 'Dnes už to víckrát nejde. Zítra to půjde znovu.' : d.stav === 'nejasne' ? 'Tomu nerozumíme. Napiš to jinak.' : d.stav === 'nehodi' ? 'Tohle do dopisu nepatří. Zkus něco jiného.' : 'Teď to nejde přidat. Zkus to za chvíli.';
  } catch { v.chy = 'Nepodařilo se to. Zkontroluj připojení a zkus to znovu.'; }
  v.jede = false;
  uloz();
  if (posledni !== 'udaje') return;
  // Kdo mezitím píše jinam, tomu se kurzor nebere.
  const jinde = document.activeElement?.matches('input:not([data-vlt]), select, textarea');
  kresli();
  if (jinde) return;
  $(vlastni ? '[data-vlt]' : `[data-vl="${v.g}"]`)?.focus({ preventScroll: true });
}
/** Věty do dopisu jako štítky, které jde zaškrtnout. */
function kolikDuvodu(): string {
  const n = vybrano(), zbyva = MAX_DUVODU - n;
  if (!n) return `Vyber až ${MAX_DUVODU}${N}věcí, které mají v dopise zaznít.`;
  return `<b>Vybráno ${n}${N}z${N}${MAX_DUVODU}.</b> ${zbyva ? `Můžeš přidat ještě${N}${zbyva}.` : 'Když chceš jinou, jednu odeber.'}`;
}
function duvodyHtml(): string {
  const plno = vybrano() >= MAX_DUVODU, r = zena() ? 0 : 1;
  const vse = Object.entries(DUVODY_CS);
  return `<div class="duv"><p class="mut" role="status">${kolikDuvodu()}</p><div class="trj">${DUVODY_SKUPINY.map(([t, konec], i) => `<fieldset><legend>${t[r]}</legend><div class="vety">${vse.slice(i ? DUVODY_SKUPINY[i - 1][1] : 0, konec).map(([k, n]) => `<label><input type="checkbox" data-duv="${k}"${S.c.duv.includes(k) ? ' checked' : plno ? ' disabled' : ''}><span>${typeof n === 'string' ? n : n[r]}</span></label>`).join('')}${vlastniHtml(i, plno)}</div>${vlastniPole(i)}</fieldset>`).join('')}</div></div>`;
}
/** Oslovení v dopise. Příjmení se ptáme, až když je koho oslovit. */
const osloveni = () => `${vyber('Komu píšeš', 'osl', { '': 'jméno neznám', ...OSLOVENI_CS }, S.c.osl ? 'h' : '')}${S.c.osl ? pole('Příjmení', 'kon', 'autocomplete="off" maxlength="40"', 'h') : ''}`;
const barva = () => barvaSablony(S.vz, S.barva);
/** Paleta ukazuje barvu vybrané šablony. Jakmile si člověk vybere svou, dostanou ji i obrázky všech šablon. */
function ukazBarvu() {
  ukazPaletu(root, barva());
  if (S.barva) root.querySelectorAll<HTMLImageElement>('.sab img').forEach((x, i) => void vymen(x, `m-${i}`, odstiny(barva())));
}
const sablony = () => `<div class="sab" role="group" aria-label="Šablona životopisu">${SABLONY.map((n, i) => `<button type="button" data-set="vz" data-v="${i}" aria-pressed="${i === S.vz}"><img src="/img/prihlaska/m-${i}.webp" alt="" width="300" height="424"><span>${n}</span></button>`).join('')}</div>
  ${paletaHtml()}`;

const JAZYKY4 = [1, 2, 3, 4].map((j): [string, string] => [String(j), JAZYK_NAZEV[j]]);
const JAZYKY5: [string, string][] = [...JAZYKY4, ['0', JAZYK_NAZEV[0]]];
const UROVEN: Volby = { '': 'neumím', A1: 'A1, základy', A2: 'A2, domluvím se', B1: 'B1, celkem dobře', B2: 'B2, dobře', C1: 'C1, výborně', C2: 'C2, jako rodilý', M: 'rodný jazyk' };
/** Jazyk je jedno políčko: nahoře název, pod ním jak ho umíš. Dokud není vybraný, píše se do něj název. */
const jazykHtml = (x: ZnalostJazyka, i: number) => (x.k
  ? `<label class="fl h"><span>${esc(nazevJazyka(x.k))}</span><select data-j="${i}"${aria(`j${i}u`)}>${opt({ ...UROVEN, '': ZACATEK.includes(x.k) ? 'neumím' : 'vyber', ...(ZACATEK.includes(x.k) ? {} : { pryc: 'odebrat jazyk' }) }, x.u)}</select>${chyba(`j${i}u`)}</label>`
  : `<div class="nov">${profesePole('Jazyk', `j${i}`, '', `j${i}`, 'třeba španělština')}<button type="button" class="pryc" data-ubjaz="${i}" aria-label="Odebrat jazyk"></button></div>`);

const zena = () => S.c.rod === 'z';
/** Zaškrtávací seznam úkolů. `kam` je pořadí práce, nebo „um“ pro to, co člověk umí i bez praxe. */
function ukolyHtml(id: string, kam: string, vybrane: number[], max: number, popis: string): string {
  const u = ukolyPrace.get(id) ?? [];
  if (!u.length) return '';
  const vse = vsechnyUkoly.has(id) || u.length <= UKOLU_HNED + 2;
  const videt = u.map((t, n) => [t, n] as const).filter(([, n]) => vse || n < UKOLU_HNED || vybrane.includes(n));
  const plno = vybrane.length >= max;
  return `<fieldset${chyby[`p${kam}u`] ? ' aria-invalid="true" tabindex="-1"' : ''}><legend>${popis}</legend><div class="vety">${videt.map(([t, n]) => `<label><input type="checkbox" data-u="${n}" data-i="${kam}"${vybrane.includes(n) ? ' checked' : plno ? ' disabled' : ''}><span>${esc(t)}</span></label>`).join('')}${vse ? '' : `<button type="button" class="vl" data-vic="${id}">+ dalších ${u.length - videt.length}</button>`}</div>${chyba(`p${kam}u`)}</fieldset>`;
}

const mezeraHtml = (i: number) => {
  const m = mezera(S.c.p, i);
  return m ? `<p class="mut">${m.do ? `Mezi ${m.od} a ${m.do}` : `Od ${m.od}`} máš mezeru. Co jsi dělal${zena() ? 'a' : ''}?</p><label class="fl"><span>Vysvětlení</span><select data-p="g" data-i="${i}">${opt({ '': 'nechat bez vysvětlení', ...MEZERY_CS }, S.c.p[i].g)}</select></label>` : '';
};

function praceHtml(x: Zkusenost, i: number): string {
  const velikost = VELIKOST_CS[x.m as keyof typeof VELIKOST_CS];
  return `<div class="prc"><div class="prh"><span>${i ? 'Předchozí práce' : 'Poslední práce'}</span><button type="button" class="lnk" data-uber="${i}">Odebrat</button></div>
    <div class="g">${profesePole('Práce', String(i), x.t, `p${i}t`, 'třeba svářeč', 'h')}${prac(i, 'Název podniku', 'f', 'maxlength="60"')}${pracV(i, 'Druh podniku', 'm', MISTA_CS)}${velikost ? prac(i, velikost, 'v', 'inputmode="numeric" maxlength="4" placeholder="nemusíš"') : ''}${prac(i, 'Město', 'c', 'maxlength="40" placeholder="třeba Brno"')}${pracV(i, 'Země', 'z', ZEME_CS, velikost ? 'h' : 't')}${prac(i, 'Od', 'a', 'inputmode="decimal" maxlength="9" placeholder="05.2024"', velikost ? 'h' : 't')}${prac(i, 'Do', 'b', 'inputmode="decimal" maxlength="9" placeholder="dosud"', velikost ? 'h' : 't')}</div>
    ${i < PRACI_S_UKOLY ? ukolyHtml(x.t, String(i), x.u, MAX_UKOLU, `Vyber tři hlavní věci, které jsi opravdu dělal${zena() ? 'a' : ''}`) : ''}<div data-mez="${i}">${mezeraHtml(i)}</div></div>`;
}

const maFotku = () => !!S.c.foto && !S.c.bezFotky;
const soubor = (popis: string, trida = '', foti = false) => `<label class="btn ob sou-v ${trida}">${popis}<input type="file" accept="image/*"${foti ? ' capture="user"' : ''}></label>`;
const fotoPole = () => `<div class="fot">${maFotku() ? `<img src="${esc(S.c.foto)}" alt="Tvoje fotka" width="42" height="54">` : ''}${soubor(maFotku() ? 'Změnit fotku' : '+ Fotka', 'text')}${soubor('Vyfotit', 'text vyf', true)}${maFotku() ? `${zdrojFotky ? '<button type="button" class="lnk" data-vyrez>Posunout</button>' : ''}<button type="button" class="lnk" data-bez>Odebrat</button>` : ''}</div>${chyby.foto ? `<p class="chy" role="alert">${chyby.foto}</p>` : ''}`;
/** Části leží kolem životopisu a čára z nadpisu ukazuje, kam v něm patří. Na telefonu je místo čáry nad políčky výřez. */
type Cast = 'ty' | 'na' | 'pr' | 'sk' | 'ja';
const cast = (k: Cast, nadpis: string, obsah: string) => `<section class="cast" data-k="${k}"><h2><span>${nadpis}</span></h2><div class="vyr" data-papir="vyr" aria-hidden="true"></div>${obsah}</section>`;
/** Prohlížeč uvnitř Instagramu nebo TikToku neumí spolehlivě stahovat soubory a po zavření může údaje zapomenout. */
const APLIKACE = veVnitrnim(navigator.userAgent);
const vnitrni = () => (APLIKACE ? `<p class="hla sm">Stránka je otevřená uvnitř ${APLIKACE} a hotové PDF se tu nemusí stáhnout. Zkopíruj si odkaz a vlož ho do Safari nebo Chromu. <button type="button" class="lnk" data-prenes>Zkopírovat odkaz</button></p>` : '');
const vzorText = 'Třeba: Jmenuju se Jana Nováková, narodila jsem se 14.\u00a03.\u00a01996. Hledám práci jako servírka, nastoupit můžu 1.\u00a06.\u00a02027. Od května 2024 dělám v\u00a0restauraci v\u00a0Brně, obsluhuju hosty a\u00a0dělám kávu. Německy se domluvím. Mám výuční list.';

// Co do textu napsat: název, začátek věty po klepnutí a podle čeho poznáme, že to v textu už je.
const TIPY: [string, string, RegExp][] = [
  ['Jméno', 'Jmenuju se ', /[Jj]menuj|[Jj]méno|[Jj]sem \p{Lu}\p{L}+ \p{Lu}/u],
  ['Datum narození', 'Datum narození: ', /naro[zd]|\d{1,2}\.\s*\d{1,2}\.\s*(19[4-9]\d|200\d)/i],
  ['Hledaná práce', 'Hledám práci jako ', /hled[aá]m|cht[eě]l|chci|zájem o|ráda? bych/i],
  ['Nástup', 'Nastoupit můžu ', /n[aá]stoup|nástup|můžu od|volná? od/i],
  ['Dosavadní práce', 'Moje dosavadní práce: ', /pracoval|pracuj|děl[aá](m|l)|dosavadní práce|praxi|brigád/i],
  ['Jazyky', 'Německy umím ', /n[eě]m(ecky|čin)|angli|francouz|ital(sk|št)/i],
  ['Škola', 'Škola: ', /škol|výuční|vyuč|maturi|gympl|gymn[aá]z|učili|učňák/i],
];
/** Začátek věty, za kterým ještě nic není, se nepočítá. */
function maTip(text: string, [, , re]: (typeof TIPY)[number]) {
  const zacatky = TIPY.map((t) => t[1].trim()).join('|');
  return re.test(text.replace(new RegExp(`(${zacatky})[\\s.,]*(?=$|${zacatky})`, 'g'), ''));
}
function srovnejText() {
  const t = $<HTMLTextAreaElement>('#text');
  if (!t) return;
  t.style.height = 'auto';
  t.style.height = `${t.scrollHeight}px`;
  root.querySelectorAll<HTMLElement>('[data-tip]').forEach((b) => {
    const tip = TIPY[Number(b.dataset.tip)], ma = maTip(t.value, tip);
    b.classList.toggle('ma', ma);
    b.setAttribute('aria-label', ma ? `${tip[0]}: už v textu je` : `Přidat do textu: ${tip[0]}`);
  });
}

/* ---------- obrazovky ---------- */

const OBRAZOVKY: Record<Obrazovka, () => string> = {
  napsat: () => `<form class="nap psat" novalidate data-akce="vypln"><div><h1>Napiš něco o sobě</h1><p class="ld">Stačí pár vět česky. My je rozdělíme do životopisu a ty ho pak zkontroluješ.</p></div>
    <div><div class="pis"><label class="sr-only" for="text">Něco o tobě</label><textarea id="text" maxlength="3000" placeholder="${vzorText}">${esc(S.text)}</textarea>
    <div role="group" aria-labelledby="tipy"><p id="tipy">Co se hodí napsat</p><div class="tipy">${TIPY.map(([n], i) => `<button type="button" data-tip="${i}">${n}</button>`).join('')}</div></div>
    <p class="chy" role="alert">${chyby.text ?? ''}</p>
    <div class="akce"><button type="submit" class="btn tm">Vyplnit za mě</button><button type="button" class="btn ob" data-go="udaje">Vyplnit ručně</button></div></div>
    ${vnitrni()}<p class="mut sm">Text jednou zpracuje umělá inteligence a my ho neukládáme. <a href="/zasady-zpracovani-osobnich-udaju/">Osobní údaje</a></p></div></form>`,
  udaje: () => `<form class="okolo" novalidate data-akce="udaje"><div class="nadp"><h1 class="mensi">${zaplaceno() ? '<button type="button" class="zpet" data-go="hotovo" aria-label="Zpět k dokumentům">←</button>' : '<a class="zpet" href="/zivotopis/" aria-label="Zpět na stránku Životopis">←</a>'}Tvoje údaje</h1><button type="button" class="btn ob maly" data-go="napsat">Vyplnit za mě</button><button type="submit" class="btn maly">${odemceno() ? 'Hotovo' : 'Ukázat náhled'}</button></div>
    <div class="tri"><div class="sl">
    ${cast('ty', 'O tobě', `<div class="g">${pole('Jméno a příjmení', 'jm', 'autocomplete="name" maxlength="50"')}${profesePole('Práce, kterou hledáš', 'poz', S.c.poz, 'poz', 'třeba pokojská')}${pole('Telefon', 'tel', 'type="tel" autocomplete="tel" maxlength="24" placeholder="+420"')}${pole('E-mail', 'em', 'type="email" autocomplete="email" maxlength="70"')}${pole('Ulice a číslo', 'ul', 'autocomplete="address-line1" maxlength="60"')}${pole('PSČ', 'psc', 'autocomplete="postal-code" inputmode="numeric" maxlength="10"', 't')}${pole('Město', 'mes', 'autocomplete="address-level2" maxlength="40"', 'c')}${vyber('Země', 'bz', ZEME_CS, 'h')}${pole('Datum narození', 'nar', 'type="date" autocomplete="bday"', 'h')}${vyber('Píšeš jako', 'rod', { z: 'žena', m: 'muž' }, 'h')}${vyber('Hledáš', 'sez', { '': 'nepsat', ...SEZONY_CS }, 'h')}${S.c.ss ? vyber('Rodinný stav', 'ss', { '': 'nepsat', ...Object.fromEntries(Object.entries(STAV_CS).map(([k, v]) => [k, v[zena() ? 0 : 1]])) }) : ''}</div>${fotoPole()}`)}
    ${cast('na', 'Nástup a doklady', `<div class="g">${pole('Od kdy můžeš', 'od', 'type="date"', 'h')}${pole('Do kdy, když to víš', 'do', 'type="date"', 'h')}${vyber('Ubytování', 'byt', { '': 'nepsat', hledam: 'hledám pokoj', mam: 'mám vlastní' }, 'h')}${vyber('Povolení', 'pov', POVOLENI_CS, 'h')}${vyber('Občanství', 'stat', { cz: 'české', sk: 'slovenské' }, 'h')}${vyber('Řidičák', 'rid', { ne: 'nemám', b: 'skupina B' }, 'h')}</div>`)}
    </div><div class="str"><div data-papir="cv"></div></div><div class="sl">
    ${cast('pr', 'Kde jsi pracoval' + (zena() ? 'a' : ''), `${S.c.p.length < 2 && S.c.poz ? ukolyHtml(S.c.poz, 'um', S.c.um, MAX_UMIM, 'Co z hledané práce už umíš') : ''}${S.c.p.map(praceHtml).join('')}${S.c.p.length < MAX_PRACI ? `<button type="button" class="plus" data-prid>+ ${S.c.p.length ? 'Přidat předchozí práci' : 'Přidat práci'}</button>${S.c.p.length ? '' : '<p class="mut">Když nikde, nevadí.</p>'}` : ''}`)}
    ${cast('sk', 'Škola', `<div class="g">${vyber('Nejvyšší vzdělání', 'sk', { '': 'vyber', ...SKOLY_CS }, S.c.sk && S.c.sk !== 'zs' ? 'h' : '')}${S.c.sk && S.c.sk !== 'zs' ? profesePole('Obor jako profese', 'sko', S.c.sko, 'sko', 'nemusíš', 'h') : ''}${S.c.sk ? `${pole('Od', 'ska', 'inputmode="decimal" maxlength="9" placeholder="nemusíš"', 'h')}${pole('Do', 'skr', 'inputmode="decimal" maxlength="9" placeholder="06.2019"', 'h')}${pole('Název školy', 'skn', 'maxlength="60" placeholder="nemusíš"', 'h')}${pole('Město školy', 'skm', 'maxlength="40" placeholder="nemusíš"', 'h')}${S.c.skn || S.c.skm ? vyber('Země školy', 'skz', ZEME_CS) : ''}` : ''}</div>`)}
    ${cast('ja', 'Jazyky a další', `<div class="g jazy">${S.c.jaz.map(jazykHtml).join('')}</div>${dalsiHtml()}`)}
    </div><svg class="cary" aria-hidden="true"></svg></div>
    <section class="cast dop"><h2>Motivační dopis</h2><div class="g">${pole('Firma, které píšeš', 'hotel', 'autocomplete="off" maxlength="60"')}${pole('Místo ve Švýcarsku', 'obec', 'autocomplete="off" maxlength="40"')}${osloveni()}</div>${duvodyHtml()}</section>
    <div class="akce"><button type="submit" class="btn">${odemceno() ? 'Hotovo' : 'Ukázat náhled'}</button></div>
    <p class="mut sm pod">Údaje jsou uložené jen v tomhle prohlížeči. <button type="button" class="lnk" data-smaz>Smazat všechno</button></p></form>`,
  nahled: () => `<div class="horni"><button type="button" class="zpet" data-go="udaje" aria-label="Zpět k údajům">←</button><h1 class="mensi">Tvůj životopis je připravený</h1>${prepinac('jz', JAZYKY5, S.jz, 'Jazyk')}</div>${chyby.foto ? `<p class="chy" role="alert">${chyby.foto}</p>` : ''}
    <div class="hot"><div>${sablony()}<div class="papiry"><div><div data-papir="cv"></div>${soubor(maFotku() ? 'Změnit fotku' : 'Přidat fotku', 'maly')}</div><div data-papir="do"></div></div></div>
    <form class="kup" novalidate data-akce="plat"><p>Šedé linky jsou hotový text.${OTEVRENO ? ' Uvidíš ho po zaplacení.' : ''} <a href="/zivotopis/#ukazka" target="_blank">Jak vypadá celý</a></p>
    ${OTEVRENO ? `<b class="c">${kc(CENA)}</b><p>Jednou, bez předplatného. Životopis, dopis a text do e-mailu v pěti jazycích pro jednu osobu. ${DNI}${N}dní na úpravy a další firmy.</p><label class="ck"><input type="checkbox" id="s1"><span>Souhlasím s <a href="/obchodni-podminky/" target="_blank">obchodními podmínkami</a>.</span></label><button type="submit" class="btn">Objednat a zaplatit ${kc(CENA)}</button><p class="chy" role="alert"></p><p class="mut sm">Platí se kartou přes platební bránu.${PRODEJCE ? ` Prodává ${esc(PRODEJCE)}.` : ''}</p>` : '<p class="zav">Zatím se nedá koupit. Prodej otevřeme v roce 2027.</p>'}</form></div>`,
  odemknout: () => (klic?.s === CLEN ? `<form class="nap" novalidate data-akce="odemkni"><h1>Zkontroluj jméno a datum</h1><p class="ld">Členství platí pro jednu osobu: <b>${esc(S.c.jm)}, ${S.c.nar ? den(new Date(`${S.c.nar}T12:00`)) : ''}</b>. Datum narození potom už nejde změnit.</p><p class="chy" role="alert"></p><button class="btn">Je to správně</button></form>` : `<form class="nap" novalidate data-akce="odemkni"><h1>Zaplaceno. Zbývá odemknout</h1><p class="ld">Nákup platí pro jednu osobu: <b>${esc(S.c.jm)}, ${S.c.nar ? den(new Date(`${S.c.nar}T12:00`)) : ''}</b>. Datum narození potom už nepůjde změnit, tak ho zkontroluj.</p>
    <label class="ck"><input type="checkbox" id="s2"><span>Chci dokumenty hned. Vím, že odemknutím ztrácím právo odstoupit od smlouvy do 14${N}dnů.</span></label>
    <div class="akce"><button type="submit" class="btn">Odemknout dokumenty</button><button type="button" class="lnk" data-go="udaje">Upravit údaje</button></div><p class="chy" role="alert"></p>
    <p class="mut sm">Rozmyslel sis to? Dokud neodemkneš, můžeš <a href="/odstoupeni/?s=${esc(klic?.s ?? '')}">odstoupit od smlouvy</a> a peníze vrátíme.</p></form>`),
  hotovo: () => `<div class="vedle"><div><h1 class="mensi">Hotovo, můžeš to poslat</h1><p class="ld">Upravovat a stahovat můžeš do ${den(new Date(klic!.do * 1000))}.</p>${vnitrni()}
    <div class="sou"><p><b>Životopis</b><span>${JAZYK_NAZEV[S.jz]}, ${SABLONY[S.vz].toLowerCase()}</span></p><button type="button" class="btn" data-pdf="cv">Stáhnout PDF</button></div>
    <div class="sou"><p><b>Dopis pro ${esc(S.c.hotel)}</b><span>${JAZYK_NAZEV[S.jz]}</span></p><button type="button" class="btn" data-pdf="do">Stáhnout PDF</button></div>
    <div class="sou"><p><b>Text do e-mailu</b><span>Přilož k němu obě PDF</span></p><button type="button" class="btn ob" data-set="co" data-v="em">Ukázat</button></div>
    <div class="sou"><p><b>Fotka</b><span>${maFotku() ? 'Je v životopisu' : 'Zatím bez fotky'}</span></p>${soubor(maFotku() ? 'Změnit' : 'Přidat')}</div>
    <p class="chy" role="alert" id="zmena">${chyby.foto ?? ''}</p>
    <h2 class="dalsi">Píšeš i jinam?</h2><p class="ld">Přepiš firmu a dopis se změní. Nic dalšího neplatíš.</p><div class="g">${pole('Firma', 'hotel', 'maxlength="60"', 'h')}${pole('Místo', 'obec', 'maxlength="40"', 'h')}${osloveni()}</div>
    <div class="vol"><span>Jazyk</span>${prepinac('jz', JAZYKY5, S.jz, 'Jazyk')}</div><div class="vol"><span>Šablona životopisu</span>${sablony()}</div><button type="button" class="lnk" data-go="udaje">Upravit svoje údaje</button>
    <h2 class="dalsi">Chceš pokračovat jinde?</h2><p class="ld">Údaje jsou jen v tomhle prohlížeči. Odkaz je přenese třeba z telefonu do počítače. Je v něm všechno kromě fotky, tak ho nikomu neposílej.</p><button type="button" class="btn ob maly" data-prenes>Zkopírovat odkaz s údaji</button></div>
    <div class="pap"><div class="pred">${prepinac('co', [['cv', 'Životopis'], ['do', 'Dopis'], ['em', 'E-mail']], S.co, 'Co ukázat')}</div><div data-papir="ukaz"></div></div></div>`,
};

/* ---------- vykreslení ---------- */

// Jednopísmenná slova nesmí zůstat na konci řádku. Dokumenty v cizím jazyce se nemění.
function pevneMezery(el: HTMLElement) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode() as Text | null; n; n = w.nextNode() as Text | null) {
    if (!n.parentElement!.closest('.cv-papir, .mejl, option, textarea')) n.data = n.data.replace(/(^|[\s(])([aikosuvzAIKOSUVZ]) (?=\S)/g, `$1$2${N}`).replace(/([eE])-mail/g, '$1\u2060-\u2060mail');
  }
}

function srovnej() {
  let vyrez = 0;
  root.querySelectorAll<HTMLElement>('.cv-papir').forEach((l) => {
    if (!l.clientWidth) return;
    if (!CSS.supports('aspect-ratio', '1')) l.style.height = `${l.clientWidth * Math.SQRT2}px`;
    // Výřezy na telefonu jsou pětkrát tentýž životopis, změřit ho stačí jednou.
    const jeVyrez = !!l.closest('.vyr');
    const k = vejdiSe(l, jeVyrez ? vyrez : 0);
    if (jeVyrez) vyrez = k;
    (l.firstElementChild as HTMLElement).style.transform = `scale(${l.clientWidth / (SIRKA * k)})`;
  });
  vyrezy();
  cary();
}
new ResizeObserver(srovnej).observe(root);

/** Kam v životopisu která část formuláře patří. Platí první místo, ke kterému čára dojde, aniž by přejela jiný text. */
const MISTO: Record<Cast, string[]> = {
  ty: ['h4', '.ph', '.c-kon'], na: ['.c-prehled', '.fk:last-of-type'], pr: ['.c-prace', '.c-umim'], sk: ['.c-skola'], ja: ['.c-jaz', '.c-dalsi'],
};
/** Na telefonu je nad každou částí vidět ten kus životopisu, který se v ní vyplňuje. */
function vyrezy() {
  root.querySelectorAll<HTMLElement>('.vyr').forEach((v) => {
    const l = v.querySelector<HTMLElement>('.cv-papir');
    if (!l?.clientWidth) return;
    const cv = l.firstElementChild!;
    const cil = MISTO[v.closest<HTMLElement>('.cast')!.dataset.k as Cast].map((m) => cv.querySelector(m)).find(Boolean) ?? [...cv.querySelectorAll('section, .fk')].pop();
    if (!cil) return;
    const a = l.getBoundingClientRect(), b = cil.getBoundingClientRect();
    const posun = (o: number, max: number) => `${-Math.max(0, Math.min(max, o - 14))}px`;
    l.style.left = posun(b.left - a.left, a.width - v.clientWidth);
    l.style.top = posun(b.top - a.top, a.height - v.clientHeight);
  });
}
/** Čáry od nadpisů k životopisu. Co v šabloně leží na opačné straně nebo ještě není vyplněné, zůstane bez čáry. */
function cary() {
  const svg = $<HTMLElement>('.cary');
  const list = $('.str .cv-papir');
  if (!svg || !list?.clientWidth) { if (svg) svg.innerHTML = ''; return; }
  const cv = list.firstElementChild!;
  const o = svg.getBoundingClientRect(), p = list.getBoundingClientRect();
  const texty = [...cv.querySelectorAll('h4, h5, p, img, dt, dd, .d, .o')].map((e) => ({ e, r: e.getBoundingClientRect() }));
  const tmave = (e: Element | null): boolean => {
    for (; e && e !== list; e = e.parentElement) {
      const m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g)?.map(Number);
      if (m && m[3] !== 0) return m[0] + m[1] + m[2] < 380;
    }
    return false;
  };
  let html = '';
  root.querySelectorAll('.tri .sl').forEach((sl, strana) => {
    const L = strana === 0;
    const kraj = L ? p.left : p.right, s = sl.getBoundingClientRect();
    const trasy = [...sl.querySelectorAll<HTMLElement>('.cast')].flatMap((c) => {
      const n = c.querySelector('h2 span')!.getBoundingClientRect();
      const y1 = n.top + n.height / 2;
      // Nadpis, který už odjel nad životopis, nemá kam ukazovat.
      if (y1 < p.top - 60) return [];
      for (const m of MISTO[c.dataset.k as Cast]) {
        const cil = cv.querySelector(m);
        if (!cil) continue;
        const t = cil.getBoundingClientRect(), n5 = (cil.querySelector('h5') ?? cil).getBoundingClientRect();
        const y2 = n5.top + n5.height / 2;
        const uvnitr = L ? t.left - 7 < p.left + 6 : t.right + 7 > p.right - 6;
        const x2 = uvnitr ? kraj + (L ? 11 : -11) : L ? t.left - 7 : t.right + 7;
        const [od, po] = L ? [p.left, t.left] : [t.right, p.right];
        // Místo na opačné straně životopisu nebo za jiným textem: čára by vedla přes papír.
        if (po - od > p.width * .55) continue;
        if (texty.some(({ e, r }) => !cil.contains(e) && r.top < y2 + 3 && r.bottom > y2 - 3 && r.right > od + 1 && r.left < po - 1)) continue;
        return [{ x1: L ? n.right + 14 : s.left - 8, y1, x2, y2, tma: tmave(uvnitr ? cil : cil.parentElement) }];
      }
      return [];
    });
    const mezeraX = L ? (s.right + p.left) / 2 : (p.right + s.left) / 2;
    trasy.forEach((t, i) => {
      // Každá čára má svůj pruh, aby se nekřížily: dolů jde první nejblíž k papíru, nahoru poslední.
      const pruh = (t.y2 >= t.y1 ? i : trasy.length - 1 - i) - (trasy.length - 1) / 2;
      const x = mezeraX + pruh * (L ? -9 : 9);
      const f = (n: number, k: number) => (n - k).toFixed(1);
      const b = t.tma ? '#9fb6d1' : '#2f5c93';
      html += `<path d="M${f(t.x1, o.left)} ${f(t.y1, o.top)}H${f(x, o.left)}V${f(t.y2, o.top)}H${f(kraj, o.left)}" stroke="#9fb6d1"/><path d="M${f(kraj, o.left)} ${f(t.y2, o.top)}H${f(t.x2, o.left)}" stroke="${b}"/><circle cx="${f(t.x2, o.left)}" cy="${f(t.y2, o.top)}" r="3.5" fill="${b}"/>`;
    });
  });
  svg.innerHTML = html;
}
let caryRaz = 0;
window.addEventListener('scroll', () => { caryRaz ||= requestAnimationFrame(() => { caryRaz = 0; cary(); }); }, { passive: true });
window.addEventListener('resize', () => srovnejText());
void document.fonts?.ready.then(() => srovnejText());

/** Po překreslení se kurzor vrátí na stejné pole. Pole s nabídkou profesí ne, otevřela by se znovu. */
function kdeJeKurzor(): string {
  const a = document.activeElement as HTMLElement | null;
  if (!a || !root.contains(a) || a.dataset.prof !== undefined) return '';
  return Object.keys(a.dataset).length ? [...a.attributes].filter((x) => x.name.startsWith('data-')).map((x) => `[${x.name}="${CSS.escape(x.value)}"]`).join('') : '';
}

let posledni: Obrazovka | '' = '';
function kresli(nahoru = false) {
  let k = location.hash.slice(1) as Obrazovka | '';
  // Kdo má zaplaceno, dostane se po znovunačtení rovnou k dokumentům.
  if ((!k || k === 'napsat') && !posledni && zaplaceno()) k = 'hotovo';
  // Rozepsaný formulář se po znovunačtení otevře tam, kde člověk skončil, ne znovu od začátku.
  if (!k && !posledni && !S.psat && JSON.stringify({ ...novy().c, ...S.c }) !== JSON.stringify(novy().c)) k = 'udaje';
  if (!Object.keys(OBRAZOVKY).includes(k)) k = 'napsat';
  if (k === 'nahled' || k === 'odemknout' || k === 'hotovo') {
    const plne = vporadku();
    if (!plne) { if (posledni) chyby = zkontroluj(); k = 'udaje'; }
    else if (odemceno()) k = 'hotovo';
    else if (zaplaceno()) k = 'odemknout';
    else k = 'nahled';
  }
  if (location.hash.slice(1) !== k && (k !== 'napsat' || location.hash)) history.replaceState(null, '', `#${k}`);
  const mel = posledni === k ? kdeJeKurzor() : '';
  root.innerHTML = `${hlaska ? `<p class="hla" role="status">${hlaska}</p>` : ''}${OBRAZOVKY[k]()}`;
  pevneMezery(root);
  if (nahoru || (posledni && posledni !== k)) window.scrollTo({ top: 0, behavior: 'instant' });
  if (mel) $(mel)?.focus({ preventScroll: true });
  posledni = k;
  S.psat = k === 'napsat';
  uloz();
  if ($('[data-papir]')) { papiry(); obnov(); }
  if ($('.bar')) ukazBarvu();
  srovnejText();
}
function jdi(k: Obrazovka, zprava = '') {
  hlaska = zprava;
  chyby = {};
  // Psaní textu a formulář jsou dvě podoby jednoho kroku. V historii mají jedno místo, takže zpět v prohlížeči vede z obou na stránku Životopis.
  if (posledni !== k && [posledni, k].every((x) => x === 'napsat' || x === 'udaje')) history.replaceState(null, '', `#${k}`);
  if (location.hash === `#${k}`) kresli(true); else location.hash = k;
}

/* ---------- akce ---------- */

/** Původní fotka, dokud je stránka otevřená: jde z ní znovu vybrat výřez. */
let zdrojFotky: HTMLCanvasElement | null = null;
async function upravFotku(zdroj: HTMLCanvasElement) {
  const v = await orez(root, zdroj);
  if (!v) return;
  zdrojFotky = v.zdroj;
  S.c.foto = v.data;
  S.c.bezFotky = false;
  kresli();
}
async function nactiFotku(f?: File | null) {
  if (!f) return;
  delete chyby.foto;
  try { await upravFotku(await otevri(f)); } catch {
    chyby.foto = /hei[cf]/i.test(f.type + f.name) ? 'Fotku ve formátu HEIC tenhle prohlížeč neotevře. Ulož ji jako JPG a zkus to znovu.' : 'Tenhle soubor neumíme otevřít jako fotku. Zkus JPG nebo PNG.';
    kresli();
    $('.fot')?.scrollIntoView({ block: 'center' });
  }
}

async function zkopiruj(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* starší prohlížeče a aplikace to umí jen postaru */ }
  const t = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
  t.style.cssText = 'position:fixed;top:0;left:-9999px';
  document.body.append(t);
  t.select();
  t.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* nejde to */ }
  t.remove();
  return ok;
}

/** Zamkne tlačítko, spustí práci a případnou chybu ukáže pod ním. */
async function akce(form: HTMLElement, popis: string, prace: () => Promise<string | void>) {
  const btn = form.querySelector<HTMLButtonElement>('[type=submit]')!;
  const hlas = form.querySelector<HTMLElement>('.chy[role=alert]')!;
  const puvodni = btn.textContent;
  btn.disabled = true;
  btn.textContent = popis;
  hlas.textContent = '';
  let zprava: string | void;
  try { zprava = await prace(); } catch { zprava = 'Nepodařilo se to. Zkontroluj připojení a zkus to za chvíli znovu.'; }
  if (!form.isConnected) return;
  if (zprava) hlas.textContent = zprava;
  btn.disabled = false;
  btn.textContent = puvodni;
}

const AKCE: Record<string, (form: HTMLFormElement) => void> = {
  vypln: (form) => {
    S.text = form.querySelector('textarea')!.value.trim();
    uloz();
    if (S.text.length < 20) { form.querySelector('.chy')!.textContent = 'Napiš aspoň pár vět, ať je z čeho vyplňovat.'; return; }
    void akce(form, 'Vyplňujeme…', async () => {
      const { status, d } = await volej<{ c?: Partial<Udaje> }>('vypln', { text: S.text });
      if (status === 429) return 'Dnes už jsi to zkusil několikrát. Zítra to půjde znovu, nebo to vyplň ručně.';
      if (status !== 200 || !d.c) return 'Teď to samo vyplnit nejde. Vyplň to prosím ručně.';
      const { jaz = [], ...ostatni } = d.c;
      Object.assign(S.c, ostatni);
      // Co v textu bylo, přepíše úroveň. Jazyky, které už člověk vybral a v textu nejsou, zůstanou.
      S.c.jaz = ctiJazyky({ jaz: [...S.c.jaz.map((x) => jaz.find((y) => y.k === x.k) ?? x), ...jaz] });
      S.c.p = S.c.p.map((x) => ({ ...novaPrace(), ...x }));
      if (d.c.obec && !S.jzRucne) S.jz = jazykMista(d.c.obec);
      await Promise.all([S.c.poz, ...S.c.p.map((x) => x.t)].map(nactiUkoly));
      jdi('udaje', 'Vyplnili jsme, co v textu bylo. Zkontroluj to a doplň zbytek.');
    });
  },
  udaje: () => {
    chyby = zkontroluj();
    if (vlastni?.jede) return;
    if (vlastni && !vlastni.t.trim()) vlastni = null;
    if (vlastni) { vlastni.chy = 'Ještě to není v dopise. Klepni na Přidat, nebo to smaž.'; chyby.vl = vlastni.chy; }
    if (Object.keys(chyby).length) { hlaska = ''; kresli(); $('[aria-invalid]')?.scrollIntoView({ block: 'center' }); $('[aria-invalid]')?.focus({ preventScroll: true }); return; }
    S.c.p.forEach((x) => { x.a = mesic(x.a) ?? x.a; x.b = x.b.trim() ? mesic(x.b) ?? x.b : ''; });
    // Nejnovější práce patří nahoru. Která ještě trvá, je první.
    const konec = (x: Zkusenost) => (x.b ? poradi(x.b) : Infinity);
    S.c.p.sort((x, y) => (konec(x) === konec(y) ? poradi(y.a) - poradi(x.a) : konec(y) > konec(x) ? 1 : -1));
    jdi('nahled');
  },
  plat: (form) => {
    if (!form.querySelector<HTMLInputElement>('#s1')?.checked) { form.querySelector('.chy')!.textContent = 'Nejdřív potvrď obchodní podmínky.'; return; }
    void akce(form, 'Otevíráme platbu…', async () => {
      const { status, d } = await volej<{ url?: string }>('platba', { podminky: true });
      if (status !== 200 || !d.url) return 'Platbu se nepodařilo otevřít. Nic se nezaplatilo, zkus to za chvíli.';
      location.href = d.url;
    });
  },
  odemkni: (form) => {
    if (klic?.s !== CLEN && !form.querySelector<HTMLInputElement>('#s2')!.checked) { form.querySelector('.chy')!.textContent = 'Bez tohohle souhlasu ti dokumenty hned vydat nemůžeme.'; return; }
    void akce(form, 'Odemykáme…', async () => {
      const { d } = klic!.s === CLEN
        ? await volej<{ ok?: boolean; duvod?: string }>('osoba', { nar: S.c.nar }, API_PLUS)
        : await volej<{ ok?: boolean; duvod?: string }>('odemknout', { s: klic!.s, nar: S.c.nar, souhlas: true });
      if (!d.ok) return DUVODY[d.duvod ?? ''] ?? 'Nepodařilo se to. Zkus to za chvíli znovu.';
      klic!.odemceno = true;
      pis(KLIC, klic);
      docKlic = '';
      jdi('hotovo');
    });
  },
};

async function stahni(co: 'cv' | 'do', btn: HTMLButtonElement) {
  const puvodni = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Připravujeme…';
  const hlas = $('#zmena')!;
  try {
    await nactiDokumenty();
    if (!doc?.cele) { hlas.textContent = DUVODY[doc?.duvod ?? 'odkaz'] ?? DUVODY.odkaz; return; }
    const { vyrobPdf } = await import('./pdf');
    const soubor = jmenoSouboru(S.c.jm, co, S.jz);
    const data = await vyrobPdf(obarvi(co === 'cv' ? doc.cv : doc.dopis, odstiny(barva())), { nazev: soubor.replace(/\.pdf$/, '').replace(/-/g, ' '), autor: S.c.jm, jazyk: JAZYK[S.jz], foto: S.c.foto });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data as BlobPart], { type: 'application/pdf' }));
    a.download = soubor;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    hlas.textContent = '';
  } catch (err) {
    console.error(err);
    hlas.textContent = 'PDF se nepodařilo připravit. Zkus to znovu, nebo napiš na info@wayvya.cz.';
  } finally {
    btn.disabled = false;
    btn.textContent = puvodni;
  }
}

const SOUBOR = { cv: ['Zivotopis', 'Lebenslauf', 'CV', 'Curriculum', 'CV'], do: ['Dopis', 'Motivationsschreiben', 'Lettre-de-motivation', 'Lettera-di-motivazione', 'Cover-letter'] };
const jmenoSouboru = (jm: string, co: 'cv' | 'do', j: number) => `${SOUBOR[co][j]}-${jm.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '')}.pdf`;

/* ---------- výběr profese ---------- */

let aktivni = -1;
const nabidka = (i: HTMLInputElement) => i.closest('.prof')!.querySelector<HTMLElement>('.nab')!;
function ukazNabidku(i: HTMLInputElement, dotaz: string) {
  const n = nabidka(i);
  const kam = i.dataset.prof!;
  // Jazyk, který už v životopisu je, se znovu nenabízí. Rodný se tam píše sám podle občanství.
  const nalez = jeJazyk(kam)
    ? najdi(JAZYKY_RADKY.filter((r) => r[0] !== (S.c.stat === 'sk' ? 'sk' : 'cs') && !S.c.jaz.some((x, n) => x.k === r[0] && `j${n}` !== kam)), dotaz, dotaz ? 12 : 30)
    : najdi(radky, dotaz, dotaz ? 8 : 14);
  aktivni = -1;
  n.innerHTML = nalez.length
    ? nalez.map((r) => `<button type="button" role="option" tabindex="-1" data-prof-id="${r[0]}">${esc(r[1])}${r[1] === r[2] ? '' : ` <span>${esc(r[2].toLowerCase())}</span>`}</button>`).join('')
    : `<p>${radky.length ? 'Tohle v seznamu není. Zkus jiné slovo, třeba kratší.' : 'Seznam profesí se načítá…'}</p>`;
  n.hidden = false;
  i.setAttribute('aria-expanded', 'true');
}
function zavriNabidky() {
  root.querySelectorAll<HTMLElement>('.nab:not([hidden])').forEach((n) => { n.hidden = true; n.parentElement!.querySelector('input')!.setAttribute('aria-expanded', 'false'); });
}
function vyberProfesi(i: HTMLInputElement, id: string) {
  const kam = i.dataset.prof!;
  zavriNabidky();
  if (kam === 'poz' || kam === 'sko') {
    S.c[kam] = id;
    i.value = nazev(id);
    i.removeAttribute('aria-invalid');
    i.closest('.prof')!.querySelector('.chy')?.remove();
    if (kam === 'poz') { delete chyby.poz; S.c.um = []; void nactiUkoly(id).catch(() => {}).then(() => kresli()); return; }
    uloz();
    obnov();
    return;
  }
  if (jeJazyk(kam)) {
    const n = Number(kam.slice(1));
    S.c.jaz[n].k = id;
    delete chyby[kam];
    delete chyby[`j${n}u`];
    kresli();
    $(`[data-j="${n}"]`)?.focus({ preventScroll: true });
    return;
  }
  const x = S.c.p[Number(kam)];
  x.t = id;
  x.u = [];
  delete chyby[`p${kam}t`];
  delete chyby[`p${kam}u`];
  void nactiUkoly(id).catch(() => {}).then(() => kresli());
}

root.addEventListener('focusin', (e) => {
  const i = e.target as HTMLInputElement;
  if (i.dataset?.prof !== undefined) { i.select(); ukazNabidku(i, ''); }
});
root.addEventListener('focusout', (e) => {
  const i = e.target as HTMLInputElement;
  if (i.dataset?.prof === undefined) return;
  const kam = i.dataset.prof!;
  zavriNabidky();
  const id = jeJazyk(kam) ? S.c.jaz[Number(kam.slice(1))]?.k ?? '' : kam === 'poz' || kam === 'sko' ? S.c[kam] : S.c.p[Number(kam)]?.t ?? '';
  // Nedopsaný text by mátl, platí jen vybraná položka. Obor jde i smazat.
  if (kam === 'sko' && !i.value.trim() && id) { S.c.sko = ''; uloz(); obnov(); } else i.value = nazevPole(kam, id);
});
root.addEventListener('keydown', (e) => {
  const i = e.target as HTMLInputElement;
  if (i.dataset?.vlt !== undefined) {
    // Enter přidá důvod, neodešle celý formulář.
    if (e.key === 'Enter') { e.preventDefault(); void pridejVlastni(); } else if (e.key === 'Escape' && !vlastni?.jede) { vlastni = null; kresli(); }
    return;
  }
  if (i.dataset?.prof === undefined) return;
  const b = [...nabidka(i).querySelectorAll<HTMLElement>('button')];
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    aktivni = Math.max(0, Math.min(b.length - 1, aktivni + (e.key === 'ArrowDown' ? 1 : -1)));
    b.forEach((x, n) => x.setAttribute('aria-selected', String(n === aktivni)));
    b[aktivni]?.scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'Enter') { e.preventDefault(); const v = b[Math.max(0, aktivni)]; if (v && i.value.trim()) vyberProfesi(i, v.dataset.profId!); }
  else if (e.key === 'Escape') zavriNabidky();
});
// Klik do nabídky nesmí poli sebrat kurzor, jinak by se zavřela dřív, než se klikne.
root.addEventListener('mousedown', (e) => { if ((e.target as Element).closest('.nab')) e.preventDefault(); });

function pridejJazyk() {
  if (!S.c.jaz.some((x) => !x.k)) S.c.jaz.push({ k: '', u: '' });
  kresli();
  $(`[data-prof="j${S.c.jaz.findIndex((x) => !x.k)}"]`)?.focus({ preventScroll: true });
}
function odeberJazyk(i: number) {
  S.c.jaz.splice(i, 1);
  for (const k of Object.keys(chyby)) if (/^j\d/.test(k)) delete chyby[k];
  kresli();
}

/* ---------- události ---------- */

root.addEventListener('change', (e) => { if ((e.target as Element).closest('.svet')) { ukazBarvu(); uloz(); } });
root.addEventListener('input', (e) => {
  const t = e.target as HTMLInputElement;
  const d = t.dataset;
  if (d.prof !== undefined) { ukazNabidku(t, t.value); return; }
  if (t.id === 'text') { S.text = t.value; uloz(); srovnejText(); return; }
  if (t.closest('.svet')) { S.barva = `${barva()[0]}-${t.value}`; prebarvi(root, odstiny(barva())); ukazPaletu(root, barva()); return; }
  if (t.type === 'file') { const f = t.files?.[0]; t.value = ''; void nactiFotku(f); return; }
  if (d.c) {
    (S.c as unknown as Record<string, unknown>)[d.c] = t.value;
    if (d.c === 'obec' && !S.jzRucne) {
      const j = jazykMista(t.value);
      if (j !== S.jz && posledni === 'udaje') { S.jz = j; root.querySelectorAll<HTMLElement>('[data-set=jz]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(j)))); }
    }
    if (d.c === 'rod' || d.c === 'sk' || d.c === 'osl') { delete chyby[d.c]; kresli(); return; }
  } else if (d.j) {
    if (t.value === 'pryc') { odeberJazyk(Number(d.j)); return; }
    S.c.jaz[Number(d.j)].u = t.value;
    delete chyby[`j${d.j}u`];
  } else if (d.p) {
    (S.c.p[Number(d.i)] as unknown as Record<string, unknown>)[d.p] = t.value;
    // Už při psaní, ne až po opuštění pole: jinak by se stránka posunula pod kurzorem a klik na tlačítko pod tím by minul.
    if (d.p === 'a' || d.p === 'b') root.querySelectorAll<HTMLElement>('[data-mez]').forEach((m) => { m.innerHTML = mezeraHtml(Number(m.dataset.mez)); pevneMezery(m); });
    if (d.p === 'm') { delete chyby[`p${d.i}f`]; kresli(); return; }
  } else if (d.u) {
    const um = d.i === 'um';
    const max = um ? MAX_UMIM : MAX_UKOLU;
    const byly = um ? S.c.um : S.c.p[Number(d.i)].u;
    const jsou = t.checked ? [...byly, Number(d.u)].sort((a, b) => a - b) : byly.filter((n) => n !== Number(d.u));
    if (um) S.c.um = jsou; else S.c.p[Number(d.i)].u = jsou;
    const mel = !!chyby[`p${d.i}u`];
    delete chyby[`p${d.i}u`];
    if (mel || byly.length >= max !== jsou.length >= max) { kresli(); return; }
  } else if ('vlt' in d) {
    if (vlastni) vlastni.t = t.value;
    return;
  } else if ('dalsi' in d) {
    if (t.value === 'jaz-') { t.value = ''; pridejJazyk(); return; }
    const [k, v] = t.value.split('-') as [Vic, string];
    if (v && S.c[k].length < MAX_VYBER) S.c[k] = [...S.c[k], v];
    kresli();
    return;
  } else if (d.duv) {
    S.c.duv = t.checked ? [...S.c.duv, d.duv] : S.c.duv.filter((k) => k !== d.duv);
    root.querySelectorAll<HTMLInputElement>('[data-duv]').forEach((x) => { x.disabled = !x.checked && vybrano() >= MAX_DUVODU; });
    root.querySelectorAll<HTMLButtonElement>('[data-vl]').forEach((x) => { x.disabled = vybrano() >= MAX_DUVODU; });
    const kolik = $('.duv > p')!;
    kolik.innerHTML = kolikDuvodu();
    pevneMezery(kolik);
  } else return;
  // Opravené pole už nemá strašit starou chybou.
  if (t.hasAttribute('aria-invalid')) { t.removeAttribute('aria-invalid'); t.parentElement!.querySelector('.chy')?.remove(); }
  uloz();
  obnov(300);
});

root.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target as HTMLFormElement;
  AKCE[f.dataset.akce ?? '']?.(f);
});

root.addEventListener('click', (e) => {
  const b = (e.target as Element).closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.profId) vyberProfesi(b.closest('.prof')!.querySelector('input')!, d.profId);
  else if (d.set) {
    if (d.set === 'co') S.co = d.v as Stav['co'];
    else if (d.set === 'vz') { S.vz = Number(d.v); S.co = 'cv'; }
    else { S.jz = Number(d.v); S.jzRucne = true; }
    root.querySelectorAll<HTMLElement>('[data-set]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.v === String(S[x.dataset.set as 'co' | 'vz' | 'jz']))));
    ukazBarvu();
    root.querySelectorAll<HTMLElement>('.sou p span').forEach((x, i) => { if (i < 2) x.textContent = i ? JAZYK_NAZEV[S.jz] : `${JAZYK_NAZEV[S.jz]}, ${SABLONY[S.vz].toLowerCase()}`; });
    uloz();
    papiry();
    obnov();
    if (b.closest('.sou')) $('.pap')!.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } else if (d.b) {
    S.barva = `${d.b}-50`;
    prebarvi(root, odstiny(barva()));
    ukazBarvu();
    uloz();
  } else if (d.sti) {
    const k = d.sti as Vic;
    S.c[k] = S.c[k].filter((x) => x !== d.v);
    kresli();
    $('[data-dalsi]')?.focus({ preventScroll: true });
  } else if (d.tip) {
    const t = $<HTMLTextAreaElement>('#text')!, [, zacatek] = TIPY[Number(d.tip)];
    if (!b.classList.contains('ma') && !t.value.includes(zacatek)) {
      const pred = t.value.trim();
      t.value = `${pred}${pred && !/[.!?:,]$/.test(pred) ? '.' : ''}${pred ? ' ' : ''}${zacatek}`;
      S.text = t.value;
      uloz();
      srovnejText();
    }
    const za = t.value.indexOf(zacatek) + zacatek.length;
    const kam = za >= zacatek.length ? za : t.value.length;
    t.focus();
    t.setSelectionRange(kam, kam);
  } else if (d.go) jdi(d.go as Obrazovka);
  else if ('prid' in d) {
    // Nová práce se objeví tam, kde bylo tlačítko, i když nad ní zmizí seznam „co už umíš“.
    const y = b.getBoundingClientRect().top;
    S.c.p.push(novaPrace());
    kresli();
    window.scrollBy({ top: [...root.querySelectorAll('.prc')].pop()!.getBoundingClientRect().top - y, behavior: 'instant' });
  }
  else if (d.ubjaz) odeberJazyk(Number(d.ubjaz));
  else if (d.uber) { S.c.p.splice(Number(d.uber), 1); chyby = {}; kresli(); }
  else if (d.vl) {
    if (vlastni?.jede) return;
    vlastni = vlastni?.g === Number(d.vl) ? null : { g: Number(d.vl), t: '', chy: '', jede: false };
    kresli();
    $('[data-vlt]')?.focus({ preventScroll: true });
  }
  else if ('vlok' in d) void pridejVlastni();
  else if (d.ubvl) { S.c.vl.splice(Number(d.ubvl), 1); kresli(); }
  else if (d.vic) { vsechnyUkoly.add(d.vic); kresli(); }
  else if ('vyrez' in d) { if (zdrojFotky) void upravFotku(zdrojFotky); }
  else if ('bez' in d) { zdrojFotky = null; S.c.foto = ''; S.c.bezFotky = true; kresli(); }
  else if (d.pdf) void stahni(d.pdf as 'cv' | 'do', b);
  else if ('kopie' in d) void zkopiruj(doc!.email!.telo).then((ok) => { b.textContent = ok ? 'Zkopírováno' : 'Nejde to, označ text ručně'; });
  else if ('prenes' in d) void zkopiruj(`${location.origin}${location.pathname}${zaplaceno() ? `?s=${encodeURIComponent(klic!.s)}` : ''}${PREFIX}${sbal({ text: S.text, jz: S.jz, jzRucne: S.jzRucne, vz: S.vz, barva: S.barva, c: S.c }, novy())}`).then((ok) => { b.textContent = ok ? 'Zkopírováno' : 'Nejde to zkopírovat'; });
  else if ('smaz' in d) { S = novy(); zdrojFotky = null; chyby = {}; hlaska = ''; doc = null; docKlic = ''; try { localStorage.removeItem(ULOZENO); } catch { /* nic */ } jdi('napsat'); }
});
// Na počítači jde fotku na formulář i přetáhnout.
const nese = (e: DragEvent) => !!e.dataTransfer?.types.includes('Files') && posledni === 'udaje';
root.addEventListener('dragover', (e) => { if (nese(e)) { e.preventDefault(); $('.fot')?.classList.add('nad'); } });
root.addEventListener('dragleave', (e) => { if (!root.contains(e.relatedTarget as Node | null)) $('.fot')?.classList.remove('nad'); });
root.addEventListener('drop', (e) => { if (nese(e)) { e.preventDefault(); $('.fot')?.classList.remove('nad'); void nactiFotku(e.dataTransfer!.files[0]); } });
window.addEventListener('hashchange', () => kresli());

/* ---------- start ---------- */

const DUVODY: Record<string, string> = {
  odkaz: 'Tenhle odkaz neznáme. Zkus ho otevřít znovu přímo z e-mailu.',
  nezaplaceno: 'Platba ještě neprošla, nebo se peníze vrátily. Jestli už je zaplaceno, zkus stránku za chvíli načíst znovu.',
  konec: `Přístup už skončil. Platí ${DNI} dní od zaplacení.`,
  odstoupeno: 'Od téhle smlouvy se odstoupilo, dokumenty proto už nejsou dostupné.',
  jina_osoba: 'Nákup platí pro jiné datum narození. Když v něm byla chyba, napiš na info@wayvya.cz.',
  clen_odhlasen: 'Nejsi přihlášený do Wayvya Plus. Přihlas se na wayvya.cz/plus a otevři životopis znovu.',
  clen_konec: 'Členství ve Wayvya Plus ti skončilo.',
  zamceno: 'Dokumenty ještě nejsou odemčené. Načti stránku znovu a odemkni je.',
};

async function over(s: string): Promise<void> {
  try {
    const { status, d } = await volej<{ ok: boolean; do: number; odemceno: boolean; duvod?: string }>(...(s === CLEN ? ['zivotopis', undefined, API_PLUS] as const : [`overit?s=${encodeURIComponent(s)}`] as const));
    if (status !== 200 && !(s === CLEN && status === 401)) throw new Error(String(status));
    if (d.ok) {
      klic = { s, do: d.do, odemceno: d.odemceno };
      pis(KLIC, klic);
      history.replaceState(null, '', `${location.pathname}#hotovo`);
      if (!vporadku()) hlaska = s === CLEN ? 'Životopis máš v ceně. Vyplň údaje a hned si ho stáhneš.' : 'Máš zaplaceno. V tomhle prohlížeči ale nejsou všechny tvoje údaje, doplň je a dokumenty si stáhneš.';
    } else {
      hlaska = DUVODY[s === CLEN ? (d.duvod === 'konec' ? 'clen_konec' : 'clen_odhlasen') : d.duvod ?? 'odkaz'] ?? DUVODY.odkaz;
      if (klic?.s === s) { klic = null; pis(KLIC, null); }
    }
  } catch { hlaska = 'Platbu se teď nepodařilo ověřit. Načti stránku za chvíli znovu, odkaz zůstane platný.'; }
}

/** Údaje z odkazu „Chceš pokračovat jinde?“. Jsou až za #, takže se neposílají na server. */
function prijmi(): void {
  if (!location.hash.startsWith(PREFIX)) return;
  const u = rozbal(location.hash.slice(PREFIX.length), novy());
  // Z adresy hned zmizí, ať nezůstanou v historii ani na snímku obrazovky.
  history.replaceState(null, '', location.pathname + location.search);
  if (!u) { hlaska = 'Odkaz s údaji není celý. Zkopíruj ho prosím znovu.'; return; }
  if (S.c.jm && S.c.jm !== u.c.jm && !confirm('V tomhle prohlížeči už máš rozepsaný jiný životopis. Nahradit ho údaji z odkazu?')) return;
  S = { ...S, ...u, c: { ...u.c, foto: '', bezFotky: true } };
  if (!SABLONY[S.vz]) S.vz = 0;
  uloz();
  hlaska = 'Údaje jsou přenesené. Odkazem se nepřenáší jen fotka.';
}

// Ve funkci, protože „await“ mimo funkci starší telefony (Safari 14) neznají.
async function start(): Promise<void> {
  prijmi();
  const s = new URLSearchParams(location.search).get('s');
  if (s) await over(s);
  else kresli();
  await Promise.all([
    fetch('/data/profese.json').then((r) => r.json()).then((r: Radek[]) => { radky = r; }),
    ...[S.c.poz, ...S.c.p.map((x) => x.t)].map(nactiUkoly),
  ]).catch(() => { hlaska ||= 'Seznam profesí se nenačetl. Zkontroluj připojení a načti stránku znovu.'; });
  // Kdo mezitím začal psát, tomu se stránka nepřekreslí pod rukama.
  if (s || (posledni as string) !== 'napsat' || hlaska) {
    // Hledaná profese se ukládá až výběrem ze seznamu. Kdo ji napsal dřív, než se seznam načetl, o text nepřijde.
    const psal = document.activeElement as HTMLInputElement | null;
    const kam = psal?.dataset?.prof;
    const text = kam === undefined ? '' : psal!.value;
    kresli();
    const policko = text ? root.querySelector<HTMLInputElement>(`[data-prof="${kam}"]`) : null;
    if (policko) {
      policko.focus({ preventScroll: true });
      policko.value = text;
      ukazNabidku(policko, text);
    }
  }
  void document.fonts.ready.then(srovnej);
}
void start();
