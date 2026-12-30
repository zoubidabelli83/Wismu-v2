import type { Request, Response } from 'express';
import { getRequiredUserId } from '../middleware/auth.ts';
import { getMethodology, upsertMethodology } from '../services/methodologyService.ts';

export async function get(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const methodology = await getMethodology(projectId, ownerId);
  res.status(200).json({ methodology });
}

export async function put(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const methodology = await upsertMethodology(projectId, ownerId, req.body);
  res.status(200).json({ methodology });
}
