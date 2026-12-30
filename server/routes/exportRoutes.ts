import { and, eq } from 'drizzle-orm';
import { Router, type Response } from 'express';
import { z } from 'zod';
import { db, schema } from '../database/client.ts';
import { authenticate, getRequiredUserId } from '../middleware/auth.ts';
import { exportRateLimit } from '../middleware/rateLimit.ts';
import { validateParams, validateQuery } from '../middleware/validate.ts';
import {
  buildLearningResourceDocument,
  buildProjectBlueprintDocument,
  buildQualityReportDocument,
  generateExportedDocument,
  type ExportedDocument,
} from '../services/export/index.ts';
import { assertProjectOwner, getProjectWorkspace } from '../services/projectService.ts';
import { getResourceById } from '../services/resourceService.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';
import { notFound } from '../utils/errors.ts';
import { positiveIntSchema, projectIdParamSchema } from '../validators/common.ts';

const exportQuerySchema = z.object({
  format: z.enum(['pdf', 'docx']),
  orientation: z.enum(['portrait', 'landscape']).optional(),
  language: z.enum(['en', 'fr', 'ar']).optional(),
});

const resourceExportParamSchema = z.object({
  projectId: positiveIntSchema,
  resourceId: positiveIntSchema,
});

const qualityReportExportParamSchema = z.object({
  projectId: positiveIntSchema,
  reportId: z.string().uuid('Invalid report ID.'),
});

function sendExportedDocument(res: Response, exported: ExportedDocument): void {
  res.setHeader('Content-Type', exported.mimeType);
  res.setHeader('Content-Disposition', exported.contentDisposition);
  res.setHeader('Content-Length', String(exported.buffer.byteLength));
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, no-store');
  res.status(200).send(exported.buffer);
}

export const exportRouter = Router();

// All export endpoints require Firebase auth (with Phase 23A revocation check) and Phase 23B export rate limiting
exportRouter.use(...authenticate, exportRateLimit);

// 1. Project Blueprint export (PDF / DOCX)
exportRouter.get(
  '/projects/:projectId/blueprint',
  validateParams(projectIdParamSchema),
  validateQuery(exportQuerySchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const query = (res.locals['query'] ?? {}) as z.infer<typeof exportQuerySchema>;

    const workspace = await getProjectWorkspace(projectId, ownerId);
    const docModel = buildProjectBlueprintDocument(workspace, {
      language: query.language,
      author: req.appUser?.fullName || undefined,
    });
    const exported = await generateExportedDocument(docModel, query.format, {
      orientation: query.orientation,
    });
    sendExportedDocument(res, exported);
  }),
);

// 2. Generated / Saved Learning Resource export (PDF / DOCX)
exportRouter.get(
  '/projects/:projectId/resources/:resourceId',
  validateParams(resourceExportParamSchema),
  validateQuery(exportQuerySchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const resourceId = Number(req.params['resourceId']);
    const query = (res.locals['query'] ?? {}) as z.infer<typeof exportQuerySchema>;

    const project = await assertProjectOwner(projectId, ownerId);
    const resource = await getResourceById(projectId, resourceId, ownerId);
    const docModel = buildLearningResourceDocument(resource, project.title, {
      language: query.language,
      author: req.appUser?.fullName || undefined,
    });
    const exported = await generateExportedDocument(docModel, query.format, {
      orientation: query.orientation,
    });
    sendExportedDocument(res, exported);
  }),
);

// 3. Quality Assurance Report export (PDF / DOCX)
exportRouter.get(
  '/projects/:projectId/quality-reports/:reportId',
  validateParams(qualityReportExportParamSchema),
  validateQuery(exportQuerySchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const reportId = String(req.params['reportId']);
    const query = (res.locals['query'] ?? {}) as z.infer<typeof exportQuerySchema>;

    const project = await assertProjectOwner(projectId, ownerId);
    const [report] = await db
      .select()
      .from(schema.qualityReports)
      .where(
        and(
          eq(schema.qualityReports.id, reportId),
          eq(schema.qualityReports.projectId, projectId),
          eq(schema.qualityReports.ownerId, ownerId),
        ),
      )
      .limit(1);

    if (!report) throw notFound('Quality report not found.');

    const docModel = buildQualityReportDocument(report, project.title, {
      language: query.language,
      author: req.appUser?.fullName || undefined,
    });
    const exported = await generateExportedDocument(docModel, query.format, {
      orientation: query.orientation,
    });
    sendExportedDocument(res, exported);
  }),
);
