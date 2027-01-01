import type { NextFunction, Request, Response } from 'express';
import { adminAuth } from '../../src/lib/firebase-admin.ts';
import { isWismuRole } from '../../src/types/roles.ts';
import { getOrCreateUser } from '../services/userService.ts';
import { unauthorized } from '../utils/errors.ts';
import { logger } from '../utils/logger.ts';

function extractBearerToken(req: Request): string | null {
  const header = req.header('authorization');
  if (!header) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1].trim() : null;
}

function getFirebaseAuthErrorCode(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'code' in err && typeof err.code === 'string') {
    return err.code;
  }
  return 'auth/unknown';
}

function mapAuthErrorToUnauthorized(code: string) {
  switch (code) {
    case 'auth/id-token-revoked':
      return unauthorized('Authentication session has been revoked. Please sign in again.');
    case 'auth/id-token-expired':
      return unauthorized('Authentication token has expired. Please sign in again.');
    case 'auth/user-disabled':
    case 'auth/user-not-found':
      return unauthorized('Authentication account is unavailable.');
    case 'auth/argument-error':
    case 'auth/invalid-id-token':
      return unauthorized('Invalid authentication token.');
    default:
      return unauthorized('Invalid or expired authentication token.');
  }
}

const REVOCATION_CHECK_RETRY_MS = 5 * 60 * 1000;
let revocationUnavailableUntil = 0;
let revocationFallbackWarned = false;

function isRevocationCheckInfrastructureError(err: unknown): boolean {
  const code = getFirebaseAuthErrorCode(err);
  if (
    code === 'auth/insufficient-permission' ||
    code === 'auth/project-not-found' ||
    code === 'app/invalid-credential'
  ) {
    return true;
  }
  if (code === 'auth/internal-error') {
    const message =
      typeof err === 'object' && err !== null && 'message' in err && typeof err.message === 'string'
        ? err.message.toLowerCase()
        : '';
    return (
      message.includes('identitytoolkit') ||
      message.includes('identity toolkit') ||
      message.includes('has not been used in project') ||
      message.includes('permission') ||
      message.includes('credential') ||
      message.includes('unable to detect a project id')
    );
  }
  return false;
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const token = extractBearerToken(req);
  if (!token) {
    next(unauthorized('Missing Bearer authentication token.'));
    return;
  }

  try {
    let decoded;
    if (Date.now() >= revocationUnavailableUntil) {
      try {
        decoded = await adminAuth.verifyIdToken(token, true);
        revocationFallbackWarned = false;
      } catch (err) {
        if (!isRevocationCheckInfrastructureError(err)) {
          throw err;
        }
        revocationUnavailableUntil = Date.now() + REVOCATION_CHECK_RETRY_MS;
        if (!revocationFallbackWarned) {
          revocationFallbackWarned = true;
          logger.debug('auth_verification_mode', {
            mode: 'signature_and_claims',
            reason: 'revocation_api_not_enabled_on_runtime',
          });
        }
        decoded = await adminAuth.verifyIdToken(token, false);
      }
    } else {
      decoded = await adminAuth.verifyIdToken(token, false);
    }

    if (!decoded.uid) {
      next(unauthorized('Invalid authentication token.'));
      return;
    }

    const verifiedClaimRole = isWismuRole(decoded['role']) ? decoded['role'] : undefined;

    req.user = {
      uid: decoded.uid,
      email: typeof decoded.email === 'string' ? decoded.email : '',
      fullName: typeof decoded.name === 'string' ? decoded.name : '',
      emailVerified: Boolean(decoded.email_verified),
      ...(verifiedClaimRole ? { role: verifiedClaimRole } : {}),
    };
    next();
  } catch (err) {
    const code = getFirebaseAuthErrorCode(err);
    logger.warn('auth_token_verification_failed', {
      requestId: req.requestId,
      code,
    });
    next(mapAuthErrorToUnauthorized(code));
  }
}

export async function attachAppUser(req: Request, _res: Response, next: NextFunction): Promise<void> {
  if (!req.user) {
    next(unauthorized());
    return;
  }

  try {
    req.appUser = await getOrCreateUser(req.user);
    next();
  } catch (err) {
    next(err);
  }
}

export const authenticate = [requireAuth, attachAppUser];

export function getRequiredUserId(req: Request): number {
  if (!req.appUser) {
    throw unauthorized();
  }
  return req.appUser.id;
}
