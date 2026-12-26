// Životopis, dopis a text do e-mailu jako HTML. Stránka má 794 × 1123 px (A4 při 96 dpi), do PDF ji převádí pdf.ts.
import { BYDLENI, MISTA, OBCANSTVI, RIDICAK, SKOLY, T, ZEME, prace, type Rod } from './slovnik';

export interface Zkusenost { t: string; m: string; c: string; z: string; a: string; b: string; u: number[] }
export interface Udaje {
  poz: string; rod: Rod; jm: string; tel: string; em: string; nar: string; od: string;
  byt: string; stat: string; rid: string; foto: string; bezFotky: boolean;
  p: Zkusenost[]; de: string; en: string; fr: string; it: string; sk: string; skr: string;
  hotel: string; obec: string;
}
export const VZHLEDY = ['Klasický', 'Boční sloupec', 'Tmavá hlavička', 'První práce'] as const;

export const esc = (s: unknown) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const male = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const nazev = (id: string, rod: Rod, j: number) => prace(id)[rod][j];

/** 2027-06-01 → 1. 6. 2027 česky, 01.06.2027 v ostatních jazycích (tak se datum píše ve Švýcarsku). */
export function datum(iso: string, j: number): string {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso);
  if (!m) return '';
  return j === 0 ? `${+m[3]}.\u00a0${+m[2]}.\u00a0${m[1]}` : `${m[3]}.${m[2]}.${m[1]}`;
}

const ukoly = (x: Zkusenost, j: number) => x.u.map((i) => prace(x.t).u[i]?.[j]).filter((s): s is string => !!s);
const znaJazyky = (c: Udaje) => (['de', 'en', 'fr', 'it'] as const).filter((k) => c[k]);

export function zivotopis(c: Udaje, j: number, vzhled: number): string {
  const t = (k: keyof typeof T) => T[k][j];
  const h = (k: keyof typeof T) => `<h5>${t(k)}</h5>`;
  const jobs = c.p.filter((x) => x.t);
  const odrazky = (u: string[]) => (u.length ? `<ul>${u.map((y) => `<li><i>•</i>${y}</li>`).join('')}</ul>` : '');
  const radky = (sUkoly: boolean) =>
    jobs.map((x) => `<div class="r"><div class="d">${x.a ? `${esc(x.a)} – ${esc(x.b || t('dosud'))}` : esc(x.b)}</div><div><b>${nazev(x.t, c.rod, j)}</b><span class="m">${[MISTA[x.m as keyof typeof MISTA][j], esc(x.c), ZEME[x.z as keyof typeof ZEME][j]].filter(Boolean).join(', ')}</span>${sUkoly ? odrazky(ukoly(x, j)) : ''}</div></div>`).join('');
  const dl = (a: string[][], k: string) =>
    `<dl class="${k}">${a.map(([x, y]) => (k === 'fk' ? `<div><dt>${x}</dt><dd>${esc(y)}</dd></div>` : `<dt>${x}</dt><dd>${esc(y)}</dd>`)).join('')}</dl>`;

  const skola = c.sk ? `${h('skola')}<div class="r"><div class="d">${esc(c.skr)}</div><div><b>${SKOLY[c.sk as keyof typeof SKOLY][j]}</b></div></div>` : '';
  const kontakt = [[t('tel'), c.tel], ['E-mail', c.em], [t('nar'), datum(c.nar, j)]].filter((x) => x[1]);
  const fakta = dl([[t('od'), datum(c.od, j)], [t('byt'), BYDLENI[c.byt as keyof typeof BYDLENI][j]], [t('stat'), OBCANSTVI[c.stat as keyof typeof OBCANSTVI][j]], [t('rid'), RIDICAK[c.rid as keyof typeof RIDICAK][j]]].filter((x) => x[1]), 'fk');
  const jazyky = dl([[t(c.stat === 'sk' ? 'slovencina' : 'cestina'), t('M')], ...znaJazyky(c).map((k) => [t(k), c[k]])], 'kv');
  const dalsi = dl([[t('ref'), t('refv')]], 'kv');
  const foto = c.bezFotky ? '' : c.foto ? `<img class="ph" src="${esc(c.foto)}" alt="">` : `<div class="ph">${t('foto')}</div>`;
  const jmeno = `<h4>${esc(c.jm)}</h4><p class="ro">${nazev(c.poz, c.rod, j)}</p>`;
  const top = `<div class="top"><div>${jmeno}${dl(kontakt, 'con')}</div>${foto}</div>`;
  const dole = `<div class="b2"><div>${h('jaz')}${jazyky}</div><div>${h('dalsi')}${dalsi}</div></div>`;
  const praxe = (u: boolean) => (jobs.length ? h('prace') + radky(u) : '');

  if (vzhled === 1) return `<div class="cv s2"><aside>${foto}${h('kon')}${dl(kontakt, '')}${h('jaz')}${jazyky}${h('dalsi')}${dalsi}</aside><div class="hl">${jmeno}${fakta}${praxe(true)}${skola}</div></div>`;
  if (vzhled === 2) return `<div class="cv s3">${top}<div class="in">${fakta}${praxe(true)}${skola}${dole}</div></div>`;
  if (vzhled === 3) {
    // „První práce“: nahoře to, co člověk umí, zkušenosti jen stručně pod tím.
    const umim = [...new Map(jobs.filter((x) => x.u.length).map((x) => [x.t, x])).values()].slice(0, 2);
    const blok = umim.length ? `<div class="um">${h('umim')}<div class="b2">${umim.map((x) => `<div><b>${nazev(x.t, c.rod, j)}</b>${odrazky(ukoly(x, j))}</div>`).join('')}</div></div>` : '';
    return `<div class="cv s4">${top}${fakta}${blok}${praxe(false)}${skola}${dole}</div>`;
  }
  return `<div class="cv">${top}${fakta}${praxe(true)}${skola}${dole}</div>`;
}

