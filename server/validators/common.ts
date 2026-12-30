import { z } from 'zod';

export const positiveIntSchema = z.coerce
  .number()
  .int('ID must be an integer.')
  .positive('ID must be a positive integer.');

export const idParamSchema = z.object({
  id: positiveIntSchema,
});

export const projectIdParamSchema = z.object({
  projectId: positiveIntSchema,
});

export const projectChildIdParamSchema = z.object({
  projectId: positiveIntSchema,
  id: positiveIntSchema,
});

export const paginationQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export const languageCodeSchema = z.enum(['en', 'fr', 'ar']);

export const shortTextSchema = z.string().trim().max(300);
export const longTextSchema = z.string().trim().max(10000);
export const jsonObjectSchema = z.record(z.string(), z.unknown());
