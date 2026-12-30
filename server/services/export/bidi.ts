/**
 * Lightweight Unicode Bidirectional Algorithm (UAX #9) subset and script-run
 * splitter tailored for WISMU PDF (PDFKit) and DOCX (OOXML) exports.
 *
 * Covers:
 * - Strong types: AL/R (Arabic/RTL scripts), L (Latin/other strong LTR)
 * - Weak types: EN (ASCII & Arabic-Indic digits), ET (%, $, €, £, +), CS (., ,, :),
 *   plus `#` directly preceding digits (so `(#42)` stays intact)
 * - Paired bracket resolution & mirroring at RTL embedding levels: (), [], {}, «», <>
 * - L2 visual line reordering (preserving contiguous Arabic substrings for shaping)
 * - Directional run splitting for DOCX so pure Latin/numeric runs do not get <w:rtl/>
 *
 * Limitation: Does not implement explicit Unicode isolate/override control chars
 * (LRI/RLI/FSI/LRO/RLO/PDF) or full Unicode 15 Bidi_Brackets tables.
 */

export type BidiClass = 'L' | 'R' | 'AL' | 'EN' | 'ES' | 'ET' | 'CS' | 'WS' | 'ON' | 'NSM';

export interface BidiVisualSegment {
  text: string;
  isArabic: boolean;
  level: number;
}

export interface DirectionalRun {
  text: string;
  isRtl: boolean;
}

const ARABIC_BASE_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const ARABIC_NSM_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/;
const ARABIC_INDIC_DIGIT_RE = /[\u0660-\u0669\u06F0-\u06F9]/;

const OPEN_TO_CLOSE = new Map<string, string>([
  ['(', ')'],
  ['[', ']'],
  ['{', '}'],
  ['«', '»'],
  ['<', '>'],
]);

const CLOSE_TO_OPEN = new Map<string, string>([
  [')', '('],
  [']', '['],
  ['}', '{'],
  ['»', '«'],
  ['>', '<'],
]);

const MIRROR_MAP = new Map<string, string>([
  ['(', ')'],
  [')', '('],
  ['[', ']'],
  [']', '['],
  ['{', '}'],
  ['}', '{'],
  ['«', '»'],
  ['»', '«'],
  ['<', '>'],
  ['>', '<'],
]);

export function isArabicChar(ch: string): boolean {
  return ARABIC_BASE_RE.test(ch) && !ARABIC_INDIC_DIGIT_RE.test(ch);
}

