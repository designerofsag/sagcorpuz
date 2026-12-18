import uz from '../i18n/uz.json';
import ru from '../i18n/ru.json';
import en from '../i18n/en.json';

export const langs = ['uz', 'ru', 'en'] as const;
export type Lang = (typeof langs)[number];
export type Dict = typeof uz;

const dicts: Record<Lang, Dict> = { uz, ru: ru as Dict, en: en as Dict };
export const getDict = (lang: Lang): Dict => dicts[lang];

/** Path inside a language: uz lives at the root, ru/en under a prefix. */
export function href(lang: Lang, path = ''): string {
  const [p, hash] = path.split('#');
  const clean = p.replace(/^\/+|\/+$/g, '');
  const prefix = lang === 'uz' ? '' : `/${lang}`;
  const url = `${prefix}/${clean}`.replace(/(.)\/$/, '$1');
  return hash ? `${url}#${hash}` : url;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Escape text and turn [[word]] into an accent span and \n\n into paragraph breaks. */
export function rich(s: string): string {
  return esc(s)
    .replace(/\[\[(.+?)\]\]/g, '<span class="hl">$1</span>')
    .replace(/\n\n/g, '<br><br>')
    .replace(/\n/g, '<br>');
}

export const img = (id: number | string) => `/media/cms/${id}.webp`;

export const directionSlugs = ['flooring', 'textile', 'recycling', 'logistics', 'medicine', 'agriculture'] as const;
export type DirectionSlug = (typeof directionSlugs)[number];

export const directions: Record<
  DirectionSlug,
  { icon: string; hero: string; companies: CompanyId[]; tint: string }
> = {
  flooring: { icon: '/images/home/audit/flooring.svg', hero: img(19), companies: ['sag', 'sag-flooring', 'xiva', 'sag-home-design'], tint: 'var(--sand-soft)' },
  textile: { icon: '/images/home/audit/textile.svg', hero: img(88), companies: ['sag', 'sag-flooring', 'set'], tint: 'var(--blue-soft)' },
  recycling: { icon: '/images/home/audit/recycling.svg', hero: img(24), companies: ['sag-eco-fiber'], tint: 'var(--sand-soft)' },
  logistics: { icon: '/images/home/audit/logistics.svg', hero: img(4), companies: ['lsea', 'sag-logistics'], tint: 'var(--blue-soft)' },
  medicine: { icon: '/images/home/audit/medicine.svg', hero: img(74), companies: ['bionur-med'], tint: 'var(--sand-soft)' },
  agriculture: { icon: '/images/home/audit/agriculture.svg', hero: img(68), companies: ['sis', 'sag-gardens', 'uznuts'], tint: 'var(--blue-soft)' },
};

export const companyIds = [
  'sag', 'sag-flooring', 'set', 'lelit', 'bionur-med', 'sis',
  'xiva', 'lsea', 'maroqand-sifat', 'sag-logistics', 'sag-eco-fiber', 'sag-gardens',
  'sag-home-design', 'uznuts',
] as const;
export type CompanyId = (typeof companyIds)[number];

/** Logo files; a company without one is shown with its name set as a wordmark. */
export const companyLogos: Partial<Record<CompanyId, string>> = {
  sag: img(60),
  'sag-flooring': img(58),
  set: img(61),
  lelit: img(56),
  'bionur-med': img(52),
  sis: img(62),
  xiva: img(63),
  lsea: img(55),
  'maroqand-sifat': img(57),
  'sag-logistics': img(53),
  'sag-eco-fiber': img(54),
  'sag-gardens': img(59),
};

/** Every route of the site, without language prefix. */
export const routes = [
  '', 'about', 'about/history', 'about/mission', 'about/team', 'about/presence', 'about/policies',
  'directions', ...directionSlugs.map((d) => `directions/${d}`),
  'companies', 'development', 'career', 'career/culture', 'career/vacancies', 'contacts', 'news', 'sag25',
];
