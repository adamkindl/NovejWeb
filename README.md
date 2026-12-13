# Wayvya

Web pro Čechy, kteří chtějí pracovat sezónně ve Švýcarsku. Postaveno na [Astro](https://astro.build).

## Spuštění

```bash
npm install
npm run dev      # vývoj na http://localhost:4321
npm run build    # produkční build do složky dist/
```

Potřebuješ Node.js 18.20+ (doporučeno 20 nebo novější).

## Struktura

- `PLAN.md` – zadání a plán projektu, `DATA-OVERENO.md` – ověřená data se zdroji
- `src/pages/index.astro` – úvodní stránka (nový soubor v `src/pages/` = nová stránka)
- `src/components/Calculator.astro` – kalkulačka „kolik ti zbyde" (počítá v prohlížeči)
- `src/content/articles/` – články v Markdownu (nový soubor = nový článek na `/clanky/...`); v hlavičce zdroje, datum ověření a `status` (`verified` / `review` = zobrazí se jako pracovní verze)
- `src/pages/zasady-zpracovani-osobnich-udaju.astro` – zásady zpracování osobních údajů (pracovní verze)
- `src/data/checklist.ts` – obsah PDF checklistu; `src/pages/checklist-tisk.astro` – jeho tisková podoba; `src/pages/dekujeme.astro` – stránka se stažením
- `src/data/calculator.ts` – sazby a limity kalkulačky se zdrojem a datem; neověřené položky mají `TODO: ověřit`
- `src/lib/calc.ts` – samotný výpočet
- `scripts/build-withholding-tax.mjs` – převod tarifů srážkové daně z ESTV do `public/data/qst/`
- `src/layouts/Base.astro` – společná hlavička, patička a SEO
- `src/styles/global.css` – barvy a styl (proměnné na začátku souboru)
- `public/` – statické soubory (favicon, později PDF)

## Napojení e-mailového formuláře

1. Založte účet u MailerLite, Brevo nebo Buttondown a vytvořte formulář.
2. Zkopírujte `.env.example` jako `.env` a do `PUBLIC_SIGNUP_ACTION` vložte „form action" URL.
3. Pole se jmenují `email` a `consent`. Pokud služba chce jiné názvy, upravte je v `index.astro`.
3b. Adresa formuláře je v `src/data/signup.ts` (veřejná „embed“ adresa z Brevo → Marketing → Forms → Share). Jiný formulář nebo službu lze nastavit proměnnou `PUBLIC_SIGNUP_ACTION`.
4. Ve službě (Brevo, double opt-in) nastavte dvě přesměrování: po odeslání formuláře na `https://<vaše-doména>/zkontroluj-email` a po kliknutí na potvrzovací odkaz na `https://<vaše-doména>/dekujeme`. Tam si člověk checklist stáhne.
5. Do uvítacího e-mailu dejte odkaz na `https://<vaše-doména>/checklist-wayvya.pdf`.

## PDF checklist

- Obsah je v `src/data/checklist.ts`. Platí stejné pravidlo jako všude: jen ověřená fakta, zbytek do sekce „Na co se ještě zeptat".
- Hotové PDF je `public/checklist-wayvya.pdf`. Jeho zdroj je `design-source/checklist-pdf/checklist.html`; nové PDF vyrobíš příkazem `node design-source/checklist-pdf/build-pdf.cjs "$PWD/design-source/checklist-pdf"` a výsledek `Wayvya_checklist_Svycarsko.pdf` zkopíruješ do `public/checklist-wayvya.pdf`. (Stránka `/checklist-tisk` je starší podoba, PDF z ní už nevzniká.)
- Po změně obsahu PDF přegenerujte: `npm run checklist:pdf` (potřebuje Playwright, návod je v `scripts/build-checklist-pdf.mjs`). Jde to i ručně: otevřít `/checklist-tisk` a dát Tisk → Uložit jako PDF.

## Animace

- Kalkulačka: výsledek se plynule přepočítá a pruh „Kam jde hrubá mzda" mění šířky dílů (`src/components/Calculator.astro`).
- Bloky na stránkách nabíhají při scrollování a logo se při načtení nakreslí (`src/layouts/Base.astro` a konec `src/styles/global.css`).
- Kdo má v systému vypnuté animace, nedostane žádnou. Bez JavaScriptu je obsah vidět normálně.

## Tarify srážkové daně

Kalkulačka počítá srážkovou daň z oficiálních tarifů ESTV (tarif A0). Soubory pro regiony jsou v `public/data/qst/<rok>/`. Tarify se mění každý rok. Aktualizace:

1. Ze stránky [ESTV](https://www.estv.admin.ch/de/quellensteuertarife-import-in-lohnbuchhaltungssysteme) stáhni „Schweiz <rok> TXT" a rozbal.
2. Spusť `node scripts/build-withholding-tax.mjs <složka se soubory> <rok>`.
3. V `src/data/calculator.ts` uprav `VALID_FOR_YEAR`, `VERIFIED_ON` a `downloadedOn`. Zkontroluj i sazby AHV/IV/EO a ALV.

## Nasazení (zdarma)

Cloudflare Pages nebo Netlify: propojit s GitHub repozitářem, build command `npm run build`, výstupní složka `dist`. Pak nasměrovat doménu.

## Co zbývá doplnit

- [ ] Ověřit a doplnit do `src/data/calculator.ts`: BVG, NBU
- [ ] Každý podzim: nové prémie BAG (`node scripts/build-health-premiums.mjs`, postup v záhlaví skriptu)
- [ ] Před rokem 2027 aktualizovat tarify srážkové daně (viz níže)
- [ ] Další články (cíl 5–8)
- [ ] Napojit formulář (viz výše)
- [ ] Doplnit skutečný příběh a fotku v sekci „O nás"
- [ ] Zásady zpracování osobních údajů: doplnit správce, kontakt, e-mailovou službu a hosting; nechat zkontrolovat
- [ ] V e-mailové službě nastavit přesměrování na `/dekujeme` a uvítací e-mail s odkazem na PDF
- [ ] Doplnit `site` v `astro.config.mjs`

## Mapa regionů

Úvodní stránka má interaktivní mapu (`src/components/RegionMap.astro`). Obrysy jsou v `src/data/switzerlandMap.json`, generuje je `scripts/build-switzerland-map.mjs` z balíčku `swiss-maps` (Interactive Things, BSD-3-Clause, data swisstopo; licence je v `licenses/`), bez jezer. Barva regionu = kolik zbyde při 4 000 CHF na 3 měsíce (srážková daň + zdravotní pojištění 26+), počítá se při buildu stejnou funkcí jako kalkulačka. Ročně při aktualizaci tarifů se přepočítá samo.

## AI asistent

- Okno chatu je v `src/components/Assistant.astro`, backend v `worker/index.ts` (Cloudflare Worker, endpoint `POST /api/ask`).
- Asistent odpovídá jen z obsahu webu. Ten se při buildu skládá do `/znalosti.json` (`src/pages/znalosti.json.ts`: články, data kalkulačky, checklist). Nový článek = asistent o něm automaticky ví.
- Model `claude-haiku-5-5` bez přemýšlení (nejlevnější, na krátké odpovědi z textů webu stačí), odpověď jako JSON (text vlastními slovy + čísla použitých dokumentů), web pod ní ukáže odkazy na zdroje. Ukázky dobrých odpovědí jsou přímo v pokynech (SYSTEM ve worker/index.ts).
- Spotřeba každé otázky (tokeny a odhad ceny v USD, bez textu otázky) se zapisuje do Workers Logs: Cloudflare → novejweb → Observability, hledej `ask_usage`.
- Ochrana: nejvýš 5 dotazů za minutu z jedné IP (`ratelimits` ve `wrangler.jsonc`), **10 otázek denně na člověka** (Durable Object `AskQuota`, klíč = SHA-256 otisk IP; limit jde změnit proměnnou `ASK_DAILY_LIMIT` v Cloudflaru), otázka 3–300 znaků, odpověď nejvýš 450 tokenů, kód a pokusy o obejití pokynů odmítne předfiltr bez volání modelu, jen z vlastního webu (kontrola `Origin`).
- **Zapnutí:** v Cloudflare (Workers & Pages → novejweb → Settings → Variables and Secrets) přidej tajnou proměnnou `ANTHROPIC_API_KEY`. Bez ní endpoint vrací `not_configured` a okno píše „Asistenta právě zapínáme“.
- V Anthropic Console nastav měsíční limit útraty.
- Místní test bez klíče: do `.dev.vars` dej `ANTHROPIC_API_KEY=test` a `ANTHROPIC_BASE_URL` na vlastní mock server, pak `npm run build && npx wrangler dev`.

## Náhledy pro sdílení

- Každý článek má náhledový obrázek (1200×630) v `public/share/<slug>.png`, úvodní stránka `public/share/home.png`.
- Šablona je stránka `src/pages/og/[slug].astro`, čísla se berou z `src/data/articleFigs.ts`.
- Po přidání nebo přejmenování článku spusť `npm run og` a nové obrázky commitni.
