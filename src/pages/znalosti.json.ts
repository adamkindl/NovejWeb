// Znalosti pro AI asistenta: články, ověřená data kalkulačky a checklist v jednom JSONu.
// Vzniká při buildu (statický soubor /znalosti.json) a Worker (worker/index.ts) ho posílá Claudovi.
// Asistent smí odpovídat jen z tohoto obsahu, takže sem patří jen ověřené věci z webu.
import { getCollection } from 'astro:content';
import {
  verifiedItems,
  unverifiedItems,
  healthInsurance,
  facts,
  cantons,
  healthPremium,
  withholdingTax,
  PERMIT_FREE_MONTHS,
  BVG_FREE_MONTHS,
} from '../data/calculator';
import { checklist } from '../data/checklist';
import { cantonPage, langNames } from '../data/cantonPages';
import { extraFacts, unknowns } from '../data/asistentFakta';
import { independenceShort } from '../data/partners';
import { prodejOtevren } from '../data/prodej';

interface Doc { title: string; url: string; text: string }

const fmt = (n: number) => n.toLocaleString('cs-CZ');

/** Z článku jen text: bez tlačítek, HTML značek, odkazů a hvězdiček. Asistent tak čte míň balastu. */
const clean = (md: string) =>
  md
    .replace(/<a class="a-try"[\s\S]*?<\/a>/g, '')
    .replace(/<summary>([\s\S]*?)<\/summary>/g, '## $1')
    .replace(/<[^>]+>/g, '')
    .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '$1 ($2)')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

export async function GET() {
  const docs: Doc[] = [];

  const articles = (await getCollection('articles')).sort((a, b) => a.data.order - b.data.order);
  for (const a of articles) {
    const note = a.data.status === 'review' ? '\n\n(Pracovní verze: část tvrzení ještě čeká na kontrolu.)' : '';
    const short = a.data.tldr?.length ? `Ve zkratce:\n${a.data.tldr.map((t) => `- ${t}`).join('\n')}\n\n` : '';
    const extra = extraFacts[a.id]?.length ? `\n\nDalší ověřená fakta:\n${extraFacts[a.id].map((t) => `- ${t}`).join('\n')}` : '';
    docs.push({ title: a.data.title, url: `/clanky/${a.id}/`, text: `${short}${clean(a.body ?? '')}${extra}${note}` });
  }
  // Přejmenovaný článek by jinak o fakta navíc tiše přišel.
  for (const id of Object.keys(extraFacts)) if (!articles.some((a) => a.id === id)) throw new Error(`asistentFakta.ts: článek ${id} neexistuje`);

  const lines: string[] = [];
  lines.push(`Ověřené sazby (rok ${withholdingTax.year}):`);
  for (const i of verifiedItems) lines.push(`- ${i.label}: ${fmt(i.value!)} ${i.unit}. ${i.note}`);
  lines.push('', 'Zatím neověřené nebo nepočítané položky:');
  for (const i of unverifiedItems) lines.push(`- ${i.label}: ${i.note}`);
  lines.push('', `Zdravotní pojištění: ${healthInsurance.note}`);
  lines.push('', 'Fakta:');
  for (const f of facts) lines.push(`- ${f.title}: ${f.text}`);
  lines.push('', `Do ${PERMIT_FREE_MONTHS} měsíců práce v roce stačí ohlášení. BVG se u smlouvy do ${BVG_FREE_MONTHS} měsíců nestrhává.`);
  lines.push('', 'Srážkovou daň přesně pro konkrétní mzdu a kanton spočítá kalkulačka na webu (tarif A0 z ESTV).');
  docs.push({ title: 'Data kalkulačky a ověřené sazby', url: '/zdroje/', text: lines.join('\n') });

  // Kantony: jazyk a průměrné zdravotní pojištění na jednom řádku.
  const kt = [`Kanton: úřední jazyk (hlavní první); průměrné zdravotní pojištění za měsíc v roce ${withholdingTax.year}, od 26 let / 19–25 let:`];
  for (const c of cantons) {
    const adult = healthPremium(withholdingTax.year, 'adult', c.code);
    const young = healthPremium(withholdingTax.year, 'young', c.code);
    const langs = cantonPage(c.code)!.langs.map((l) => langNames[l]).join(', ');
    kt.push(`- ${c.name}: ${langs}; ${adult !== undefined ? fmt(Math.round(adult)) : '?'} / ${young !== undefined ? fmt(Math.round(young)) : '?'} CHF`);
  }
  docs.push({ title: 'Porovnání kantonů', url: '/kanton/', text: kt.join('\n') });

  // Sekci „zjisti si“ vynecháváme: část z ní už články řeší a asistent by si protiřečil. Co opravdu nevíme, je v `unknowns`.
  const cl: string[] = [];
  for (const s of checklist.filter((x) => !x.unverified)) {
    cl.push(`${s.title}:`);
    if (s.intro) cl.push(s.intro);
    for (const it of s.items) cl.push(`- ${it.text}${it.note ? ` ${it.note}` : ''}`);
    cl.push('');
  }
  docs.push({ title: 'Checklist do Švýcarska', url: '/#checklist', text: cl.join('\n').trim() });

  docs.push({
    title: 'Životopis do Švýcarska',
    url: '/zivotopis/',
    text: [
      'Na stránce Životopis napíšeš o sobě česky pár vět a systém z nich složí životopis a motivační dopis pro švýcarskou firmu.',
      'Dokumenty umí německy, francouzsky, italsky, anglicky a česky. Na výběr je pět šablon. Fotka je možná, povinná není.',
      'Vyplnění a náhled jsou zdarma. V náhledu je místo části textu šedá linka.',
      ...(prodejOtevren ? ['Hotové dokumenty jsou placené, cena je na stránce.'] : ['Hotové dokumenty se zatím nedají koupit ani stáhnout, otevřeme to v roce 2027.']),
      'Práci nezprostředkováváme, firmě píšeš ty.',
    ].join('\n'),
  });

  docs.push({
    title: 'O webu Wayvya',
    url: '/o-webu/',
    text: [
      `Wayvya je web pro Čechy, kteří jedou pracovat do Švýcarska. ${independenceShort} Práci nezprostředkováváme.`,
      'Kalkulačka na úvodní stránce spočítá, kolik ti zbyde po srážkách a nákladech ve všech 26 kantonech.',
      'PDF checklist je zdarma. Na úvodní stránce necháš e-mail a přijde ti.',
      'Kontakt: info@wayvya.cz.',
      '',
      'Co zatím nemáme ověřené:',
      ...unknowns.map((t) => `- ${t}`),
    ].join('\n'),
  });

  return new Response(JSON.stringify({ docs }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
