// Mapa webu pro vyhledávače: veřejné stránky a články. Stránky s noindex (děkovací, potvrzení e-mailu) v ní nejsou.
import { getCollection } from 'astro:content';
import { cantonPages } from '../data/cantonPages';
import { prodejOtevren } from '../data/prodej';

export async function GET({ site }: { site: URL }) {
  const articles = (await getCollection('articles')).sort((a, b) => a.data.order - b.data.order);
  const paths = ['/', '/clanky/', ...articles.map((a) => `/clanky/${a.id}/`), '/kanton/', ...cantonPages.map((c) => `/kanton/${c.slug}/`), '/faq/', '/zdroje/', '/o-webu/', '/kontakt/', '/zasady-zpracovani-osobnich-udaju/', ...(prodejOtevren ? ['/prihlaska/'] : [])];
  // U článků i datum posledního ověření, ať vyhledávač pozná, co se změnilo.
  const lastmod = new Map(articles.map((a) => [`/clanky/${a.id}/`, a.data.verifiedOn]));
  const urls = paths.map((p) => `  <url><loc>${new URL(p, site).href}</loc>${lastmod.has(p) ? `<lastmod>${lastmod.get(p)}</lastmod>` : ''}</url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
