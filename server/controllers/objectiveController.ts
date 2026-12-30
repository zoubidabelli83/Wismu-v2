import type { Request, Response } from 'express';
import { getRequiredUserId } from '../middleware/auth.ts';
import {
  createObjective,
  deleteObjective,
  listObjectives,
  updateObjective,
} from '../services/objectiveService.ts';

export async function list(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const objectives = await listObjectives(projectId, ownerId);
  res.status(200).json({ objectives });
}

export async function create(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const objective = await createObjective(projectId, ownerId, req.body);
  res.status(201).json({ objective });
}

export async function update(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const id = Number(req.params['id']);
  const objective = await updateObjective(projectId, id, ownerId, req.body);
  res.status(200).json({ objective });
}

export async function remove(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const id = Number(req.params['id']);
  await deleteObjective(projectId, id, ownerId);
  res.status(204).end();
}
