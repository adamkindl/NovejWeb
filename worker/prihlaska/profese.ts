// Všechny profese: nejčastější z vlastního slovníku, ostatní z evropské klasifikace povolání ESCO (názvy i úkoly v pěti jazycích).
// Soubory public/esco/*.json dělá scripts/build-profese.py. Z webu nejsou dostupné (worker je nepustí), čte je jen server.
import { PRACE, type Prace, type Texty } from './slovnik';

interface ZEsco { m: Texty; z: Texty; u: Texty[] }

const sady = new Map<string, Promise<Record<string, ZEsco>>>();
function sada(assets: Pick<Fetcher, 'fetch'>, k: string): Promise<Record<string, ZEsco>> {
  let p = sady.get(k);
  if (!p) {
    p = assets.fetch(new Request(`https://assets.local/esco/${k}.json`)).then(async (r) => {
      if (!r.ok) throw new Error(`esco/${k}: ${r.status}`);
      return (await r.json()) as Record<string, ZEsco>;
    });
    p.catch(() => sady.delete(k));
    // Paměť workeru je omezená, starší sady se zahodí.
    if (sady.size > 24) sady.delete(sady.keys().next().value!);
    sady.set(k, p);
  }
  return p;
}

export async function nactiPraci(assets: Pick<Fetcher, 'fetch'>, id: string): Promise<Prace | null> {
  if (Object.hasOwn(PRACE, id)) return PRACE[id as keyof typeof PRACE];
  if (!/^[0-9a-f]{8}$/.test(id)) return null;
  const cislo = String(parseInt(id.slice(0, 2), 16) % 64).padStart(2, '0');
  return (await sada(assets, cislo))[id] ?? null;
}

/** Řádek českého rejstříku: id, mužský a ženský název, další názvy malými písmeny bez diakritiky. */
export type Radek = [id: string, m: string, z: string, dalsi: string];
let rejstrik: Promise<Radek[]> | null = null;
export function nactiRejstrik(assets: Pick<Fetcher, 'fetch'>): Promise<Radek[]> {
  rejstrik ??= assets.fetch(new Request('https://assets.local/data/profese.json')).then(async (r) => {
    if (!r.ok) throw new Error(`profese: ${r.status}`);
    return (await r.json()) as Radek[];
  });
  rejstrik.catch(() => { rejstrik = null; });
  return rejstrik;
}