interface Text { nadpis: string; osloveni: string; vety: string[]; zaver: string }

function text(c: Udaje, j: number): Text {
  const poz = nazev(c.poz, c.rod, j);
  const p = c.p.find((x) => x.t);
  const byla = p ? nazev(p.t, c.rod, j) : '';
  const ted = !!p && !p.b;
  const m = p?.c ?? '';
  const od = datum(c.od, j);
  const hotel = c.hotel;
  const hleda = c.byt === 'hledam';
  const spoj = (a: string[], i: string) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} ${i} ${a.at(-1)}` : a[0] ?? '');
  // Jen čárky: v názvech prací už „a“ bývá.
  const u = p ? ukoly(p, j).slice(0, 3).map((x) => (j === 1 ? x : male(x))).join(', ') : '';
  const jz = spoj(znaJazyky(c).map((k) => `${j === 1 || j === 4 ? T[k][j] : T[k][j].toLowerCase()} (${c[k]})`), ['a', 'und', 'et', 'e', 'and'][j]);
  const samohlaska = /^[aeiouyéèh]/i.test(poz);
  const z = c.rod === 'z';
  const sestav = (nadpis: string, osloveni: string, vety: (string | false)[], zaver: string): Text => ({ nadpis, osloveni, vety: vety.filter((v): v is string => !!v), zaver });

  switch (j) {
    case 1: return sestav(`Bewerbung als ${poz}`, 'Guten Tag', [
      `Ich bewerbe mich als ${poz} in Ihrem Betrieb ${hotel}.`,
      p ? (ted ? `Zurzeit arbeite ich als ${byla} in ${m}.` : `Zuletzt habe ich als ${byla} in ${m} gearbeitet.`) + (u ? ` Meine Aufgaben: ${u}.` : '') : 'Ich habe noch keine Berufserfahrung und möchte diese Arbeit lernen.',
      !!jz && `Meine Sprachkenntnisse: ${jz}.`,
      `Ich bin ab ${od} verfügbar.${hleda ? ' Haben Sie eine Unterkunft für Mitarbeitende?' : ' Eine Unterkunft habe ich bereits.'}`,
      'Meinen Lebenslauf finden Sie im Anhang. Über eine Antwort freue ich mich.'], 'Freundliche Grüsse');
    case 2: return sestav(`Candidature : ${male(poz)}`, 'Bonjour,', [
      `Je vous adresse ma candidature pour le poste ${samohlaska ? 'd’' : 'de '}${male(poz)} dans votre établissement ${hotel}.`,
      p ? (ted ? `Actuellement, je travaille comme ${male(byla)} à ${m}.` : `En dernier lieu, j’ai travaillé comme ${male(byla)} à ${m}.`) + (u ? ` Mes tâches : ${u}.` : '') : 'Je n’ai pas encore d’expérience professionnelle et je souhaite apprendre ce métier.',
      !!jz && `Mes connaissances linguistiques : ${jz}.`,
      `Je suis disponible dès le ${od}.${hleda ? ' Proposez-vous un logement au personnel ?' : ' J’ai déjà un logement.'}`,
      'Vous trouverez mon CV en pièce jointe. Je me réjouis de votre réponse.'], 'Meilleures salutations');
    case 3: return sestav(`Candidatura come ${male(poz)}`, 'Buongiorno,', [
      `mi candido come ${male(poz)} presso la vostra azienda ${hotel}.`,
      p ? (ted ? `Attualmente lavoro come ${male(byla)} a ${m}.` : `In precedenza ho lavorato come ${male(byla)} a ${m}.`) + (u ? ` Le mie mansioni: ${u}.` : '') : 'Non ho ancora esperienza lavorativa e desidero imparare questo lavoro.',
      !!jz && `Le mie conoscenze linguistiche: ${jz}.`,
      `Sono disponibile dal ${od}.${hleda ? ' Offrite un alloggio al personale?' : ' Ho già un alloggio.'}`,
      'In allegato trovate il mio curriculum. Resto in attesa di una vostra risposta.'], 'Cordiali saluti');
    case 4: {
      const clen = (s: string) => (/^[aeiou]/i.test(s) ? 'an' : 'a');
      return sestav(`Application: ${male(poz)}`, 'Hello,', [
        `I would like to apply for the position of ${male(poz)} at ${hotel}.`,
        p ? (ted ? `I currently work as ${clen(byla)} ${male(byla)} in ${m}.` : `Most recently I worked as ${clen(byla)} ${male(byla)} in ${m}.`) + (u ? ` My duties: ${u}.` : '') : 'I have no work experience yet and I would like to learn this job.',
        !!jz && `My languages: ${jz}.`,
        `I am available from ${od}.${hleda ? ' Do you offer staff accommodation?' : ' I already have accommodation.'}`,
        'Please find my CV attached. I look forward to hearing from you.'], 'Kind regards');
    }
    default: return sestav(`Žádost o místo: ${male(poz)}`, 'Dobrý den,', [
      `ucházím se o místo ve vašem podniku ${hotel}. Pozice: ${male(poz)}.`,
      p ? (ted ? `Teď pracuji jako ${male(byla)}, místo: ${m}.` : `Naposledy jsem pracoval${z ? 'a' : ''} jako ${male(byla)}, místo: ${m}.`) + (u ? ` Moje práce: ${u}.` : '') : 'Pracovní zkušenosti zatím nemám a chci se tuhle práci naučit.',
      !!jz && `Jazyky: ${jz}.`,
      `Nastoupit můžu od ${od}.${hleda ? ' Máte ubytování pro zaměstnance?' : ' Ubytování mám.'}`,
      'Životopis je v příloze. Budu se těšit na odpověď.'], 'S pozdravem');
  }
}

export function dopis(c: Udaje, j: number): string {
  const d = text(c, j);
  return `<div class="cv do"><div class="odes"><div><b>${esc(c.jm)}</b><br>${esc(c.tel)}<br>${esc(c.em)}</div><div>${esc(c.hotel)}<br>${esc(c.obec)}</div></div><h4>${esc(d.nadpis)}</h4><p>${d.osloveni}</p>${d.vety.map((v) => `<p>${esc(v)}</p>`).join('')}<p class="podpis">${d.zaver}<br>${esc(c.jm)}</p></div>`;
}

const PRUVODNI = [
  ['posílám vám životopis a motivační dopis. Obojí je v příloze.', 'Budu se těšit na odpověď.'],
  ['Im Anhang finden Sie meinen Lebenslauf und mein Motivationsschreiben.', 'Über eine Antwort freue ich mich.'],
  ['Vous trouverez en pièce jointe mon CV et ma lettre de motivation.', 'Je me réjouis de votre réponse.'],
  ['in allegato trovate il mio curriculum e la mia lettera di motivazione.', 'Resto in attesa di una vostra risposta.'],
  ['Please find my CV and cover letter attached.', 'I look forward to hearing from you.'],
];

/** Text do e-mailu: předmět a tělo jako prostý text. */
export function email(c: Udaje, j: number): { predmet: string; telo: string } {
  const d = text(c, j);
  return { predmet: `${d.nadpis}, ${c.jm}`, telo: [d.osloveni, ...PRUVODNI[j], `${d.zaver}\n${c.jm}\n${c.tel}`].join('\n\n') };
}

const SOUBOR = { cv: ['Zivotopis', 'Lebenslauf', 'CV', 'Curriculum', 'CV'], do: ['Dopis', 'Motivationsschreiben', 'Lettre', 'Lettera', 'Cover-letter'] };
export const jmenoSouboru = (c: Udaje, co: 'cv' | 'do', j: number) =>
  `${[SOUBOR[co][j], ...c.jm.normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/)].join('-').replace(/[^A-Za-z0-9-]/g, '')}.pdf`;
