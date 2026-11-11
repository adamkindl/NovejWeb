# Ověřená data pro kalkulačku (stav k 11. 11. 2026)

Pro Claude Code: do `src/data/calculator.ts` dávej jen hodnoty z části „Ověřeno". Vše z části „Neověřeno" označ `TODO: ověřit` a v kalkulačce zobraz upozornění. U každé hodnoty drž zdroj a datum.

## Ověřeno (oficiální zdroje, rok 2026)

| Položka | Hodnota | Zdroj |
|---|---|---|
| AHV/IV/EO, podíl zaměstnance | 5,3 % z hrubé mzdy (AHV 4,35 + IV 0,7 + EO 0,25) | Federální sociální pojištění, tabulka sazeb k 1. 1. 2026: https://sozialversicherungen.admin.ch/de/d/6877/download |
| ALV (nezaměstnanost), podíl zaměstnance | 1,1 % z části mzdy do 148 200 CHF/rok | tentýž zdroj; potvrzeno ahv-iv.ch (Merkblatt 2.08): https://www.ahv-iv.ch/p/2.08.d |
| Úrazové pojištění v práci (BU) | platí zaměstnavatel, ze mzdy se neodečítá | Beobachter / UVG: https://www.beobachter.ch/geld/versicherungen/unfallversicherung-knie-kaputt-unfall-oder-nicht |
| Úrazové pojištění mimo práci (NBU) | povinné od průměrně 8 hodin týdně u jednoho zaměstnavatele; prémie se odečítá zaměstnanci ze mzdy, výše závisí na odvětví a pojišťovně | https://www.beobachter.ch/geld/versicherungen/so-sind-sie-bei-unfallen-richtig-abgesichert-606468 |
| Práce do 3 měsíců (90 dní) v roce, občan EU/EFTA | bez povolení, ale zaměstnavatel musí práci nahlásit (Meldeverfahren), nejpozději den před nástupem | https://www.ch.ch/de/arbeit/als-auslander-in-der-schweiz-arbeiten/ a SEM: https://www.sem.admin.ch/sem/de/home/themen/fza_schweiz-eu-efta/meldeverfahren/ref_faq.html |
| Práce déle než 3 měsíce, méně než rok | povolení L (Kurzaufenthaltsbewilligung) | https://www.weka.ch/themen/personal/arbeitsvertraege-und-reglemente/arbeitsbewilligungen/article/kurzaufenthaltsbewilligung-euefta-die-bestimmungen-der-l-bewilligung/ |
| Zdravotní pojištění (KVG) | občané EU/EFTA zaměstnaní ve Švýcarsku podléhají švýcarskému povinnému pojištění obecně | Vischer / Mondaq: https://www.vischer.com/en/knowledge/blog/compulsory-health-insurance-is-an-exemption-possible |

## Neověřeno (nutné doplnit)

- **Srážková daň (Quellensteuer):** sazby jsou kantonální a závisí na výši mzdy, rodinném stavu a dětech (tarif A0 = svobodný bez dětí). Přesná čísla je potřeba vzít z tarifních tabulek daného kantonu, souhrn tarifů je u ESTV: https://www.estv.admin.ch/de/quellensteuer. Kalkulačka by měla začít s volbou kantonu a tarifu A0.
- **Zdravotní pojištění při pobytu do 3 měsíců:** zdroj uvádí, že cizinci zaměstnaní nejvýše 3 měsíce podléhají povinnému pojištění, pokud nemají rovnocenné krytí pro léčbu ve Švýcarsku. Zda stačí evropský průkaz pojištěnce (EHIC) a české pojištění, není z nalezených zdrojů jasné. Ověřit u společné instituce KVG (https://www.kvg.org) nebo u kantonálního úřadu, než se to uvede jako fakt. Cena pojištění (měsíční pojistné) také chybí.
- **Důchodové pojištění (BVG):** vstupní práh 22 680 CHF ročně se objevil jen v neoficiálních zdrojích; jak se to týká krátkých pobytů, ověřit.
- **Výše NBU:** není pevná, závisí na zaměstnavateli (odhady 0,5–1,5 % jsou z neoficiálních zdrojů). Do kalkulačky dát jako zadatelné pole.
- **Česká strana:** daňová rezidence, hlášení pojišťovně, formulář A1 / potvrzení o sociálním pojištění, vyplacení daně v ČR. Nezkoumáno.
- **Náklady:** ubytování, strava, doprava. Nezkoumáno (ceny se liší regionálně a zaměstnavatel často ubytování nabízí).

## Důležité upozornění k tarifům
Pro rok 2027 se mění tarify srážkové daně (např. nové tarify v Ticinu), takže před spuštěním webu v roce 2027 hodnoty znovu zkontrolovat.
