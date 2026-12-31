// Jeden člen Wayvya Plus. Klíčem je otisk e-mailu, samotnou adresu tady nedržíme.
// Přihlašuje se odkazem z e-mailu, hesla nejsou. Odkazy a přihlášení se ukládají jen jako otisk.
import { DurableObject } from 'cloudflare:workers';

interface Tajne { h: string; do: number }
interface Clenstvi { do: number; objednavky: string[] }

const MINUTA = 60_000;
const DEN = 86_400_000;
export const ODKAZ_PLATI = 30 * MINUTA;
export const PRIHLASENI_PLATI = 60 * DEN;
/** Na kolika zařízeních může být člen přihlášený. Další přihlášení odhlásí to nejstarší. */
const ZARIZENI = 4;

export class Clen extends DurableObject {
  private async clenstvi(): Promise<Clenstvi | undefined> {
    return this.ctx.storage.get<Clenstvi>('clenstvi');
  }
  private async tajne(klic: 'odkazy' | 'prihlaseni'): Promise<Tajne[]> {
    return ((await this.ctx.storage.get<Tajne[]>(klic)) ?? []).filter((x) => x.do > Date.now());
  }

  /** Přidá zaplacené členství. Stejná objednávka se počítá jen jednou, další nákup prodlužuje od konce toho starého. */
  async pridej(objednavka: string, dni: number): Promise<number> {
    const c = (await this.clenstvi()) ?? { do: 0, objednavky: [] };
    if (c.objednavky.includes(objednavka)) return c.do;
    const konec = Math.max(c.do, Date.now()) + dni * DEN;
    await this.ctx.storage.put('clenstvi', { do: konec, objednavky: [...c.objednavky, objednavka] } satisfies Clenstvi);
    await this.ctx.storage.setAlarm(konec + DEN);
    return konec;
  }

  /** Uloží otisk odkazu, jen když má člen zaplaceno (nebo je na zkušebním seznamu). */
  async novyOdkaz(h: string, zkusebni: boolean): Promise<boolean> {
    if (!zkusebni && ((await this.clenstvi())?.do ?? 0) <= Date.now()) return false;
    await this.ctx.storage.put('odkazy', [...(await this.tajne('odkazy')), { h, do: Date.now() + ODKAZ_PLATI }].slice(-3));
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now() + PRIHLASENI_PLATI + DEN);
    return true;
  }

  /** Odkaz platí jednou. Když sedí, vymění se za přihlášení. */
  async prihlas(odkaz: string, prihlaseni: string): Promise<boolean> {
    const o = await this.tajne('odkazy');
    if (!o.some((x) => x.h === odkaz)) return false;
    await this.ctx.storage.put('odkazy', o.filter((x) => x.h !== odkaz));
    await this.ctx.storage.put('prihlaseni', [...(await this.tajne('prihlaseni')), { h: prihlaseni, do: Date.now() + PRIHLASENI_PLATI }].slice(-ZARIZENI));
    return true;
  }

  /** Je tohle přihlášení platné a členství běží? Vrací konec členství, u zkušebního přístupu 0. */
  async over(prihlaseni: string, zkusebni: boolean): Promise<{ ok: true; do: number } | { ok: false; duvod: 'odhlaseno' | 'konec' }> {
    if (!(await this.tajne('prihlaseni')).some((x) => x.h === prihlaseni)) return { ok: false, duvod: 'odhlaseno' };
    const konec = (await this.clenstvi())?.do ?? 0;
    if (konec > Date.now()) return { ok: true, do: konec };
    return zkusebni ? { ok: true, do: 0 } : { ok: false, duvod: 'konec' };
  }

  /** Členství platí pro jednu osobu. Drží se jen otisk data narození a jde nastavit jednou. */
  async osoba(otisk?: string): Promise<{ ma: boolean; sedi: boolean }> {
    let o = await this.ctx.storage.get<string>('osoba');
    if (!o && otisk) await this.ctx.storage.put('osoba', (o = otisk));
    return { ma: !!o, sedi: !!o && o === otisk };
  }
  async sediOsoba(otisk: string): Promise<boolean> {
    return (await this.ctx.storage.get<string>('osoba')) === otisk;
  }

  async odhlas(prihlaseni: string): Promise<void> {
    await this.ctx.storage.put('prihlaseni', (await this.tajne('prihlaseni')).filter((x) => x.h !== prihlaseni));
  }

  /** Den po konci členství se smaže všechno. */
  async alarm(): Promise<void> {
    const konec = (await this.clenstvi())?.do ?? 0;
    if (konec > Date.now()) { await this.ctx.storage.setAlarm(konec + DEN); return; }
    const p = await this.tajne('prihlaseni');
    if (!konec && p.length) { await this.ctx.storage.setAlarm(Math.max(...p.map((x) => x.do)) + DEN); return; }
    await this.ctx.storage.deleteAll();
  }
}
