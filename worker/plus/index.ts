// Členská sekce Wayvya Plus: přihlášení odkazem z e-mailu a obsah jen pro členy (/api/plus/…).
// Kdo nemá zaplaceno, obsah ze serveru nedostane. Nepřidávat adresu, která by ho vracela bez clen().
// Do 31. 1. 2027 jde dovnitř i zkušebním odkazem /plus/#zkouska=…, v kódu je jen jeho otisk (repozitář je veřejný).
// PLUS_ZKUSEBNI: e-maily oddělené čárkou, které se dostanou dovnitř bez placení (jen majitelé webu). Nastavuje se v Cloudflaru.
import { EMAIL_RE, brevo, parseSender, quota } from '../signup';
import { esc } from '../prihlaska/dokumenty';
import { json, sha256, type PlatbaEnv } from '../prihlaska/platba';
import { PRIHLASENI_PLATI, type Clen } from './clen';
import { obsah } from './obsah';
import { papiry, udaje } from './papiry';

export interface PlusEnv extends PlatbaEnv {
  ASSETS: Fetcher;
  CLEN?: DurableObjectNamespace<Clen>;
  PLUS_ZKUSEBNI?: string;
}

const ZKOUSKA = { otisk: 'f30c678e707922389d1b811af0de84766dc3320ff866bdd664b177bc9fe4262a', konec: Date.parse('2027-02-01T00:00:00+01:00') };

const COOKIE = '__Host-plus';
const nahodne = () => [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, '0')).join('');
const otiskMailu = (email: string) => sha256(`wayvya-plus:${email}`);
const stub = (env: PlusEnv, kdo: string) => env.CLEN!.get(env.CLEN!.idFromName(kdo));
const TAJNE = /^([0-9a-f]{64})\.([0-9a-f]{64})$/;

