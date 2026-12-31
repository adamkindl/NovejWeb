// Členská sekce: přihlášení odkazem z e-mailu, přehled podle termínů a nástroje.
// Data nástupu, místo a jméno zůstávají v prohlížeči. Na server jdou, jen když se skládají dopisy, a neukládají se tam.
import type { obsah } from '../../../worker/plus/obsah';
import type { Papir, Udaje } from '../../../worker/plus/papiry';

type Obsah = typeof obsah & { do: number };
interface Papiry { terminy: { d: string; kdy: string; co: string; text: string; kam?: string }[]; papiry: Record<string, Papir> }
interface Pojisteni { k: string; n: string; r: string; i: string; a: (number | null)[]; am: (number | null)[]; y: (number | null)[]; ym: (number | null)[]; t: string }

const N = '\u00a0';
const koren = document.getElementById('plus')!;
const $ = <T extends HTMLElement>(s: string) => koren.querySelector<T>(s);
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const POLE = ['300', '500', '1 000', '1 500', '2 000', '2 500'].map((x) => `${x} CHF`.replace(/ /g, N));

/* ---------- co si pamatuje prohlížeč ---------- */
const KLIC = 'wayvya-plus';
const stav = { od: '', do: '', obec: '', hotel: '', lh: 'ur' as Udaje['lh'], jm: '', k: 'GR2', vek: 'a' as 'a' | 'y', f: 0, mo: 1, papir: 'otaz', hotovo: [] as string[] };
try {
  const u = JSON.parse(localStorage.getItem(KLIC) ?? '{}');
  for (const k of Object.keys(stav) as (keyof typeof stav)[]) if (typeof u[k] === typeof stav[k]) Object.assign(stav, { [k]: u[k] });
  if (!Array.isArray(stav.hotovo)) stav.hotovo = [];
} catch { /* soukromé okno */ }
const uloz = () => { try { localStorage.setItem(KLIC, JSON.stringify(stav)); } catch { /* soukromé okno */ } };

/* ---------- server ---------- */
class Odhlasen extends Error { constructor(public duvod: string) { super(duvod); } }
async function api<T>(adresa: string, telo?: unknown): Promise<T> {
  const r = await fetch(`/api/plus/${adresa}`, telo === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(telo) });
  const o = await r.json().catch(() => ({}));
  if (r.status === 401) throw new Odhlasen((o as { duvod?: string }).duvod ?? 'odhlaseno');
  if (!r.ok) throw new Error((o as { error?: string }).error ?? 'chyba');
  return o as T;
}

/** Jednopísmenné předložky nesmí zůstat na konci řádku. Do německých dopisů se nesahá. */
function nbsp(r: Node) {
  const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode() as Text | null; n; n = w.nextNode() as Text | null)
    if (!n.parentElement?.closest('[lang=de],option,textarea')) n.data = n.data.replace(/(^|[\s(])([aikosuvzAIKOSUVZ]) (?=\S)/g, `$1$2${N}`);
}
const ukaz = (html: string) => { koren.innerHTML = html; nbsp(koren); };
const sipka = '<svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M1 11L10.7 1.3M2.6 1.2h8.2v8.2"/></svg>';
const odkaz = (kam: string, t: string) => `<a class="pl-go" href="${esc(kam)}"${kam.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}><span>${esc(t)}</span>${sipka}</a>`;
const moznosti = (o: [string | number, string][], v: string | number) => o.map(([k, t]) => `<option value="${esc(k)}"${String(k) === String(v) ? ' selected' : ''}>${esc(t)}</option>`).join('');

