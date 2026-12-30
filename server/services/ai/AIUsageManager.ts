import { and, count, eq, gte } from 'drizzle-orm';
import { db, handleDbError, schema } from '../../database/client.ts';
import { AppError } from '../../utils/errors.ts';
import { getAiConfig, type AiTaskType } from './aiConfig.ts';

export interface AiUsageSnapshot {
  requestsLastMinute: number;
  requestsLast24Hours: number;
  limitPerMinute: number;
  limitPerDay: number;
  remainingToday: number;
}

export class AIUsageManager {
  static async getUsage(ownerId: number): Promise<AiUsageSnapshot> {
    const config = getAiConfig();
    const oneMinuteAgo = new Date(Date.now() - 60_000);
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60_000);

    try {
      const [minuteRows, dayRows] = await Promise.all([
        db
          .select({ total: count() })
          .from(schema.aiRequests)
          .where(
            and(
              eq(schema.aiRequests.ownerId, ownerId),
              gte(schema.aiRequests.createdAt, oneMinuteAgo),
            ),
          ),
        db
          .select({ total: count() })
          .from(schema.aiRequests)
          .where(
            and(
              eq(schema.aiRequests.ownerId, ownerId),
              gte(schema.aiRequests.createdAt, oneDayAgo),
            ),
          ),
      ]);

      const requestsLastMinute = Number(minuteRows[0]?.total ?? 0);
      const requestsLast24Hours = Number(dayRows[0]?.total ?? 0);

      return {
        requestsLastMinute,
        requestsLast24Hours,
        limitPerMinute: config.rateLimitPerMinute,
        limitPerDay: config.rateLimitPerDay,
        remainingToday: Math.max(0, config.rateLimitPerDay - requestsLast24Hours),
      };
    } catch (err) {
      handleDbError('AIUsageManager.getUsage', err);
    }
  }

  static async assertWithinLimits(ownerId: number): Promise<AiUsageSnapshot> {
    const usage = await AIUsageManager.getUsage(ownerId);

    if (usage.requestsLastMinute >= usage.limitPerMinute) {
      throw new AppError(
        429,
        'AI_RATE_LIMIT_MINUTE',
        `Rate limit reached (${usage.limitPerMinute} AI requests per minute). Please wait a moment and try again.`,
      );
    }

    if (usage.requestsLast24Hours >= usage.limitPerDay) {
      throw new AppError(
        429,
        'AI_RATE_LIMIT_DAILY',
        `Daily AI quota reached (${usage.limitPerDay} requests per 24 hours). Please try again later.`,
      );
    }

    return usage;
  }

  static async startInteraction(params: {
    ownerId: number;
    projectId: number | null;
    task: AiTaskType | string;
    studio: string;
    model: string;
    promptSummary: string;
  }): Promise<{ requestId: number; interactionUuid: string }> {
    try {
      const [reqRow] = await db
        .insert(schema.aiRequests)
        .values({
          ownerId: params.ownerId,
          projectId: params.projectId,
          studio: params.studio,
          promptSummary: params.promptSummary.slice(0, 140),
          status: 'pending',
          model: params.model,
        })
        .returning({ id: schema.aiRequests.id });

      const [interactionRow] = await db
        .insert(schema.aiInteractions)
        .values({
          userId: params.ownerId,
          projectId: params.projectId,
          interactionType: params.task,
          studio: params.studio,
          model: params.model,
          status: 'pending',
          requestSummary: params.promptSummary.slice(0, 240),
          responseSummary: '',
        })
        .returning({ id: schema.aiInteractions.id });

      return {
        requestId: reqRow.id,
        interactionUuid: interactionRow.id,
      };
    } catch (err) {
      handleDbError('AIUsageManager.startInteraction', err);
    }
  }

  static async finishInteraction(params: {
    ownerId: number;
    requestId: number;
    interactionUuid: string;
    status: 'completed' | 'failed' | 'unavailable';
    responseSummary?: string;
  }): Promise<void> {
    try {
      await db
        .update(schema.aiRequests)
        .set({ status: params.status })
        .where(
          and(
            eq(schema.aiRequests.id, params.requestId),
            eq(schema.aiRequests.ownerId, params.ownerId),
          ),
        );

      await db
        .update(schema.aiInteractions)
        .set({
          status: params.status,
          responseSummary: (params.responseSummary ?? '').slice(0, 400),
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(schema.aiInteractions.id, params.interactionUuid),
            eq(schema.aiInteractions.userId, params.ownerId),
          ),
        );
    } catch {
      // Never mask the primary AI response or error with an audit update failure
    }
  }
}
