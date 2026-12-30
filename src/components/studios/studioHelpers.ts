import type { Language } from '../../types/navigation.ts';

export type LocalizedText = {
  en: string;
  fr: string;
  ar: string;
};

export function pickText(language: Language, text: LocalizedText): string {
  return text[language];
}

export function createDraftId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function formatDraftTime(date: Date, language: Language): string {
  const locale = language === 'ar' ? 'ar' : language === 'fr' ? 'fr-FR' : 'en-GB';
  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}
