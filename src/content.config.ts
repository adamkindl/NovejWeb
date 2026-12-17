import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Články. Pravidlo z PLAN.md platí i tady: každé tvrzení má zdroj a datum ověření.
const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    /** Pořadí v přehledu (menší = výš). */
    order: z.number().default(100),
    /** false = článek není v přehledu /clanky ani jako „Další článek“, ale stránka dál existuje (odkazují na ni FAQ). */
    listed: z.boolean().default(true),
    /** Datum, ke kterému jsme obsah ověřili (ISO). */
    verifiedOn: z.string(),
    /**
     * 'verified' = vše doloženo zdroji z DATA-OVERENO.md.
     * 'review'   = pracovní verze, část tvrzení ještě čeká na kontrolu proti primárnímu zdroji;
     *              článek se zobrazí s upozorněním.
     */
    status: z.enum(['verified', 'review']).default('verified'),
    /** 2–3 věty „ve zkratce“ nahoře v článku. Jen ověřená tvrzení z textu článku. */
    tldr: z.array(z.string()).optional(),
    /** Partnerské odkazy na konci článku (klíče z src/data/partners.ts). Zobrazí se jen ty se skutečným odkazem. */
    partners: z.array(z.string()).optional(),
    sources: z.array(z.object({ label: z.string(), url: z.string().url() })),
  }),
});

export const collections = { articles };
