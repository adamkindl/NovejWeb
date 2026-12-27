// Platba za Životopis do Švýcarska přes Stripe Checkout, odemknutí dokumentů a odstoupení od smlouvy.
// Kartu nikdy nevidíme a kdo zaplatil, se ověřuje přímo u Stripe. Vyplněné údaje k platbě nepatří a Stripe je nedostane.
// Tajné proměnné v Cloudflare: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET (a BREVO_* z worker/signup.ts).
import { CENA, DNI, PODMINKY_OD, prodejOtevren, prodejce } from '../../src/data/prodej';
import { podminky } from '../../src/data/podminky';
import { EMAIL_RE, brevo, parseSender, quota, type SignupEnv } from '../signup';
import { esc } from './dokumenty';
import type { Nakup, Zaznam } from './nakup';

export interface PlatbaEnv extends SignupEnv {
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  NAKUP?: DurableObjectNamespace<Nakup>;
  /** Jen pro místní testy (mock serveru). V produkci nenastavovat. */
  STRIPE_BASE_URL?: string;
  BREVO_BASE_URL?: string;
  PRODEJ_TEST?: string;
}

interface Platba {
  id: string;
  url?: string;
  created: number;
  payment_status: string;
  metadata?: Record<string, string>;
  customer_details?: { email?: string | null } | null;
  payment_intent?: { id?: string; latest_charge?: { refunded?: boolean; created?: number } | null } | null;
}

const PRODUKT = 'prihlaska';
const DEN = 86_400_000;
/** Jak často se u odemčeného nákupu znovu ptáme Stripe, jestli se peníze nevrátily. */
const OVERENI_PLATI = 600_000;
const LHUTA_ODSTOUPENI = 14;

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

const otevreno = (env: PlatbaEnv) => !!env.STRIPE_SECRET_KEY && !!env.NAKUP && (prodejOtevren || env.PRODEJ_TEST === '1');
const zaznam = (env: PlatbaEnv, s: string) => env.NAKUP!.get(env.NAKUP!.idFromName(s));
const jeCislo = (s: unknown): s is string => typeof s === 'string' && /^cs_[A-Za-z0-9_]{10,200}$/.test(s);
const cas = (ms: number) => new Date(ms).toLocaleString('cs-CZ', { timeZone: 'Europe/Prague', dateStyle: 'long', timeStyle: 'short' });
const den = (ms: number) => new Date(ms).toLocaleDateString('cs-CZ', { timeZone: 'Europe/Prague' });

