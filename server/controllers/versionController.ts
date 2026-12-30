import type { Request, Response } from 'express';
import { getRequiredUserId } from '../middleware/auth.ts';
import {
  createVersionSnapshot,
  getVersionById,
  listVersions,
  restoreVersionSnapshot,
} from '../services/versionService.ts';

export async function list(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const versions = await listVersions(projectId, ownerId);
  res.status(200).json({ versions });
}

export async function getById(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const id = Number(req.params['id']);
  const version = await getVersionById(projectId, id, ownerId);
  res.status(200).json({ version });
}

export async function create(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const { label } = req.body as { label: string };
  const version = await createVersionSnapshot(projectId, ownerId, label);
  res.status(201).json({ version });
}

export async function restore(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const id = Number(req.params['id']);
  const result = await restoreVersionSnapshot(projectId, id, ownerId);
  res.status(200).json(result);
}
