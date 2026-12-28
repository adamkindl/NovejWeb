// Přenos vyplněných údajů do jiného prohlížeče odkazem. Údaje jsou v části adresy za #, tu prohlížeč na server neposílá.
import { ctiJazyky } from './jazyky';
import { MAX_DUVODU, type Udaje, type Vlastni, type Zkusenost } from './typy';

export const PREFIX = '#d=';
export interface Prenos { text: string; jz: number; jzRucne: boolean; vz: number; barva: string; c: Udaje }

type Obj = Record<string, unknown>;

/** Do odkazu jde jen to, co je jiné než prázdný formulář. Fotka ne, je moc velká. */
export function sbal(v: Prenos, prazdny: Prenos): string {
  const c: Obj = {};
  for (const [k, x] of Object.entries(v.c)) {
    if (k !== 'foto' && k !== 'bezFotky' && JSON.stringify(x) !== JSON.stringify((prazdny.c as unknown as Obj)[k])) c[k] = x;
  }
  const bajty = new TextEncoder().encode(JSON.stringify({ ...v, c }));
  let b = '';
  bajty.forEach((x) => { b += String.fromCharCode(x); });
  return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

const kod = (s: string) => /^[\w.-]*$/.test(s);
/** Vezme jen položky, které formulář zná, a jen ve správném tvaru. Odkaz mohl napsat kdokoli. */
function jako<T extends object>(vzor: T, z: unknown, kody: readonly string[]): T {
  const v = { ...vzor } as Obj;
  if (!z || typeof z !== 'object') return v as T;
  for (const [k, vz] of Object.entries(vzor)) {
    const x = (z as Obj)[k];
    if (typeof vz === 'string' && typeof x === 'string' && (!kody.includes(k) || kod(x))) v[k] = x.slice(0, k === 'text' ? 3000 : 120);
    else if (typeof vz === 'boolean' && typeof x === 'boolean') v[k] = x;
    else if (typeof vz === 'number' && Number.isInteger(x)) v[k] = x;
  }
  return v as T;
}

const KODY = ['poz', 'rod', 'bz', 'nar', 'ss', 'od', 'do', 'sez', 'byt', 'stat', 'pov', 'rid', 'sk', 'sko', 'skz', 'osl'];
const PRACE: Zkusenost = { t: '', f: '', v: '', m: 'firma', c: '', z: 'cz', a: '', b: '', u: [], g: '' };
const cisla = (x: unknown) => (Array.isArray(x) ? x.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < 200).slice(0, 6) : []);
const slova = (x: unknown) => (Array.isArray(x) ? x.filter((n): n is string => typeof n === 'string' && kod(n)).slice(0, MAX_DUVODU) : []);

const vlastni = (x: unknown): Vlastni[] => (Array.isArray(x) ? x : []).filter((v: Vlastni | null) => !!v && [0, 1, 2].includes(v.g) && typeof v.z === 'string' && /^[\w-]{20,4000}$/.test(v.z) && Array.isArray(v.cs) && v.cs.length === 2 && v.cs.every((t) => typeof t === 'string'))
  .slice(0, MAX_DUVODU).map((v: Vlastni) => ({ g: v.g, cs: [v.cs[0].slice(0, 300), v.cs[1].slice(0, 300)], z: v.z }));

export function rozbal(s: string, prazdny: Prenos): Prenos | null {
  try {
    const b = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
    const z = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, (x) => x.charCodeAt(0)))) as Obj;
    const zc = (z.c ?? {}) as Obj;
    const c = jako(prazdny.c, zc, KODY);
    c.rod = c.rod === 'm' ? 'm' : 'z';
    c.p = (Array.isArray(zc.p) ? zc.p : []).slice(0, 4).map((x: unknown) => ({ ...jako(PRACE, x, ['t', 'm', 'z', 'g']), u: cisla((x as Obj | null)?.u) }));
    c.um = cisla(zc.um);
    c.jaz = ctiJazyky(zc);
    for (const k of ['pom', 'kur', 'poc', 'vol', 'pri', 'duv'] as const) c[k] = slova(zc[k]);
    c.vl = vlastni(zc.vl).slice(0, MAX_DUVODU - c.duv.length);
    const v = jako(prazdny, z, []);
    return { text: v.text, jz: v.jz >= 0 && v.jz <= 4 ? v.jz : 1, jzRucne: v.jzRucne, vz: v.vz, barva: v.barva, c };
  } catch { return null; }
}

/** Jméno aplikace, ve které je stránka otevřená, nebo prázdný text, když je to normální prohlížeč. */
export function veVnitrnim(ua: string): string {
  if (/Instagram/.test(ua)) return 'Instagramu';
  if (/FBAN|FBAV|FB_IAB/.test(ua)) return 'Facebooku';
  if (/musical_ly|BytedanceWebview|TikTok/i.test(ua)) return 'TikToku';
  return '';
}