export async function sha256(text: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const otisk = (s: string, narozen: string) => sha256(`${s}:${narozen}`);

function stripe(env: PlatbaEnv, path: string, body?: URLSearchParams, klic?: string): Promise<Response> {
  return fetch(`${env.STRIPE_BASE_URL || 'https://api.stripe.com'}/v1${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, ...(klic ? { 'Idempotency-Key': klic } : {}) },
    body,
  });
}

/** Je číslo platby platné, zaplacené, nevrácené a přístup ještě běží? */
type Overeni = { ok: true; konec: number; zaplaceno: number; email: string; pi: string } | { ok: false; duvod: 'odkaz' | 'nezaplaceno' | 'konec' };
function posud(p: Platba): Overeni {
  if (p.metadata?.produkt !== PRODUKT || p.payment_status !== 'paid') return { ok: false, duvod: 'nezaplaceno' };
  const naklad = p.payment_intent?.latest_charge;
  if (naklad?.refunded) return { ok: false, duvod: 'nezaplaceno' };
  const zaplaceno = (naklad?.created ?? p.created) * 1000;
  const konec = zaplaceno + DNI * DEN;
  if (konec < Date.now()) return { ok: false, duvod: 'konec' };
  return { ok: true, konec, zaplaceno, email: p.customer_details?.email ?? '', pi: p.payment_intent?.id ?? '' };
}
async function overeni(env: PlatbaEnv, s: unknown): Promise<Overeni> {
  if (!jeCislo(s)) return { ok: false, duvod: 'odkaz' };
  const res = await stripe(env, `/checkout/sessions/${s}?expand[]=payment_intent.latest_charge`);
  if (res.status === 404) return { ok: false, duvod: 'odkaz' };
  if (!res.ok) throw new Error(`stripe ${res.status}`);
  return posud((await res.json()) as Platba);
}

/* ---------- e-maily ---------- */

function posli(env: PlatbaEnv, komu: string, predmet: string, nadpis: string, radky: string[], odkaz?: [string, string], drobne: string[] = []): Promise<Response> {
  const odst = (a: string[], styl: string) => a.map((x) => `<p style="margin:0 0 12px;${styl}">${esc(x)}</p>`).join('');
  return brevo(env, '/smtp/email', {
    sender: parseSender(env.BREVO_SENDER!),
    to: [{ email: komu }],
    replyTo: { email: prodejce.email },
    subject: predmet,
    htmlContent: `<!doctype html><html lang="cs"><body style="margin:0;background:#f5f8fc;font-family:Arial,Helvetica,sans-serif;color:#021325"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden"><tr><td style="background:#021325;padding:20px 28px;color:#ffffff;font-size:22px;font-weight:bold">Wayvya</td></tr><tr><td style="padding:28px"><h1 style="margin:0 0 12px;font-size:23px;line-height:1.3">${esc(nadpis)}</h1>${odst(radky, 'font-size:16px;line-height:1.6;color:#565d66')}${odkaz ? `<p style="margin:20px 0 4px"><a href="${esc(odkaz[1])}" style="display:inline-block;background:#021325;color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:13px 26px;border-radius:999px">${esc(odkaz[0])}</a></p>` : ''}</td></tr>${drobne.length ? `<tr><td style="padding:20px 28px 16px;border-top:1px solid #d9dde2">${odst(drobne, 'font-size:13px;line-height:1.6;color:#565d66')}</td></tr>` : ''}</table></td></tr></table></body></html>`,
    textContent: [nadpis, ...radky, ...(odkaz ? [odkaz[1]] : []), ...drobne].join('\n\n'),
    tags: ['prihlaska'],
  }, env.BREVO_BASE_URL);
}
/** Pošle e-mail a řekne, jestli odešel. Chyba se jen zapíše do logu. */
async function posliJiste(env: PlatbaEnv, ...a: Parameters<typeof posli> extends [PlatbaEnv, ...infer R] ? R : never): Promise<boolean> {
  if (!env.BREVO_API_KEY || !env.BREVO_SENDER || !a[0]) {
    console.error('prihlaska: e-mail nejde poslat');
    return false;
  }
  try {
    const r = await posli(env, ...a);
    if (!r.ok) console.error('brevo prihlaska', r.status, (await r.text()).slice(0, 300));
    return r.ok;
  } catch (err) {
    console.error('brevo prihlaska', err);
    return false;
  }
}
const celePodminky = () => podminky.flatMap((x) => [`${x.nadpis}: ${x.text[0]}`, ...x.text.slice(1)]);

/* ---------- adresy ---------- */

/** POST /platba: vytvoří platbu a vrátí adresu platební stránky Stripe. */
export async function platba(request: Request, env: PlatbaEnv): Promise<Response> {
  const self = new URL(request.url).origin;
  if (!otevreno(env)) return json({ error: 'zavreno' }, 503);
  if (env.SIGNUP_LIMITER) {
    const ip = request.headers.get('CF-Connecting-IP') ?? 'local';
    if (!(await env.SIGNUP_LIMITER.limit({ key: `platba:${ip}` })).success) return json({ error: 'rate_limited' }, 429);
  }
  const souhlas = (await request.json().catch(() => null)) as { podminky?: unknown } | null;
  if (souhlas?.podminky !== true) return json({ error: 'souhlas' }, 400);

  // Cena se bere jen odsud, prohlížeč ji nemůže změnit.
  const res = await stripe(env, '/checkout/sessions', new URLSearchParams({
    mode: 'payment',
    locale: 'cs',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'czk',
    'line_items[0][price_data][unit_amount]': String(CENA * 100),
    'line_items[0][price_data][product_data][name]': 'Životopis do Švýcarska',
    'line_items[0][price_data][product_data][description]': `Životopis a dopis v pěti jazycích pro jednu osobu, ${DNI} dní na úpravy.`,
    'metadata[produkt]': PRODUKT,
    'metadata[podminky]': PODMINKY_OD,
    success_url: `${self}/zivotopis/vyplnit/?s={CHECKOUT_SESSION_ID}`,
    cancel_url: `${self}/zivotopis/vyplnit/#nahled`,
  }));
  if (!res.ok) {
    console.error('stripe platba', res.status, (await res.text()).slice(0, 300));
    return json({ error: 'upstream' }, 502);
  }
  return json({ url: ((await res.json()) as Platba).url });
}

/** GET /overit?s=…: po návratu z platby nebo z odkazu v e-mailu. */
export async function overit(request: Request, env: PlatbaEnv): Promise<Response> {
  if (!env.STRIPE_SECRET_KEY || !env.NAKUP) return json({ error: 'zavreno' }, 503);
  const s = new URL(request.url).searchParams.get('s');
  const o = await overeni(env, s);
  if (!o.ok) return json(o);
  const z = await zaznam(env, s!).stav();
  if (z.odstoupeno) return json({ ok: false, duvod: 'odstoupeno' });
  return json({ ok: true, do: Math.floor(o.konec / 1000), odemceno: !!z.odemceno });
}

