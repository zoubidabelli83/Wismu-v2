import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { logger } from '../utils/logger.ts';

function getAllowedOrigins(): Set<string> {
  const origins = new Set<string>();
  const appUrl = process.env['APP_URL'];
  const extraOrigins = process.env['CORS_ALLOWED_ORIGINS'];

  if (appUrl) {
    try {
      origins.add(new URL(appUrl).origin);
    } catch {
      logger.warn('invalid_app_url_env', { message: 'APP_URL could not be parsed as a URL.' });
    }
  }

  if (extraOrigins) {
    for (const raw of extraOrigins.split(',')) {
      const trimmed = raw.trim();
      if (!trimmed) continue;
      try {
        origins.add(new URL(trimmed).origin);
      } catch {
        logger.warn('invalid_cors_origin_env', { message: 'Ignored malformed CORS origin entry.' });
      }
    }
  }

  return origins;
}

export function securityMiddleware(req: Request, res: Response, next: NextFunction): void {
  const incomingId = req.header('x-request-id');
  const requestId =
    incomingId && /^[a-zA-Z0-9._-]{1,64}$/.test(incomingId) ? incomingId : crypto.randomUUID();
  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  // Baseline security headers compatible with iframe embedding (do NOT set X-Frame-Options)
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');

  if (req.path.startsWith('/api')) {
    res.setHeader('Cache-Control', 'no-store');
  }

  // Strict CORS: allow only same-origin or explicitly configured origins (never wildcard *)
  const origin = req.header('origin');
  if (origin && req.path.startsWith('/api')) {
    const allowed = getAllowedOrigins();
    const requestHost = req.header('x-forwarded-host') ?? req.header('host');
    const requestProto = req.header('x-forwarded-proto') ?? req.protocol;
    const sameOrigin = requestHost ? `${requestProto}://${requestHost}` : null;

    if (origin === sameOrigin || allowed.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Authorization,Content-Type,X-Request-Id');
      res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition, X-Request-Id');
    }

    if (req.method === 'OPTIONS') {
      res.status(origin === sameOrigin || allowed.has(origin) ? 204 : 403).end();
      return;
    }
  }

  next();
}

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  if (!req.path.startsWith('/api')) {
    next();
    return;
  }

  const startedAt = Date.now();
  res.on('finish', () => {
    logger.info('http_request', {
      requestId: req.requestId,
      method: req.method,
      path: req.originalUrl.split('?')[0],
      statusCode: res.statusCode,
      durationMs: Date.now() - startedAt,
      userId: req.appUser?.id,
    });
  });

  next();
}
