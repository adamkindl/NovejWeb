// Členská sekce: přihlášení odkazem z e-mailu, přehled podle termínů a nástroje.
// Data nástupu, místo a jméno zůstávají v prohlížeči. Na server jdou, jen když se skládají dopisy, a neukládají se tam.
import type { obsah } from '../../../worker/plus/obsah';
import type { Blok } from '../../../worker/plus/obsah';
import type { Papir, Udaje } from '../../../worker/plus/papiry';
import { ahvIvEo, alv, cantons, withholdingRate, withholdingTax, type WithholdingTariff } from '../../data/calculator';

type Obsah = typeof obsah & { do: number };
interface Papiry { terminy: { d: string; kdy: string; priblizne: boolean; co: string; text: string; kam?: string }[]; papiry: Record<string, Papir> }
interface Pojisteni { k: string; n: string; r: string; i: string; a: (number | null)[]; am: (number | null)[]; y: (number | null)[]; ym: (number | null)[]; t: string }

const N = '\u00a0';
const koren = document.getElementById('plus')!;
const $ = <T extends HTMLElement>(s: string) => koren.querySelector<T>(s);
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const POLE = ['300', '500', '1 000', '1 500', '2 000', '2 500'].map((x) => `${x} CHF`.replace(/ /g, N));

/* ---------- co si pamatuje prohlížeč ---------- */
/** Jedna směna. Rozdělená směna jsou dva zápisy ve stejný den. */
interface Zapis { d: string; z: string; k: string; p: number }
const KLIC = 'wayvya-plus';
const stav = { od: '', do: '', obec: '', hotel: '', lh: 'ur' as Udaje['lh'], jm: '', k: 'GR2', vek: 'a' as 'a' | 'y', f: 0, mo: 1, papir: 'otaz', hotovo: [] as string[], kanton: 'GR', hruba: 0, vzdelani: 0, uvazek: 42, jazyk: 'de' as 'de' | 'fr' | 'it', hodiny: [] as Zapis[] };
try {
  const u = JSON.parse(localStorage.getItem(KLIC) ?? '{}');
  for (const k of Object.keys(stav) as (keyof typeof stav)[]) if (typeof u[k] === typeof stav[k]) Object.assign(stav, { [k]: u[k] });
  if (!Array.isArray(stav.hotovo)) stav.hotovo = [];
  stav.hodiny = (Array.isArray(stav.hodiny) ? stav.hodiny : []).filter((x) => /^\d{4}-\d\d-\d\d$/.test(x?.d) && /^\d\d:\d\d$/.test(x.z) && /^\d\d:\d\d$/.test(x.k) && Number.isFinite(x.p));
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

const nabidka = document.getElementById('nabidka')!;
/** Nabídka je přímo v HTML, ukazuje se jen nepřihlášeným. */
const ukazNabidku = (ano: boolean) => { nabidka.hidden = !ano; koren.hidden = ano; };

function vstup(t: string, adresa = 'vstup') {
  ukazNabidku(false);
  ukaz('<section class="pl-vstup"><h1>Jsi tu správně</h1><div><p>Ještě jedno kliknutí a jsi uvnitř.</p><button class="btn" type="button">Otevřít Wayvya Plus</button><p class="pl-chyba" role="alert"></p></div></section>');
  const btn = $<HTMLButtonElement>('button')!;
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    try {
      const o = await api<{ ok: boolean }>(adresa, { t });
      history.replaceState(null, '', location.pathname);
      if (o.ok) await start();
      else prihlaseni('Odkaz už neplatí. Funguje jen jednou a 30 minut. Pošleme ti nový.');
    } catch { btn.disabled = false; $('.pl-chyba')!.textContent = 'Teď to nejde. Zkus to za chvíli znovu.'; }
  });
}

