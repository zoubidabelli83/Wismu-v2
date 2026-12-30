import type { Request, Response } from 'express';
import { getRequiredUserId } from '../middleware/auth.ts';
import {
  createContentSection,
  deleteContentSection,
  listContentSections,
  updateContentSection,
} from '../services/contentService.ts';

export async function list(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const sections = await listContentSections(projectId, ownerId);
  res.status(200).json({ sections });
}

export async function create(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const section = await createContentSection(projectId, ownerId, req.body);
  res.status(201).json({ section });
}

export async function update(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const id = Number(req.params['id']);
  const section = await updateContentSection(projectId, id, ownerId, req.body);
  res.status(200).json({ section });
}

export async function remove(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const id = Number(req.params['id']);
  await deleteContentSection(projectId, id, ownerId);
  res.status(204).end();
}
