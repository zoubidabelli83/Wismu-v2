import type { Language } from '../types/navigation.ts';

export interface LanguageMeta {
  code: Language;
  nativeName: string;
  englishName: string;
  shortCode: string;
  dir: 'ltr' | 'rtl';
  bcp47: string;
}

/**
 * Single source of truth for supported interface languages.
 * Add new language entries here and supply matching translation modules under src/i18n/.
 */
export const SUPPORTED_LANGUAGES: readonly LanguageMeta[] = [
  {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    shortCode: 'EN',
    dir: 'ltr',
    bcp47: 'en-GB',
  },
  {
    code: 'fr',
    nativeName: 'Français',
    englishName: 'French',
    shortCode: 'FR',
    dir: 'ltr',
    bcp47: 'fr-FR',
  },
  {
    code: 'ar',
    nativeName: 'العربية',
    englishName: 'Arabic',
    shortCode: 'AR',
    dir: 'rtl',
    bcp47: 'ar',
  },
] as const;

export const DEFAULT_LANGUAGE: Language = 'en';

export function isSupportedLanguage(value: string | null | undefined): value is Language {
  return SUPPORTED_LANGUAGES.some((lang) => lang.code === value);
}

export function getLanguageMeta(code: Language): LanguageMeta {
  return SUPPORTED_LANGUAGES.find((lang) => lang.code === code) ?? SUPPORTED_LANGUAGES[0];
}

export function getLanguageDirection(code: Language): 'ltr' | 'rtl' {
  return getLanguageMeta(code).dir;
}

export function formatLocaleTime(date: Date, code: Language): string {
  const { bcp47 } = getLanguageMeta(code);
  return new Intl.DateTimeFormat(bcp47, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}

export function formatLocaleDate(date: Date, code: Language): string {
  const { bcp47 } = getLanguageMeta(code);
  return new Intl.DateTimeFormat(bcp47, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}
