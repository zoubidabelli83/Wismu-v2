import type { Request, Response } from 'express';
import { getRequiredUserId } from '../middleware/auth.ts';
import {
  getUserPreferences,
  getUserProfile,
  upsertUserPreferences,
  updateUserProfile,
} from '../services/userService.ts';

export async function getMe(req: Request, res: Response): Promise<void> {
  const userId = getRequiredUserId(req);
  const [profile, preferences] = await Promise.all([
    getUserProfile(userId),
    getUserPreferences(userId),
  ]);
  res.status(200).json({
    user: profile,
    preferences,
    auth: {
      uid: req.user?.uid,
      emailVerified: req.user?.emailVerified ?? false,
    },
  });
}

export async function getProfile(req: Request, res: Response): Promise<void> {
  const userId = getRequiredUserId(req);
  const profile = await getUserProfile(userId);
  res.status(200).json({ profile });
}

export async function patchProfile(req: Request, res: Response): Promise<void> {
  const userId = getRequiredUserId(req);
  const profile = await updateUserProfile(userId, req.body);
  res.status(200).json({ profile });
}

export async function getPreferences(req: Request, res: Response): Promise<void> {
  const userId = getRequiredUserId(req);
  const preferences = await getUserPreferences(userId);
  res.status(200).json({ preferences });
}

export async function putPreferences(req: Request, res: Response): Promise<void> {
  const userId = getRequiredUserId(req);
  const preferences = await upsertUserPreferences(userId, req.body);
  res.status(200).json({ preferences });
}
