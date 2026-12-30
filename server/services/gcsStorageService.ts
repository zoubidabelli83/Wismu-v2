import fs from 'node:fs/promises';
import path from 'node:path';
import { Storage, type GetSignedUrlConfig } from '@google-cloud/storage';
import { AppError, badRequest } from '../utils/errors.ts';
import { logger } from '../utils/logger.ts';
import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE_BYTES } from '../validators/files.ts';

export type StorageMode = 'local' | 'gcs';
export type StorageProviderKind = 'gcs' | 'local-storage';
export type StorageReadinessState =
  | 'ready'
  | 'unconfigured'
  | 'auth-unavailable'
  | 'access-denied'
  | 'bucket-not-found'
  | 'unavailable';

export interface ResolvedStorageConfig {
  mode: StorageMode;
  bucketName: string;
  projectId: string | undefined;
  configured: boolean;
  configError: string | null;
}

export interface StorageReadinessResult {
  mode: StorageMode;
  provider: StorageProviderKind;
  configured: boolean;
  ready: boolean;
  readinessState: StorageReadinessState;
  message: string;
  checkedAt: string;
}

export interface GcsClientFactory {
  createBucket(config: { bucketName: string; projectId?: string }): GcsBucketLike;
}

export interface GcsFileLike {
  save(
    data: Buffer,
    options?: Record<string, unknown>,
  ): Promise<void>;
  download(): Promise<[Buffer]>;
  delete(options?: { ignoreNotFound?: boolean }): Promise<unknown>;
  getSignedUrl(options: GetSignedUrlConfig): Promise<[string]>;
}

export interface GcsBucketLike {
  file(name: string): GcsFileLike;
  getFiles(options?: {
    maxResults?: number;
    autoPaginate?: boolean;
  }): Promise<[unknown[], ...unknown[]]>;
}

const LOCAL_UPLOAD_ROOT = path.resolve(process.cwd(), 'storage', 'uploads');
const GCS_BUCKET_NAME_REGEX = /^[a-z0-9][a-z0-9._-]{1,61}[a-z0-9]$/;
const DEFAULT_READINESS_CACHE_MS = 60_000;
export const DEFAULT_SIGNED_URL_SECONDS = 300; // 5 minutes
export const MIN_SIGNED_URL_SECONDS = 60; // 1 minute
export const MAX_SIGNED_URL_SECONDS = 900; // 15 minutes
const DELETE_MAX_RETRIES = 2;
const DELETE_RETRY_BASE_MS = 40;

export interface DeleteStorageObjectResult {
  deleted: boolean;
  notFound: boolean;
  error?: AppError;
}

export type SignedUrlFailureReason =
  | 'LOCAL_MODE'
  | 'NOT_GCS_OBJECT'
  | 'SIGNING_CREDENTIALS_UNAVAILABLE'
  | 'STORAGE_UNAVAILABLE';

export interface SignedUrlDetailedResult {
  url: string | null;
  expiresInSeconds: number | null;
  reason: SignedUrlFailureReason | null;
}

function isRetryableGcsError(err: unknown): boolean {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? (err as { code?: unknown }).code
      : undefined;
  const numeric = typeof code === 'number' ? code : Number(code);
  if (numeric === 429 || numeric === 500 || numeric === 502 || numeric === 503 || numeric === 504) {
    return true;
  }
  const msg = err instanceof Error ? err.message.toLowerCase() : '';
  return (
    msg.includes('econnreset') ||
    msg.includes('etimedout') ||
    msg.includes('socket hang up') ||
    msg.includes('temporarily unavailable')
  );
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

let cachedStorage: Storage | null = null;
let cachedBucket: GcsBucketLike | null = null;
let cachedBucketKey = '';
let cachedReadiness: StorageReadinessResult | null = null;
let cachedReadinessAt = 0;
let customClientFactory: GcsClientFactory | null = null;

/**
 * Test-only injection hook for mocking @google-cloud/storage without network access.
 * Pass `null` to restore the default official SDK factory.
 */
export function setGcsClientFactoryForTesting(factory: GcsClientFactory | null): void {
  customClientFactory = factory;
  resetStorageCachesForTesting();
}

export function resetStorageCachesForTesting(): void {
  cachedStorage = null;
  cachedBucket = null;
  cachedBucketKey = '';
  cachedReadiness = null;
  cachedReadinessAt = 0;
}

export function validateBucketName(bucketName: string): boolean {
  if (!bucketName || bucketName.includes('..') || !GCS_BUCKET_NAME_REGEX.test(bucketName)) {
    return false;
  }
  // Reject bare IPv4-style bucket names per GCS naming rules
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(bucketName)) {
    return false;
  }
  return true;
}

