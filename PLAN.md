# Waywya – plán projektu

Pro Claude Code: tento soubor je zadání a plán. Čti ho před každou větší změnou. Piš česky, kód a názvy souborů anglicky.

## Co stavíme
Web **Waywya** pro Čechy, kteří chtějí sezónně pracovat ve Švýcarsku (později další země). Tři kamarádi, kteří to sami hledali. Nejsme agentura, neberou se provize.

Problémy, které řešíme:
1. Nedůvěra k agenturám
2. Těžko dohledatelné aktuální nabídky a kontakty
3. Papírování (smlouva, ohlášení, pojištění, daně, banka)

## Vzor a design
Inspirace: **Wise** (nástroj hned nahoře, krátké nadpisy o přínosu, důvěra přes konkrétní čísla a zdroje) a částečně Revolut (výrazná typografie, hodně prostoru).

- Světlý, čistý vzhled, jedna výrazná barva, velká čitelná písma. Žádné stock fotky lidí s kufry.
- Důvěra přes zdroje: u každého čísla zdroj a „ověřeno k datu". Žádná vymyšlená čísla ani falešné recenze.
- Texty krátké, jednoduché, česky, tykání.
- Rychlé, mobilní (většina návštěvníků bude na telefonu), přístupné (kontrast, klávesnice).

## Pořadí úvodní stránky
1. **Hero s kalkulačkou** „kolik ti zbyde" (viditelná bez scrollování)
2. Tři přínosy (ověřené informace, kontakty na jednom místě, papírování srozumitelně)
3. Co na webu najdeš (checklist, průvodce, nabídky, AI asistent)
4. Důvěra: zdroje, datum ověření, odkaz na „Jak poznat nedůvěryhodnou agenturu"
5. Příběh nás tří
6. E-mail výměnou za PDF checklist

## Kalkulačka (jádro webu)
Vstupy: hrubá měsíční mzda (CHF), kanton, počet měsíců, ubytování (zajištěné zaměstnavatelem / vlastní), doprava, zdravotní pojištění, jídlo.
Výstup: odhad čistého příjmu za celý pobyt, náklady, co zbyde, a po odečtení cesty tam a zpět.

Pravidla:
- Počítá v prohlížeči, bez backendu. Konfigurace (sazby, limity) v jednom souboru `src/data/calculator.ts` se zdrojem a datem u každé položky.
- **Žádné číslo se nesmí vymyslet.** Co ještě není ověřené, je označené `TODO: ověřit` a kalkulačka u toho zobrazí upozornění. Tým ověří sazby (srážková daň, AHV/IV/EO, ALV, zdravotní pojištění, výjimky pro krátkodobý pobyt) u oficiálních zdrojů.
- Výsledek je orientační, vždy s upozorněním, že nejde o právní ani daňové poradenství.

## Technika
- Astro (statický web), hosting zdarma (Cloudflare Pages nebo Netlify), GitHub.
- Kalkulačka: malá komponenta v čistém JavaScriptu/TypeScriptu (bez těžkého frameworku, ať je web rychlý).
- E-maily: MailerLite nebo Brevo (formulář přes `PUBLIC_SIGNUP_ACTION`), GDPR souhlas.
- Platby (později): Lemon Squeezy nebo Gumroad (řeší DPH).
- Mapa (později): Leaflet + OpenStreetMap, data v JSON/tabulce.
- AI asistent (později): Claude API, s limity na uživatele.

## Fáze
**Fáze 0 – Základ:** projekt, design, úvodní stránka, doména, hosting. *(Základ už ve složce je, ale má původně formulář místo kalkulačky; přestavět podle pořadí výše.)*
**Fáze 1 – Zdarma a validace:** kalkulačka, checklist PDF za e-mail, stránka „Jak poznat nedůvěryhodnou agenturu", 5–8 článků. Cíl: cca 100–300 e-mailů, než půjdeme dál.
**Fáze 2 – Placený průvodce (PDF):** smlouva a ohlášení, povolení, pojištění, daně, bydlení, banka, podvody.
**Fáze 3 – Nabídky, kalendář náboru, mapa s filtrem.** Kontakty sbíráme ručně, u každého zdroj a datum ověření.
**Fáze 4 – AI asistent:** nejdřív generátory (CV, e-mail zaměstnavateli), až potom volný chat.
**Fáze 5 – Ověřené recenze a další jazyky.**

## Rizika
- Chybné informace o právu a daních ničí důvěru, na které web stojí. Vše ověřit, uvádět zdroje.
- GDPR: souhlas u e-mailů, stránka se zásadami zpracování osobních údajů.
- Recenze a údaje o firmách: držet se faktů a zdrojů (riziko pomluvy).
- Prodej placeného obsahu: ověřit, jestli je potřeba živnost.

## Role (3 lidé)
- Obsah a výzkum (čísla, zákony, ověřování)
- Kontakty a nabídky zaměstnavatelů
- Technika a design (spolu s Claude Code)

## Otevřené otázky
- Přesná adresa domény (doplnit do `astro.config.mjs`)
- Barva a logo (zatím provizorní navy + oranžová)
- Skutečný příběh, jména a fotka pro „O nás"
- Ověřené sazby pro kalkulačku
