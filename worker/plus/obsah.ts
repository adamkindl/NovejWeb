// Texty členské sekce. Čísla platí pro rok 2027, každý blok má zdroj a datum ověření.
import { slova, vety } from './slovnicek';

const N = '\u00a0';
const kc = (n: number) => `${String(n).replace(/\B(?=(\d{3})+$)/g, N)}${N}CHF`;
const OVERENO = `Platí pro rok${N}2027. Ověřeno 1.${N}1.${N}2027.`;

/** Kousek stránky. radky: název, text a případně odkaz. seznam: k odškrtnutí. tabulka: první řádek je hlavička. */
export type Blok =
  | { t: 'radky'; h?: string; r: [string, string, string?, string?][] }
  | { t: 'seznam'; h: string; id: string; r: string[] }
  | { t: 'tabulka'; h?: string; r: string[][] }
  | { t: 'text'; h?: string; p: string };
export interface Stranka { h: string; p: string; b: Blok[]; z: string }

/** Minimální mzdy L-GAV za měsíc od roku 2027. Druhé číslo platí se sezónní smlouvou do 30. 4. 2027. */
const minima: [string, number, number][] = [
  ['Bez vyučení', 3735, 3713],
  ['Bez vyučení, s kurzem Progresso', 3967, 3943],
  ['Dvouleté vyučení (EBA)', 4094, 4070],
  ['Vyučení, 3 roky (EFZ)', 4555, 4528],
  ['Vyučení a 6 dní dalšího kurzu v oboru', 4663, 4635],
  ['Odborná zkouška (Berufsprüfung)', 5325, 5293],
];

