import type { Language } from './navigation.ts';

export type ProfessionalRole =
  | 'university_lecturer'
  | 'school_teacher'
  | 'corporate_trainer'
  | 'instructional_designer'
  | 'elearning_developer'
  | 'consultant'
  | 'entrepreneur'
  | 'student'
  | 'other';

export const PROFESSIONAL_ROLES: readonly ProfessionalRole[] = [
  'university_lecturer',
  'school_teacher',
  'corporate_trainer',
  'instructional_designer',
  'elearning_developer',
  'consultant',
  'entrepreneur',
  'student',
  'other',
] as const;

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type PasswordStrengthLevel = 'empty' | 'weak' | 'fair' | 'good' | 'strong';

export interface PasswordStrengthResult {
  score: number; // 0 - 4
  level: PasswordStrengthLevel;
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
  };
}

export interface SignInPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  country: string;
  preferredLanguage: Language;
  professionalRole: ProfessionalRole;
  acceptedTerms: boolean;
}

export interface AppUserProfile {
  id: number;
  publicId: string;
  uid: string;
  email: string;
  fullName: string;
  country: string;
  preferredLanguage: Language;
  professionalRole: string;
  experienceLevel: ExperienceLevel;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfilePayload {
  fullName?: string;
  country?: string;
  preferredLanguage?: Language;
  professionalRole?: string;
  experienceLevel?: ExperienceLevel;
}

export type AuthErrorCode =
  | 'auth/not-configured'
  | 'auth/invalid-credentials'
  | 'auth/email-already-in-use'
  | 'auth/account-exists-with-different-credential'
  | 'auth/credential-already-in-use'
  | 'auth/popup-blocked'
  | 'auth/popup-closed'
  | 'auth/invalid-action-code'
  | 'auth/operation-not-allowed'
  | 'auth/unauthorized-domain'
  | 'auth/too-many-requests'
  | 'auth/network-request-failed'
  | 'auth/web-storage-unsupported'
  | 'auth/internal-error'
  | 'auth/invalid-api-key'
  | 'auth/app-not-authorized'
  | 'auth/missing-initial-state'
  | 'auth/unknown';
