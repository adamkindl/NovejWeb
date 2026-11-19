// Cloudflare Worker: statický web (Astro, složka dist) + endpoint AI asistenta /api/ask.
// Asistent odpovídá jen z obsahu webu (/znalosti.json) a vrací odkazy na zdroje (citace).
// Klíč ANTHROPIC_API_KEY je tajná proměnná v Cloudflare, nikdy v kódu.
import Anthropic from '@anthropic-ai/sdk';

interface Env {
  ASSETS: Fetcher;
  ANTHROPIC_API_KEY?: string;
  /** Jen pro místní testy (mock serveru). V produkci nenastavovat. */
  ANTHROPIC_BASE_URL?: string;
  ASK_LIMITER?: RateLimit;
}

interface Doc { title: string; url: string; text: string }

// Haiku stačí na krátké odpovědi z textů webu a je asi 50× levnější než Opus.
const MODEL = 'claude-haiku-5-5';
const MAX_QUESTION = 500;

const SYSTEM = `Jsi asistent webu Wayvya pro Čechy, kteří jedou na sezónní práci do Švýcarska.
Odpovídáš česky a tykáš. Piš jednoduše, jako když to vysvětluješ kamarádovi: 1–3 krátké věty, obyčejná slova, žádné úřední obraty.
Nejdřív rovnou odpověď (ano / ne / kolik / co udělat), pak nanejvýš jedna věta navíc. Bez úvodu, bez opakování otázky.
Odborné nebo německé výrazy (AHV, Quellensteuer, NBU…) vysvětli jedním obyčejným slovem. Podrobnosti nech na odkazovaném článku.
Piš prostý text bez Markdownu: žádné hvězdičky, tučné písmo, nadpisy, odrážky ani odkazy v závorkách. Zdroje ukáže web sám pod odpovědí.
Odpovídej VÝHRADNĚ z přiložených dokumentů webu. Každé tvrzení opři o citaci z dokumentů.
Když odpověď v dokumentech není, napiš jen: „Tohle zatím nemáme ověřené.“ a případně co si má člověk zjistit a kde (zaměstnavatel, region, úřad). Nic si nedomýšlej, nepoužívej znalosti mimo dokumenty a nevymýšlej čísla.
Na otázky mimo práci ve Švýcarsku odpověz, že pomáháš jen s prací a životem na sezóně ve Švýcarsku.
Nejsi právní ani daňový poradce; u konkrétních případů doporuč ověřit u zaměstnavatele nebo úřadu.`;

let docsCache: Doc[] | null = null;
async function loadDocs(env: Env, origin: string): Promise<Doc[]> {
  if (docsCache) return docsCache;
  const res = await env.ASSETS.fetch(new Request(new URL('/znalosti.json', origin)));
  if (!res.ok) throw new Error(`znalosti.json: ${res.status}`);
  docsCache = ((await res.json()) as { docs: Doc[] }).docs;
  return docsCache;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

async function ask(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'method' }, 405);
  // Jen z našeho webu, ne z cizích stránek.
  const origin = request.headers.get('Origin');
  const self = new URL(request.url).origin;
  if (origin && origin !== self) return json({ error: 'origin' }, 403);
  if (!env.ANTHROPIC_API_KEY) return json({ error: 'not_configured' }, 503);

  const ip = request.headers.get('CF-Connecting-IP') ?? 'local';
  if (env.ASK_LIMITER) {
    const { success } = await env.ASK_LIMITER.limit({ key: ip });
    if (!success) return json({ error: 'rate_limited' }, 429);
  }

  let question = '';
  try {
    question = String(((await request.json()) as { question?: unknown }).question ?? '').trim();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  if (question.length < 3 || question.length > MAX_QUESTION) return json({ error: 'bad_question' }, 400);

  const docs = await loadDocs(env, self);
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL || undefined, maxRetries: 1, timeout: 60_000 });

  // Dokumenty jsou vždy stejné a ve stejném pořadí, takže se ukládají do mezipaměti (levnější opakované dotazy).
  const docBlocks: Anthropic.DocumentBlockParam[] = docs.map((d, i) => ({
    type: 'document',
    source: { type: 'text', media_type: 'text/plain', data: d.text },
    title: d.title,
    citations: { enabled: true },
    ...(i === docs.length - 1 ? { cache_control: { type: 'ephemeral' as const } } : {}),
  }));

  try {
    const msg = await client.messages.create({
      model: MODEL,
      max_tokens: 1024,
      // Bez přemýšlení: odpověď je krátké shrnutí z dokumentů, přemýšlení by jen zdražovalo.
      thinking: { type: 'disabled' },
      system: SYSTEM,
      messages: [{ role: 'user', content: [...docBlocks, { type: 'text', text: question }] }],
    });

    // Spotřeba do logu Cloudflaru (Workers Logs). Bez textu otázky, jen čísla.
    const u = msg.usage;
    const cost =
      ((u.input_tokens ?? 0) * 0.1 +
        (u.cache_creation_input_tokens ?? 0) * 0.125 +
        (u.cache_read_input_tokens ?? 0) * 0.01 +
        (u.output_tokens ?? 0) * 0.5) /
      1_000_000;
    console.log(JSON.stringify({
      event: 'ask_usage',
      model: msg.model,
      input: u.input_tokens,
      cache_write: u.cache_creation_input_tokens,
      cache_read: u.cache_read_input_tokens,
      output: u.output_tokens,
      cost_usd: Number(cost.toFixed(5)),
    }));

    if (msg.stop_reason === 'refusal') return json({ answer: 'Na tohle ti neumím odpovědět.', sources: [] });

    let answer = '';
    const used = new Set<number>();
    for (const block of msg.content) {
      if (block.type !== 'text') continue;
      answer += block.text;
      for (const c of block.citations ?? []) {
        if ('document_index' in c && typeof c.document_index === 'number') used.add(c.document_index);
      }
    }
    const sources = [...used].sort((a, b) => a - b).map((i) => ({ title: docs[i]?.title, url: docs[i]?.url })).filter((s) => s.title);
    return json({ answer: answer.trim(), sources });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return json({ error: 'busy' }, 503);
    if (err instanceof Anthropic.APIError) {
      console.error('anthropic', err.status, err.message);
      return json({ error: 'upstream' }, 502);
    }
    console.error('ask', err);
    return json({ error: 'upstream' }, 502);
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/ask') return ask(request, env);
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
