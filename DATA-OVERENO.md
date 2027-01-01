# Ověřená data pro kalkulačku (stav k 1. 1. 2027, čísla pro rok 2027)

1. 1. 2027 večer: znovu otevřené zdroje všech článků (SECO, SEM, BAG, BSV, ch.ch, WEKA, Beobachter, BASPO, L-GAV, GAV-Service, fedlex, zákony 435/2004 ve znění od 1. 1. 2027 a 586/1992, MPSV, Úřad práce). Všechno sedí. L-GAV je závazný do 31. 12. 2027, vstupní hranice BVG je 23 040 CHF. Novější vydání zatím nemají: BAG časté otázky, MPSV poučení o podpoře, AVG (1. 1. 2026), GebV-AVG (1. 1. 2014).

1. 1. 2027: znovu zkontrolováno, všechna čísla sedí. Tarify ESTV 2027 beze změny (stejný soubor). Merkblatt 2.01 a 2.08 už vyšly ve vydání k 1. 1. 2027: 5,3 %, 1,1 %, strop 148 200 CHF, strava a ubytování 33 CHF denně / 990 CHF měsíčně. Časté otázky BAG o povinném pojištění jsou dál vydání 2026. U novely podpory v nezaměstnanosti jsme schválení v Senátu nenašli.

27. 12. 2026: znovu zkontrolováno. Soubor tarifů ESTV 2027 je beze změny, Merkblatt 2.01 je dál vydání k 1. 1. 2026 (5,3 % a 990 CHF platí), zprávu o schválení novely podpory v nezaměstnanosti v Senátu jsme nenašli. Kurz měn v kalkulačce je opravdu z ECB (předtím služba míchala kurzy víc bank).

26. 12. 2026: čísla pro rok 2027 jsou na webu. Tarify ESTV se od 22. 12. nezměnily (stejný soubor), Merkblatt 2.01 a otázky BAG pro rok 2027 ještě nevyšly.

22. 12. 2026: přechod na rok 2027. Starší oddíly níž popisují rok 2026, u těchto položek platí tohle:

| Položka | Od 1. 1. 2027 | Zdroj |
|---|---|---|
| Srážková daň | tarify 2027, A0, všech 26 kantonů (JU dál jen A0Y; GE, NE, TI, VD, VS jen A0N) | ESTV „Schweiz 2027 TXT“: https://www.estv2.admin.ch/qst/2027/loehne/tar2027txt.zip |
| AHV/IV/EO 5,3 %, ALV 1,1 %, strop ALV 148 200 CHF | beze změny; Merkblatt 1.2027 vypisuje všechny změny a tyhle mezi nimi nejsou | https://www.ahv-iv.ch/p/1.2027.d |
| BVG, vstupní hranice mzdy | 23 040 CHF ročně (2026: 22 680) | Merkblatt 1.2027, bod 14; BSV: https://www.bsv.admin.ch/dam/de/sd-web/7b0mzel2zpRw/d_neue-Betraege-2027_bf.pdf |
| Průměrné prémie zdravotního pojištění | 26+: 434–765 CHF, 19–25: 311–566 CHF | BAG, tabulka 2026/2027 (`src/data/healthPremiums.json`) |
| Minimální mzdy L-GAV | Ia 3 735, Ib 3 967, II 4 094, IIIa 4 555, IIIb 4 663, IV 5 325 CHF | l-gav.ch, 28. 9. 2026: https://l-gav.ch/fileadmin/user_upload/20260928-mi-mindestl%C3%B6hne-2027-l-gav-gastgewerbe-DE.pdf ; text smlouvy: https://l-gav.ch/fileadmin/user_upload/Brosch%C3%BCre_deu_L%C3%B6hne_2027.pdf |
| L-GAV se sezónní smlouvou (Saisonarbeitsvertrag, čl. 34) | nové mzdy až od 1. 5. 2027, do 30. 4. 2027 platí mzdy 2026 | tamtéž |
| ČR: podpora v nezaměstnanosti | do změny zákona dál 80 / 50 / 40 %. Novela (do 52 let 65 % v prvních 2 měsících, strop 60 % průměrné mzdy) prošla 9. 12. 2026 Sněmovnou a čeká na Senát, účinnost nejistá. Po vyhlášení upravit článek o podpoře a `src/data/asistentFakta.ts` | MPSV, ověřeno 27. 12. 2026: https://mpsv.gov.cz/snemovna-schvalila-zmeny-podpory-v-nezamestnanosti-a-pri-rekvalifikaci-starsim-uchazecum-o-zamestnani-zustane-vyssi-podpora-v-nezamestnanosti-rodicum-a-pecujicim-se-zvysi |
| L-GAV hodinově při 43,5 h | Ia 19,76, IIIa 24,10 CHF; po snížení o 8 %: Ia 3 436,20, IIIa 4 190,60 CHF měsíčně | GastroSuisse, září 2026: https://gastrosuisse.ch/assets/de/recht/l-gav/gastgewerbliche-loehne/gastrosuisse-merkblatt-tabelle-mindestloehne-l-gav-2027.pdf |
| Strava a ubytování | beze změny, 990 CHF měsíčně (ESTV N2/2007 je dál nejnovější) | https://www.estv.admin.ch/dam/de/sd-web/ZVmW0a6DHqu8/dbst-mb-n2-2007-de.pdf |
| ČR: hranice příjmů pro daňové přiznání | 100 000 Kč, poprvé za rok 2027 (přiznání na jaře 2028); za rok 2026 dál 50 000 Kč. Vedlejší příjmy zaměstnanců (§ 38g odst. 2) 40 000 místo 20 000 Kč, na webu není | zákon č. 180/2026 Sb., § 30 body 21 a 22, přechodné ustanovení § 31 bod 1: https://www.zakonyprolidi.cz/cs/2026-180 |

