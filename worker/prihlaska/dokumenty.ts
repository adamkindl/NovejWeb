// Životopis, dopis a text do e-mailu jako HTML. Stránka má 794 × 1123 px (A4 při 96 dpi), do PDF ji převádí prohlížeč (src/scripts/prihlaska/pdf.ts).
// Skládá se jen na serveru. Rozvržení životopisu je v sablony.ts. Před zaplacením vrací náhled, kde je místo textu šedá linka: skutečný text v odpovědi vůbec není,
// takže nejde vytáhnout ze stránky ani odmazat vodoznak ze snímku obrazovky.
import { DUVODY_CS, KURZY_CS, MAX_PRACI, MAX_UKOLU, MAX_UMIM, MAX_VYBER, POCITAC_CS, POMOC_CS, PRACI_S_UKOLY, PRILOHY_CS, SABLONY, VOLNO_CS, mesicu, mezera, type Rod, type Udaje, type Zkusenost } from '../../src/scripts/prihlaska/typy';
import { ctiJazyky } from '../../src/scripts/prihlaska/jazyky';
import { JAZYKY } from './jazyky';
import { sablona, type Radek } from './sablony';
import { BYDLENI, DUVODY, KURZY, MEZERY, MISTA, OBCANSTVI, OSLOVENI, PANI, POCITAC, POMOC, POVOLENI, PRILOHY, RIDICAK, SEZONY, SKOLY, STAV, T, UROVEN, VELIKOST, VOLNO, ZEME, type Prace, type Texty } from './slovnik';

/** Načtené profese, které se v přihlášce vyskytují. */
export type Profese = Map<string, Prace>;

export const esc = (s: unknown) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** Malé první písmeno, ale ne u zkratek (CNC, IT). */
const male = (s: string) => (/^\p{Lu}[\p{Lu}\d]/u.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
const nazev = (pr: Profese, id: string, rod: Rod, j: number) => pr.get(id)?.[rod][j] ?? '';

/** Šedé linky místo slov. Délka je schválně jen přibližná. */
function linky(s: string): string {
  const slov = Math.max(1, Math.round(s.length / 7));
  return Array.from({ length: slov }, (_, i) => `<s class="zk" style="width:${(2.4 + ((i * 7 + s.length) % 5) * 0.8).toFixed(1)}em"></s>`).join(' ');
}

/** 2027-06-01 → 1. 6. 2027 česky, 01.06.2027 v ostatních jazycích (tak se datum píše ve Švýcarsku). */
export function datum(iso: string, j: number): string {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso);
  if (!m) return '';
  return j === 0 ? `${+m[3]}.\u00a0${+m[2]}.\u00a0${m[1]}` : `${m[3]}.${m[2]}.${m[1]}`;
}

const ukoly = (pr: Profese, x: Zkusenost, j: number) => x.u.map((i) => pr.get(x.t)?.u[i]?.[j]).filter((s): s is string => !!s);
const rodny = (c: Udaje) => (c.stat === 'sk' ? 'sk' : 'cs');
/** Cizí jazyky s úrovní. Rodný se píše zvlášť podle občanství. */
const znaJazyky = (c: Udaje) => c.jaz.filter((x) => x.u && x.k !== rodny(c));

