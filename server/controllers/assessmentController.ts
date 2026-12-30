import type { Request, Response } from 'express';
import { getRequiredUserId } from '../middleware/auth.ts';
import {
  createAssessment,
  deleteAssessment,
  listAssessments,
  updateAssessment,
} from '../services/assessmentService.ts';

export async function list(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const assessments = await listAssessments(projectId, ownerId);
  res.status(200).json({ assessments });
}

export async function create(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const assessment = await createAssessment(projectId, ownerId, req.body);
  res.status(201).json({ assessment });
}

export async function update(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const id = Number(req.params['id']);
  const assessment = await updateAssessment(projectId, id, ownerId, req.body);
  res.status(200).json({ assessment });
}

export async function remove(req: Request, res: Response): Promise<void> {
  const ownerId = getRequiredUserId(req);
  const projectId = Number(req.params['projectId']);
  const id = Number(req.params['id']);
  await deleteAssessment(projectId, id, ownerId);
  res.status(204).end();
}
