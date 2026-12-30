import { and, desc, eq } from 'drizzle-orm';
import { db, handleDbError, schema } from '../database/client.ts';
import { serviceUnavailable } from '../utils/errors.ts';
import { assertProjectOwner } from './projectService.ts';
import { getAiConfig, isGeminiConfigured } from './ai/aiConfig.ts';
import { AIContextBuilder } from './ai/AIContextBuilder.ts';
import { AIErrorHandler } from './ai/AIErrorHandler.ts';
import { AIUsageManager } from './ai/AIUsageManager.ts';
import { GeminiClient } from './ai/GeminiClient.ts';

export type AiRequestRecord = typeof schema.aiRequests.$inferSelect;

export function getAiServiceStatus(): {
  configured: boolean;
  provider: string;
  model: string;
  rateLimits: {
    perMinute: number;
    perDay: number;
  };
  supportedTasks: string[];
} {
  const config = getAiConfig();
  return {
    configured: isGeminiConfigured(),
    provider: config.provider,
    model: config.model,
    rateLimits: {
      perMinute: config.rateLimitPerMinute,
      perDay: config.rateLimitPerDay,
    },
    supportedTasks: [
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
    ],
  };
}

export async function listAiRequests(
  ownerId: number,
  options: { projectId?: number; limit: number },
): Promise<AiRequestRecord[]> {
  try {
    if (options.projectId !== undefined) {
      await assertProjectOwner(options.projectId, ownerId);
    }

    const whereClause =
      options.projectId !== undefined
        ? and(
            eq(schema.aiRequests.ownerId, ownerId),
            eq(schema.aiRequests.projectId, options.projectId),
          )
        : eq(schema.aiRequests.ownerId, ownerId);

    return await db
      .select()
      .from(schema.aiRequests)
      .where(whereClause)
      .orderBy(desc(schema.aiRequests.createdAt))
      .limit(options.limit);
  } catch (err) {
    handleDbError('aiService.listAiRequests', err);
  }
}

/**
 * Legacy free-text AI request endpoint upgraded to the @google/genai Interactions API
 * (gemini-helium, store: false) with PostgreSQL context and rate-limit enforcement.
 */
export async function createAiRequest(
  ownerId: number,
  input: {
    projectId?: number | null;
    studio: string;
    prompt: string;
    language?: string;
    contextSummary?: string;
  },
): Promise<{
  request: AiRequestRecord;
  output: string;
  requiresUserConfirmation: true;
  model: string;
}> {
  if (!isGeminiConfigured()) {
    throw serviceUnavailable(
      'Server-side AI is not configured. Please attach GEMINI_API_KEY in Settings > Secrets.',
      'AI_NOT_CONFIGURED',
    );
  }

  const config = getAiConfig();
  await AIUsageManager.assertWithinLimits(ownerId);

  const projectContext = await AIContextBuilder.build(input.projectId, ownerId);
  const tracking = await AIUsageManager.startInteraction({
    ownerId,
    projectId: projectContext?.projectId ?? null,
    task: input.studio,
    studio: input.studio,
    model: config.model,
    promptSummary: input.prompt,
  });

  try {
    const languageLine = input.language ? `Respond in language code: ${input.language}.` : '';
    const dbContextBlock = projectContext
      ? `PROJECT CONTEXT (from PostgreSQL):\n${AIContextBuilder.serialize(projectContext)}`
      : '';
    const extraContext = input.contextSummary ? `Additional Context: ${input.contextSummary}` : '';
    const composedInput = [dbContextBlock, extraContext, `EDUCATOR REQUEST:\n${input.prompt}`]
      .filter(Boolean)
      .join('\n\n');

    const result = await GeminiClient.generate({
      systemInstruction:
        `You are the WISMU instructional design assistant. Provide clear, actionable proposals for educator review. Never claim content has been saved automatically. ${languageLine}`.trim(),
      input: composedInput,
      thinkingLevel: 'low',
      task: input.studio,
    });

    await AIUsageManager.finishInteraction({
      ownerId,
      requestId: tracking.requestId,
      interactionUuid: tracking.interactionUuid,
      status: 'completed',
      responseSummary: `Free-text proposal generated in ${result.latencyMs}ms`,
    });

    const [updated] = await db
      .select()
      .from(schema.aiRequests)
      .where(and(eq(schema.aiRequests.id, tracking.requestId), eq(schema.aiRequests.ownerId, ownerId)))
      .limit(1);

    if (!updated) throw new Error('AI request log record missing.');

    return {
      request: updated,
      output: result.text,
      requiresUserConfirmation: true,
      model: result.model,
    };
  } catch (err) {
    const appError = AIErrorHandler.handle(err, { task: input.studio, model: config.model });
    await AIUsageManager.finishInteraction({
      ownerId,
      requestId: tracking.requestId,
      interactionUuid: tracking.interactionUuid,
      status: appError.code === 'AI_NOT_CONFIGURED' ? 'unavailable' : 'failed',
      responseSummary: appError.code,
    });
    throw appError;
  }
}