async function zkusebni(env: PlusEnv, kdo: string): Promise<boolean> {
  const seznam = (env.PLUS_ZKUSEBNI ?? '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
  if (Date.now() < ZKOUSKA.konec && kdo === (await otiskMailu('zkouska'))) return true;
  return (await Promise.all(seznam.map(otiskMailu))).includes(kdo);
}

/** Zapíše zaplacené členství. Volat jen z ověřené zprávy od Stripe. */
export async function pridejClenstvi(env: PlusEnv, email: string, objednavka: string, dni: number): Promise<number> {
  return stub(env, await otiskMailu(email.trim().toLowerCase())).pridej(objednavka, dni);
}

function cookie(request: Request): { kdo: string; tajne: string } | null {
  const c = (request.headers.get('Cookie') ?? '').split(/;\s*/).find((x) => x.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  const m = c?.match(TAJNE);
  return m ? { kdo: m[1], tajne: m[2] } : null;
}
const nastavCookie = (hodnota: string, sekund: number) => `${COOKIE}=${hodnota}; Path=/; Max-Age=${sekund}; HttpOnly; Secure; SameSite=Lax`;

async function clen(request: Request, env: PlusEnv) {
  const c = cookie(request);
  if (!c) return { ok: false as const, duvod: 'odhlaseno' as const };
  return stub(env, c.kdo).over(await sha256(c.tajne), await zkusebni(env, c.kdo));
}

/** POST /prihlasit {email}: pošle odkaz. Odpověď je vždycky stejná, ať se nedá zjišťovat, kdo je člen. */
async function prihlasit(request: Request, env: PlusEnv, ctx: ExecutionContext): Promise<Response> {
  const b = (await request.json().catch(() => null)) as { email?: unknown } | null;
  const email = typeof b?.email === 'string' ? b.email.trim().toLowerCase() : '';
  if (!EMAIL_RE.test(email) || email.length > 200) return json({ error: 'adresa' }, 400);
  if (!env.BREVO_API_KEY || !env.BREVO_SENDER) return json({ error: 'not_configured' }, 503);
  const ip = request.headers.get('CF-Connecting-IP') ?? 'local';
  if (env.SIGNUP_LIMITER && !(await env.SIGNUP_LIMITER.limit({ key: `plus:${ip}` })).success) return json({ error: 'rate_limited' }, 429);
  if (!(await quota(env, `plus-ip:${await sha256(`wayvya:${ip}`)}`, 20))) return json({ error: 'rate_limited' }, 429);
  // Zbytek až po odpovědi: ani podle rychlosti se nepozná, jestli e-mail odešel.
  ctx.waitUntil(posliOdkaz(env, email, new URL(request.url).origin).catch((err) => console.error('plus odkaz', err instanceof Error ? err.message.slice(0, 120) : '')));
  return json({ ok: true });
}

async function posliOdkaz(env: PlusEnv, email: string, origin: string): Promise<void> {
  const kdo = await otiskMailu(email);
  const tajne = nahodne();
  if (!(await quota(env, `plus-mail:${kdo}`, 8))) return;
  if (!(await stub(env, kdo).novyOdkaz(await sha256(tajne), await zkusebni(env, kdo)))) return;
  // Tajná část je za #, takže se neposílá na server ani do záznamů návštěvnosti.
  const url = `${origin}/plus/#vstup=${kdo}.${tajne}`;
  const r = await brevo(env, '/smtp/email', {
    sender: parseSender(env.BREVO_SENDER!),
    to: [{ email }],
    subject: 'Přihlášení do Wayvya Plus',
    htmlContent: `<!doctype html><html lang="cs"><body style="margin:0;background:#f5f8fc;font-family:Arial,Helvetica,sans-serif;color:#021325"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden"><tr><td style="background:#021325;padding:20px 28px;color:#ffffff;font-size:22px;font-weight:bold">Wayvya</td></tr><tr><td style="padding:28px"><h1 style="margin:0 0 12px;font-size:23px;line-height:1.3">Přihlas se do Wayvya Plus</h1><p style="margin:0 0 20px;font-size:16px;line-height:1.6;color:#565d66">Odkaz funguje jednou a platí 30 minut. Heslo nepotřebuješ.</p><a href="${esc(url)}" style="display:inline-block;background:#021325;color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:13px 26px;border-radius:999px">Přihlásit se</a><p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#565d66">Jestli ses nepřihlašoval ty, nic nedělej. Bez odkazu se dovnitř nikdo nedostane.</p></td></tr></table></td></tr></table></body></html>`,
    textContent: `Přihlas se do Wayvya Plus. Odkaz funguje jednou a platí 30 minut.\n\n${url}\n\nJestli ses nepřihlašoval ty, nic nedělej.`,
    tags: ['plus'],
  }, env.BREVO_BASE_URL);
  if (!r.ok) console.error('brevo plus', r.status, (await r.text()).slice(0, 300));
}

/** POST /vstup {t}: odkaz z e-mailu se vymění za přihlášení. Jde až po kliknutí na stránce, protože některé schránky odkazy samy otevírají. */
async function vstup(request: Request, env: PlusEnv): Promise<Response> {
  const b = (await request.json().catch(() => null)) as { t?: unknown } | null;
  const m = typeof b?.t === 'string' ? b.t.match(TAJNE) : null;
  if (!m) return json({ ok: false, duvod: 'odkaz' });
  const tajne = nahodne();
  if (!(await stub(env, m[1]).prihlas(await sha256(m[2]), await sha256(tajne)))) return json({ ok: false, duvod: 'odkaz' });
  const r = json({ ok: true });
  r.headers.append('Set-Cookie', nastavCookie(`${m[1]}.${tajne}`, PRIHLASENI_PLATI / 1000));
  return r;
}

/** POST /zkouska {t}: zkušební odkaz pro majitele webu. */
async function zkouska(request: Request, env: PlusEnv): Promise<Response> {
  const b = (await request.json().catch(() => null)) as { t?: unknown } | null;
  if (Date.now() >= ZKOUSKA.konec || typeof b?.t !== 'string' || (await sha256(b.t)) !== ZKOUSKA.otisk) return json({ ok: false, duvod: 'odkaz' });
  const kdo = await otiskMailu('zkouska');
  const tajne = nahodne(), h = await sha256(tajne);
  await stub(env, kdo).novyOdkaz(h, true);
  await stub(env, kdo).prihlas(h, h);
  const r = json({ ok: true });
  r.headers.append('Set-Cookie', nastavCookie(`${kdo}.${tajne}`, PRIHLASENI_PLATI / 1000));
  return r;
}

/** Smí člen dostat hotový životopis pro tuhle osobu? */
export async function clenSmi(request: Request, env: PlusEnv, narozen: string): Promise<'ok' | 'clen_odhlasen' | 'clen_konec' | 'zamceno' | 'jina_osoba'> {
  if (!env.CLEN) return 'clen_odhlasen';
  const c = await clen(request, env);
  if (!c.ok) return c.duvod === 'konec' ? 'clen_konec' : 'clen_odhlasen';
  const kdo = cookie(request)!.kdo;
  if (await zkusebni(env, kdo)) return 'ok';
  const s = stub(env, kdo);
  if (await s.sediOsoba(await sha256(`${kdo}:${narozen}`))) return 'ok';
  return (await s.osoba()).ma ? 'jina_osoba' : 'zamceno';
}

async function odhlasit(request: Request, env: PlusEnv): Promise<Response> {
  const c = cookie(request);
  if (c) await stub(env, c.kdo).odhlas(await sha256(c.tajne));
  const r = json({ ok: true });
  r.headers.append('Set-Cookie', nastavCookie('', 0));
  return r;
}

/* ---------- jen pro členy ---------- */

type ProCleny = (request: Request, env: PlusEnv, konec: number) => Promise<Response>;
const PRO_CLENY: Record<string, ['GET' | 'POST', ProCleny]> = {
  obsah: ['GET', async (_r, _e, konec) => json({ ok: true, do: konec, ...obsah })],
  // Životopis v ceně. U zkušebního přístupu se osoba nehlídá, ať jde vyzkoušet víc životopisů.
  zivotopis: ['GET', async (r, env, konec) => {
    const kdo = cookie(r)!.kdo;
    return json({ ok: true, do: Math.floor((konec || Date.now() + PRIHLASENI_PLATI) / 1000), odemceno: (await zkusebni(env, kdo)) || (await stub(env, kdo).osoba()).ma });
  }],
  osoba: ['POST', async (r, env, konec) => {
    const b = (await r.json().catch(() => null)) as { nar?: unknown } | null;
    if (typeof b?.nar !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(b.nar)) return json({ error: 'udaje' }, 400);
    const kdo = cookie(r)!.kdo;
    const o = await stub(env, kdo).osoba(await sha256(`${kdo}:${b.nar}`));
    return json(o.sedi ? { ok: true, do: Math.floor(konec / 1000) } : { ok: false, duvod: 'jina_osoba' });
  }],
  papiry: ['POST', async (r) => {
    const u = udaje(await r.json().catch(() => null));
    return u ? json({ ok: true, ...papiry(u) }) : json({ error: 'udaje' }, 400);
  }],
  pojistovny: ['GET', async (r, env) => {
    const f = await env.ASSETS.fetch(new Request(new URL('/plus-data/pojistovny.json', r.url)));
    if (!f.ok) throw new Error(`pojistovny ${f.status}`);
    return new Response(f.body, { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
  }],
};

export async function plus(request: Request, env: PlusEnv, ctx: ExecutionContext): Promise<Response> {
  const url = new URL(request.url);
  const adresa = url.pathname.slice('/api/plus/'.length);
  if (!env.CLEN) return json({ error: 'not_configured' }, 503);
  if (request.method === 'POST' && request.headers.get('Origin') !== url.origin) return json({ error: 'origin' }, 403);
  try {
    if (Object.hasOwn(PRO_CLENY, adresa)) {
      const [metoda, obsluha] = PRO_CLENY[adresa];
      if (request.method !== metoda) return json({ error: 'method' }, 405);
      const c = await clen(request, env);
      return c.ok ? await obsluha(request, env, c.do) : json(c, 401);
    }
    if (!['prihlasit', 'vstup', 'zkouska', 'odhlasit'].includes(adresa)) return json({ error: 'not_found' }, 404);
    if (request.method !== 'POST') return json({ error: 'method' }, 405);
    if (adresa === 'prihlasit') return await prihlasit(request, env, ctx);
    if (adresa === 'zkouska') return await zkouska(request, env);
    return adresa === 'vstup' ? await vstup(request, env) : await odhlasit(request, env);
  } catch (err) {
    console.error('plus', adresa, err instanceof Error ? err.message.slice(0, 120) : '');
    return json({ error: 'upstream' }, 502);
  }
}
