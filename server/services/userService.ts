import { eq } from 'drizzle-orm';
import { db, handleDbError, schema } from '../database/client.ts';
import type { AppUserRecord, AuthIdentity } from '../types/express.d.ts';
import { notFound } from '../utils/errors.ts';

export type UserPreferencesRecord = typeof schema.userPreferences.$inferSelect;

export interface UpdateProfileInput {
  fullName?: string;
  country?: string;
  preferredLanguage?: string;
  professionalRole?: string;
  experienceLevel?: string;
}

export interface UpsertPreferencesInput {
  language?: string;
  theme?: string;
  guidanceMode?: string;
  notificationPreferences?: Record<string, boolean>;
}

export async function getOrCreateUser(identity: AuthIdentity): Promise<AppUserRecord> {
  try {
    const [row] = await db
      .insert(schema.users)
      .values({
        uid: identity.uid,
        email: identity.email,
        fullName: identity.fullName,
      })
      .onConflictDoUpdate({
        target: schema.users.uid,
        set: {
          email: identity.email,
          updatedAt: new Date(),
        },
      })
      .returning();

    if (!row) {
      throw new Error('User upsert returned no record.');
    }

    return row;
  } catch (err) {
    handleDbError('userService.getOrCreateUser', err);
  }
}

export async function getUserProfile(userId: number): Promise<AppUserRecord> {
  try {
    const [row] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, userId))
      .limit(1);

    if (!row) {
      throw notFound('User profile not found.');
    }
    return row;
  } catch (err) {
    handleDbError('userService.getUserProfile', err);
  }
}

export async function updateUserProfile(
  userId: number,
  input: UpdateProfileInput,
): Promise<AppUserRecord> {
  try {
    const updates: Partial<typeof schema.users.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (input.fullName !== undefined) updates.fullName = input.fullName;
    if (input.country !== undefined) updates.country = input.country;
    if (input.preferredLanguage !== undefined) updates.preferredLanguage = input.preferredLanguage;
    if (input.professionalRole !== undefined) updates.professionalRole = input.professionalRole;
    if (input.experienceLevel !== undefined) updates.experienceLevel = input.experienceLevel;

    const [updated] = await db
      .update(schema.users)
      .set(updates)
      .where(eq(schema.users.id, userId))
      .returning();

    if (!updated) {
      throw notFound('User profile not found.');
    }
    return updated;
  } catch (err) {
    handleDbError('userService.updateUserProfile', err);
  }
}

export async function getUserPreferences(userId: number): Promise<UserPreferencesRecord | null> {
  try {
    const [row] = await db
      .select()
      .from(schema.userPreferences)
      .where(eq(schema.userPreferences.userId, userId))
      .limit(1);

    return row ?? null;
  } catch (err) {
    handleDbError('userService.getUserPreferences', err);
  }
}

export async function upsertUserPreferences(
  userId: number,
  input: UpsertPreferencesInput,
): Promise<UserPreferencesRecord> {
  try {
    const [row] = await db
      .insert(schema.userPreferences)
      .values({
        userId,
        language: input.language ?? 'en',
        theme: input.theme ?? 'light',
        guidanceMode: input.guidanceMode ?? 'guided',
        notificationPreferences: input.notificationPreferences ?? {},
      })
      .onConflictDoUpdate({
        target: schema.userPreferences.userId,
        set: {
          ...(input.language !== undefined ? { language: input.language } : {}),
          ...(input.theme !== undefined ? { theme: input.theme } : {}),
          ...(input.guidanceMode !== undefined ? { guidanceMode: input.guidanceMode } : {}),
          ...(input.notificationPreferences !== undefined
            ? { notificationPreferences: input.notificationPreferences }
            : {}),
          updatedAt: new Date(),
        },
      })
      .returning();

    if (!row) {
      throw new Error('Preferences upsert returned no record.');
    }
    return row;
  } catch (err) {
    handleDbError('userService.upsertUserPreferences', err);
  }
}
