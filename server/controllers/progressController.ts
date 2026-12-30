import type { Request, Response } from 'express';
import { getRequiredUserId } from '../middleware/auth.ts';
import { listProgress, upsertProgress } from '../services/progressService.ts';

export async function list(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const query = (res.locals['query'] ?? {}) as { domain?: string; projectId?: number };
  const progress = await listProgress(ownerId, {
    domain: query.domain,
    projectId: query.projectId,
  });
  res.status(200).json({ progress });
}

export async function put(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const item = await upsertProgress(ownerId, req.body);
  res.status(200).json({ item });
}
