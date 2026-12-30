import { Router } from 'express';
import * as progressController from '../controllers/progressController.ts';
import { authenticate } from '../middleware/auth.ts';
import { validateBody, validateQuery } from '../middleware/validate.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';
import { listProgressQuerySchema, upsertProgressSchema } from '../validators/progress.ts';

export const progressRouter = Router();

progressRouter.use(...authenticate);
progressRouter.get('/', validateQuery(listProgressQuerySchema), asyncHandler(progressController.list));
progressRouter.put('/', validateBody(upsertProgressSchema), asyncHandler(progressController.put));
