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

interface Doc { title: string; url: string; text: string }

const fmt = (n: number) => n.toLocaleString('cs-CZ');

export async function GET() {
  const docs: Doc[] = [];

  const articles = (await getCollection('articles')).sort((a, b) => a.data.order - b.data.order);
  for (const a of articles) {
    const note = a.data.status === 'review' ? '\n\n(Pracovní verze: část tvrzení ještě čeká na kontrolu.)' : '';
    docs.push({ title: a.data.title, url: `/clanky/${a.id}/`, text: `${a.data.description}\n\n${a.body ?? ''}${note}` });
  }

  const lines: string[] = [];
  lines.push(`Ověřené sazby (rok ${withholdingTax.year}):`);
  for (const i of verifiedItems) lines.push(`- ${i.label}: ${fmt(i.value!)} ${i.unit}. ${i.note}`);
  lines.push('', 'Zatím neověřené nebo nepočítané položky:');
  for (const i of unverifiedItems) lines.push(`- ${i.label}: ${i.note}`);
  lines.push('', `Zdravotní pojištění: ${healthInsurance.note}`);
  lines.push('', 'Fakta:');
  for (const f of facts) lines.push(`- ${f.title}: ${f.text}`);
  lines.push('', `Do ${PERMIT_FREE_MONTHS} měsíců práce v roce stačí ohlášení. BVG se u smlouvy do ${BVG_FREE_MONTHS} měsíců nestrhává.`);
  lines.push('', `Průměrná měsíční prémie zdravotního pojištění v roce ${withholdingTax.year} podle BAG (dospělí 26+ / mladí 19–25), CHF:`);
  for (const c of cantons) {
    const adult = healthPremium(withholdingTax.year, 'adult', c.code);
    const young = healthPremium(withholdingTax.year, 'young', c.code);
    if (adult !== undefined) lines.push(`- ${c.name}: ${fmt(Math.round(adult))} / ${young !== undefined ? fmt(Math.round(young)) : '?'}`);
  }
  lines.push('', 'Srážkovou daň přesně pro konkrétní mzdu a kanton spočítá kalkulačka na webu (tarif A0 z ESTV).');
  docs.push({ title: 'Data kalkulačky a ověřené sazby', url: '/zdroje/', text: lines.join('\n') });

  const cl: string[] = [];
  for (const s of checklist) {
    cl.push(`${s.title}${s.unverified ? ' (zatím neověřené, jen „zjisti si“)' : ''}:`);
    if (s.intro) cl.push(s.intro);
    for (const it of s.items) cl.push(`- ${it.text}${it.note ? ` ${it.note}` : ''}`);
    cl.push('');
  }
  docs.push({ title: 'Checklist do Švýcarska', url: '/#checklist', text: cl.join('\n') });

  return new Response(JSON.stringify({ docs }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
