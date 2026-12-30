import type { Request, Response } from 'express';
import { getRequiredUserId } from '../middleware/auth.ts';
import { listQualityReviews, upsertQualityReviews } from '../services/qualityService.ts';

export async function list(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const reviews = await listQualityReviews(projectId, ownerId);
  res.status(200).json({ reviews });
}

export async function put(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const { items } = req.body as {
    items: Array<{ categoryKey: string; status: string; evidenceNotes?: string }>;
  };
  const reviews = await upsertQualityReviews(projectId, ownerId, items);
  res.status(200).json({ reviews });
}
