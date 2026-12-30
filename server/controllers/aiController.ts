import type { Request, Response } from 'express';
import { getRequiredUserId } from '../middleware/auth.ts';
import type { AiTaskType } from '../services/ai/aiConfig.ts';
import { AIUsageManager } from '../services/ai/AIUsageManager.ts';
import { GeminiClient } from '../services/ai/GeminiClient.ts';
import { generateAiProposal } from '../services/ai/taskServices.ts';
import { createAiRequest, getAiServiceStatus, listAiRequests } from '../services/aiService.ts';

export async function status(_req: Request, res: Response): Promise<void> {
  res.status(200).json({ status: getAiServiceStatus() });
}

export async function health(req: Request, res: Response): Promise<void> {
  const { result, cacheStatus } = await GeminiClient.healthCheckWithCacheStatus();
  res.setHeader('X-AI-Health-Cache', cacheStatus);
  if (!result.configured) {
    res.status(503).json({
      error: {
        code: 'AI_NOT_CONFIGURED',
        message: 'Server-side AI is not configured. Please attach GEMINI_API_KEY in Settings > Secrets.',
        requestId: req.requestId,
      },
      health: result,
    });
    return;
  }
  if (!result.healthy) {
    res.status(503).json({
      error: {
        code: 'AI_UNAVAILABLE',
        message: 'The AI service is currently unavailable. Please verify configuration and retry.',
        requestId: req.requestId,
      },
      health: result,
    });
    return;
  }
  res.status(200).json({ health: result });
}

export async function usage(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const snapshot = await AIUsageManager.getUsage(ownerId);
  res.status(200).json({ usage: snapshot });
}

export async function list(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const query = (res.locals['query'] ?? {}) as { projectId?: number; limit?: number };
  const requests = await listAiRequests(ownerId, {
    projectId: query.projectId,
    limit: query.limit ?? 25,
  });
  res.status(200).json({ requests });
}

export async function create(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const result = await createAiRequest(ownerId, req.body);
  res.status(201).json(result);
}

export async function generate(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const body = req.body as {
    task: AiTaskType;
    projectId?: number | null;
    studio?: string;
    prompt: string;
    language?: string;
    parameters?: Record<string, unknown>;
  };

  const proposal = await generateAiProposal({
    ownerId,
    task: body.task,
    projectId: body.projectId,
    studio: body.studio,
    prompt: body.prompt,
    language: body.language,
    parameters: body.parameters,
  });

  res.status(200).json({ proposal });
}

export async function generateForTask(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const task = req.params['task'] as AiTaskType;
  const body = req.body as {
    projectId?: number | null;
    studio?: string;
    prompt: string;
    language?: string;
    parameters?: Record<string, unknown>;
  };

  const proposal = await generateAiProposal({
    ownerId,
    task,
    projectId: body.projectId,
    studio: body.studio,
    prompt: body.prompt,
    language: body.language,
    parameters: body.parameters,
  });

  res.status(200).json({ proposal });
}
