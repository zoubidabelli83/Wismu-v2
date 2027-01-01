import type { NextFunction, Request, Response } from 'express';
import {
  ADMIN_ROLES,
  DEFAULT_ASSIGNED_ROLE,
  isWismuRole,
  type WismuRole,
} from '../../src/types/roles.ts';
import { forbidden, unauthorized } from '../utils/errors.ts';

/**
 * Resolves the caller's verified authorization role.
 *
 * Security guarantees:
 * - Reads ONLY from the cryptographically verified Firebase ID token custom
 *   claim attached by `requireAuth` (`req.user.role`).
 * - NEVER inspects email addresses, `users.professionalRole`, request headers,
 *   query parameters, or request bodies.
 * - Defaults to `learner_student` (least privilege) when no valid role claim exists.
 */
export function resolveVerifiedRole(req: Request): WismuRole {
  const claimRole = req.user?.role;
  return isWismuRole(claimRole) ? claimRole : DEFAULT_ASSIGNED_ROLE;
}

/**
 * Express middleware enforcing that the authenticated caller holds one of the
 * specified backend-assigned authorization roles. Fails closed with 403.
 */
export function requireRole(...allowedRoles: readonly WismuRole[]) {
  const allowedSet = new Set<WismuRole>(allowedRoles);
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(unauthorized('Authentication is required.'));
      return;
    }
    const role = resolveVerifiedRole(req);
    if (!allowedSet.has(role)) {
      next(forbidden('You do not have permission to perform this action.'));
      return;
    }
    next();
  };
}

/** Convenience middleware restricting routes to platform_admin or institution_admin. */
export const requireAdmin = requireRole(...ADMIN_ROLES);
