// Fakta navíc pro AI asistenta, podle článku. Články jsou schválně krátké a tyhle podrobnosti v nich nejsou,
// lidé se na ně ale ptají. Platí stejné pravidlo jako všude: jen to, co je ověřené v DATA-OVERENO.md.
// Když se číslo nebo pravidlo změní v článku, zkontroluj i tady.

export const extraFacts: Record<string, string[]> = {
  'cisnik-ve-svycarsku': [
    'Smlouva L-GAV je závazná pro všechny restaurace, bary a hotely ve Švýcarsku, i když podnik není v žádném svazu. Méně než její minimum smíš dostat jen při snížení mzdy na začátku.',
    'Minimální mzdy jsou hrubé částky za měsíc na plný úvazek. Rozhoduje vzdělání, ne pozice.',
    'U hodinové mzdy se k minimu připočítává dovolená 10,65 %, svátky 2,27 % a 13. plat 8,33 %.',
  ],
  'co-se-ti-strhne-ze-mzdy': [
    'Sociální pojištění 5,3 % je důchod (AHV 4,35 %), invalidita (IV 0,7 %) a náhrada výdělku (EO 0,25 %).',
    'Srážkovou daň platí zahraniční zaměstnanci bez povolení C. Neplatí ji ten, kdo má manžela nebo manželku s povolením C nebo se švýcarským pasem.',
    '13. plat ze zákona automaticky není, záleží na smlouvě. V restauracích a hotelech ho zaručuje kolektivní smlouva L-GAV.',
  ],
  'zdravotni-pojisteni': [
    'Příklad pro delší pobyt: přijedeš 1. prosince, pojištění si sjednej nejpozději do 1. března. Když to stihneš, platí zpětně od 1. prosince a zpětně zaplatíš i pojistné.',
    'Přirážka za pozdní uzavření se platí, jen když zpoždění není omluvitelné.',
    'Při práci do 3 měsíců pojištění končí s koncem práce, nejpozději odjezdem ze Švýcarska.',
  ],
  'prace-do-3-mesicu-ohlaseni': [
    'Ohlášení je práce zaměstnavatele, ne tvoje. Platí pro práci do 3 měsíců (90 dní) v roce.',
    'Povolení L se dává nejvýš na 364 dní.',
  ],
  'jak-poznat-neduveryhodnou-agenturu': [
    'Česká agentura si nesmí nechat zaplatit ani srážkou ze mzdy. Povolení jí vydává ministerstvo práce.',
    'Zápisné 45 CHF smí švýcarská agentura chtít jen jednou za zakázku. K provizi může přičíst DPH.',
    'Švýcarská agentura, která zprostředkovává práci ze zahraničí, potřebuje povolení kantonu a k tomu povolení SECO.',
    'Ve smlouvě si zkontroluj hrubou mzdu, pracovní dobu a srážky za ubytování a jídlo.',
  ],
  'prace-ve-svycarsku-bez-agentury': [
    'Agentura není povinná. Jako občan EU se můžeš ucházet o práci přímo u švýcarské firmy a za zprostředkování pak nikomu nic neplatíš.',
  ],
  'prescasy-a-dovolena': [
    'V restauracích a hotelech dává kolektivní smlouva L-GAV víc dovolené než zákon: 5 týdnů ročně.',
    'Příplatek 25 % za přesčas jde písemnou dohodou snížit nebo úplně vyloučit.',
  ],
  'instruktor-lyzovani-ve-svycarsku': [
    'Ze mzdy instruktora se strhávají stejné odvody a daň jako u jiné práce. Zdravotní pojištění si platí zvlášť.',
  ],
  'podpora-v-nezamestnanosti-po-navratu': [
    'Na úřadu práce se zaregistruj jako uchazeč o zaměstnání. Do 52 let trvá podpora 5 měsíců.',
    'Během roku 2027 se má podpora do 52 let v prvních dvou měsících snížit z 80 % na 65 % čistého výdělku, další měsíce zůstávají 50 % a 40 %. Sněmovna to schválila 9. 12. 2026, k 1. 1. 2027 zákon čekal na Senát, takže datum začátku není jisté. Do té doby platí 80 %. Aktuální stav řekne úřad práce.',
  ],
};

/** Na co odpověď nemáme ověřenou. Asistent to má říct rovnou a poradit, kde se zeptat. */
export const unknowns: string[] = [
  'Jestli k výjimce ze švýcarského zdravotního pojištění stačí české pojištění a česká (evropská) kartička pojištěnce, nevíme. Rozhoduje o tom kanton, tam se zeptej.',
  'Kolik přesně se strhne na penzijní pojištění (BVG) a na úraz mimo práci (NBU): řekne zaměstnavatel, je to ve smlouvě.',
  'Jaký bankovní účet je potřeba na výplatu a co chce banka k jeho založení: řekne zaměstnavatel nebo banka.',
  'Jak český úřad práce počítá výši podpory ze švýcarské mzdy: řekne úřad práce.',
  'Minimální mzda mimo restaurace a hotely a jak s L-GAV souvisí minimální mzdy jednotlivých kantonů a měst: řekne kanton nebo zaměstnavatel.',
  'Srážková daň pro ženaté, vdané a lidi s dětmi: kalkulačka počítá jen svobodné bez dětí, vlastní sazbu do ní jde zadat.',
];
