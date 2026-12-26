// Přihláška na počkání: formulář, náhled, objednávka a stažení. Vše se skládá v prohlížeči a ukládá jen do něj.
import { JAZYK, JAZYK_NAZEV, MISTA, PRACE, SKOLY, ZEME, jazykMista, prace } from './slovnik';
import { SIRKA, vejdiSe } from './velikost';
import { VZHLEDY, dopis, email, esc, jmenoSouboru, zivotopis, type Udaje, type Zkusenost } from './dokumenty';

const root = document.getElementById('prihlaska')!;
const CENA = Number(root.dataset.cena);
const DNI = Number(root.dataset.dni);
const OTEVRENO = root.dataset.otevreno === '1';
const PRODEJCE = root.dataset.prodejce ?? '';
const N = '\u00a0';

const ULOZENO = 'wayvya-prihlaska';
const KLIC = 'wayvya-prihlaska-klic';
const POSLEDNI = 5;

interface Stav { q: number; jz: number; jzRucne: boolean; vz: number; co: 'do' | 'cv' | 'em'; c: Udaje }
interface Klic { s: string; do: number }

const novaPrace = (): Zkusenost => ({ t: '', m: 'hotel', c: '', z: 'cz', a: '', b: '', u: [] });
const novy = (): Stav => ({
  q: 0, jz: 1, jzRucne: false, vz: 0, co: 'do',
  c: { poz: 'obsluha', rod: 'z', jm: '', tel: '', em: '', nar: '', od: '', byt: 'hledam', stat: 'cz', rid: 'ne', foto: '', bezFotky: false, p: [novaPrace()], de: '', en: '', fr: '', it: '', sk: 'vyuc', skr: '', hotel: '', obec: '' },
});

const cti = <X,>(k: string): X | null => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') as X; } catch { return null; } };
const pis = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* soukromé okno: jede se bez ukládání */ } };

let S = novy();
{
  const u = cti<Partial<Stav>>(ULOZENO);
  if (u?.c && Array.isArray(u.c.p)) S = { ...S, ...u, c: { ...S.c, ...u.c } };
}
let klic = cti<Klic>(KLIC);
let hlaska = '';
let chyby: Record<string, string> = {};
const maPristup = () => !!klic && klic.do * 1000 > Date.now();
const uloz = () => pis(ULOZENO, S);

const $ = <E extends HTMLElement = HTMLElement>(s: string) => root.querySelector<E>(s);
const kc = (n: number) => `${n}${N}Kč`;
const den = (sek: number) => { const d = new Date(sek * 1000); return `${d.getDate()}.${N}${d.getMonth() + 1}.${N}${d.getFullYear()}`; };

/* ---------- kontrola údajů ---------- */

/** „5/2024“, „5. 2024“ i „05.2024“ → „05.2024“. Samotný rok zůstane rokem. Jinak null. */
function mesic(s: string): string | null {
  const t = s.replace(/\s/g, '');
  if (/^(19|20)\d\d$/.test(t)) return t;
  const m = /^(\d{1,2})[./-]+((?:19|20)\d\d)$/.exec(t);
  return m && +m[1] >= 1 && +m[1] <= 12 ? `${m[1].padStart(2, '0')}.${m[2]}` : null;
}
const poradi = (s: string) => { const [a, b] = s.split('.'); return b ? +b * 12 + +a : +a * 12; };

