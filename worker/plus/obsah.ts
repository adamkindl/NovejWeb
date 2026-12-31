// Texty členské sekce. Čísla platí pro rok 2027, každý blok má zdroj a datum ověření.
const N = '\u00a0';

export const obsah = {
  banky: {
    radky: [
      { n: 'neon', c: `0${N}CHF`, t: `Karta stojí jednou 20${N}CHF. U plateb kartou v cizí měně si vezmou 0,35${N}% navíc.`, p: 'Jaké povolení chtějí, na ceníku nepíšou. Zeptej se předem.', url: 'https://www.neon-free.ch/en/plans' },
      { n: 'Yuh', c: `0${N}CHF`, t: `Platba v eurech do zemí SEPA je zdarma. Směna měny stojí 0,95${N}%.`, p: 'Musíš bydlet ve Švýcarsku a mít povolení v ruce. Potvrzení o žádosti nestačí.', url: 'https://www.yuh.com/en/pricing/' },
      { n: 'PostFinance', c: `5${N}CHF`, t: `Tarif Smart. Když se odstěhuješ ze Švýcarska, platíš 25${N}CHF měsíčně navíc.`, p: 'Účet musí otevřít každému, kdo ve Švýcarsku bydlí.', url: 'https://www.postfinance.ch/en/private/paying-saving/banking-packages/banking-packages-for-adults.html' },
      { n: 'Wise', c: `0${N}Kč`, t: 'Směňuje za středový kurz a poplatek ukáže předem.', p: 'Hodí se na posílání výplaty domů.', url: 'https://wise.com/cz/pricing/' },
      { n: 'Revolut', c: `0${N}Kč`, t: `Tarif Standard. Ve všední dny bez poplatku do 25${N}000${N}Kč měsíčně, pak a o víkendu 1${N}%.`, p: 'Hodí se na placení kartou.', url: 'https://www.revolut.com/en-CZ/legal/standard-fees/' },
    ],
    zdroj: `Podle ceníků z 25.${N}12.${N}2026, Wise a Revolut z 17.${N}12.${N}2026.`,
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
    zdroj: `Zdroje: L-GAV, sazby daňové správy ESTV a zákon OR. Ověřeno 23.${N}12.${N}2026.`,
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