/**
 * Resolves explicit storage mode from environment variables.
 * - `STORAGE_PROVIDER=local` (default when unset): local disk fallback only; never touches GCS.
 * - `STORAGE_PROVIDER=gcs`: Google Cloud Storage via ADC; requires a valid `GCS_BUCKET_NAME`.
 * Never reads `GCS_KEY_FILENAME` or requires downloadable service-account JSON keys.
 */
export function resolveStorageConfig(): ResolvedStorageConfig {
  const rawMode = (process.env['STORAGE_PROVIDER'] ?? '').trim().toLowerCase();

  if (rawMode !== '' && rawMode !== 'local' && rawMode !== 'gcs') {
    return {
      mode: 'gcs',
      bucketName: '',
      projectId: undefined,
      configured: false,
      configError:
        'Invalid STORAGE_PROVIDER setting. Supported values are "local" and "gcs".',
    };
  }

  const mode: StorageMode = rawMode === 'gcs' ? 'gcs' : 'local';

  if (mode === 'local') {
    // Development isolation: never inspect or contact external GCS resources in local mode.
    return {
      mode: 'local',
      bucketName: '',
      projectId: undefined,
      configured: false,
      configError: null,
    };
  }

  const bucketName = (process.env['GCS_BUCKET_NAME'] ?? '').trim();
  const projectId = (process.env['GCS_PROJECT_ID'] ?? '').trim() || undefined;

  if (!bucketName) {
    return {
      mode: 'gcs',
      bucketName: '',
      projectId,
      configured: false,
      configError:
        'Google Cloud Storage is enabled (STORAGE_PROVIDER=gcs), but GCS_BUCKET_NAME is not configured.',
    };
  }

  if (!validateBucketName(bucketName)) {
    return {
      mode: 'gcs',
      bucketName,
      projectId,
      configured: false,
      configError: 'GCS_BUCKET_NAME is not a valid Google Cloud Storage bucket name.',
    };
  }

  return {
    mode: 'gcs',
    bucketName,
    projectId,
    configured: true,
    configError: null,
  };
}

export function getActiveStorageMode(): StorageMode {
  const config = resolveStorageConfig();
  if (config.mode === 'gcs' && config.configError && config.configError.startsWith('Invalid STORAGE_PROVIDER')) {
    throw new AppError(503, 'STORAGE_CONFIG_ERROR', config.configError);
  }
  return config.mode;
}

export function isGcsConfigured(): boolean {
  const config = resolveStorageConfig();
  return config.mode === 'gcs' && config.configured;
}

export function getActiveStorageProvider(): StorageProviderKind {
  const config = resolveStorageConfig();
  if (config.mode === 'local') {
    return 'local-storage';
  }
  if (!config.configured) {
    throw new AppError(
      503,
      'STORAGE_CONFIG_ERROR',
      config.configError ?? 'Google Cloud Storage is not properly configured.',
    );
  }
  return 'gcs';
}