function zkontroluj(q: number): Record<string, string> {
  const e: Record<string, string> = {};
  const c = S.c;
  const povinne = (k: 'jm' | 'tel' | 'em' | 'nar' | 'od' | 'hotel' | 'obec', t: string) => { if (!c[k].trim()) e[k] = t; };
  if (q === 1) { povinne('hotel', 'Napiš, komu píšeš.'); povinne('obec', 'Napiš místo.'); }
  if (q === 2) {
    povinne('jm', 'Napiš jméno a příjmení.');
    povinne('tel', 'Bez telefonu ti nezavolají.');
    povinne('em', 'Bez e-mailu ti neodpoví.');
    if (c.em && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.em.trim())) e.em = 'Tenhle e-mail nevypadá správně.';
    if (c.tel && c.tel.replace(/\D/g, '').length < 9) e.tel = 'Číslo je moc krátké.';
    else if (c.tel && !/^\s*(\+|00)/.test(c.tel)) e.tel = 'Přidej předvolbu, třeba +420.';
    povinne('nar', 'Vyber datum narození.');
    if (c.nar && (c.nar > new Date().toISOString().slice(0, 10) || c.nar < '1930')) e.nar = 'Zkontroluj datum narození.';
    povinne('od', 'Napiš, od kdy můžeš.');
  }
  if (q === 3) {
    c.p.forEach((x, i) => {
      if (!x.t) return;
      if (!x.c.trim()) e[`p${i}c`] = 'Napiš město.';
      const a = mesic(x.a);
      const b = x.b.trim() ? mesic(x.b) : '';
      if (!a) e[`p${i}a`] = 'Napiš měsíc a rok, třeba 05.2024.';
      if (b === null) e[`p${i}b`] = 'Napiš měsíc a rok, nebo nech prázdné.';
      if (a && b && poradi(b) < poradi(a)) e[`p${i}b`] = 'Konec je dřív než začátek.';
    });
  }
  if (q === 5 && c.skr.trim() && !/^(19|20)\d\d$/.test(c.skr.trim())) e.skr = 'Napiš jen rok, třeba 2019.';
  return e;
}
const prvniChyba = () => { for (let q = 0; q <= POSLEDNI; q++) if (Object.keys(zkontroluj(q)).length) return q; return -1; };

/** Údaje pro náhled: co ještě není vyplněné, ukáže vzor, ať je vidět, jak stránka bude vypadat. */
function proNahled(): Udaje {
  const c = S.c;
  return { ...c, jm: c.jm.trim() || 'Jméno Příjmení', tel: c.tel || '+420 …', em: c.em || 'e-mail', od: c.od || `${new Date().getFullYear() + 1}-06-01`, hotel: c.hotel.trim() || 'Hotel', p: c.p.map((x) => ({ ...x, a: mesic(x.a) ?? x.a, b: (x.b && mesic(x.b)) ?? x.b })) };
}

/* ---------- stavebnice formuláře ---------- */

