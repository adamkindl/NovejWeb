# Ověřená data pro kalkulačku (stav k 17. 12. 2026)

17. 12. 2026: zkontrolovány všechny zdrojové odkazy na webu. Přesměrovaný odkaz SECO na přesčasy nahrazen novým (https://www.seco.admin.ch/de/faq-ueberstunden), zrušený glosář BSV nahrazen stránkou BSV o BVG. Tarify srážkové daně 2027 ESTV zatím nezveřejnila (stránka nabízí jen 2026), kalkulačka proto dál počítá s rokem 2026.

Znovu ověřeno 15. 12. 2026: sazby AHV/IV/EO a ALV (Merkblatt 2.01 a 2.08), tarify srážkové daně (soubory ESTV staženy znovu a shodné s daty na webu), zákon o zaměstnanosti § 14, 58 a 60 (znění 1. 7.–31. 12. 2026), AVG čl. 2, 9 a 12 (znění k 1. 1. 2026, novější není), GebV-AVG čl. 2 a 3 (znění k 1. 1. 2014, novější není), SEM Meldeverfahren a úrazové pojištění BU/NBU (Beobachter). Dále přesčasy (SECO, čl. 321c OR), dovolená (SECO, čl. 329a OR), registrace na obci a povolení L/B (SEM FAQ, SEM Ausweis L), zdravotní pojištění při práci do 3 měsíců a lhůta 3 měsíců s přirážkou (BAG, FAQ 2026) a tabulka průměrných prémií 2026/2027 (BAG, zveřejněno 29. 9. 2026, stále aktuální). Pozor: od 1. 1. 2027 platí prémie 2027 a nové tarify srážkové daně, web zatím počítá s rokem 2026.

Pro Claude Code: do `src/data/calculator.ts` dávej jen hodnoty z části „Ověřeno". Vše z části „Neověřeno" označ `TODO: ověřit` a v kalkulačce zobraz upozornění. U každé hodnoty drž zdroj a datum.

## Ověřeno (oficiální zdroje, rok 2026)

| Položka | Hodnota | Zdroj |
|---|---|---|
| AHV/IV/EO, podíl zaměstnance | 5,3 % z hrubé mzdy (AHV 4,35 + IV 0,7 + EO 0,25) | ahv-iv.ch, Merkblatt 2.01 (stav k 1. 1. 2026): https://www.ahv-iv.ch/p/2.01.d |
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
- **Kde:** `public/data/qst/2026/<kanton>.json`, generuje `scripts/build-withholding-tax.mjs`. Data vydání souboru každého kantonu jsou v `src/data/withholdingTaxMeta.json`.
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
