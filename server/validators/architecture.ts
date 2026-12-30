import { z } from 'zod';
import { longTextSchema } from './common.ts';

export const architectureNodeTypeSchema = z.enum(['module', 'unit', 'session', 'topic']);

export const createArchitectureItemSchema = z
  .object({
    parentId: z.number().int().positive().nullable().optional(),
    nodeType: architectureNodeTypeSchema,
    title: z.string().trim().min(1, 'Title is required.').max(240),
    outcome: longTextSchema.optional(),
    durationMinutes: z.number().int().min(0).max(100000).optional(),
    sortOrder: z.number().int().min(0).max(100000).optional(),
  })
  .strict();

export const updateArchitectureItemSchema = createArchitectureItemSchema.partial().strict();