/* ---------- přihlášení ---------- */
function prihlaseni(hlaska = '') {
  ukaz(`<section class="pl-vstup"><h1>Wayvya Plus</h1><form novalidate><p>${hlaska || 'Zadej e-mail, na který máš přístup. Pošleme ti odkaz, heslo nepotřebuješ.'}</p>
    <label for="pl-email">E-mail</label><div class="pl-radek"><input id="pl-email" type="email" autocomplete="email" inputmode="email" required><button class="btn">Poslat odkaz</button></div><p class="pl-chyba" role="alert"></p></form></section>`);
  $<HTMLFormElement>('form')!.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pole = $<HTMLInputElement>('#pl-email')!, chyba = $('.pl-chyba')!, btn = $<HTMLButtonElement>('button')!;
    chyba.textContent = '';
    btn.disabled = true;
    try {
      await api('prihlasit', { email: pole.value });
      ukaz(`<section class="pl-vstup"><h1>Podívej se do e-mailu</h1><div><p>Jestli má adresa ${esc(pole.value.trim())} přístup, do minuty přijde odkaz. Platí 30 minut.</p><p>Nic nepřišlo? Koukni do spamu, nebo zkus jinou adresu.</p><button class="btn" type="button">Zadat znovu</button></div></section>`);
      $('button')!.addEventListener('click', () => prihlaseni());
    } catch (err) {
      const d = err instanceof Error ? err.message : '';
      chyba.textContent = d === 'adresa' ? 'Tahle adresa nevypadá správně.' : d === 'rate_limited' ? 'Moc pokusů za sebou. Zkus to za chvíli.' : 'Teď to nejde. Zkus to za chvíli znovu.';
      btn.disabled = false;
    }
  });
}

function vstup(t: string) {
  ukaz('<section class="pl-vstup"><h1>Jsi tu správně</h1><div><p>Ještě jedno kliknutí a jsi uvnitř.</p><button class="btn" type="button">Otevřít Wayvya Plus</button><p class="pl-chyba" role="alert"></p></div></section>');
  const btn = $<HTMLButtonElement>('button')!;
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    try {
      const o = await api<{ ok: boolean }>('vstup', { t });
      history.replaceState(null, '', location.pathname);
      if (o.ok) await start();
      else prihlaseni('Odkaz už neplatí. Funguje jen jednou a 30 minut. Pošleme ti nový.');
    } catch { btn.disabled = false; $('.pl-chyba')!.textContent = 'Teď to nejde. Zkus to za chvíli znovu.'; }
  });
}

/* ---------- uvnitř ---------- */
let data: Obsah;
let pojistovny: Pojisteni[] | null = null;
const MENU: [string, string][] = [['prehled', 'Přehled'], ['papiry', 'Papíry'], ['pojistovny', 'Pojišťovny'], ['banky', 'Banky'], ['bydleni', 'Bydlení'], ['prace', 'Kde hledat'], ['novinky', 'Novinky']];

const maData = () => !!stav.od && !!stav.do;
const nactiPapiry = () => api<Papiry>('papiry', { od: stav.od, do: stav.do, obec: stav.obec, hotel: stav.hotel, lh: stav.lh, jm: stav.jm });
const formular = () => `<form class="pl-pole" novalidate>
  <label>Nástup<input type="date" data-s="od" value="${esc(stav.od)}"></label><label>Konec<input type="date" data-s="do" value="${esc(stav.do)}"></label>
  <label>Obec<input data-s="obec" value="${esc(stav.obec)}" placeholder="Davos" maxlength="80"></label><label>Kde pracuješ<input data-s="hotel" value="${esc(stav.hotel)}" placeholder="Hotel, firma" maxlength="80"></label>
  <label>Tvoje jméno<input data-s="jm" value="${esc(stav.jm)}" autocomplete="name" maxlength="80"></label><label>Smlouva<select data-s="lh">${moznosti([['ur', 'na dobu určitou'], ['ne', 'na dobu neurčitou']], stav.lh)}</select></label></form>`;
const CHYBA_DAT = '<p class="pl-mut">Zkontroluj data. Konec musí být po nástupu a nejvýš dva roky od něj.</p>';
const CHYBA = '<p class="pl-mut">Nepodařilo se to načíst. Zkus stránku otevřít znovu.</p>';
const naDen = (s: string) => Math.round((Date.parse(s) - Date.parse(new Date().toLocaleDateString('sv', { timeZone: 'Europe/Prague' }))) / 864e5);
const dni = (n: number) => `${n}${N}${n === 1 ? 'den' : n < 5 ? 'dny' : 'dní'}`;
const zbyva = (n: number) => (n < 0 ? 'už bylo' : n === 0 ? 'dnes' : n === 1 ? 'zítra' : `za ${dni(n)}`);

