// Životopis, dopis a text do e-mailu jako HTML. Stránka má 794 × 1123 px (A4 při 96 dpi), do PDF ji převádí prohlížeč (src/scripts/prihlaska/pdf.ts).
// Skládá se jen na serveru. Před zaplacením vrací náhled, kde je místo textu šedá linka: skutečný text v odpovědi vůbec není,
// takže nejde vytáhnout ze stránky ani odmazat vodoznak ze snímku obrazovky.
import { MAX_PRACI, MAX_UKOLU, VZHLEDY, type Rod, type Udaje, type Zkusenost } from '../../src/scripts/prihlaska/typy';
import { BYDLENI, MISTA, OBCANSTVI, RIDICAK, SKOLY, T, ZEME, type Prace } from './slovnik';

/** Načtené profese, které se v přihlášce vyskytují. */
export type Profese = Map<string, Prace>;

export const esc = (s: unknown) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const male = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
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
const znaJazyky = (c: Udaje) => (['de', 'en', 'fr', 'it'] as const).filter((k) => c[k]);

export function zivotopis(c: Udaje, j: number, vzhled: number, pr: Profese, cele: boolean): string {
  // Skryje se všechno, co je přeložené. Vidět zůstanou nadpisy, hledaná práce a to, co zákazník sám napsal nahoru.
  const k = (s: string) => (cele ? esc(s) : s ? linky(s) : '');
  const t = (k: keyof typeof T) => T[k][j];
  const h = (k: keyof typeof T) => `<h5>${t(k)}</h5>`;
  const jobs = c.p.filter((x) => pr.has(x.t));
  const odrazky = (u: string[]) => (u.length ? `<ul>${u.map((y) => `<li><i>•</i>${k(y)}</li>`).join('')}</ul>` : '');
  const radky = (sUkoly: boolean) =>
    jobs.map((x) => `<div class="r"><div class="d">${x.a ? `${esc(x.a)} – ${esc(x.b || t('dosud'))}` : esc(x.b)}</div><div><b>${k(nazev(pr, x.t, c.rod, j))}</b><span class="m">${k([x.f || MISTA[x.m as keyof typeof MISTA][j], x.c, ZEME[x.z as keyof typeof ZEME][j]].filter(Boolean).join(', '))}</span>${sUkoly ? odrazky(ukoly(pr, x, j)) : ''}</div></div>`).join('');
  const dl = (a: string[][], trida: string, f = k) =>
    `<dl class="${trida}">${a.map(([x, y]) => (trida === 'fk' ? `<div><dt>${x}</dt><dd>${f(y)}</dd></div>` : `<dt>${x}</dt><dd>${f(y)}</dd>`)).join('')}</dl>`;

  const obor = c.sko ? nazev(pr, c.sko, c.rod, j) : '';
  const skola = c.sk ? `${h('skola')}<div class="r"><div class="d">${esc(c.skr)}</div><div><b>${k(SKOLY[c.sk as keyof typeof SKOLY][j])}</b>${obor ? `<span class="m">${k(obor)}</span>` : ''}</div></div>` : '';
  const kontakt = [[t('tel'), c.tel], ['E-mail', c.em], [t('nar'), datum(c.nar, j)]].filter((x) => x[1]);
  const fakta = dl([[t('od'), datum(c.od, j)], [t('byt'), c.byt ? BYDLENI[c.byt as keyof typeof BYDLENI][j] : ''], [t('stat'), OBCANSTVI[c.stat as keyof typeof OBCANSTVI][j]], [t('rid'), RIDICAK[c.rid as keyof typeof RIDICAK][j]]].filter((x) => x[1]), 'fk');
  const jazyky = dl([[t(c.stat === 'sk' ? 'slovencina' : 'cestina'), t('M')], ...znaJazyky(c).map((x) => [t(x), c[x]])], 'kv');
  const dalsi = dl([[t('ref'), t('refv')]], 'kv');
  const foto = c.bezFotky ? '' : c.foto ? '<img class="ph" data-foto alt="">' : `<div class="ph">${t('foto')}</div>`;
  const jmeno = `<h4>${esc(c.jm)}</h4><p class="ro">${esc(nazev(pr, c.poz, c.rod, j))}</p>`;
  const top = `<div class="top"><div>${jmeno}${dl(kontakt, 'con', esc)}</div>${foto}</div>`;
  const dole = `<div class="b2"><div>${h('jaz')}${jazyky}</div><div>${h('dalsi')}${dalsi}</div></div>`;
  const praxe = (u: boolean) => (jobs.length ? h('prace') + radky(u) : '');

  if (vzhled === 1) return `<div class="cv s2"><aside>${foto}${h('kon')}${dl(kontakt, '', esc)}${h('jaz')}${jazyky}${h('dalsi')}${dalsi}</aside><div class="hl">${jmeno}${fakta}${praxe(true)}${skola}</div></div>`;
  if (vzhled === 2) return `<div class="cv s3">${top}<div class="in">${fakta}${praxe(true)}${skola}${dole}</div></div>`;
  if (vzhled === 3) {
    // „První práce“: nahoře to, co člověk umí, zkušenosti jen stručně pod tím.
    const umim = [...new Map(jobs.filter((x) => x.u.length).map((x) => [x.t, x])).values()].slice(0, 2);
    const blok = umim.length ? `<div class="um">${h('umim')}<div class="b2">${umim.map((x) => `<div><b>${k(nazev(pr, x.t, c.rod, j))}</b>${odrazky(ukoly(pr, x, j))}</div>`).join('')}</div></div>` : '';
    return `<div class="cv s4">${top}${fakta}${blok}${praxe(false)}${skola}${dole}</div>`;
  }
  return `<div class="cv">${top}${fakta}${praxe(true)}${skola}${dole}</div>`;
}

