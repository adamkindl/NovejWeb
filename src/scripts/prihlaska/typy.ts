// Údaje z formuláře a české popisky. Sdílí je prohlížeč i server.
// Cizojazyčné texty sem nepatří: prohlížeč je dostane až po zaplacení (worker/prihlaska).

export type Rod = 'z' | 'm';
/** t profese, f podnik, v velikost, m druh podniku, c město, z země, a–b od–do, u úkoly, g čím je vyplněná mezera po téhle práci */
export interface Zkusenost { t: string; f: string; v: string; m: string; c: string; z: string; a: string; b: string; u: number[]; g: string }
/** k kód jazyka ze seznamu (jazyky-seznam.ts), u úroveň A1 až C2 nebo M jako rodný */
export interface ZnalostJazyka { k: string; u: string }
/** Vlastní důvod do dopisu. g skupina z DUVODY_SKUPINY, cs česká věta pro ženu a muže, z zašifrované překlady, které umí přečíst jen server. */
export interface Vlastni { g: number; cs: [string, string]; z: string }
export interface Udaje {
  poz: string; rod: Rod; jm: string; tel: string; em: string; ul: string; psc: string; mes: string; bz: string; nar: string; ss: string;
  od: string; do: string; sez: string; byt: string; stat: string; pov: string; rid: string; foto: string; bezFotky: boolean;
  p: Zkusenost[]; um: number[]; pom: string[]; jaz: ZnalostJazyka[];
  sk: string; sko: string; skn: string; skm: string; skz: string; ska: string; skr: string;
  kur: string[]; poc: string[]; vol: string[]; pri: string[]; hotel: string; obec: string; osl: string; kon: string; duv: string[]; vl: Vlastni[];
}

export const JAZYK = ['cs', 'de', 'fr', 'it', 'en'] as const;
export const JAZYK_NAZEV = ['Česky', 'Německy', 'Francouzsky', 'Italsky', 'Anglicky'] as const;
export const SABLONY = ['Pás', 'Boční sloupec', 'Hlavička', 'Výrazná', 'Hotelová', 'Tmavý bok', 'Velké jméno', 'Štítky', 'Dva sloupce', 'Jemná', 'Pruhy', 'Patička'] as const;
/** Barvy šablon: název a odstín do výběru. Pořadí odpovídá třídám .b0 až .b7 v src/styles/zivotopis.css. */
export const BARVY = [['Tmavě modrá', '#021325'], ['Modrá', '#2b62a6'], ['Petrolejová', '#1d6473'], ['Zelená', '#2c6b56'], ['Vínová', '#8c2c47'], ['Červená', '#c4161c'], ['Hnědá', '#80612b'], ['Černá', '#3c3f44']] as const;
/** Barva, kterou má šablona, dokud si člověk nevybere jinou. */
export const BARVA_SABLONY = [0, 1, 3, 5, 6, 0, 1, 2, 4, 7, 2, 3];
/** Písmo nadpisu v dopise, ať k životopisu ladí. */
export const PISMO_DOPISU = ['serif', 'inter', 'serif', 'archivo', 'serif', 'serif', 'archivo', 'inter', 'archivo', 'inter', 'serif', 'serif'];
export const barvaSablony = (vz: number, ba: number): number => (BARVY[ba] ? ba : BARVA_SABLONY[vz]);
/** Barva se přidává až v prohlížeči, takže její změna nečeká na server. */
export const obarvi = (html: string, ba: number): string => html.replace('class="cv ', `class="cv b${ba} `);
export const UROVNE = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;

export const MISTA_CS = { firma: 'Firma', hotel: 'Hotel', rest: 'Restaurace', bar: 'Kavárna nebo bar', jid: 'Jídelna', lyze: 'Lyžařská škola', obchod: 'Obchod', sklad: 'Sklad', stavba: 'Stavba', dilna: 'Dílna', tovarna: 'Továrna', farma: 'Farma', nemocnice: 'Nemocnice', skola: 'Škola', urad: 'Úřad', domacnost: 'Domácnost' } as const;
export const ZEME_CS = { cz: 'Česko', sk: 'Slovensko', at: 'Rakousko', de: 'Německo', ch: 'Švýcarsko', it: 'Itálie', fr: 'Francie', gb: 'Velká Británie', pl: 'Polsko', nl: 'Nizozemsko', es: 'Španělsko', ie: 'Irsko', no: 'Norsko', us: 'USA' } as const;
export const SKOLY_CS = { zs: 'Základní škola', vyuc: 'Výuční list', mat: 'Střední škola s maturitou', vos: 'Vyšší odborná škola', vs: 'Vysoká škola' } as const;

