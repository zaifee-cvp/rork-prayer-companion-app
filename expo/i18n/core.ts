import en, { MessageKey } from './en';

/**
 * Small i18n layer (no extra native module, so existing builds keep working).
 *
 * Planned languages. A language ships only when its catalog has been translated
 * and reviewed by a qualified person (religious terms especially); until then
 * every key falls back to English. Nothing here is machine translated.
 */
export const LANGUAGES = [
  { code: 'en', name: 'English', rtl: false, reviewed: true },
  { code: 'ar', name: 'العربية', rtl: true, reviewed: false },
  { code: 'ms', name: 'Bahasa Melayu', rtl: false, reviewed: false },
  { code: 'id', name: 'Bahasa Indonesia', rtl: false, reviewed: false },
  { code: 'ur', name: 'اردو', rtl: true, reviewed: false },
  { code: 'tr', name: 'Türkçe', rtl: false, reviewed: false },
  { code: 'bn', name: 'বাংলা', rtl: false, reviewed: false },
  { code: 'fr', name: 'Français', rtl: false, reviewed: false },
  { code: 'hi', name: 'हिन्दी', rtl: false, reviewed: false },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]['code'];

type Catalog = Partial<Record<MessageKey, string>>;
/** Reviewed catalogs are registered here, e.g. `ms: require('./ms').default`. */
const CATALOGS: Partial<Record<LanguageCode, Catalog>> = { en };

/** Device language from the JS engine (Hermes supports Intl), e.g. "ms-MY" -> "ms". */
export function deviceLanguage(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().locale.split('-')[0].toLowerCase();
  } catch {
    return 'en';
  }
}

/** Only reviewed languages are used; anything else falls back to English. */
export function resolveLanguage(preferred?: string | null): LanguageCode {
  const want = (preferred || deviceLanguage()).toLowerCase();
  const lang = LANGUAGES.find((l) => l.code === want && l.reviewed && CATALOGS[l.code]);
  return lang ? lang.code : 'en';
}

let current: LanguageCode = resolveLanguage();

export function setLanguage(code: string | null | undefined): LanguageCode {
  current = resolveLanguage(code);
  return current;
}

export function getLanguage(): LanguageCode {
  return current;
}

export function isRTL(code: LanguageCode = current): boolean {
  return LANGUAGES.find((l) => l.code === code)?.rtl ?? false;
}

export function t(key: MessageKey, vars?: Record<string, string | number>): string {
  const raw = CATALOGS[current]?.[key] ?? en[key] ?? key;
  if (!vars) return raw;
  return raw.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
}