type Pohled = () => string | Promise<string>;
const POHLEDY: Record<string, Pohled> = {
  prehled: async () => {
    const konec = data.do ? `<p class="pl-mut">Přístup máš do ${new Date(data.do).toLocaleDateString('cs-CZ', { timeZone: 'Europe/Prague' })}.</p>` : '';
    const sluzby = `<div class="pl-dal">${odkaz('/zivotopis/', 'Životopis')}${MENU.slice(1).map(([k, t]) => odkaz(`#${k}`, t)).join('')}</div>`;
    if (!maData()) return `<header class="pl-hlava"><h1>Kdy nastupuješ?</h1><p>Zadej datum a ukážeme ti, co máš kdy vyřídit. Když ho ještě nevíš, dej přibližné.</p></header>${formular()}${sluzby}${konec}`;
    let p: Papiry;
    try { p = await nactiPapiry(); } catch (e) { if (e instanceof Error && e.message === 'udaje') return `<header class="pl-hlava"><h1>Kdy nastupuješ?</h1></header>${formular()}${CHYBA_DAT}`; throw e; }
    const dalsi = p.terminy.find((t) => naDen(t.d) >= 0 && !stav.hotovo.includes(t.co));
    const kam = (k?: string) => (!k ? '' : k === 'pojistovny' ? odkaz('#pojistovny', 'Porovnat ceny') : p.papiry[k] ? odkaz(`#papiry/${k}`, k === 'zap' ? 'Tabulka na hodiny' : 'Napsat dopis') : '');
    return `<header class="pl-hlava"><h1>${dalsi ? esc(dalsi.co) : 'Máš hotovo'}</h1><div>${dalsi ? `<p>${esc(dalsi.kdy)}, ${zbyva(naDen(dalsi.d))}. ${esc(dalsi.text)}</p>${kam(dalsi.kam)}` : '<p>Všechny termíny máš za sebou.</p>'}</div></header>
      <ul class="pl-terminy">${p.terminy.map((t) => `<li class="${stav.hotovo.includes(t.co) ? 'je' : ''}"><div class="pl-kdy">${esc(t.kdy)}</div><div><label><input type="checkbox" data-hotovo="${esc(t.co)}"${stav.hotovo.includes(t.co) ? ' checked' : ''}><h2>${esc(t.co)}</h2></label><p>${esc(t.text)}</p></div>${kam(t.kam)}</li>`).join('')}</ul>
      <details class="pl-zmena"><summary>Změnit data a místo</summary>${formular()}</details>${sluzby}${konec}`;
  },
  papiry: async () => {
    const h = `<header class="pl-hlava"><h1>Papíry pro úřady</h1><p>Vyplň data a dopisy se složí samy. Německy je pošleš, česky víš, co posíláš.</p></header>${formular()}`;
    if (!maData()) return `${h}<p class="pl-mut">Nejdřív zadej nástup a konec.</p>`;
    let p: Papiry['papiry'];
    try { p = (await nactiPapiry()).papiry; } catch (e) { if (e instanceof Error && e.message === 'udaje') return h + CHYBA_DAT; throw e; }
    const id = p[stav.papir] ? stav.papir : 'otaz', x = p[id];
    return `${h}<div class="pl-papiry"><nav aria-label="Dopisy">${Object.entries(p).map(([k, y]) => `<a href="#papiry/${k}"${k === id ? ' aria-current="true"' : ''}><b>${esc(y.n)}</b><span>${esc(y.k)}</span></a>`).join('')}</nav>
      <div id="dopis"><p>${esc(x.p)}</p><div class="pl-akce"><button class="btn" type="button" data-tisk>Vytisknout nebo uložit PDF</button><button class="pl-tlac" type="button" data-kopie>Zkopírovat německy</button></div>
      <article class="pl-list" lang="de">${x.de}</article><details><summary>Česky</summary><article class="pl-list">${x.cs}</article></details></div></div>`;
  },
  pojistovny: async () => {
    pojistovny ??= await api<Pojisteni[]>('pojistovny');
    const mista = new Map(pojistovny.map((r) => [r.k, r.n + (r.r ? `, ${r.r}` : '')]));
    if (!mista.has(stav.k)) stav.k = 'GR2';
    const klic = stav.vek === 'y' ? 'y' : 'a';
    const l = pojistovny.filter((r) => r.k === stav.k).map((r) => {
      const m = stav.mo ? r[`${klic}m` as 'am' | 'ym'][stav.f] : null;
      return { i: r.i, t: m != null ? r.t : '', c: m ?? r[klic][stav.f] };
    }).filter((r): r is { i: string; t: string; c: number } => r.c != null).sort((a, b) => a.c - b.c);
    const chf = (n: number) => `${n.toLocaleString('cs-CZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}${N}CHF`;
    const min = l[0].c, max = l[l.length - 1].c;
    const radek = (r: (typeof l)[number]) => `<li><span>${esc(r.i)}${r.t ? `<small>${esc(r.t)}</small>` : ''}</span><i><u style="width:${((r.c / max) * 100).toFixed(1)}%"></u></i><b>${chf(r.c)}</b></li>`;
    return `<header class="pl-hlava"><h1>Pojišťovny</h1><p>Základní pojištění musí u všech krýt totéž. Liší se cenou a službami.</p></header>
      <form class="pl-pole" novalidate><label>Kam jedeš<select data-s="k">${moznosti([...mista], stav.k)}</select></label><label>Věk<select data-s="vek">${moznosti([['a', '26 a víc'], ['y', '19 až 25']], stav.vek)}</select></label><label>Spoluúčast za rok<select data-s="f">${moznosti(POLE.map((t, i) => [i, t]), stav.f)}</select></label><label>Lékař<select data-s="mo">${moznosti([[1, 'nejlevnější model'], [0, 'volný výběr']], stav.mo)}</select></label></form>
      <dl class="pl-cisla"><div><dt>Nejlevnější je ${esc(l[0].i)}</dt><dd>${chf(min)}</dd></div><div><dt>Rozdíl proti nejdražší za rok</dt><dd>${Math.round((max - min) * 12).toLocaleString('cs-CZ')}${N}CHF</dd></div></dl>
      <ul class="pl-ceny">${l.slice(0, 8).map(radek).join('')}</ul>${l.length > 8 ? `<details><summary>Ukázat zbylých ${l.length - 8}</summary><ul class="pl-ceny">${l.slice(8).map(radek).join('')}</ul></details>` : ''}
      <p class="pl-mut">Ceny jsou za měsíc a bez úrazu. Ten má přes práci pojištěný každý, kdo dělá u jednoho zaměstnavatele aspoň 8 hodin týdně. Zdroj: BAG, ceny na rok 2027, ověřeno 23.${N}12.${N}2026. Pojištění neprodáváme, sjednáš si ho přímo u pojišťovny.</p>`;
  },
  banky: () => `<header class="pl-hlava"><h1>Banky</h1><p>Co stojí účet za měsíc a co po tobě banka chce.</p></header><ul class="pl-radky">${data.banky.radky.map((b) => `<li><h2>${b.n}</h2><strong>${b.c}</strong><div><p>${b.t} ${b.p}</p>${odkaz(b.url, 'Ceník')}</div></li>`).join('')}</ul><p class="pl-mut">${data.banky.zdroj}</p>`,
  bydleni: () => `<header class="pl-hlava"><h1>Bydlení</h1><p>${data.bydleni.uvod}</p></header><dl class="pl-cisla"><div><dt>Pokoj od zaměstnavatele</dt><dd>${data.bydleni.pokoj}</dd></div><div><dt>Celá strava</dt><dd>${data.bydleni.strava}</dd></div></dl><ul class="pl-radky dva">${data.bydleni.radky.map((r) => `<li><h2>${r[0]}</h2><p>${r[1]}</p></li>`).join('')}</ul><p>${odkaz('#papiry/pokoj', 'Napsat, že hledám pokoj')}</p><p class="pl-mut">${data.bydleni.zdroj}</p>`,
  prace: () => `<header class="pl-hlava"><h1>Kde hledat práci</h1><p>Portály a úřední seznamy, které jsme prošli.</p></header><ul class="pl-radky dva">${data.prace.radky.map((r) => `<li><h2>${r[0]}</h2><div><p>${r[1]}</p>${r[2] ? odkaz(r[2], 'Otevřít') : ''}</div></li>`).join('')}</ul><h2 class="pl-h2">Kde se čím mluví</h2><ul class="pl-radky dva">${data.prace.jazyky.map((r) => `<li><h2>${r[0]}</h2><p>${r[1]}</p></li>`).join('')}</ul><p class="pl-mut">${data.prace.zdroj}</p>`,
  novinky: () => `<header class="pl-hlava"><h1>Novinky</h1><p>Jen to, co se týká lidí, co jedou pracovat.</p></header><ul class="pl-radky dva">${data.novinky.map((n) => `<li><h2>${n.n}</h2><div><p>${n.t}</p>${odkaz(n.url, n.z)}</div></li>`).join('')}</ul>`,
};

