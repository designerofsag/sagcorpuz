import type { Lang } from './site';
import ru from '../i18n/culture/ru.json';

/** Copy of the "Corporate culture" guide. It is long, so it lives apart from the main dictionaries. */
export type Culture = typeof ru;

const files = import.meta.glob<{ default: Culture }>('../i18n/culture/*.json', { eager: true });

// A language without its own translation yet falls back to Russian, the language the guide was written in.
export const getCulture = (lang: Lang): Culture => files[`../i18n/culture/${lang}.json`]?.default ?? ru;

/** "Label: text" list items show the label in bold. */
export const splitLabel = (s: string): [string, string] => {
  const i = s.indexOf(': ');
  return i > 0 && i < 60 ? [s.slice(0, i), s.slice(i + 2)] : ['', s];
};