/* ---------- uvnitř ---------- */
let data!: Obsah;
let pojistovny: Pojisteni[] | null = null;
/** Lišta nahoře. Skupina má pod sebou části, první z nich se otevře. */
const MENU: [string, string, [string, string][]?][] = [
  ['prehled', 'Přehled'],
  ['prace', 'Práce', [['hledani', 'Kde hledat'], ['smlouva', 'Smlouva'], ['hodiny', 'Zápis hodin'], ['pravidla', 'Hodiny a volno']]],
  ['pobyt', 'Pobyt', [['prijezd', 'Povolení a příjezd'], ['pojistovny', 'Pojišťovny'], ['pojisteni', 'Jak vybrat pojištění'], ['bydleni', 'Bydlení']]],
  ['penize', 'Peníze', [['mzda', 'Kolik máš dostat'], ['paska', 'Výplatní páska'], ['banky', 'Banky'], ['dane', 'Daně']]],
  ['konec', 'Když končíš', [['potize', 'Když je něco špatně'], ['vypoved', 'Výpověď'], ['navrat', 'Návrat domů']]],
  ['papiry', 'Papíry'],
  ['slovnicek', 'Slovníček'],
  ['novinky', 'Novinky'],
];
const ZIVOTOPIS = '/zivotopis/vyplnit/?s=clen';

const KAM: Record<string, string> = { pojistovny: 'Porovnat ceny', hodiny: 'Zapsat hodiny', prijezd: 'Co si připravit', paska: 'Zkontrolovat pásku', navrat: 'Co vyřídit' };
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

const chf = (n: number) => `${n.toLocaleString('cs-CZ')}${N}CHF`;
const datum = (d: string) => { const [, m, x] = d.split('-'); return `${+x}.${N}${+m}.`; };
const den = (d: string) => ['ne', 'po', 'út', 'st', 'čt', 'pá', 'so'][new Date(`${d}T00:00:00Z`).getUTCDay()];
const posun = (d: string, n: number) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const pondeli = (d: string) => posun(d, -((new Date(`${d}T00:00:00Z`).getUTCDay() + 6) % 7));
const minut = (t: string) => +t.slice(0, 2) * 60 + +t.slice(3);
/** Délka směny v minutách. Když končí dřív, než začíná, končí až druhý den. */
const delka = (x: Zapis) => { const m = minut(x.k) - minut(x.z); return Math.max(0, (m <= 0 ? m + 1440 : m) - x.p); };
const hod = (m: number) => `${Math.floor(Math.round(m) / 60)}${N}h${Math.round(m) % 60 ? `${N}${Math.round(m) % 60}${N}min` : ''}`;

const tarify = new Map<string, { t: WithholdingTariff | null; y: boolean }>();
/** Tarif A0 bez církevní daně. Jura má jen tarif s ní. */
async function tarif(k: string) {
  if (!tarify.has(k)) {
    const r = await fetch(`${withholdingTax.dataPath}/${k.toLowerCase()}.json`);
    if (!r.ok) throw new Error('tarif');
    const j = (await r.json()) as { tariffs: Record<string, WithholdingTariff> };
    tarify.set(k, { t: j.tariffs.A0N ?? j.tariffs.A0Y ?? null, y: !j.tariffs.A0N });
  }
  return tarify.get(k)!;
}

