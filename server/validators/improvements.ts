import { z } from 'zod';
import { longTextSchema, shortTextSchema } from './common.ts';

export const entryTypeSchema = z.enum(['feedback', 'improvement']);
export const prioritySchema = z.enum(['low', 'medium', 'high']);
export const improvementStatusSchema = z.enum(['planned', 'in-progress', 'completed', 'deferred']);

export const createImprovementSchema = z
  .object({
    entryType: entryTypeSchema.optional(),
    source: shortTextSchema.optional(),
    title: z.string().trim().min(1, 'Title is required.').max(240),
    targetArea: shortTextSchema.optional(),
    priority: prioritySchema.optional(),
    status: improvementStatusSchema.optional(),
    observation: longTextSchema.optional(),
    reflection: longTextSchema.optional(),
    decision: longTextSchema.optional(),
  })
  .strict();

export const updateImprovementSchema = createImprovementSchema.partial().strict();
