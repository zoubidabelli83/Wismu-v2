import { z } from 'zod';
import { AppError } from '../../utils/errors.ts';
import type { AiTaskType } from './aiConfig.ts';

// --- Strict Zod v4 Output Schemas for all 11 WISMU AI services ---
export const instructionalDesignOutputSchema = z.object({
  summary: z.string().min(1),
  recommendations: z.array(
    z.object({
      area: z.string().min(1),
      suggestion: z.string().min(1),
      rationale: z.string().min(1),
    }),
  ).min(1),
  nextSteps: z.array(z.string().min(1)).min(1),
});

export const needsAnalysisOutputSchema = z.object({
  learnerProfile: z.string().min(1),
  priorKnowledge: z.string().min(1),
  learningGaps: z.string().min(1),
  learningContext: z.string().min(1),
  constraints: z.string().min(1),
  availableResources: z.string().min(1),
  keyAssumptionsToVerify: z.array(z.string().min(1)),
});

export const learningObjectivesOutputSchema = z.object({
  objectives: z
    .array(
      z.object({
        domain: z.enum(['cognitive', 'affective', 'psychomotor']),
        actionVerb: z.string().min(1),
        expectedPerformance: z.string().min(1),
        conditions: z.string().min(1),
        criteriaForSuccess: z.string().min(1),
        statement: z.string().min(1),
      }),
    )
    .min(1),
  alignmentNote: z.string().min(1),
});

export const courseArchitectureOutputSchema = z.object({
  sequencingRationale: z.string().min(1),
  modules: z
    .array(
      z.object({
        title: z.string().min(1),
        description: z.string().min(1),
        estimatedDurationMinutes: z.number().int().min(1),
        sessions: z
          .array(
            z.object({
              title: z.string().min(1),
              durationMinutes: z.number().int().min(1),
              learningOutcomes: z.array(z.string().min(1)).min(1),
            }),
          )
          .min(1),
      }),
    )
    .min(1),
});

export const methodologyOutputSchema = z.object({
  primaryStrategy: z.string().min(1),
  rationale: z.string().min(1),
  recommendedMethods: z
    .array(
      z.object({
        method: z.string().min(1),
        purpose: z.string().min(1),
        fitReason: z.string().min(1),
      }),
    )
    .min(1),
  facilitationNotes: z.string().min(1),
  inclusionTips: z.array(z.string().min(1)).min(1),
});

export const lessonContentOutputSchema = z.object({
  title: z.string().min(1),
  introduction: z.string().min(1),
  sections: z
    .array(
      z.object({
        heading: z.string().min(1),
        contentType: z.enum([
          'explanation',
          'example',
          'case-study',
          'summary',
          'reading',
          'exercise',
        ]),
        body: z.string().min(1),
      }),
    )
    .min(1),
  keyTakeaways: z.array(z.string().min(1)).min(1),
});

export const learningActivityOutputSchema = z.object({
  activities: z
    .array(
      z.object({
        title: z.string().min(1),
        category: z.string().min(1),
        durationMinutes: z.number().int().min(1),
        instructions: z.string().min(1),
        facilitationNotes: z.string().min(1),
        expectedOutput: z.string().min(1),
        materials: z.array(z.string().min(1)),
      }),
    )
    .min(1),
});

export const assessmentOutputSchema = z.object({
  assessments: z
    .array(
      z.object({
        title: z.string().min(1),
        type: z.enum(['diagnostic', 'formative', 'summative']),
        linkedOutcome: z.string().min(1),
        timing: z.string().min(1),
        weightPercent: z.number().min(0).max(100),
        instructions: z.string().min(1),
        criteria: z.string().min(1),
      }),
    )
    .min(1),
  alignmentSummary: z.string().min(1),
});

export const rubricOutputSchema = z.object({
  title: z.string().min(1),
  levels: z.array(z.string().min(1)).min(3),
  criteria: z
    .array(
      z.object({
        criterion: z.string().min(1),
        weightPercent: z.number().min(0).max(100),
        descriptors: z.array(z.string().min(1)).min(3),
      }),
    )
    .min(1),
});

export const qualityReviewOutputSchema = z.object({
  alignmentScore: z.number().int().min(0).max(100),
  summary: z.string().min(1),
  strengths: z.array(z.string().min(1)).min(1),
  findings: z.array(
    z.object({
      area: z.string().min(1),
      severity: z.enum(['low', 'medium', 'high']),
      issue: z.string().min(1),
    }),
  ),
  recommendations: z
    .array(
      z.object({
        action: z.string().min(1),
        impact: z.string().min(1),
      }),
    )
    .min(1),
});

export const presenceCoachingOutputSchema = z.object({
  pathway: z.enum(['teaching', 'public-speaking']),
  focusArea: z.string().min(1),
  feedbackSummary: z.string().min(1),
  strengths: z.array(z.string().min(1)).min(1),
  actionableTechniques: z
    .array(
      z.object({
        technique: z.string().min(1),
        howToPractice: z.string().min(1),
        observableCue: z.string().min(1),
      }),
    )
    .min(1),
  practicePrompt: z.string().min(1),
});

export const AI_OUTPUT_SCHEMAS: Record<AiTaskType, z.ZodTypeAny> = {
  'instructional-design': instructionalDesignOutputSchema,
  'needs-analysis': needsAnalysisOutputSchema,
  'learning-objectives': learningObjectivesOutputSchema,
  'course-architecture': courseArchitectureOutputSchema,
  methodology: methodologyOutputSchema,
  'lesson-content': lessonContentOutputSchema,
  'learning-activity': learningActivityOutputSchema,
  assessment: assessmentOutputSchema,
  rubric: rubricOutputSchema,
  'quality-review': qualityReviewOutputSchema,
  'presence-coaching': presenceCoachingOutputSchema,
};

export class AIResponseValidator {
  static parseAndValidate<T>(task: AiTaskType, rawText: string): T {
    let cleaned = rawText.trim();
    const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (fenceMatch && fenceMatch[1]) {
      cleaned = fenceMatch[1].trim();
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      throw new AppError(
        502,
        'AI_INVALID_JSON',
        'The AI response was not valid JSON and was not saved. Please retry.',
      );
    }

    const schema = AI_OUTPUT_SCHEMAS[task];
    const result = schema.safeParse(parsed);

    if (!result.success) {
      throw new AppError(
        502,
        'AI_INVALID_RESPONSE',
        'The AI response was incomplete or did not match the expected structure. Nothing was saved; please retry.',
        {
          details: result.error.issues.slice(0, 6).map((issue) => ({
            path: issue.path.join('.'),
            message: issue.message,
          })),
        },
      );
    }

    return result.data as T;
  }
}
