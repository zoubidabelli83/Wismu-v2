import { z } from 'zod';
import { longTextSchema } from './common.ts';

export const qualityStatusSchema = z.enum(['not-reviewed', 'needs-revision', 'meets-standard']);

export const qualityReviewItemSchema = z
  .object({
    categoryKey: z.string().trim().min(1).max(120),
    status: qualityStatusSchema,
    evidenceNotes: longTextSchema.optional(),
  })
  .strict();

export const upsertQualityReviewsSchema = z
  .object({
    items: z.array(qualityReviewItemSchema).min(1).max(50),
  })
  .strict();
