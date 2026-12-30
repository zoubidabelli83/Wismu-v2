import PDFDocument from 'pdfkit';
import { reorderLineBidi, type BidiVisualSegment } from './bidi.ts';
import { containsArabicText, resolveExportFonts, type ResolvedFontSet } from './fontResolver.ts';
import {
  DEFAULT_A4_MARGINS_PT,
  type DocumentBlock,
  type DocumentDirection,
  type DocumentLanguage,
  type DocumentMargins,
  type DocumentModel,
  type DocumentRenderOptions,
} from './types.ts';

// Exact ISO A4 dimensions in PostScript points (210mm x 297mm)
const A4_WIDTH_PT = 595.28;
const A4_HEIGHT_PT = 841.89;

const PALETTE = {
  ink: '#0F172A',
  body: '#1E293B',
  muted: '#475569',
  subtle: '#64748B',
  accent: '#312E81',
  accentMid: '#4338CA',
  accentSoft: '#EEF2FF',
  surfaceAlt: '#F8FAFC',
  border: '#CBD5E1',
  hairline: '#E2E8F0',
  infoBg: '#F0F9FF',
  infoBorder: '#0284C7',
  warnBg: '#FFFBEB',
  warnBorder: '#D97706',
  disclaimerBg: '#F1F5F9',
  disclaimerBorder: '#475569',
  white: '#FFFFFF',
};

interface TextStyle {
  fontSize: number;
  bold?: boolean;
  italic?: boolean;
  color?: string;
  lineGap?: number;
  align?: 'left' | 'right' | 'center';
  direction?: DocumentDirection;
}

interface FontKeys {
  latin: string;
  latinBold: string;
  latinItalic: string;
  arabic: string;
  arabicBold: string;
  fallback: string;
  fallbackBold: string;
}

function registerFonts(doc: PDFKit.PDFDocument, fonts: ResolvedFontSet): FontKeys {
  if (fonts.latinRegular) doc.registerFont('wismu-latin', fonts.latinRegular);
  if (fonts.latinBold) doc.registerFont('wismu-latin-bold', fonts.latinBold);
  if (fonts.latinItalic) doc.registerFont('wismu-latin-italic', fonts.latinItalic);
  if (fonts.arabicRegular) doc.registerFont('wismu-arabic', fonts.arabicRegular);
  if (fonts.arabicBold) doc.registerFont('wismu-arabic-bold', fonts.arabicBold);
  if (fonts.fallbackRegular) doc.registerFont('wismu-fallback', fonts.fallbackRegular);
  if (fonts.fallbackBold) doc.registerFont('wismu-fallback-bold', fonts.fallbackBold);

  const latin = fonts.latinRegular ? 'wismu-latin' : 'Helvetica';
  const latinBold = fonts.latinBold ? 'wismu-latin-bold' : 'Helvetica-Bold';
  return {
    latin,
    latinBold,
    latinItalic: fonts.latinItalic ? 'wismu-latin-italic' : 'Helvetica-Oblique',
    arabic: fonts.arabicRegular ? 'wismu-arabic' : latin,
    arabicBold: fonts.arabicBold ? 'wismu-arabic-bold' : fonts.arabicRegular ? 'wismu-arabic' : latinBold,
    fallback: fonts.fallbackRegular ? 'wismu-fallback' : latin,
    fallbackBold: fonts.fallbackBold ? 'wismu-fallback-bold' : fonts.fallbackRegular ? 'wismu-fallback' : latinBold,
  };
}

function formatPageNumberLabel(page: number, total: number, language: DocumentLanguage): string {
  if (language === 'fr') return `Page ${page} sur ${total}`;
  if (language === 'ar') return `صفحة ${page} من ${total}`;
  return `Page ${page} of ${total}`;
}

function activeFontSupportsCodePoint(doc: PDFKit.PDFDocument, cp: number): boolean {
  try {
    const internal = doc as unknown as {
      _font?: { font?: { hasGlyphForCodePoint?: (codePoint: number) => boolean } };
    };
    const fn = internal._font?.font?.hasGlyphForCodePoint;
    if (typeof fn === 'function') {
      return fn.call(internal._font!.font, cp);
    }
  } catch {
    // Default to true if PDFKit internal shape differs
  }
  return true;
}

interface FontRun {
  text: string;
  font: string;
  width: number;
}

/**
 * Splits a single visual BiDi segment into font-safe runs so Arabic glyphs use
 * Noto Naskh Arabic, Latin/digits/punctuation use Noto Sans, and missing math
 * symbols (e.g. ≥, ≤, ≠, →) fall back to DejaVu Sans with zero tofu boxes.
 */
