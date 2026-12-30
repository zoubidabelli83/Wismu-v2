import { z } from 'zod';
import { longTextSchema } from './common.ts';

export const progressDomainSchema = z.enum(['project-stage', 'presence-module']);

export const upsertProgressSchema = z
  .object({
    projectId: z.number().int().positive().nullable().optional(),
    domain: progressDomainSchema,
    itemKey: z.string().trim().min(1, 'Item key is required.').max(160),
    completedStages: z.array(z.string().trim().min(1).max(80)).max(50).optional(),
    checklistState: z.record(z.string().max(120), z.boolean()).optional(),
    practiceNotes: longTextSchema.optional(),
    feedbackNote: longTextSchema.optional(),
    improvementGoal: longTextSchema.optional(),
    percentComplete: z.number().int().min(0).max(100).optional(),
  })
  .strict();

export const listProgressQuerySchema = z.object({
  domain: progressDomainSchema.optional(),
  projectId: z.coerce.number().int().positive().optional(),
});
