import type { Request, Response } from 'express';
import { getRequiredUserId } from '../middleware/auth.ts';
import {
  createResource,
  deleteResource,
  getResourceById,
  listResources,
  updateResource,
} from '../services/resourceService.ts';

export async function list(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const resources = await listResources(projectId, ownerId);
  res.status(200).json({ resources });
}

export async function getById(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const id = Number(req.params['id']);
  const resource = await getResourceById(projectId, id, ownerId);
  res.status(200).json({ resource });
}

export async function create(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const resource = await createResource(projectId, ownerId, req.body);
  res.status(201).json({ resource });
}

export async function update(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const id = Number(req.params['id']);
  const resource = await updateResource(projectId, id, ownerId, req.body);
  res.status(200).json({ resource });
}

export async function remove(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const id = Number(req.params['id']);
  await deleteResource(projectId, id, ownerId);
  res.status(204).end();
}