/** Texty ze serveru: řádky, tabulky, seznamy k odškrtnutí. */
const bloky = (b: Blok[]) => b.map((x) => {
  const h = 'h' in x && x.h ? `<h2 class="pl-h2">${x.h}</h2>` : '';
  if (x.t === 'text') return `${h}<p class="pl-text">${x.p}</p>`;
  if (x.t === 'radky') return `${h}<ul class="pl-radky dva">${x.r.map((r) => `<li><h2${/^(Das|Die|Es gilt|zuzüglich|Überstunden|Lohn w|Für|Trinkgeld|Saldo)/.test(r[0]) ? ' lang="de"' : ''}>${r[0]}</h2><div><p>${r[1]}</p>${r[2] ? odkaz(r[2], r[3] ?? 'Otevřít') : ''}</div></li>`).join('')}</ul>`;
  if (x.t === 'tabulka') return `${h}<div class="pl-tab"><table><thead><tr>${x.r[0].map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${x.r.slice(1).map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
  return `${h}<ul class="pl-ukoly">${x.r.map((r, i) => { const id = `${x.id}-${i}`; return `<li><label><input type="checkbox" data-hotovo="${id}"${stav.hotovo.includes(id) ? ' checked' : ''}><span>${r}</span></label></li>`; }).join('')}</ul>`;
}).join('');
const stranka = (k: string) => { const s = data.stranky[k]; return `<header class="pl-hlava"><h1>${s.h}</h1><p>${s.p}</p></header>${bloky(s.b)}<p class="pl-mut">${s.z}</p>`; };

type Pohled = () => string | Promise<string>;
const POHLEDY: Record<string, Pohled> = {
  ...Object.fromEntries(['smlouva', 'pravidla', 'prijezd', 'pojisteni', 'dane', 'potize', 'vypoved', 'navrat'].map((k) => [k, () => stranka(k)])),
  prehled: async () => {
    const konec = data.do ? `<p class="pl-mut">Přístup máš do ${new Date(data.do).toLocaleDateString('cs-CZ', { timeZone: 'Europe/Prague' })}.</p>` : '';
    const novinka = data.novinky[0];
    const vse: [string, string, string][] = [[ZIVOTOPIS, 'Životopis a dopis', 'v pěti jazycích'], ['#papiry', 'Papíry pro úřady', 'dopisy německy s tvými daty'], ['#pojistovny', 'Pojišťovny', 'ceny ve tvé obci'], ['#paska', 'Výplatní páska', 'kolik ti má přijít'], ['#hodiny', 'Zápis hodin', stav.hodiny.length ? `naposledy ${datum(stav.hodiny[stav.hodiny.length - 1].d)}` : 'a přesčasů'], ['#smlouva', 'Smlouva', 'co v ní má být'], ['#slovnicek', 'Slovníček', 'německy, francouzsky, italsky']];
    const sluzby = `<h2 class="pl-h2">Co tu máš</h2><ul class="pl-velke">${vse.map(([k, t, p]) => `<li><a href="${k}"><b>${t}</b><span>${p}</span>${sipka}</a></li>`).join('')}</ul>
      <h2 class="pl-h2">Nejnovější</h2><ul class="pl-radky dva"><li><h2>${novinka.n}</h2><div><p>${novinka.t}</p>${odkaz('#novinky', 'Všechny novinky')}</div></li></ul>`;
    if (!maData()) return `<header class="pl-hlava"><h1>Kdy nastupuješ?</h1><p>Zadej datum a ukážeme ti, co máš kdy vyřídit. Když ho ještě nevíš, dej přibližné.</p></header>${formular()}${sluzby}${konec}`;
    let p: Papiry;
    try { p = await nactiPapiry(); } catch (e) { if (e instanceof Error && e.message === 'udaje') return `<header class="pl-hlava"><h1>Kdy nastupuješ?</h1></header>${formular()}${CHYBA_DAT}`; throw e; }
    const dalsi = p.terminy.find((t) => naDen(t.d) >= 0 && !stav.hotovo.includes(t.co));
    const kam = (k?: string) => (!k ? '' : KAM[k] ? odkaz(`#${k}`, KAM[k]) : p.papiry[k] ? odkaz(`#papiry/${k}`, 'Napsat dopis') : '');
    return `<header class="pl-hlava"><h1>${dalsi ? esc(dalsi.co) : 'Máš hotovo'}</h1><div>${dalsi ? `<p>${dalsi.priblizne ? '' : `${esc(dalsi.kdy)}, ${zbyva(naDen(dalsi.d))}. `}${esc(dalsi.text)}</p>${kam(dalsi.kam)}` : '<p>Všechny termíny máš za sebou.</p>'}</div></header>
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
  hledani: () => `<header class="pl-hlava"><h1>Kde hledat práci</h1><p>Portály a úřední seznamy, které jsme prošli.</p></header><ul class="pl-radky dva">${data.prace.radky.map((r) => `<li><h2>${r[0]}</h2><div><p>${r[1]}</p>${r[2] ? odkaz(r[2], 'Otevřít') : ''}</div></li>`).join('')}</ul><h2 class="pl-h2">Kde se čím mluví</h2><ul class="pl-radky dva">${data.prace.jazyky.map((r) => `<li><h2>${r[0]}</h2><p>${r[1]}</p></li>`).join('')}</ul><p class="pl-mut">${data.prace.zdroj}</p>`,
  mzda: () => {
    const [n, od2027, sezona] = data.minima[stav.vzdelani] ?? data.minima[0];
    const rozdil = (m: number) => (!stav.hruba ? '' : stav.hruba >= m ? `<p class="pl-vysl">Nabídka ${chf(stav.hruba)} je ${stav.hruba === m ? 'přesně na minimu' : `${chf(stav.hruba - m)} nad minimem`}.</p>` : `<p class="pl-vysl">Nabídka ${chf(stav.hruba)} je o ${chf(m - stav.hruba)} pod minimem. Zeptej se proč. Nižší smí být jen mzda na zaučení nebo za kratší úvazek.</p>`);
    const st = data.stranky.mzda;
    return `<header class="pl-hlava"><h1>${st.h}</h1><p>${st.p}</p></header><form class="pl-pole" novalidate><label>Vzdělání<select data-s="vzdelani">${moznosti(data.minima.map((x, i) => [i, x[0]]), stav.vzdelani)}</select></label><label>Hrubá mzda v nabídce<input data-s="hruba" inputmode="numeric" maxlength="6" value="${stav.hruba || ''}" placeholder="3735"></label></form>
      <dl class="pl-cisla"><div><dt>${n}</dt><dd>${chf(od2027)}</dd></div><div><dt>Sezónní smlouva do 30.${N}4.${N}2027</dt><dd>${chf(sezona)}</dd></div></dl>${rozdil(od2027)}${bloky(st.b)}<p class="pl-mut">${st.z}</p>`;
  },
  paska: async () => {
    const jmeno = cantons.find((c) => c.code === stav.kanton)?.name ?? '';
    const h = `<header class="pl-hlava"><h1>Výplatní páska</h1><p>Zadej hrubou mzdu a porovnej řádky se svou páskou.</p></header><form class="pl-pole" novalidate><label>Hrubá mzda za měsíc<input data-s="hruba" inputmode="numeric" maxlength="6" value="${stav.hruba || ''}" placeholder="3735"></label><label>Kanton, kde pracuješ<select data-s="kanton">${moznosti(cantons.map((c) => [c.code, c.name]), stav.kanton)}</select></label></form>`;
    const mzda = stav.hruba || 3735;
    const { t, y } = await tarif(stav.kanton);
    // Výpočet daně stejný jako v kalkulačce: sazba podle pásma, nejmíň minimální daň kantonu.
    const dan = t ? (withholdingRate(t, mzda) > 0 ? Math.max((mzda * withholdingRate(t, mzda)) / 100, t.min) : 0) : 0;
    const a = (mzda * ahvIvEo.value!) / 100, b = (mzda * alv.value!) / 100;
    const f = (n: number) => `${n.toLocaleString('cs-CZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const radky: [string, string, string][] = [
      ['Monatslohn', f(mzda), 'Hrubá mzda. Musí sedět se smlouvou.'],
      ['AHV/IV/EO', `− ${f(a)}`, `Důchod a invalidita. Vždy 5,3${N}%.`],
      ['ALV', `− ${f(b)}`, `Nezaměstnanost. Vždy 1,1${N}%.`],
      ['Quellensteuer', `− ${f(dan)}`, `Daň, ${jmeno}. Svobodný bez dětí, ${y ? 's církevní daní, jinou tenhle kanton nemá' : 'bez církevní daně'}.`],
      ['NBU', 'podle firmy', 'Úraz mimo práci. Strhává se od 8 hodin týdně.'],
      ['KTG', 'podle firmy', 'Nemocenské. V hotelech a restauracích platíš nejvýš půlku ceny.'],
      ['BVG', 'podle fondu', 'Penzijní fond. U smlouvy do 3 měsíců tu být nemá.'],
      ['L-GAV Beitrag', '99 CHF za rok', 'Jen hotely a restaurace. Když pracuješ méně než půl roku, 49,50 CHF.'],
      ['Unterkunft, Verpflegung', 'podle skutečnosti', 'Pokoj 345 CHF. Snídaně 3,50, oběd 10, večeře 8 CHF. Jen to, co využiješ.'],
    ];
    return `${h}${stav.hruba ? '' : `<p class="pl-vysl">Tohle je příklad pro 3${N}735${N}CHF.</p>`}<dl class="pl-cisla"><div><dt>Po dani, důchodu a nezaměstnanosti</dt><dd>${f(mzda - a - b - dan)}${N}CHF</dd></div></dl>
      <div class="pl-tab"><table><thead><tr><th>Na pásce</th><th>CHF</th><th>Co to je</th></tr></thead><tbody>${radky.map((x) => `<tr><th scope="row">${x[0]}</th><td>${x[1].replace(/ /g, N)}</td><td>${x[2]}</td></tr>`).join('')}</tbody></table></div>
      <h2 class="pl-h2">Co na pásce být nemá</h2><ul class="pl-radky dva"><li><h2>BU, Berufsunfall</h2><p>Úraz v práci platí celý zaměstnavatel.</p></li><li><h2>Paušál za nádobí</h2><p>Ani manko v pokladně za celý tým. V hotelech a restauracích je to zakázané.</p></li><li><h2>Poplatek agentuře</h2><p>Česká agentura ti nesmí strhávat nic.</p></li></ul>
      <p>${odkaz('#potize', 'Něco nesedí, co dál')}</p><p class="pl-mut">Zdroje: AHV/IV, tarify daně ESTV 2027 (A0) a L-GAV. U měsíce, který neodpracuješ celý, a s 13. platem vyjde daň jinak.</p>`;
  },
  hodiny: () => {
    const dnes = new Date().toLocaleDateString('sv', { timeZone: 'Europe/Prague' });
    const tydny = new Map<string, Zapis[]>();
    for (const x of [...stav.hodiny].sort((a, b) => (b.d + b.z).localeCompare(a.d + a.z))) { const p = pondeli(x.d); tydny.set(p, [...(tydny.get(p) ?? []), x]); }
    return `<header class="pl-hlava"><h1>Zápis hodin</h1><p>Piš si každou směnu. Když zaměstnavatel hodiny neeviduje, uznají se v hotelech a restauracích i tvoje zápisky.</p></header>
      <form class="pl-pole" novalidate data-smena><label>Den<input type="date" name="d" value="${dnes}" required></label><label>Začátek<input type="time" name="z" required></label><label>Konec<input type="time" name="k" required></label><label>Přestávka, minut<input name="p" inputmode="numeric" maxlength="3" value="30"></label><div class="pl-ul"><button class="btn">Zapsat směnu</button></div></form><p class="pl-chyba" role="alert"></p>
      <form class="pl-pole uzke" novalidate><label>Hodin týdně podle smlouvy<input data-s="uvazek" inputmode="decimal" maxlength="4" value="${String(stav.uvazek).replace('.', ',')}"></label></form>
      ${tydny.size ? [...tydny].map(([po, l]) => { const sum = l.reduce((a, x) => a + delka(x), 0), nad = sum - stav.uvazek * 60; return `<section class="pl-tyden"><h2>${datum(po)} až ${datum(posun(po, 6))}</h2><p><b>${hod(sum)}</b> ${nad > 0 ? `z toho ${hod(nad)} nad smlouvu` : ''}</p><ul>${l.map((x) => `<li><span>${den(x.d)} ${datum(x.d)}</span><span>${x.z} až ${x.k}${x.p ? `, pauza ${x.p}${N}min` : ''}</span><b>${hod(delka(x))}</b><button type="button" data-smaz="${stav.hodiny.indexOf(x)}" aria-label="Smazat směnu ${datum(x.d)}">Smazat</button></li>`).join('')}</ul></section>`; }).join('') + '<div class="pl-akce"><button class="btn" type="button" data-tisk>Vytisknout nebo uložit PDF</button><button class="pl-tlac" type="button" data-csv>Stáhnout tabulku</button></div>' : '<p class="pl-mut">Zatím tu nic není.</p>'}
      <p class="pl-mut">Zápisky jsou jen v tomhle prohlížeči. Každý měsíc si je stáhni, ať o ně nepřijdeš. Hodiny nad smlouvu jsou jen součet za týden, nepočítají se do nich svátky, nemoc ani dovolená.</p>`;
  },
  slovnicek: () => {
    const s = { de: 1, fr: 2, it: 3 }[stav.jazyk];
    const cast = (l: typeof data.slovnicek.vety) => l.map(([t, r]) => `<details class="pl-slova"><summary>${t}</summary><ul>${r.map((x) => `<li><span>${esc(x[0])}</span><b lang="${stav.jazyk}">${esc(x[s])}</b></li>`).join('')}</ul></details>`).join('');
    return `<header class="pl-hlava"><h1>Slovníček</h1><p>Výrazy tak, jak se říkají ve Švýcarsku.</p></header><form class="pl-pole" novalidate><label>Jazyk<select data-s="jazyk">${moznosti([['de', 'německy'], ['fr', 'francouzsky'], ['it', 'italsky']], stav.jazyk)}</select></label><label>Hledat<input type="search" data-hledej autocomplete="off" placeholder="třeba výplata"></label></form><h2 class="pl-h2">Celé věty</h2>${cast(data.slovnicek.vety)}<h2 class="pl-h2">Slova</h2>${cast(data.slovnicek.slova)}<p class="pl-mut" data-nic hidden>Tohle ve slovníčku nemáme.</p>`;
  },
  novinky: () => `<header class="pl-hlava"><h1>Novinky</h1><p>Jen to, co se týká lidí, co jedou pracovat.</p></header><ul class="pl-radky dva">${data.novinky.map((n) => `<li><h2>${n.n}</h2><div><p>${n.t}</p>${odkaz(n.url, n.z)}</div></li>`).join('')}</ul>`,
};

let poradi = 0;
async function kresli(nahoru = false) {
  const [k0, papir] = location.hash.slice(1).split('/');
  const skupina = MENU.find((x) => x[0] === k0 && x[2]) ?? MENU.find((x) => x[2]?.some((y) => y[0] === k0));
  const k = skupina?.[0] === k0 ? skupina[2]![0][0] : k0 in POHLEDY ? k0 : 'prehled';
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
  ukaz(`<nav class="pl-menu" aria-label="Wayvya Plus">${MENU.map(([a, t]) => `<a href="#${a}"${a === k || a === skupina?.[0] ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<button type="button" data-odhlasit>Odhlásit</button></nav>${skupina ? `<nav class="pl-pod" aria-label="${skupina[1]}">${skupina[0] === 'prace' ? `<a href="${ZIVOTOPIS}">Životopis</a>` : ''}${skupina[2]!.map(([a, t]) => `<a href="#${a}"${a === k ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>` : ''}<div class="pl-obsah">${html}</div>`);
  document.title = `${[...MENU, ...MENU.flatMap((x) => x[2] ?? [])].find((x) => x[0] === k)![1]} – Wayvya Plus`;
  const lista = $('.pl-menu')!, ted = $('.pl-menu [aria-current]')!;
  lista.scrollLeft = nahoru || !byloMenu ? ted.offsetLeft - lista.offsetLeft - 20 : menu;
  const pod = $('.pl-pod'), podTed = pod?.querySelector<HTMLElement>('[aria-current]');
  if (pod && podTed) pod.scrollLeft = podTed.offsetLeft - pod.offsetLeft - 20;
  if (zmena && $('.pl-zmena')) $<HTMLDetailsElement>('.pl-zmena')!.open = true;
  if (pole) $(`[data-s="${pole}"]`)?.focus({ preventScroll: true });
  if (nahoru) {
    const dopis = papir && matchMedia('(max-width: 859px)').matches ? $('#dopis') : null;
    if (dopis) dopis.scrollIntoView({ block: 'start', behavior: 'instant' });
    else if (!papir) scrollTo({ top: 0, behavior: 'instant' });
  }
}

const odhlasen = (e: Odhlasen) => {
  const chce = location.hash.length > 1 || e.duvod === 'konec';
  ukazNabidku(!chce);
  if (chce) prihlaseni(e.duvod === 'konec' ? 'Roční přístup ti skončil.' : '');
};

koren.addEventListener('change', (e) => {
  const t = e.target as HTMLInputElement;
  const { s, hotovo } = t.dataset;
  if (s) {
    const cislo = Number(t.value.replace(',', '.').replace(/[^\d.]/g, ''));
    const max: Record<string, number> = { hruba: 99999, uvazek: 60 };
    Object.assign(stav, { [s]: typeof stav[s as keyof typeof stav] === 'number' ? Math.min(cislo || 0, max[s] ?? 99) : t.value });
    uloz(); void kresli();
  }
  // Seznam se jen přeškrtne. Termíny se překreslí, protože se mění další krok.
  if (hotovo) { stav.hotovo = stav.hotovo.filter((x) => x !== hotovo).concat(t.checked ? hotovo : []); uloz(); if (t.closest('.pl-terminy')) void kresli(); }
});
koren.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target as HTMLFormElement;
  if (!('smena' in f.dataset)) return;
  const v = new FormData(f), t = (k: string) => String(v.get(k) ?? '');
  const x: Zapis = { d: t('d'), z: t('z').slice(0, 5), k: t('k').slice(0, 5), p: Math.min(600, parseInt(t('p'), 10) || 0) };
  const chyba = !x.d || !x.z || !x.k ? 'Vyplň den, začátek a konec.' : delka(x) <= 0 ? 'Přestávka je delší než směna.' : '';
  if (chyba) { $('.pl-chyba')!.textContent = chyba; return; }
  stav.hodiny.push(x);
  stav.hodiny.sort((a, b) => (a.d + a.z).localeCompare(b.d + b.z));
  uloz(); void kresli();
});
koren.addEventListener('input', (e) => {
  const t = e.target as HTMLInputElement;
  if (!('hledej' in t.dataset)) return;
  const bez = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u00a0/g, ' ');
  const q = bez(t.value.trim());
  let celkem = 0;
  for (const d of koren.querySelectorAll<HTMLDetailsElement>('.pl-slova')) {
    let n = 0;
    for (const li of d.querySelectorAll('li')) { li.hidden = !!q && !bez(li.textContent ?? '').includes(q); if (!li.hidden) n++; }
    d.hidden = !n; d.open = !!q; celkem += n;
  }
  $('[data-nic]')!.hidden = !!celkem;
});
koren.addEventListener('click', async (e) => {
  const b = (e.target as HTMLElement).closest('button');
  if (!b) return;
  if ('odhlasit' in b.dataset) { try { await api('odhlasit', {}); } catch { /* i tak ukážeme přihlášení */ } history.replaceState(null, '', location.pathname); location.reload(); }
  if ('tisk' in b.dataset) print();
  if ('smaz' in b.dataset) { stav.hodiny.splice(Number(b.dataset.smaz), 1); uloz(); void kresli(); }
  if ('csv' in b.dataset) {
    const radky = [['Datum', 'Začátek', 'Konec', 'Přestávka (min)', 'Hodiny'], ...stav.hodiny.map((x) => [x.d, x.z, x.k, x.p, (delka(x) / 60).toFixed(2).replace('.', ',')])];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([`\ufeff${radky.map((r) => r.join(';')).join('\r\n')}`], { type: 'text/csv' }));
    a.download = 'hodiny.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  if ('kopie' in b.dataset) {
    try { await navigator.clipboard.writeText($('.pl-list[lang=de]')!.innerText); b.textContent = 'Zkopírováno'; } catch { b.textContent = 'Nejde to, označ text ručně'; }
  }
});
async function start() {
  try { data = await api<Obsah>('obsah'); ukazNabidku(false); await kresli(); } catch (e) {
    if (e instanceof Odhlasen) return odhlasen(e);
    ukazNabidku(false);
    ukaz(`<section class="pl-vstup"><h1>Wayvya Plus</h1>${CHYBA}</section>`);
  }
}
/** #vstup= je z přihlašovacího e-mailu, #zkouska= je zkušební odkaz. */
const odkazem = () => { const m = location.hash.match(/^#(vstup|zkouska)=(.+)$/); if (m) vstup(m[2], m[1]); return !!m; };
addEventListener('hashchange', () => {
  if (odkazem()) return;
  if (data) void kresli(true);
  else { ukazNabidku(location.hash.length < 2); if (location.hash.length > 1) prihlaseni(); }
});
if (!odkazem()) void start();
