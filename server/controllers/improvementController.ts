import type { Request, Response } from 'express';
import { getRequiredUserId } from '../middleware/auth.ts';
import {
  createImprovement,
  deleteImprovement,
  listImprovements,
  updateImprovement,
} from '../services/improvementService.ts';

export async function list(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const entries = await listImprovements(projectId, ownerId);
  res.status(200).json({ entries });
}

export async function create(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const entry = await createImprovement(projectId, ownerId, req.body);
  res.status(201).json({ entry });
}

export async function update(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const id = Number(req.params['id']);
  const entry = await updateImprovement(projectId, id, ownerId, req.body);
  res.status(200).json({ entry });
}

export async function remove(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const id = Number(req.params['id']);
  await deleteImprovement(projectId, id, ownerId);
  res.status(204).end();
}
