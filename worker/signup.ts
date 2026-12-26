// E-mail s checklistem. Formulář na úvodní stránce posílá adresu sem (/api/signup).
// 1) Hned pošleme e-mail s PDF v příloze (přes Brevo API). Člověk o checklist požádal, nic dalšího nepotvrzuje.
// 2) V tom samém e-mailu je odkaz „Chci novinky“. Do seznamu pro novinky přidáme adresu až po jeho potvrzení
//    (/novinky → /api/novinky). Kdo nepotvrdí, toho nikam neukládáme.
// Klíč BREVO_API_KEY, číslo seznamu BREVO_LIST_ID a odesílatel BREVO_SENDER jsou tajné proměnné v Cloudflare.
// Dokud nejsou nastavené, formulář jde postaru rovnou do Brevo formuláře (double opt-in).

export interface SignupEnv {
  ASSETS: Fetcher;
  BREVO_API_KEY?: string;
  BREVO_LIST_ID?: string;
  /** Ověřený odesílatel v Brevo, např. „Wayvya <ahoj@wayvya.cz>“ nebo jen adresa. */
  BREVO_SENDER?: string;
  SIGNUP_LIMITER?: RateLimit;
  ASK_QUOTA?: DurableObjectNamespace<import('./index').AskQuota>;
}

const PDF_PATH = '/checklist-wayvya.pdf';
const PDF_NAME = 'Wayvya-checklist.pdf';
/** Kolik e-mailů s checklistem denně na jednu adresu a na jednu IP. Brání tomu, aby někdo zahltil cizí schránku. */
const PER_EMAIL_DAY = 2;
const PER_IP_DAY = 10;

export const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;

const ready = (env: SignupEnv) => !!(env.BREVO_API_KEY && env.BREVO_LIST_ID && env.BREVO_SENDER);

const redirect = (origin: string, path: string) => Response.redirect(new URL(path, origin).toString(), 303);

async function sha256(text: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Podpis odkazu pro novinky. Klíč je odvozený z BREVO_API_KEY, takže není potřeba další tajná proměnná. */
async function sign(email: string, env: SignupEnv): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(`wayvya-novinky:${env.BREVO_API_KEY}`),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(email));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function quota(env: SignupEnv, name: string, limit: number): Promise<boolean> {
  if (!env.ASK_QUOTA) return true;
  const stub = env.ASK_QUOTA.get(env.ASK_QUOTA.idFromName(name));
  return (await stub.hit(limit)).ok;
}

export function parseSender(raw: string): { email: string; name?: string } {
  const m = raw.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  return m ? { name: m[1] || 'Wayvya', email: m[2] } : { name: 'Wayvya', email: raw.trim() };
}

