import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { AppError } from '../utils/errors.ts';

export type RateLimitKeyStrategy = 'ip' | 'user';

export interface RateLimitOptions {
  /** Unique limiter namespace so separate route limits do not share buckets. */
  name: string;
  windowMs: number;
  max: number;
  keyBy: RateLimitKeyStrategy;
  code?: string;
  message?: string;
  maxEntries?: number;
}

export interface RateLimitPolicySummary {
  name: string;
  windowMs: number;
  max: number;
  keyBy: RateLimitKeyStrategy;
}

const DEFAULT_MAX_ENTRIES = 5_000;

function pruneWindow(timestamps: number[], cutoff: number): number[] {
  let firstValid = 0;
  while (firstValid < timestamps.length && timestamps[firstValid] <= cutoff) {
    firstValid += 1;
  }
  return firstValid === 0 ? timestamps : timestamps.slice(firstValid);
}

function getSafeClientIp(req: Request): string {
  // Rely exclusively on Express req.ip (governed by app.set('trust proxy', 1))
  // and socket remoteAddress; never trust arbitrary client-supplied headers.
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function resolveRateLimitKey(req: Request, strategy: RateLimitKeyStrategy): string {
  if (strategy === 'user' && req.appUser?.id !== undefined) {
    return `user:${req.appUser.id}`;
  }
  return `ip:${getSafeClientIp(req)}`;
}

/**
 * Creates an in-memory sliding-window Express rate limiter.
 *
 * Single-instance note: buckets live in process memory. When running multiple
 * horizontal server instances behind a load balancer, replace the backing Map
 * with a shared store (e.g. Redis) for cluster-wide enforcement.
 */
export function createRateLimiter(options: RateLimitOptions): RequestHandler {
  const {
    name,
    windowMs,
    max,
    keyBy,
    code = 'RATE_LIMIT_EXCEEDED',
    message = 'Too many requests. Please wait a moment and try again.',
    maxEntries = DEFAULT_MAX_ENTRIES,
  } = options;

  const buckets = new Map<string, number[]>();
  let lastSweepAt = Date.now();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    const cutoff = now - windowMs;

    if (buckets.size > maxEntries || now - lastSweepAt >= windowMs) {
      for (const [bucketKey, timestamps] of buckets.entries()) {
        const active = pruneWindow(timestamps, cutoff);
        if (active.length === 0) {
          buckets.delete(bucketKey);
        } else {
          buckets.set(bucketKey, active);
        }
      }
      lastSweepAt = now;
    }

    const key = `${name}:${resolveRateLimitKey(req, keyBy)}`;
    const active = pruneWindow(buckets.get(key) ?? [], cutoff);

    res.setHeader('X-RateLimit-Limit', String(max));

    if (active.length >= max) {
      const oldestTs = active[0] ?? now;
      const resetAtMs = oldestTs + windowMs;
      const retryAfterSec = Math.max(1, Math.ceil((resetAtMs - now) / 1000));
      res.setHeader('X-RateLimit-Remaining', '0');
      res.setHeader('X-RateLimit-Reset', String(Math.ceil(resetAtMs / 1000)));
      res.setHeader('Retry-After', String(retryAfterSec));
      next(new AppError(429, code, message));
      return;
    }

    active.push(now);
    buckets.set(key, active);

    const oldestTs = active[0] ?? now;
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, max - active.length)));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil((oldestTs + windowMs) / 1000)));
    next();
  };
}

/** Pre-auth global REST API ceiling per IP (protects auth/DB before verification). */
export const globalApiRateLimit = createRateLimiter({
  name: 'api-global-ip',
  windowMs: 60_000,
  max: 180,
  keyBy: 'ip',
  code: 'RATE_LIMIT_EXCEEDED',
  message: 'Too many API requests. Please wait a moment and try again.',
});

/** Stricter pre-auth ceiling on authentication endpoints per IP. */
export const authIpRateLimit = createRateLimiter({
  name: 'auth-ip',
  windowMs: 60_000,
  max: 60,
  keyBy: 'ip',
  code: 'AUTH_RATE_LIMIT_EXCEEDED',
  message: 'Too many authentication requests. Please wait a moment and try again.',
});

/** Stricter per-user ceiling on authenticated auth/profile endpoints. */
export const authUserRateLimit = createRateLimiter({
  name: 'auth-user',
  windowMs: 60_000,
  max: 30,
  keyBy: 'user',
  code: 'AUTH_RATE_LIMIT_EXCEEDED',
  message: 'Too many profile or account requests. Please wait a moment and try again.',
});

/** General per-user ceiling for authenticated project workspace endpoints. */
export const generalUserRateLimit = createRateLimiter({
  name: 'projects-user',
  windowMs: 60_000,
  max: 120,
  keyBy: 'user',
  code: 'RATE_LIMIT_EXCEEDED',
  message: 'Too many requests. Please slow down and try again shortly.',
});

/** Stricter per-user limit for heavy copy/restore operations. */
export const heavyOpRateLimit = createRateLimiter({
  name: 'heavy-op-user',
  windowMs: 60_000,
  max: 10,
  keyBy: 'user',
  code: 'RATE_LIMIT_EXCEEDED',
  message: 'Too many resource-intensive operations. Please wait before retrying.',
});

/** General per-user limit for file metadata routes. */
export const fileGeneralRateLimit = createRateLimiter({
  name: 'files-general-user',
  windowMs: 60_000,
  max: 60,
  keyBy: 'user',
  code: 'FILE_RATE_LIMIT_EXCEEDED',
  message: 'Too many file requests. Please wait a moment and try again.',
});

/** Stricter per-user limit for file creation/upload metadata requests. */
export const fileUploadRateLimit = createRateLimiter({
  name: 'files-upload-user',
  windowMs: 60_000,
  max: 20,
  keyBy: 'user',
  code: 'FILE_RATE_LIMIT_EXCEEDED',
  message: 'Too many file upload requests. Please wait a moment and try again.',
});

/** Stricter per-user limit for export downloads. */
export const exportRateLimit = createRateLimiter({
  name: 'exports-user',
  windowMs: 60_000,
  max: 15,
  keyBy: 'user',
  code: 'EXPORT_RATE_LIMIT_EXCEEDED',
  message: 'Too many export requests. Please wait a moment before downloading again.',
});

/** Stricter per-user limit for QA full analysis and report generation. */
export const qaAnalysisRateLimit = createRateLimiter({
  name: 'qa-analysis-user',
  windowMs: 60_000,
  max: 20,
  keyBy: 'user',
  code: 'RATE_LIMIT_EXCEEDED',
  message: 'Too many quality analysis requests. Please wait a moment and try again.',
});

export const RATE_LIMIT_POLICIES: readonly RateLimitPolicySummary[] = [
  { name: 'api-global-ip', windowMs: 60_000, max: 180, keyBy: 'ip' },
  { name: 'auth-ip', windowMs: 60_000, max: 60, keyBy: 'ip' },
  { name: 'auth-user', windowMs: 60_000, max: 30, keyBy: 'user' },
  { name: 'projects-user', windowMs: 60_000, max: 120, keyBy: 'user' },
  { name: 'heavy-op-user', windowMs: 60_000, max: 10, keyBy: 'user' },
  { name: 'files-general-user', windowMs: 60_000, max: 60, keyBy: 'user' },
  { name: 'files-upload-user', windowMs: 60_000, max: 20, keyBy: 'user' },
  { name: 'exports-user', windowMs: 60_000, max: 15, keyBy: 'user' },
  { name: 'qa-analysis-user', windowMs: 60_000, max: 20, keyBy: 'user' },
];