Beze změny v textech: povolení a ohlášení, přesčasy, dovolená, povinnost zdravotního pojištění, úrazové pojištění.
Neověřeno: jak se minimální mzda města Curych (23,90 CHF za hodinu od 1. 1. 2027, zaměstnavatelé mají čas do 31. 12. 2027) a kantonální minimální mzdy mají k L-GAV. Na webu proto nejsou.

21. 12. 2026: znovu ověřena fakta v PDF checklistu (`design-source/checklist-pdf/checklist.html`).
- Přesčasy: písemnou dohodou jde příplatek 25 % snížit nebo úplně vyloučit (SECO: https://www.seco.admin.ch/de/faq-ueberstunden).
- 13. plat: závisí na smlouvě nebo GAV (čl. 322 OR); L-GAV čl. 12 dává celý 13. plat, čl. 17 pět týdnů dovolené (https://www.gav-service.ch/gav/700001).
- Zdravotní pojištění: při včasném uzavření se zpětně platí i pojistné, přirážka je jen při neomluveném zpoždění (BAG FAQ 2026, body 8 a 9). U povolení L uvádí BAG začátek povinnosti dnem přihlášení na obci, v PDF necháváme bezpečnější „od začátku pobytu“.
- Srážková daň: platí ji zahraniční zaměstnanci bez povolení C, ne když má manžel/ka povolení C nebo švýcarský pas (https://www.ch.ch/de/steuern-und-finanzen/steuerarten/quellensteuer/).
- NBU: od 8 hodin týdně u jednoho zaměstnavatele (https://www.ahv-iv.ch/p/6.05.d). BVG: ne u smlouvy nejvýš na 3 měsíce (https://www.ahv-iv.ch/p/6.06.d).
- Tarify srážkové daně 2027 už ESTV zveřejnila (Schweiz 2027 TXT, 18. 12. 2026).

17. 12. 2026: zkontrolovány všechny zdrojové odkazy na webu. Přesměrovaný odkaz SECO na přesčasy nahrazen novým (https://www.seco.admin.ch/de/faq-ueberstunden), zrušený glosář BSV nahrazen stránkou BSV o BVG. Tarify srážkové daně 2027 ESTV zatím nezveřejnila (stránka nabízí jen 2026), kalkulačka proto dál počítá s rokem 2026.

Znovu ověřeno 15. 12. 2026: sazby AHV/IV/EO a ALV (Merkblatt 2.01 a 2.08), tarify srážkové daně (soubory ESTV staženy znovu a shodné s daty na webu), zákon o zaměstnanosti § 14, 58 a 60 (znění 1. 7.–31. 12. 2026), AVG čl. 2, 9 a 12 (znění k 1. 1. 2026, novější není), GebV-AVG čl. 2 a 3 (znění k 1. 1. 2014, novější není), SEM Meldeverfahren a úrazové pojištění BU/NBU (Beobachter). Dále přesčasy (SECO, čl. 321c OR), dovolená (SECO, čl. 329a OR), registrace na obci a povolení L/B (SEM FAQ, SEM Ausweis L), zdravotní pojištění při práci do 3 měsíců a lhůta 3 měsíců s přirážkou (BAG, FAQ 2026) a tabulka průměrných prémií 2026/2027 (BAG, zveřejněno 29. 9. 2026, stále aktuální). Pozor: od 1. 1. 2027 platí prémie 2027 a nové tarify srážkové daně, web zatím počítá s rokem 2026.

Pro Claude Code: do `src/data/calculator.ts` dávej jen hodnoty z části „Ověřeno". Vše z části „Neověřeno" označ `TODO: ověřit` a v kalkulačce zobraz upozornění. U každé hodnoty drž zdroj a datum.

## Ověřeno (oficiální zdroje, rok 2026)

| Položka | Hodnota | Zdroj |
|---|---|---|
| AHV/IV/EO, podíl zaměstnance | 5,3 % z hrubé mzdy (AHV 4,35 + IV 0,7 + EO 0,25) | ahv-iv.ch, Merkblatt 2.01 (stav k 1. 1. 2027): https://www.ahv-iv.ch/p/2.01.d |
| ALV (nezaměstnanost), podíl zaměstnance | 1,1 % z části mzdy do 148 200 CHF/rok | tentýž zdroj; potvrzeno ahv-iv.ch (Merkblatt 2.08): https://www.ahv-iv.ch/p/2.08.d |
| Úrazové pojištění v práci (BU) | platí zaměstnavatel, ze mzdy se neodečítá | Beobachter / UVG: https://www.beobachter.ch/geld/versicherungen/unfallversicherung-knie-kaputt-unfall-oder-nicht |
| Úrazové pojištění mimo práci (NBU) | povinné od průměrně 8 hodin týdně u jednoho zaměstnavatele; prémie se odečítá zaměstnanci ze mzdy, výše závisí na odvětví a pojišťovně | https://www.beobachter.ch/geld/versicherungen/so-sind-sie-bei-unfallen-richtig-abgesichert-606468 |
| Práce do 3 měsíců (90 dní) v roce, občan EU/EFTA | bez povolení, ale zaměstnavatel musí práci nahlásit (Meldeverfahren), nejpozději den před nástupem | https://www.ch.ch/de/arbeit/als-auslander-in-der-schweiz-arbeiten/ a SEM: https://www.sem.admin.ch/de/meldeverfahren |
| Práce déle než 3 měsíce, méně než rok | povolení L (Kurzaufenthaltsbewilligung) | https://www.weka.ch/themen/personal/arbeitsvertraege-und-reglemente/arbeitsbewilligungen/article/kurzaufenthaltsbewilligung-euefta-die-bestimmungen-der-l-bewilligung/ |
| Zdravotní pojištění (KVG), práce do 3 měsíců | občané EU/EFTA pracující ≤ 3 měsíce (Meldeverfahren) jsou pojištěni povinně od začátku pracovního poměru, ledaže mají rovnocenné soukromé pojištění pro léčbu ve Švýcarsku; o osvobození rozhoduje kanton. Pojištění končí koncem práce, nejpozději odjezdem. Ověřeno 12. 11. 2026 a znovu 15. 12. 2026 přímo na stránce BAG. | BAG: https://www.bag.admin.ch/de/krankenversicherung-kurzarbeitende-in-der-schweiz |
| Průměrné měsíční prémie OKP podle kantonu | tabulka BAG „Kantonale monatliche Durchschnittsprämien 2026/2027“, dospělí 26+ a mladí dospělí 19–25, franšíza 300 s úrazem, zveřejněno 29. 9. 2026. V repu v `src/data/healthPremiums.json` (generuje `scripts/build-health-premiums.mjs`). Je to průměr kantonu, skutečná cena závisí na pojišťovně, franšíze a modelu. | BAG: https://www.bag.admin.ch/de/krankenversicherung-praemienvergleich |
| Jazyky kantonů (stránka Kantony) | Čtyři kantony jsou úředně vícejazyčné: Bern (němčina, francouzština), Fribourg a Valais (francouzština, němčina), Graubünden (němčina, rétorománština, italština). Ticino italsky, Ženeva, Vaud, Neuchâtel a Jura francouzsky (Romandie), ostatní německy. Ověřeno 16. 12. 2026. V repu `src/data/cantonPages.ts`. | EDA: https://www.aboutswitzerland.eda.admin.ch/en/language, https://www.plurilingua.admin.ch/dam/en/sd-web/wgN8O5waA2LA/20260518_Swiss%20plurilingualism%20%E2%80%93%20a%20brief%20guide.pdf |

| Přesčasy (Überstunden) | Ze zákona mzda + příplatek aspoň 25 %, nebo se souhlasem obou volno aspoň stejně dlouhé (bez příplatku). Smlouvou (písemně), NAV nebo GAV jde upravit jinak. Ověřeno 24. 11. 2026, znovu 15. 12. 2026. | SECO FAQ, čl. 321c OR: https://www.seco.admin.ch/de/faq-ueberstunden |
| Dovolená | Aspoň 4 týdny ročně, do dovršení 20 let 5 týdnů (čl. 329a OR). Kratší nejde sjednat. Ověřeno 24. 11. 2026, znovu 15. 12. 2026. | SECO FAQ Ferien: https://www.seco.admin.ch/de/faq-ferien ; ch.ch: https://www.ch.ch/de/arbeit/arbeitszeit/ferien--feiertage-und-arbeitsabwesenheiten/ |
| Registrace na obci (EU/EFTA, práce nad 3 měsíce) | Do 14 dnů od příjezdu a před nástupem do práce; předkládá se platný pas/OP a písemné potvrzení zaměstnavatele (smlouva s délkou a rozsahem). Obec může chtít další doklady. Ověřeno 24. 11. 2026, znovu 15. 12. 2026. | SEM FAQ volný pohyb osob: https://www.sem.admin.ch/de/faq-personenfreizuegigkeit |
| Povolení L / B | Smlouva kratší než rok → L EU/EFTA (nejvýš 364 dní), na rok a déle (365+ dní) → B EU/EFTA. Ověřeno 24. 11. 2026, znovu 15. 12. 2026. | SEM: https://www.sem.admin.ch/de/ausweis-l-eu-efta-kurzaufenthaltsbewilligung ; Weisungen FZA |
| Zdravotní pojištění při pobytu | Uzavřít do 3 měsíců od vzniku povinnosti (začátek pobytu); při včasném uzavření platí zpětně, při pozdním až od uzavření a s přirážkou (čl. 3 a 5 KVG). Ověřeno 24. 11. 2026, znovu 15. 12. 2026. | BAG FAQ Versicherungspflicht 2026: https://www.bag.admin.ch/dam/de/sd-web/bN8mlQd4BiyU/FAQ%20Versicherungspflicht_2026.pdf ; KVG (fedlex) |

## Neověřeno (nutné doplnit)

- **Doklady k registraci:** nájemní smlouva, pasové fotky a rodný list nejsou v oficiálních zdrojích jako povinné; obec si je může vyžádat. V checklistu jen jako „zeptej se na obci“.
- **Pojištění u cizinců s povolením:** zda 3měsíční lhůta běží od registrace na obci (starší výklad), nebo od vzniku pobytu, neověřeno proti aktuální KVV.
- **Bankovní účet:** že je k němu potřeba potvrzení o registraci, neověřeno.

- **Zdravotní pojištění:** pravidlo i průměrné prémie jsou ověřené (viz výše). Neověřeno zůstává, co přesně BAG považuje za „rovnocenné soukromé pojištění“ (zda stačí české pojištění s EHIC) a jak se u krátkého pobytu účtují neúplné měsíce. Zeptat se příslušného kantonu (seznam: https://www.bag.admin.ch/dam/de/sd-web/viK3gYRu2XFy/kantonale%20Stellen%20Befreiung%20OKP%202026%20(d).pdf).
- **Důchodové pojištění (BVG):** pravidlo je dohledané 18. 11. 2026: smlouva nejvýš na 3 měsíce se nepojišťuje (BVV 2, čl. 1j), delší ano, pokud roční mzda přesáhne 22 680 CHF (BSV, stránka „Altersvorsorge in der beruflichen Vorsorge“: https://www.bsv.admin.ch/de/altersvorsorge-beruflichen-vorsorge; od 1. 1. 2027 je hranice 23 040 CHF, ověřeno 17. 12. 2026). Starý glosář BSV už neexistuje. Neověřeno zůstává, kolik se strhává: sazbu určuje pensijní fond zaměstnavatele, proto se nepočítá. Znění čl. 1j zkontrolovat přímo na fedlex.admin.ch.
- **Výše NBU:** není pevná, závisí na zaměstnavateli (odhady 0,5–1,5 % jsou z neoficiálních zdrojů). Do kalkulačky dát jako zadatelné pole.
- **Česká strana:** daňová rezidence, hlášení pojišťovně, formulář A1 / potvrzení o sociálním pojištění, vyplacení daně v ČR. Nezkoumáno.
- **Náklady:** ubytování, strava, doprava. Nezkoumáno (ceny se liší regionálně a zaměstnavatel často ubytování nabízí).

## Srážková daň (Quellensteuer) – ověřeno, oficiální tarify ESTV 2026

- **Zdroj:** tarifní soubory pro mzdové systémy, „Schweiz 2026 TXT" (`tar2026txt.zip`, vydáno 4. 3. 2026), staženo 11. 11. 2026 a znovu 15. 12. 2026 (beze změny) z https://www.estv.admin.ch/de/quellensteuertarife-import-in-lohnbuchhaltungssysteme
- **Formát:** dokument ESTV „Aufbau und Recordformate der Quellensteuer-Tarife ab 2025 (Löhne)". Tarify jsou vždy pro měsíční příjem. Pravidlo: daň = mzda × sazba; když vyjde pod minimální daň kantonu, platí minimální daň.
- **Co je na webu:** tarif A0 (svobodný, bez dětí) pro všech 26 kantonů, varianta bez církevní daně (A0N) a s církevní daní (A0Y). Kantony GE, NE, TI, VD a VS mají jen A0N, kanton JU jen A0Y.
- **Kde:** `public/data/qst/2027/<kanton>.json`, generuje `scripts/build-withholding-tax.mjs`. Data vydání souboru každého kantonu jsou v `src/data/withholdingTaxMeta.json`.
- **Kontrola:** 9 náhodných případů (ZH, LU, JU, GE, VS, GR, BE, TI) porovnáno s řádky surových souborů, kalkulačka vychází stejně.
- **Co kalkulačka neřeší:** jiné tarify než A0 (ženatí, děti), neúplné měsíce, 13. plat a jiné jednorázové příjmy. Uživatel může zadat vlastní sazbu.
- **Neověřeno:** jestli se do základu daně počítá ubytování a strava od zaměstnavatele a jak přesně kantony zaokrouhlují.

## Agentury – ověřeno v plném znění zákonů (11. 11. 2026, znovu 15. 12. 2026)

Použito v článku `src/content/articles/jak-poznat-neduveryhodnou-agenturu.md`.

| Tvrzení | Zdroj (přečteno v plném znění) |
|---|---|
| ČR: zaměstnání zprostředkovávají krajské pobočky Úřadu práce a osoby s povolením („agentury práce") | zákon č. 435/2004 Sb., § 14 odst. 3, znění účinné 1. 7. 2026 – 31. 12. 2026: https://www.zakonyprolidi.cz/cs/2004-435 |
| ČR: „Při zprostředkování zaměstnání za úhradu nemůže být od fyzické osoby, které je zaměstnání zprostředkováváno, požadována úhrada." | tamtéž, § 58 odst. 2 |
| ČR: při zprostředkování za úhradu jsou zakázány i srážky ze mzdy ve prospěch agentury práce nebo uživatele | tamtéž, § 58 odst. 3 |
| ČR: povolení ke zprostředkování zaměstnání vydává ministerstvo (MPSV) | tamtéž, § 60 odst. 1 |
| CH: kdo pravidelně a za úplatu zprostředkovává práci, potřebuje povolení regionálního úřadu práce; pro zprostředkování do zahraničí nebo ze zahraničí navíc povolení SECO | AVG (SR 823.11) čl. 2 odst. 1 a 3, stav k 1. 1. 2026: https://www.fedlex.admin.ch/eli/cc/1991/392_392_392/de |
| CH: zprostředkovatel smí od uchazeče chtít zápisné a provizi; provizi uchazeč dluží, až když zprostředkování vedlo k uzavření pracovní smlouvy | AVG čl. 9 odst. 1 a 2 |
| CH: „Der Personalverleih vom Ausland in die Schweiz ist nicht gestattet." | AVG čl. 12 odst. 2 |
| CH: zápisné nejvýš 45 CHF, jen jednou za zakázku (tuzemské i zahraniční zprostředkování) | GebV-AVG (SR 823.113) čl. 2 odst. 1, stav k 1. 1. 2014 (poslední konsolidované znění): https://www.fedlex.admin.ch/eli/cc/1991/425_425_425/de |
| CH: provize nejvýš 5 % z první hrubé roční mzdy; DPH lze přičíst nad strop | GebV-AVG čl. 3 odst. 1 a čl. 3a |
| ČR: MPSV má na webu „Hledání agentur práce, které mají oprávnění zprostředkovat zaměstnání v ČR, případně zaměstnání pro české občany v zahraničí" | https://mpsv.gov.cz/agentury-prace → https://mpsv.gov.cz/hledani-agentur-prace |
| CH: SECO vede s kantony elektronický seznam agentur s povolením (VZAVG) | https://www.seco.admin.ch/de/private-arbeitsvermittlung-und-personalverleih |

Ještě chybí:
- **Rozsudek NSS o obcházení zákazu úhrady** (poplatek formálně za jiné služby, kulturně výměnný program). Nalezen jen vyhledáváním, ne přečten: https://sbirka.nssoud.cz/cz/zamestnanost-zprostredkovani-zamestnani-uhrada-za-zprostredkovani-zamestnani-kulturne-vymenny-program.p4092.html. Do článku dát až po přečtení.
- **Jak se strop 5 % „z první hrubé roční mzdy" počítá u smlouvy kratší než rok.** Vyhláška to neřeší, článek to proto nevykládá.

## Důležité upozornění k tarifům
Pro rok 2027 se mění tarify srážkové daně (např. nové tarify v Ticinu), takže před spuštěním webu v roce 2027 hodnoty znovu zkontrolovat.

## Profese, náklady a návrat – ověřeno 17. 12. 2026

Použito v článcích o číšníkovi, kuchaři, pokojské, instruktorovi lyžování, ubytování a stravě, nákladech na život, podpoře v nezaměstnanosti, práci bez agentury a daních v ČR.

| Tvrzení | Zdroj |
|---|---|
| L-GAV pohostinství je závazný pro celé Švýcarsko (AVE, platí do 31. 12. 2027), vztahuje se na podniky, které za úplatu ubytovávají, a na restaurace a bary | SECO, seznam AVE stav k 1. 12. 2026: https://www.seco.admin.ch/dam/de/sd-web/h7cqLISavynZ/ave_bund_Oktober_2026_d.pdf ; GAV-Service: https://www.gav-service.ch/gav/700001 |
| Minimální mzdy L-GAV od 1. 1. 2026 (sezónní podniky od letní sezóny 2026): Ia 3 713, Ib 3 943, II 4 070, IIIa 4 528, IIIb 4 635, IV 5 293 CHF měsíčně; zaučení až −8 % (Ia/Ib až 12 měsíců, jinak 3); rovnocennost vzdělání posuzuje dozorčí komise | l-gav.ch: https://l-gav.ch/fileadmin/user_upload/Einlageblatt_Art-10_Art-11_2026_DE.pdf |
| Hodinové minimum při 43,5 h týdně: Ia 19,65, IIIa 23,96 CHF, bez příplatků za dovolenou (10,65 %), svátky (2,27 %) a 13. plat (8,33 %) | HotellerieSuisse 2026: https://my.hotelleriesuisse.ch/de/recht-und-l-gav/arbeitsrecht-l-gav/download-30CFBC4B-BBF4-415A-970D-6CB74AAF4FCD.secure |
| L-GAV: 42 h týdně (sezónní podniky 43,5), 2 dny volna, celý 13. plat, 5 týdnů dovolené (čl. 17), zkušební doba 14 dní (čl. 5), ubytování a strava bez písemné dohody podle sazeb ESTV jen za skutečně využité (čl. 29) | GAV-Service (odkaz výše); Hotel & Gastro Union, text L-GAV: https://www.hotelgastrounion.ch/fileadmin/files/PDF_Dateien/L-GAV_Broschuere_DE.pdf |
| Sazby ESTV pro stravu a ubytování: snídaně 3,50, oběd 10, večeře 8, pokoj 11,50 CHF denně; vše 33 CHF denně / 990 CHF měsíčně; stejné v AHV Merkblatt 2.01 (stav 1. 1. 2027) | ESTV N2/2007: https://www.estv.admin.ch/dam/de/sd-web/ZVmW0a6DHqu8/dbst-mb-n2-2007-de.pdf ; https://www.ahv-iv.ch/p/2.01.d |
| Instruktor lyžování: povolení kantonu jen mimo oblast, za kterou odpovídá provozovatel lanovek; k tomu diplom uznaný SBFI a pojištění odpovědnosti aspoň 5 mil. CHF; povolení na 4 roky | Kanton Fribourg: https://www.fr.ch/de/sjsd/gepoa/verschiedene-geschaeftstaetigkeiten-taxis-gewerbe-der-reisenden-schausteller-konsumkredite-versteigerungen-pfandleihe-bergfuehrertaetigkeit/bergfuehrerwesen-und-anbieten-weiterer-risikoaktivitaeten ; BASPO (12. 4. 2019): https://www.baspo.admin.ch/dam/de/sd-web/bHe9FwcspWGd/Merkblatt-Schneesportlehrer-EU-EFTA-BASPO-SBFI-SEM_DE.pdf |
| Cenové hladiny 2025, EU27 = 100 (CH / CZ): spotřeba domácností 174,8 / 89,8; potraviny 157,7 / 89,5; restaurace a ubytování 160,1 / 70,0; bydlení a energie 212,0 / 107,6; osobní doprava 151,3 / 74,0. Staženo 17. 12. 2026 | Eurostat prc_ppp_ind_1: https://ec.europa.eu/eurostat/databrowser/view/prc_ppp_ind_1/default/table |
| Podpora v nezaměstnanosti ČR od 1. 1. 2026: 12 měsíců pojištění za 2 roky; do 52 let 5 měsíců (80, 80, 50, 50, 40 %); práce v EU/EHP/CH se dokládá U1 | MPSV, základní poučení 1. 1. 2026: https://mpsv.gov.cz/cms/documents/11ceb570-8d64-69cb-f053-86e1405c014b/Z%C3%A1kladn%C3%AD%20pou%C4%8Den%C3%AD%20uchaze%C4%8De%20o%20zam%C4%9Bstn%C3%A1n%C3%AD-podpora%20v%20nezam%C4%9Bstnanosti%201.1.2026.pdf |
| PD U1 vydává švýcarská Arbeitslosenkasse (v kantonu posledního bydliště v CH, jinak sídla posledního zaměstnavatele) | SECO arbeit.swiss: https://www.arbeit.swiss/en/jobseekers/returning-to-switzerland |
| Mzda od zaměstnavatele se sídlem ve Švýcarsku, zdaněná ve Švýcarsku, se v ČR vyjímá ze zdanění (§ 38f odst. 4), jen zvyšuje sazbu na ostatní příjmy; kdo nemá jiné příjmy, přiznání nepodává (§ 38g odst. 2). Hranice pro přiznání 50 000 Kč, ve znění od 1. 1. 2027 100 000 Kč. Zdanění se dokládá potvrzením cizího správce daně, v odůvodněných případech plátce (§ 38f odst. 5). Ověřeno 25. 12. 2026 | Zákon č. 586/1992 Sb., znění 157 a 158: https://www.zakonyprolidi.cz/cs/1992-586 |
| Lhůta pro přiznání 3 měsíce, elektronicky 4 měsíce | Finanční správa: https://financnisprava.gov.cz/cs/dane/dane/dan-z-prijmu/fyzicke-osoby/obecne-informace |
| Smlouva ČR–CH: mzdu za práci ve Švýcarsku smí zdanit Švýcarsko (čl. 15); čl. 23 odst. 1 a) zápočet, c) připouští vynětí podle českého zákona | Smlouva č. 281/1996 Sb.: https://www.zakonyprolidi.cz/cs/1996-281 |
| EURES na Úřadu práce ČR radí zdarma s prací v EU, EHP a Švýcarsku; Job-Room je podle SECO největší pracovní portál ve Švýcarsku | https://up.gov.cz/eures ; https://www.seco.admin.ch/de/oeffentliche-arbeitsvermittlung |

Neověřeno: jak ÚP počítá výši podpory, když poslední práce byla ve Švýcarsku; minimální mzda instruktorů lyžování; vztah kantonálních minimálních mezd a L-GAV; bankovní účet.

## Wayvya Plus (/plus/), ověřeno 1. 1. 2027

Všechny texty ve `worker/plus/obsah.ts` a ceny v `public/plus-data/pojistovny.json` porovnané se zdroji:

- Hotely a restaurace: L-GAV, 3. vydání 2024, a mzdy 2027 na l-gav.ch a GAV-Service.
- Zákony na fedlex.admin.ch: OR (čl. 257e, 264, 266c, 266e, 321c, 335b, 335c), ArG (čl. 9, 15a), ZPO (čl. 113 a 114), KVV ve znění od 1. 1. 2027 (čl. 91a, 93, 103, 104), DBG (čl. 89a, 99a, 137), FZG (čl. 5 a 25f), AHVG (čl. 29).
- Nové vyměření daně: kdo ze Švýcarska odchází, musí o něj požádat do dne odhlášení, ne až do 31. března (DBG čl. 89a odst. 3). Oprava špatně stržené daně je do 31. března (čl. 137).
- Ceny pojišťoven: přehled BAG „Prämienübersicht 2027“ (priminfo.admin.ch, gesamtbericht_ch-2027.pdf). Volný výběr lékaře sedí u všech 2 038 řádků, u modelů je každá cena v přehledu.
- Nejnižší spoluúčast je v roce 2027 dál 300 CHF. Zvýšení na 400 CHF je zatím jen návrh.
- Banky: ceníky neon, Yuh, PostFinance, Wise a Revolut z 1. 1. 2027.
