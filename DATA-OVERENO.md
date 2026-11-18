# Ověřená data pro kalkulačku (stav k 11. 11. 2026)

Pro Claude Code: do `src/data/calculator.ts` dávej jen hodnoty z části „Ověřeno". Vše z části „Neověřeno" označ `TODO: ověřit` a v kalkulačce zobraz upozornění. U každé hodnoty drž zdroj a datum.

## Ověřeno (oficiální zdroje, rok 2026)

| Položka | Hodnota | Zdroj |
|---|---|---|
| AHV/IV/EO, podíl zaměstnance | 5,3 % z hrubé mzdy (AHV 4,35 + IV 0,7 + EO 0,25) | Federální sociální pojištění, tabulka sazeb k 1. 1. 2026: https://sozialversicherungen.admin.ch/de/d/6877/download |
| ALV (nezaměstnanost), podíl zaměstnance | 1,1 % z části mzdy do 148 200 CHF/rok | tentýž zdroj; potvrzeno ahv-iv.ch (Merkblatt 2.08): https://www.ahv-iv.ch/p/2.08.d |
| Průměrná hrubá mzda v ČR (srovnání v kalkulačce) | 51 966 Kč, 2. čtvrtletí 2026, předběžný údaj ČSÚ ze 3. 9. 2026. Ověřeno 18. 11. 2026. | ČSÚ: https://csu.gov.cz/rychle-informace/prumerne-mzdy-2-ctvrtleti-2026 |
| Úrazové pojištění v práci (BU) | platí zaměstnavatel, ze mzdy se neodečítá | Beobachter / UVG: https://www.beobachter.ch/geld/versicherungen/unfallversicherung-knie-kaputt-unfall-oder-nicht |
| Úrazové pojištění mimo práci (NBU) | povinné od průměrně 8 hodin týdně u jednoho zaměstnavatele; prémie se odečítá zaměstnanci ze mzdy, výše závisí na odvětví a pojišťovně | https://www.beobachter.ch/geld/versicherungen/so-sind-sie-bei-unfallen-richtig-abgesichert-606468 |
| Práce do 3 měsíců (90 dní) v roce, občan EU/EFTA | bez povolení, ale zaměstnavatel musí práci nahlásit (Meldeverfahren), nejpozději den před nástupem | https://www.ch.ch/de/arbeit/als-auslander-in-der-schweiz-arbeiten/ a SEM: https://www.sem.admin.ch/sem/de/home/themen/fza_schweiz-eu-efta/meldeverfahren/ref_faq.html |
| Práce déle než 3 měsíce, méně než rok | povolení L (Kurzaufenthaltsbewilligung) | https://www.weka.ch/themen/personal/arbeitsvertraege-und-reglemente/arbeitsbewilligungen/article/kurzaufenthaltsbewilligung-euefta-die-bestimmungen-der-l-bewilligung/ |
| Zdravotní pojištění (KVG), práce do 3 měsíců | občané EU/EFTA pracující ≤ 3 měsíce (Meldeverfahren) jsou pojištěni povinně od začátku pracovního poměru, ledaže mají rovnocenné soukromé pojištění pro léčbu ve Švýcarsku; o osvobození rozhoduje region. Pojištění končí koncem práce, nejpozději odjezdem. Ověřeno 12. 11. 2026 přímo na stránce BAG. | BAG: https://www.bag.admin.ch/de/krankenversicherung-kurzarbeitende-in-der-schweiz |
| Průměrné měsíční prémie OKP podle regionu | tabulka BAG „Kantonale monatliche Durchschnittsprämien 2026/2027“, dospělí 26+ a mladí dospělí 19–25, franšíza 300 s úrazem, zveřejněno 29. 9. 2026. V repu v `src/data/healthPremiums.json` (generuje `scripts/build-health-premiums.mjs`). Je to průměr regionu, skutečná cena závisí na pojišťovně, franšíze a modelu. | BAG: https://www.bag.admin.ch/de/krankenversicherung-praemienvergleich |

## Neověřeno (nutné doplnit)

