import type { DUVODY_CS, KURZY_CS, MEZERY_CS, MISTA_CS, POCITAC_CS, POMOC_CS, POVOLENI_CS, PRILOHY_CS, SEZONY_CS, SKOLY_CS, STAV_CS, VELIKOST_CS, VOLNO_CS, ZEME_CS } from '../../src/scripts/prihlaska/typy';

// Slovník pro životopis a dopis. Všechny texty jsou napevno, nic se nepřekládá strojem za běhu.
// Je jen na serveru, prohlížeč z něj před zaplacením nic nedostane. Ostatní profese jsou v profese.ts.
// Pořadí jazyků je všude stejné: česky, německy, francouzsky, italsky, anglicky.
// Němčina je švýcarská: bez ß, „Führerausweis“, „Freundliche Grüsse“.

export type Texty = readonly [string, string, string, string, string];

export const T = {
  dosud: ['dosud', 'heute', 'à ce jour', 'oggi', 'present'],
  od: ['od', 'ab', 'dès le', 'dal', 'from'],
  kurzy: ['Kurzy', 'Kurse', 'Cours', 'Corsi', 'Courses'],
  poc: ['Počítač', 'EDV', 'Informatique', 'Informatica', 'Computer'],
  vol: ['Volný čas', 'Freizeit', 'Loisirs', 'Tempo libero', 'Free time'],
  ref: ['Reference', 'Referenzen', 'Références', 'Referenze', 'References'],
  refv: ['Na vyžádání', 'Auf Anfrage', 'Sur demande', 'Su richiesta', 'On request'],
  pri: ['Přílohy', 'Beilagen', 'Annexes', 'Allegati', 'Enclosures'],
  M: ['Rodný jazyk', 'Muttersprache', 'Langue maternelle', 'Lingua madre', 'Native language'],
} satisfies Record<string, Texty>;

export const OBCANSTVI = {
  cz: ['Česko (EU)', 'Tschechien (EU)', 'Tchéquie (UE)', 'Cechia (UE)', 'Czechia (EU)'],
  sk: ['Slovensko (EU)', 'Slowakei (EU)', 'Slovaquie (UE)', 'Slovacchia (UE)', 'Slovakia (EU)'],
} satisfies Record<string, Texty>;

export const RIDICAK = {
  ne: ['', '', '', '', ''],
  b: ['Skupina B', 'Kategorie B', 'Catégorie B', 'Categoria B', 'Category B'],
} satisfies Record<string, Texty>;

export const BYDLENI = {
  hledam: ['Hledám pokoj', 'Zimmer gesucht', 'Chambre souhaitée', 'Cerco una camera', 'Room needed'],
  mam: ['Mám vlastní', 'Vorhanden', 'Déjà trouvé', 'Già disponibile', 'Not needed'],
} satisfies Record<string, Texty>;

/** Slova k úrovním jazyka. V životopise do Švýcarska se úroveň píše slovy, ne tečkami. */
export const UROVEN = {
  A1: ['základy', 'erste Kenntnisse', 'notions', 'nozioni', 'beginner'],
  A2: ['domluvím se', 'Grundkenntnisse', 'niveau de base', 'livello base', 'basic'],
  B1: ['celkem dobře', 'gute Kenntnisse', 'bon niveau', 'buon livello', 'good'],
  B2: ['dobře', 'sehr gute Kenntnisse', 'très bon niveau', 'ottimo livello', 'very good'],
  C1: ['výborně', 'fliessend', 'courant', 'fluente', 'fluent'],
  C2: ['skoro rodný jazyk', 'fast wie Muttersprache', 'quasi maternel', 'quasi madrelingua', 'near-native'],
} satisfies Record<string, Texty>;

export const POVOLENI = {
  n: ['Zatím žádné', 'Noch keine', 'Pas encore', 'Non ancora', 'None yet'],
  l: ['Povolení L', 'Ausweis L', 'Permis L', 'Permesso L', 'Permit L'],
  b: ['Povolení B', 'Ausweis B', 'Permis B', 'Permesso B', 'Permit B'],
  c: ['Povolení C', 'Ausweis C', 'Permis C', 'Permesso C', 'Permit C'],
  g: ['Povolení G', 'Ausweis G', 'Permis G', 'Permesso G', 'Permit G'],
} satisfies Record<keyof typeof POVOLENI_CS, Texty>;

/** Rodinný stav: žena, muž. */
export const STAV = {
  sv: { z: ['Svobodná', 'Ledig', 'Célibataire', 'Nubile', 'Single'], m: ['Svobodný', 'Ledig', 'Célibataire', 'Celibe', 'Single'] },
  zen: { z: ['Vdaná', 'Verheiratet', 'Mariée', 'Coniugata', 'Married'], m: ['Ženatý', 'Verheiratet', 'Marié', 'Coniugato', 'Married'] },
  roz: { z: ['Rozvedená', 'Geschieden', 'Divorcée', 'Divorziata', 'Divorced'], m: ['Rozvedený', 'Geschieden', 'Divorcé', 'Divorziato', 'Divorced'] },
  vdo: { z: ['Vdova', 'Verwitwet', 'Veuve', 'Vedova', 'Widowed'], m: ['Vdovec', 'Verwitwet', 'Veuf', 'Vedovo', 'Widowed'] },
} satisfies Record<keyof typeof STAV_CS, { z: Texty; m: Texty }>;