let poradi = 0;
async function kresli(nahoru = false) {
  const [k0, papir] = location.hash.slice(1).split('/');
  const k = Object.hasOwn(POHLEDY, k0) ? k0 : 'prehled';
  if (k === 'papiry' && papir) { stav.papir = papir; uloz(); }
  const ja = ++poradi;
  let html: string;
  try { html = await POHLEDY[k](); } catch (e) {
    if (e instanceof Odhlasen) return odhlasen(e);
    html = CHYBA;
  }
  if (ja !== poradi) return;
  const byloMenu = $('.pl-menu'), menu = byloMenu?.scrollLeft ?? 0;
  const zmena = $<HTMLDetailsElement>('.pl-zmena')?.open;
  const pole = (document.activeElement as HTMLElement | null)?.dataset?.s;
  ukaz(`<nav class="pl-menu" aria-label="Wayvya Plus">${MENU.map(([a, t]) => `<a href="#${a}"${a === k ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<button type="button" data-odhlasit>Odhlásit</button></nav><div class="pl-obsah">${html}</div>`);
  document.title = `${MENU.find((x) => x[0] === k)![1]} – Wayvya Plus`;
  const lista = $('.pl-menu')!, ted = $('.pl-menu [aria-current]')!;
  lista.scrollLeft = nahoru || !byloMenu ? ted.offsetLeft - lista.offsetLeft - 20 : menu;
  if (zmena && $('.pl-zmena')) $<HTMLDetailsElement>('.pl-zmena')!.open = true;
  if (pole) $(`[data-s="${pole}"]`)?.focus({ preventScroll: true });
  if (nahoru) {
    const dopis = papir && matchMedia('(max-width: 859px)').matches ? $('#dopis') : null;
    if (dopis) dopis.scrollIntoView({ block: 'start', behavior: 'instant' });
    else if (!papir) scrollTo({ top: 0, behavior: 'instant' });
  }
}

const odhlasen = (e: Odhlasen) => prihlaseni(e.duvod === 'konec' ? 'Roční přístup ti skončil.' : '');

koren.addEventListener('change', (e) => {
  const t = e.target as HTMLInputElement;
  const { s, hotovo } = t.dataset;
  if (s) { Object.assign(stav, { [s]: s === 'f' || s === 'mo' ? Number(t.value) : t.value }); uloz(); void kresli(); }
  if (hotovo) { stav.hotovo = stav.hotovo.filter((x) => x !== hotovo).concat(t.checked ? hotovo : []); uloz(); void kresli(); }
});
koren.addEventListener('submit', (e) => e.preventDefault());
koren.addEventListener('click', async (e) => {
  const b = (e.target as HTMLElement).closest('button');
  if (!b) return;
  if ('odhlasit' in b.dataset) { try { await api('odhlasit', {}); } catch { /* i tak ukážeme přihlášení */ } history.replaceState(null, '', location.pathname); prihlaseni(); }
  if ('tisk' in b.dataset) print();
  if ('kopie' in b.dataset) {
    try { await navigator.clipboard.writeText($('.pl-list[lang=de]')!.innerText); b.textContent = 'Zkopírováno'; } catch { b.textContent = 'Nejde to, označ text ručně'; }
  }
});
addEventListener('hashchange', () => { const t = location.hash.match(/^#vstup=(.+)$/)?.[1]; if (t) vstup(t); else if (data) void kresli(true); });

async function start() {
  try { data = await api<Obsah>('obsah'); await kresli(); } catch (e) {
    if (e instanceof Odhlasen) odhlasen(e);
    else ukaz(`<section class="pl-vstup"><h1>Wayvya Plus</h1>${CHYBA}</section>`);
  }
}
const t = location.hash.match(/^#vstup=(.+)$/)?.[1];
if (t) vstup(t); else void start();
