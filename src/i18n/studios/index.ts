import type { Language } from '../../types/navigation.ts';
import { STUDIOS_AR } from './ar.ts';
import { STUDIOS_EN } from './en.ts';
import { STUDIOS_FR } from './fr.ts';
import type { StudioTranslations } from './types.ts';

export const STUDIO_TRANSLATIONS: Record<Language, StudioTranslations> = {
  en: STUDIOS_EN,
  fr: STUDIOS_FR,
  ar: STUDIOS_AR,
};

export function getStudioTranslations(language: Language): StudioTranslations {
  return STUDIO_TRANSLATIONS[language] ?? STUDIO_TRANSLATIONS.en;
}

export type { StudioTranslations };