export const MEZERY = {
  skola: ['Škola nebo kurz', 'Weiterbildung', 'Formation', 'Formazione', 'Education or training'],
  pece: ['Péče o rodinu', 'Familienzeit', 'Temps consacré à la famille', 'Tempo dedicato alla famiglia', 'Family care'],
  cesty: ['Cestování', 'Reisen', 'Voyages', 'Viaggi', 'Travelling'],
  hledani: ['Hledání práce', 'Stellensuche', 'Recherche d’emploi', 'Ricerca di lavoro', 'Looking for work'],
} satisfies Record<keyof typeof MEZERY_CS, Texty>;

/** Věta do krátkého představení: „Hledám letní sezónu.“ */
export const SEZONY = {
  leto: ['Hledám letní sezónu', 'Ich suche eine Sommersaison', 'Je cherche une saison d’été', 'Cerco una stagione estiva', 'I am looking for a summer season'],
  zima: ['Hledám zimní sezónu', 'Ich suche eine Wintersaison', 'Je cherche une saison d’hiver', 'Cerco una stagione invernale', 'I am looking for a winter season'],
  stale: ['Hledám stálé místo', 'Ich suche eine feste Stelle', 'Je cherche un emploi fixe', 'Cerco un posto fisso', 'I am looking for a permanent job'],
} satisfies Record<keyof typeof SEZONY_CS, Texty>;

/** Věty do dopisu podle toho, co si člověk vybral. Jazyk se bere podle jazyka dopisu. */
export const DUVODY = {
  hory: ['Chci pracovat na horách.', 'Ich möchte gerne in den Bergen arbeiten.', 'J’aimerais travailler à la montagne.', 'Vorrei lavorare in montagna.', 'I would like to work in the mountains.'],
  jazyk: ['Chci se zlepšit v jazyce.', 'Mein Deutsch möchte ich weiter verbessern.', 'Je souhaite améliorer mon français.', 'Desidero migliorare il mio italiano.', 'I would like to improve my language skills.'],
  obor: ['Chci v oboru dál růst.', 'Ich möchte mich in meinem Beruf weiterentwickeln.', 'Je souhaite évoluer dans mon métier.', 'Desidero crescere nella mia professione.', 'I would like to develop in my profession.'],
  svet: ['Chci získat zkušenosti ze zahraničí.', 'Ich möchte Erfahrung im Ausland sammeln.', 'Je souhaite acquérir de l’expérience à l’étranger.', 'Desidero fare esperienza all’estero.', 'I would like to gain experience abroad.'],
  nove: ['Baví mě učit se nové věci.', 'Ich lerne gerne Neues.', 'J’aime apprendre de nouvelles choses.', 'Mi piace imparare cose nuove.', 'I enjoy learning new things.'],
  vracet: ['Hledám místo, kam se můžu vracet i další sezóny.', 'Ich suche einen Betrieb, in den ich auch in den nächsten Saisons zurückkommen kann.', 'Je cherche un établissement où je pourrai revenir les saisons suivantes.', 'Cerco un’azienda in cui poter tornare anche nelle prossime stagioni.', 'I am looking for an employer I can return to in future seasons.'],
  dlouho: ['Chci u vás zůstat delší dobu.', 'Ich möchte gerne längere Zeit bei Ihnen arbeiten.', 'J’aimerais travailler chez vous à long terme.', 'Vorrei lavorare da voi a lungo termine.', 'I would like to stay with you long term.'],
  spoleh: ['Je na mě spoleh a chodím včas.', 'Ich bin zuverlässig und pünktlich.', 'On peut compter sur moi et j’arrive toujours à l’heure.', 'Sono una persona affidabile e puntuale.', 'I am reliable and punctual.'],
  peclive: ['Záleží mi na pečlivé práci.', 'Sorgfältige Arbeit ist mir wichtig.', 'J’accorde de l’importance au travail soigné.', 'Per me è importante lavorare con cura.', 'I take care to do my work well.'],
  sam: ['Umím pracovat samostatně.', 'Ich kann selbstständig arbeiten.', 'Je sais travailler de manière autonome.', 'So lavorare in modo autonomo.', 'I can work independently.'],
  tym: ['Baví mě práce v týmu.', 'Ich arbeite gerne im Team.', 'J’aime travailler en équipe.', 'Mi piace lavorare in squadra.', 'I enjoy working in a team.'],
  lide: ['Baví mě práce s lidmi.', 'Der Kontakt mit Menschen macht mir Freude.', 'J’aime le contact avec les gens.', 'Mi piace il contatto con le persone.', 'I enjoy working with people.'],
  klid: ['I když je hodně práce, zůstávám v klidu.', 'Auch wenn viel los ist, bleibe ich ruhig.', 'Je garde mon calme même quand il y a beaucoup de travail.', 'Mantengo la calma anche quando c’è molto lavoro.', 'I stay calm even when it is busy.'],
  pomuzu: ['Pomůžu všude, kde je potřeba.', 'Ich helfe gerne überall, wo es nötig ist.', 'J’aide volontiers là où on a besoin de moi.', 'Aiuto volentieri dove serve.', 'I am happy to help wherever I am needed.'],
  venku: ['Baví mě práce venku.', 'Die Arbeit im Freien gefällt mir.', 'J’aime travailler en plein air.', 'Mi piace lavorare all’aperto.', 'I enjoy working outdoors.'],
  sila: ['Fyzická práce mi nevadí.', 'Körperliche Arbeit ist für mich kein Problem.', 'Le travail physique ne me pose pas de problème.', 'Il lavoro fisico non è un problema per me.', 'Physical work is no problem for me.'],
  brzy: ['Brzké vstávání mi nevadí.', 'Auch frühmorgens kann ich arbeiten.', 'Je peux commencer tôt le matin.', 'Posso iniziare presto la mattina.', 'I am happy to start early in the morning.'],
  vikend: ['Můžu pracovat i o víkendech a večer.', 'Ich kann auch am Wochenende und abends arbeiten.', 'Je peux aussi travailler le week-end et le soir.', 'Posso lavorare anche nel fine settimana e la sera.', 'I can also work at weekends and in the evenings.'],
  smeny: ['Můžu pracovat na směny.', 'Schichtarbeit ist für mich möglich.', 'Je peux aussi travailler en horaires alternés.', 'Sono disponibile anche a lavorare su turni.', 'I can also work shifts.'],
  prescas: ['Když je potřeba, zůstanu i přesčas.', 'Bei Bedarf leiste ich auch Überstunden.', 'Si nécessaire, je peux faire des heures supplémentaires.', 'Se necessario, posso fare gli straordinari.', 'I can work overtime when needed.'],
} satisfies Record<keyof typeof DUVODY_CS, Texty>;

