/**
 * WISMU Authorization Role Model (Phase 29A)
 *
 * Authorization roles are STRICTLY SEPARATE from `ProfessionalRole` in
 * `src/types/auth.ts` (which is a user-editable profile descriptor).
 *
 * Security rules:
 * - Authorization roles MUST be assigned and verified by the trusted backend
 *   (e.g., server-managed database column or Firebase Custom Claims verified
 *   inside Express middleware).
 * - NEVER grant administrative privileges based on an email address, display
 *   name, client-supplied payload, or `ProfessionalRole` profile field.
 * - Frontend checks exist solely for UI navigation/visibility; the backend
 *   remains the authoritative enforcement boundary on every protected route.
 */

export type WismuRole =
  | 'platform_admin'
  | 'institution_admin'
  | 'teacher_trainer'
  | 'instructional_designer'
  | 'learner_student';

export const WISMU_ROLES: readonly WismuRole[] = [
  'platform_admin',
  'institution_admin',
  'teacher_trainer',
  'instructional_designer',
  'learner_student',
] as const;

export const ADMIN_ROLES: readonly WismuRole[] = [
  'platform_admin',
  'institution_admin',
] as const;

export const DEFAULT_ASSIGNED_ROLE: WismuRole = 'learner_student';

export interface RoleMetadata {
  readonly id: WismuRole;
  readonly label: string;
  readonly scope: 'platform' | 'institution' | 'workspace';
  readonly backendAssignedOnly: true;
  readonly description: string;
}

export const WISMU_ROLE_METADATA: Readonly<Record<WismuRole, RoleMetadata>> = {
  platform_admin: {
    id: 'platform_admin',
    label: 'Platform Administrator',
    scope: 'platform',
    backendAssignedOnly: true,
    description:
      'Manages global platform settings, institutions, and system governance. Assigned strictly by the trusted backend.',
  },
  institution_admin: {
    id: 'institution_admin',
    label: 'Institution Administrator',
    scope: 'institution',
    backendAssignedOnly: true,
    description:
      'Manages users, cohorts, and governance within a single institution. Assigned strictly by the trusted backend.',
  },
  teacher_trainer: {
    id: 'teacher_trainer',
    label: 'Teacher / Trainer',
    scope: 'workspace',
    backendAssignedOnly: true,
    description:
      'Creates and delivers courses, activities, assessments, and learner guidance within authorized workspaces.',
  },
  instructional_designer: {
    id: 'instructional_designer',
    label: 'Instructional Designer',
    scope: 'workspace',
    backendAssignedOnly: true,
    description:
      'Architects learning projects, objectives, methodologies, content structures, and quality reviews.',
  },
  learner_student: {
    id: 'learner_student',
    label: 'Learner / Student',
    scope: 'workspace',
    backendAssignedOnly: true,
    description:
      'Default least-privilege role for accessing enrolled learning experiences and personal progress.',
  },
};

export function isWismuRole(value: unknown): value is WismuRole {
  return typeof value === 'string' && (WISMU_ROLES as readonly string[]).includes(value);
}

/**
 * Pure type-safe predicate against a backend-verified role claim/value.
 * Never accepts email addresses or user-editable profile fields.
 */
export function hasAdminRole(verifiedRole: unknown): boolean {
  return (
    typeof verifiedRole === 'string' &&
    (ADMIN_ROLES as readonly string[]).includes(verifiedRole)
  );
}