export const SEZONY_CS = { leto: 'letní sezónu', zima: 'zimní sezónu', stale: 'stálé místo' } as const;
export const POVOLENI_CS = { n: 'zatím žádné', l: 'L, krátkodobé', b: 'B, roční a delší', c: 'C, trvalé', g: 'G, pro pendlery' } as const;
/** Vždycky žena a muž. */
export const STAV_CS = { sv: ['svobodná', 'svobodný'], zen: ['vdaná', 'ženatý'], roz: ['rozvedená', 'rozvedený'], vdo: ['vdova', 'vdovec'] } as const;
export const MEZERY_CS = { skola: 'Škola nebo kurz', pece: 'Péče o rodinu', cesty: 'Cestování', hledani: 'Hledání práce' } as const;
export const POMOC_CS = { place: 'na place', snidane: 'u snídaní', kuchyn: 'v kuchyni', bar: 'na baru', pokoje: 's úklidem pokojů', recepce: 'na recepci', pradelna: 'v prádelně', udrzba: 's údržbou', sklad: 've skladu' } as const;
export const KURZY_CS = { hygiena: 'Hygiena potravin', barista: 'Kurz baristy', barman: 'Barmanský kurz', pomoc: 'První pomoc', vozik: 'Vysokozdvižný vozík', svarec: 'Svářečský průkaz', jerab: 'Jeřábnický průkaz', pila: 'Motorová pila', lyze: 'Instruktor lyžování', masaz: 'Masérský kurz' } as const;
export const POCITAC_CS = { office: 'Word a Excel', pokladna: 'Pokladní systémy', rezervace: 'Rezervační systémy', ucto: 'Účetní programy', cad: 'AutoCAD' } as const;
export const VOLNO_CS = { hory: 'Turistika', lyze: 'Lyžování', kolo: 'Kolo', beh: 'Běh', lezeni: 'Lezení', fotbal: 'Fotbal', plavani: 'Plavání', vareni: 'Vaření', hudba: 'Hudba', foto: 'Focení', knihy: 'Čtení', cesty: 'Cestování' } as const;
export const PRILOHY_CS = { posudky: 'Posudky od zaměstnavatelů', diplom: 'Výuční list nebo diplom', kurzy: 'Osvědčení z kurzů' } as const;

/** Věty do dopisu, které si člověk vybere. Dvojice je pro ženu a muže. Popisky navazují na otázku v DUVODY_SKUPINY. */
export const DUVODY_CS = {
  hory: 'kvůli horám', jazyk: 'zlepšit jazyk', dlouho: 'zůstat déle', obor: 'růst v oboru', svet: 'zkusit zahraničí', nove: 'učit se nové věci', vracet: 'jezdit každý rok',
  spoleh: ['spolehlivá', 'spolehlivý'], peclive: ['pečlivá', 'pečlivý'], sam: ['samostatná', 'samostatný'], tym: ['ráda v týmu', 'rád v týmu'], lide: ['ráda s lidmi', 'rád s lidmi'], venku: ['ráda venku', 'rád venku'], klid: ['klidná ve shonu', 'klidný ve shonu'], pomuzu: ['ochotná', 'ochotný'],
  sila: 'fyzická práce', brzy: 'brzké vstávání', smeny: 'směny', vikend: 'večery a víkendy', prescas: 'přesčasy',
} as const;
/** Prvních pár vět říká, proč tam člověk chce. Zbytek je to, co firmě nabízí. */
export const PROC = 7;
/** Otázka nad skupinou a kde v seznamu skupina končí. */
export const DUVODY_SKUPINY = [[['Proč tam chceš', 'Proč tam chceš'], PROC], [['Jaká jsi', 'Jaký jsi'], 15], [['Co ti nevadí', 'Co ti nevadí'], 20]] as const;
/** Koho v dopise oslovit. Bez jména stačí pozdrav. */
export const OSLOVENI_CS = { z: 'paní', m: 'pana' } as const;

/** U jakých podniků má smysl napsat velikost a v čem se počítá. */
export const VELIKOST_CS = { hotel: 'Kolik měl pokojů', rest: 'Kolik měla míst', bar: 'Kolik měl míst', jid: 'Kolik měla míst' } as const;

/** Kolik toho se vejde, aby životopis zůstal na jedné straně. Švýcarský SECO radí tři hlavní činnosti u posledních tří prací. */
export const MAX_PRACI = 4;
export const PRACI_S_UKOLY = 3;
export const MAX_UKOLU = 3;
export const MAX_UMIM = 6;
export const MAX_VYBER = 3;
export const MAX_DUVODU = 5;
export const MAX_VLASTNI = 100;
export const MAX_JAZYKU = 6;

/** „5/2024“, „5. 2024“ i „05.2024“ → „05.2024“. Samotný rok zůstane rokem. Jinak null. */
export function mesic(s: string): string | null {
  const t = s.replace(/\s/g, '');
  if (/^(19|20)\d\d$/.test(t)) return t;
  const m = /^(\d{1,2})[./-]+((?:19|20)\d\d)$/.exec(t);
  return m && +m[1] >= 1 && +m[1] <= 12 ? `${m[1].padStart(2, '0')}.${m[2]}` : null;
}

const poradi = (s: string) => { const m = /^(\d\d)\.(\d{4})$/.exec(mesic(s) ?? ''); return m ? +m[2] * 12 + +m[1] - 1 : NaN; };
const zpet = (n: number) => `${String((n % 12) + 1).padStart(2, '0')}.${Math.floor(n / 12)}`;
const ted = () => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); };

/** Počet měsíců práce, 0 když nejsou známé oba měsíce. Práce, která ještě trvá, se počítá do dneška. */
export function mesicu(x: Pick<Zkusenost, 'a' | 'b'>): number {
  const n = (x.b ? poradi(x.b) : ted()) - poradi(x.a) + 1;
  return n > 0 ? n : 0;
}

/** Mezera delší než dva měsíce po i-té práci (první je nejnovější). Švýcarští zaměstnavatelé se na ni ptají, tak se má vysvětlit. */
export function mezera(p: readonly Pick<Zkusenost, 'a' | 'b'>[], i: number): { od: string; do: string } | null {
  if (!p[i]?.b) return null;
  const od = poradi(p[i].b) + 1;
  // Překrývající se práce: rozhoduje nejdřívější začátek něčeho novějšího a jen když nic novějšího v té době neběželo.
  const dalsi = i ? Math.min(...p.slice(0, i).map((x) => poradi(x.a))) : ted() + 1;
  if (!(dalsi - od > 2) || p.slice(0, i).some((x) => poradi(x.a) <= od)) return null;
  return { od: zpet(od), do: i ? zpet(dalsi - 1) : '' };
}
