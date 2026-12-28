// Seznam jazyků pro životopis: node scripts/build-jazyky.mjs
// Názvy v pěti jazycích jsou z databáze Unicode CLDR, kterou má Node v sobě (Intl.DisplayNames). Nic se nepřekládá strojem.
// České názvy dostane prohlížeč (výběr ve formuláři), cizí má jen server.
import { writeFileSync } from 'node:fs';

const L = ['cs', 'de-CH', 'fr', 'it', 'en'].map((l) => new Intl.DisplayNames([l], { type: 'language', fallback: 'none' }));
// Tyhle se v nabídce ukážou první, zbytek je podle abecedy.
const BEZNE = 'de en fr it gsw es pt pl ru uk sk cs hu hr sr ro bg vi nl sl sq tr el ar zh'.split(' ');
// Mrtvé a umělé jazyky, skupiny jazyků a dvojí zápisy téhož.
const VYNECHAT = new Set('ae afh akk akz ang arw avk bh chg cop cu egy elx gez got grc hit ia ie io jbo kaw lfn lui mnc mul non nov ota pal peo phn prg pro sog sux tlh tok tsi tw uga vo zbl zxx'.split(' '));
// Čím se CLDR nehodí do životopisu (závorky) nebo co v něm není.
const VLASTNI = {
  gsw: ['švýcarská němčina', 'Schweizerdeutsch', 'suisse allemand', 'tedesco svizzero', 'Swiss German'],
  szl: ['slezština', 'Schlesisch', 'silésien', 'slesiano', 'Silesian'],
  cnr: ['černohorština', 'Montenegrinisch', 'monténégrin', 'montenegrino', 'Montenegrin'],
  gd: ['skotská gaelština', 'Schottisch-Gälisch', 'gaélique écossais', 'gaelico scozzese', 'Scottish Gaelic'],
  lu: ['lubština (Katanga)', 'Luba-Katanga', 'luba-katanga', 'luba-katanga', 'Luba-Katanga'],
  lua: ['lubština (Kasai)', 'Luba-Lulua', 'luba-kasaï', 'luba-lulua', 'Luba-Lulua'],
  yao: ['jaoština', 'Yao', 'yao', 'yao', 'Yao'],
  cse: ['český znakový jazyk', 'Tschechische Gebärdensprache', 'langue des signes tchèque', 'lingua dei segni ceca', 'Czech Sign Language'],
  svk: ['slovenský znakový jazyk', 'Slowakische Gebärdensprache', 'langue des signes slovaque', 'lingua dei segni slovacca', 'Slovak Sign Language'],
};

const vse = new Map();
const abc = [...'abcdefghijklmnopqrstuvwxyz'];
for (const a of abc) for (const b of abc) for (const c of ['', ...abc]) {
  const k = a + b + c;
  if (VYNECHAT.has(k) || Intl.getCanonicalLocales(k)[0] !== k) continue;
  const n = L.map((d) => d.of(k));
  if (n.every((x) => x && !/[(),]/.test(x))) vse.set(k, n);
}
for (const [k, n] of Object.entries(VLASTNI)) vse.set(k, n);
const velke = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const zbytek = [...vse.keys()].filter((k) => !BEZNE.includes(k)).sort((a, b) => vse.get(a)[0].localeCompare(vse.get(b)[0], 'cs'));
const klice = [...BEZNE, ...zbytek];
const q = (s) => `'${s.replace(/'/g, "\\'")}'`;
const hlava = '// Vyrobil scripts/build-jazyky.mjs z databáze Unicode CLDR. Ručně neupravovat.\n';
writeFileSync('src/scripts/prihlaska/jazyky-seznam.ts', `${hlava}/** Kód jazyka a český název. Běžné jsou první. */\nexport const JAZYKY_CS: readonly (readonly [string, string])[] = [\n${klice.map((k) => `  [${q(k)}, ${q(velke(vse.get(k)[0]))}],`).join('\n')}\n];\n`);
writeFileSync('worker/prihlaska/jazyky.ts', `${hlava}import type { Texty } from './slovnik';\n\n/** Česky, německy, francouzsky, italsky, anglicky. */\nexport const JAZYKY: Record<string, Texty> = {\n${klice.map((k) => `  ${k}: [${vse.get(k).map((x) => q(velke(x))).join(', ')}],`).join('\n')}\n};\n`);
const jmena = klice.map((k) => vse.get(k)[0]);
console.log(klice.length, 'jazyků; stejná česká jména:', jmena.filter((x, i) => jmena.indexOf(x) !== i).join(', ') || 'žádná', '; ß:', [...vse.values()].filter((n) => n[1].includes('ß')).length);