type Volby = Record<string, string>;
const cesky = (o: Record<string, readonly string[]>): Volby => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v[0]]));
const opt = (o: Volby, v: string) => Object.entries(o).map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${esc(t)}</option>`).join('');
const chyba = (k: string) => (chyby[k] ? `<em class="chy" id="ch-${k}">${chyby[k]}</em>` : '');
const aria = (k: string) => (chyby[k] ? ` aria-invalid="true" aria-describedby="ch-${k}"` : '');
const pole = (t: string, k: keyof Udaje, x = '') => `<label class="fl"><span>${t}</span><input data-c="${k}" value="${esc(S.c[k])}" ${x}${aria(k)}>${chyba(k)}</label>`;
const vyber = (t: string, k: keyof Udaje, o: Volby) => `<label class="fl"><span>${t}</span><select data-c="${k}">${opt(o, String(S.c[k]))}</select></label>`;
const prac = (i: number, t: string, k: 'c' | 'a' | 'b', x = '') => `<label class="fl"><span>${t}</span><input data-p="${k}" data-i="${i}" value="${esc(S.c.p[i][k])}" ${x}${aria(`p${i}${k}`)}>${chyba(`p${i}${k}`)}</label>`;
const pracV = (i: number, t: string, k: 't' | 'm' | 'z', o: Volby) => `<label class="fl"><span>${t}</span><select data-p="${k}" data-i="${i}">${opt(o, S.c.p[i][k])}</select></label>`;
const prepinac = (k: 'jz' | 'vz' | 'co', o: Volby, v: string | number, popis: string) => `<div class="seg" role="group" aria-label="${popis}">${Object.entries(o).map(([a, t]) => `<button type="button" data-set="${k}" data-v="${a}" aria-pressed="${a === String(v)}">${t}</button>`).join('')}</div>`;

const oba = (id: string) => { const p = prace(id); return p.m[0] === p.z[0] ? p.m[0] : `${p.m[0]} / ${p.z[0].charAt(0).toLowerCase()}${p.z[0].slice(1)}`; };
const CILE = Object.keys(PRACE).filter((k) => prace(k).cil);
const JAZYKY4: Volby = { 1: 'Německy', 2: 'Francouzsky', 3: 'Italsky', 4: 'Anglicky' };
const JAZYKY5: Volby = { ...JAZYKY4, 0: 'Česky' };
const UROVEN: Volby = { '': 'neumím', A1: 'A1, základy', A2: 'A2, domluvím se', B1: 'B1, mluvím celkem dobře', B2: 'B2, mluvím dobře', C1: 'C1, mluvím výborně', C2: 'C2, skoro jako rodilý' };

const OTAZKY: (() => [string, string, string])[] = [
  () => ['Vyplň česky, pošli německy', 'Odpovíš na pár českých otázek a máš životopis a dopis v jazyce hotelu. Platíš, až když si je chceš stáhnout.',
    `<h2 class="mensi">Jakou práci hledáš?</h2><div class="vol">${CILE.map((k) => `<button type="button" data-poz="${k}" aria-pressed="${S.c.poz === k}">${oba(k)}</button>`).join('')}</div>`],
  () => ['Kam píšeš?', 'Podle místa vybereme jazyk. Změnit ho můžeš kdykoli.',
    `${pole('Hotel nebo restaurace', 'hotel', 'autocomplete="off" maxlength="60"')}${pole('Místo', 'obec', 'autocomplete="off" maxlength="40"')}<div class="fl"><span>Jazyk</span>${prepinac('jz', JAZYKY4, S.jz, 'Jazyk přihlášky')}</div>`],
  () => ['Kdo jsi?', 'Tohle bude nahoře na životopisu.',
    `${pole('Jméno a příjmení', 'jm', 'autocomplete="name" maxlength="50"')}<div class="g2">${pole('Telefon', 'tel', 'type="tel" autocomplete="tel" maxlength="24" placeholder="+420"')}${pole('E-mail', 'em', 'type="email" autocomplete="email" maxlength="70"')}${pole('Datum narození', 'nar', 'type="date" autocomplete="bday"')}${pole('Od kdy můžeš', 'od', 'type="date"')}${vyber('Píšeš jako', 'rod', { z: 'žena', m: 'muž' })}${vyber('Občanství', 'stat', { cz: 'české', sk: 'slovenské' })}${vyber('Ubytování', 'byt', { hledam: 'hledám pokoj', mam: 'mám vlastní' })}${vyber('Řidičák', 'rid', { ne: 'nemám', b: 'skupina B' })}</div>
    <div class="fl"><span>Fotka</span><label class="btn al fot">${S.c.foto ? 'Změnit fotku' : 'Vybrat fotku'}<input type="file" id="foto" accept="image/*"></label></div><label class="ck"><input type="checkbox" data-bez${S.c.bezFotky ? ' checked' : ''}><span>Fotku nechci, místo na ni zmizí</span></label>`],
  () => ['Kde jsi pracoval?', 'Začni poslední prací. Když žádnou nemáš, nech „zatím žádná“.',
    S.c.p.map((x, i) => `<div class="prc">${i ? `<div class="prh"><b>Předtím</b><button type="button" class="lnk" data-uber="${i}">Odebrat</button></div>` : ''}${pracV(i, 'Práce', 't', { '': i ? 'vyber práci' : 'zatím žádná', ...Object.fromEntries(Object.keys(PRACE).map((k) => [k, oba(k)])) })}${x.t ? `<div class="g2">${pracV(i, 'Kde', 'm', cesky(MISTA))}${pracV(i, 'Země', 'z', cesky(ZEME))}</div>${prac(i, 'Město, jak se píše tam', 'c', 'maxlength="40" placeholder="Brno, Wien…"')}<div class="g2">${prac(i, 'Od', 'a', 'inputmode="decimal" maxlength="9" placeholder="05.2024"')}${prac(i, 'Do', 'b', 'inputmode="decimal" maxlength="9" placeholder="dosud"')}</div><fieldset><legend>Zaškrtni jen to, co jsi opravdu dělal</legend>${prace(x.t).u.map((u, n) => `<label class="ck"><input type="checkbox" data-u="${n}" data-i="${i}"${x.u.includes(n) ? ' checked' : ''}><span>${u[0]}</span></label>`).join('')}</fieldset>` : ''}</div>`).join('') + (S.c.p.length < 3 && S.c.p.every((x) => x.t) ? '<button type="button" class="lnk" data-prid>Přidat předchozí práci</button>' : '')],
  () => ['Jak se domluvíš?', 'Piš to podle pravdy. Hotel to pozná hned při prvním telefonátu.',
    `<div class="g2">${vyber('Němčina', 'de', UROVEN)}${vyber('Angličtina', 'en', UROVEN)}${vyber('Francouzština', 'fr', UROVEN)}${vyber('Italština', 'it', UROVEN)}</div>`],
  () => ['Jakou máš školu?', 'Výuční list napiš, i když je z jiného oboru.',
    `${vyber('Nejvyšší vzdělání', 'sk', cesky(SKOLY))}${pole('Rok ukončení', 'skr', 'inputmode="numeric" maxlength="4"')}`],
];

/* ---------- obrazovky ---------- */

const list = (co: 'cv' | 'do', nahled = false, c = proNahled()) => `<div class="cv-obal${nahled ? ' nah' : ''}"><div class="cv-papir" lang="${JAZYK[S.jz]}">${co === 'cv' ? zivotopis(c, S.jz, S.vz) : dopis(c, S.jz)}</div>${nahled ? '<i>Náhled</i>' : ''}</div>`;
const mejl = () => { const m = email(proNahled(), S.jz); return `<div class="mejl" lang="${JAZYK[S.jz]}"><p class="pre">${esc(m.predmet)}</p>${m.telo.split('\n\n').map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('')}<button type="button" class="btn" data-kopie lang="cs">Zkopírovat text</button></div>`; };
const ukaz = () => (S.co === 'cv' ? list('cv') : S.co === 'em' ? mejl() : list('do'));

const OBRAZOVKY: Record<string, () => string> = {
  vyplnit: () => {
    const [nadpis, uvod, telo] = OTAZKY[S.q]();
    return `<div class="pr"><form novalidate><h1${S.q ? ' class="mensi1"' : ''}>${nadpis}</h1><p class="ld">${uvod}</p>${telo}<div class="krok">${S.q ? '<button type="button" class="zpet" data-krok="-1" aria-label="Zpět">←</button>' : ''}<button type="submit" class="btn">${S.q === POSLEDNI ? 'Ukázat hotovou přihlášku' : 'Pokračovat'}</button></div><p class="mut sm">Co vyplníš, zůstane jen v tomhle prohlížeči.${localStorageMa() ? ' <button type="button" class="lnk v" data-smaz>Smazat všechno</button>' : ''}</p></form><div class="pap"><div id="papir">${S.q === 1 ? list('do') : list('cv')}</div></div></div>`;
  },
  nahled: () => `<div class="lista"><button type="button" class="zpet" data-go="vyplnit" aria-label="Zpět k otázkám">←</button><div>${prepinac('jz', JAZYKY5, S.jz, 'Jazyk')}${prepinac('vz', Object.fromEntries(VZHLEDY.map((v, i) => [i, v])), S.vz, 'Vzhled životopisu')}</div></div><div class="hot"><div><h2>Životopis</h2>${list('cv', true)}</div><div><h2>Dopis</h2>${list('do', true)}</div><aside class="kup"><h2>Přečti si to celé, než zaplatíš</h2><p>Dostaneš životopis i dopis v PDF, v pěti jazycích.</p><p>${DNI}${N}dní si je můžeš upravovat a psát dalším hotelům.</p><b class="c">${kc(CENA)}</b><p class="tesne">Jednou. Žádné předplatné.</p><button type="button" class="btn lt" data-go="objednavka">Koupit a stáhnout</button></aside></div>`,
  objednavka: () => `<div class="uz"><form novalidate><h1 class="mensi1"><button type="button" class="zpet" data-go="nahled" aria-label="Zpět na náhled">←</button>Objednávka</h1>${OTEVRENO ? `<label class="ck"><input type="checkbox" id="s1"><span>Souhlasím s <a href="/obchodni-podminky/" target="_blank">obchodními podmínkami</a>.</span></label><label class="ck"><input type="checkbox" id="s2"><span>Chci to hned. Vím, že tím ztrácím právo odstoupit od smlouvy do 14${N}dnů.</span></label><p class="plat"><button type="submit" class="btn">Objednat a zaplatit ${kc(CENA)}</button></p><p class="chy" role="alert">${chyby.platba ?? ''}</p><p class="mut sm">Zaplatíš na stránce Stripe. Údaje o kartě nevidíme a k životopisu se Stripe nedostane.</p>` : '<p class="ld">Prodej ještě není otevřený. Přihlášku si zatím můžeš vyplnit a prohlédnout.</p>'}</form><aside class="kup"><h2>Přihláška na počkání</h2><b class="c">${kc(CENA)}</b><p>Životopis a dopis v pěti jazycích, stažení v PDF a ${DNI}${N}dní na úpravy.</p><p>Platíš jednou, nic se samo neprodlouží.</p>${PRODEJCE ? `<p>Prodává ${esc(PRODEJCE)}.</p>` : ''}</aside></div>`,
  hotovo: () => `<div class="sta"><div><h1 class="mensi1">Hotovo, můžeš to poslat</h1><p class="mut">Upravovat a stahovat můžeš do ${den(klic!.do)}.</p>
    <div class="sou"><p><b>Životopis</b><br><span class="mut sm">${JAZYK_NAZEV[S.jz]}, vzhled ${VZHLEDY[S.vz].toLowerCase()}</span></p><button type="button" class="btn" data-pdf="cv">Stáhnout PDF</button></div>
    <div class="sou"><p><b>Dopis pro ${esc(S.c.hotel)}</b><br><span class="mut sm">${JAZYK_NAZEV[S.jz]}</span></p><button type="button" class="btn" data-pdf="do">Stáhnout PDF</button></div>
    <div class="sou"><p><b>Text do e-mailu</b><br><span class="mut sm">K přílohám stačí pár vět</span></p><button type="button" class="btn al" data-set="co" data-v="em">Ukázat</button></div>
    <p class="chy" role="alert">${chyby.pdf ?? ''}</p>
    <div class="dal"><h2>Píšeš i jinam?</h2><p>Přepiš podnik a dopis se změní. Do konce přístupu bez dalšího placení.</p><div class="g2">${pole('Podnik', 'hotel', 'maxlength="60"')}${pole('Místo', 'obec', 'maxlength="40"')}</div><p class="popis">Jazyk</p>${prepinac('jz', JAZYKY5, S.jz, 'Jazyk')}<p class="popis">Vzhled životopisu</p>${prepinac('vz', Object.fromEntries(VZHLEDY.map((v, i) => [i, v])), S.vz, 'Vzhled životopisu')}<p class="popis"><button type="button" class="lnk" data-go="vyplnit">Upravit svoje údaje</button></p></div></div><div class="pap"><div class="pred">${prepinac('co', { do: 'Dopis', cv: 'Životopis', em: 'E-mail' }, S.co, 'Co ukázat')}</div><div id="papir">${ukaz()}</div></div></div>`,
};
const localStorageMa = () => !!cti(ULOZENO);

/* ---------- vykreslení ---------- */

// Jednopísmenná slova nesmí zůstat na konci řádku. Dokumenty v cizím jazyce se nemění.
function pevneMezery(el: HTMLElement) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode() as Text | null; n; n = w.nextNode() as Text | null) {
    if (!n.parentElement!.closest('.cv-papir, .mejl, option')) n.data = n.data.replace(/(^|[\s(])([aikosuvzAIKOSUVZ]) (?=\S)/g, `$1$2${N}`).replace(/([eE])-mail/g, '$1\u2060-\u2060mail');
  }
}

function srovnej() {
  root.querySelectorAll<HTMLElement>('.cv-papir').forEach((l) => {
    const k = vejdiSe(l);
    (l.firstElementChild as HTMLElement).style.transform = `scale(${l.clientWidth / (SIRKA * k)})`;
  });
}
const sleduj = new ResizeObserver(srovnej);
sleduj.observe(root);

let posledni = '';
function kresli(nahoru = false) {
  let k = location.hash.slice(1);
  // Kdo má zaplaceno, dostane se po znovunačtení rovnou k dokumentům.
  if (!k && !posledni && maPristup() && prvniChyba() < 0) k = 'hotovo';
  if (!OBRAZOVKY[k]) k = 'vyplnit';
  if (k !== 'vyplnit') {
    const q = prvniChyba();
    if (q >= 0) { S.q = q; chyby = posledni ? zkontroluj(q) : {}; k = 'vyplnit'; }
    else if (maPristup()) k = 'hotovo';
    else if (k === 'hotovo') k = 'nahled';
  }
  if (location.hash.slice(1) !== k && (k !== 'vyplnit' || location.hash)) history.replaceState(null, '', `#${k}`);
  root.innerHTML = `${hlaska ? `<p class="hla" role="status">${hlaska}</p>` : ''}${OBRAZOVKY[k]()}`;
  pevneMezery(root);
  srovnej();
  if (nahoru || (posledni && posledni !== k)) window.scrollTo({ top: 0, behavior: 'instant' });
  posledni = k;
  uloz();
}
function jdi(k: string) { hlaska = ''; chyby = {}; if (location.hash === `#${k}`) kresli(true); else location.hash = k; }
function papir() {
  const p = $('#papir');
  if (!p) return;
  p.innerHTML = posledni === 'hotovo' ? ukaz() : S.q === 1 ? list('do') : list('cv');
  srovnej();
}

