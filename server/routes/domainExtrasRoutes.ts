import { Router } from 'express';
import { z } from 'zod';
import { authenticate, getRequiredUserId } from '../middleware/auth.ts';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.ts';
import {
  createCourseModule,
  createCourseModuleSchema,
  createCourseSession,
  createCourseSessionSchema,
  createLearningContent,
  createLearningContentSchema,
  deleteCourseModule,
  deleteCourseSession,
  deleteLearningContent,
  getNeedsAnalysis,
  listCourseModules,
  listCourseSessions,
  listLearningContents,
  updateCourseModule,
  updateCourseModuleSchema,
  updateCourseSession,
  updateCourseSessionSchema,
  updateLearningContent,
  updateLearningContentSchema,
  upsertNeedsAnalysis,
  upsertNeedsAnalysisSchema,
} from '../services/courseDesignService.ts';
import {
  createQualityReport,
  createQualityReportSchema,
  listAiInteractions,
  listProjectVersions,
  listQualityReports,
} from '../services/domainExtrasService.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';
import { listAiRequestsQuerySchema } from '../validators/ai.ts';
import { positiveIntSchema, projectIdParamSchema } from '../validators/common.ts';

const projectModuleParamSchema = z.object({
  projectId: positiveIntSchema,
  moduleId: z.string().uuid('Invalid module ID.'),
});

const projectSessionParamSchema = z.object({
  projectId: positiveIntSchema,
  sessionId: z.string().uuid('Invalid session ID.'),
});

const projectContentParamSchema = z.object({
  projectId: positiveIntSchema,
  contentId: z.string().uuid('Invalid content ID.'),
});

export const aiInteractionsRouter = Router();
aiInteractionsRouter.use(...authenticate);
aiInteractionsRouter.get(
  '/',
  validateQuery(listAiRequestsQuerySchema),
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const query = (res.locals['query'] ?? {}) as { projectId?: number };
    const interactions = await listAiInteractions(userId, query.projectId);
    res.status(200).json({ interactions });
  }),
);

export function registerProjectExtraRoutes(projectRouter: Router): void {
  // Needs analysis
  projectRouter.get(
    '/:projectId/needs-analysis',
    validateParams(projectIdParamSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params['projectId']);
      const needsAnalysis = await getNeedsAnalysis(projectId, ownerId);
      res.status(200).json({ needsAnalysis });
    }),
  );

  projectRouter.put(
    '/:projectId/needs-analysis',
    validateParams(projectIdParamSchema),
    validateBody(upsertNeedsAnalysisSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params['projectId']);
      const needsAnalysis = await upsertNeedsAnalysis(projectId, ownerId, req.body);
      res.status(200).json({ needsAnalysis });
    }),
  );

  // Course modules
  projectRouter.get(
    '/:projectId/modules',
    validateParams(projectIdParamSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params['projectId']);
      const modules = await listCourseModules(projectId, ownerId);
      res.status(200).json({ modules });
    }),
  );

  projectRouter.post(
    '/:projectId/modules',
    validateParams(projectIdParamSchema),
    validateBody(createCourseModuleSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params['projectId']);
      const module = await createCourseModule(projectId, ownerId, req.body);
      res.status(201).json({ module });
    }),
  );

  projectRouter.patch(
    '/:projectId/modules/:moduleId',
    validateParams(projectModuleParamSchema),
    validateBody(updateCourseModuleSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params['projectId']);
      const moduleId = String(req.params['moduleId']);
      const module = await updateCourseModule(projectId, moduleId, ownerId, req.body);
      res.status(200).json({ module });
    }),
  );

  projectRouter.delete(
    '/:projectId/modules/:moduleId',
    validateParams(projectModuleParamSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params['projectId']);
      const moduleId = String(req.params['moduleId']);
      await deleteCourseModule(projectId, moduleId, ownerId);
      res.status(204).end();
    }),
  );

  // Course sessions
  projectRouter.get(
    '/:projectId/modules/:moduleId/sessions',
    validateParams(projectModuleParamSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params['projectId']);
      const moduleId = String(req.params['moduleId']);
      const sessions = await listCourseSessions(projectId, moduleId, ownerId);
      res.status(200).json({ sessions });
    }),
  );

  projectRouter.post(
    '/:projectId/modules/:moduleId/sessions',
    validateParams(projectModuleParamSchema),
    validateBody(createCourseSessionSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params['projectId']);
      const moduleId = String(req.params['moduleId']);
      const session = await createCourseSession(projectId, moduleId, ownerId, req.body);
      res.status(201).json({ session });
    }),
  );

  projectRouter.patch(
    '/:projectId/sessions/:sessionId',
    validateParams(projectSessionParamSchema),
    validateBody(updateCourseSessionSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params['projectId']);
      const sessionId = String(req.params['sessionId']);
      const session = await updateCourseSession(projectId, sessionId, ownerId, req.body);
      res.status(200).json({ session });
    }),
  );

  projectRouter.delete(
    '/:projectId/sessions/:sessionId',
    validateParams(projectSessionParamSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params['projectId']);
      const sessionId = String(req.params['sessionId']);
      await deleteCourseSession(projectId, sessionId, ownerId);
      res.status(204).end();
    }),
  );

  // Learning contents
  projectRouter.get(
    '/:projectId/sessions/:sessionId/contents',
    validateParams(projectSessionParamSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params['projectId']);
      const sessionId = String(req.params['sessionId']);
      const contents = await listLearningContents(projectId, sessionId, ownerId);
      res.status(200).json({ contents });
    }),
  );

  projectRouter.post(
    '/:projectId/sessions/:sessionId/contents',
    validateParams(projectSessionParamSchema),
    validateBody(createLearningContentSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params['projectId']);
      const sessionId = String(req.params['sessionId']);
      const content = await createLearningContent(projectId, sessionId, ownerId, req.body);
      res.status(201).json({ content });
    }),
  );

  projectRouter.patch(
    '/:projectId/contents/:contentId',
    validateParams(projectContentParamSchema),
    validateBody(updateLearningContentSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params['projectId']);
      const contentId = String(req.params['contentId']);
      const content = await updateLearningContent(projectId, contentId, ownerId, req.body);
      res.status(200).json({ content });
    }),
  );

  projectRouter.delete(
    '/:projectId/contents/:contentId',
    validateParams(projectContentParamSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params['projectId']);
      const contentId = String(req.params['contentId']);
      await deleteLearningContent(projectId, contentId, ownerId);
      res.status(204).end();
    }),
  );

  // Quality reports & Phase 10 project versions
  projectRouter.get(
    '/:projectId/quality-reports',
    validateParams(projectIdParamSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params['projectId']);
      const reports = await listQualityReports(projectId, ownerId);
      res.status(200).json({ reports });
    }),
  );

  projectRouter.post(
    '/:projectId/quality-reports',
    validateParams(projectIdParamSchema),
    validateBody(createQualityReportSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params['projectId']);
      const report = await createQualityReport(projectId, ownerId, req.body);
      res.status(201).json({ report });
    }),
  );

  projectRouter.get(
    '/:projectId/project-versions',
    validateParams(projectIdParamSchema),
    asyncHandler(async (req, res) => {
      const ownerId = getRequiredUserId(req);
      const projectId = Number(req.params['projectId']);
      const versions = await listProjectVersions(projectId, ownerId);
      res.status(200).json({ versions });
    }),
  );
}
