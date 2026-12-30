export interface AuthIdentity {
  uid: string;
  email: string;
  fullName: string;
  emailVerified: boolean;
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
