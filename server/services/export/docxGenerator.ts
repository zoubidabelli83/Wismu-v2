import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  LevelFormat,
  Packer,
  PageBreak,
  PageNumber,
  PageOrientation,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  type IParagraphOptions,
  type IRunOptions,
} from 'docx';
import { splitDirectionalRunsForDocx } from './bidi.ts';
import { resolveExportFonts } from './fontResolver.ts';
import {
  DEFAULT_A4_MARGINS_PT,
  type DocumentBlock,
  type DocumentLanguage,
  type DocumentMargins,
  type DocumentModel,
  type DocumentRenderOptions,
} from './types.ts';

// Exact ISO A4 dimensions in twips (1 inch = 1440 twips; 210mm x 297mm)
const A4_WIDTH_TWIPS = 11906;
const A4_HEIGHT_TWIPS = 16838;

const COLORS = {
  ink: '0F172A',
  body: '1E293B',
  muted: '475569',
  subtle: '64748B',
  accent: '312E81',
  accentMid: '4338CA',
  accentSoft: 'EEF2FF',
  surfaceAlt: 'F8FAFC',
  border: 'CBD5E1',
  hairline: 'E2E8F0',
  infoBg: 'F0F9FF',
  infoBorder: '0284C7',
  warnBg: 'FFFBEB',
  warnBorder: 'D97706',
  disclaimerBg: 'F1F5F9',
  disclaimerBorder: '475569',
};

function ptToTwips(pt: number): number {
  return Math.round(pt * 20);
}

function ptToHalfPoints(pt: number): number {
  return Math.round(pt * 2);
}

function buildFontProp(latinName: string, arabicName: string) {
  return {
    ascii: latinName,
    hAnsi: latinName,
    cs: arabicName,
    eastAsia: latinName,
  };
}

function pageWordLabels(language: DocumentLanguage): { page: string; of: string; refs: string } {
  if (language === 'fr') return { page: 'Page ', of: ' sur ', refs: 'Références' };
  if (language === 'ar') return { page: 'صفحة ', of: ' من ', refs: 'المراجع' };
  return { page: 'Page ', of: ' of ', refs: 'References' };
}

function normalizeColumnWidths(headers: string[], percentages?: number[]): number[] {
  const count = headers.length;
  if (count === 0) return [];
  if (percentages && percentages.length === count) {
    const sum = percentages.reduce((s, n) => s + (n > 0 ? n : 1), 0);
    return percentages.map((p) => Math.max(5, Math.round((Math.max(1, p) / sum) * 100)));
  }
  const even = Math.floor(100 / count);
  return headers.map((_, idx) => (idx === count - 1 ? 100 - even * (count - 1) : even));
}