export function classifyChar(ch: string): BidiClass {
  if (ch === ' ' || ch === '\t' || ch === '\u00A0') return 'WS';
  if (ARABIC_NSM_RE.test(ch)) return 'NSM';
  if (ARABIC_INDIC_DIGIT_RE.test(ch) || (ch >= '0' && ch <= '9')) return 'EN';
  if (isArabicChar(ch)) {
    // Arabic punctuation marks that behave as neutral/CS inside RTL sentences
    if (ch === '،' || ch === '؛' || ch === '؟') return 'ON';
    if (ch === '٪') return 'ET';
    return 'AL';
  }
  if (ch === '+' || ch === '-') return 'ES';
  if (ch === '%' || ch === '$' || ch === '€' || ch === '£' || ch === '°') return 'ET';
  if (ch === '.' || ch === ',' || ch === ':' || ch === '/' || ch === '\u202F') return 'CS';
  if (/[A-Za-z\u00C0-\u024F\u0370-\u03FF\u0400-\u04FF]/.test(ch)) return 'L';
  if (OPEN_TO_CLOSE.has(ch) || CLOSE_TO_OPEN.has(ch)) return 'ON';
  if (/[!?;#"'`&*=~^|@—–•…]/.test(ch)) return 'ON';
  return 'ON';
}

function mirrorIfRtl(ch: string, level: number): string {
  if (level % 2 === 1) {
    return MIRROR_MAP.get(ch) ?? ch;
  }
  return ch;
}

/**
 * Reorders a single wrapped visual line using UAX #9 rules and groups adjacent
 * characters by Arabic vs non-Arabic script for safe PDFKit font switching.
 */
export function reorderLineBidi(
  line: string,
  baseDirection: 'ltr' | 'rtl',
): BidiVisualSegment[] {
  const chars = Array.from(line);
  const n = chars.length;
  if (n === 0) return [];

  const baseLevel = baseDirection === 'rtl' ? 1 : 0;
  const e: 'L' | 'R' = baseLevel === 1 ? 'R' : 'L';
  const origClasses: BidiClass[] = chars.map(classifyChar);
  const types: BidiClass[] = [...origClasses];

  // W1: NSM takes previous char's type (or base direction at start)
  for (let i = 0; i < n; i++) {
    if (types[i] === 'NSM') {
      types[i] = i > 0 ? types[i - 1] : e;
    }
  }

  // W2 + W3: Treat AL as R for directional resolution, keeping script flag separately
  let lastStrong: 'L' | 'R' | 'AL' = e;
  for (let i = 0; i < n; i++) {
    const t = types[i];
    if (t === 'L' || t === 'AL') {
      lastStrong = t;
    } else if (t === 'EN' && lastStrong === 'AL') {
      // Keep as EN (standard European digits stay LTR inside Arabic)
      types[i] = 'EN';
    }
  }

  // Pre-pass: bind `#` directly before a digit into the numeric run (e.g. `#42`)
  for (let i = 0; i < n - 1; i++) {
    if (chars[i] === '#' && types[i + 1] === 'EN') {
      types[i] = 'EN';
    }
  }

  // Normalize AL -> R for neutral/implicit computation
  const dirTypes: Array<'L' | 'R' | 'EN' | 'ES' | 'ET' | 'CS' | 'WS' | 'ON'> = types.map((t) =>
    t === 'AL' ? 'R' : t === 'NSM' ? e : t,
  );

  // W4: Single separator between two EN stays EN (e.g., 1,250.50, 12:30, 4/5, 10-12)
  for (let i = 1; i < n - 1; i++) {
    if (
      (dirTypes[i] === 'ES' || dirTypes[i] === 'CS') &&
      dirTypes[i - 1] === 'EN' &&
      dirTypes[i + 1] === 'EN'
    ) {
      dirTypes[i] = 'EN';
    }
  }

  // W5: ET adjacent to EN becomes EN (e.g., 85%, $50, ٪85)
  for (let i = 0; i < n; i++) {
    if (dirTypes[i] === 'ET') {
      let leftEn = false;
      for (let j = i - 1; j >= 0 && (dirTypes[j] === 'ET' || dirTypes[j] === 'EN'); j--) {
        if (dirTypes[j] === 'EN') {
          leftEn = true;
          break;
        }
      }
      let rightEn = false;
      for (let j = i + 1; j < n && (dirTypes[j] === 'ET' || dirTypes[j] === 'EN'); j++) {
        if (dirTypes[j] === 'EN') {
          rightEn = true;
          break;
        }
      }
      if (leftEn || rightEn) dirTypes[i] = 'EN';
    }
  }

  // W6: Remaining ES, ET, CS become ON
  for (let i = 0; i < n; i++) {
    if (dirTypes[i] === 'ES' || dirTypes[i] === 'ET' || dirTypes[i] === 'CS') {
      dirTypes[i] = 'ON';
    }
  }

  // W7: EN preceded by strong L becomes L
  let strongForEn: 'L' | 'R' = e;
  for (let i = 0; i < n; i++) {
    if (dirTypes[i] === 'L' || dirTypes[i] === 'R') {
      strongForEn = dirTypes[i] as 'L' | 'R';
    } else if (dirTypes[i] === 'EN' && strongForEn === 'L') {
      dirTypes[i] = 'L';
    }
  }

  // N0: Paired brackets algorithm (simplified UAX #9 BD16/N0)
  const stack: Array<{ ch: string; idx: number }> = [];
  const pairs: Array<[number, number]> = [];
  for (let i = 0; i < n; i++) {
    const ch = chars[i];
    if (OPEN_TO_CLOSE.has(ch)) {
      stack.push({ ch, idx: i });
    } else if (CLOSE_TO_OPEN.has(ch)) {
      const expectedOpen = CLOSE_TO_OPEN.get(ch)!;
      for (let s = stack.length - 1; s >= 0; s--) {
        if (stack[s].ch === expectedOpen) {
          pairs.push([stack[s].idx, i]);
          stack.length = s;
          break;
        }
      }
    }
  }
  pairs.sort((a, b) => a[0] - b[0]);

  const strongDir = (t: string): 'L' | 'R' | null => {
    if (t === 'L') return 'L';
    if (t === 'R' || t === 'EN') return 'R';
    return null;
  };

  for (const [openIdx, closeIdx] of pairs) {
    let foundEmbedding = false;
    let foundOpposite = false;
    for (let k = openIdx + 1; k < closeIdx; k++) {
      const sd = strongDir(dirTypes[k]);
      if (sd === e) {
        foundEmbedding = true;
        break;
      }
      if (sd && sd !== e) {
        foundOpposite = true;
      }
    }
    if (foundEmbedding) {
      dirTypes[openIdx] = e;
      dirTypes[closeIdx] = e;
    } else if (foundOpposite) {
      let prevStrong: 'L' | 'R' = e;
      for (let k = openIdx - 1; k >= 0; k--) {
        const sd = strongDir(dirTypes[k]);
        if (sd) {
          prevStrong = sd;
          break;
        }
      }
      const chosen = prevStrong === e ? e : prevStrong;
      dirTypes[openIdx] = chosen;
      dirTypes[closeIdx] = chosen;
    }
  }

  // N1 & N2: Resolve neutral/whitespace sequences
  let i = 0;
  while (i < n) {
    if (dirTypes[i] === 'ON' || dirTypes[i] === 'WS') {
      const start = i;
      while (i < n && (dirTypes[i] === 'ON' || dirTypes[i] === 'WS')) i++;
      const prev = start > 0 ? strongDir(dirTypes[start - 1]) ?? e : e;
      const next = i < n ? strongDir(dirTypes[i]) ?? e : e;
      const resolved: 'L' | 'R' = prev === next ? prev : e;
      for (let k = start; k < i; k++) dirTypes[k] = resolved;
    } else {
      i++;
    }
  }

  // I1 & I2: Implicit embedding levels
  const levels: number[] = dirTypes.map((t) => {
    if (baseLevel === 0) {
      if (t === 'R') return 1;
      if (t === 'EN') return 2;
      return 0;
    }
    // baseLevel === 1 (RTL)
    if (t === 'L' || t === 'EN') return 2;
    return 1;
  });

  // Apply mirroring on characters sitting at odd (RTL) embedding levels
  const visualChars = chars.map((ch, idx) => ({
    ch: mirrorIfRtl(ch, levels[idx]),
    level: levels[idx],
    isArabic: origClasses[idx] === 'AL' || (origClasses[idx] === 'NSM' && idx > 0 && origClasses[idx - 1] === 'AL'),
  }));

  // Track NSM belonging to Arabic letters properly across multi-diacritic runs
  for (let idx = 1; idx < n; idx++) {
    if (origClasses[idx] === 'NSM' && visualChars[idx - 1].isArabic) {
      visualChars[idx].isArabic = true;
    }
  }

  // L2: Reverse contiguous runs from maxLevel down to 1
  let maxLevel = 0;
  for (const lvl of levels) {
    if (lvl > maxLevel) maxLevel = lvl;
  }

  for (let lvl = maxLevel; lvl >= 1; lvl--) {
    let idx = 0;
    while (idx < n) {
      if (visualChars[idx].level >= lvl) {
        const start = idx;
        while (idx < n && visualChars[idx].level >= lvl) idx++;
        let l = start;
        let r = idx - 1;
        while (l < r) {
          const tmp = visualChars[l];
          visualChars[l] = visualChars[r];
          visualChars[r] = tmp;
          l++;
          r--;
        }
      } else {
        idx++;
      }
    }
  }

  // Restore logical character order *inside* contiguous Arabic script runs
  // because PDFKit + fontkit shapes and lays out Arabic glyphs RTL internally
  // when passed a contiguous Arabic string!
  const segments: BidiVisualSegment[] = [];
  let pos = 0;
  while (pos < visualChars.length) {
    const isAr = visualChars[pos].isArabic;
    const lvl = visualChars[pos].level;
    let end = pos + 1;
    while (end < visualChars.length && visualChars[end].isArabic === isAr && visualChars[end].level === lvl) {
      end++;
    }
    const slice = visualChars.slice(pos, end);
    const text = isAr
      ? slice
          .map((s) => s.ch)
          .reverse()
          .join('')
      : slice.map((s) => s.ch).join('');
    segments.push({ text, isArabic: isAr, level: lvl });
    pos = end;
  }

  return segments;
}

/**
 * Splits text into directional runs for DOCX OOXML generation so that Arabic
 * text receives `<w:rtl/>` while pure Latin/numeric/symbol runs stay LTR
 * inside a `<w:bidi/>` paragraph.
 */
export function splitDirectionalRunsForDocx(
  text: string,
  baseDirection: 'ltr' | 'rtl',
): DirectionalRun[] {
  if (!text) return [];
  const chars = Array.from(text);
  const runs: DirectionalRun[] = [];
  const isBaseRtl = baseDirection === 'rtl';

  const isStrongArabic = (ch: string) => isArabicChar(ch) || ARABIC_NSM_RE.test(ch);
  const isStrongLatinOrDigit = (ch: string) =>
    /[A-Za-z0-9\u00C0-\u024F\u0370-\u03FF\u0400-\u04FF]/.test(ch);

  const hasAnyArabic = chars.some(isStrongArabic);
  if (!hasAnyArabic) {
    return [{ text, isRtl: false }];
  }

  let curText = '';
  let curRtl = isStrongArabic(chars[0]) ? true : isStrongLatinOrDigit(chars[0]) ? false : isBaseRtl;

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    let targetRtl: boolean;
    if (isStrongArabic(ch)) {
      targetRtl = true;
    } else if (isStrongLatinOrDigit(ch)) {
      targetRtl = false;
    } else {
      // Neutral punctuation/whitespace: keep pure ASCII punctuation paired with LTR
      // if surrounded by LTR (e.g. `85%`, `(#42)`, `v1 • approved`), else inherit curRtl.
      const prevLtr = i > 0 && isStrongLatinOrDigit(chars[i - 1]);
      let nextLtr = false;
      for (let j = i + 1; j < chars.length; j++) {
        if (isStrongArabic(chars[j])) break;
        if (isStrongLatinOrDigit(chars[j])) {
          nextLtr = true;
          break;
        }
      }
      targetRtl = prevLtr && nextLtr ? false : isBaseRtl && !prevLtr && ch !== '%' && ch !== '#' ? curRtl : curRtl;
    }

    if (curText && targetRtl !== curRtl) {
      runs.push({ text: curText, isRtl: curRtl });
      curText = ch;
      curRtl = targetRtl;
    } else {
      curText += ch;
      curRtl = targetRtl;
    }
  }
  if (curText) {
    runs.push({ text: curText, isRtl: curRtl });
  }
  return runs;
}