function segmentToFontRuns(
  doc: PDFKit.PDFDocument,
  seg: BidiVisualSegment,
  fontSize: number,
  bold: boolean,
  italic: boolean,
  keys: FontKeys,
): FontRun[] {
  if (!seg.text) return [];
  const baseLatin = bold ? keys.latinBold : italic ? keys.latinItalic : keys.latin;
  const fallbackFont = bold ? keys.fallbackBold : keys.fallback;

  if (seg.isArabic) {
    const arFont = bold ? keys.arabicBold : keys.arabic;
    doc.font(arFont).fontSize(fontSize);
    return [{ text: seg.text, font: arFont, width: doc.widthOfString(seg.text) }];
  }

  doc.font(baseLatin).fontSize(fontSize);
  const chars = Array.from(seg.text);
  const runs: Array<{ text: string; font: string }> = [];

  for (const ch of chars) {
    const cp = ch.codePointAt(0) ?? 32;
    const useFallback =
      fallbackFont !== baseLatin &&
      cp > 127 &&
      !activeFontSupportsCodePoint(doc, cp);
    const chosenFont = useFallback ? fallbackFont : baseLatin;
    const prev = runs[runs.length - 1];
    if (prev && prev.font === chosenFont) {
      prev.text += ch;
    } else {
      runs.push({ text: ch, font: chosenFont });
    }
  }

  return runs.map((r) => {
    doc.font(r.font).fontSize(fontSize);
    return { text: r.text, font: r.font, width: doc.widthOfString(r.text) };
  });
}

function measureLogicalLineRuns(
  doc: PDFKit.PDFDocument,
  line: string,
  direction: DocumentDirection,
  fontSize: number,
  bold: boolean,
  italic: boolean,
  keys: FontKeys,
): { runs: FontRun[]; totalWidth: number } {
  const visualSegments = reorderLineBidi(line, direction);
  const runs: FontRun[] = [];
  let totalWidth = 0;
  for (const seg of visualSegments) {
    const segRuns = segmentToFontRuns(doc, seg, fontSize, bold, italic, keys);
    for (const r of segRuns) {
      runs.push(r);
      totalWidth += r.width;
    }
  }
  return { runs, totalWidth };
}

function wrapTextIntoLines(
  doc: PDFKit.PDFDocument,
  text: string,
  maxWidth: number,
  direction: DocumentDirection,
  fontSize: number,
  bold: boolean,
  italic: boolean,
  keys: FontKeys,
): string[] {
  const safeMax = Math.max(24, maxWidth);
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const wrapped: string[] = [];

  const measureCandidate = (candidate: string): number =>
    measureLogicalLineRuns(doc, candidate, direction, fontSize, bold, italic, keys).totalWidth;

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      wrapped.push('');
      continue;
    }

    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (measureCandidate(candidate) <= safeMax) {
        current = candidate;
      } else {
        wrapped.push(current);
        current = words[i];
      }
    }
    if (current) wrapped.push(current);
  }

  return wrapped;
}

function truncateToWidthWordBoundary(
  doc: PDFKit.PDFDocument,
  text: string,
  maxWidth: number,
  direction: DocumentDirection,
  fontSize: number,
  keys: FontKeys,
): string {
  const clean = text.trim();
  if (!clean) return '';
  if (measureLogicalLineRuns(doc, clean, direction, fontSize, false, false, keys).totalWidth <= maxWidth) {
    return clean;
  }
  const words = clean.split(/\s+/);
  let acc = '';
  for (const word of words) {
    const next = acc ? `${acc} ${word}` : word;
    if (
      measureLogicalLineRuns(doc, `${next}…`, direction, fontSize, false, false, keys).totalWidth <=
      maxWidth
    ) {
      acc = next;
    } else {
      break;
    }
  }
  return acc ? `${acc}…` : clean.slice(0, 12) + '…';
}

function needsBidiPipeline(text: string, direction: DocumentDirection): boolean {
  if (direction === 'rtl') return true;
  if (containsArabicText(text)) return true;
  // Detect symbols likely missing from NotoSans (math/arrows) so DejaVu fallback engages
  return /[^\x00-\u024F\u2010-\u2027\u2030-\u205F\u20AC\u00AB\u00BB]/.test(text);
}

