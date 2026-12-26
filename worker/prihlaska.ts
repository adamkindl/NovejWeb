// Platba za Přihlášku na počkání přes Stripe Checkout.
// 1) POST /api/prihlaska/platba: vytvoří platbu a vrátí adresu platební stránky Stripe. Kartu my nikdy nevidíme.
// 2) GET /api/prihlaska/overit?s=…: po návratu ověří přímo u Stripe, že je zaplaceno a že přístup ještě platí.
// 3) POST /api/prihlaska/stripe: zpráva od Stripe o zaplacení. Pošle zákazníkovi e-mail s odkazem a potvrzením smlouvy.
// Nikde nic neukládáme: kdo zaplatil, ví Stripe. Životopis zůstává v prohlížeči zákazníka a sem se neposílá.
// Tajné proměnné v Cloudflare: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET (a BREVO_* z worker/signup.ts).
import { CENA, DNI, PODMINKY_OD, prodejOtevren, prodejce } from '../src/data/prodej';
import { brevo, parseSender, type SignupEnv } from './signup';

export interface PlatbaEnv extends SignupEnv {
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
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
  payment_intent?: { latest_charge?: { refunded?: boolean; created?: number } | null } | null;
}

const PRODUKT = 'prihlaska';
const DEN = 86400;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

const otevreno = (env: PlatbaEnv) => !!env.STRIPE_SECRET_KEY && (prodejOtevren || env.PRODEJ_TEST === '1');

function stripe(env: PlatbaEnv, path: string, body?: URLSearchParams): Promise<Response> {
  return fetch(`${env.STRIPE_BASE_URL || 'https://api.stripe.com'}/v1${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` },
    body,
  });
}

async function platba(request: Request, env: PlatbaEnv): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'method' }, 405);
  const self = new URL(request.url).origin;
  if (request.headers.get('Origin') !== self) return json({ error: 'origin' }, 403);
  if (!otevreno(env)) return json({ error: 'zavreno' }, 503);
  if (env.SIGNUP_LIMITER) {
    const ip = request.headers.get('CF-Connecting-IP') ?? 'local';
    if (!(await env.SIGNUP_LIMITER.limit({ key: `platba:${ip}` })).success) return json({ error: 'rate_limited' }, 429);
  }
  const souhlas = (await request.json().catch(() => null)) as { podminky?: unknown; hned?: unknown } | null;
  if (souhlas?.podminky !== true || souhlas?.hned !== true) return json({ error: 'souhlas' }, 400);

  // Cena se bere jen odsud, prohlížeč ji nemůže změnit.
  const res = await stripe(env, '/checkout/sessions', new URLSearchParams({
    mode: 'payment',
    locale: 'cs',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'czk',
    'line_items[0][price_data][unit_amount]': String(CENA * 100),
    'line_items[0][price_data][product_data][name]': 'Přihláška na počkání',
    'line_items[0][price_data][product_data][description]': `Životopis a dopis v pěti jazycích, ${DNI} dní na úpravy.`,
    'metadata[produkt]': PRODUKT,
    'metadata[podminky]': PODMINKY_OD,
    'metadata[souhlas_hned]': 'ano',
    success_url: `${self}/prihlaska/?s={CHECKOUT_SESSION_ID}`,
    cancel_url: `${self}/prihlaska/#nahled`,
  }));
  if (!res.ok) {
    console.error('stripe platba', res.status, (await res.text()).slice(0, 300));
    return json({ error: 'upstream' }, 502);
  }
  return json({ url: ((await res.json()) as Platba).url });
}

/** Dokdy platí přístup (v sekundách), nebo null, když není zaplaceno nebo se peníze vrátily. */
function pristup(p: Platba): number | null {
  if (p.metadata?.produkt !== PRODUKT || p.payment_status !== 'paid') return null;
  const naklad = p.payment_intent?.latest_charge;
  if (naklad?.refunded) return null;
  return (naklad?.created ?? p.created) + DNI * DEN;
}

async function overit(request: Request, env: PlatbaEnv): Promise<Response> {
  if (!env.STRIPE_SECRET_KEY) return json({ error: 'zavreno' }, 503);
  const s = new URL(request.url).searchParams.get('s') ?? '';
  if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(s)) return json({ ok: false, duvod: 'odkaz' });
  const res = await stripe(env, `/checkout/sessions/${s}?expand[]=payment_intent.latest_charge`);
  if (res.status === 404) return json({ ok: false, duvod: 'odkaz' });
  if (!res.ok) return json({ error: 'upstream' }, 502);
  const konec = pristup((await res.json()) as Platba);
  if (!konec) return json({ ok: false, duvod: 'nezaplaceno' });
  if (konec * 1000 < Date.now()) return json({ ok: false, duvod: 'konec' });
  return json({ ok: true, do: konec });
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