/* ---------- akce ---------- */

async function nactiFotku(f?: File) {
  if (!f) return;
  try {
    const b = await createImageBitmap(f);
    const p = document.createElement('canvas');
    p.width = 500; p.height = 636;
    const z = Math.max(p.width / b.width, p.height / b.height);
    const g = p.getContext('2d')!;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, p.width, p.height);
    // Obličej bývá v horní části, proto se z výšky ořezává víc zespodu.
    g.drawImage(b, (p.width - b.width * z) / 2, (p.height - b.height * z) / 3, b.width * z, b.height * z);
    S.c.foto = p.toDataURL('image/jpeg', 0.86);
    S.c.bezFotky = false;
    hlaska = '';
  } catch { hlaska = 'Tuhle fotku neumíme otevřít. Zkus JPG nebo PNG.'; }
  kresli();
}

async function zaplat(form: HTMLFormElement) {
  const a = form.querySelector<HTMLInputElement>('#s1')!.checked;
  const b = form.querySelector<HTMLInputElement>('#s2')!.checked;
  const hlas = form.querySelector('.chy')!;
  if (!a || !b) { hlas.textContent = 'Bez obou souhlasů ti to nemůžeme prodat.'; return; }
  const btn = form.querySelector<HTMLButtonElement>('[type=submit]')!;
  btn.disabled = true;
  hlas.textContent = '';
  try {
    const r = await fetch('/api/prihlaska/platba', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ podminky: a, hned: b }) });
    const d = (await r.json()) as { url?: string };
    if (!r.ok || !d.url) throw new Error(String(r.status));
    location.href = d.url;
  } catch {
    hlas.textContent = 'Platbu se nepodařilo otevřít. Nic jsi nezaplatil, zkus to za chvíli.';
    btn.disabled = false;
  }
}

