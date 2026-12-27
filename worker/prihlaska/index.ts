// Životopis do Švýcarska, adresy /api/prihlaska/…
// Dokumenty se skládají tady, ne v prohlížeči. Kdo nezaplatil, dostane náhled bez textu (dokumenty.ts).
import { prodejOtevren } from '../../src/data/prodej';
import { quota } from '../signup';
import { dopis, email, jeVzhled, ocisti, zivotopis, type Profese } from './dokumenty';
import { json, odemknout, odstoupeni, overit, platba, sha256, smi, zprava, type PlatbaEnv } from './platba';
import { nactiPraci } from './profese';
import { MAX_TEXT, klient, vypln } from './vypln';

export interface PrihlaskaEnv extends PlatbaEnv {
  ANTHROPIC_API_KEY?: string;
  ANTHROPIC_BASE_URL?: string;
}

/** Kolikrát denně jde nechat formulář vyplnit samo: jeden člověk a celý web (pojistka na cenu). */
const VYPLNIT_DENNE = 5;
const VYPLNIT_CELKEM = prodejOtevren ? 1000 : 200;

/** POST /dokument {c, j, vz, s?}: životopis, dopis a po zaplacení i text do e-mailu. */
export async function dokument(b: Record<string, unknown> | null, assets: Pick<Fetcher, 'fetch'>, cele: boolean) {
  const c = ocisti(b?.c);
  const j = b?.j;
  if (!c || !Number.isInteger(j) || (j as number) < 0 || (j as number) > 4 || !jeVzhled(b?.vz)) return null;
  const pr: Profese = new Map();
  await Promise.all([...new Set([c.poz, c.sko, ...c.p.map((x) => x.t)].filter(Boolean))].map(async (id) => {
    const p = await nactiPraci(assets, id);
    if (p) pr.set(id, p);
  }));
  const jazyk = j as number;
  return { cele, cv: zivotopis(c, jazyk, b!.vz as number, pr, cele), dopis: dopis(c, jazyk, pr, cele), ...(cele ? { email: email(c, jazyk, pr) } : {}) };
}

async function posliDokument(request: Request, env: PrihlaskaEnv): Promise<Response> {
  const b = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  let cele = false;
  let duvod: string | undefined;
  if (b?.s) {
    const v = await smi(env, b.s, String((b.c as { nar?: unknown } | undefined)?.nar ?? ''));
    cele = v === 'ok';
    if (!cele) duvod = v;
  }
  const d = await dokument(b, env.ASSETS, cele);
  return d ? json({ ...d, duvod }) : json({ error: 'bad_request' }, 400);
}

/** GET /profese?id=…: české názvy úkolů k profesi, ať je z čeho vybírat. */
async function ukoly(request: Request, env: PrihlaskaEnv): Promise<Response> {
  const p = await nactiPraci(env.ASSETS, new URL(request.url).searchParams.get('id') ?? '');
  if (!p) return json({ error: 'not_found' }, 404);
  return new Response(JSON.stringify({ kde: p.kde, u: p.u.map((x) => x[0]) }), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=86400' } });
}

async function samo(request: Request, env: PrihlaskaEnv): Promise<Response> {
  if (!env.ANTHROPIC_API_KEY) return json({ error: 'not_configured' }, 503);
  const b = (await request.json().catch(() => null)) as { text?: unknown } | null;
  const text = typeof b?.text === 'string' ? b.text.trim() : '';
  if (text.length < 20 || text.length > MAX_TEXT) return json({ error: 'delka' }, 400);
  const ip = request.headers.get('CF-Connecting-IP') ?? 'local';
  if (!(await quota(env, `vypln:${await sha256(`wayvya:${ip}`)}`, VYPLNIT_DENNE)) || !(await quota(env, 'vypln-celkem', VYPLNIT_CELKEM))) return json({ error: 'daily_limit' }, 429);
  return json({ c: await vypln(text, env.ASSETS, klient(env)) });
}

type Obsluha = (request: Request, env: PrihlaskaEnv) => Promise<Response>;
const ADRESY: Record<string, ['GET' | 'POST', Obsluha]> = {
  dokument: ['POST', posliDokument],
  profese: ['GET', ukoly],
  vypln: ['POST', samo],
  platba: ['POST', platba],
  overit: ['GET', overit],
  odemknout: ['POST', odemknout],
  odstoupeni: ['POST', odstoupeni],
  stripe: ['POST', zprava],
};

export async function prihlaska(request: Request, env: PrihlaskaEnv): Promise<Response> {
  const url = new URL(request.url);
  const adresa = url.pathname.slice('/api/prihlaska/'.length);
  if (!Object.hasOwn(ADRESY, adresa)) return json({ error: 'not_found' }, 404);
  const [metoda, obsluha] = ADRESY[adresa];
  if (request.method !== metoda) return json({ error: 'method' }, 405);
  // Jen z našeho webu. Zpráva od Stripe má místo toho podpis.
  if (metoda === 'POST' && adresa !== 'stripe' && request.headers.get('Origin') !== url.origin) return json({ error: 'origin' }, 403);
  try {
    return await obsluha(request, env);
  } catch (err) {
    // Jen druh chyby, text by mohl obsahovat údaje zákazníka.
    console.error('prihlaska', adresa, err instanceof Error && !(err instanceof SyntaxError) ? err.message.slice(0, 120) : 'neplatná data');
    return json({ error: 'upstream' }, 502);
  }
}
