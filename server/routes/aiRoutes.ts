import type { NextFunction, Request, Response } from 'express';
import { Router } from 'express';
import * as aiController from '../controllers/aiController.ts';
import { authenticate, getRequiredUserId } from '../middleware/auth.ts';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';
import { AppError } from '../utils/errors.ts';
import {
  aiTaskParamSchema,
  createAiRequestSchema,
  generateAiProposalSchema,
  generateAiTaskBodySchema,
  listAiRequestsQuerySchema,
} from '../validators/ai.ts';

const HEALTH_WINDOW_MS = 60_000;
const HEALTH_LIMIT_PER_USER = 6;
const HEALTH_LIMIT_GLOBAL = 30;
const healthHitsByUser = new Map<number, number[]>();
let globalHealthHits: number[] = [];

function pruneWindow(timestamps: number[], cutoff: number): number[] {
  return timestamps.filter((ts) => ts > cutoff);
}

function throttleAiHealth(req: Request, res: Response, next: NextFunction): void {
  const userId = getRequiredUserId(req);
  const now = Date.now();
  const cutoff = now - HEALTH_WINDOW_MS;

  if (healthHitsByUser.size > 500) {
    for (const [key, list] of healthHitsByUser.entries()) {
      const pruned = pruneWindow(list, cutoff);
      if (pruned.length === 0) {
        healthHitsByUser.delete(key);
      } else {
        healthHitsByUser.set(key, pruned);
      }
    }
  }

  globalHealthHits = pruneWindow(globalHealthHits, cutoff);
  const userHits = pruneWindow(healthHitsByUser.get(userId) ?? [], cutoff);

  if (userHits.length >= HEALTH_LIMIT_PER_USER || globalHealthHits.length >= HEALTH_LIMIT_GLOBAL) {
    const oldestRelevant =
      userHits.length >= HEALTH_LIMIT_PER_USER ? userHits[0] : globalHealthHits[0];
    const retryAfterSec = Math.max(1, Math.ceil(((oldestRelevant ?? now) + HEALTH_WINDOW_MS - now) / 1000));
    res.setHeader('Retry-After', String(retryAfterSec));
    next(
      new AppError(
        429,
        'AI_HEALTH_RATE_LIMIT',
        'Too many AI health check requests. Please wait before retrying.',
      ),
    );
    return;
  }

  userHits.push(now);
  globalHealthHits.push(now);
  healthHitsByUser.set(userId, userHits);
  next();
}

export const aiRouter = Router();

aiRouter.use(...authenticate);
aiRouter.get('/status', asyncHandler(aiController.status));
aiRouter.get('/health', throttleAiHealth, asyncHandler(aiController.health));
aiRouter.get('/usage', asyncHandler(aiController.usage));
aiRouter.get('/requests', validateQuery(listAiRequestsQuerySchema), asyncHandler(aiController.list));
aiRouter.post('/requests', validateBody(createAiRequestSchema), asyncHandler(aiController.create));
aiRouter.post(
  '/generate',
  validateBody(generateAiProposalSchema),
  asyncHandler(aiController.generate),
);
aiRouter.post(
  '/services/:task',
  validateParams(aiTaskParamSchema),
  validateBody(generateAiTaskBodySchema),
  asyncHandler(aiController.generateForTask),
);
