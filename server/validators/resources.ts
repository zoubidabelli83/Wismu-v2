import { z } from 'zod';
import { languageCodeSchema, longTextSchema, shortTextSchema } from './common.ts';

export const resourceStatusSchema = z.enum(['draft', 'in-review', 'approved', 'archived']);

export const createResourceSchema = z
  .object({
    resourceType: z.string().trim().min(1, 'Resource type is required.').max(120),
    title: z.string().trim().min(1, 'Title is required.').max(240),
    targetAudience: shortTextSchema.optional(),
    language: languageCodeSchema.optional(),
    instructions: longTextSchema.optional(),
    status: resourceStatusSchema.optional(),
    filePath: z.string().trim().max(500).optional(),
    content: z.string().max(100000).optional(),
    version: z.number().int().min(1).max(10000).optional(),
    fileId: z.number().int().positive().nullable().optional(),
  })
  .strict();

export const updateResourceSchema = createResourceSchema.partial().strict();