/** Věta „chci zlepšit jazyk“ pro toho, kdo jazyk dopisu zatím vůbec neumí. */
export const UCIT_SE: Texty = ['Chci se naučit jazyk.', 'Ich möchte Deutsch lernen.', 'Je souhaite apprendre le français.', 'Desidero imparare l’italiano.', 'I would like to learn English.'];

/** Oslovení konkrétního člověka v dopise. `*` je příjmení. Německy se ve Švýcarsku za oslovením čárka nepíše. */
export const OSLOVENI = {
  z: ['Vážená paní *,', 'Sehr geehrte Frau *', 'Madame,', 'Gentile signora *,', 'Dear Ms *,'],
  m: ['Vážený pane *,', 'Sehr geehrter Herr *', 'Monsieur,', 'Egregio signor *,', 'Dear Mr *,'],
} satisfies Record<'z' | 'm', Texty>;
/** Totéž v adrese nahoře. */
export const PANI = { z: ['paní', 'Frau', 'Madame', 'Signora', 'Ms'], m: ['pan', 'Herr', 'Monsieur', 'Signor', 'Mr'] } satisfies Record<'z' | 'm', Texty>;

/** Pokračování věty „Pomůžu i …“, proto i s předložkou. */
export const POMOC = {
  place: ['na place', 'im Service', 'au service', 'in sala', 'with table service'],
  snidane: ['u snídaní', 'beim Frühstück', 'au petit-déjeuner', 'a colazione', 'with breakfast'],
  kuchyn: ['v kuchyni', 'in der Küche', 'en cuisine', 'in cucina', 'in the kitchen'],
  bar: ['na baru', 'an der Bar', 'au bar', 'al bar', 'at the bar'],
  pokoje: ['s úklidem pokojů', 'in der Zimmerreinigung', 'au nettoyage des chambres', 'nella pulizia delle camere', 'with cleaning rooms'],
  recepce: ['na recepci', 'an der Rezeption', 'à la réception', 'alla reception', 'at reception'],
  pradelna: ['v prádelně', 'in der Wäscherei', 'à la lingerie', 'in lavanderia', 'in the laundry'],
  udrzba: ['s údržbou', 'im Hausdienst', 'à l’entretien', 'nella manutenzione', 'with maintenance'],
  sklad: ['ve skladu', 'im Lager', 'à l’entrepôt', 'in magazzino', 'in the warehouse'],
} satisfies Record<keyof typeof POMOC_CS, Texty>;

export const KURZY = {
  hygiena: ['Hygiena potravin', 'Lebensmittelhygiene', 'Hygiène alimentaire', 'Igiene alimentare', 'Food hygiene'],
  barista: ['Kurz baristy', 'Barista-Kurs', 'Cours de barista', 'Corso da barista', 'Barista course'],
  barman: ['Barmanský kurz', 'Barkeeper-Kurs', 'Cours de barman', 'Corso da barman', 'Bartender course'],
  pomoc: ['První pomoc', 'Erste Hilfe', 'Premiers secours', 'Primo soccorso', 'First aid'],
  vozik: ['Vysokozdvižný vozík', 'Staplerausweis', 'Permis de cariste', 'Patentino per carrelli elevatori', 'Forklift licence'],
  svarec: ['Svářečský průkaz', 'Schweisserzertifikat', 'Certificat de soudeur', 'Certificato di saldatore', 'Welding certificate'],
  jerab: ['Jeřábnický průkaz', 'Kranführerausweis', 'Permis de grutier', 'Patente di gruista', 'Crane operator licence'],
  pila: ['Motorová pila', 'Motorsägenkurs', 'Cours de tronçonneuse', 'Corso per motosega', 'Chainsaw course'],
  lyze: ['Instruktor lyžování', 'Skilehrer-Ausbildung', 'Formation de moniteur de ski', 'Formazione di maestro di sci', 'Ski instructor training'],
  masaz: ['Masérský kurz', 'Massagekurs', 'Cours de massage', 'Corso di massaggio', 'Massage course'],
} satisfies Record<keyof typeof KURZY_CS, Texty>;

