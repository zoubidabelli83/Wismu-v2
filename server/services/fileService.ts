import crypto from 'node:crypto';
import path from 'node:path';
import { and, desc, eq } from 'drizzle-orm';
import { db, handleDbError, schema } from '../database/client.ts';
import { badRequest, notFound } from '../utils/errors.ts';
import { logger } from '../utils/logger.ts';
import { ALLOWED_MIME_SET, MAX_FILE_SIZE_BYTES } from '../validators/files.ts';
import {
  assertOwnedStorageKey,
  DEFAULT_SIGNED_URL_SECONDS,
  deleteStorageObject,
  downloadStorageObject,
  generateSignedDownloadUrlDetailed,
  getActiveStorageProvider,
  uploadStorageObject,
} from './gcsStorageService.ts';
import { assertProjectOwner } from './projectService.ts';

export type FileRecord = typeof schema.files.$inferSelect;

export interface CreateFileMetadataInput {
  projectId?: number | null;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  visibility?: string;
}

export interface UploadFileInput {
  ownerId: number;
  projectId?: number | null;
  originalName: string;
  mimeType: string;
  buffer: Buffer;
  visibility?: 'private' | 'project';
}

const EXTENSION_TO_MIME: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.txt': 'text/plain',
  '.md': 'text/markdown',
  '.csv': 'text/csv',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

function sanitizeExtension(originalName: string): string {
  const parts = originalName.split('.');
  if (parts.length < 2) return '';
  const ext = parts[parts.length - 1].toLowerCase().replace(/[^a-z0-9]/g, '');
  return ext.length > 0 && ext.length <= 12 ? `.${ext}` : '';
}

function sanitizeOriginalFilename(raw: string): string {
  const base = path.basename(raw.replace(/\\/g, '/')).trim();
  const cleaned = base.replace(/[\r\n\0]+/g, '').slice(0, 255);
  return cleaned || 'uploaded-file';
}

function resolveValidatedMimeType(rawMime: string, originalName: string): string {
  const normalized = rawMime.split(';')[0].trim().toLowerCase();
  if (ALLOWED_MIME_SET.has(normalized)) {
    return normalized;
  }
  const ext = sanitizeExtension(originalName);
  const inferred = EXTENSION_TO_MIME[ext];
  if (inferred && ALLOWED_MIME_SET.has(inferred)) {
    return inferred;
  }
  throw badRequest('Unsupported file type.');
}

export async function listFiles(
  ownerId: number,
  options: { projectId?: number; limit: number },
): Promise<FileRecord[]> {
  if (options.projectId !== undefined) {
    await assertProjectOwner(options.projectId, ownerId);
  }

  try {
    const whereClause =
      options.projectId !== undefined
        ? and(eq(schema.files.ownerId, ownerId), eq(schema.files.projectId, options.projectId))
        : eq(schema.files.ownerId, ownerId);

    return await db
      .select()
      .from(schema.files)
      .where(whereClause)
      .orderBy(desc(schema.files.createdAt))
      .limit(options.limit);
  } catch (err) {
    handleDbError('fileService.listFiles', err);
  }
}

export async function getOwnedFileById(fileId: number, ownerId: number): Promise<FileRecord> {
  try {
    const [file] = await db
      .select()
      .from(schema.files)
      .where(and(eq(schema.files.id, fileId), eq(schema.files.ownerId, ownerId)))
      .limit(1);

    if (!file) throw notFound('File record not found.');
    return file;
  } catch (err) {
    handleDbError('fileService.getOwnedFileById', err);
  }
}

export async function createFileMetadata(
  ownerId: number,
  input: CreateFileMetadataInput,
): Promise<FileRecord> {
  if (input.projectId !== undefined && input.projectId !== null) {
    await assertProjectOwner(input.projectId, ownerId);
  }

  const storageKey = `users/${ownerId}/${crypto.randomUUID()}${sanitizeExtension(input.originalName)}`;
  const storageProvider = getActiveStorageProvider();

  try {
    const [created] = await db
      .insert(schema.files)
      .values({
        ownerId,
        projectId: input.projectId ?? null,
        originalName: input.originalName,
        mimeType: input.mimeType,
        sizeBytes: input.sizeBytes,
        storageKey,
        storageProvider,
        visibility: input.visibility ?? 'private',
      })
      .returning();

    if (!created) throw new Error('File metadata creation returned no record.');
    return created;
  } catch (err) {
    handleDbError('fileService.createFileMetadata', err);
  }
}

