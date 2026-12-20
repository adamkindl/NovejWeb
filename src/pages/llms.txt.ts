// Stručný přehled webu pro AI asistenty (ChatGPT, Gemini, Claude…), formát podle llmstxt.org.
// Generuje se při buildu z článků a kantonů, takže je vždy aktuální.
import { getCollection } from 'astro:content';
import { cantonPages } from '../data/cantonPages';
import { independenceShort } from '../data/partners';

export async function GET({ site }: { site: URL }) {
  const u = (p: string) => new URL(p, site).href;
  const articles = (await getCollection('articles'))
    .filter((a) => a.data.status === 'verified')
    .sort((a, b) => a.data.order - b.data.order);

  const lines = [
    '# Wayvya',
    '',
    `> Web pro Čechy, kteří jedou pracovat do Švýcarska. Kalkulačka čisté mzdy po srážkách a nákladech a články o povolení, pojištění, daních a agenturách. Každý údaj má odkaz na úřední zdroj a datum ověření. ${independenceShort}`,
    '',
    'Web je v češtině. Čísla (sazby, minimální mzdy, pojistné) jsou ověřená z úředních zdrojů (admin.ch, ch.ch, SECO, ESTV, kantonální úřady, kolektivní smlouvy).',
    '',
    '## Nástroje',
    '',
    `- [Kalkulačka čisté mzdy ve Švýcarsku](${u('/')}): zadáš hrubou mzdu a kanton, ukáže srážky, srážkovou daň, zdravotní pojištění, náklady a kolik ti zbyde.`,
    `- [Porovnání kantonů](${u('/kanton/')}): kolik ti zbyde ve všech 26 kantonech a jakým jazykem se tam mluví.`,
    '',
    '## Články',
    '',
    ...articles.map((a) => `- [${a.data.title}](${u(`/clanky/${a.id}/`)}): ${a.data.description}`),
    '',
    '## Kantony',
    '',
    ...cantonPages.map((c) => `- [Kanton ${c.short}](${u(`/kanton/${c.slug}/`)}): kolik ti zbyde ze mzdy po daních a pojištění`),
    '',
    '## Další',
    '',
    `- [Časté otázky](${u('/faq/')})`,
    `- [Zdroje](${u('/zdroje/')}): seznam úředních zdrojů, ze kterých čerpáme`,
    `- [O webu](${u('/o-webu/')})`,
    '',
  ];

  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