const spoj = (a: string[], i: string) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} ${i} ${a.at(-1)}` : a[0] ?? '');
const N = '\u00a0';
const A = ['a', 'und', 'et', 'e', 'and'];

/** „přes 2 roky“, „téměř 3 roky“, „8 měsíců“ */
function delka(mesicu: number, j: number): string {
  const cs = (n: number, a: string, b: string, c: string) => (n === 1 ? a : n < 5 ? `${n} ${b}` : `${n} ${c}`);
  const roku = (n: number) => [cs(n, 'rok', 'roky', 'let'), n === 1 ? '1 Jahr' : `${n} Jahre`, n === 1 ? '1 an' : `${n} ans`, n === 1 ? '1 anno' : `${n} anni`, n === 1 ? '1 year' : `${n} years`][j];
  const zbytek = mesicu % 12;
  const let_ = Math.floor(mesicu / 12);
  if (zbytek >= 10) return `${['téměř', 'fast', 'près de', 'quasi', 'almost'][j]} ${roku(let_ + 1)}`;
  if (!let_) return [cs(mesicu, '1 měsíc', 'měsíce', 'měsíců'), mesicu === 1 ? '1 Monat' : `${mesicu} Monate`, `${mesicu} mois`, mesicu === 1 ? '1 mese' : `${mesicu} mesi`, mesicu === 1 ? '1 month' : `${mesicu} months`][j];
  return zbytek ? `${['přes', 'über', 'plus de', 'oltre', 'over'][j]} ${roku(let_)}` : roku(let_);
}
const velke = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Krátké představení nahoře. Skládá se jen z vybraných údajů, nic se nedomýšlí. */
function profil(c: Udaje, j: number, pr: Profese): string {
  const praxe = new Map<string, number>();
  for (const x of c.p) if (pr.has(x.t) && mesicu(x)) praxe.set(x.t, (praxe.get(x.t) ?? 0) + mesicu(x));
  const clen = (s: string) => (/^[aeiou]/i.test(s) ? 'an' : 'a');
  const casti = [...praxe].slice(0, 2).map(([id, n], i) => {
    const kdo = nazev(pr, id, c.rod, j);
    const d = delka(n, j);
    return [`${male(kdo)} ${d}`, `${d}${i ? '' : ' Erfahrung'} als ${kdo}`, `${d}${i ? '' : ' d’expérience'} comme ${male(kdo)}`, `${d}${i ? '' : ' di esperienza'} come ${male(kdo)}`, `${d}${i ? '' : ' of experience'} as ${clen(kdo)} ${male(kdo)}`][j];
  });
  const vety: string[] = [];
  if (casti.length) vety.push(j ? velke(spoj(casti, A[j])) : `Praxe: ${casti.join(', ')}`);
  if (c.sez) vety.push(SEZONY[c.sez as keyof typeof SEZONY][j]);
  const pomoc = c.pom.map((x) => POMOC[x as keyof typeof POMOC][j]);
  if (pomoc.length) vety.push(`${['Pomůžu i', 'Ich helfe auch', 'Je peux aussi aider', 'Posso aiutare anche', 'I can also help'][j]} ${spoj(pomoc, A[j])}`);
  return vety.map((v) => `${v}.`).join(' ');
}

const zaklad = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** Podnik i s druhem, když z názvu není poznat: „U Lípy (Restaurant)“. */
function podnik(x: Zkusenost, j: number): string {
  const druh = MISTA[x.m as keyof typeof MISTA];
  if (!x.f) return druh[j];
  const vNazvu = druh.some((d) => zaklad(x.f).includes(zaklad(d).slice(0, 6)));
  return x.m === 'firma' || vNazvu ? x.f : `${x.f} (${druh[j]})`;
}

export const adresa = (c: Udaje, j: number) => [c.ul, `${c.psc} ${c.mes}`.trim(), c.ul || c.mes ? ZEME[c.bz as keyof typeof ZEME][j] : ''].filter(Boolean).join(', ');
const doba = (a: string, b: string) => (a && b && a !== b ? `${a} – ${b}` : a || b);

export function zivotopis(c: Udaje, j: number, vzhled: number, pr: Profese, cele: boolean): string {
  // Skryje se všechno, co je přeložené. Vidět zůstanou nadpisy, hledaná práce, data a to, co zákazník sám napsal nahoru.
  const k = (s: string) => (cele ? esc(s) : s ? linky(s) : '');
  const t = (x: keyof typeof T) => T[x][j];
  const vyber = (a: string[], z: Record<string, Texty>) => k(a.map((x) => z[x][j]).join(', '));
  const jobs = c.p.filter((x) => pr.has(x.t));

  const prace = jobs.flatMap((x, i): Radek[] => {
    const m = x.g ? mezera(jobs, i) : null;
    const velikost = x.v && x.m in VELIKOST ? `${x.v} ${VELIKOST[x.m as keyof typeof VELIKOST][j]}` : '';
    return [
      ...(m ? [{ d: esc(doba(m.od, m.do || t('dosud'))), t: k(MEZERY[x.g as keyof typeof MEZERY][j]), m: '' }] : []),
      { d: x.a ? `${esc(x.a)} – ${esc(x.b || t('dosud'))}` : esc(x.b), t: k(nazev(pr, x.t, c.rod, j)), m: k([podnik(x, j), velikost, x.c, ZEME[x.z as keyof typeof ZEME][j]].filter(Boolean).join(', ')), u: i < PRACI_S_UKOLY ? ukoly(pr, x, j).map(k) : [] },
    ];
  });
  const obor = c.sko ? nazev(pr, c.sko, c.rod, j) : '';
  const skola: Radek[] = c.sk ? [{ d: esc(doba(c.ska, c.skr)), t: k(SKOLY[c.sk as keyof typeof SKOLY][j] + (obor ? `${j === 2 ? N : ''}: ${j === 1 ? obor : male(obor)}` : '')), m: c.skn || c.skm ? k([c.skn, c.skm, ZEME[c.skz as keyof typeof ZEME][j]].filter(Boolean).join(', ')) : '' }] : [];
  const nastup = c.od ? (c.do ? `${datum(c.od, j)} – ${datum(c.do, j)}` : `${t('od')} ${datum(c.od, j)}`) : '';

  return sablona({
    jmeno: esc(c.jm), pozice: esc(nazev(pr, c.poz, c.rod, j)), profil: k(profil(c, j, pr)), foto: !!c.foto && !c.bezFotky,
    kontakt: { tel: esc(c.tel), mail: esc(c.em), adresa: esc(adresa(c, j)), nar: datum(c.nar, j), stav: c.ss ? k(STAV[c.ss as keyof typeof STAV][c.rod][j]) : '' },
    fakta: { od: k(nastup), byt: c.byt ? k(BYDLENI[c.byt as keyof typeof BYDLENI][j]) : '', stat: k(OBCANSTVI[c.stat as keyof typeof OBCANSTVI][j]), pov: k(POVOLENI[c.pov as keyof typeof POVOLENI][j]), rid: k(RIDICAK[c.rid as keyof typeof RIDICAK][j]) },
    umim: jobs.length < 2 ? c.um.map((i) => pr.get(c.poz)?.u[i]?.[j]).filter((s): s is string => !!s).map(k) : [],
    prace, skola,
    jazyky: [[JAZYKY[rodny(c)][j], k(t('M'))], ...znaJazyky(c).map((x): [string, string] => [esc(JAZYKY[x.k][j]), k(x.u === 'M' ? t('M') : `${x.u}, ${UROVEN[x.u as keyof typeof UROVEN][j]}`)])],
    dalsi: ([[t('kurzy'), vyber(c.kur, KURZY)], [t('poc'), vyber(c.poc, POCITAC)], [t('vol'), vyber(c.vol, VOLNO)], [t('ref'), k(t('refv'))], [t('pri'), vyber(c.pri, PRILOHY)]] as [string, string][]).filter((x) => x[1]),
  }, j, vzhled);
}

interface Text { nadpis: string; osloveni: string; vety: string[]; zaver: string }

function text(c: Udaje, j: number, pr: Profese): Text {
  const poz = nazev(pr, c.poz, c.rod, j);
  const p = c.p.find((x) => pr.has(x.t));
  const byla = p ? nazev(pr, p.t, c.rod, j) : '';
  const ted = !!p && !p.b;
  const m = p?.c ?? '';
  const od = datum(c.od, j);
  const do_ = c.do ? datum(c.do, j) : '';
  const hotel = c.hotel;
  // Otázka na ubytování, nebo věta, že ho člověk má. Když nic nevybral, v dopise o něm nic není.
  const byt = (hleda: string, ma: string) => (c.byt === 'hledam' ? ` ${hleda}` : c.byt === 'mam' ? ` ${ma}` : '');
  // Jen čárky: v názvech prací už „a“ bývá.
  const u = p ? ukoly(pr, p, j).slice(0, 3).map((x) => (j === 1 ? x : male(x))).join(', ') : '';
  const jz = spoj(znaJazyky(c).map((x) => `${j === 1 || j === 4 ? JAZYKY[x.k][j] : JAZYKY[x.k][j].toLowerCase()} (${x.u === 'M' ? (j === 1 ? T.M[j] : T.M[j].toLowerCase()) : x.u})`), A[j]);
  const samohlaska = /^[aeiouyâéèêîôœh]/i.test(poz);
  const z = c.rod === 'z';
  const duvody = c.duv.map((k) => DUVODY[k as keyof typeof DUVODY][j]).join(' ');
  const jmenem = c.osl && c.kon ? OSLOVENI[c.osl as 'z' | 'm'][j].replace('*', () => c.kon) : '';
  const sestav = (nadpis: string, osloveni: string, vety: (string | false)[], zaver: string): Text => ({ nadpis, osloveni: jmenem || osloveni, vety: vety.filter((v): v is string => !!v), zaver });

  switch (j) {
    case 1: return sestav(`Bewerbung als ${poz}`, 'Guten Tag', [
      `Ich bewerbe mich als ${poz} in Ihrem Betrieb ${hotel}.`,
      p ? (ted ? `Zurzeit arbeite ich als ${byla} in ${m}.` : `Zuletzt habe ich als ${byla} in ${m} gearbeitet.`) + (u ? ` Meine Aufgaben: ${u}.` : '') : 'Ich habe noch keine Berufserfahrung und möchte diese Arbeit lernen.',
      duvody,
      !!jz && `Meine Sprachkenntnisse: ${jz}.`,
      `${do_ ? `Ich bin vom ${od} bis ${do_} verfügbar.` : `Ich bin ab ${od} verfügbar.`}${byt('Haben Sie eine Unterkunft für Mitarbeitende?', 'Eine Unterkunft habe ich bereits.')}`,
      'Meinen Lebenslauf finden Sie im Anhang. Über eine Antwort freue ich mich.'], 'Freundliche Grüsse');
    case 2: return sestav(`Candidature : ${male(poz)}`, 'Bonjour,', [
      `Je vous adresse ma candidature pour le poste ${samohlaska ? 'd’' : 'de '}${male(poz)} dans votre établissement ${hotel}.`,
      p ? (ted ? `Actuellement, je travaille comme ${male(byla)} à ${m}.` : `En dernier lieu, j’ai travaillé comme ${male(byla)} à ${m}.`) + (u ? ` Mes tâches : ${u}.` : '') : 'Je n’ai pas encore d’expérience professionnelle et je souhaite apprendre ce métier.',
      duvody,
      !!jz && `Mes connaissances linguistiques : ${jz}.`,
      `${do_ ? `Je suis disponible du ${od} au ${do_}.` : `Je suis disponible dès le ${od}.`}${byt('Proposez-vous un logement au personnel ?', 'J’ai déjà un logement.')}`,
      'Vous trouverez mon CV en pièce jointe. Je me réjouis de votre réponse.'], 'Meilleures salutations');
    case 3: return sestav(`Candidatura come ${male(poz)}`, 'Buongiorno,', [
      `mi candido come ${male(poz)} presso la vostra azienda ${hotel}.`,
      p ? (ted ? `Attualmente lavoro come ${male(byla)} a ${m}.` : `In precedenza ho lavorato come ${male(byla)} a ${m}.`) + (u ? ` Le mie mansioni: ${u}.` : '') : 'Non ho ancora esperienza lavorativa e desidero imparare questo lavoro.',
      duvody,
      !!jz && `Le mie conoscenze linguistiche: ${jz}.`,
      `${do_ ? `Sono disponibile dal ${od} al ${do_}.` : `Sono disponibile dal ${od}.`}${byt('Offrite un alloggio al personale?', 'Ho già un alloggio.')}`,
      'In allegato trovate il mio curriculum. Resto in attesa di una vostra risposta.'], 'Cordiali saluti');
    case 4: {
      const clen = (s: string) => (/^[aeiou]/i.test(s) ? 'an' : 'a');
      return sestav(`Application: ${male(poz)}`, 'Dear Hiring Team,', [
        `I would like to apply for the position of ${male(poz)} at ${hotel}.`,
        p ? (ted ? `I currently work as ${clen(byla)} ${male(byla)} in ${m}.` : `Most recently I worked as ${clen(byla)} ${male(byla)} in ${m}.`) + (u ? ` My duties: ${u}.` : '') : 'I have no work experience yet and I would like to learn this job.',
      duvody,
      !!jz && `My languages: ${jz}.`,
        `I am available from ${od}${do_ ? ` to ${do_}` : ''}.${byt('Do you offer staff accommodation?', 'I already have accommodation.')}`,
        'Please find my CV attached. I look forward to hearing from you.'], 'Kind regards');
    }
    default: return sestav(`Žádost o místo: ${male(poz)}`, 'Dobrý den,', [
      `ucházím se o místo ve vašem podniku ${hotel}. Pozice: ${male(poz)}.`,
      p ? (ted ? `Teď pracuji jako ${male(byla)}, místo: ${m}.` : `Naposledy jsem pracoval${z ? 'a' : ''} jako ${male(byla)}, místo: ${m}.`) + (u ? ` Moje práce: ${u}.` : '') : 'Pracovní zkušenosti zatím nemám a chci se tuhle práci naučit.',
      duvody,
      !!jz && `Jazyky: ${jz}.`,
      `${do_ ? `Pracovat můžu od ${od} do ${do_}.` : `Nastoupit můžu od ${od}.`}${byt('Máte ubytování pro zaměstnance?', 'Ubytování mám.')}`,
      'Životopis je v příloze. Budu se těšit na odpověď.'], 'S pozdravem');
  }
}

/** „Brno, 27.12.2026“ */
function mistoDatum(c: Udaje, j: number): string {
  const dnes = datum(new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' }), j);
  return c.mes ? `${c.mes}, ${j === 2 ? 'le ' : ''}${dnes}` : dnes;
}

export function dopis(c: Udaje, j: number, pr: Profese, cele: boolean): string {
  const d = text(c, j, pr);
  const komu = [c.hotel, c.osl && c.kon ? `${PANI[c.osl as 'z' | 'm'][j]} ${c.kon}` : '', c.obec].filter(Boolean).map(esc).join('<br>');
  return `<div class="cv do"><div class="odes"><div><b>${esc(c.jm)}</b><br>${c.ul ? `${esc(c.ul)}<br>` : ''}${c.mes ? `${esc(`${c.psc} ${c.mes}`.trim())}, ${ZEME[c.bz as keyof typeof ZEME][j]}<br>` : ''}${esc(c.tel)}<br>${esc(c.em)}</div><div>${komu}</div></div><p class="dat">${esc(mistoDatum(c, j))}</p><h4>${esc(d.nadpis)}</h4><p>${esc(d.osloveni)}</p>${d.vety.map((v, i) => `<p>${cele || !i ? esc(v) : linky(v)}</p>`).join('')}<p class="podpis">${d.zaver}<br>${esc(c.jm)}</p></div>`;
}

const PRUVODNI = [
  ['posílám vám životopis a motivační dopis. Obojí je v příloze.', 'Budu se těšit na odpověď.'],
  ['Im Anhang finden Sie meinen Lebenslauf und mein Motivationsschreiben.', 'Über eine Antwort freue ich mich.'],
  ['Vous trouverez en pièce jointe mon CV et ma lettre de motivation.', 'Je me réjouis de votre réponse.'],
  ['in allegato trovate il mio curriculum e la mia lettera di motivazione.', 'Resto in attesa di una vostra risposta.'],
  ['Please find my CV and cover letter attached.', 'I look forward to hearing from you.'],
];

/** Text do e-mailu: předmět a tělo jako prostý text. */
export function email(c: Udaje, j: number, pr: Profese): { predmet: string; telo: string } {
  const d = text(c, j, pr);
  return { predmet: `${d.nadpis}, ${c.jm}`, telo: [d.osloveni, ...PRUVODNI[j], `${d.zaver}\n${c.jm}\n${c.tel}`].join('\n\n') };
}

/** Česká a slovenská čísla po třech: +420 777 000 111. Ostatní zůstanou, jak je člověk napsal. */
const telefon = (t: string) => {
  const x = t.replace(/\s/g, '').replace(/^00/, '+');
  return /^\+42[01]\d{9}$/.test(x) ? x.replace(/^(.{4})(...)(...)(...)$/, '$1 $2 $3 $4') : t;
};

/** Zkontroluje a ořízne údaje z prohlížeče. Vrací null, když nejde o vyplněný formulář. */
export function ocisti(x: unknown): Udaje | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  const s = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max) : '');
  const z = <V extends string>(v: unknown, moznosti: readonly V[]): V => (moznosti.includes(v as V) ? (v as V) : moznosti[0]);
  const zi = (v: unknown, klice: object) => z(v, ['', ...Object.keys(klice)]);
  const cisla = (v: unknown, max: number) => [...new Set(Array.isArray(v) ? v : [])].filter((n): n is number => Number.isInteger(n) && n >= 0 && n < 100).slice(0, max);
  const vic = (v: unknown, klice: object) => [...new Set(Array.isArray(v) ? v : [])].filter((n): n is string => typeof n === 'string' && Object.hasOwn(klice, n)).slice(0, MAX_VYBER);
  const p = (Array.isArray(o.p) ? o.p : []).slice(0, MAX_PRACI).map((r: Record<string, unknown>): Zkusenost => ({
    t: s(r?.t, 12), f: s(r?.f, 60), v: s(r?.v, 4).replace(/\D/g, ''), m: z(r?.m, Object.keys(MISTA)), c: s(r?.c, 40), z: z(r?.z, Object.keys(ZEME)), a: s(r?.a, 9), b: s(r?.b, 9), u: cisla(r?.u, MAX_UKOLU), g: zi(r?.g, MEZERY),
  }));
  return {
    poz: s(o.poz, 12), rod: z(o.rod, ['z', 'm'] as const), jm: s(o.jm, 50), tel: telefon(s(o.tel, 24)), em: s(o.em, 70), ul: s(o.ul, 60), psc: s(o.psc, 10), mes: s(o.mes, 40), bz: z(o.bz, Object.keys(ZEME)), nar: s(o.nar, 10), ss: zi(o.ss, STAV),
    od: s(o.od, 10), do: s(o.do, 10), sez: zi(o.sez, SEZONY), byt: zi(o.byt, BYDLENI), stat: z(o.stat, Object.keys(OBCANSTVI)), pov: z(o.pov, Object.keys(POVOLENI)), rid: z(o.rid, Object.keys(RIDICAK)), foto: o.foto ? '1' : '', bezFotky: o.bezFotky === true,
    p, um: cisla(o.um, MAX_UMIM), pom: vic(o.pom, POMOC_CS), jaz: ctiJazyky(o).filter((x) => x.k && x.u),
    sk: zi(o.sk, SKOLY), sko: s(o.sko, 12), skn: s(o.skn, 60), skm: s(o.skm, 40), skz: z(o.skz, Object.keys(ZEME)), ska: s(o.ska, 9), skr: s(o.skr, 9),
    kur: vic(o.kur, KURZY_CS), poc: vic(o.poc, POCITAC_CS), vol: vic(o.vol, VOLNO_CS), pri: vic(o.pri, PRILOHY_CS), hotel: s(o.hotel, 60), obec: s(o.obec, 40), osl: z(o.osl, ['', 'z', 'm']), kon: s(o.kon, 40), duv: vic(o.duv, DUVODY_CS),
  };
}
export const jeVzhled = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) < SABLONY.length;