export function mapGcsErrorToAppError(err: unknown, context: string): {
  appError: AppError;
  readinessState: StorageReadinessState;
} {
  if (err instanceof AppError) {
    const readinessState: StorageReadinessState =
      err.code === 'STORAGE_ACCESS_DENIED'
        ? 'access-denied'
        : err.code === 'STORAGE_AUTH_UNAVAILABLE'
          ? 'auth-unavailable'
          : err.code === 'STORAGE_BUCKET_NOT_FOUND'
            ? 'bucket-not-found'
            : err.code === 'STORAGE_CONFIG_ERROR'
              ? 'unconfigured'
              : 'unavailable';
    return { appError: err, readinessState };
  }

  const message = err instanceof Error ? err.message : String(err);
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? (err as { code?: unknown }).code
      : undefined;
  const numericCode = typeof code === 'number' ? code : Number(code);
  const lower = message.toLowerCase();

  // Application Default Credentials unavailable / metadata server unreachable
  if (
    lower.includes('could not load the default credentials') ||
    lower.includes('default credentials') ||
    lower.includes('unable to detect a project id') ||
    lower.includes('invalid_grant') ||
    lower.includes('metadata.google.internal') ||
    numericCode === 401
  ) {
    return {
      readinessState: 'auth-unavailable',
      appError: new AppError(
        503,
        'STORAGE_AUTH_UNAVAILABLE',
        `Cloud storage authentication is unavailable for ${context}. Verify Application Default Credentials on the runtime service account.`,
      ),
    };
  }

  // IAM permission denied
  if (
    numericCode === 403 ||
    lower.includes('does not have') ||
    lower.includes('permission') && lower.includes('denied') ||
    lower.includes('forbidden')
  ) {
    return {
      readinessState: 'access-denied',
      appError: new AppError(
        503,
        'STORAGE_ACCESS_DENIED',
        `Cloud storage access was denied for ${context}. Verify the runtime service account has roles/storage.objectUser on the bucket.`,
      ),
    };
  }

  // Bucket missing
  if (
    numericCode === 404 ||
    lower.includes('specified bucket does not exist') ||
    lower.includes('bucket not found')
  ) {
    return {
      readinessState: 'bucket-not-found',
      appError: new AppError(
        503,
        'STORAGE_BUCKET_NOT_FOUND',
        `Configured cloud storage bucket is unavailable for ${context}. Verify GCS_BUCKET_NAME exists in the target project.`,
      ),
    };
  }

  return {
    readinessState: 'unavailable',
    appError: new AppError(
      503,
      'STORAGE_UNAVAILABLE',
      `Cloud storage service is currently unavailable for ${context}.`,
    ),
  };
}

function getBucket(): GcsBucketLike {
  const config = resolveStorageConfig();
  if (config.mode !== 'gcs') {
    throw new AppError(
      503,
      'STORAGE_MODE_MISMATCH',
      'Google Cloud Storage is disabled in local storage mode.',
    );
  }
  if (!config.configured) {
    throw new AppError(
      503,
      'STORAGE_CONFIG_ERROR',
      config.configError ?? 'Google Cloud Storage is not properly configured.',
    );
  }

  const bucketKey = `${config.projectId ?? ''}:${config.bucketName}`;
  if (cachedBucket && cachedBucketKey === bucketKey) {
    return cachedBucket;
  }

  if (customClientFactory) {
    cachedBucket = customClientFactory.createBucket({
      bucketName: config.bucketName,
      projectId: config.projectId,
    });
    cachedBucketKey = bucketKey;
    return cachedBucket;
  }

  try {
    // Uses Application Default Credentials (ADC) exclusively — no JSON key file required.
    cachedStorage = new Storage({
      ...(config.projectId ? { projectId: config.projectId } : {}),
    });
    cachedBucket = cachedStorage.bucket(config.bucketName) as unknown as GcsBucketLike;
    cachedBucketKey = bucketKey;
    return cachedBucket;
  } catch (err) {
    const { appError } = mapGcsErrorToAppError(err, 'initialization');
    throw appError;
  }
}

/**
 * Safe readiness check:
 * - In `local` mode: returns ready immediately with zero network/cloud calls.
 * - In `gcs` mode: validates config and checks `storage.objects.list` via `getFiles({ maxResults: 1 })`,
 *   which matches least-privilege `roles/storage.objectUser` (does not require `storage.buckets.get`).
 * Never falls back to local storage on failure.
 */
export async function checkStorageReadiness(options?: {
  force?: boolean;
}): Promise<StorageReadinessResult> {
  const config = resolveStorageConfig();
  const now = Date.now();

  if (config.mode === 'local') {
    const result: StorageReadinessResult = {
      mode: 'local',
      provider: 'local-storage',
      configured: false,
      ready: true,
      readinessState: 'ready',
      message: 'Local development storage is active.',
      checkedAt: new Date(now).toISOString(),
    };
    cachedReadiness = result;
    cachedReadinessAt = now;
    return result;
  }

  if (!config.configured) {
    const result: StorageReadinessResult = {
      mode: 'gcs',
      provider: 'gcs',
      configured: false,
      ready: false,
      readinessState: 'unconfigured',
      message: config.configError ?? 'Google Cloud Storage is not configured.',
      checkedAt: new Date(now).toISOString(),
    };
    cachedReadiness = result;
    cachedReadinessAt = now;
    return result;
  }

  if (!options?.force && cachedReadiness && now - cachedReadinessAt < DEFAULT_READINESS_CACHE_MS) {
    return cachedReadiness;
  }

  try {
    const bucket = getBucket();
    await bucket.getFiles({ maxResults: 1, autoPaginate: false });
    const result: StorageReadinessResult = {
      mode: 'gcs',
      provider: 'gcs',
      configured: true,
      ready: true,
      readinessState: 'ready',
      message: 'Google Cloud Storage is ready (authenticated via ADC).',
      checkedAt: new Date(now).toISOString(),
    };
    cachedReadiness = result;
    cachedReadinessAt = now;
    return result;
  } catch (err) {
    const { appError, readinessState } = mapGcsErrorToAppError(err, 'readiness check');
    const result: StorageReadinessResult = {
      mode: 'gcs',
      provider: 'gcs',
      configured: true,
      ready: false,
      readinessState,
      message: appError.message,
      checkedAt: new Date(now).toISOString(),
    };
    cachedReadiness = result;
    cachedReadinessAt = now;
    return result;
  }
}

