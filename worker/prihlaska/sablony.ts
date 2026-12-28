// Šablony životopisu. Všechny berou stejná data, takže jdou přepínat bez nového vyplňování. Vzhled a barvy jsou v src/styles/zivotopis.css.
// Používá se jen to, co umí nakreslit src/scripts/prihlaska/pdf.ts: plochy, vodorovné linky, text a JPG
// (žádné zaoblení, ::before, svislé border, text-transform ani SVG).
import type { Texty } from './slovnik';

/** Pořadí odpovídá SABLONY v src/scripts/prihlaska/typy.ts. */
const TRIDY = ['pas', 'sloupec', 'hlavicka', 'vyrazna', 'hotelova', 'bok', 'jmeno', 'stitky', 'pulky', 'jemna', 'pruhy', 'paticka'] as const;

const POPISKY = {
  cv: ['Životopis', 'Lebenslauf', 'Curriculum vitae', 'Curriculum vitae', 'CV'],
  kon: ['Kontakt', 'Kontakt', 'Contact', 'Contatto', 'Contact'],
  prehled: ['Přehled', 'Auf einen Blick', 'En bref', 'In breve', 'At a glance'],
  tel: ['Telefon', 'Telefon', 'Téléphone', 'Telefono', 'Phone'],
  mail: ['E-mail', 'E-Mail', 'E-mail', 'E-mail', 'E-mail'],
  adresa: ['Adresa', 'Adresse', 'Adresse', 'Indirizzo', 'Address'],
  nar: ['Narození', 'Geburtsdatum', 'Naissance', 'Nascita', 'Date of birth'],
  stav: ['Rodinný stav', 'Zivilstand', 'État civil', 'Stato civile', 'Marital status'],
  od: ['Můžu pracovat', 'Verfügbar', 'Disponible', 'Disponibile', 'Available'],
  byt: ['Ubytování', 'Unterkunft', 'Logement', 'Alloggio', 'Accommodation'],
  stat: ['Občanství', 'Staatsangehörigkeit', 'Nationalité', 'Nazionalità', 'Nationality'],
  pov: ['Povolení k pobytu', 'Aufenthaltsbewilligung', 'Permis de séjour', 'Permesso di soggiorno', 'Residence permit'],
  rid: ['Řidičák', 'Führerausweis', 'Permis de conduire', 'Licenza di condurre', 'Driving licence'],
  umim: ['Co umím', 'Was ich kann', 'Ce que je sais faire', 'Cosa so fare', 'What I can do'],
  prace: ['Praxe', 'Berufserfahrung', 'Expérience professionnelle', 'Esperienza professionale', 'Work experience'],
  skola: ['Vzdělání', 'Ausbildung', 'Formation', 'Formazione', 'Education'],
  jaz: ['Jazyky', 'Sprachen', 'Langues', 'Lingue', 'Languages'],
  dalsi: ['Další znalosti', 'Weitere Kenntnisse', 'Autres connaissances', 'Altre conoscenze', 'Other skills'],
} satisfies Record<string, Texty>;
type Popisek = keyof typeof POPISKY;

export interface Radek { d: string; t: string; m: string; u?: string[] }
type Hodnoty = Partial<Record<Popisek, string>>;
/** Všechny hodnoty už jsou hotové HTML (ošetřený text, nebo šedé linky). Prázdné pole se nevypíše. */
export interface Obsah {
  jmeno: string; pozice: string; profil: string; foto: boolean;
  kontakt: Hodnoty; fakta: Hodnoty;
  umim: string[]; prace: Radek[]; skola: Radek[]; jazyky: [string, string][]; dalsi: [string, string][];
}