async function zprava(request: Request, env: PlatbaEnv): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'method' }, 405);
  if (!env.STRIPE_WEBHOOK_SECRET) return json({ error: 'zavreno' }, 503);
  const telo = await request.text();
  if (!(await podpisSedi(telo, request.headers.get('Stripe-Signature') ?? '', env.STRIPE_WEBHOOK_SECRET))) return json({ error: 'podpis' }, 400);
  const udalost = JSON.parse(telo) as { type: string; data: { object: Platba } };
  const p = udalost.data.object;
  if (!['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(udalost.type) || !pristup(p)) return json({ ok: true });
  const komu = p.customer_details?.email;
  if (!komu || !env.BREVO_API_KEY || !env.BREVO_SENDER) {
    // Stripe to při chybě zkouší znovu, takže se e-mail po doplnění klíče ještě pošle.
    console.error('prihlaska: e-mail nejde poslat');
    return json({ error: 'email' }, 500);
  }
  const origin = new URL(request.url).origin;
  const odkaz = `${origin}/prihlaska/?s=${p.id}`;
  const konec = new Date(pristup(p)! * 1000).toLocaleDateString('cs-CZ', { timeZone: 'Europe/Prague' });
  const radky = [
    `Odkaz platí do ${konec}. Do té doby můžeš dokumenty upravovat a psát dalším hotelům.`,
    'Vyplněné údaje zůstaly v prohlížeči, kde jsi je psal. Odkaz proto otevři na stejném zařízení, jinde je vyplníš znovu.',
  ];
  const smlouva = [
    `Koupil sis Přihlášku na počkání za ${CENA} Kč. Je to jedna platba, nic se samo neprodlouží.`,
    'Souhlasil jsi, že chceš obsah hned, a vzal jsi na vědomí, že tím ztrácíš právo odstoupit od smlouvy do 14 dnů.',
    `Prodává ${prodejce.jmeno}, IČO ${prodejce.ico}, ${prodejce.sidlo}, telefon ${prodejce.telefon}, ${prodejce.email}.`,
    `Obchodní podmínky: ${origin}/obchodni-podminky/`,
    `Když něco nefunguje, napiš na ${prodejce.email}.`,
  ];
  const odst = (a: string[], styl: string) => a.map((x) => `<p style="margin:0 0 12px;${styl}">${x}</p>`).join('');
  const res = await brevo(env, '/smtp/email', {
    sender: parseSender(env.BREVO_SENDER),
    to: [{ email: komu }],
    subject: 'Tvoje přihláška do Švýcarska',
    htmlContent: `<!doctype html><html lang="cs"><body style="margin:0;background:#f5f8fc;font-family:Arial,Helvetica,sans-serif;color:#021325"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden"><tr><td style="background:#021325;padding:20px 28px;color:#ffffff;font-size:22px;font-weight:bold">Wayvya</td></tr><tr><td style="padding:28px"><h1 style="margin:0 0 12px;font-size:23px;line-height:1.3">Máš zaplaceno</h1>${odst(radky, 'font-size:16px;line-height:1.6;color:#565d66')}<p style="margin:20px 0 4px"><a href="${odkaz}" style="display:inline-block;background:#021325;color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:13px 26px;border-radius:999px">Otevřít přihlášku</a></p></td></tr><tr><td style="padding:20px 28px 16px;border-top:1px solid #d9dde2">${odst(smlouva, 'font-size:13px;line-height:1.6;color:#565d66')}</td></tr></table></td></tr></table></body></html>`,
    textContent: ['Máš zaplaceno.', ...radky, odkaz, ...smlouva].join('\n\n'),
    tags: ['prihlaska'],
  }, env.BREVO_BASE_URL);
  if (!res.ok) {
    console.error('brevo prihlaska', res.status, (await res.text()).slice(0, 300));
    return json({ error: 'email' }, 500);
  }
  return json({ ok: true });
}

export async function prihlaska(request: Request, env: PlatbaEnv): Promise<Response> {
  try {
    switch (new URL(request.url).pathname) {
      case '/api/prihlaska/platba': return await platba(request, env);
      case '/api/prihlaska/overit': return await overit(request, env);
      case '/api/prihlaska/stripe': return await zprava(request, env);
      default: return json({ error: 'not_found' }, 404);
    }
  } catch (err) {
    console.error('prihlaska', err);
    return json({ error: 'upstream' }, 502);
  }
}
