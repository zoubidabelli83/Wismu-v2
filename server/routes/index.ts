import { Router } from 'express';
import { aiRouter } from './aiRoutes.ts';
import { authRouter, profileRouter } from './authRoutes.ts';
import { designEngineRouter } from './designEngineRoutes.ts';
import {
  aiInteractionsRouter,
  registerProjectExtraRoutes,
} from './domainExtrasRoutes.ts';
import { exportRouter } from './exportRoutes.ts';
import { fileRouter } from './fileRoutes.ts';
import { presenceRouter } from './presenceRoutes.ts';
import { progressRouter } from './progressRoutes.ts';
import { projectRouter } from './projectRoutes.ts';
import { qualityAssuranceRouter } from './qualityAssuranceRoutes.ts';
import { resourceGenerationRouter } from './resourceGenerationRoutes.ts';

registerProjectExtraRoutes(projectRouter);

export const apiV1Router = Router();

apiV1Router.use('/auth', authRouter);
apiV1Router.use('/profile', profileRouter);
apiV1Router.use('/projects', projectRouter);
apiV1Router.use('/design-engine', designEngineRouter);
apiV1Router.use('/resource-studio', resourceGenerationRouter);
apiV1Router.use('/qa', qualityAssuranceRouter);
apiV1Router.use('/ai', aiRouter);
apiV1Router.use('/ai/interactions', aiInteractionsRouter);
apiV1Router.use('/presence', presenceRouter);
apiV1Router.use('/progress', progressRouter);
apiV1Router.use('/files', fileRouter);
apiV1Router.use('/exports', exportRouter);