export async function initializeStorageOnStartup(): Promise<StorageReadinessResult> {
  const readiness = await checkStorageReadiness({ force: true });
  if (readiness.ready) {
    logger.info('storage_initialized', {
      mode: readiness.mode,
      provider: readiness.provider,
      readinessState: readiness.readinessState,
    });
  } else {
    logger.error('storage_readiness_failed', {
      mode: readiness.mode,
      provider: readiness.provider,
      readinessState: readiness.readinessState,
      message: readiness.message,
    });
  }
  return readiness;
}

/**
 * Returns sanitized storage status for authenticated API clients.
 * Never exposes bucket name, project ID, credentials, key paths, or service account emails.
 */
export function getStorageConfigStatus(): {
  mode: StorageMode;
  configured: boolean;
  provider: StorageProviderKind;
  ready: boolean;
  readinessState: StorageReadinessState;
  message: string;
  maxFileSizeBytes: number;
  allowedMimeTypes: readonly string[];
} {
  const config = resolveStorageConfig();

  if (config.mode === 'local') {
    return {
      mode: 'local',
      configured: false,
      provider: 'local-storage',
      ready: true,
      readinessState: 'ready',
      message: 'Local development storage is active.',
      maxFileSizeBytes: MAX_FILE_SIZE_BYTES,
      allowedMimeTypes: ALLOWED_MIME_TYPES,
    };
  }

  if (!config.configured) {
    return {
      mode: 'gcs',
      configured: false,
      provider: 'gcs',
      ready: false,
      readinessState: 'unconfigured',
      message: config.configError ?? 'Google Cloud Storage is not configured.',
      maxFileSizeBytes: MAX_FILE_SIZE_BYTES,
      allowedMimeTypes: ALLOWED_MIME_TYPES,
    };
  }

  const ready = cachedReadiness?.mode === 'gcs' ? cachedReadiness.ready : false;
  const readinessState: StorageReadinessState =
    cachedReadiness?.mode === 'gcs' ? cachedReadiness.readinessState : 'unavailable';
  const message =
    cachedReadiness?.mode === 'gcs'
      ? cachedReadiness.message
      : 'Google Cloud Storage readiness has not been verified yet.';

  return {
    mode: 'gcs',
    configured: true,
    provider: 'gcs',
    ready,
    readinessState,
    message,
    maxFileSizeBytes: MAX_FILE_SIZE_BYTES,
    allowedMimeTypes: ALLOWED_MIME_TYPES,
  };
}

export function assertValidStorageKey(storageKey: string): string {
  const trimmed = storageKey.trim();
  if (
    !trimmed ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('\\') ||
    trimmed.includes('..') ||
    trimmed.includes('\\') ||
    trimmed.includes('\0') ||
    !/^users\/\d+\/[a-zA-Z0-9._-]+$/.test(trimmed)
  ) {
    throw badRequest('Invalid storage key.');
  }
  return trimmed;
}

/**
 * Defense-in-depth ownership check ensuring a storage key belongs strictly to `ownerId`.
 * Prevents cross-user object reads, deletes, or signed URL issuance even if metadata were tampered.
 */
export function assertOwnedStorageKey(storageKey: string, ownerId: number): string {
  const safeKey = assertValidStorageKey(storageKey);
  if (!Number.isInteger(ownerId) || ownerId <= 0 || !safeKey.startsWith(`users/${ownerId}/`)) {
    throw new AppError(403, 'FORBIDDEN', 'You do not have permission to access this file.');
  }
  return safeKey;
}

