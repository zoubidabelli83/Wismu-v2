import type { WismuRole } from '../../src/types/roles.ts';

export interface AuthIdentity {
  uid: string;
  email: string;
  fullName: string;
  emailVerified: boolean;
  /** Verified exclusively from Firebase Auth custom claims (never email or client input). */
  role?: WismuRole;
}

export interface AppUserRecord {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  country: string;
  preferredLanguage: string;
  professionalRole: string;
  experienceLevel: string;
  createdAt: Date;
  updatedAt: Date;
}

declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      user?: AuthIdentity;
      appUser?: AppUserRecord;
    }
  }
}

export {};
