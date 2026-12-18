import { companyIds, companyLogos, directionSlugs, getDict, href, type Lang } from './site';

/**
 * schema.org data for search engines and AI assistants.
 * Only facts the site itself states are used: no address, phone or figures that are still unconfirmed.
 */
export function schemaGraph(opts: {
  lang: Lang; path: string; site: URL; title: string; description: string; image: string; crumbs: { name: string; path: string }[];
}) {
  const { lang, path, site, title, description, image, crumbs } = opts;
  const t = getDict(lang);
  const abs = (p: string) => new URL(p, site).toString();
  const root = abs('/');
  const org = `${root}#organization`;
  const website = `${root}#website`;
  const url = abs(href(lang, path));

  const organization = {
    '@type': 'Organization',
    '@id': org,
    name: 'SAG Group',
    alternateName: ['SAG', 'SAG Corporation'],
    url: root,
    logo: { '@type': 'ImageObject', url: abs('/images/brand/sag-logo.svg') },
    image: abs(image),
    description: t.about.p1,
    foundingDate: '2000',
    numberOfEmployees: { '@type': 'QuantitativeValue', minValue: 10000 },
    knowsAbout: directionSlugs.map((d) => t.directionNames[d]),
    subOrganization: companyIds.map((id) => ({
      '@type': 'Organization',
      name: t.companies[id].alt,
      description: t.companies[id].desc,
      ...(companyLogos[id] ? { logo: abs(companyLogos[id]!) } : {}),
      parentOrganization: { '@id': org },
    })),
  };

  const page: Record<string, unknown> = {
    '@type': path === 'about' || path.startsWith('about/') ? 'AboutPage' : path === 'contacts' ? 'ContactPage' : 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: title,
    description,
    inLanguage: t.meta.htmlLang,
    isPartOf: { '@id': website },
    about: { '@id': org },
    primaryImageOfPage: { '@type': 'ImageObject', url: abs(image) },
  };

  const graph: Record<string, unknown>[] = [
    organization,
    { '@type': 'WebSite', '@id': website, url: root, name: 'SAG Group', inLanguage: ['uz', 'ru', 'en'], publisher: { '@id': org } },
    page,
  ];

  if (crumbs.length > 1) {
    page.breadcrumb = { '@id': `${url}#breadcrumb` };
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(href(lang, c.path)) })),
    });
  }

  // `<` is escaped so the JSON can never close the surrounding <script> element.
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}
