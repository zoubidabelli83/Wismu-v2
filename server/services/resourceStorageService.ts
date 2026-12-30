import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { and, eq } from 'drizzle-orm';
import { db, handleDbError, schema } from '../database/client.ts';
import { badRequest, notFound } from '../utils/errors.ts';
import {
  assertOwnedStorageKey,
  deleteStorageObject,
  downloadStorageObject,
  getActiveStorageProvider,
  uploadStorageObject,
} from './gcsStorageService.ts';

const STORAGE_ROOT = path.resolve(process.cwd(), 'storage', 'resources');

export type ExportFormat = 'md' | 'txt' | 'json';

const FORMAT_META: Record<ExportFormat, { ext: string; mimeType: string }> = {
  md: { ext: 'md', mimeType: 'text/markdown; charset=utf-8' },
  txt: { ext: 'txt', mimeType: 'text/plain; charset=utf-8' },
  json: { ext: 'json', mimeType: 'application/json; charset=utf-8' },
};

function sanitizeFilenameBase(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff\u00c0-\u024f_-]+/gi, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
  return cleaned || 'wismu-resource';
}

function assertContainedPath(targetPath: string): string {
  const resolved = path.resolve(targetPath);
  const rootWithSep = STORAGE_ROOT.endsWith(path.sep) ? STORAGE_ROOT : `${STORAGE_ROOT}${path.sep}`;
  if (!resolved.startsWith(rootWithSep)) {
    throw badRequest('Invalid file storage path.');
  }
  return resolved;
}

export async function storeGeneratedResourceFile(params: {
  ownerId: number;
  projectId: number;
  title: string;
  content: string;
  format?: ExportFormat;
}): Promise<{ fileRecord: typeof schema.files.$inferSelect; filePath: string }> {
  const format: ExportFormat = params.format ?? 'md';
  const meta = FORMAT_META[format];
  const fileIdToken = crypto.randomUUID();
  const baseName = sanitizeFilenameBase(params.title);
  const originalName = `${baseName}.${meta.ext}`;
  const payloadBuffer = Buffer.from(params.content, 'utf8');

  const activeProvider = getActiveStorageProvider();
  const storageKey = `users/${params.ownerId}/${fileIdToken}.${meta.ext}`;
  const uploaded = await uploadStorageObject({
    storageKey,
    buffer: payloadBuffer,
    mimeType: meta.mimeType,
    originalName,
    providerOverride: activeProvider,
  });
  const storageProvider = uploaded.provider;

  try {
    const [fileRecord] = await db
      .insert(schema.files)
      .values({
        ownerId: params.ownerId,
        projectId: params.projectId,
        originalName,
        mimeType: meta.mimeType,
        sizeBytes: payloadBuffer.byteLength,
        storageKey,
        storageProvider,
        visibility: 'private',
      })
      .returning();

    if (!fileRecord) throw new Error('Failed to record stored resource file metadata.');
    return {
      fileRecord,
      filePath: storageKey,
    };
  } catch (err) {
    await deleteStorageObject({
      storageKey,
      provider: storageProvider,
      ownerId: params.ownerId,
    }).catch(() => undefined);
    handleDbError('resourceStorageService.storeGeneratedResourceFile', err);
  }
}

export async function readOwnedResourceFile(params: {
  fileId: number;
  ownerId: number;
}): Promise<{ buffer: Buffer; mimeType: string; originalName: string } | null> {
  const [file] = await db
    .select()
    .from(schema.files)
    .where(and(eq(schema.files.id, params.fileId), eq(schema.files.ownerId, params.ownerId)))
    .limit(1);

  if (!file) throw notFound('Stored resource file not found.');

  if (file.storageProvider === 'gcs') {
    const safeKey = assertOwnedStorageKey(file.storageKey, params.ownerId);
    const buffer = await downloadStorageObject({
      storageKey: safeKey,
      provider: 'gcs',
    });
    if (!buffer) return null;
    return {
      buffer,
      mimeType: file.mimeType,
      originalName: file.originalName,
    };
  }

  // First try the shared local storage abstraction (./storage/uploads/users/<ownerId>/<uuid>.<ext>)
  try {
    const safeKey = assertOwnedStorageKey(file.storageKey, params.ownerId);
    const sharedBuf = await downloadStorageObject({
      storageKey: safeKey,
      provider: file.storageProvider,
    });
    if (sharedBuf) {
      return {
        buffer: sharedBuf,
        mimeType: file.mimeType,
        originalName: file.originalName,
      };
    }
  } catch {
    // Legacy local snapshots may contain non-ASCII titles in storageKey; fall through safely.
  }

  // Backward-compatible read for legacy snapshots under ./storage/resources/<ownerId>/<uuid>.<ext>
  // Never migrates or deletes existing local files.
  const keyPrefix = `users/${params.ownerId}/`;
  if (!file.storageKey.startsWith(keyPrefix)) {
    return null;
  }
  const filePart = path.basename(file.storageKey);
  const uuidMatch = filePart.match(/^([0-9a-f-]{36})(?:-[^.]+)?\.([a-z0-9]+)$/i);
  if (!uuidMatch || !uuidMatch[1] || !uuidMatch[2]) {
    return null;
  }

  const diskPath = assertContainedPath(
    path.join(STORAGE_ROOT, String(params.ownerId), `${uuidMatch[1]}.${uuidMatch[2]}`),
  );

  try {
    const buffer = await fs.readFile(diskPath);
    return {
      buffer,
      mimeType: file.mimeType,
      originalName: file.originalName,
    };
  } catch {
    return null;
  }
}

export function formatResourceForExport(params: {
  resource: typeof schema.learningResources.$inferSelect;
  format: ExportFormat;
}): { filename: string; mimeType: string; body: string } {
  const meta = FORMAT_META[params.format];
  const baseName = sanitizeFilenameBase(params.resource.title);
  const filename = `${baseName}-v${params.resource.version}.${meta.ext}`;

  if (params.format === 'json') {
    return {
      filename,
      mimeType: meta.mimeType,
      body: JSON.stringify(
        {
          id: params.resource.id,
          projectId: params.resource.projectId,
          resourceType: params.resource.resourceType,
          title: params.resource.title,
          targetAudience: params.resource.targetAudience,
          language: params.resource.language,
          version: params.resource.version,
          status: params.resource.status,
          instructions: params.resource.instructions,
          content: params.resource.content,
          updatedAt: params.resource.updatedAt,
        },
        null,
        2,
      ),
    };
  }

  if (params.format === 'txt') {
    const plain = params.resource.content
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1');
    return {
      filename,
      mimeType: meta.mimeType,
      body: `${params.resource.title} (v${params.resource.version})\n${'='.repeat(
        Math.min(60, params.resource.title.length + 6),
      )}\n\n${plain}\n`,
    };
  }

  return {
    filename,
    mimeType: meta.mimeType,
    body: `# ${params.resource.title}\n\n> Version: v${params.resource.version} | Type: ${params.resource.resourceType} | Language: ${params.resource.language}\n\n${params.resource.content}\n`,
  };
}
