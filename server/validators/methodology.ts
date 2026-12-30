import { z } from 'zod';
import { longTextSchema, shortTextSchema } from './common.ts';

export const upsertMethodologySchema = z
  .object({
    selectedMethods: z.array(z.string().trim().min(1).max(120)).max(50).optional(),
    objectiveFocus: shortTextSchema.optional(),
    learnerLevel: shortTextSchema.optional(),
    contentNature: shortTextSchema.optional(),
    contextConstraints: longTextSchema.optional(),
    rationale: longTextSchema.optional(),
  })
  .strict();
