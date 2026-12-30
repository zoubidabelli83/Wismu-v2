import type { Request, Response } from 'express';
import { getRequiredUserId } from '../middleware/auth.ts';
import {
  createArchitectureItem,
  deleteArchitectureItem,
  listArchitectureItems,
  updateArchitectureItem,
} from '../services/architectureService.ts';

export async function list(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const items = await listArchitectureItems(projectId, ownerId);
  res.status(200).json({ items });
}

export async function create(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const item = await createArchitectureItem(projectId, ownerId, req.body);
  res.status(201).json({ item });
}

export async function update(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const id = Number(req.params['id']);
  const item = await updateArchitectureItem(projectId, id, ownerId, req.body);
  res.status(200).json({ item });
}

export async function remove(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const id = Number(req.params['id']);
  await deleteArchitectureItem(projectId, id, ownerId);
  res.status(204).end();
}