/** POST /odemknout {s, nar, souhlas}: zákazník souhlasí s okamžitým dodáním, nákup se přiřadí jedné osobě. */
export async function odemknout(request: Request, env: PlatbaEnv): Promise<Response> {
  if (!env.STRIPE_SECRET_KEY || !env.NAKUP) return json({ error: 'zavreno' }, 503);
  const b = (await request.json().catch(() => null)) as { s?: unknown; nar?: unknown; souhlas?: unknown } | null;
  if (b?.souhlas !== true || typeof b.nar !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(b.nar)) return json({ error: 'souhlas' }, 400);
  const o = await overeni(env, b.s);
  if (!o.ok) return json(o);
  const s = b.s as string;
  const stub = zaznam(env, s);
  const v = await stub.odemkni(await otisk(s, b.nar), o.konec);
  if (v === 'jina_osoba' || v === 'odstoupeno') return json({ ok: false, duvod: v });
  if (v === 'ok') {
    const odeslo = await posliJiste(env, o.email, 'Dokumenty jsou odemčené', 'Dokumenty jsou odemčené', [
      `${cas(Date.now())} proběhlo s tvým souhlasem odemknutí Životopisu do Švýcarska. Hotové dokumenty máš hned k dispozici.`,
      'Potvrzujeme tvůj výslovný souhlas s dodáním před koncem lhůty pro odstoupení i to, že víš, že tím právo odstoupit od smlouvy do 14 dnů zaniklo.',
      `Upravovat a stahovat můžeš do ${den(o.konec)}.`,
    ], ['Otevřít životopis', `${new URL(request.url).origin}/zivotopis/vyplnit/?s=${s}`]);
    if (odeslo) await stub.uprav({ potvrzeno: true });
  }
  return json({ ok: true, do: Math.floor(o.konec / 1000) });
}

/** Smí tahle platba dostat hotové dokumenty pro tuhle osobu? */
export async function smi(env: PlatbaEnv, s: unknown, narozen: string): Promise<'ok' | 'odkaz' | 'nezaplaceno' | 'konec' | 'zamceno' | 'jina_osoba' | 'odstoupeno'> {
  if (!env.STRIPE_SECRET_KEY || !env.NAKUP || !jeCislo(s)) return 'odkaz';
  const stub = zaznam(env, s);
  const z: Zaznam = await stub.stav();
  if (z.odstoupeno) return 'odstoupeno';
  if (!z.odemceno || !z.osoba) return 'zamceno';
  if (z.osoba !== (await otisk(s, narozen))) return 'jina_osoba';
  if (Date.now() - (z.overeno ?? 0) > OVERENI_PLATI) {
    const o = await overeni(env, s);
    if (!o.ok) return o.duvod;
    await stub.uprav({ overeno: Date.now() });
  }
  return 'ok';
}

/** POST /odstoupeni {s, jmeno, email, zprava}: funkce pro odstoupení od smlouvy podle § 1830a občanského zákoníku. */
export async function odstoupeni(request: Request, env: PlatbaEnv): Promise<Response> {
  // Dokud se neprodává, není od čeho odstoupit a nikdo cizí přes nás nemůže rozesílat potvrzení.
  if (!prodejOtevren && env.PRODEJ_TEST !== '1') return json({ error: 'zavreno' }, 503);
  const b = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const t = (k: string, max: number) => (typeof b?.[k] === 'string' ? (b[k] as string).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max) : '');
  const jmeno = t('jmeno', 80);
  const email = t('email', 100);
  const objednavka = t('s', 220);
  if (!jmeno || !EMAIL_RE.test(email)) return json({ error: 'udaje' }, 400);
  const ip = request.headers.get('CF-Connecting-IP') ?? 'local';
  if (!(await quota(env, `odst-ip:${await sha256(ip)}`, 10)) || !(await quota(env, `odst:${await sha256(email.toLowerCase())}`, 3))) return json({ error: 'rate_limited' }, 429);

  const ted = Date.now();
  const o = env.STRIPE_SECRET_KEY && env.NAKUP && jeCislo(objednavka) ? await overeni(env, objednavka) : null;
  let vysledek: 'vraceno' | 'prijato' | 'odemceno' = 'prijato';
  if (o?.ok && ted - o.zaplaceno <= (LHUTA_ODSTOUPENI + 1) * DEN) {
    const v = await zaznam(env, objednavka).odstup();
    if (v === 'odemceno') vysledek = 'odemceno';
    else {
      const r = await stripe(env, '/refunds', new URLSearchParams({ payment_intent: o.pi }), `odstoupeni-${objednavka}`);
      if (r.ok) vysledek = 'vraceno';
      else console.error('stripe refund', r.status, (await r.text()).slice(0, 300));
    }
  }

  const obsah = [`Jméno: ${jmeno}`, `Smlouva: Životopis do Švýcarska${objednavka ? `, objednávka ${objednavka}` : ''}`, `E-mail pro potvrzení: ${email}`, 'Prohlášení: Odstupuji od smlouvy.', `Přijato: ${cas(ted)}`];
  const dal = {
    vraceno: 'Peníze posíláme zpátky stejným způsobem, jakým přišly. Na účtu bývají do několika pracovních dnů, nejpozději do 14 dnů.',
    prijato: 'Nákup dohledáme a ozveme se ti na tenhle e-mail. Peníze vrátíme nejpozději do 14 dnů od odstoupení.',
    odemceno: 'Dokumenty už ale byly s tvým souhlasem odemčené, a tím právo odstoupit do 14 dnů zaniklo. Když v nich něco nefunguje, odpověz na tenhle e-mail a vyřešíme to jako reklamaci.',
  }[vysledek];
  const potvrzeno = await posliJiste(env, email, 'Potvrzení: odstoupení od smlouvy', 'Tvoje odstoupení jsme dostali', [dal], undefined, obsah);
  // Prodejce se to musí dozvědět vždycky, hlavně když vrácení nešlo udělat samo.
  const nam = await posliJiste(env, prodejce.email, `Odstoupení od smlouvy: ${vysledek}`, `Odstoupení od smlouvy: ${vysledek}`, obsah);
  if (!potvrzeno && !nam && vysledek === 'prijato') return json({ error: 'upstream' }, 502);
  return json({ ok: true, vysledek, potvrzeno, cas: cas(ted) });
}

