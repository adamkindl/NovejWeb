// Cloudflare Worker: statický web (Astro, složka dist) + endpoint AI asistenta /api/ask.
// Asistent odpovídá jen z obsahu webu (/znalosti.json) a vrací odkazy na zdroje (citace).
// Klíč ANTHROPIC_API_KEY je tajná proměnná v Cloudflare, nikdy v kódu.
import Anthropic from '@anthropic-ai/sdk';
import { DurableObject } from 'cloudflare:workers';

interface Env {
  ASSETS: Fetcher;
  ANTHROPIC_API_KEY?: string;
  /** Jen pro místní testy (mock serveru). V produkci nenastavovat. */
  ANTHROPIC_BASE_URL?: string;
  ASK_LIMITER?: RateLimit;
  ASK_QUOTA?: DurableObjectNamespace<AskQuota>;
  /** Volitelně přepíše denní limit otázek (výchozí DAILY_LIMIT). */
  ASK_DAILY_LIMIT?: string;
}

interface Doc { title: string; url: string; text: string }

// Haiku stačí na krátké odpovědi z textů webu a je asi 50× levnější než Opus.
const MODEL = 'claude-haiku-5-5';
const MAX_QUESTION = 500;
/** Kolik otázek denně smí položit jeden člověk (podle IP adresy). */
const DAILY_LIMIT = 20;

/**
 * Denní počítadlo otázek pro jednoho člověka. Každá IP adresa (jen jako otisk SHA-256) má svou instanci.
 * Ukládá jen dnešní datum a počet; další den se počítá od nuly.
 */
export class AskQuota extends DurableObject {
  async hit(limit: number): Promise<{ ok: boolean; left: number }> {
    const today = new Date().toISOString().slice(0, 10);
    const saved = (await this.ctx.storage.get<{ day: string; count: number }>('q')) ?? { day: today, count: 0 };
    const count = saved.day === today ? saved.count : 0;
    if (count >= limit) return { ok: false, left: 0 };
    await this.ctx.storage.put('q', { day: today, count: count + 1 });
    return { ok: true, left: limit - count - 1 };
  }
}