export function sablona(c: Obsah, j: number, vzhled: number): string {
  const vyber = (o: Hodnoty, klice: Popisek[]) => klice.filter((x) => o[x]).map((x): [string, string] => [POPISKY[x][j], o[x]!]);
  const dl = (radky: [string, string][], trida: string) => (radky.length ? `<dl class="${trida}">${radky.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : '');
  const ul = (u?: string[]) => (u?.length ? `<ul>${u.map((x) => `<li><i>•</i>${x}</li>`).join('')}</ul>` : '');
  const mista = (a: Radek[]) => a.map((x) => `<div class="r"><div class="d">${x.d}</div><div class="o"><b>${x.t}</b>${x.m ? `<span class="m">${x.m}</span>` : ''}${ul(x.u)}</div></div>`).join('');
  const cast = (x: Popisek, obsah: string) => (obsah ? `<section class="c-${x}"><h5>${POPISKY[x][j]}</h5><div class="ob">${obsah}</div></section>` : '');

  const foto = c.foto ? '<img class="ph" data-foto alt="">' : '';
  const jmeno = `<p class="cvn">${POPISKY.cv[j]}</p><h4>${c.jmeno}</h4><p class="ro">${c.pozice}</p>`;
  const profil = c.profil ? `<p class="pr">${c.profil}</p>` : '';
  const kontakt = vyber(c.kontakt, ['tel', 'mail', 'adresa', 'nar', 'stav']);
  const fakta = vyber(c.fakta, ['od', 'byt', 'stat', 'pov', 'rid']);
  const pul = Math.ceil(c.umim.length / 2);
  const umim = cast('umim', c.umim.length ? `<div class="dva"><div>${ul(c.umim.slice(0, pul))}</div><div>${ul(c.umim.slice(pul))}</div></div>` : '');
  const prace = cast('prace', mista(c.prace));
  const skola = cast('skola', mista(c.skola));
  // Dlouhý název (Schweizerdeutsch) by jinak zasahoval do úrovně.
  const jaz = cast('jaz', dl(c.jazyky, c.jazyky.some(([n]) => n.length > 13) ? 'kv sirsi' : 'kv'));
  const jazPod = cast('jaz', dl(c.jazyky, 'pod')); // do úzkého sloupce
  const dalsi = cast('dalsi', dl(c.dalsi, 'kv'));
  const obal = (s: string) => `<div class="cv sab-${TRIDY[vzhled]}${foto ? '' : ' bez'}">${s}</div>`;

  switch (TRIDY[vzhled]) {
    case 'sloupec':
      return obal(`<aside>${foto}<div class="as">${cast('kon', dl(kontakt, 'pod'))}${cast('prehled', dl(fakta, 'pod'))}${jazPod}</div></aside><div class="hl">${jmeno}${profil}${umim}${prace}${skola}${dalsi}</div>`);
    case 'hlavicka':
      return obal(`<header><div>${jmeno}${profil}${dl(kontakt, 'kv')}</div>${foto}</header>${dl(fakta, 'fk')}<div class="in">${umim}${prace}${skola}${jaz}${dalsi}</div>`);
    case 'vyrazna':
      return obal(`<div class="lista"></div><div class="mr"><div class="hl">${jmeno}${profil}${umim}${prace}${skola}${dalsi}</div><aside>${foto}${cast('kon', dl(kontakt, 'pod'))}${cast('prehled', dl(fakta, 'pod'))}${jazPod}</aside></div>`);
    case 'hotelova':
      return obal(`<header>${foto}${jmeno}${profil}</header>${dl(kontakt.slice(0, 3), 'stred')}${dl(kontakt.slice(3), 'stred')}${dl(fakta, 'stred fk')}${umim}${prace}${skola}<div class="dva">${jaz}${dalsi}</div>`);
    case 'bok':
      return obal(`<div class="hl">${jmeno}${profil}${umim}${prace}${skola}${dalsi}</div><aside>${foto}<div class="as">${cast('kon', dl(kontakt, 'pod'))}${cast('prehled', dl(fakta, 'pod'))}${jazPod}</div></aside>`);
    case 'jmeno': {
      // Nejdelší slovo jména se musí vejít na řádek vedle fotky.
      const slovo = Math.max(...c.jmeno.replace(/&[^;]+;/g, '-').split(/\s+/).map((x) => x.length));
      const velke = jmeno.replace('<h4>', `<h4 style="font-size:${Math.min(84, Math.floor(860 / slovo))}px">`);
      return obal(`<header><div>${velke}</div>${foto}</header>${profil}${dl(kontakt, 'fk')}${dl(fakta, 'fk')}${umim}${prace}${skola}${jaz}${dalsi}`);
    }
    case 'stitky':
      return obal(`<header>${foto}<div>${jmeno}${profil}</div></header><div class="mr"><div>${umim}${prace}${skola}${dalsi}</div><div>${cast('kon', dl(kontakt, 'pod'))}${cast('prehled', dl(fakta, 'pod'))}${jazPod}</div></div>`);
    case 'pulky':
      return obal(`<header>${foto}<div>${jmeno}${profil}</div></header>${dl(fakta, 'fk')}<div class="mr"><div>${umim}${prace}</div><div>${cast('kon', dl(kontakt, 'kv'))}${skola}${jaz}${dalsi}</div></div>`);
    case 'jemna':
      return obal(`<div class="lista"></div><div class="hl"><header>${foto}<div>${jmeno}${profil}</div></header><div class="mr"><div>${umim}${prace}${skola}${dalsi}</div><div class="cara"></div><div>${cast('kon', dl(kontakt, 'pod'))}${cast('prehled', dl(fakta, 'pod'))}${jazPod}</div></div></div>`);
    case 'pruhy':
      return obal(`<header><div>${jmeno}${profil}</div>${foto}</header>${cast('kon', dl(kontakt, 'kv'))}${cast('prehled', dl(fakta, 'kv'))}${umim}${prace}${skola}${jaz}${dalsi}`);
    case 'paticka':
      return obal(`<div class="in"><header><div>${jmeno}${profil}</div>${foto}</header>${umim}${prace}${skola}<div class="dva">${jaz}${dalsi}</div></div><footer>${dl(kontakt, 'fk')}${dl(fakta, 'fk')}</footer>`);
    default:
      return obal(`<header><div>${jmeno}${profil}${dl(kontakt, 'kv')}</div>${foto}</header>${dl(fakta, 'fk')}${umim}${prace}${skola}<div class="dva">${jaz}${dalsi}</div>`);
  }
}