const stranky: Record<string, Stranka> = {
  smlouva: {
    h: 'Smlouva', p: 'Projdi si ji, než ji podepíšeš. Co splňuje, odškrtni.',
    b: [
      { t: 'seznam', h: 'Než řekneš ano', id: 'nabidka', r: ['Firma existuje a na telefonu z jejího webu o nabídce vědí.', 'Nikomu neplatím nic předem.', 'Smlouvu mám v ruce dřív, než zaplatím cestu.', 'Pas ani číslo karty nikomu neposílám.'] },
      { t: 'seznam', h: 'Co má být ve smlouvě', id: 'smlouva', r: ['Jméno firmy a moje jméno.', 'Den nástupu. U doby určité i den konce.', 'Co budu dělat a kde.', 'Hrubá mzda a jestli je k ní 13. plat.', 'Kolik hodin týdně.', 'Zkušební a výpovědní doba.', 'Cena pokoje a jídla, když je dává zaměstnavatel.'] },
      { t: 'radky', h: 'Věty, které v ní potkáš', r: [
        ['Das Arbeitsverhältnis ist befristet bis…', 'Doba určitá. Skončí sama. Dřív ji jde ukončit, jen když to smlouva dovoluje, po dohodě nebo ze závažného důvodu.'],
        ['Das Arbeitsverhältnis ist unbefristet.', 'Doba neurčitá. Končí výpovědí.'],
        ['Die Probezeit beträgt 14 Tage.', `Zkušební doba 14${N}dní. V hotelech a restauracích jde písemně prodloužit až na 3 měsíce.`],
        ['Die wöchentliche Arbeitszeit beträgt 43,5 Stunden.', `V pořádku v sezónních podnicích. V jiných hotelech a restauracích je to nejvýš 42 hodin, v malých 45.`],
        ['zuzüglich 13. Monatslohn', 'Třináctý plat dostaneš navíc. Slovo „inklusive“ by znamenalo, že už je ve mzdě.'],
        ['Es gilt der L-GAV des Gastgewerbes.', 'Dobrá zpráva. Platí společná pravidla pro hotely a restaurace.'],
      ] },
      { t: 'radky', h: 'Kde zpozornět', r: [
        ['Überstunden sind im Lohn inbegriffen.', 'Přesčasy v ceně. V hotelech a restauracích s běžnou mzdou to neplatí. Dostaneš za ně volno, nebo peníze.'],
        ['Lohn während der Einführungszeit', `Nižší mzda na zaučení. Smí být nejvýš o 8${N}% nižší, písemně a na omezenou dobu.`],
        ['Für Bruchschäden werden monatlich… abgezogen.', 'Paušál za rozbité nádobí. V hotelech a restauracích je zakázaný. Škodu platíš, jen když ji způsobíš schválně nebo hrubou nedbalostí.'],
        ['Trinkgeld wird an den Lohn angerechnet.', 'Spropitné se v hotelech a restauracích do mzdy počítat nesmí.'],
      ] },
    ],
    z: `Zdroje: L-GAV a zákon OR. ${OVERENO} Jsou to obecné informace, ne právní rada k tvojí smlouvě. S konkrétní smlouvou v hotelu nebo restauraci zdarma poradí Kontrollstelle L-GAV, 061${N}227${N}95${N}55.`,
  },
  pravidla: {
    h: 'Hodiny a volno', p: 'Co ti patří v hotelu a restauraci a co jinde.',
    b: [
      { t: 'tabulka', r: [['', 'Hotely a restaurace', 'Jinde podle zákona'], ['Hodin týdně', '42, v sezónních podnicích 43,5, v malých 45', 'podle smlouvy, nejvýš 45 nebo 50 podle oboru'], ['Volno', '2 dny týdně', 'nejvýš 6 dní práce po sobě, když pracuješ i v neděli'], ['Mezi směnami', '11 hodin, jednou týdně smí být 8', 'stejně'], ['Přesčas', `volno, nebo peníze 100${N}%, někdy 125${N}%`, `volno, nebo peníze 125${N}%, smlouva to může změnit`], ['Dovolená', '5 týdnů', '4 týdny, do 20 let 5 týdnů'], ['Placené svátky', '6 dní za rok', 'záleží na kantonu a smlouvě'], ['Rozpis směn', '2 týdny předem, v sezónních podnicích 1 týden', 'podle smlouvy']] },
      { t: 'tabulka', h: 'Kolik ti patří za kratší práci v hotelu', r: [['Délka práce', 'Dovolená', 'Svátky', `13. plat z 3${N}735${N}CHF`], ['3 měsíce', '8,8 dne', '1,5 dne', `934${N}CHF`], ['4 měsíce', '11,7 dne', '2 dny', `1${N}245${N}CHF`], ['5 měsíců', '14,6 dne', '2,5 dne', `1${N}556${N}CHF`], ['6 měsíců', '17,5 dne', '3 dny', `1${N}868${N}CHF`], ['9 měsíců', '26,3 dne', '4,5 dne', `2${N}801${N}CHF`]] },
      { t: 'text', p: `Dovolená se tu počítá v kalendářních dnech, tedy i s víkendy. Co nevybereš, to ti při odchodu zaplatí.` },
      { t: 'radky', h: `Kdy je přesčas za 125${N}%`, r: [['Neeviduje hodiny', 'Zaměstnavatel musí tvoje hodiny zapisovat.'], ['Nedává stav přesčasů', 'Každý měsíc ti ho má dát písemně.'], ['Neplatí včas', 'Nejpozději s poslední výplatou.']] },
      { t: 'text', p: `Stačí, aby jedno z toho nesplnil, a v hotelu nebo restauraci ti za přesčas patří 125${N}%.` },
    ],
    z: `Zdroje: L-GAV, SECO a zákon o práci. ${OVERENO}`,
  },
  prijezd: {
    h: 'Povolení a příjezd', p: 'Záleží na tom, jak dlouho budeš pracovat.',
    b: [
      { t: 'tabulka', r: [['Jak dlouho', 'Co potřebuješ', 'Kdo to zařídí'], ['Do 3 měsíců v roce', 'jen ohlášení', 'zaměstnavatel, nejpozději den před nástupem'], ['Déle, smlouva kratší než rok', 'povolení L', 'ty, na obci'], ['Smlouva na rok a víc', 'povolení B', 'ty, na obci']] },
      { t: 'text', p: 'Tři měsíce se počítají za celý kalendářní rok dohromady, i když změníš zaměstnavatele.' },
      { t: 'seznam', h: 'Než odjedeš', id: 'odjezd', r: ['Smlouva podepsaná oběma stranami, kopie doma i v telefonu.', 'Platný pas nebo občanka.', 'Odjezd oznámený české zdravotní pojišťovně.', 'Adresa prvního bydlení a číslo na někoho tam.', 'Peníze na první měsíc. Mzda přijde až na jeho konci.', 'Výuční list a jeho překlad, řidičák.'] },
      { t: 'seznam', h: 'Na obec si vezmi', id: 'obec', r: ['Pas nebo občanku.', 'Smlouvu nebo potvrzení od zaměstnavatele s délkou a rozsahem práce.', 'Peníze na poplatek. Kolik to je, se zeptej předem.', 'Co ještě chtějí, třeba nájemní smlouvu nebo fotky. Každá obec to má jinak.'] },
      { t: 'seznam', h: 'První měsíc', id: 'mesic', r: ['Ohlášení nebo přihlášení na obci je hotové.', 'Vím, kam se píšou hodiny a kdy chodí výplata.', 'Pokoj je nafocený.', 'Mám účet na výplatu.', 'Vybral jsem zdravotní pojišťovnu.', 'Zkontroloval jsem první výplatní pásku.'] },
    ],
    z: `Zdroje: úřad SEM a ch.ch. ${OVERENO}`,
  },
  pojisteni: {
    h: 'Jak vybrat pojištění', p: 'Povinné krytí je u všech pojišťoven stejné. Vybíráš cenu, spoluúčast a lékaře.',
    b: [
      { t: 'tabulka', r: [['Situace', 'Začátek', 'Do kdy'], ['Práce do 3 měsíců, jen ohlášení', 'první den práce', 'hned'], ['Povolení L nebo B', 'den přihlášení na obci', 'do 3 měsíců, platí i zpětně']] },
      { t: 'radky', h: 'Postup', r: [['Kanton a obec', 'Cena se řídí tím, kde bydlíš. Vybereš ji v části Pojišťovny.'], ['Spoluúčast', `Skoro vždy je nejlepší 300, nebo 2${N}500${N}CHF, nic mezi tím. Vyšší ber, jen když máš ty peníze stranou.`], ['Úraz', `Vyškrtni ho, když pracuješ aspoň 8 hodin týdně u jednoho zaměstnavatele. Ušetříš kolem 7${N}%.`], ['Lékař', `Když budeš nejdřív volat na linku nebo chodit k jednomu lékaři, ušetříš obvykle kolem 13${N}%.`], ['Přihláška', 'Dopis máš hotový v Papírech.', '#papiry/poj', 'Napsat přihlášku']] },
      { t: 'tabulka', h: `Kdy se vyplatí spoluúčast 2${N}500${N}CHF`, r: [['Pojištěný v kalendářním roce', 'Když lékař a léky stojí méně než'], ['3 měsíce', `asi 700${N}CHF`], ['6 měsíců', `asi 1${N}100${N}CHF`], ['9 měsíců', `asi 1${N}500${N}CHF`], ['12 měsíců', `asi 1${N}900${N}CHF`]] },
      { t: 'radky', h: 'Co platíš u lékaře', r: [['Spoluúčast', `300 až 2${N}500${N}CHF za kalendářní rok. Od prosince do dubna se do jedné práce vejdou dvě.`], [`10${N}% z účtu`, `Teprve potom, nejvýš 700${N}CHF za rok.`], ['Nemocnice', `K tomu 15${N}CHF za den.`]] },
      { t: 'text', p: 'Jestli ti do 3 měsíců stačí česká kartička pojištěnce, jsme v úředních zdrojích nenašli. Rozhoduje kanton, zeptej se ho před odjezdem.' },
    ],
    z: `Zdroje: úřad BAG, vyhláška KVV, ceny na rok 2027. ${OVERENO}`,
  },
  mzda: {
    h: 'Kolik máš dostat', p: 'V hotelech a restauracích platí minimum v celém Švýcarsku. Hrubého, za měsíc a plný úvazek, od 18 let.',
    b: [
      { t: 'tabulka', r: [['Vzdělání', 'Od roku 2027', `Sezónní smlouva do 30.${N}4.`], ...minima.map(([n, a, b]) => [n, kc(a), kc(b)])] },
      { t: 'radky', r: [
        ['Hodinová mzda', `Při 43,5${N}hodinách týdně aspoň 19,76${N}CHF bez vyučení a 24,10${N}CHF s vyučením. K tomu náhrada za dovolenou, svátky a 13. plat.`],
        ['Český výuční list', 'Rovnocenné vzdělání se uznává. Pošli ho i s překladem hned s životopisem a zeptej se, kam tě zařadí.'],
        ['Mzda na zaučení', `Smí být nejvýš o 8${N}% nižší, jen písemně a na omezenou dobu.`],
        ['13. plat', 'Patří ti od prvního dne, i když neodpracuješ celý rok. Přijdeš o něj, jen když práce skončí ve zkušební době.'],
        ['Jiné obory', 'Můžou mít vlastní smlouvu s minimem. Najdeš je na webu GAV-Service.', 'https://www.gav-service.ch', 'Hledat obor'],
      ] },
    ],
    z: `Zdroj: L-GAV, mzdy 2027. ${OVERENO} Jak se L-GAV potkává s minimální mzdou některých kantonů a měst, ověřené nemáme.`,
  },
  dane: {
    h: 'Daně', p: 'Ve Švýcarsku ti daň strhne zaměstnavatel z každé výplaty.',
    b: [
      { t: 'tabulka', h: 'Písmeno na výplatní pásce', r: [['Tarif', 'Pro koho'], ['A', 'svobodný, bez dětí v domácnosti'], ['B', 'v manželství, vydělává jen jeden'], ['C', 'v manželství, vydělávají oba'], ['H', 'sám s dětmi v domácnosti']] },
      { t: 'text', p: 'Číslo za písmenem je počet dětí. Y znamená s církevní daní, N bez ní. Když do žádné církve ve Švýcarsku nepatříš a máš na pásce Y, ozvi se zaměstnavateli. Jen Jura má pro svobodné bez dětí vždycky Y.' },
      { t: 'radky', r: [
        ['Vrácení daně', `O nové vyměření si řekni, než se odhlásíš na obci. Když zůstáváš, máš čas do 31.${N}března dalšího roku. Úřad pak počítá skutečné výdaje. Rozmysli si to, může vyjít i vyšší daň.`],
        ['Chyba v dani', `Když ti strhli daň podle špatného tarifu, požádej úřad o opravu do 31.${N}března dalšího roku.`],
        ['Přiznání v Česku', 'Kdo měl za rok jen mzdu od švýcarského zaměstnavatele zdaněnou ve Švýcarsku, přiznání podávat nemusí. S jiným příjmem s ním počítej.', '/clanky/dane-v-cesku-z-prace-ve-svycarsku/', 'Celý článek'],
        ['Co si schovat', 'Lohnausweis, výplatní pásky, smlouvu a potvrzení o zaplacené dani.', '#papiry/pos', 'Napsat si o Lohnausweis'],
      ] },
    ],
    z: `Zdroje: ch.ch, tarify ESTV 2027, zákon o přímé dani DBG a český zákon o daních z příjmů. ${OVERENO} Není to daňové poradenství.`,
  },
  potize: {
    h: 'Když je něco špatně', p: 'Nejdřív piš, potom volej. Co nemáš písemně, to se špatně dokazuje.',
    b: [
      { t: 'radky', h: 'Výplata nepřišla nebo nesedí', r: [['Zeptej se písemně', 'E-mail stačí. Napiš částku a datum, do kdy čekáš odpověď.', '#papiry/vyzva', 'Napsat výzvu'], ['Zavolej na L-GAV', `V hotelu a restauraci. Radí po telefonu, 061${N}227${N}95${N}55, po až pá 8.30 až 11.30 a 13.30 až 17.00.`], ['Smírčí úřad', 'Schlichtungsbehörde v kantonu, kde pracuješ. Pokusí se vás dohodnout.'], ['Pracovní soud', `Do 30${N}000${N}CHF bez soudních poplatků. Když prohraješ, můžeš platit náklady druhé strany.`]] },
      { t: 'radky', h: 'Onemocníš', r: [['Zavolej hned', 'První den, ještě před směnou.'], ['Potvrzení od lékaře', 'V hotelech a restauracích od 4. dne, smlouva ho může chtít i dřív. Doruč ho do týdne.'], ['Kolik dostaneš', `V hotelech a restauracích 88${N}% mzdy, potom 80${N}% z pojištění.`]] },
      { t: 'radky', h: 'Úraz', r: [['Řekni to zaměstnavateli', 'I když se stal ve volnu na lyžích. Hlásí ho on.'], ['U lékaře řekni „Unfall“', 'A jméno zaměstnavatele. Účet pak nejde přes zdravotní pojišťovnu a neplatíš spoluúčast.']] },
      { t: 'radky', h: 'Nebezpečí', r: [['Policie 117', 'Pas ti nikdo brát nesmí a vyhrožovat taky ne.'], ['Záchranka 144', 'Volání je zdarma.']] },
    ],
    z: `Zdroje: L-GAV, soudy kantonu Curych, ch.ch a SEM. ${OVERENO} Jsou to obecné informace, ne právní rada.`,
  },
  vypoved: {
    h: 'Výpověď', p: 'Smlouva na dobu určitou skončí sama. U neurčité hlídej den, kdy výpověď dorazí.',
    b: [
      { t: 'tabulka', r: [['Kdy', 'Hotely a restaurace', 'Jinde podle zákona'], ['Zkušební doba', '3 dny', '7 dní'], ['1. rok', '1 měsíc ke konci měsíce', '1 měsíc ke konci měsíce'], ['2. až 5. rok', '1 měsíc ke konci měsíce', '2 měsíce ke konci měsíce'], ['6. až 9. rok', '2 měsíce ke konci měsíce', '2 měsíce ke konci měsíce']] },
      { t: 'text', p: 'Smlouva může určit něco jiného. Počítá se den, kdy dopis dorazí, ne kdy ho pošleš.' },
      { t: 'seznam', h: 'Poslední den máš dostat', id: 'konec', r: ['Celou mzdu i za přesčasy, nevybranou dovolenou a svátky.', 'Poměrnou část 13. platu.', 'Konečné vyúčtování.', 'Pracovní posudek (Arbeitszeugnis).', 'Lohnausweis na daně.'] },
      { t: 'radky', r: [['Saldo aller Ansprüche', 'Touhle větou potvrzuješ, že už po zaměstnavateli nic nechceš. Podepiš ji, až máš peníze i vyúčtování a sedí ti.'], ['Dopisy', 'Výpověď a žádost o posudek jsou v Papírech.', '#papiry/pos', 'Napsat dopis']] },
    ],
    z: `Zdroje: L-GAV a zákon OR. ${OVERENO}`,
  },
  navrat: {
    h: 'Návrat domů', p: 'Některé papíry se nejlíp shánějí na místě. Vyřiď je, než odjedeš.',
    b: [
      { t: 'seznam', h: 'Než odjedeš', id: 'navrat', r: ['Odhlásit se na obci a vzít si potvrzení.', 'Poslat odhlášku zdravotní pojišťovně.', 'Vypovědět pokoj a předat ho s protokolem.', 'Zrušit účet, telefon a další smlouvy.', 'Požádat o Lohnausweis a posudek.', 'Požádat o formulář U1.', `Zapsat si číslo AHV. Má 13 číslic a začíná 756.`] },
      { t: 'radky', h: 'Doma', r: [
        ['Zdravotní pojišťovna', 'Přihlas se do 8 dnů od návratu. Dolož, že jsi byl pojištěný ve Švýcarsku.'],
        ['Podpora v nezaměstnanosti', 'Práce ve Švýcarsku se počítá. Potřebuješ aspoň 12 měsíců pojištění za poslední 2 roky a formulář U1.', '#papiry/u1', 'Požádat o U1'],
        ['Penzijní fond', 'Fond se zeptá, kam peníze poslat. Povinnou část ti při návratu do Česka hotově nevyplatí, pokud jsi tu povinně důchodově pojištěný. Zůstane na zvláštním účtu do důchodu.'],
        ['Důchod', 'Když ve Švýcarsku odvádíš aspoň rok, dostaneš odtud jednou i důchod za tu dobu. Schovej si pásky.'],
      ] },
    ],
    z: `Zdroje: VZP, MPSV, SECO a AHV/IV. ${OVERENO}`,
  },
};

