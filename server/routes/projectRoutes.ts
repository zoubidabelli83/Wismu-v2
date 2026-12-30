import { Router } from 'express';
import * as activityController from '../controllers/activityController.ts';
import * as architectureController from '../controllers/architectureController.ts';
import * as assessmentController from '../controllers/assessmentController.ts';
import * as contentController from '../controllers/contentController.ts';
import * as improvementController from '../controllers/improvementController.ts';
import * as methodologyController from '../controllers/methodologyController.ts';
import * as objectiveController from '../controllers/objectiveController.ts';
import * as projectController from '../controllers/projectController.ts';
import * as qualityController from '../controllers/qualityController.ts';
import * as resourceController from '../controllers/resourceController.ts';
import * as versionController from '../controllers/versionController.ts';
import { authenticate } from '../middleware/auth.ts';
import { generalUserRateLimit, heavyOpRateLimit } from '../middleware/rateLimit.ts';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';
import { createActivitySchema, updateActivitySchema } from '../validators/activities.ts';
import {
  createArchitectureItemSchema,
  updateArchitectureItemSchema,
} from '../validators/architecture.ts';
import { createAssessmentSchema, updateAssessmentSchema } from '../validators/assessments.ts';
import { projectChildIdParamSchema, projectIdParamSchema } from '../validators/common.ts';
import { createContentSectionSchema, updateContentSectionSchema } from '../validators/content.ts';
import {
  createImprovementSchema,
  updateImprovementSchema,
} from '../validators/improvements.ts';
import { upsertMethodologySchema } from '../validators/methodology.ts';
import { createObjectiveSchema, updateObjectiveSchema } from '../validators/objectives.ts';
import {
  createProjectSchema,
  listProjectsQuerySchema,
  syncWorkspaceSchema,
  updateProjectSchema,
} from '../validators/projects.ts';
import { upsertQualityReviewsSchema } from '../validators/quality.ts';
import { createResourceSchema, updateResourceSchema } from '../validators/resources.ts';
import { createVersionSchema } from '../validators/versions.ts';

export const projectRouter = Router();

projectRouter.use(...authenticate, generalUserRateLimit);

// Project collection & dashboard summary
projectRouter.get('/', validateQuery(listProjectsQuerySchema), asyncHandler(projectController.list));
projectRouter.get('/summary', asyncHandler(projectController.summary));
projectRouter.post('/', validateBody(createProjectSchema), asyncHandler(projectController.create));

// Single project CRUD
projectRouter.get(
  '/:projectId',
  validateParams(projectIdParamSchema),
  asyncHandler(projectController.getById),
);
projectRouter.patch(
  '/:projectId',
  validateParams(projectIdParamSchema),
  validateBody(updateProjectSchema),
  asyncHandler(projectController.update),
);
projectRouter.get(
  '/:projectId/workspace',
  validateParams(projectIdParamSchema),
  asyncHandler(projectController.workspace),
);
projectRouter.put(
  '/:projectId/workspace/sync',
  validateParams(projectIdParamSchema),
  validateBody(syncWorkspaceSchema),
  asyncHandler(projectController.syncWorkspace),
);
projectRouter.post(
  '/:projectId/archive',
  validateParams(projectIdParamSchema),
  asyncHandler(projectController.archive),
);
projectRouter.post(
  '/:projectId/duplicate',
  heavyOpRateLimit,
  validateParams(projectIdParamSchema),
  asyncHandler(projectController.duplicate),
);
projectRouter.delete(
  '/:projectId',
  validateParams(projectIdParamSchema),
  asyncHandler(projectController.remove),
);

// Course architecture
projectRouter.get(
  '/:projectId/architecture',
  validateParams(projectIdParamSchema),
  asyncHandler(architectureController.list),
);
projectRouter.post(
  '/:projectId/architecture',
  validateParams(projectIdParamSchema),
  validateBody(createArchitectureItemSchema),
  asyncHandler(architectureController.create),
);
projectRouter.patch(
  '/:projectId/architecture/:id',
  validateParams(projectChildIdParamSchema),
  validateBody(updateArchitectureItemSchema),
  asyncHandler(architectureController.update),
);
projectRouter.delete(
  '/:projectId/architecture/:id',
  validateParams(projectChildIdParamSchema),
  asyncHandler(architectureController.remove),
);

// Learning objectives
projectRouter.get(
  '/:projectId/objectives',
  validateParams(projectIdParamSchema),
  asyncHandler(objectiveController.list),
);
projectRouter.post(
  '/:projectId/objectives',
  validateParams(projectIdParamSchema),
  validateBody(createObjectiveSchema),
  asyncHandler(objectiveController.create),
);
projectRouter.patch(
  '/:projectId/objectives/:id',
  validateParams(projectChildIdParamSchema),
  validateBody(updateObjectiveSchema),
  asyncHandler(objectiveController.update),
);
projectRouter.delete(
  '/:projectId/objectives/:id',
  validateParams(projectChildIdParamSchema),
  asyncHandler(objectiveController.remove),
);

