import { serviceUnavailable } from '../../utils/errors.ts';
import { isGeminiConfigured, TASK_THINKING_LEVEL, getAiConfig, type AiTaskType } from './aiConfig.ts';
import { AIContextBuilder } from './AIContextBuilder.ts';
import { AIErrorHandler } from './AIErrorHandler.ts';
import { AIResponseValidator } from './AIResponseValidator.ts';
import { AIUsageManager, type AiUsageSnapshot } from './AIUsageManager.ts';
import { GeminiClient } from './GeminiClient.ts';
import { PromptManager } from './PromptManager.ts';

export interface AiProposalInput {
  ownerId: number;
  projectId?: number | null;
  task: AiTaskType;
  prompt: string;
  language?: string;
  studio?: string;
  parameters?: Record<string, unknown>;
}

export interface AiProposalResult<T = Record<string, unknown>> {
  interactionId: string;
  requestId: number;
  task: AiTaskType;
  status: 'proposal';
  requiresUserConfirmation: true;
  model: string;
  latencyMs: number;
  data: T;
  usage: AiUsageSnapshot;
}

const TASK_TO_STUDIO: Record<AiTaskType, string> = {
  'instructional-design': 'concept',
  'needs-analysis': 'needs-analysis',
  'learning-objectives': 'objectives',
  'course-architecture': 'architect',
  methodology: 'methodology',
  'lesson-content': 'content',
  'learning-activity': 'activity',
  assessment: 'assessment',
  rubric: 'assessment',
  'quality-review': 'quality',
  'presence-coaching': 'presence',
};

/**
 * Central orchestrator for all 11 WISMU AI services.
 * Always returns a validated proposal — never overwrites saved project content automatically.
 */
export async function generateAiProposal<T = Record<string, unknown>>(
  input: AiProposalInput,
): Promise<AiProposalResult<T>> {
  if (!isGeminiConfigured()) {
    throw serviceUnavailable(
      'Server-side AI is not configured. Please attach GEMINI_API_KEY in Settings > Secrets.',
      'AI_NOT_CONFIGURED',
    );
  }

  const config = getAiConfig();
  const studio = input.studio ?? TASK_TO_STUDIO[input.task];

  // 1. Enforce per-user PostgreSQL rate limits before calling Gemini
  await AIUsageManager.assertWithinLimits(input.ownerId);

  // 2. Load sanitized project context from PostgreSQL (owner-verified)
  const projectContext = await AIContextBuilder.build(input.projectId, input.ownerId);
  const resolvedLanguage = input.language ?? projectContext?.instructionLanguage ?? 'en';

  // 3. Record pending interaction audit entry
  const tracking = await AIUsageManager.startInteraction({
    ownerId: input.ownerId,
    projectId: projectContext?.projectId ?? null,
    task: input.task,
    studio,
    model: config.model,
    promptSummary: input.prompt,
  });

  try {
    // 4. Build structured prompt + JSON Schema
    const built = PromptManager.build({
      task: input.task,
      userPrompt: input.prompt,
      language: resolvedLanguage,
      projectContext,
      extraParameters: input.parameters,
    });

    // 5. Execute server-side Gemini Interactions API call (store: false)
    const result = await GeminiClient.generate({
      systemInstruction: built.systemInstruction,
      input: built.input,
      jsonSchema: built.jsonSchema,
      thinkingLevel: TASK_THINKING_LEVEL[input.task],
      task: input.task,
    });

    // 6. Strictly validate structured output against server-side Zod schema before returning
    const validatedData = AIResponseValidator.parseAndValidate<T>(input.task, result.text);

    // 7. Record completion summary (never auto-mutating approved project records)
    await AIUsageManager.finishInteraction({
      ownerId: input.ownerId,
      requestId: tracking.requestId,
      interactionUuid: tracking.interactionUuid,
      status: 'completed',
      responseSummary: `Proposal generated (${input.task}) in ${result.latencyMs}ms`,
    });

    const usage = await AIUsageManager.getUsage(input.ownerId);

    return {
      interactionId: tracking.interactionUuid,
      requestId: tracking.requestId,
      task: input.task,
      status: 'proposal',
      requiresUserConfirmation: true,
      model: result.model,
      latencyMs: result.latencyMs,
      data: validatedData,
      usage,
    };
  } catch (err) {
    const appError = AIErrorHandler.handle(err, { task: input.task, model: config.model });
    await AIUsageManager.finishInteraction({
      ownerId: input.ownerId,
      requestId: tracking.requestId,
      interactionUuid: tracking.interactionUuid,
      status: appError.code === 'AI_NOT_CONFIGURED' ? 'unavailable' : 'failed',
      responseSummary: appError.code,
    });
    throw appError;
  }
}

// --- Dedicated service functions for each of the 11 WISMU AI capabilities ---
export type BaseTaskInput = Omit<AiProposalInput, 'task'>;

export const assistInstructionalDesign = (input: BaseTaskInput) =>
  generateAiProposal({ ...input, task: 'instructional-design' });

export const assistNeedsAnalysis = (input: BaseTaskInput) =>
  generateAiProposal({ ...input, task: 'needs-analysis' });

export const generateLearningObjectives = (input: BaseTaskInput) =>
  generateAiProposal({ ...input, task: 'learning-objectives' });

export const suggestCourseArchitecture = (input: BaseTaskInput) =>
  generateAiProposal({ ...input, task: 'course-architecture' });

export const recommendMethodology = (input: BaseTaskInput) =>
  generateAiProposal({ ...input, task: 'methodology' });

export const generateLessonContent = (input: BaseTaskInput) =>
  generateAiProposal({ ...input, task: 'lesson-content' });

export const generateLearningActivity = (input: BaseTaskInput) =>
  generateAiProposal({ ...input, task: 'learning-activity' });

export const generateAssessment = (input: BaseTaskInput) =>
  generateAiProposal({ ...input, task: 'assessment' });

export const generateRubric = (input: BaseTaskInput) =>
  generateAiProposal({ ...input, task: 'rubric' });

export const reviewPedagogicalQuality = (input: BaseTaskInput) =>
  generateAiProposal({ ...input, task: 'quality-review' });

export const coachWismuPresence = (input: BaseTaskInput) =>
  generateAiProposal({ ...input, task: 'presence-coaching' });
