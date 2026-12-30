import path from 'node:path';
import type { DocumentExportFormat } from './types.ts';

function stripUnsafeChars(input: string): string {
  // Remove null bytes, control characters, path separators, quotes, and traversal markers
  return input
    .replace(/[\x00-\x1f\x7f]/g, '')
    .replace(/[/\\:*?"<>|;]/g, ' ')
    .replace(/\.\.+/g, ' ')
    .trim();
}

/**
 * Produces a safe Unicode filename stem (preserving Latin accents and Arabic letters)
 * and a strictly ASCII fallback stem for maximum browser compatibility.
 */
export function sanitizeExportFilename(
  rawStem: string,
  format: DocumentExportFormat,
  fallback = 'wismu-document',
): { filename: string; asciiFilename: string; contentDisposition: string } {
  const baseName = path.basename(stripUnsafeChars(rawStem));
  const safeUnicodeStem =
    baseName
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06ff\u00c0-\u024f_-]+/gi, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 72) || fallback;

  const safeAsciiStem =
    baseName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 72) || fallback;

  const filename = `${safeUnicodeStem}.${format}`;
  const asciiFilename = `${safeAsciiStem}.${format}`;
  const encodedUnicode = encodeURIComponent(filename).replace(
    /['()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`,
  );

  // RFC 5987 Content-Disposition header with safe ASCII fallback
  const contentDisposition = `attachment; filename="${asciiFilename}"; filename*=UTF-8''${encodedUnicode}`;

  return { filename, asciiFilename, contentDisposition };
}