function measureTextHeight(
  doc: PDFKit.PDFDocument,
  text: string,
  width: number,
  style: TextStyle,
  keys: FontKeys,
): number {
  const safeText = text || ' ';
  const dir: DocumentDirection = style.direction ?? 'ltr';
  const lineGap = style.lineGap ?? 3;

  if (needsBidiPipeline(safeText, dir)) {
    const lines = wrapTextIntoLines(
      doc,
      safeText,
      Math.max(24, width),
      dir,
      style.fontSize,
      Boolean(style.bold),
      Boolean(style.italic),
      keys,
    );
    const lineHeight = style.fontSize * (dir === 'rtl' || containsArabicText(safeText) ? 1.42 : 1.28) + lineGap;
    return Math.max(lineHeight, lines.length * lineHeight);
  }

  const fontKey = style.bold ? keys.latinBold : style.italic ? keys.latinItalic : keys.latin;
  doc.font(fontKey).fontSize(style.fontSize);
  return Math.max(
    style.fontSize * 1.25,
    doc.heightOfString(safeText, { width: Math.max(24, width), lineGap }),
  );
}

function drawStyledText(
  doc: PDFKit.PDFDocument,
  text: string,
  x: number,
  y: number,
  width: number,
  style: TextStyle,
  keys: FontKeys,
): number {
  const safeText = text ?? '';
  const color = style.color ?? PALETTE.body;
  const lineGap = style.lineGap ?? 3;
  const dir: DocumentDirection = style.direction ?? 'ltr';
  const align = style.align ?? (dir === 'rtl' ? 'right' : 'left');
  const safeWidth = Math.max(24, width);

  if (needsBidiPipeline(safeText, dir)) {
    const lines = wrapTextIntoLines(
      doc,
      safeText,
      safeWidth,
      dir,
      style.fontSize,
      Boolean(style.bold),
      Boolean(style.italic),
      keys,
    );
    const lineHeight = style.fontSize * (dir === 'rtl' || containsArabicText(safeText) ? 1.42 : 1.28) + lineGap;
    let cursorY = y;
    doc.fillColor(color).fontSize(style.fontSize);

    for (const line of lines) {
      if (line) {
        const { runs, totalWidth } = measureLogicalLineRuns(
          doc,
          line,
          dir,
          style.fontSize,
          Boolean(style.bold),
          Boolean(style.italic),
          keys,
        );
        let cursorX = x;
        if (align === 'right') {
          cursorX = x + safeWidth - totalWidth;
        } else if (align === 'center') {
          cursorX = x + (safeWidth - totalWidth) / 2;
        }
        for (const run of runs) {
          doc.font(run.font).fontSize(style.fontSize).fillColor(color);
          doc.text(run.text, cursorX, cursorY, { lineBreak: false });
          cursorX += run.width;
        }
      }
      cursorY += lineHeight;
    }
    return Math.max(lineHeight, cursorY - y);
  }

  const fontKey = style.bold ? keys.latinBold : style.italic ? keys.latinItalic : keys.latin;
  doc.font(fontKey).fontSize(style.fontSize).fillColor(color);
  const h = doc.heightOfString(safeText || ' ', { width: safeWidth, lineGap });
  doc.text(safeText, x, y, {
    width: safeWidth,
    align,
    lineGap,
  });
  return h;
}

function resolveColumnWidths(headers: string[], contentWidth: number, percentages?: number[]): number[] {
  const count = headers.length;
  if (count === 0) return [];
  if (percentages && percentages.length === count) {
    const total = percentages.reduce((s, n) => s + (n > 0 ? n : 1), 0);
    return percentages.map((p) => (Math.max(1, p) / total) * contentWidth);
  }
  const even = contentWidth / count;
  return Array.from({ length: count }, () => even);
}

