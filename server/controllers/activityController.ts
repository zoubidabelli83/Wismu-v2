import type { Request, Response } from 'express';
import { getRequiredUserId } from '../middleware/auth.ts';
import {
  createActivity,
  deleteActivity,
  listActivities,
  updateActivity,
} from '../services/activityService.ts';

export async function list(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const activities = await listActivities(projectId, ownerId);
  res.status(200).json({ activities });
}

export async function create(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const activity = await createActivity(projectId, ownerId, req.body);
  res.status(201).json({ activity });
}

export async function update(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const id = Number(req.params['id']);
  const activity = await updateActivity(projectId, id, ownerId, req.body);
  res.status(200).json({ activity });
}

export async function remove(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const id = Number(req.params['id']);
  await deleteActivity(projectId, id, ownerId);
  res.status(204).end();
}