/** Podpis zprávy od Stripe: HMAC-SHA256 z „čas.tělo“, nejvýš 5 minut starý. */
async function podpisSedi(telo: string, hlavicka: string, tajne: string): Promise<boolean> {
  const casti = hlavicka.split(',').map((x) => x.split('=') as [string, string]);
  const t = casti.find(([k]) => k === 't')?.[1] ?? '';
  if (!t || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const enc = new TextEncoder();
  const klic = await crypto.subtle.importKey('raw', enc.encode(tajne), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  for (const [k, v] of casti) {
    if (k !== 'v1' || !/^[0-9a-f]{64}$/.test(v)) continue;
    const bajty = Uint8Array.from(v.match(/../g)!, (h) => parseInt(h, 16));
    if (await crypto.subtle.verify('HMAC', klic, bajty, enc.encode(`${t}.${telo}`))) return true;
  }
  return false;
}

/** POST /stripe: zpráva o zaplacení. Zákazník dostane e-mail s odkazem a celým zněním smlouvy. */
export async function zprava(request: Request, env: PlatbaEnv): Promise<Response> {
  if (!env.STRIPE_WEBHOOK_SECRET || !env.NAKUP) return json({ error: 'zavreno' }, 503);
  const telo = await request.text();
  if (!(await podpisSedi(telo, request.headers.get('Stripe-Signature') ?? '', env.STRIPE_WEBHOOK_SECRET))) return json({ error: 'podpis' }, 400);
  const udalost = JSON.parse(telo) as { type: string; data: { object: Platba } };
  const p = udalost.data.object;
  if (!['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(udalost.type)) return json({ ok: true });
  const o = posud(p);
  if (!o.ok) return json({ ok: true });
  const stub = zaznam(env, p.id);
  if ((await stub.stav()).smlouva) return json({ ok: true });
  const origin = new URL(request.url).origin;
  const odeslo = await posliJiste(env, o.email, 'Tvůj životopis do Švýcarska', 'Máš zaplaceno', [
    `Otevři odkaz a dokumenty odemkni. Upravovat a stahovat je můžeš do ${den(o.konec)}.`,
    'Vyplněné údaje zůstaly v prohlížeči, kde vznikly. Odkaz proto otevři na stejném zařízení. Po odemknutí si tam můžeš zkopírovat jiný odkaz, který je přenese třeba do počítače.',
  ], ['Otevřít životopis', `${origin}/zivotopis/vyplnit/?s=${p.id}`], [
    `Potvrzení o nákupu ze dne ${den(o.zaplaceno)}: Životopis do Švýcarska, 1 kus, ${CENA} Kč, zaplaceno kartou. Číslo objednávky ${p.id}.`,
    `Odstoupit od smlouvy: ${origin}/odstoupeni/?s=${p.id}`,
    ...celePodminky(),
  ]);
  // Při chybě to Stripe zkouší znovu, takže se e-mail po doplnění klíče ještě pošle.
  if (!odeslo) return json({ error: 'email' }, 500);
  await stub.uprav({ smlouva: true });
  return json({ ok: true });
}
