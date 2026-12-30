import { z } from 'zod';
import { jsonObjectSchema, languageCodeSchema, longTextSchema, shortTextSchema } from './common.ts';

export const deliveryFormatSchema = z.enum(['face-to-face', 'online', 'blended']);
export const projectStatusSchema = z.enum(['draft', 'active', 'in-review', 'completed', 'archived']);
export const learningStageSchema = z.enum([
  'concept',
  'needs-analysis',
  'learning-objectives',
  'course-architecture',
  'methodology',
  'content',
  'activities',
  'assessment',
  'quality-review',
]);

export const createProjectSchema = z
  .object({
    title: z.string().trim().min(2, 'Project title is required.').max(200),
    subject: shortTextSchema.optional(),
    description: longTextSchema.optional(),
    targetAudience: shortTextSchema.optional(),
    educationLevel: shortTextSchema.optional(),
    learnerCount: z.number().int().min(0).max(100000).optional(),
    deliveryFormat: deliveryFormatSchema.optional(),
    duration: shortTextSchema.optional(),
    instructionLanguage: languageCodeSchema.optional(),
    educationalContext: longTextSchema.optional(),
    prerequisites: longTextSchema.optional(),
    availableResources: longTextSchema.optional(),
    learningConstraints: longTextSchema.optional(),
    status: projectStatusSchema.optional(),
    progressPercent: z.number().int().min(0).max(100).optional(),
    currentStage: learningStageSchema.optional(),
    conceptData: jsonObjectSchema.optional(),
    needsAnalysisData: jsonObjectSchema.optional(),
  })
  .strict();

export const updateProjectSchema = createProjectSchema.partial().strict();

export const listProjectsQuerySchema = z.object({
  status: projectStatusSchema.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export const workspaceStageKeySchema = z.enum([
  'concept',
  'needs_analysis',
  'objectives',
  'architecture',
  'methodology',
  'content',
  'activities',
  'assessment',
  'quality',
]);

export const syncWorkspaceSchema = z
  .object({
    status: projectStatusSchema.optional(),
    progressPercent: z.number().int().min(0).max(100).optional(),
    currentStage: learningStageSchema.optional(),
    versionLabel: shortTextSchema.optional(),
    dirtyStages: z.array(workspaceStageKeySchema).max(9).default([]),
    brief: z
      .object({
        targetAudience: shortTextSchema.optional(),
        constraints: longTextSchema.optional(),
        availableResources: longTextSchema.optional(),
      })
      .strict()
      .optional(),
    stages: z
      .object({
        concept: z
          .object({
            problemStatement: longTextSchema,
            pedagogicalRationale: longTextSchema,
            scopeBoundaries: longTextSchema,
          })
          .strict(),
        needs_analysis: z
          .object({
            learnerChallenges: longTextSchema,
            priorMastery: longTextSchema,
            contextualFactors: longTextSchema,
            successIndicators: longTextSchema,
          })
          .strict(),
        objectives: z
          .object({
            overarchingGoal: longTextSchema,
            items: z
              .array(
                z
                  .object({
                    id: z.string().max(120).optional(),
                    statement: longTextSchema,
                    level: shortTextSchema,
                    measurableEvidence: longTextSchema,
                  })
                  .strict(),
              )
              .max(100),
          })
          .strict(),
        architecture: z
          .object({
            sequencingApproach: longTextSchema,
            modules: z
              .array(
                z
                  .object({
                    id: z.string().max(120).optional(),
                    title: shortTextSchema,
                    duration: shortTextSchema,
                    focus: longTextSchema,
                  })
                  .strict(),
              )
              .max(100),
          })
          .strict(),
        methodology: z
          .object({
            primaryStrategy: longTextSchema,
            facilitationNotes: longTextSchema,
            inclusionStrategy: longTextSchema,
          })
          .strict(),
        content: z
          .object({
            keyConcepts: longTextSchema,
            readingGuide: longTextSchema,
            terminologyNotes: longTextSchema,
          })
          .strict(),
        activities: z
          .object({
            engagementApproach: longTextSchema,
            items: z
              .array(
                z
                  .object({
                    id: z.string().max(120).optional(),
                    title: shortTextSchema,
                    modality: z.enum(['face_to_face', 'online', 'blended']),
                    duration: shortTextSchema,
                    instructions: longTextSchema,
                  })
                  .strict(),
              )
              .max(100),
          })
          .strict(),
        assessment: z
          .object({
            alignmentSummary: longTextSchema,
            feedbackApproach: longTextSchema,
            items: z
              .array(
                z
                  .object({
                    id: z.string().max(120).optional(),
                    title: shortTextSchema,
                    type: z.enum(['diagnostic', 'formative', 'summative']),
                    weight: shortTextSchema,
                    criteria: longTextSchema,
                  })
                  .strict(),
              )
              .max(100),
          })
          .strict(),
        quality: z
          .object({
            checks: z
              .object({
                alignmentVerified: z.boolean(),
                outcomesMeasurable: z.boolean(),
                accessibilityReviewed: z.boolean(),
                cognitiveLoadBalanced: z.boolean(),
                assessmentFair: z.boolean(),
              })
              .strict(),
            reviewNotes: longTextSchema,
          })
          .strict(),
      })
      .strict(),
  })
  .strict();