interface Text { nadpis: string; osloveni: string; vety: string[]; zaver: string }

function text(c: Udaje, j: number, pr: Profese): Text {
  const poz = nazev(pr, c.poz, c.rod, j);
  const p = c.p.find((x) => pr.has(x.t));
  const byla = p ? nazev(pr, p.t, c.rod, j) : '';
  const ted = !!p && !p.b;
  const m = p?.c ?? '';
  const od = datum(c.od, j);
  const hotel = c.hotel;
  // Otázka na ubytování, nebo věta, že ho člověk má. Když nic nevybral, v dopise o něm nic není.
  const byt = (hleda: string, ma: string) => (c.byt === 'hledam' ? ` ${hleda}` : c.byt === 'mam' ? ` ${ma}` : '');
  const spoj = (a: string[], i: string) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} ${i} ${a.at(-1)}` : a[0] ?? '');
  // Jen čárky: v názvech prací už „a“ bývá.
  const u = p ? ukoly(pr, p, j).slice(0, 3).map((x) => (j === 1 ? x : male(x))).join(', ') : '';
  const jz = spoj(znaJazyky(c).map((k) => `${j === 1 || j === 4 ? T[k][j] : T[k][j].toLowerCase()} (${c[k]})`), ['a', 'und', 'et', 'e', 'and'][j]);
  const samohlaska = /^[aeiouyéèh]/i.test(poz);
  const z = c.rod === 'z';
  const sestav = (nadpis: string, osloveni: string, vety: (string | false)[], zaver: string): Text => ({ nadpis, osloveni, vety: vety.filter((v): v is string => !!v), zaver });

  switch (j) {
    case 1: return sestav(`Bewerbung als ${poz}`, 'Guten Tag', [
      `Ich bewerbe mich als ${poz} in Ihrem Betrieb ${hotel}.`,
      p ? (ted ? `Zurzeit arbeite ich als ${byla} in ${m}.` : `Zuletzt habe ich als ${byla} in ${m} gearbeitet.`) + (u ? ` Meine Aufgaben: ${u}.` : '') : 'Ich habe noch keine Berufserfahrung und möchte diese Arbeit lernen.',
      !!jz && `Meine Sprachkenntnisse: ${jz}.`,
      `Ich bin ab ${od} verfügbar.${byt('Haben Sie eine Unterkunft für Mitarbeitende?', 'Eine Unterkunft habe ich bereits.')}`,
      'Meinen Lebenslauf finden Sie im Anhang. Über eine Antwort freue ich mich.'], 'Freundliche Grüsse');
    case 2: return sestav(`Candidature : ${male(poz)}`, 'Bonjour,', [
      `Je vous adresse ma candidature pour le poste ${samohlaska ? 'd’' : 'de '}${male(poz)} dans votre établissement ${hotel}.`,
      p ? (ted ? `Actuellement, je travaille comme ${male(byla)} à ${m}.` : `En dernier lieu, j’ai travaillé comme ${male(byla)} à ${m}.`) + (u ? ` Mes tâches : ${u}.` : '') : 'Je n’ai pas encore d’expérience professionnelle et je souhaite apprendre ce métier.',
      !!jz && `Mes connaissances linguistiques : ${jz}.`,
      `Je suis disponible dès le ${od}.${byt('Proposez-vous un logement au personnel ?', 'J’ai déjà un logement.')}`,
      'Vous trouverez mon CV en pièce jointe. Je me réjouis de votre réponse.'], 'Meilleures salutations');
    case 3: return sestav(`Candidatura come ${male(poz)}`, 'Buongiorno,', [
      `mi candido come ${male(poz)} presso la vostra azienda ${hotel}.`,
      p ? (ted ? `Attualmente lavoro come ${male(byla)} a ${m}.` : `In precedenza ho lavorato come ${male(byla)} a ${m}.`) + (u ? ` Le mie mansioni: ${u}.` : '') : 'Non ho ancora esperienza lavorativa e desidero imparare questo lavoro.',
      !!jz && `Le mie conoscenze linguistiche: ${jz}.`,
      `Sono disponibile dal ${od}.${byt('Offrite un alloggio al personale?', 'Ho già un alloggio.')}`,
      'In allegato trovate il mio curriculum. Resto in attesa di una vostra risposta.'], 'Cordiali saluti');
    case 4: {
      const clen = (s: string) => (/^[aeiou]/i.test(s) ? 'an' : 'a');
      return sestav(`Application: ${male(poz)}`, 'Hello,', [
        `I would like to apply for the position of ${male(poz)} at ${hotel}.`,
        p ? (ted ? `I currently work as ${clen(byla)} ${male(byla)} in ${m}.` : `Most recently I worked as ${clen(byla)} ${male(byla)} in ${m}.`) + (u ? ` My duties: ${u}.` : '') : 'I have no work experience yet and I would like to learn this job.',
        !!jz && `My languages: ${jz}.`,
        `I am available from ${od}.${byt('Do you offer staff accommodation?', 'I already have accommodation.')}`,
        'Please find my CV attached. I look forward to hearing from you.'], 'Kind regards');
    }
    default: return sestav(`Žádost o místo: ${male(poz)}`, 'Dobrý den,', [
      `ucházím se o místo ve vašem podniku ${hotel}. Pozice: ${male(poz)}.`,
      p ? (ted ? `Teď pracuji jako ${male(byla)}, místo: ${m}.` : `Naposledy jsem pracoval${z ? 'a' : ''} jako ${male(byla)}, místo: ${m}.`) + (u ? ` Moje práce: ${u}.` : '') : 'Pracovní zkušenosti zatím nemám a chci se tuhle práci naučit.',
      !!jz && `Jazyky: ${jz}.`,
      `Nastoupit můžu od ${od}.${byt('Máte ubytování pro zaměstnance?', 'Ubytování mám.')}`,
      'Životopis je v příloze. Budu se těšit na odpověď.'], 'S pozdravem');
  }
}

export function dopis(c: Udaje, j: number, pr: Profese, cele: boolean): string {
  const d = text(c, j, pr);
  return `<div class="cv do"><div class="odes"><div><b>${esc(c.jm)}</b><br>${esc(c.tel)}<br>${esc(c.em)}</div><div>${esc(c.hotel)}<br>${esc(c.obec)}</div></div><h4>${esc(d.nadpis)}</h4><p>${d.osloveni}</p>${d.vety.map((v, i) => `<p>${cele || !i ? esc(v) : linky(v)}</p>`).join('')}<p class="podpis">${d.zaver}<br>${esc(c.jm)}</p></div>`;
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

const enumy = { byt: ['', ...Object.keys(BYDLENI)], stat: Object.keys(OBCANSTVI), rid: Object.keys(RIDICAK), sk: ['', ...Object.keys(SKOLY)] };
const UROVEN = /^(|A1|A2|B1|B2|C1|C2)$/;

/** Zkontroluje a ořízne údaje z prohlížeče. Vrací null, když nejde o vyplněný formulář. */
export function ocisti(x: unknown): Udaje | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  const s = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max) : '');
  const z = <V extends string>(v: unknown, moznosti: readonly V[]): V => (moznosti.includes(v as V) ? (v as V) : moznosti[0]);
  const u = (v: unknown) => { const t = s(v, 2); return UROVEN.test(t) ? t : ''; };
  const p = (Array.isArray(o.p) ? o.p : []).slice(0, MAX_PRACI).map((r: Record<string, unknown>): Zkusenost => ({
    t: s(r?.t, 12), f: s(r?.f, 60), m: z(r?.m, Object.keys(MISTA)), c: s(r?.c, 40), z: z(r?.z, Object.keys(ZEME)), a: s(r?.a, 9), b: s(r?.b, 9),
    u: (Array.isArray(r?.u) ? r.u : []).filter((n): n is number => Number.isInteger(n) && n >= 0 && n < 100).slice(0, MAX_UKOLU),
  }));
  return {
    poz: s(o.poz, 12), rod: z(o.rod, ['z', 'm'] as const), jm: s(o.jm, 50), tel: s(o.tel, 24), em: s(o.em, 70), nar: s(o.nar, 10), od: s(o.od, 10),
    byt: z(o.byt, enumy.byt), stat: z(o.stat, enumy.stat), rid: z(o.rid, enumy.rid), foto: o.foto ? '1' : '', bezFotky: o.bezFotky === true,
    p, de: u(o.de), en: u(o.en), fr: u(o.fr), it: u(o.it), sk: z(o.sk, enumy.sk), sko: s(o.sko, 12), skr: s(o.skr, 4), hotel: s(o.hotel, 60), obec: s(o.obec, 40),
  };
}
export const jeVzhled = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) < VZHLEDY.length;
