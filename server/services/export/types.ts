export type DocumentLanguage = 'en' | 'fr' | 'ar';
export type DocumentDirection = 'ltr' | 'rtl';
export type DocumentExportFormat = 'pdf' | 'docx';
export type DocumentOrientation = 'portrait' | 'landscape';

export interface DocumentMargins {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface DocumentMetadata {
  author?: string;
  institution?: string;
  subject?: string;
  keywords?: string[];
  version?: string;
  generatedAt?: string;
  projectId?: number;
  status?: string;
}

export interface DocumentKeyValuePair {
  label: string;
  value: string;
}

export type DocumentBlock =
  | {
      type: 'heading';
      level: 1 | 2 | 3;
      text: string;
    }
  | {
      type: 'paragraph';
      text: string;
      bold?: boolean;
      italic?: boolean;
      muted?: boolean;
    }
  | {
      type: 'list';
      ordered: boolean;
      items: string[];
    }
  | {
      type: 'table';
      caption?: string;
      headers: string[];
      rows: string[][];
      /** Relative column width percentages summing to ~100. */
      columnWidths?: number[];
    }
  | {
      type: 'note';
      variant: 'info' | 'warning' | 'disclaimer';
      title?: string;
      text: string;
    }
  | {
      type: 'keyValue';
      pairs: DocumentKeyValuePair[];
    }
  | {
      type: 'pageBreak';
    }
  | {
      type: 'spacer';
      height?: number;
    };

export interface DocumentSection {
  title: string;
  subtitle?: string;
  blocks: DocumentBlock[];
  pageBreakBefore?: boolean;
}

export interface DocumentModel {
  title: string;
  subtitle?: string;
  baseFilename: string;
  language: DocumentLanguage;
  direction: DocumentDirection;
  metadata: DocumentMetadata;
  headerText?: string;
  footerText?: string;
  sections: DocumentSection[];
  references?: string[];
}

export interface DocumentRenderOptions {
  orientation?: DocumentOrientation;
  margins?: Partial<DocumentMargins>;
  showPageNumbers?: boolean;
  includeCoverBlock?: boolean;
}

export interface ExportedDocument {
  format: DocumentExportFormat;
  filename: string;
  asciiFilename: string;
  mimeType: string;
  contentDisposition: string;
  buffer: Buffer;
}

export const DOCUMENT_MIME_TYPES: Record<DocumentExportFormat, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

export const DEFAULT_A4_MARGINS_PT: DocumentMargins = {
  top: 52,
  right: 46,
  bottom: 52,
  left: 46,
};

export function normalizeDocumentLanguage(raw?: string | null): DocumentLanguage {
  const lower = String(raw ?? '').trim().toLowerCase();
  if (lower.startsWith('fr')) return 'fr';
  if (lower.startsWith('ar')) return 'ar';
  return 'en';
}

export function directionForLanguage(language: DocumentLanguage): DocumentDirection {
  return language === 'ar' ? 'rtl' : 'ltr';
}
