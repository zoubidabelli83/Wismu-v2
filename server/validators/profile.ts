import { z } from 'zod';
import { languageCodeSchema } from './common.ts';

export const experienceLevelSchema = z.enum(['beginner', 'intermediate', 'advanced']);

export const updateProfileSchema = z
  .object({
    fullName: z.string().trim().min(1).max(160).optional(),
    country: z.string().trim().max(100).optional(),
    preferredLanguage: languageCodeSchema.optional(),
    professionalRole: z.string().trim().max(120).optional(),
    experienceLevel: experienceLevelSchema.optional(),
  })
  .strict();

export const upsertPreferencesSchema = z
  .object({
    language: languageCodeSchema.optional(),
    theme: z.enum(['light', 'dark', 'system']).optional(),
    guidanceMode: z.enum(['guided', 'standard', 'expert']).optional(),
    notificationPreferences: z.record(z.string().max(64), z.boolean()).optional(),
  })
  .strict();