// Instructional methodology
projectRouter.get(
  '/:projectId/methodology',
  validateParams(projectIdParamSchema),
  asyncHandler(methodologyController.get),
);
projectRouter.put(
  '/:projectId/methodology',
  validateParams(projectIdParamSchema),
  validateBody(upsertMethodologySchema),
  asyncHandler(methodologyController.put),
);

// Learning content
projectRouter.get(
  '/:projectId/content',
  validateParams(projectIdParamSchema),
  asyncHandler(contentController.list),
);
projectRouter.post(
  '/:projectId/content',
  validateParams(projectIdParamSchema),
  validateBody(createContentSectionSchema),
  asyncHandler(contentController.create),
);
projectRouter.patch(
  '/:projectId/content/:id',
  validateParams(projectChildIdParamSchema),
  validateBody(updateContentSectionSchema),
  asyncHandler(contentController.update),
);
projectRouter.delete(
  '/:projectId/content/:id',
  validateParams(projectChildIdParamSchema),
  asyncHandler(contentController.remove),
);

// Learning activities
projectRouter.get(
  '/:projectId/activities',
  validateParams(projectIdParamSchema),
  asyncHandler(activityController.list),
);
projectRouter.post(
  '/:projectId/activities',
  validateParams(projectIdParamSchema),
  validateBody(createActivitySchema),
  asyncHandler(activityController.create),
);
projectRouter.patch(
  '/:projectId/activities/:id',
  validateParams(projectChildIdParamSchema),
  validateBody(updateActivitySchema),
  asyncHandler(activityController.update),
);
projectRouter.delete(
  '/:projectId/activities/:id',
  validateParams(projectChildIdParamSchema),
  asyncHandler(activityController.remove),
);

// Assessments
projectRouter.get(
  '/:projectId/assessments',
  validateParams(projectIdParamSchema),
  asyncHandler(assessmentController.list),
);
projectRouter.post(
  '/:projectId/assessments',
  validateParams(projectIdParamSchema),
  validateBody(createAssessmentSchema),
  asyncHandler(assessmentController.create),
);
projectRouter.patch(
  '/:projectId/assessments/:id',
  validateParams(projectChildIdParamSchema),
  validateBody(updateAssessmentSchema),
  asyncHandler(assessmentController.update),
);
projectRouter.delete(
  '/:projectId/assessments/:id',
  validateParams(projectChildIdParamSchema),
  asyncHandler(assessmentController.remove),
);

// Learning resources
projectRouter.get(
  '/:projectId/resources',
  validateParams(projectIdParamSchema),
  asyncHandler(resourceController.list),
);
projectRouter.get(
  '/:projectId/resources/:id',
  validateParams(projectChildIdParamSchema),
  asyncHandler(resourceController.getById),
);
projectRouter.post(
  '/:projectId/resources',
  validateParams(projectIdParamSchema),
  validateBody(createResourceSchema),
  asyncHandler(resourceController.create),
);
projectRouter.patch(
  '/:projectId/resources/:id',
  validateParams(projectChildIdParamSchema),
  validateBody(updateResourceSchema),
  asyncHandler(resourceController.update),
);
projectRouter.delete(
  '/:projectId/resources/:id',
  validateParams(projectChildIdParamSchema),
  asyncHandler(resourceController.remove),
);

// Quality assurance reviews
projectRouter.get(
  '/:projectId/quality',
  validateParams(projectIdParamSchema),
  asyncHandler(qualityController.list),
);
projectRouter.put(
  '/:projectId/quality',
  validateParams(projectIdParamSchema),
  validateBody(upsertQualityReviewsSchema),
  asyncHandler(qualityController.put),
);

// Feedback & improvement entries
projectRouter.get(
  '/:projectId/improvements',
  validateParams(projectIdParamSchema),
  asyncHandler(improvementController.list),
);
projectRouter.post(
  '/:projectId/improvements',
  validateParams(projectIdParamSchema),
  validateBody(createImprovementSchema),
  asyncHandler(improvementController.create),
);
projectRouter.patch(
  '/:projectId/improvements/:id',
  validateParams(projectChildIdParamSchema),
  validateBody(updateImprovementSchema),
  asyncHandler(improvementController.update),
);
projectRouter.delete(
  '/:projectId/improvements/:id',
  validateParams(projectChildIdParamSchema),
  asyncHandler(improvementController.remove),
);

// Version history snapshots
projectRouter.get(
  '/:projectId/versions',
  validateParams(projectIdParamSchema),
  asyncHandler(versionController.list),
);
projectRouter.get(
  '/:projectId/versions/:id',
  validateParams(projectChildIdParamSchema),
  asyncHandler(versionController.getById),
);
projectRouter.post(
  '/:projectId/versions',
  validateParams(projectIdParamSchema),
  validateBody(createVersionSchema),
  asyncHandler(versionController.create),
);
projectRouter.post(
  '/:projectId/versions/:id/restore',
  heavyOpRateLimit,
  validateParams(projectChildIdParamSchema),
  asyncHandler(versionController.restore),
);
