// Mapa webu pro vyhledávače: veřejné stránky a články. Stránky s noindex (děkovací, potvrzení e-mailu) v ní nejsou.
import { getCollection } from 'astro:content';
import { cantonPages } from '../data/cantonPages';

export async function GET({ site }: { site: URL }) {
  const articles = (await getCollection('articles')).sort((a, b) => a.data.order - b.data.order);
  const paths = ['/', '/clanky/', ...articles.map((a) => `/clanky/${a.id}/`), '/kanton/', ...cantonPages.map((c) => `/kanton/${c.slug}/`), '/faq/', '/zdroje/', '/o-webu/', '/kontakt/', '/zasady-zpracovani-osobnich-udaju/'];
  const urls = paths.map((p) => `  <url><loc>${new URL(p, site).href}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
