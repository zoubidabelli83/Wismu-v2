import { z } from 'zod';
import { longTextSchema, shortTextSchema } from './common.ts';

export const createActivitySchema = z
  .object({
    category: shortTextSchema.optional(),
    title: z.string().trim().min(1, 'Title is required.').max(240),
    durationMinutes: z.number().int().min(0).max(10000).optional(),
    instructions: longTextSchema.optional(),
    facilitationNotes: longTextSchema.optional(),
    expectedOutput: longTextSchema.optional(),
    sortOrder: z.number().int().min(0).max(100000).optional(),
  })
  .strict();

export const updateActivitySchema = createActivitySchema.partial().strict();