function resolveLocalPath(storageKey: string): string {
  const safeKey = assertValidStorageKey(storageKey);
  const fullPath = path.resolve(LOCAL_UPLOAD_ROOT, safeKey);
  const rootPrefix = LOCAL_UPLOAD_ROOT.endsWith(path.sep)
    ? LOCAL_UPLOAD_ROOT
    : `${LOCAL_UPLOAD_ROOT}${path.sep}`;
  if (!fullPath.startsWith(rootPrefix)) {
    throw badRequest('Invalid file storage path.');
  }
  return fullPath;
}

export function sanitizeHeaderFilename(rawName: string): string {
  const stripped = rawName
    .replace(/[\r\n\0"\\/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 180);
  return stripped || 'download';
}

export function buildContentDisposition(originalName: string): string {
  const clean = sanitizeHeaderFilename(originalName);
  const asciiFallback = clean.replace(/[^\x20-\x7e]/g, '_').replace(/"/g, '_') || 'download';
  const encoded = encodeURIComponent(clean).replace(/['()*]/g, (c) =>
    `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encoded}`;
}

export async function uploadStorageObject(params: {
  storageKey: string;
  buffer: Buffer;
  mimeType: string;
  originalName: string;
  providerOverride?: StorageProviderKind;
}): Promise<{ provider: StorageProviderKind }> {
  const safeKey = assertValidStorageKey(params.storageKey);
  const targetProvider = params.providerOverride ?? getActiveStorageProvider();

  if (targetProvider === 'gcs') {
    try {
      const bucket = getBucket();
      const file = bucket.file(safeKey);
      await file.save(params.buffer, {
        resumable: false,
        validation: 'crc32c',
        metadata: {
          contentType: params.mimeType,
          contentDisposition: buildContentDisposition(params.originalName),
          cacheControl: 'private, max-age=0, no-transform',
          metadata: {
            originalName: sanitizeHeaderFilename(params.originalName),
          },
        },
      });
      return { provider: 'gcs' };
    } catch (err) {
      const { appError } = mapGcsErrorToAppError(err, 'file upload');
      logger.error('gcs_upload_failed', {
        code: appError.code,
        provider: 'gcs',
      });
      // Fail closed: never silently fall back to local storage when GCS fails.
      throw appError;
    }
  }

  const diskPath = resolveLocalPath(safeKey);
  await fs.mkdir(path.dirname(diskPath), { recursive: true });
  await fs.writeFile(diskPath, params.buffer);
  return { provider: 'local-storage' };
}

export async function downloadStorageObject(params: {
  storageKey: string;
  provider: string;
}): Promise<Buffer | null> {
  const safeKey = assertValidStorageKey(params.storageKey);

  if (params.provider === 'gcs') {
    try {
      const bucket = getBucket();
      const [buffer] = await bucket.file(safeKey).download();
      return buffer;
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err ? Number(err.code) : undefined;
      const lowerMsg = err instanceof Error ? err.message.toLowerCase() : '';
      // Distinguish a missing object (404 object) from a missing bucket (404 bucket)
      if (code === 404 && !lowerMsg.includes('bucket')) {
        return null;
      }
      const { appError } = mapGcsErrorToAppError(err, 'file download');
      logger.error('gcs_download_failed', {
        code: appError.code,
        provider: 'gcs',
      });
      throw appError;
    }
  }

  if (params.provider === 'local-storage' || params.provider === 'gcs-staged') {
    const diskPath = resolveLocalPath(safeKey);
    try {
      return await fs.readFile(diskPath);
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err ? String(err.code) : '';
      if (code === 'ENOENT') return null;
      throw err;
    }
  }

  return null;
}

export async function deleteStorageObject(params: {
  storageKey: string;
  provider: string;
  ownerId?: number;
}): Promise<DeleteStorageObjectResult> {
  let safeKey: string;
  try {
    safeKey =
      params.ownerId !== undefined
        ? assertOwnedStorageKey(params.storageKey, params.ownerId)
        : assertValidStorageKey(params.storageKey);
  } catch (err) {
    return {
      deleted: false,
      notFound: false,
      error:
        err instanceof AppError
          ? err
          : new AppError(400, 'BAD_REQUEST', 'Invalid storage key.'),
    };
  }

  if (params.provider === 'gcs') {
    let bucket: GcsBucketLike;
    try {
      bucket = getBucket();
    } catch (err) {
      const { appError } = mapGcsErrorToAppError(err, 'file deletion');
      logger.error('gcs_delete_failed', { provider: 'gcs', code: appError.code });
      return { deleted: false, notFound: false, error: appError };
    }

    let lastErr: unknown = null;
    for (let attempt = 0; attempt <= DELETE_MAX_RETRIES; attempt += 1) {
      try {
        await bucket.file(safeKey).delete({ ignoreNotFound: true });
        return { deleted: true, notFound: false };
      } catch (err) {
        const code =
          typeof err === 'object' && err !== null && 'code' in err ? Number(err.code) : undefined;
        const lowerMsg = err instanceof Error ? err.message.toLowerCase() : '';
        // Missing object is safe and idempotent; missing bucket is a real error
        if (code === 404 && !lowerMsg.includes('bucket')) {
          return { deleted: true, notFound: true };
        }
        lastErr = err;
        if (attempt < DELETE_MAX_RETRIES && isRetryableGcsError(err)) {
          await sleep(DELETE_RETRY_BASE_MS * Math.pow(2, attempt));
          continue;
        }
        break;
      }
    }

    const { appError } = mapGcsErrorToAppError(lastErr, 'file deletion');
    logger.error('gcs_delete_failed', { provider: 'gcs', code: appError.code });
    return { deleted: false, notFound: false, error: appError };
  }

  if (params.provider === 'local-storage' || params.provider === 'gcs-staged') {
    const diskPath = resolveLocalPath(safeKey);
    try {
      await fs.unlink(diskPath);
      return { deleted: true, notFound: false };
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err ? String(err.code) : '';
      if (code === 'ENOENT') {
        return { deleted: true, notFound: true };
      }
      logger.error('local_delete_failed', { provider: params.provider, code });
      return {
        deleted: false,
        notFound: false,
        error: new AppError(500, 'STORAGE_DELETE_FAILED', 'Unable to remove stored file.'),
      };
    }
  }

  // Legacy metadata-only record (e.g., gcs-pending) has no backing object
  if (params.provider === 'gcs-pending') {
    return { deleted: true, notFound: true };
  }

  return { deleted: true, notFound: true };
}

export async function generateSignedDownloadUrlDetailed(params: {
  storageKey: string;
  originalName: string;
  ownerId?: number;
  expiresInSeconds?: number;
}): Promise<SignedUrlDetailedResult> {
  const mode = getActiveStorageMode();
  if (mode !== 'gcs') {
    return { url: null, expiresInSeconds: null, reason: 'LOCAL_MODE' };
  }

  let bucket: GcsBucketLike;
  try {
    bucket = getBucket();
  } catch {
    return { url: null, expiresInSeconds: null, reason: 'STORAGE_UNAVAILABLE' };
  }

  const safeKey =
    params.ownerId !== undefined
      ? assertOwnedStorageKey(params.storageKey, params.ownerId)
      : assertValidStorageKey(params.storageKey);

  const requested = params.expiresInSeconds ?? DEFAULT_SIGNED_URL_SECONDS;
  const expiresInSeconds = Math.max(
    MIN_SIGNED_URL_SECONDS,
    Math.min(MAX_SIGNED_URL_SECONDS, Math.floor(requested)),
  );
  const expires = Date.now() + expiresInSeconds * 1000;

  try {
    const [url] = await bucket.file(safeKey).getSignedUrl({
      version: 'v4',
      action: 'read',
      expires,
      responseDisposition: buildContentDisposition(params.originalName),
    });
    return { url, expiresInSeconds, reason: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    const isSigningMissing =
      msg.includes('signblob') ||
      msg.includes('client_email') ||
      msg.includes('private key') ||
      msg.includes('credentials') ||
      msg.includes('signing');
    const reason: SignedUrlFailureReason = isSigningMissing
      ? 'SIGNING_CREDENTIALS_UNAVAILABLE'
      : 'STORAGE_UNAVAILABLE';
    logger.debug('gcs_signed_url_unavailable', { reason });
    return { url: null, expiresInSeconds: null, reason };
  }
}

export async function generateSignedDownloadUrl(params: {
  storageKey: string;
  originalName: string;
  ownerId?: number;
  expiresInSeconds?: number;
}): Promise<{ url: string; expiresInSeconds: number } | null> {
  const detailed = await generateSignedDownloadUrlDetailed(params);
  if (detailed.url && detailed.expiresInSeconds !== null) {
    return { url: detailed.url, expiresInSeconds: detailed.expiresInSeconds };
  }
  return null;
}