export async function generateDocxBuffer(
  documentModel: DocumentModel,
  options: DocumentRenderOptions = {},
): Promise<Buffer> {
  const fonts = resolveExportFonts();
  const fontProp = buildFontProp(fonts.latinFontName, fonts.arabicFontName);
  const orientation = options.orientation ?? 'portrait';
  const isLandscape = orientation === 'landscape';
  const isRtl = documentModel.direction === 'rtl';
  const defaultAlign = isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT;
  const showPageNumbers = options.showPageNumbers ?? true;
  const includeCoverBlock = options.includeCoverBlock ?? true;
  const labels = pageWordLabels(documentModel.language);

  const margins: DocumentMargins = {
    top: options.margins?.top ?? DEFAULT_A4_MARGINS_PT.top,
    right: options.margins?.right ?? DEFAULT_A4_MARGINS_PT.right,
    bottom: options.margins?.bottom ?? DEFAULT_A4_MARGINS_PT.bottom,
    left: options.margins?.left ?? DEFAULT_A4_MARGINS_PT.left,
  };

  const makeRun = (
    text: string,
    opts: Omit<IRunOptions, 'text' | 'font'> & { sizePt?: number; forceRtl?: boolean } = {},
  ): TextRun => {
    const { sizePt = 10, forceRtl, ...rest } = opts;
    return new TextRun({
      text,
      font: fontProp,
      size: ptToHalfPoints(sizePt),
      rightToLeft: forceRtl ? true : undefined,
      ...rest,
    });
  };

  const makeRuns = (
    text: string,
    opts: Omit<IRunOptions, 'text' | 'font'> & { sizePt?: number } = {},
  ): TextRun[] => {
    if (!text) return [makeRun('', opts)];
    const parts = splitDirectionalRunsForDocx(text, documentModel.direction);
    if (parts.length === 0) return [makeRun('', opts)];
    return parts.map((part) => makeRun(part.text, { ...opts, forceRtl: part.isRtl }));
  };

  const makeParagraph = (
    children: TextRun[],
    opts: Omit<IParagraphOptions, 'children'> = {},
  ): Paragraph =>
    new Paragraph({
      alignment: opts.alignment ?? defaultAlign,
      ...(isRtl ? { bidirectional: true } : {}),
      ...opts,
      children,
    });

  // Track numbered list instances so each ordered list restarts cleanly at 1
  const orderedListRefs: string[] = [];
  let nextOrderedListIndex = 0;

  const contentChildren: Array<Paragraph | Table> = [];

  if (includeCoverBlock) {
    const brandText = (documentModel.metadata.institution || 'WISMU').toUpperCase();
    contentChildren.push(
      makeParagraph(makeRuns(brandText, { bold: true, color: COLORS.accentMid, sizePt: 9 }), {
        spacing: { before: 40, after: 80 },
        border: {
          top: { color: COLORS.accent, style: BorderStyle.SINGLE, size: 24, space: 10 },
        },
      }),
    );

    contentChildren.push(
      makeParagraph(makeRuns(documentModel.title, { bold: true, color: COLORS.ink, sizePt: 22 }), {
        heading: HeadingLevel.TITLE,
        spacing: { after: 100 },
      }),
    );

    if (documentModel.subtitle) {
      contentChildren.push(
        makeParagraph(makeRuns(documentModel.subtitle, { color: COLORS.muted, sizePt: 11.5 }), {
          spacing: { after: 120 },
        }),
      );
    }

    const metaParts: string[] = [];
    if (documentModel.metadata.version) metaParts.push(`v${documentModel.metadata.version}`);
    if (documentModel.metadata.status) metaParts.push(documentModel.metadata.status);
    metaParts.push(documentModel.language.toUpperCase());
    if (documentModel.metadata.generatedAt) {
      metaParts.push(documentModel.metadata.generatedAt.slice(0, 10));
    }
    if (documentModel.metadata.author) metaParts.push(documentModel.metadata.author);

    contentChildren.push(
      makeParagraph(makeRuns(metaParts.join('  •  '), { color: COLORS.subtle, sizePt: 8.5 }), {
        spacing: { after: 240 },
        border: {
          bottom: { color: COLORS.border, style: BorderStyle.SINGLE, size: 6, space: 8 },
        },
      }),
    );
  }

  const pushBlock = (block: DocumentBlock) => {
    switch (block.type) {
      case 'pageBreak':
        contentChildren.push(new Paragraph({ children: [new PageBreak()] }));
        return;

      case 'spacer':
        contentChildren.push(
          makeParagraph([makeRun('')], {
            spacing: { after: ptToTwips(block.height ?? 10) },
          }),
        );
        return;

      case 'heading': {
        const headingLevel =
          block.level === 1
            ? HeadingLevel.HEADING_1
            : block.level === 2
              ? HeadingLevel.HEADING_2
              : HeadingLevel.HEADING_3;
        const sizePt = block.level === 1 ? 14 : block.level === 2 ? 12 : 10.5;
        contentChildren.push(
          makeParagraph(
            makeRuns(block.text, {
              bold: true,
              sizePt,
              color: block.level === 1 ? COLORS.accent : COLORS.ink,
            }),
            {
              heading: headingLevel,
              keepNext: true,
              spacing: { before: block.level === 1 ? 220 : 140, after: 80 },
            },
          ),
        );
        return;
      }

      case 'paragraph':
        contentChildren.push(
          makeParagraph(
            makeRuns(block.text, {
              bold: block.bold,
              italics: block.italic,
              sizePt: 10,
              color: block.muted ? COLORS.muted : COLORS.body,
            }),
            { spacing: { after: 110, line: 276 } },
          ),
        );
        return;

      case 'list': {
        if (block.ordered) {
          const ref = `wismu-ordered-${nextOrderedListIndex++}`;
          orderedListRefs.push(ref);
          for (const item of block.items) {
            contentChildren.push(
              makeParagraph(makeRuns(item, { sizePt: 9.5, color: COLORS.body }), {
                numbering: { reference: ref, level: 0 },
                spacing: { after: 60, line: 260 },
              }),
            );
          }
        } else {
          for (const item of block.items) {
            contentChildren.push(
              makeParagraph(makeRuns(item, { sizePt: 9.5, color: COLORS.body }), {
                bullet: { level: 0 },
                spacing: { after: 60, line: 260 },
              }),
            );
          }
        }
        return;
      }

      case 'table': {
        if (block.headers.length === 0) return;
        if (block.caption) {
          contentChildren.push(
            makeParagraph(
              makeRuns(block.caption, { bold: true, sizePt: 9.5, color: COLORS.muted }),
              { keepNext: true, spacing: { before: 80, after: 60 } },
            ),
          );
        }

        const colPercents = normalizeColumnWidths(block.headers, block.columnWidths);
        const headerRow = new TableRow({
          tableHeader: true,
          cantSplit: true,
          children: block.headers.map((header, idx) =>
            new TableCell({
              width: { size: colPercents[idx], type: WidthType.PERCENTAGE },
              shading: { fill: COLORS.accentSoft, type: ShadingType.CLEAR, color: 'auto' },
              margins: { top: 90, bottom: 90, left: 110, right: 110 },
              borders: {
                top: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
                bottom: { style: BorderStyle.SINGLE, size: 12, color: COLORS.accentMid },
                left: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
                right: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
              },
              children: [
                makeParagraph(makeRuns(header, { bold: true, sizePt: 9, color: COLORS.ink }), {
                  spacing: { after: 0 },
                }),
              ],
            }),
          ),
        });

        const dataRows = block.rows.map((row, rowIdx) =>
          new TableRow({
            cantSplit: true,
            children: block.headers.map((_, colIdx) => {
              const value = String(row[colIdx] ?? '');
              return new TableCell({
                width: { size: colPercents[colIdx], type: WidthType.PERCENTAGE },
                shading:
                  rowIdx % 2 === 1
                    ? { fill: COLORS.surfaceAlt, type: ShadingType.CLEAR, color: 'auto' }
                    : undefined,
                margins: { top: 75, bottom: 75, left: 110, right: 110 },
                borders: {
                  top: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
                  bottom: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
                  left: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
                  right: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
                },
                children: [
                  makeParagraph(makeRuns(value, { sizePt: 8.8, color: COLORS.body }), {
                    spacing: { after: 0, line: 240 },
                  }),
                ],
              });
            }),
          }),
        );

        contentChildren.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            ...(isRtl ? { visuallyRightToLeft: true } : {}),
            rows: [headerRow, ...dataRows],
          }),
        );
        contentChildren.push(makeParagraph([makeRun('')], { spacing: { after: 100 } }));
        return;
      }

      case 'note': {
        const fill =
          block.variant === 'warning'
            ? COLORS.warnBg
            : block.variant === 'disclaimer'
              ? COLORS.disclaimerBg
              : COLORS.infoBg;
        const accentColor =
          block.variant === 'warning'
            ? COLORS.warnBorder
            : block.variant === 'disclaimer'
              ? COLORS.disclaimerBorder
              : COLORS.infoBorder;
        const noneBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
        const accentBorder = { style: BorderStyle.SINGLE, size: 24, color: accentColor };

        const noteParagraphs: Paragraph[] = [];
        if (block.title) {
          noteParagraphs.push(
            makeParagraph(makeRuns(block.title, { bold: true, sizePt: 9.5, color: COLORS.ink }), {
              spacing: { after: 50 },
            }),
          );
        }
        noteParagraphs.push(
          makeParagraph(makeRuns(block.text, { sizePt: 9, color: COLORS.body }), {
            spacing: { after: 0, line: 250 },
          }),
        );

        contentChildren.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            ...(isRtl ? { visuallyRightToLeft: true } : {}),
            rows: [
              new TableRow({
                cantSplit: true,
                children: [
                  new TableCell({
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    shading: { fill, type: ShadingType.CLEAR, color: 'auto' },
                    margins: { top: 120, bottom: 120, left: 160, right: 160 },
                    borders: {
                      top: noneBorder,
                      bottom: noneBorder,
                      left: isRtl ? noneBorder : accentBorder,
                      right: isRtl ? accentBorder : noneBorder,
                    },
                    children: noteParagraphs,
                  }),
                ],
              }),
            ],
          }),
        );
        contentChildren.push(makeParagraph([makeRun('')], { spacing: { after: 100 } }));
        return;
      }

      case 'keyValue': {
        const rows = block.pairs.map(
          (pair) =>
            new TableRow({
              cantSplit: true,
              children: [
                new TableCell({
                  width: { size: 34, type: WidthType.PERCENTAGE },
                  shading: { fill: COLORS.surfaceAlt, type: ShadingType.CLEAR, color: 'auto' },
                  margins: { top: 75, bottom: 75, left: 100, right: 100 },
                  borders: {
                    top: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
                    bottom: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
                    left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                    right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                  },
                  children: [
                    makeParagraph(
                      makeRuns(pair.label, { bold: true, sizePt: 9, color: COLORS.muted }),
                      { spacing: { after: 0 } },
                    ),
                  ],
                }),
                new TableCell({
                  width: { size: 66, type: WidthType.PERCENTAGE },
                  margins: { top: 75, bottom: 75, left: 100, right: 100 },
                  borders: {
                    top: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
                    bottom: { style: BorderStyle.SINGLE, size: 4, color: COLORS.hairline },
                    left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                    right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                  },
                  children: [
                    makeParagraph(makeRuns(pair.value || '—', { sizePt: 9, color: COLORS.body }), {
                      spacing: { after: 0 },
                    }),
                  ],
                }),
              ],
            }),
        );
        if (rows.length > 0) {
          contentChildren.push(
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              ...(isRtl ? { visuallyRightToLeft: true } : {}),
              rows,
            }),
          );
          contentChildren.push(makeParagraph([makeRun('')], { spacing: { after: 100 } }));
        }
      }
    }
  };

  for (const section of documentModel.sections) {
    if (section.pageBreakBefore) {
      contentChildren.push(new Paragraph({ children: [new PageBreak()] }));
    }

    contentChildren.push(
      makeParagraph(
        makeRuns(section.title, { bold: true, sizePt: 14, color: COLORS.accent }),
        {
          heading: HeadingLevel.HEADING_1,
          keepNext: true,
          spacing: { before: 240, after: section.subtitle ? 40 : 100 },
          border: {
            bottom: { color: COLORS.accentSoft, style: BorderStyle.SINGLE, size: 10, space: 4 },
          },
        },
      ),
    );

    if (section.subtitle) {
      contentChildren.push(
        makeParagraph(
          makeRuns(section.subtitle, { italics: true, sizePt: 9, color: COLORS.subtle }),
          { keepNext: true, spacing: { after: 100 } },
        ),
      );
    }

    for (const block of section.blocks) {
      pushBlock(block);
    }
  }

  if (documentModel.references && documentModel.references.length > 0) {
    contentChildren.push(
      makeParagraph(makeRuns(labels.refs, { bold: true, sizePt: 14, color: COLORS.accent }), {
        heading: HeadingLevel.HEADING_1,
        keepNext: true,
        spacing: { before: 240, after: 100 },
      }),
    );
    pushBlock({ type: 'list', ordered: true, items: documentModel.references });
  }

  const headerText = (documentModel.headerText || documentModel.title).slice(0, 96);
  const footerText = documentModel.footerText || 'WISMU — AI-Powered Learning Design Ecosystem';

  const footerRuns: TextRun[] = makeRuns(footerText, { sizePt: 8, color: COLORS.subtle });
  if (showPageNumbers) {
    footerRuns.push(
      ...makeRuns(`   |   ${labels.page}`, { sizePt: 8, color: COLORS.subtle }),
      new TextRun({
        children: [PageNumber.CURRENT],
        font: fontProp,
        size: ptToHalfPoints(8),
        color: COLORS.subtle,
      }),
      ...makeRuns(labels.of, { sizePt: 8, color: COLORS.subtle }),
      new TextRun({
        children: [PageNumber.TOTAL_PAGES],
        font: fontProp,
        size: ptToHalfPoints(8),
        color: COLORS.subtle,
      }),
    );
  }

  const doc = new Document({
    title: documentModel.title,
    subject: documentModel.metadata.subject || documentModel.subtitle || documentModel.title,
    creator: documentModel.metadata.author || documentModel.metadata.institution || 'WISMU',
    description: documentModel.subtitle || documentModel.title,
    keywords: (documentModel.metadata.keywords ?? ['WISMU', documentModel.language]).join(', '),
    styles: {
      default: {
        document: {
          run: {
            font: fontProp,
            size: ptToHalfPoints(10),
            color: COLORS.body,
          },
          paragraph: {
            alignment: defaultAlign,
            ...(isRtl ? { bidirectional: true } : {}),
          },
        },
        heading1: {
          run: {
            font: fontProp,
            size: ptToHalfPoints(14),
            bold: true,
            color: COLORS.accent,
          },
        },
        heading2: {
          run: {
            font: fontProp,
            size: ptToHalfPoints(12),
            bold: true,
            color: COLORS.ink,
          },
        },
        heading3: {
          run: {
            font: fontProp,
            size: ptToHalfPoints(10.5),
            bold: true,
            color: COLORS.ink,
          },
        },
      },
    },
    numbering: {
      config: orderedListRefs.map((ref) => ({
        reference: ref,
        levels: [
          {
            level: 0,
            format: LevelFormat.DECIMAL,
            text: '%1.',
            alignment: isRtl ? AlignmentType.RIGHT : AlignmentType.LEFT,
            style: {
              paragraph: {
                indent: { left: 420, hanging: 240 },
              },
            },
          },
        ],
      })),
    },
    sections: [
      {
        properties: {
          titlePage: includeCoverBlock,
          page: {
            size: {
              // docx v9 swaps width & height internally when orientation is LANDSCAPE
              width: A4_WIDTH_TWIPS,
              height: A4_HEIGHT_TWIPS,
              orientation: isLandscape ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT,
            },
            margin: {
              top: ptToTwips(margins.top),
              right: ptToTwips(margins.right),
              bottom: ptToTwips(margins.bottom),
              left: ptToTwips(margins.left),
              header: 420,
              footer: 420,
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              makeParagraph(makeRuns(headerText, { sizePt: 8, color: COLORS.subtle }), {
                spacing: { after: 60 },
                border: {
                  bottom: { color: COLORS.hairline, style: BorderStyle.SINGLE, size: 4, space: 4 },
                },
              }),
            ],
          }),
          first: new Header({ children: [] }),
        },
        footers: {
          default: new Footer({
            children: [
              makeParagraph(footerRuns, {
                spacing: { before: 60 },
                border: {
                  top: { color: COLORS.hairline, style: BorderStyle.SINGLE, size: 4, space: 4 },
                },
              }),
            ],
          }),
          first: new Footer({
            children: [
              makeParagraph(footerRuns, {
                spacing: { before: 60 },
                border: {
                  top: { color: COLORS.hairline, style: BorderStyle.SINGLE, size: 4, space: 4 },
                },
              }),
            ],
          }),
        },
        children: contentChildren,
      },
    ],
  });

  return Buffer.from(await Packer.toBuffer(doc));
}
