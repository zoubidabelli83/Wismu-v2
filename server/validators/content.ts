import { z } from 'zod';
import { longTextSchema } from './common.ts';

export const createContentSectionSchema = z
  .object({
    heading: z.string().trim().min(1, 'Heading is required.').max(240),
    explanation: longTextSchema.optional(),
    example: longTextSchema.optional(),
    keyTakeaway: longTextSchema.optional(),
    sortOrder: z.number().int().min(0).max(100000).optional(),
  })
  .strict();

export const updateContentSectionSchema = createContentSectionSchema.partial().strict();
