import type { AuthErrorCode, PasswordStrengthResult } from '../types/auth.ts';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };

  if (!password) {
    return { score: 0, level: 'empty', checks };
  }

  let raw = 0;
  if (checks.minLength) raw += 1;
  if (checks.hasUpper && checks.hasLower) raw += 1;
  if (checks.hasNumber) raw += 1;
  if (checks.hasSymbol) raw += 1;
  if (password.length >= 12 && raw >= 3) raw = 4;

  const score = Math.min(4, raw);
  const level =
    score <= 1 ? 'weak' : score === 2 ? 'fair' : score === 3 ? 'good' : 'strong';

  return { score, level, checks };
}

const SAFE_FIREBASE_CODE_PATTERN = /^[a-z0-9-]+\/[a-z0-9-]+$/i;

export function extractFirebaseAuthCode(error: unknown): string | null {
  if (error && typeof error === 'object' && 'code' in error && typeof error.code === 'string') {
    const trimmed = error.code.trim();
    if (trimmed.length > 0 && trimmed.length <= 64 && SAFE_FIREBASE_CODE_PATTERN.test(trimmed)) {
      return trimmed;
    }
  }
  return null;
}

export function isAuthErrorCode(value: string | null): value is AuthErrorCode {
  return (
    value === 'auth/not-configured' ||
    value === 'auth/invalid-credentials' ||
    value === 'auth/email-already-in-use' ||
    value === 'auth/account-exists-with-different-credential' ||
    value === 'auth/credential-already-in-use' ||
    value === 'auth/popup-blocked' ||
    value === 'auth/popup-closed' ||
    value === 'auth/invalid-action-code' ||
    value === 'auth/operation-not-allowed' ||
    value === 'auth/unauthorized-domain' ||
    value === 'auth/too-many-requests' ||
    value === 'auth/network-request-failed' ||
    value === 'auth/web-storage-unsupported' ||
    value === 'auth/internal-error' ||
    value === 'auth/invalid-api-key' ||
    value === 'auth/app-not-authorized' ||
    value === 'auth/missing-initial-state' ||
    value === 'auth/unknown'
  );
}

export function mapFirebaseAuthError(error: unknown): AuthErrorCode {
  const rawCode = extractFirebaseAuthCode(error) ?? '';

  switch (rawCode) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
    case 'auth/user-disabled':
      return 'auth/invalid-credentials';
    case 'auth/email-already-in-use':
      return 'auth/email-already-in-use';
    case 'auth/account-exists-with-different-credential':
      return 'auth/account-exists-with-different-credential';
    case 'auth/credential-already-in-use':
      return 'auth/credential-already-in-use';
    case 'auth/popup-blocked':
      return 'auth/popup-blocked';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'auth/popup-closed';
    case 'auth/expired-action-code':
    case 'auth/invalid-action-code':
      return 'auth/invalid-action-code';
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return 'auth/operation-not-allowed';
    case 'auth/unauthorized-domain':
      return 'auth/unauthorized-domain';
    case 'auth/too-many-requests':
      return 'auth/too-many-requests';
    case 'auth/network-request-failed':
      return 'auth/network-request-failed';
    case 'auth/web-storage-unsupported':
      return 'auth/web-storage-unsupported';
    case 'auth/internal-error':
      return 'auth/internal-error';
    case 'auth/invalid-api-key':
      return 'auth/invalid-api-key';
    case 'auth/app-not-authorized':
      return 'auth/app-not-authorized';
    case 'auth/missing-initial-state':
      return 'auth/missing-initial-state';
    default:
      return 'auth/unknown';
  }
}