async function stahni(co: 'cv' | 'do', btn: HTMLButtonElement) {
  const puvodni = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Připravujeme…';
  const c = proNahled();
  try {
    const { vyrobPdf } = await import('./pdf');
    const soubor = jmenoSouboru(c, co, S.jz);
    const data = await vyrobPdf(co === 'cv' ? zivotopis(c, S.jz, S.vz) : dopis(c, S.jz), { nazev: soubor.replace(/\.pdf$/, '').replace(/-/g, ' '), autor: c.jm, jazyk: JAZYK[S.jz] });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data as BlobPart], { type: 'application/pdf' }));
    a.download = soubor;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    $('.sta .chy')!.textContent = '';
  } catch (err) {
    console.error(err);
    $('.sta .chy')!.textContent = `PDF se nepodařilo připravit. Zkus to znovu, nebo napiš na info@wayvya.cz.`;
  }
  btn.disabled = false;
  btn.textContent = puvodni;
}

root.addEventListener('input', (e) => {
  const t = e.target as HTMLInputElement;
  const d = t.dataset;
  if (d.c) {
    (S.c as unknown as Record<string, unknown>)[d.c] = t.value;
    if (d.c === 'obec' && !S.jzRucne && posledni === 'vyplnit') {
      const j = jazykMista(t.value);
      if (j !== S.jz) { S.jz = j; root.querySelectorAll<HTMLElement>('[data-set=jz]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(j)))); }
    }
  } else if (d.p) {
    const x = S.c.p[Number(d.i)] as unknown as Record<string, unknown>;
    x[d.p] = t.value;
    if (d.p === 't') { x.u = []; if (t.value) x.m = prace(t.value).kde; kresli(); return; }
  } else if (d.u) {
    const x = S.c.p[Number(d.i)];
    x.u = t.checked ? [...x.u, Number(d.u)].sort((a, b) => a - b) : x.u.filter((n) => n !== Number(d.u));
  } else if ('bez' in d) S.c.bezFotky = t.checked;
  else if (t.id === 'foto') { void nactiFotku(t.files?.[0]); return; } else return;
  // Opravené pole už nemá strašit starou chybou.
  if (t.hasAttribute('aria-invalid')) { t.removeAttribute('aria-invalid'); t.parentElement!.querySelector('.chy')?.remove(); }
  uloz();
  papir();
});

root.addEventListener('submit', (e) => {
  e.preventDefault();
  if (posledni === 'objednavka') { void zaplat(e.target as HTMLFormElement); return; }
  chyby = zkontroluj(S.q);
  if (Object.keys(chyby).length) { kresli(); $('[aria-invalid]')?.focus(); return; }
  if (S.q === 3) S.c.p.forEach((x) => { x.a = mesic(x.a) ?? x.a; x.b = x.b.trim() ? mesic(x.b) ?? x.b : ''; });
  if (S.q === 3) S.c.p = S.c.p.filter((x, i) => x.t || i === 0);
  if (S.q === POSLEDNI) { jdi(maPristup() ? 'hotovo' : 'nahled'); return; }
  S.q++;
  hlaska = '';
  kresli(true);
});

root.addEventListener('click', (e) => {
  const b = (e.target as Element).closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.set) {
    if (d.set === 'co') S.co = d.v as Stav['co'];
    else if (d.set === 'vz') { S.vz = Number(d.v); S.co = 'cv'; } else { S.jz = Number(d.v); S.jzRucne = true; }
    kresli();
    if (posledni === 'hotovo' && b.closest('.sou')) $('#papir')!.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } else if (d.go) { if (d.go === 'vyplnit') S.q = 1; jdi(d.go); }
  else if (d.poz) { S.c.poz = d.poz; kresli(); }
  else if (d.krok) { S.q = Math.max(0, S.q + Number(d.krok)); chyby = {}; hlaska = ''; kresli(true); }
  else if ('prid' in d) { S.c.p.push(novaPrace()); kresli(); }
  else if (d.uber) { S.c.p.splice(Number(d.uber), 1); chyby = {}; kresli(); }
  else if (d.pdf) void stahni(d.pdf as 'cv' | 'do', b);
  else if ('kopie' in d) {
    const m = email(proNahled(), S.jz);
    navigator.clipboard.writeText(m.telo).then(() => { b.textContent = 'Zkopírováno'; }, () => { b.textContent = 'Nejde to, označ text ručně'; });
  } else if ('smaz' in d) { S = novy(); chyby = {}; kresli(true); try { localStorage.removeItem(ULOZENO); } catch { /* nic */ } }
});
window.addEventListener('hashchange', () => kresli());

/* ---------- start ---------- */

const DUVODY: Record<string, string> = {
  odkaz: 'Tenhle odkaz neznáme. Zkus ho otevřít znovu přímo z e-mailu.',
  nezaplaceno: 'Platba ještě neprošla. Jestli jsi zaplatil, zkus stránku za chvíli načíst znovu.',
  konec: `Přístup už skončil. Platí ${DNI} dní od zaplacení.`,
};

async function over(s: string): Promise<void> {
  try {
    const r = await fetch(`/api/prihlaska/overit?s=${encodeURIComponent(s)}`);
    if (!r.ok) throw new Error(String(r.status));
    const d = (await r.json()) as { ok: boolean; do?: number; duvod?: string };
    if (d.ok && d.do) {
      klic = { s, do: d.do };
      pis(KLIC, klic);
      history.replaceState(null, '', `${location.pathname}#hotovo`);
      if (prvniChyba() >= 0) hlaska = 'Máš zaplaceno. V tomhle prohlížeči ale nejsou tvoje údaje, vyplň je a pak si dokumenty stáhneš.';
    } else hlaska = DUVODY[d.duvod ?? 'odkaz'] ?? DUVODY.odkaz;
  } catch { hlaska = 'Platbu se teď nepodařilo ověřit. Načti stránku za chvíli znovu, odkaz zůstane platný.'; }
}

const s = new URLSearchParams(location.search).get('s');
if (s) await over(s);
kresli();
document.fonts.ready.then(srovnej);
