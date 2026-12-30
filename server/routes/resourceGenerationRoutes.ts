import { Router } from 'express';
import { z } from 'zod';
import { authenticate, getRequiredUserId } from '../middleware/auth.ts';
import { exportRateLimit } from '../middleware/rateLimit.ts';
import { validateBody, validateParams } from '../middleware/validate.ts';
import {
  acceptAndSaveResource,
  acceptResourceSchema,
  createRevisionSchema,
  generateLearningResourceProposal,
  generateResourceRequestSchema,
  listResourceHistory,
  RESOURCE_TYPE_CATALOG,
  restoreResourceVersion,
  saveResourceRevision,
} from '../services/resourceGenerationService.ts';
import { buildContentDisposition } from '../services/gcsStorageService.ts';
import { getResourceById } from '../services/resourceService.ts';
import { formatResourceForExport, type ExportFormat } from '../services/resourceStorageService.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';
import { positiveIntSchema, projectIdParamSchema } from '../validators/common.ts';

const projectResourceParamSchema = z.object({
  projectId: positiveIntSchema,
  resourceId: positiveIntSchema,
});

const restoreResourceParamSchema = z.object({
  projectId: positiveIntSchema,
  resourceId: positiveIntSchema,
  versionNumber: positiveIntSchema,
});

export const resourceGenerationRouter = Router();
resourceGenerationRouter.use(...authenticate);

// List all 15 supported resource types
resourceGenerationRouter.get(
  '/types',
  asyncHandler(async (_req, res) => {
    res.status(200).json({ types: RESOURCE_TYPE_CATALOG });
  }),
);

// Generate unapproved AI resource proposal (NEVER overwrites approved resources)
resourceGenerationRouter.post(
  '/projects/:projectId/generate',
  validateParams(projectIdParamSchema),
  validateBody(generateResourceRequestSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const proposal = await generateLearningResourceProposal(projectId, ownerId, req.body);
    res.status(200).json({ proposal });
  }),
);

// Accept & save approved resource into PostgreSQL + file storage + v1 history
resourceGenerationRouter.post(
  '/projects/:projectId/resources/accept',
  validateParams(projectIdParamSchema),
  validateBody(acceptResourceSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const resource = await acceptAndSaveResource(projectId, ownerId, req.body);
    res.status(201).json({ resource });
  }),
);

// Save a new versioned revision without losing previous versions
resourceGenerationRouter.post(
  '/projects/:projectId/resources/:resourceId/revisions',
  validateParams(projectResourceParamSchema),
  validateBody(createRevisionSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const resourceId = Number(req.params['resourceId']);
    const resource = await saveResourceRevision(projectId, resourceId, ownerId, req.body);
    res.status(200).json({ resource });
  }),
);

// List version history for a specific resource
resourceGenerationRouter.get(
  '/projects/:projectId/resources/:resourceId/history',
  validateParams(projectResourceParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const resourceId = Number(req.params['resourceId']);
    const history = await listResourceHistory(projectId, resourceId, ownerId);
    res.status(200).json({ history });
  }),
);

// Safely restore a previous resource version as a new latest revision
resourceGenerationRouter.post(
  '/projects/:projectId/resources/:resourceId/restore/:versionNumber',
  validateParams(restoreResourceParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const resourceId = Number(req.params['resourceId']);
    const versionNumber = Number(req.params['versionNumber']);
    const resource = await restoreResourceVersion(projectId, resourceId, versionNumber, ownerId);
    res.status(200).json({ resource });
  }),
);

// Owner-verified export download (md | txt | json)
resourceGenerationRouter.get(
  '/projects/:projectId/resources/:resourceId/export',
  exportRateLimit,
  validateParams(projectResourceParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const resourceId = Number(req.params['resourceId']);
    const rawFormat = String(req.query['format'] ?? 'md').toLowerCase();
    const format: ExportFormat =
      rawFormat === 'txt' || rawFormat === 'json' ? rawFormat : 'md';

    const resource = await getResourceById(projectId, resourceId, ownerId);
    const exported = formatResourceForExport({ resource, format });

    res.setHeader('Content-Type', exported.mimeType);
    res.setHeader('Content-Disposition', buildContentDisposition(exported.filename));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, no-store');
    res.status(200).send(exported.body);
  }),
);
