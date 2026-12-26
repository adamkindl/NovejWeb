// Záznam o jednom nákupu. Klíčem je číslo platby u Stripe.
// Drží jen to, co Stripe neví: pro koho je nákup odemčený, kdy se odemkl a jestli od něj zákazník odstoupil.
import { DurableObject } from 'cloudflare:workers';

export interface Zaznam {
  /** Otisk data narození. Nákup platí pro jednu osobu. Po konci přístupu se maže. */
  osoba?: string;
  /** Kdy zákazník souhlasil s okamžitým dodáním a dokumenty odemkl (ms). */
  odemceno?: number;
  /** Potvrzení o souhlasu odešlo e-mailem. Bez něj právo na odstoupení nezaniká. */
  potvrzeno?: boolean;
  odstoupeno?: number;
  /** Kdy jsme naposledy u Stripe ověřili, že je zaplaceno a peníze se nevrátily (ms). */
  overeno?: number;
  /** Potvrzení smlouvy už odešlo, Stripe může stejnou zprávu poslat víckrát. */
  smlouva?: boolean;
}

const DEN = 86_400_000;
/** Jak dlouho držíme záznam o objednávce kvůli reklamaci (píšeme to v zásadách osobních údajů). */
const ZAZNAM = 3 * 365 * DEN;

export class Nakup extends DurableObject {
  async stav(): Promise<Zaznam> {
    return (await this.ctx.storage.get<Zaznam>('n')) ?? {};
  }

  async uprav(zmena: Pick<Zaznam, 'potvrzeno' | 'overeno' | 'smlouva'>): Promise<void> {
    await this.ctx.storage.put('n', { ...(await this.stav()), ...zmena });
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now() + ZAZNAM);
  }

  async odemkni(osoba: string, konec: number): Promise<'ok' | 'uz' | 'jina_osoba' | 'odstoupeno'> {
    const z = await this.stav();
    if (z.odstoupeno) return 'odstoupeno';
    if (z.osoba) return z.osoba === osoba ? 'uz' : 'jina_osoba';
    await this.ctx.storage.put('n', { ...z, osoba, odemceno: Date.now(), overeno: Date.now() });
    await this.ctx.storage.setAlarm(konec + DEN);
    return 'ok';
  }

  async odstup(): Promise<'ok' | 'uz' | 'odemceno'> {
    const z = await this.stav();
    if (z.odstoupeno) return 'uz';
    if (z.odemceno && z.potvrzeno) return 'odemceno';
    await this.ctx.storage.put('n', { ...z, odstoupeno: Date.now() });
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now() + ZAZNAM);
    return 'ok';
  }

  /** Den po konci přístupu zmizí otisk data narození, po třech letech celý záznam. */
  async alarm(): Promise<void> {
    const { osoba, ...zbytek } = await this.stav();
    if (!osoba) { await this.ctx.storage.deleteAll(); return; }
    await this.ctx.storage.put('n', zbytek);
    await this.ctx.storage.setAlarm(Date.now() + ZAZNAM);
  }
}
