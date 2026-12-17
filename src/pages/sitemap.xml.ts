import type { APIRoute } from 'astro';
import { href, langs, routes } from '../data/site';

/** Every page in all three languages, each listing its translations for search engines. */
export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://sagcorp.uz');
  const abs = (lang: (typeof langs)[number], path: string) => new URL(href(lang, path), base).toString();
  const urls = routes.flatMap((path) =>
    langs.map((lang) => {
      const alts = langs.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${abs(l, path)}"/>`).join('\n');
      return `  <url>\n    <loc>${abs(lang, path)}</loc>\n${alts}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${abs('uz', path)}"/>\n  </url>`;
    }),
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