export async function generatePdfBuffer(
  documentModel: DocumentModel,
  options: DocumentRenderOptions = {},
): Promise<Buffer> {
  const fonts = resolveExportFonts();
  const orientation = options.orientation ?? 'portrait';
  const isLandscape = orientation === 'landscape';
  const pageWidth = isLandscape ? A4_HEIGHT_PT : A4_WIDTH_PT;
  const pageHeight = isLandscape ? A4_WIDTH_PT : A4_HEIGHT_PT;

  const margins: DocumentMargins = {
    top: options.margins?.top ?? DEFAULT_A4_MARGINS_PT.top,
    right: options.margins?.right ?? DEFAULT_A4_MARGINS_PT.right,
    bottom: options.margins?.bottom ?? DEFAULT_A4_MARGINS_PT.bottom,
    left: options.margins?.left ?? DEFAULT_A4_MARGINS_PT.left,
  };

  const showPageNumbers = options.showPageNumbers ?? true;
  const includeCoverBlock = options.includeCoverBlock ?? true;
  const isRtl = documentModel.direction === 'rtl';
  const contentWidth = pageWidth - margins.left - margins.right;
  const maxBodyY = pageHeight - margins.bottom - 18; // Reserve space for running footer

  const doc = new PDFDocument({
    size: 'A4',
    layout: orientation,
    margins,
    bufferPages: true,
    autoFirstPage: true,
    info: {
      Title: documentModel.title,
      Author: documentModel.metadata.author || documentModel.metadata.institution || 'WISMU',
      Subject: documentModel.metadata.subject || documentModel.subtitle || documentModel.title,
      Keywords: (documentModel.metadata.keywords ?? ['WISMU', documentModel.language]).join(', '),
      Creator: 'WISMU Document Export Engine',
      Producer: 'WISMU (PDFKit)',
      CreationDate: documentModel.metadata.generatedAt
        ? new Date(documentModel.metadata.generatedAt)
        : new Date(),
    },
  });

  const keys = registerFonts(doc, fonts);
  const chunks: Buffer[] = [];
  const finishPromise = new Promise<Buffer>((resolve, reject) => {
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  let cursorY = margins.top;

  const addNewPage = () => {
    doc.addPage({ size: 'A4', layout: orientation, margins });
    cursorY = margins.top;
  };

  const ensureSpace = (neededHeight: number) => {
    if (cursorY + neededHeight > maxBodyY && cursorY > margins.top + 4) {
      addNewPage();
    }
  };

  // Document cover / header banner
  if (includeCoverBlock) {
    // Top accent bar
    doc.rect(margins.left, cursorY, contentWidth, 4).fill(PALETTE.accent);
    cursorY += 16;

    // Eyebrow brand label
    const brandText = documentModel.metadata.institution || 'WISMU';
    cursorY += drawStyledText(
      doc,
      brandText.toUpperCase(),
      margins.left,
      cursorY,
      contentWidth,
      {
        fontSize: 8.5,
        bold: true,
        color: PALETTE.accentMid,
        direction: containsArabicText(brandText) ? 'rtl' : 'ltr',
        align: isRtl ? 'right' : 'left',
        lineGap: 2,
      },
      keys,
    );
    cursorY += 4;

    // Main title
    cursorY += drawStyledText(
      doc,
      documentModel.title,
      margins.left,
      cursorY,
      contentWidth,
      {
        fontSize: 21,
        bold: true,
        color: PALETTE.ink,
        direction: documentModel.direction,
        align: isRtl ? 'right' : 'left',
        lineGap: 4,
      },
      keys,
    );

    // Subtitle
    if (documentModel.subtitle) {
      cursorY += 4;
      cursorY += drawStyledText(
        doc,
        documentModel.subtitle,
        margins.left,
        cursorY,
        contentWidth,
        {
          fontSize: 11.5,
          color: PALETTE.muted,
          direction: documentModel.direction,
          align: isRtl ? 'right' : 'left',
          lineGap: 3,
        },
        keys,
      );
    }

    // Metadata strip
    const metaItems: string[] = [];
    if (documentModel.metadata.version) metaItems.push(`v${documentModel.metadata.version}`);
    if (documentModel.metadata.status) metaItems.push(documentModel.metadata.status);
    metaItems.push(documentModel.language.toUpperCase());
    if (documentModel.metadata.generatedAt) {
      metaItems.push(documentModel.metadata.generatedAt.slice(0, 10));
    }
    if (documentModel.metadata.author) metaItems.push(documentModel.metadata.author);

    cursorY += 8;
    const metaLine = metaItems.join('  •  ');
    cursorY += drawStyledText(
      doc,
      metaLine,
      margins.left,
      cursorY,
      contentWidth,
      {
        fontSize: 8.5,
        color: PALETTE.subtle,
        direction: containsArabicText(metaLine) ? 'rtl' : 'ltr',
        align: isRtl ? 'right' : 'left',
        lineGap: 2,
      },
      keys,
    );

    cursorY += 10;
    doc
      .moveTo(margins.left, cursorY)
      .lineTo(margins.left + contentWidth, cursorY)
      .lineWidth(0.75)
      .strokeColor(PALETTE.border)
      .stroke();
    cursorY += 18;
  }

  const renderTable = (block: Extract<DocumentBlock, { type: 'table' }>) => {
    const colCount = block.headers.length;
    if (colCount === 0) return;

    const rawWidths = resolveColumnWidths(block.headers, contentWidth, block.columnWidths);
    const orderedHeaders = isRtl ? [...block.headers].reverse() : block.headers;
    const orderedWidths = isRtl ? [...rawWidths].reverse() : rawWidths;
    const cellPadX = 6;
    const cellPadY = 5;

    if (block.caption) {
      ensureSpace(26);
      cursorY += drawStyledText(
        doc,
        block.caption,
        margins.left,
        cursorY,
        contentWidth,
        {
          fontSize: 9.5,
          bold: true,
          color: PALETTE.muted,
          direction: documentModel.direction,
          align: isRtl ? 'right' : 'left',
          lineGap: 2,
        },
        keys,
      );
      cursorY += 4;
    }

    const headerStyle: TextStyle = {
      fontSize: 8.5,
      bold: true,
      color: PALETTE.ink,
      direction: documentModel.direction,
      align: isRtl ? 'right' : 'left',
      lineGap: 2,
    };

    const bodyStyle: TextStyle = {
      fontSize: 8.5,
      color: PALETTE.body,
      direction: documentModel.direction,
      align: isRtl ? 'right' : 'left',
      lineGap: 2,
    };

    const measureRowHeight = (cells: string[], style: TextStyle): number => {
      let maxH = style.fontSize * 1.3;
      for (let i = 0; i < colCount; i++) {
        const text = cells[i] ?? '';
        const innerW = Math.max(20, orderedWidths[i] - cellPadX * 2);
        const h = measureTextHeight(doc, text, innerW, style, keys);
        if (h > maxH) maxH = h;
      }
      return maxH + cellPadY * 2;
    };

    const headerHeight = measureRowHeight(orderedHeaders, headerStyle);

    const drawHeaderRow = () => {
      doc.rect(margins.left, cursorY, contentWidth, headerHeight).fill(PALETTE.accentSoft);
      let cellX = margins.left;
      for (let i = 0; i < colCount; i++) {
        const w = orderedWidths[i];
        drawStyledText(
          doc,
          orderedHeaders[i] ?? '',
          cellX + cellPadX,
          cursorY + cellPadY,
          Math.max(20, w - cellPadX * 2),
          headerStyle,
          keys,
        );
        cellX += w;
      }
      doc
        .moveTo(margins.left, cursorY + headerHeight)
        .lineTo(margins.left + contentWidth, cursorY + headerHeight)
        .lineWidth(1)
        .strokeColor(PALETTE.accentMid)
        .stroke();
      cursorY += headerHeight;
    };

    // Ensure at least header + first row fit before starting table
    const firstRow = block.rows[0]
      ? isRtl
        ? [...block.rows[0]].reverse()
        : block.rows[0]
      : null;
    const firstRowH = firstRow ? measureRowHeight(firstRow, bodyStyle) : 22;
    ensureSpace(Math.min(headerHeight + firstRowH, maxBodyY - margins.top - 10));
    drawHeaderRow();

    for (let rowIdx = 0; rowIdx < block.rows.length; rowIdx++) {
      const logicalRow = block.rows[rowIdx] ?? [];
      const paddedRow = Array.from({ length: colCount }, (_, i) => String(logicalRow[i] ?? ''));
      const orderedRow = isRtl ? [...paddedRow].reverse() : paddedRow;
      const rowHeight = measureRowHeight(orderedRow, bodyStyle);

      if (cursorY + rowHeight > maxBodyY && cursorY > margins.top + headerHeight + 4) {
        addNewPage();
        drawHeaderRow();
      }

      if (rowIdx % 2 === 1) {
        doc.rect(margins.left, cursorY, contentWidth, rowHeight).fill(PALETTE.surfaceAlt);
      }

      let cellX = margins.left;
      for (let i = 0; i < colCount; i++) {
        const w = orderedWidths[i];
        drawStyledText(
          doc,
          orderedRow[i] ?? '',
          cellX + cellPadX,
          cursorY + cellPadY,
          Math.max(20, w - cellPadX * 2),
          bodyStyle,
          keys,
        );
        cellX += w;
      }

      // Outer & row hairline borders
      doc
        .moveTo(margins.left, cursorY + rowHeight)
        .lineTo(margins.left + contentWidth, cursorY + rowHeight)
        .lineWidth(0.5)
        .strokeColor(PALETTE.hairline)
        .stroke();

      cursorY += rowHeight;
    }

    // Left/right subtle outer border framing final state
    cursorY += 12;
  };

  const renderBlock = (block: DocumentBlock) => {
    switch (block.type) {
      case 'pageBreak':
        addNewPage();
        return;

      case 'spacer':
        cursorY += block.height ?? 10;
        if (cursorY > maxBodyY) addNewPage();
        return;

      case 'heading': {
        const fontSize = block.level === 1 ? 14.5 : block.level === 2 ? 12 : 10.5;
        const spaceBefore = block.level === 1 ? 10 : 7;
        const textH = measureTextHeight(
          doc,
          block.text,
          contentWidth,
          { fontSize, bold: true, direction: documentModel.direction, lineGap: 2 },
          keys,
        );
        // Orphan protection: keep heading with at least ~30pt of following content
        ensureSpace(spaceBefore + textH + 28);
        cursorY += spaceBefore;
        cursorY += drawStyledText(
          doc,
          block.text,
          margins.left,
          cursorY,
          contentWidth,
          {
            fontSize,
            bold: true,
            color: block.level === 1 ? PALETTE.accent : PALETTE.ink,
            direction: documentModel.direction,
            align: isRtl ? 'right' : 'left',
            lineGap: 2,
          },
          keys,
        );
        if (block.level === 1) {
          cursorY += 3;
          doc
            .moveTo(margins.left, cursorY)
            .lineTo(margins.left + contentWidth, cursorY)
            .lineWidth(0.6)
            .strokeColor(PALETTE.hairline)
            .stroke();
        }
        cursorY += 6;
        return;
      }

      case 'paragraph': {
        const style: TextStyle = {
          fontSize: 9.75,
          bold: block.bold,
          italic: block.italic,
          color: block.muted ? PALETTE.muted : PALETTE.body,
          direction: documentModel.direction,
          align: isRtl ? 'right' : 'left',
          lineGap: 3,
        };
        const h = measureTextHeight(doc, block.text, contentWidth, style, keys);
        ensureSpace(Math.min(h, 80));
        cursorY += drawStyledText(doc, block.text, margins.left, cursorY, contentWidth, style, keys);
        cursorY += 7;
        return;
      }

      case 'list': {
        const markerW = 16;
        const itemW = contentWidth - markerW;
        for (let i = 0; i < block.items.length; i++) {
          const item = block.items[i] ?? '';
          const marker = block.ordered ? `${i + 1}.` : '•';
          const style: TextStyle = {
            fontSize: 9.5,
            color: PALETTE.body,
            direction: documentModel.direction,
            align: isRtl ? 'right' : 'left',
            lineGap: 2.5,
          };
          const h = measureTextHeight(doc, item, itemW, style, keys);
          ensureSpace(Math.min(h + 4, 60));

          doc.font(keys.latinBold).fontSize(9.5).fillColor(PALETTE.accentMid);
          if (isRtl) {
            doc.text(marker, margins.left + contentWidth - markerW + 2, cursorY, {
              width: markerW - 2,
              align: 'right',
              lineBreak: false,
            });
            cursorY += drawStyledText(doc, item, margins.left, cursorY, itemW, style, keys);
          } else {
            doc.text(marker, margins.left + 2, cursorY, {
              width: markerW - 2,
              align: 'left',
              lineBreak: false,
            });
            cursorY += drawStyledText(
              doc,
              item,
              margins.left + markerW,
              cursorY,
              itemW,
              style,
              keys,
            );
          }
          cursorY += 4;
        }
        cursorY += 4;
        return;
      }

      case 'table':
        renderTable(block);
        return;

      case 'note': {
        const bg =
          block.variant === 'warning'
            ? PALETTE.warnBg
            : block.variant === 'disclaimer'
              ? PALETTE.disclaimerBg
              : PALETTE.infoBg;
        const barColor =
          block.variant === 'warning'
            ? PALETTE.warnBorder
            : block.variant === 'disclaimer'
              ? PALETTE.disclaimerBorder
              : PALETTE.infoBorder;
        const padX = 12;
        const padY = 8;
        const innerW = contentWidth - padX * 2 - 4;
        const titleH = block.title
          ? measureTextHeight(
              doc,
              block.title,
              innerW,
              { fontSize: 9.2, bold: true, direction: documentModel.direction, lineGap: 2 },
              keys,
            ) + 3
          : 0;
        const bodyH = measureTextHeight(
          doc,
          block.text,
          innerW,
          { fontSize: 9, direction: documentModel.direction, lineGap: 2.5 },
          keys,
        );
        const boxH = padY * 2 + titleH + bodyH;
        ensureSpace(Math.min(boxH + 8, maxBodyY - margins.top));

        doc.rect(margins.left, cursorY, contentWidth, boxH).fill(bg);
        if (isRtl) {
          doc.rect(margins.left + contentWidth - 3.5, cursorY, 3.5, boxH).fill(barColor);
        } else {
          doc.rect(margins.left, cursorY, 3.5, boxH).fill(barColor);
        }

        let innerY = cursorY + padY;
        const innerX = isRtl ? margins.left + padX : margins.left + padX + 4;
        if (block.title) {
          innerY += drawStyledText(
            doc,
            block.title,
            innerX,
            innerY,
            innerW,
            {
              fontSize: 9.2,
              bold: true,
              color: PALETTE.ink,
              direction: documentModel.direction,
              align: isRtl ? 'right' : 'left',
              lineGap: 2,
            },
            keys,
          );
          innerY += 3;
        }
        drawStyledText(
          doc,
          block.text,
          innerX,
          innerY,
          innerW,
          {
            fontSize: 9,
            color: PALETTE.body,
            direction: documentModel.direction,
            align: isRtl ? 'right' : 'left',
            lineGap: 2.5,
          },
          keys,
        );
        cursorY += boxH + 10;
        return;
      }

      case 'keyValue': {
        const labelW = Math.min(165, contentWidth * 0.34);
        const valW = contentWidth - labelW - 14;
        for (const pair of block.pairs) {
          const lH = measureTextHeight(
            doc,
            pair.label,
            labelW,
            { fontSize: 9, bold: true, direction: documentModel.direction, lineGap: 2 },
            keys,
          );
          const vH = measureTextHeight(
            doc,
            pair.value || '—',
            valW,
            { fontSize: 9, direction: documentModel.direction, lineGap: 2 },
            keys,
          );
          const rowH = Math.max(lH, vH) + 6;
          ensureSpace(Math.min(rowH, 60));

          if (isRtl) {
            drawStyledText(
              doc,
              pair.label,
              margins.left + contentWidth - labelW,
              cursorY + 2,
              labelW,
              {
                fontSize: 9,
                bold: true,
                color: PALETTE.muted,
                direction: documentModel.direction,
                align: 'right',
                lineGap: 2,
              },
              keys,
            );
            drawStyledText(
              doc,
              pair.value || '—',
              margins.left,
              cursorY + 2,
              valW,
              {
                fontSize: 9,
                color: PALETTE.body,
                direction: documentModel.direction,
                align: 'right',
                lineGap: 2,
              },
              keys,
            );
          } else {
            drawStyledText(
              doc,
              pair.label,
              margins.left,
              cursorY + 2,
              labelW,
              {
                fontSize: 9,
                bold: true,
                color: PALETTE.muted,
                direction: documentModel.direction,
                align: 'left',
                lineGap: 2,
              },
              keys,
            );
            drawStyledText(
              doc,
              pair.value || '—',
              margins.left + labelW + 14,
              cursorY + 2,
              valW,
              {
                fontSize: 9,
                color: PALETTE.body,
                direction: documentModel.direction,
                align: 'left',
                lineGap: 2,
              },
              keys,
            );
          }

          cursorY += rowH;
          doc
            .moveTo(margins.left, cursorY)
            .lineTo(margins.left + contentWidth, cursorY)
            .lineWidth(0.4)
            .strokeColor(PALETTE.hairline)
            .stroke();
        }
        cursorY += 10;
      }
    }
  };

  for (const section of documentModel.sections) {
    if (section.pageBreakBefore && cursorY > margins.top + 8) {
      addNewPage();
    }

    const headingH = measureTextHeight(
      doc,
      section.title,
      contentWidth,
      { fontSize: 13.5, bold: true, direction: documentModel.direction, lineGap: 2 },
      keys,
    );
    const firstBlock = section.blocks[0];
    const subtitleReserve = section.subtitle ? 16 : 0;
    const contentReserve =
      firstBlock?.type === 'table'
        ? 112
        : firstBlock?.type === 'note'
          ? 76
          : firstBlock?.type === 'keyValue'
            ? 64
            : 54;
    ensureSpace(headingH + subtitleReserve + contentReserve);

    cursorY += drawStyledText(
      doc,
      section.title,
      margins.left,
      cursorY,
      contentWidth,
      {
        fontSize: 13.5,
        bold: true,
        color: PALETTE.accent,
        direction: documentModel.direction,
        align: isRtl ? 'right' : 'left',
        lineGap: 2,
      },
      keys,
    );

    if (section.subtitle) {
      cursorY += 2;
      cursorY += drawStyledText(
        doc,
        section.subtitle,
        margins.left,
        cursorY,
        contentWidth,
        {
          fontSize: 9,
          italic: true,
          color: PALETTE.subtle,
          direction: documentModel.direction,
          align: isRtl ? 'right' : 'left',
          lineGap: 2,
        },
        keys,
      );
    }

    cursorY += 3;
    doc
      .moveTo(margins.left, cursorY)
      .lineTo(margins.left + contentWidth, cursorY)
      .lineWidth(0.85)
      .strokeColor(PALETTE.accentSoft)
      .stroke();
    cursorY += 10;

    for (const block of section.blocks) {
      renderBlock(block);
    }
    cursorY += 6;
  }

  // Optional references section
  if (documentModel.references && documentModel.references.length > 0) {
    const refTitle =
      documentModel.language === 'fr'
        ? 'Références'
        : documentModel.language === 'ar'
          ? 'المراجع'
          : 'References';
    renderBlock({ type: 'heading', level: 1, text: refTitle });
    renderBlock({ type: 'list', ordered: true, items: documentModel.references });
  }

  // Running headers & footers with Page X of Y via buffered pages
  const range = doc.bufferedPageRange();
  const totalPages = range.count;
  const headerTitle = truncateToWidthWordBoundary(
    doc,
    documentModel.headerText || documentModel.title,
    contentWidth,
    documentModel.direction,
    8,
    keys,
  );
  const footerLeft = documentModel.footerText || 'WISMU — AI-Powered Learning Design Ecosystem';

  for (let i = range.start; i < range.start + totalPages; i++) {
    doc.switchToPage(i);
    const pageNumber = i - range.start + 1;
    const savedBottomMargin = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;

    // Running header on continuation pages only (page 1 has editorial cover block)
    if (pageNumber > 1 || !includeCoverBlock) {
      const headerY = Math.max(18, margins.top - 28);
      drawStyledText(
        doc,
        headerTitle,
        margins.left,
        headerY,
        contentWidth,
        {
          fontSize: 8,
          color: PALETTE.subtle,
          direction: documentModel.direction,
          align: isRtl ? 'right' : 'left',
          lineGap: 1,
        },
        keys,
      );
      doc
        .moveTo(margins.left, headerY + 13)
        .lineTo(margins.left + contentWidth, headerY + 13)
        .lineWidth(0.4)
        .strokeColor(PALETTE.hairline)
        .stroke();
    }

    // Running footer on every page
    const footerY = pageHeight - margins.bottom + 14;
    doc
      .moveTo(margins.left, footerY - 6)
      .lineTo(margins.left + contentWidth, footerY - 6)
      .lineWidth(0.4)
      .strokeColor(PALETTE.hairline)
      .stroke();

    const pageLabel = showPageNumbers
      ? formatPageNumberLabel(pageNumber, totalPages, documentModel.language)
      : '';

    const numWidth = showPageNumbers ? 110 : 0;
    const footerTextW = contentWidth - numWidth - 10;

    if (isRtl) {
      drawStyledText(
        doc,
        footerLeft,
        margins.left + numWidth + 10,
        footerY,
        footerTextW,
        { fontSize: 7.5, color: PALETTE.subtle, direction: containsArabicText(footerLeft) ? 'rtl' : 'ltr', align: 'right', lineGap: 1 },
        keys,
      );
      if (showPageNumbers) {
        drawStyledText(
          doc,
          pageLabel,
          margins.left,
          footerY,
          numWidth,
          { fontSize: 7.5, color: PALETTE.subtle, direction: 'rtl', align: 'left', lineGap: 1 },
          keys,
        );
      }
    } else {
      doc
        .font(keys.latin)
        .fontSize(7.5)
        .fillColor(PALETTE.subtle)
        .text(footerLeft, margins.left, footerY, {
          width: footerTextW,
          align: 'left',
          lineBreak: false,
        });
      if (showPageNumbers) {
        doc
          .font(keys.latin)
          .fontSize(7.5)
          .fillColor(PALETTE.subtle)
          .text(pageLabel, margins.left + footerTextW + 10, footerY, {
            width: numWidth,
            align: 'right',
            lineBreak: false,
          });
      }
    }

    doc.page.margins.bottom = savedBottomMargin;
  }

  doc.end();
  return finishPromise;
}
