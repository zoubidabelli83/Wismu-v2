import { generateDocxBuffer } from './docxGenerator.ts';
import { sanitizeExportFilename } from './filename.ts';
import { generatePdfBuffer } from './pdfGenerator.ts';
import {
  DOCUMENT_MIME_TYPES,
  type DocumentExportFormat,
  type DocumentModel,
  type DocumentRenderOptions,
  type ExportedDocument,
} from './types.ts';

export * from './documentBuilders.ts';
export { sanitizeExportFilename } from './filename.ts';
export { containsArabicText, resolveExportFonts } from './fontResolver.ts';
export { generateDocxBuffer } from './docxGenerator.ts';
export { generatePdfBuffer } from './pdfGenerator.ts';
export * from './types.ts';

export async function generateExportedDocument(
  doc: DocumentModel,
  format: DocumentExportFormat,
  options: DocumentRenderOptions = {},
): Promise<ExportedDocument> {
  const { filename, asciiFilename, contentDisposition } = sanitizeExportFilename(
    doc.baseFilename,
    format,
  );
  const buffer =
    format === 'pdf'
      ? await generatePdfBuffer(doc, options)
      : await generateDocxBuffer(doc, options);

  return {
    format,
    filename,
    asciiFilename,
    mimeType: DOCUMENT_MIME_TYPES[format],
    contentDisposition,
    buffer,
  };
}
