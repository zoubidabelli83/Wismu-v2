import { z } from 'zod';
import { longTextSchema, shortTextSchema } from './common.ts';

export const assessmentTypeSchema = z.enum(['diagnostic', 'formative', 'summative']);

export const createAssessmentSchema = z
  .object({
    type: assessmentTypeSchema.optional(),
    title: z.string().trim().min(1, 'Title is required.').max(240),
    linkedOutcome: shortTextSchema.optional(),
    timing: shortTextSchema.optional(),
    weightPercent: z.number().int().min(0).max(100).optional(),
    criteria: longTextSchema.optional(),
    sortOrder: z.number().int().min(0).max(100000).optional(),
  })
  .strict();

export const updateAssessmentSchema = createAssessmentSchema.partial().strict();
