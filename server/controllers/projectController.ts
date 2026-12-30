import type { Request, Response } from 'express';
import { getRequiredUserId } from '../middleware/auth.ts';
import {
  archiveProject,
  createProject,
  deleteProject,
  duplicateProject,
  getDashboardSummary,
  getProjectById,
  getProjectWorkspace,
  listProjects,
  updateProject,
} from '../services/projectService.ts';
import { syncWorkspaceStages } from '../services/workspaceSyncService.ts';

export async function list(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const query = (res.locals['query'] ?? {}) as { status?: string; limit?: number; offset?: number };
  const result = await listProjects(ownerId, {
    status: query.status,
    limit: query.limit ?? 50,
    offset: query.offset ?? 0,
  });
  res.status(200).json(result);
}

export async function summary(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const stats = await getDashboardSummary(ownerId);
  res.status(200).json({ summary: stats });
}

export async function getById(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const project = await getProjectById(projectId, ownerId);
  res.status(200).json({ project });
}

export async function workspace(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const data = await getProjectWorkspace(projectId, ownerId);
  res.status(200).json({ workspace: data });
}

export async function syncWorkspace(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const result = await syncWorkspaceStages(projectId, ownerId, req.body);
  res.status(200).json(result);
}

export async function create(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const project = await createProject(ownerId, req.body);
  res.status(201).json({ project });
}

export async function update(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const project = await updateProject(projectId, ownerId, req.body);
  res.status(200).json({ project });
}

export async function archive(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const project = await archiveProject(projectId, ownerId);
  res.status(200).json({ project });
}

export async function duplicate(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const project = await duplicateProject(projectId, ownerId);
  res.status(201).json({ project });
}

export async function remove(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  await deleteProject(projectId, ownerId);
  res.status(204).end();
}