export const POCITAC = {
  office: ['Word a Excel', 'Word und Excel', 'Word et Excel', 'Word ed Excel', 'Word and Excel'],
  pokladna: ['Pokladní systémy', 'Kassensysteme', 'Systèmes de caisse', 'Sistemi di cassa', 'Till systems'],
  rezervace: ['Rezervační systémy', 'Reservationssysteme', 'Systèmes de réservation', 'Sistemi di prenotazione', 'Booking systems'],
  ucto: ['Účetní programy', 'Buchhaltungsprogramme', 'Logiciels de comptabilité', 'Programmi di contabilità', 'Accounting software'],
  cad: ['AutoCAD', 'AutoCAD', 'AutoCAD', 'AutoCAD', 'AutoCAD'],
} satisfies Record<keyof typeof POCITAC_CS, Texty>;

export const VOLNO = {
  hory: ['Turistika', 'Wandern', 'Randonnée', 'Escursionismo', 'Hiking'],
  lyze: ['Lyžování', 'Skifahren', 'Ski', 'Sci', 'Skiing'],
  kolo: ['Kolo', 'Velofahren', 'Vélo', 'Bicicletta', 'Cycling'],
  beh: ['Běh', 'Laufen', 'Course à pied', 'Corsa', 'Running'],
  lezeni: ['Lezení', 'Klettern', 'Escalade', 'Arrampicata', 'Climbing'],
  fotbal: ['Fotbal', 'Fussball', 'Football', 'Calcio', 'Football'],
  plavani: ['Plavání', 'Schwimmen', 'Natation', 'Nuoto', 'Swimming'],
  vareni: ['Vaření', 'Kochen', 'Cuisine', 'Cucina', 'Cooking'],
  hudba: ['Hudba', 'Musik', 'Musique', 'Musica', 'Music'],
  foto: ['Focení', 'Fotografieren', 'Photographie', 'Fotografia', 'Photography'],
  knihy: ['Čtení', 'Lesen', 'Lecture', 'Lettura', 'Reading'],
  cesty: ['Cestování', 'Reisen', 'Voyages', 'Viaggi', 'Travelling'],
} satisfies Record<keyof typeof VOLNO_CS, Texty>;

export const PRILOHY = {
  posudky: ['Posudky', 'Arbeitszeugnisse', 'Certificats de travail', 'Certificati di lavoro', 'Work references'],
  diplom: ['Doklad o vzdělání', 'Diplom', 'Diplôme', 'Diploma', 'Diploma'],
  kurzy: ['Osvědčení z kurzů', 'Kursbestätigungen', 'Attestations de cours', 'Attestati dei corsi', 'Course certificates'],
} satisfies Record<keyof typeof PRILOHY_CS, Texty>;

/** Velikost podniku: „80 míst“, „45 pokojů“. */
const POKOJU = ['pokojů', 'Zimmer', 'chambres', 'camere', 'rooms'] as const;
const MIST = ['míst', 'Plätze', 'places', 'posti', 'seats'] as const;
export const VELIKOST = { hotel: POKOJU, rest: MIST, bar: MIST, jid: MIST } satisfies Record<keyof typeof VELIKOST_CS, Texty>;

export const MISTA = {
  hotel: ['Hotel', 'Hotel', 'Hôtel', 'Hotel', 'Hotel'],
  rest: ['Restaurace', 'Restaurant', 'Restaurant', 'Ristorante', 'Restaurant'],
  bar: ['Kavárna nebo bar', 'Café/Bar', 'Café/bar', 'Bar', 'Café/bar'],
  jid: ['Jídelna', 'Kantine', 'Cantine', 'Mensa', 'Canteen'],
  lyze: ['Lyžařská škola', 'Skischule', 'École de ski', 'Scuola di sci', 'Ski school'],
  obchod: ['Obchod', 'Geschäft', 'Magasin', 'Negozio', 'Shop'],
  sklad: ['Sklad', 'Lager', 'Entrepôt', 'Magazzino', 'Warehouse'],
  firma: ['Firma', 'Firma', 'Entreprise', 'Azienda', 'Company'],
  stavba: ['Stavba', 'Baustelle', 'Chantier', 'Cantiere', 'Construction site'],
  dilna: ['Dílna', 'Werkstatt', 'Atelier', 'Officina', 'Workshop'],
  tovarna: ['Továrna', 'Fabrik', 'Usine', 'Fabbrica', 'Factory'],
  farma: ['Farma', 'Bauernhof', 'Ferme', 'Fattoria', 'Farm'],
  nemocnice: ['Nemocnice', 'Spital', 'Hôpital', 'Ospedale', 'Hospital'],
  skola: ['Škola', 'Schule', 'École', 'Scuola', 'School'],
  urad: ['Úřad', 'Behörde', 'Administration publique', 'Ente pubblico', 'Public authority'],
  domacnost: ['Domácnost', 'Privathaushalt', 'Ménage privé', 'Casa privata', 'Private household'],
} satisfies Record<keyof typeof MISTA_CS, Texty>;

