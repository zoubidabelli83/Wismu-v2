import { Router } from 'express';
import * as authController from '../controllers/authController.ts';
import { authenticate } from '../middleware/auth.ts';
import { authUserRateLimit } from '../middleware/rateLimit.ts';
import { validateBody } from '../middleware/validate.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';
import { updateProfileSchema, upsertPreferencesSchema } from '../validators/profile.ts';

export const authRouter = Router();
authRouter.use(...authenticate, authUserRateLimit);
authRouter.get('/me', asyncHandler(authController.getMe));

export const profileRouter = Router();
profileRouter.use(...authenticate, authUserRateLimit);
profileRouter.get('/', asyncHandler(authController.getProfile));
profileRouter.patch('/', validateBody(updateProfileSchema), asyncHandler(authController.patchProfile));
profileRouter.get('/preferences', asyncHandler(authController.getPreferences));
profileRouter.put(
  '/preferences',
  validateBody(upsertPreferencesSchema),
  asyncHandler(authController.putPreferences),
);