export const obsah = {
  minima, stranky, slovnicek: { vety, slova },
  banky: {
    radky: [
      { n: 'neon', c: `0${N}CHF`, t: `Karta stojí jednou 20${N}CHF. U plateb kartou v cizí měně si vezmou 0,35${N}% navíc.`, p: 'Jaké povolení chtějí, na ceníku nepíšou. Zeptej se předem.', url: 'https://www.neon-free.ch/en/plans' },
      { n: 'Yuh', c: `0${N}CHF`, t: `Platba v eurech do zemí SEPA je zdarma. Směna měny stojí 0,95${N}%.`, p: 'Musíš bydlet ve Švýcarsku a mít povolení v ruce. Potvrzení o žádosti nestačí.', url: 'https://www.yuh.com/en/pricing/' },
      { n: 'PostFinance', c: `5${N}CHF`, t: `Tarif Smart. Když se odstěhuješ ze Švýcarska, platíš 25${N}CHF měsíčně navíc.`, p: 'Účet musí otevřít každému, kdo ve Švýcarsku bydlí.', url: 'https://www.postfinance.ch/en/private/paying-saving/banking-packages/banking-packages-for-adults.html' },
      { n: 'Wise', c: `0${N}Kč`, t: 'Směňuje za středový kurz a poplatek ukáže předem.', p: 'Hodí se na posílání výplaty domů.', url: 'https://wise.com/cz/pricing/' },
      { n: 'Revolut', c: `0${N}Kč`, t: `Tarif Standard. Ve všední dny bez poplatku do 25${N}000${N}Kč měsíčně, pak a o víkendu 1${N}%.`, p: 'Hodí se na placení kartou.', url: 'https://www.revolut.com/en-CZ/legal/standard-fees/' },
    ],
    zdroj: `Podle ceníků z 1.${N}1.${N}2027.`,
  },
  bydleni: {
    pokoj: `345${N}CHF`, strava: `645${N}CHF`,
    uvod: 'Tolik platíš za měsíc v hotelech a restauracích, když nemáte písemně domluveno něco jiného. Platíš jen to, co opravdu využiješ. Když pokoj s někým sdílíš, má být zpravidla levnější.',
    radky: [
      ['Kauce', 'Nejvýš tři měsíční nájmy. Musí ležet na bankovním účtu na tvoje jméno, ne u pronajímatele.'],
      ['Výpověď', 'Zařízený pokoj jde bez delší domluvy vypovědět dva týdny předem ke konci měsíce. Byt tři měsíce předem.'],
      ['Potřebuješ odejít dřív', 'Najdi za sebe nájemníka, který si nájem může dovolit a vezme smlouvu za stejných podmínek.'],
      ['Než pošleš peníze', 'Neplať za byt, který jsi neviděl a na který nemáš smlouvu. Kauce na soukromý účet je špatné znamení.'],
      ['Když přebíráš pokoj', 'Nafoť ho a každé poškození sepište. Bez toho můžou chtít peníze po tobě.'],
    ],
    zdroj: `Zdroje: L-GAV, sazby daňové správy ESTV a zákon OR. Platí pro rok${N}2027, ověřeno 1.${N}1.${N}2027.`,
  },
  prace: {
    jazyky: [
      ['Němčina', 'Aargau, Appenzell, Basel, Bern, Curych, Glarus, Graubünden, Luzern, Nidwalden, Obwalden, Schaffhausen, Schwyz, Solothurn, St. Gallen, Thurgau, Uri, Zug, část Fribourgu a Valais.'],
      ['Francouzština', 'Ženeva, Vaud, Neuchâtel, Jura, větší část Fribourgu a Valais, část kantonu Bern.'],
      ['Italština', 'Ticino a jižní údolí kantonu Graubünden.'],
    ],
    radky: [
      ['Job-Room', 'Největší pracovní portál ve Švýcarsku, provozuje ho stát. Zdarma.', 'https://www.job-room.ch'],
      ['EURES', 'Poradci na českém Úřadu práce. Radí zdarma i s prací ve Švýcarsku.', 'https://up.gov.cz/eures'],
      ['Přímo hotely', 'Na webu hotelu hledej odkaz „Jobs“ nebo „Karriere“.', ''],
      ['Agentury v Česku', 'Ověř si ji v seznamu ministerstva práce. Peníze od tebe chtít nesmí.', 'https://mpsv.gov.cz/hledani-agentur-prace'],
      ['Agentury ve Švýcarsku', 'Musí mít povolení. Seznam vede úřad SECO.', 'https://www.seco.admin.ch/de/private-arbeitsvermittlung-und-personalverleih'],
    ],
    zdroj: 'Místa sami nenabízíme a nikoho nedoporučujeme zaměstnavatelům.',
  },
  // Novinky zatím píšeme ručně. Každá musí mít úřední zdroj.
  novinky: [
    { n: `Minimální mzda v hotelech je v roce 2027 od 3${N}735${N}CHF`, t: `Platí pro lidi bez vyučení, hrubého za měsíc. Se sezónní smlouvou je do 30.${N}4.${N}2027 ještě 3${N}713${N}CHF. Podívej se, jestli máš ve smlouvě aspoň tolik.`, z: 'L-GAV, tabulka mezd 2027', url: 'https://www.l-gav.ch' },
    { n: `Dálniční známka na rok 2027 stojí 40${N}CHF`, t: `Platí do 31.${N}1.${N}2028. Koupíš ji i online. Kup ji, než vjedeš na dálnici.`, z: 'e-vignette.ch', url: 'https://www.e-vignette.ch' },
    { n: 'Ceny zdravotního pojištění na rok 2027 jsou venku', t: 'Najdeš je v části Pojišťovny. Porovnej si svoji pojišťovnu s nejlevnější.', z: `BAG, 29.${N}9.${N}2026`, url: 'https://www.priminfo.admin.ch' },
  ],
};
