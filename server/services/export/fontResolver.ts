import fs from 'node:fs';

export interface ResolvedFontSet {
  latinRegular: string | null;
  latinBold: string | null;
  latinItalic: string | null;
  arabicRegular: string | null;
  arabicBold: string | null;
  fallbackRegular: string | null;
  fallbackBold: string | null;
  arabicFontName: string;
  latinFontName: string;
  hasUnicodeLatin: boolean;
  hasArabicFont: boolean;
}

const LATIN_REGULAR_CANDIDATES = [
  '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
  '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
];

const LATIN_BOLD_CANDIDATES = [
  '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
  '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
];

const LATIN_ITALIC_CANDIDATES = [
  '/usr/share/fonts/truetype/noto/NotoSans-Italic.ttf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSans-Oblique.ttf',
  '/usr/share/fonts/truetype/liberation/LiberationSans-Italic.ttf',
];

// Noto Naskh Arabic aligns cleanly on the Latin baseline in PDFKit and provides full OpenType shaping.
const ARABIC_REGULAR_CANDIDATES = [
  '/usr/share/fonts/truetype/noto/NotoNaskhArabic-Regular.ttf',
  '/usr/share/fonts/truetype/noto/NotoSansArabic-Regular.ttf',
];

const ARABIC_BOLD_CANDIDATES = [
  '/usr/share/fonts/truetype/noto/NotoNaskhArabic-Bold.ttf',
  '/usr/share/fonts/truetype/noto/NotoSansArabic-Bold.ttf',
];

// DejaVu Sans provides broad math/symbol coverage (≥, ≤, ≠, →) missing in Noto Sans.
const FALLBACK_REGULAR_CANDIDATES = [
  '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
];

const FALLBACK_BOLD_CANDIDATES = [
  '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
];

const ARABIC_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

function firstExisting(candidates: string[]): string | null {
  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) return candidate;
    } catch {
      // Ignore unreadable paths and continue checking fallbacks
    }
  }
  return null;
}

let cachedFonts: ResolvedFontSet | null = null;

export function resolveExportFonts(): ResolvedFontSet {
  if (cachedFonts) return cachedFonts;

  const latinRegular = firstExisting(LATIN_REGULAR_CANDIDATES);
  const latinBold = firstExisting(LATIN_BOLD_CANDIDATES) ?? latinRegular;
  const latinItalic = firstExisting(LATIN_ITALIC_CANDIDATES) ?? latinRegular;
  const arabicRegular = firstExisting(ARABIC_REGULAR_CANDIDATES);
  const arabicBold = firstExisting(ARABIC_BOLD_CANDIDATES) ?? arabicRegular;
  const fallbackRegular = firstExisting(FALLBACK_REGULAR_CANDIDATES);
  const fallbackBold = firstExisting(FALLBACK_BOLD_CANDIDATES) ?? fallbackRegular;

  cachedFonts = {
    latinRegular,
    latinBold,
    latinItalic,
    arabicRegular,
    arabicBold,
    fallbackRegular,
    fallbackBold,
    latinFontName: latinRegular?.includes('NotoSans') ? 'Noto Sans' : 'Arial',
    arabicFontName: arabicRegular?.includes('NotoNaskh') ? 'Noto Naskh Arabic' : 'Noto Sans Arabic',
    hasUnicodeLatin: Boolean(latinRegular),
    hasArabicFont: Boolean(arabicRegular),
  };

  return cachedFonts;
}

export function containsArabicText(text: string): boolean {
  return ARABIC_REGEX.test(text);
}