/** Totéž do věty v dopise: „pracuji jako servírka v restauraci“. */
export const V_MISTE = {
  hotel: ['v hotelu', 'in einem Hotel', 'dans un hôtel', 'in un hotel', 'in a hotel'],
  rest: ['v restauraci', 'in einem Restaurant', 'dans un restaurant', 'in un ristorante', 'in a restaurant'],
  bar: ['v gastronomii', 'in der Gastronomie', 'dans la restauration', 'nella ristorazione', 'in the hospitality trade'],
  jid: ['v jídelně', 'in einer Kantine', 'dans une cantine', 'in una mensa', 'in a canteen'],
  lyze: ['v lyžařské škole', 'in einer Skischule', 'dans une école de ski', 'in una scuola di sci', 'at a ski school'],
  obchod: ['v obchodě', 'in einem Geschäft', 'dans un magasin', 'in un negozio', 'in a shop'],
  sklad: ['ve skladu', 'in einem Lager', 'dans un entrepôt', 'in un magazzino', 'in a warehouse'],
  firma: ['ve firmě', 'in einem Unternehmen', 'dans une entreprise', 'in un’azienda', 'at a company'],
  stavba: ['na stavbě', 'auf einer Baustelle', 'sur un chantier', 'in un cantiere', 'on a construction site'],
  dilna: ['v dílně', 'in einer Werkstatt', 'dans un atelier', 'in un’officina', 'in a workshop'],
  tovarna: ['v továrně', 'in einer Fabrik', 'dans une usine', 'in una fabbrica', 'in a factory'],
  farma: ['na farmě', 'auf einem Bauernhof', 'dans une ferme', 'in una fattoria', 'on a farm'],
  nemocnice: ['v nemocnici', 'in einem Spital', 'dans un hôpital', 'in un ospedale', 'in a hospital'],
  skola: ['ve škole', 'in einer Schule', 'dans une école', 'in una scuola', 'in a school'],
  urad: ['na úřadě', 'bei einer Behörde', 'dans une administration publique', 'in un ente pubblico', 'at a public authority'],
  domacnost: ['v domácnosti', 'in einem Privathaushalt', 'chez un particulier', 'in una casa privata', 'in a private household'],
} satisfies Record<keyof typeof MISTA_CS, Texty>;

export const ZEME = {
  cz: ['Česko', 'Tschechien', 'Tchéquie', 'Cechia', 'Czechia'],
  sk: ['Slovensko', 'Slowakei', 'Slovaquie', 'Slovacchia', 'Slovakia'],
  at: ['Rakousko', 'Österreich', 'Autriche', 'Austria', 'Austria'],
  de: ['Německo', 'Deutschland', 'Allemagne', 'Germania', 'Germany'],
  ch: ['Švýcarsko', 'Schweiz', 'Suisse', 'Svizzera', 'Switzerland'],
  it: ['Itálie', 'Italien', 'Italie', 'Italia', 'Italy'],
  fr: ['Francie', 'Frankreich', 'France', 'Francia', 'France'],
  gb: ['Velká Británie', 'Grossbritannien', 'Royaume-Uni', 'Regno Unito', 'United Kingdom'],
  pl: ['Polsko', 'Polen', 'Pologne', 'Polonia', 'Poland'],
  nl: ['Nizozemsko', 'Niederlande', 'Pays-Bas', 'Paesi Bassi', 'Netherlands'],
  es: ['Španělsko', 'Spanien', 'Espagne', 'Spagna', 'Spain'],
  ie: ['Irsko', 'Irland', 'Irlande', 'Irlanda', 'Ireland'],
  no: ['Norsko', 'Norwegen', 'Norvège', 'Norvegia', 'Norway'],
  us: ['USA', 'USA', 'États-Unis', 'Stati Uniti', 'USA'],
} satisfies Record<keyof typeof ZEME_CS, Texty>;

export const SKOLY = {
  zs: ['Základní škola', 'Obligatorische Schulzeit', 'École obligatoire', 'Scuola dell’obbligo', 'Compulsory schooling'],
  vyuc: ['Výuční list', 'Berufslehre mit Abschluss', 'Apprentissage avec diplôme', 'Apprendistato con diploma', 'Vocational certificate'],
  mat: ['Střední škola s maturitou', 'Mittelschule mit Matura', 'École secondaire avec maturité', 'Scuola superiore con maturità', 'Secondary school with final exam'],
  vos: ['Vyšší odborná škola', 'Höhere Fachschule', 'École supérieure', 'Scuola specializzata superiore', 'Higher vocational school'],
  vs: ['Vysoká škola', 'Hochschulabschluss', 'Diplôme universitaire', 'Laurea', 'University degree'],
} satisfies Record<keyof typeof SKOLY_CS, Texty>;

export interface Prace {
  z: Texty;
  m: Texty;
  /** Co se v té práci dělá. Zákazník zaškrtne jen to, co opravdu dělal. */
  u: readonly Texty[];
  /** Obvyklé místo, předvyplní se u minulé práce. */
  kde?: keyof typeof MISTA;
}

