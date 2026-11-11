# Waywya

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
- `src/data/calculator.ts` – sazby a limity kalkulačky se zdrojem a datem; neověřené položky mají `TODO: ověřit`
- `src/lib/calc.ts` – samotný výpočet
- `src/layouts/Base.astro` – společná hlavička, patička a SEO
- `src/styles/global.css` – barvy a styl (proměnné na začátku souboru)
- `public/` – statické soubory (favicon, později PDF)

## Napojení e-mailového formuláře

1. Založte účet u MailerLite, Brevo nebo Buttondown a vytvořte formulář.
2. Zkopírujte `.env.example` jako `.env` a do `PUBLIC_SIGNUP_ACTION` vložte „form action" URL.
3. Pole se jmenují `email` a `consent`. Pokud služba chce jiné názvy, upravte je v `index.astro`.

## Nasazení (zdarma)

Cloudflare Pages nebo Netlify: propojit s GitHub repozitářem, build command `npm run build`, výstupní složka `dist`. Pak nasměrovat doménu.

## Co zbývá doplnit

- [ ] Ověřit a doplnit do `src/data/calculator.ts`: srážková daň podle kantonů, zdravotní pojištění, BVG, NBU
- [ ] Článek „Jak poznat nedůvěryhodnou agenturu": zkontrolovat právní body proti plnému znění zákonů (viz `DATA-OVERENO.md`) a přepnout na `status: verified`
- [ ] Další články (cíl 5–8)
- [ ] Napojit formulář (viz výše)
- [ ] Doplnit skutečný příběh a fotku v sekci „O nás"
- [ ] Zásady zpracování osobních údajů: doplnit správce, kontakt, e-mailovou službu a hosting; nechat zkontrolovat
- [ ] PDF checklist (`public/`) a odeslání po přihlášení
- [ ] Doplnit `site` v `astro.config.mjs`
