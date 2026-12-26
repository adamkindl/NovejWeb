import type { MISTA_CS, SKOLY_CS, ZEME_CS } from '../../src/scripts/prihlaska/typy';

// Slovník pro životopis a dopis. Všechny texty jsou napevno, nic se nepřekládá strojem za běhu.
// Je jen na serveru, prohlížeč z něj před zaplacením nic nedostane. Ostatní profese jsou v profese.ts.
// Pořadí jazyků je všude stejné: česky, německy, francouzsky, italsky, anglicky.
// Němčina je švýcarská: bez ß, „Führerausweis“, „Freundliche Grüsse“.

export type Texty = readonly [string, string, string, string, string];

export const T = {
  prace: ['Pracovní zkušenosti', 'Berufserfahrung', 'Expérience professionnelle', 'Esperienza professionale', 'Work experience'],
  skola: ['Vzdělání', 'Ausbildung', 'Formation', 'Formazione', 'Education'],
  jaz: ['Jazyky', 'Sprachen', 'Langues', 'Lingue', 'Languages'],
  dalsi: ['Další údaje', 'Weitere Angaben', 'Autres informations', 'Altre informazioni', 'Further details'],
  kon: ['Kontakt', 'Kontakt', 'Contact', 'Contatti', 'Contact'],
  umim: ['Co umím', 'Was ich kann', 'Ce que je sais faire', 'Cosa so fare', 'What I can do'],
  od: ['Můžu nastoupit', 'Verfügbar ab', 'Disponible dès le', 'Disponibile dal', 'Available from'],
  byt: ['Ubytování', 'Unterkunft', 'Logement', 'Alloggio', 'Accommodation'],
  stat: ['Občanství', 'Staatsangehörigkeit', 'Nationalité', 'Nazionalità', 'Nationality'],
  rid: ['Řidičský průkaz', 'Führerausweis', 'Permis de conduire', 'Patente di guida', 'Driving licence'],
  tel: ['Telefon', 'Telefon', 'Téléphone', 'Telefono', 'Phone'],
  nar: ['Datum narození', 'Geburtsdatum', 'Date de naissance', 'Data di nascita', 'Date of birth'],
  foto: ['Fotka', 'Foto', 'Photo', 'Foto', 'Photo'],
  dosud: ['dosud', 'heute', 'à ce jour', 'oggi', 'present'],
  ref: ['Reference', 'Referenzen', 'Références', 'Referenze', 'References'],
  refv: ['Na vyžádání', 'Auf Anfrage', 'Sur demande', 'Su richiesta', 'On request'],
  cestina: ['Čeština', 'Tschechisch', 'Tchèque', 'Ceco', 'Czech'],
  slovencina: ['Slovenština', 'Slowakisch', 'Slovaque', 'Slovacco', 'Slovak'],
  de: ['Němčina', 'Deutsch', 'Allemand', 'Tedesco', 'German'],
  en: ['Angličtina', 'Englisch', 'Anglais', 'Inglese', 'English'],
  fr: ['Francouzština', 'Französisch', 'Français', 'Francese', 'French'],
  it: ['Italština', 'Italienisch', 'Italien', 'Italiano', 'Italian'],
  M: ['rodilý mluvčí', 'Muttersprache', 'langue maternelle', 'lingua madre', 'native speaker'],
} satisfies Record<string, Texty>;

export const OBCANSTVI = {
  cz: ['Česko (EU)', 'Tschechien (EU)', 'République tchèque (UE)', 'Repubblica Ceca (UE)', 'Czech Republic (EU)'],
  sk: ['Slovensko (EU)', 'Slowakei (EU)', 'Slovaquie (UE)', 'Slovacchia (UE)', 'Slovakia (EU)'],
} satisfies Record<string, Texty>;

export const RIDICAK = {
  ne: ['nemám', 'keiner', 'aucun', 'nessuna', 'none'],
  b: ['skupina B', 'Kategorie B', 'catégorie B', 'categoria B', 'category B'],
} satisfies Record<string, Texty>;

export const BYDLENI = {
  hledam: ['hledám pokoj', 'Zimmer gesucht', 'chambre souhaitée', 'cerco una camera', 'room needed'],
  mam: ['mám vlastní', 'vorhanden', 'déjà trouvé', 'già disponibile', 'not needed'],
} satisfies Record<string, Texty>;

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

export const ZEME = {
  cz: ['Česko', 'Tschechien', 'République tchèque', 'Repubblica Ceca', 'Czech Republic'],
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
    kde: 'lyze',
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