/** Nejčastější práce s vlastními, ručně psanými úkoly. */
export const PRACE = {
  obsluha: {
    kde: 'rest',
    z: ['Servírka', 'Servicemitarbeiterin', 'Serveuse', 'Cameriera', 'Waitress'],
    m: ['Číšník', 'Servicemitarbeiter', 'Serveur', 'Cameriere', 'Waiter'],
    u: [
      ['Obsluha hostů u stolu', 'Bedienung der Gäste am Tisch', 'Service à table', 'Servizio ai tavoli', 'Serving guests at the table'],
      ['Pokladna a vyúčtování', 'Kasse und Abrechnung', 'Caisse et décompte', 'Cassa e rendiconto', 'Till and cashing up'],
      ['Snídaně a bufet', 'Frühstück und Buffet', 'Petit-déjeuner et buffet', 'Colazione e buffet', 'Breakfast and buffet'],
      ['Příprava nápojů a kávy', 'Zubereitung von Getränken und Kaffee', 'Préparation de boissons et de cafés', 'Preparazione di bevande e caffè', 'Preparing drinks and coffee'],
      ['Svatby a větší akce', 'Hochzeiten und grössere Anlässe', 'Mariages et grands événements', 'Matrimoni e grandi eventi', 'Weddings and larger events'],
    ],
  },
  pokoje: {
    kde: 'hotel',
    z: ['Pokojská', 'Mitarbeiterin Zimmerreinigung', 'Femme de chambre', 'Addetta alle camere', 'Room attendant'],
    m: ['Pokojský', 'Mitarbeiter Zimmerreinigung', 'Valet de chambre', 'Addetto alle camere', 'Room attendant'],
    u: [
      ['Úklid pokojů a koupelen', 'Reinigung von Zimmern und Bädern', 'Nettoyage des chambres et des salles de bains', 'Pulizia di camere e bagni', 'Cleaning rooms and bathrooms'],
      ['Převlékání postelí', 'Betten beziehen', 'Changement des draps', 'Cambio delle lenzuola', 'Changing bed linen'],
      ['Úklid chodeb a společných prostor', 'Reinigung von Gängen und Gemeinschaftsräumen', 'Nettoyage des couloirs et des espaces communs', 'Pulizia di corridoi e spazi comuni', 'Cleaning corridors and shared areas'],
      ['Praní a žehlení', 'Waschen und Bügeln', 'Lavage et repassage', 'Lavaggio e stiratura', 'Washing and ironing'],
      ['Doplňování minibaru', 'Auffüllen der Minibar', 'Réapprovisionnement du minibar', 'Rifornimento del minibar', 'Restocking the minibar'],
    ],
  },
  kuchar: {
    kde: 'rest',
    z: ['Kuchařka', 'Köchin', 'Cuisinière', 'Cuoca', 'Cook'],
    m: ['Kuchař', 'Koch', 'Cuisinier', 'Cuoco', 'Cook'],
    u: [
      ['Příprava teplých jídel', 'Zubereitung warmer Speisen', 'Préparation de plats chauds', 'Preparazione di piatti caldi', 'Preparing hot meals'],
      ['Studená kuchyně', 'Kalte Küche', 'Cuisine froide', 'Cucina fredda', 'Cold kitchen'],
      ['Dezerty', 'Desserts', 'Desserts', 'Dessert', 'Desserts'],
      ['Objednávky a kontrola zásob', 'Bestellungen und Lagerkontrolle', 'Commandes et contrôle des stocks', 'Ordini e controllo delle scorte', 'Orders and stock control'],
      ['Dodržování hygieny v kuchyni', 'Einhaltung der Küchenhygiene', 'Respect des règles d’hygiène en cuisine', 'Rispetto delle norme igieniche in cucina', 'Following kitchen hygiene rules'],
    ],
  },
  pomoc: {
    kde: 'rest',
    z: ['Pomocnice v kuchyni', 'Küchenhilfe', 'Aide de cuisine', 'Aiuto cucina', 'Kitchen assistant'],
    m: ['Pomocník v kuchyni', 'Küchenhilfe', 'Aide de cuisine', 'Aiuto cucina', 'Kitchen assistant'],
    u: [
      ['Mytí nádobí', 'Abwasch', 'Plonge', 'Lavaggio delle stoviglie', 'Washing up'],
      ['Krájení a příprava surovin', 'Rüsten und Vorbereiten der Zutaten', 'Coupe et préparation des ingrédients', 'Taglio e preparazione degli ingredienti', 'Cutting and preparing ingredients'],
      ['Příprava salátů a příloh', 'Vorbereitung von Salaten und Beilagen', 'Préparation de salades et de garnitures', 'Preparazione di insalate e contorni', 'Preparing salads and side dishes'],
      ['Úklid kuchyně', 'Reinigung der Küche', 'Nettoyage de la cuisine', 'Pulizia della cucina', 'Cleaning the kitchen'],
      ['Příjem a ukládání zboží', 'Annahme und Einräumen der Ware', 'Réception et rangement des marchandises', 'Ricezione e sistemazione della merce', 'Receiving and storing goods'],
    ],
  },
  recepce: {
    kde: 'hotel',
    z: ['Recepční', 'Rezeptionistin', 'Réceptionniste', 'Receptionist', 'Receptionist'],
    m: ['Recepční', 'Rezeptionist', 'Réceptionniste', 'Receptionist', 'Receptionist'],
    u: [
      ['Příjezdy a odjezdy hostů', 'An- und Abreise der Gäste', 'Arrivées et départs des clients', 'Arrivi e partenze degli ospiti', 'Guest check-in and check-out'],
      ['Rezervace', 'Reservationen', 'Réservations', 'Prenotazioni', 'Reservations'],
      ['Telefon a e-maily', 'Telefon und E-Mails', 'Téléphone et e-mails', 'Telefono ed e-mail', 'Phone and e-mails'],
      ['Platby a účtenky', 'Zahlungen und Rechnungen', 'Paiements et factures', 'Pagamenti e fatture', 'Payments and invoices'],
      ['Tipy na výlety pro hosty', 'Ausflugstipps für Gäste', 'Conseils d’excursions aux clients', 'Consigli per le escursioni agli ospiti', 'Giving guests tips for trips'],
    ],
  },
  bar: {
    kde: 'bar',
    z: ['Barmanka', 'Barkeeperin', 'Barmaid', 'Barista', 'Bartender'],
    m: ['Barman', 'Barkeeper', 'Barman', 'Barista', 'Bartender'],
    u: [
      ['Míchání nápojů', 'Mixen von Getränken', 'Préparation de cocktails', 'Preparazione di cocktail', 'Mixing drinks'],
      ['Příprava kávy', 'Zubereitung von Kaffee', 'Préparation de cafés', 'Preparazione di caffè', 'Making coffee'],
      ['Obsluha hostů na baru', 'Bedienung der Gäste an der Bar', 'Service au bar', 'Servizio al banco', 'Serving guests at the bar'],
      ['Pokladna a vyúčtování', 'Kasse und Abrechnung', 'Caisse et décompte', 'Cassa e rendiconto', 'Till and cashing up'],
      ['Objednávky a zásoby', 'Bestellungen und Lager', 'Commandes et stocks', 'Ordini e scorte', 'Orders and stock'],
    ],
  },
  lyze: {
    kde: 'lyze',
    z: ['Instruktorka lyžování', 'Skilehrerin', 'Monitrice de ski', 'Maestra di sci', 'Ski instructor'],
    m: ['Instruktor lyžování', 'Skilehrer', 'Moniteur de ski', 'Maestro di sci', 'Ski instructor'],
    u: [
      ['Výuka dětí', 'Unterricht für Kinder', 'Cours pour enfants', 'Lezioni per bambini', 'Teaching children'],
      ['Výuka dospělých', 'Unterricht für Erwachsene', 'Cours pour adultes', 'Lezioni per adulti', 'Teaching adults'],
      ['Skupinové lekce', 'Gruppenunterricht', 'Cours collectifs', 'Lezioni di gruppo', 'Group lessons'],
      ['Soukromé lekce', 'Privatunterricht', 'Cours privés', 'Lezioni private', 'Private lessons'],
    ],
  },
  udrzba: {
    kde: 'hotel',
    z: ['Údržbářka', 'Mitarbeiterin Technischer Dienst', 'Agente de maintenance', 'Addetta alla manutenzione', 'Maintenance worker'],
    m: ['Údržbář', 'Mitarbeiter Technischer Dienst', 'Agent de maintenance', 'Addetto alla manutenzione', 'Maintenance worker'],
    u: [
      ['Drobné opravy', 'Kleine Reparaturen', 'Petites réparations', 'Piccole riparazioni', 'Small repairs'],
      ['Malování', 'Malerarbeiten', 'Travaux de peinture', 'Lavori di pittura', 'Painting'],
      ['Péče o zahradu a okolí', 'Pflege von Garten und Umgebung', 'Entretien du jardin et des abords', 'Cura del giardino e degli esterni', 'Looking after the garden and grounds'],
      ['Úklid sněhu', 'Schneeräumung', 'Déneigement', 'Sgombero della neve', 'Clearing snow'],
    ],
  },
  prodej: {
    kde: 'obchod',
    z: ['Prodavačka', 'Verkäuferin', 'Vendeuse', 'Commessa', 'Sales assistant'],
    m: ['Prodavač', 'Verkäufer', 'Vendeur', 'Commesso', 'Sales assistant'],
    u: [
      ['Obsluha zákazníků', 'Bedienung der Kundschaft', 'Service à la clientèle', 'Servizio alla clientela', 'Serving customers'],
      ['Pokladna', 'Kasse', 'Caisse', 'Cassa', 'Till'],
      ['Doplňování zboží', 'Auffüllen der Ware', 'Mise en rayon', 'Rifornimento degli scaffali', 'Restocking shelves'],
    ],
  },
  sklad: {
    kde: 'sklad',
    z: ['Skladnice', 'Lagermitarbeiterin', 'Magasinière', 'Magazziniera', 'Warehouse worker'],
    m: ['Skladník', 'Lagermitarbeiter', 'Magasinier', 'Magazziniere', 'Warehouse worker'],
    u: [
      ['Příprava objednávek', 'Kommissionieren von Bestellungen', 'Préparation de commandes', 'Preparazione degli ordini', 'Picking orders'],
      ['Příjem a výdej zboží', 'Warenannahme und Warenausgabe', 'Réception et sortie des marchandises', 'Ricezione e uscita della merce', 'Receiving and issuing goods'],
      ['Balení', 'Verpacken', 'Emballage', 'Imballaggio', 'Packing'],
    ],
  },
  vyroba: {
    kde: 'tovarna',
    z: ['Dělnice ve výrobě', 'Produktionsmitarbeiterin', 'Ouvrière de production', 'Operaia di produzione', 'Production worker'],
    m: ['Dělník ve výrobě', 'Produktionsmitarbeiter', 'Ouvrier de production', 'Operaio di produzione', 'Production worker'],
    u: [
      ['Práce na lince', 'Arbeit am Fliessband', 'Travail à la chaîne', 'Lavoro alla catena di montaggio', 'Assembly line work'],
      ['Obsluha strojů', 'Bedienung von Maschinen', 'Conduite de machines', 'Uso di macchinari', 'Operating machines'],
      ['Kontrola kvality', 'Qualitätskontrolle', 'Contrôle de la qualité', 'Controllo della qualità', 'Quality control'],
    ],
  },
  lanovka: {
    kde: 'firma',
    z: ['Obsluha lanovky a vleku', 'Mitarbeiterin Seilbahn', 'Employée de remontées mécaniques', 'Addetta agli impianti di risalita', 'Ski lift attendant'],
    m: ['Obsluha lanovky a vleku', 'Mitarbeiter Seilbahn', 'Employé de remontées mécaniques', 'Addetto agli impianti di risalita', 'Ski lift attendant'],
    u: [
      ['Pomoc hostům při nástupu a výstupu', 'Hilfe beim Ein- und Aussteigen', 'Aide à l’embarquement et au débarquement', 'Assistenza alla salita e alla discesa', 'Helping guests get on and off'],
      ['Kontrola jízdenek', 'Billettkontrolle', 'Contrôle des billets', 'Controllo dei biglietti', 'Checking tickets'],
      ['Odklízení sněhu', 'Schneeräumung', 'Déneigement', 'Sgombero della neve', 'Clearing snow'],
      ['Dohled na provoz lanovky', 'Überwachung des Seilbahnbetriebs', 'Surveillance de l’installation', 'Sorveglianza dell’impianto', 'Monitoring the lift'],
    ],
  },
  stavba: {
    kde: 'stavba',
    z: ['Pomocná dělnice na stavbě', 'Bauhilfsarbeiterin', 'Aide-maçonne', 'Manovale edile', 'Construction labourer'],
    m: ['Pomocný dělník na stavbě', 'Bauhilfsarbeiter', 'Aide-maçon', 'Manovale edile', 'Construction labourer'],
    u: [
      ['Přenášení materiálu', 'Materialtransport auf der Baustelle', 'Transport de matériaux sur le chantier', 'Trasporto di materiali in cantiere', 'Carrying materials on site'],
      ['Bourací práce', 'Abbrucharbeiten', 'Travaux de démolition', 'Lavori di demolizione', 'Demolition work'],
      ['Míchání betonu a malty', 'Mischen von Beton und Mörtel', 'Préparation du béton et du mortier', 'Preparazione di calcestruzzo e malta', 'Mixing concrete and mortar'],
      ['Úklid stavby', 'Baustellenreinigung', 'Nettoyage du chantier', 'Pulizia del cantiere', 'Cleaning the site'],
    ],
  },
  uklid: {
    kde: 'firma',
    z: ['Uklízečka', 'Reinigungskraft', 'Agente d’entretien', 'Addetta alle pulizie', 'Cleaner'],
    m: ['Uklízeč', 'Reinigungskraft', 'Agent d’entretien', 'Addetto alle pulizie', 'Cleaner'],
    u: [
      ['Úklid kanceláří', 'Reinigung von Büros', 'Nettoyage de bureaux', 'Pulizia di uffici', 'Cleaning offices'],
      ['Úklid domácností', 'Reinigung von Privathaushalten', 'Nettoyage chez des particuliers', 'Pulizia di abitazioni private', 'Cleaning private homes'],
      ['Mytí oken', 'Fensterreinigung', 'Nettoyage des vitres', 'Pulizia dei vetri', 'Window cleaning'],
    ],
  },
  ridic: {
    kde: 'firma',
    z: ['Řidička', 'Fahrerin', 'Chauffeuse', 'Autista', 'Driver'],
    m: ['Řidič', 'Fahrer', 'Chauffeur', 'Autista', 'Driver'],
    u: [
      ['Rozvoz zboží', 'Auslieferung von Waren', 'Livraison de marchandises', 'Consegna di merci', 'Delivering goods'],
      ['Nakládka a vykládka', 'Be- und Entladen', 'Chargement et déchargement', 'Carico e scarico', 'Loading and unloading'],
    ],
  },
  kancelar: {
    kde: 'firma',
    z: ['Pracovnice v kanceláři', 'Büromitarbeiterin', 'Employée de bureau', 'Impiegata d’ufficio', 'Office clerk'],
    m: ['Pracovník v kanceláři', 'Büromitarbeiter', 'Employé de bureau', 'Impiegato d’ufficio', 'Office clerk'],
    u: [
      ['Telefon a e-maily', 'Telefon und E-Mails', 'Téléphone et e-mails', 'Telefono ed e-mail', 'Phone and e-mails'],
      ['Práce s počítačem', 'Arbeit am Computer', 'Travail sur ordinateur', 'Lavoro al computer', 'Computer work'],
      ['Doklady a faktury', 'Belege und Rechnungen', 'Documents et factures', 'Documenti e fatture', 'Paperwork and invoices'],
    ],
  },
} satisfies Record<string, Prace>;
