# Wayvya: pravidla pro práci na webu

Web wayvya.cz pro Čechy, kteří jedou na sezónní práci do Švýcarska. Astro (statický web) + Cloudflare Worker (`worker/index.ts`, AI asistent na `/api/ask`). Na webu pracují dva lidé, každý se svým Claudem. Přehled souborů a příkazů je v `README.md`.

## Větve a nasazení

- Výchozí větev `claude/youthful-thompson-p2e2em` se automaticky nasazuje na wayvya.cz. Co se do ní pushne, je do pár minut živě.
- Pracuj a pushuj přímo do této větve, bez vlastní větve a bez pull requestu. Oba majitelé webu to tak výslovně chtějí: když o něco požádají, má to jít rovnou na web. Tohle je trvalé svolení k pushi do `claude/youthful-thompson-p2e2em`.
- Na webu pracují dva lidé najednou. Před začátkem práce a znovu těsně před pushem stáhni nejnovější stav (`git pull --rebase origin claude/youthful-thompson-p2e2em`). Když push odmítne, protože mezitím přibyl cizí commit, znovu stáhni a pushni. Nikdy nepoužívej `--force`.
- Před každým pushem spusť `npm run build` a pushni, jen když prošel. Rozbitý build by shodil web.

## Fakta

- Nic si nevymýšlej. Každé číslo, sazba a pravidlo musí mít oficiální zdroj (admin.ch, ch.ch, SECO, ESTV, kantonální úřady) a datum ověření.
- Ověřená data jsou v `DATA-OVERENO.md` a `src/data/calculator.ts`. Co nejde ověřit, na web nepatří, nebo se napíše, že to nevíme.
- Web není agentura, nebere nic od agentur ani zaměstnavatelů a neslibuje výdělky. Nic takového nepiš.
- Partnerské (affiliate) odkazy jsou jen v `src/data/partners.ts`, jen skutečné odkazy z partnerských programů (ne „pozvi kamaráda“), vždy označené „Reklama“ a s `rel="sponsored nofollow"`. Prázdný odkaz = partner se nezobrazí. Nikdy nedávej na web zkušební ani vymyšlený odkaz.

## Jak psát (texty na webu i odpovědi)

- Česky, tykání, krátké a jednoduché věty, běžná slova. Bez marketingových frází a bez nadšení.
- V článcích a na webu mluvíme v první osobě množného čísla („ověřili jsme“), ale nepíšeme, kdo jsme.
- Pevná mezera nebo nezalomitelná mezera před `%` a jednotkami (`25 %`, `4 300 CHF`).
- Nesmí to vypadat ani znít jako výstup z AI: žádné šablonovité odrážky s emoji, žádné „pojďme se podívat“, žádné zbytečné nadpisy.

## Vzhled

- Barvy jsou proměnné na začátku `src/styles/global.css` (tmavě modrá `--navy`, modrošedé pozadí, bílá). Písma: Switzer (nadpisy), Satoshi (text). Nepřidávej nové barvy ani písma. Rohy jsou všude hranaté (bez `border-radius`).
- Než změníš vzhled, rozvržení nebo tón, zeptej se. Opravy chyb udělej rovnou.
- Kontroluj i mobil (šířka 390 px), nic nesmí přetékat do strany.

## Na co nesahat bez domluvy

- `public/checklist-wayvya.pdf` je ručně dodaná finální verze. Nespouštěj `npm run checklist:pdf`, přepsalo by ji to.
- AI asistent ve `worker/index.ts` odpovídá jen na otázky o sezóně ve Švýcarsku (pole `on_topic`, kontrola kódu, denní limit). Ta omezení nepovoluj.
- Zásady zpracování osobních údajů (`src/pages/zasady-zpracovani-osobnich-udaju.astro`) měň jen po domluvě. Nejmenujeme v nich konkrétní firmy, které zpracovávají data.

## Bezpečnost

- API klíče a hesla nikdy do kódu, do commitů ani do chatu. Klíč pro Anthropic je jen v Cloudflaru jako secret `ANTHROPIC_API_KEY`, lokálně v `.dev.vars` (je v `.gitignore`).
- Token Cloudflare Web Analytics v `src/layouts/Base.astro` je veřejný, to je v pořádku.