- **Zdravotní pojištění:** pravidlo i průměrné prémie jsou ověřené (viz výše). Neověřeno zůstává, co přesně BAG považuje za „rovnocenné soukromé pojištění“ (zda stačí české pojištění s EHIC) a jak se u krátkého pobytu účtují neúplné měsíce. Zeptat se příslušného regionu (seznam: https://www.bag.admin.ch/dam/de/sd-web/viK3gYRu2XFy/kantonale%20Stellen%20Befreiung%20OKP%202026%20(d).pdf).
- **Důchodové pojištění (BVG):** pravidlo je dohledané 18. 11. 2026: smlouva nejvýš na 3 měsíce se nepojišťuje (BVV 2, čl. 1j), delší ano, pokud roční mzda přesáhne 22 680 CHF (BSV, glosář „Eintrittsschwelle“). Neověřeno zůstává, kolik se strhává: sazbu určuje pensijní fond zaměstnavatele, proto se nepočítá. Znění čl. 1j zkontrolovat přímo na fedlex.admin.ch.
- **Výše NBU:** není pevná, závisí na zaměstnavateli (odhady 0,5–1,5 % jsou z neoficiálních zdrojů). Do kalkulačky dát jako zadatelné pole.
- **Česká strana:** daňová rezidence, hlášení pojišťovně, formulář A1 / potvrzení o sociálním pojištění, vyplacení daně v ČR. Nezkoumáno.
- **Náklady:** ubytování, strava, doprava. Nezkoumáno (ceny se liší regionálně a zaměstnavatel často ubytování nabízí).

## Srážková daň (Quellensteuer) – ověřeno, oficiální tarify ESTV 2026

- **Zdroj:** tarifní soubory pro mzdové systémy, „Schweiz 2026 TXT" (`tar2026txt.zip`, vydáno 4. 3. 2026), staženo 11. 11. 2026 z https://www.estv.admin.ch/de/quellensteuertarife-import-in-lohnbuchhaltungssysteme
- **Formát:** dokument ESTV „Aufbau und Recordformate der Quellensteuer-Tarife ab 2025 (Löhne)". Tarify jsou vždy pro měsíční příjem. Pravidlo: daň = mzda × sazba; když vyjde pod minimální daň regionu, platí minimální daň.
- **Co je na webu:** tarif A0 (svobodný, bez dětí) pro všech 26 regionů, varianta bez církevní daně (A0N) a s církevní daní (A0Y). Regiony GE, NE, TI, VD a VS mají jen A0N, region JU jen A0Y.
- **Kde:** `public/data/qst/2026/<kanton>.json`, generuje `scripts/build-withholding-tax.mjs`. Data vydání souboru každého regionu jsou v `src/data/withholdingTaxMeta.json`.
- **Kontrola:** 9 náhodných případů (ZH, LU, JU, GE, VS, GR, BE, TI) porovnáno s řádky surových souborů, kalkulačka vychází stejně.
- **Co kalkulačka neřeší:** jiné tarify než A0 (ženatí, děti), neúplné měsíce, 13. plat a jiné jednorázové příjmy. Uživatel může zadat vlastní sazbu.
- **Neověřeno:** jestli se do základu daně počítá ubytování a strava od zaměstnavatele a jak přesně regiony zaokrouhlují.

## Agentury – ověřeno v plném znění zákonů (11. 11. 2026)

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
| CH: SECO vede s regiony elektronický seznam agentur s povolením (VZAVG) | https://www.seco.admin.ch/de/private-arbeitsvermittlung-und-personalverleih |

Ještě chybí:
- **Rozsudek NSS o obcházení zákazu úhrady** (poplatek formálně za jiné služby, kulturně výměnný program). Nalezen jen vyhledáváním, ne přečten: https://sbirka.nssoud.cz/cz/zamestnanost-zprostredkovani-zamestnani-uhrada-za-zprostredkovani-zamestnani-kulturne-vymenny-program.p4092.html. Do článku dát až po přečtení.
- **Jak se strop 5 % „z první hrubé roční mzdy" počítá u smlouvy kratší než rok.** Vyhláška to neřeší, článek to proto nevykládá.

## Důležité upozornění k tarifům
Pro rok 2027 se mění tarify srážkové daně (např. nové tarify v Ticinu), takže před spuštěním webu v roce 2027 hodnoty znovu zkontrolovat.