export async function brevo(env: SignupEnv, path: string, body: unknown, base = 'https://api.brevo.com/v3'): Promise<Response> {
  return fetch(`${base}${path}`, {
    method: 'POST',
    headers: { 'api-key': env.BREVO_API_KEY!, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(body),
  });
}

/** Velikost PDF do e-mailu. Při výměně public/checklist-wayvya.pdf ji uprav. */
const PDF_INFO = 'PDF · 2 strany A4 · 218 kB';

function mailHtml(confirmUrl: string, origin: string): string {
  return `<!doctype html><html lang="cs"><body style="margin:0;background:#f5f8fc;font-family:Arial,Helvetica,sans-serif;color:#021325">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f8fc;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#021325;padding:20px 28px;color:#ffffff;font-size:22px;font-weight:bold">Wayvya</td></tr>
<tr><td style="padding:28px 28px 6px">
<h1 style="margin:0 0 10px;font-size:23px;line-height:1.3">Tady je tvůj checklist</h1>
<p style="margin:0 0 20px;font-size:16px;line-height:1.6;color:#565d66">PDF máš v příloze. Vytiskni si ho a odškrtávej, co máš hotové.</p>
<a href="${origin}${PDF_PATH}" style="display:block;text-decoration:none;color:#021325;border:1px solid #d9dde2;border-radius:12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td width="56" style="padding:14px 0 14px 14px;vertical-align:middle"><div style="width:42px;height:52px;border-radius:6px;background:#021325;color:#ffffff;font-size:12px;font-weight:bold;line-height:52px;text-align:center">PDF</div></td>
<td style="padding:14px 14px 14px 12px;vertical-align:middle"><div style="font-size:15px;font-weight:bold;color:#021325">${PDF_NAME}</div><div style="margin-top:3px;font-size:13px;color:#8a929b">${PDF_INFO}</div></td>
</tr></table></a>
<p style="margin:10px 0 24px;font-size:13px;line-height:1.5;color:#8a929b">Příloha se nezobrazuje? Klikni na soubor.</p>
</td></tr>
<tr><td style="padding:20px 28px 26px;border-top:1px solid #d9dde2">
<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#565d66">Chceš občas novinky k sezóně?</p>
<a href="${confirmUrl}" style="display:inline-block;background:#021325;color:#ffffff;text-decoration:none;font-weight:bold;font-size:15px;padding:12px 24px;border-radius:999px">Chci novinky</a>
</td></tr>
<tr><td style="padding:16px 28px 22px;border-top:1px solid #d9dde2;font-size:12px;line-height:1.6;color:#8a929b">Přišlo ti to, protože někdo zadal tvou adresu na wayvya.cz. Jestli to nebyl ty, nic nedělej, víc ti nenapíšeme.</td></tr>
</table></td></tr></table></body></html>`;
}

function mailText(confirmUrl: string, origin: string): string {
  return `Tady je tvůj checklist. PDF máš v příloze (${PDF_NAME}, ${PDF_INFO}).

Příloha se nezobrazuje? ${origin}${PDF_PATH}

Chceš občas novinky k sezóně? ${confirmUrl}

Přišlo ti to, protože někdo zadal tvou adresu na wayvya.cz. Jestli to nebyl ty, nic nedělej.`;
}

/** POST /api/signup z formuláře na úvodní stránce. */
export async function signup(request: Request, env: SignupEnv, fallbackAction: string): Promise<Response> {
  const origin = new URL(request.url).origin;
  if (request.method !== 'POST') return redirect(origin, '/#checklist');
  // Nenastaveno: 307 zachová POST i data a prohlížeč je pošle do původního Brevo formuláře.
  if (!ready(env)) return new Response(null, { status: 307, headers: { location: fallbackAction } });

  const form = await request.formData().catch(() => null);
  const email = String(form?.get('EMAIL') ?? '').trim().toLowerCase();
  const trap = String(form?.get('email_address_check') ?? '');
  // Robot vyplnil skryté pole: tváříme se, že je vše v pořádku.
  if (trap) return redirect(origin, '/checklist-odeslan/');
  if (!EMAIL_RE.test(email) || email.length > 200) return redirect(origin, '/checklist-odeslan/?chyba=adresa');

  const ip = request.headers.get('CF-Connecting-IP') ?? 'local';
  if (env.SIGNUP_LIMITER && !(await env.SIGNUP_LIMITER.limit({ key: await sha256(`signup:${ip}`) })).success) {
    return redirect(origin, '/checklist-odeslan/?chyba=limit');
  }
  if (!(await quota(env, `signup-ip:${await sha256(ip)}`, PER_IP_DAY))) return redirect(origin, '/checklist-odeslan/?chyba=limit');
  // Stejná adresa víckrát za den: e-mail už neposíláme, ale člověku to nedáváme najevo.
  if (!(await quota(env, `signup-mail:${await sha256(email)}`, PER_EMAIL_DAY))) return redirect(origin, '/checklist-odeslan/');

  const confirmUrl = `${origin}/novinky/?e=${encodeURIComponent(email)}&t=${await sign(email, env)}`;
  const res = await brevo(env, '/smtp/email', {
    sender: parseSender(env.BREVO_SENDER!),
    to: [{ email }],
    subject: 'Tvůj checklist na sezónu ve Švýcarsku (PDF)',
    htmlContent: mailHtml(confirmUrl, origin),
    textContent: mailText(confirmUrl, origin),
    attachment: [{ url: `${origin}${PDF_PATH}`, name: PDF_NAME }],
    tags: ['checklist'],
  });
  if (!res.ok) {
    console.error('brevo smtp', res.status, (await res.text()).slice(0, 300));
    return redirect(origin, '/checklist-odeslan/?chyba=odeslani');
  }
  return redirect(origin, '/checklist-odeslan/');
}

/** POST /api/novinky ze stránky /novinky (tlačítko „Potvrdit odběr“). Teprve tady přidáme adresu do seznamu. */
export async function confirmNews(request: Request, env: SignupEnv): Promise<Response> {
  const origin = new URL(request.url).origin;
  if (request.method !== 'POST' || !ready(env)) return redirect(origin, '/');
  const form = await request.formData().catch(() => null);
  const email = String(form?.get('e') ?? '').trim().toLowerCase();
  const token = String(form?.get('t') ?? '');
  if (!EMAIL_RE.test(email) || token !== (await sign(email, env))) return redirect(origin, '/novinky/?chyba=odkaz');

  const res = await brevo(env, '/contacts', {
    email,
    listIds: [Number(env.BREVO_LIST_ID)],
    updateEnabled: true,
  });
  if (!res.ok && res.status !== 204) {
    console.error('brevo contacts', res.status, (await res.text()).slice(0, 300));
    return redirect(origin, '/novinky/?chyba=odeslani');
  }
  return redirect(origin, '/dekujeme/');
}
