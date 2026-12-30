import { z } from 'zod';
import { jsonObjectSchema, languageCodeSchema, shortTextSchema } from './common.ts';

export const aiTaskTypeSchema = z.enum([
  'instructional-design',
  'needs-analysis',
  'learning-objectives',
  'course-architecture',
  'methodology',
  'lesson-content',
  'learning-activity',
  'assessment',
  'rubric',
  'quality-review',
  'presence-coaching',
]);

export const aiTaskParamSchema = z.object({
  task: aiTaskTypeSchema,
});

export const generateAiProposalSchema = z
  .object({
    task: aiTaskTypeSchema,
    projectId: z.number().int().positive().nullable().optional(),
    studio: z.string().trim().min(1).max(100).optional(),
    prompt: z.string().trim().min(5, 'Prompt must be at least 5 characters.').max(8000),
    language: languageCodeSchema.optional(),
    parameters: jsonObjectSchema.optional(),
  })
  .strict();

export const generateAiTaskBodySchema = z
  .object({
    projectId: z.number().int().positive().nullable().optional(),
    studio: z.string().trim().min(1).max(100).optional(),
    prompt: z.string().trim().min(5, 'Prompt must be at least 5 characters.').max(8000),
    language: languageCodeSchema.optional(),
    parameters: jsonObjectSchema.optional(),
  })
  .strict();

export const createAiRequestSchema = z
  .object({
    projectId: z.number().int().positive().nullable().optional(),
    studio: z.string().trim().min(1, 'Studio identifier is required.').max(100),
    prompt: z.string().trim().min(5, 'Prompt must be at least 5 characters.').max(8000),
    language: languageCodeSchema.optional(),
    contextSummary: shortTextSchema.optional(),
  })
  .strict();

export const listAiRequestsQuerySchema = z.object({
  projectId: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});
