import { z } from 'zod';
import { longTextSchema, shortTextSchema } from './common.ts';

export const objectiveDomainSchema = z.enum(['cognitive', 'affective', 'psychomotor']);

export const createObjectiveSchema = z
  .object({
    domain: objectiveDomainSchema.optional(),
    actionVerb: z.string().trim().min(1, 'Action verb is required.').max(120),
    expectedPerformance: z.string().trim().min(1, 'Expected performance is required.').max(1000),
    conditions: shortTextSchema.optional(),
    criteriaForSuccess: shortTextSchema.optional(),
    statement: longTextSchema.optional(),
    sortOrder: z.number().int().min(0).max(100000).optional(),
  })
  .strict();

export const updateObjectiveSchema = createObjectiveSchema.partial().strict();
