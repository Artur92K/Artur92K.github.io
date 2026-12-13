import { en, type UiKey } from './en';

export type Locale = 'en';
export const defaultLocale: Locale = 'en';

const dictionaries: Record<Locale, Record<UiKey, string>> = { en };

/** UI string by key; `{name}` placeholders are filled from `vars`. */
export function t(key: UiKey, vars: Record<string, string | number> = {}, locale: Locale = defaultLocale): string {
  return dictionaries[locale][key].replace(/\{(\w+)\}/g, (m, name: string) => String(vars[name] ?? m));
}

export type { UiKey };