export async function uploadFile(input: UploadFileInput): Promise<FileRecord> {
  if (input.projectId !== undefined && input.projectId !== null) {
    await assertProjectOwner(input.projectId, input.ownerId);
  }

  if (!input.buffer || input.buffer.byteLength === 0) {
    throw badRequest('Uploaded file is empty.');
  }
  if (input.buffer.byteLength > MAX_FILE_SIZE_BYTES) {
    throw badRequest('Uploaded file exceeds the 25 MB size limit.');
  }

  const originalName = sanitizeOriginalFilename(input.originalName);
  const mimeType = resolveValidatedMimeType(input.mimeType, originalName);
  const storageKey = `users/${input.ownerId}/${crypto.randomUUID()}${sanitizeExtension(originalName)}`;

  const { provider } = await uploadStorageObject({
    storageKey,
    buffer: input.buffer,
    mimeType,
    originalName,
  });

  try {
    const [created] = await db
      .insert(schema.files)
      .values({
        ownerId: input.ownerId,
        projectId: input.projectId ?? null,
        originalName,
        mimeType,
        sizeBytes: input.buffer.byteLength,
        storageKey,
        storageProvider: provider,
        visibility: input.visibility ?? 'private',
      })
      .returning();

    if (!created) throw new Error('File record creation returned no row.');
    return created;
  } catch (err) {
    const cleanup = await deleteStorageObject({
      storageKey,
      provider,
      ownerId: input.ownerId,
    });
    if (!cleanup.deleted) {
      logger.error('file_upload_rollback_failed', {
        provider,
        ownerId: input.ownerId,
        code: cleanup.error?.code,
      });
    }
    handleDbError('fileService.uploadFile', err);
  }
}

export async function downloadOwnedFile(
  fileId: number,
  ownerId: number,
): Promise<{ file: FileRecord; buffer: Buffer }> {
  const file = await getOwnedFileById(fileId, ownerId);
  const safeKey = assertOwnedStorageKey(file.storageKey, ownerId);
  const buffer = await downloadStorageObject({
    storageKey: safeKey,
    provider: file.storageProvider,
  });

  if (!buffer) {
    throw notFound('File content is unavailable for this record.');
  }
  return { file, buffer };
}

export async function getOwnedFileSignedUrl(
  fileId: number,
  ownerId: number,
): Promise<{
  url: string;
  provider: 'gcs' | 'stream';
  expiresInSeconds: number | null;
  signingStatus: 'signed' | 'stream-fallback-no-signing-creds' | 'stream-local' | 'stream-unavailable';
}> {
  const file = await getOwnedFileById(fileId, ownerId);
  const safeKey = assertOwnedStorageKey(file.storageKey, ownerId);

  if (file.storageProvider === 'gcs') {
    const detailed = await generateSignedDownloadUrlDetailed({
      storageKey: safeKey,
      originalName: file.originalName,
      ownerId,
      expiresInSeconds: DEFAULT_SIGNED_URL_SECONDS,
    });
    if (detailed.url && detailed.expiresInSeconds !== null) {
      return {
        url: detailed.url,
        provider: 'gcs',
        expiresInSeconds: detailed.expiresInSeconds,
        signingStatus: 'signed',
      };
    }
    return {
      url: `/api/v1/files/${file.id}/download`,
      provider: 'stream',
      expiresInSeconds: null,
      signingStatus:
        detailed.reason === 'SIGNING_CREDENTIALS_UNAVAILABLE'
          ? 'stream-fallback-no-signing-creds'
          : detailed.reason === 'LOCAL_MODE'
            ? 'stream-local'
            : 'stream-unavailable',
    };
  }

  return {
    url: `/api/v1/files/${file.id}/download`,
    provider: 'stream',
    expiresInSeconds: null,
    signingStatus: 'stream-local',
  };
}

/**
 * Deletes backing object FIRST (with bounded retry & ignoreNotFound) and only removes
 * the PostgreSQL metadata row after storage confirms deletion or object absence.
 * If storage deletion fails, PostgreSQL retains the record and a sanitized 503 error is thrown
 * so the operation never silently reports success or leaves unreferenced GCS objects.
 */
export async function deleteFileMetadata(fileId: number, ownerId: number): Promise<void> {
  const existing = await getOwnedFileById(fileId, ownerId);
  const safeKey = assertOwnedStorageKey(existing.storageKey, ownerId);

  const deletion = await deleteStorageObject({
    storageKey: safeKey,
    provider: existing.storageProvider,
    ownerId,
  });

  if (!deletion.deleted) {
    throw (
      deletion.error ??
      new Error('Failed to delete backing storage object; database record was preserved.')
    );
  }

  try {
    const rows = await db
      .delete(schema.files)
      .where(and(eq(schema.files.id, fileId), eq(schema.files.ownerId, ownerId)))
      .returning({ id: schema.files.id });
    if (rows.length === 0) {
      throw notFound('File record not found.');
    }
  } catch (err) {
    handleDbError('fileService.deleteFileMetadata', err);
  }
}
