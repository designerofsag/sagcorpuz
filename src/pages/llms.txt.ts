import type { APIRoute } from 'astro';
import { companyIds, directionSlugs, directions, getDict, href, type Lang } from '../data/site';
import { getCulture } from '../data/culture';

// A plain-text guide to the site for AI assistants (llmstxt.org), built from the same copy as the pages.
export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://sagcorp.uz');
  const t = getDict('en');
  const c = getCulture('en');
  const url = (lang: Lang, p: string) => new URL(href(lang, p), base).toString();
  const flat = (s: string) => s.replace(/\[\[|\]\]/g, '').replace(/\s+/g, ' ').trim();
  const companyName = (id: (typeof companyIds)[number]) => t.companies[id].alt;

  const lines = [
    '# SAG Group',
    '',
    `> ${flat(t.about.p1)}`,
    '',
    flat(`${t.home.about.p1} ${t.home.about.p2}`),
    '',
    'Key facts stated on this site: founded in 2000 as a small weaving factory in Samarkand; 14 companies in 6 industries; 7 factories with more than 1,000,000 m² of production space; more than 10,000 employees; exports to 12 countries (USA, Germany, Ukraine, Russia, China, Kazakhstan, Kyrgyzstan, Tajikistan, Turkmenistan, Afghanistan, Azerbaijan, Armenia).',
    'The site is published in Uzbek (default, https://sagcorp.uz/), Russian (/ru) and English (/en). Uzbek pages use the new Uzbek Latin alphabet adopted in 2026.',
    '',
    '## Industries',
    '',
    ...directionSlugs.map((d) => `- [${t.directionNames[d]}](${url('en', `directions/${d}`)}): ${directions[d].companies.map(companyName).join(', ')}`),
    '',
    '## Companies',
    '',
    ...companyIds.map((id) => `- ${companyName(id)}: ${flat(t.companies[id].desc)}`),
    '',
    '## Pages',
    '',
    `- [About the group](${url('en', 'about')}): ${flat(t.about.p1)}`,
    `- [History](${url('en', 'about/history')}): milestones from 2000 to today`,
    `- [Mission](${url('en', 'about/mission')}): ${flat(t.mission.subtitle)}`,
    `- [Team](${url('en', 'about/team')}): leadership and people`,
    `- [Presence](${url('en', 'about/presence')}): export markets on a map`,
    `- [Companies](${url('en', 'companies')}): all 14 companies of the group`,
    `- [Development](${url('en', 'development')}): ${flat(t.development.text)}`,
    `- [Career](${url('en', 'career')}): ${flat(t.career.text)}`,
    `- [Corporate culture](${url('en', 'career/culture')}): ${flat(c.intro.paras.join(' '))}`,
    `- [Vacancies](${url('en', 'career/vacancies')}): ${flat(t.career.vacanciesText)}`,
    `- [SAG25](${url('en', 'sag25')}): ${flat(t.sag25.text)}`,
    '',
    '## Corporate culture',
    '',
    `${flat(c.values.text)}`,
    ...c.values.items.map((v) => `- ${v.title}: ${v.items.map(flat).join('; ')}`),
    '',
    `${c.anti.title}: ${flat(c.anti.text)}`,
    ...c.anti.items.map((v) => `- ${v.title}: ${v.items.map(flat).join('; ')}`),
    '',
    `Mission: ${flat(c.mission)}`,
    '',
    '## Other languages',
    '',
    `- Uzbek: ${url('uz', '')}`,
    `- Russian: ${url('ru', '')}`,
    `- Sitemap: ${new URL('/sitemap.xml', base).toString()}`,
    '',
  ];

  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