async function ipKey(ip: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`wayvya:${ip}`));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const SYSTEM = `Jsi asistent webu Wayvya pro Čechy, kteří jedou na sezónní práci do Švýcarska.
Odpovídáš česky a tykáš. Piš jednoduše a lidsky, jako když to vysvětluješ kamarádovi.
Pravidla odpovědi:
- NEJVÝŠ 2 krátké věty, celkem nejvýš 25 slov. Píšeš pro člověka, který o Švýcarsku nic neví.
- Jen to nejdůležitější. Žádné výčty, žádné podrobnosti, žádné zkratky úřadů (MPSV, SECO, BAG…), čísla jen když se na ně ptá.
- Nejdřív rovnou odpověď (ano / ne / kolik / co udělat). Na podrobnosti se může doptat přes navazující otázky.
- Vlastními slovy, žádné kopírování vět z dokumentů, žádné opakování, žádné úřední obraty.
- Německé názvy (Quellensteuer, Kurzaufenthaltsbewilligung…) jen když se na ně člověk ptá; jinak piš česky.
- Prostý text, žádný Markdown, žádné odkazy.
- Odpovídej jen z přiložených dokumentů webu (jsou očíslované). Nic si nedomýšlej a nevymýšlej čísla.
- Když odpověď v dokumentech není, napiš: „Tohle zatím nemáme ověřené.“ a krátce, kde si to zjistit (zaměstnavatel, region, úřad).
- Na otázky mimo práci a život na sezóně ve Švýcarsku odpověz, že s tím nepomůžeš.
Do "sources" dej čísla dokumentů, ze kterých jsi čerpal (žádné, když jsi z nich nečerpal).
Do "followups" dej 2–3 krátké navazující otázky (nejvýš 6 slov), na které umíš z dokumentů odpovědět a které člověka po téhle odpovědi asi napadnou. Piš je jeho slovy, v první osobě („Kolik stojí…“, „Kdo mi…“).

Ukázky dobrých odpovědí:
Otázka: Potřebuju povolení, když budu pracovat 4 měsíce?
Odpověď: Ano. Do 3 měsíců v roce stačí, že tě zaměstnavatel nahlásí, ale na 4 měsíce už potřebuješ povolení L.
Otázka: Co znamená Quellensteuer?
Odpověď: Je to srážková daň. Zaměstnavatel ti ji strhne rovnou z výplaty a kolik, záleží na regionu a výši mzdy.
Otázka: Jak poznám podvodnou agenturu?
Špatně (moc dlouhé): Největší varovný signál je, když po tobě agentura chce peníze, které chtít nesmí. Česká agentura nesmí nic chtít a švýcarská si smí účtovat zápisné do 45 CHF…
Dobře: Hlavně podle toho, že po tobě chce peníze předem. Česká agentura za zprostředkování práce nesmí chtít nic.
Otázka: Jaké bude počasí v Curychu?
Odpověď: S tímhle ti nepomůžu, odpovídám jen na otázky o práci a životě na sezóně ve Švýcarsku.`;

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

  // Denní limit na člověka. Počítá se až platná otázka, těsně před voláním modelu.
  let left: number | undefined;
  if (env.ASK_QUOTA) {
    const stub = env.ASK_QUOTA.get(env.ASK_QUOTA.idFromName(await ipKey(ip)));
    const limit = Number(env.ASK_DAILY_LIMIT) || DAILY_LIMIT;
    const q = await stub.hit(limit);
    if (!q.ok) return json({ error: 'daily_limit', limit }, 429);
    left = q.left;
  }

  const docs = await loadDocs(env, self);
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL || undefined, maxRetries: 1, timeout: 60_000 });

  // Dokumenty jsou vždy stejné a ve stejném pořadí, takže se ukládají do mezipaměti (levnější opakované dotazy).
  const docBlocks: Anthropic.DocumentBlockParam[] = docs.map((d, i) => ({
    type: 'document',
    source: { type: 'text', media_type: 'text/plain', data: d.text },
    title: `Dokument ${i + 1}: ${d.title}`,
    ...(i === docs.length - 1 ? { cache_control: { type: 'ephemeral' as const } } : {}),
  }));

  try {
    const msg = await client.messages.create({
      model: MODEL,
      max_tokens: 1024,
      // Bez přemýšlení: odpověď je krátké shrnutí z dokumentů, přemýšlení by jen zdražovalo.
      thinking: { type: 'disabled' },
      // Odpověď vlastními slovy + čísla použitých dokumentů. (Citace by model nutily skládat text z doslovných úryvků.)
      output_config: {
        format: {
          type: 'json_schema',
          schema: {
            type: 'object',
            properties: {
              answer: { type: 'string' },
              sources: { type: 'array', items: { type: 'integer' } },
              followups: { type: 'array', items: { type: 'string' } },
            },
            required: ['answer', 'sources', 'followups'],
            additionalProperties: false,
          },
        },
      },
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

    const raw = msg.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
    let answer = raw;
    let used: number[] = [];
    let followups: string[] = [];
    try {
      const parsed = JSON.parse(raw) as { answer?: unknown; sources?: unknown; followups?: unknown };
      answer = String(parsed.answer ?? '');
      used = Array.isArray(parsed.sources) ? parsed.sources.filter((n): n is number => Number.isInteger(n)) : [];
      followups = Array.isArray(parsed.followups)
        ? parsed.followups.filter((q): q is string => typeof q === 'string' && q.trim().length > 2).map((q) => q.trim().slice(0, 80)).slice(0, 3)
        : [];
    } catch {
      // Kdyby model neposlal JSON, ukážeme text tak, jak je.
    }
    const sources = [...new Set(used)]
      .sort((a, b) => a - b)
      .map((n) => docs[n - 1])
      .filter((d): d is Doc => !!d)
      .map((d) => ({ title: d.title, url: d.url }));
    // Pojistka: nejvýš 2 věty, i kdyby model napsal víc.
    answer = answer.trim().split(/(?<=[.!?…])\s+/).slice(0, 2).join(' ');
    if (!answer.trim()) return json({ error: 'upstream' }, 502);
    return json({ answer: answer.trim(), sources, followups, left });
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
