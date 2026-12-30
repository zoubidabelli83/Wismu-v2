import { and, eq } from 'drizzle-orm';
import { Router } from 'express';
import { z } from 'zod';
import { db, schema } from '../database/client.ts';
import { authenticate, getRequiredUserId } from '../middleware/auth.ts';
import { exportRateLimit, qaAnalysisRateLimit } from '../middleware/rateLimit.ts';
import { validateBody, validateParams } from '../middleware/validate.ts';
import { listQualityReports } from '../services/domainExtrasService.ts';
import { assertProjectOwner } from '../services/projectService.ts';
import {
  analyzeProjectQuality,
  formatQualityReportExport,
  listDependencyAlerts,
  resolveDependencyAlert,
} from '../services/qualityAssuranceEngine.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';
import { notFound } from '../utils/errors.ts';
import { positiveIntSchema, projectIdParamSchema } from '../validators/common.ts';

const reportParamSchema = z.object({
  projectId: positiveIntSchema,
  reportId: z.string().uuid('Invalid report ID.'),
});

const dependencyParamSchema = z.object({
  projectId: positiveIntSchema,
  entryId: positiveIntSchema,
});

const resolveDependencySchema = z.object({
  status: z.enum(['completed', 'in-progress', 'dismissed']),
  decision: z.string().max(1500).optional(),
});

export const qualityAssuranceRouter = Router();
qualityAssuranceRouter.use(...authenticate);

// Live 14-dimension QA preview (unsaved)
qualityAssuranceRouter.get(
  '/projects/:projectId/analyze',
  qaAnalysisRateLimit,
  validateParams(projectIdParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const report = await analyzeProjectQuality(projectId, ownerId, { saveReport: false });
    res.status(200).json({ report });
  }),
);

// Run 14-dimension QA and save structured report in PostgreSQL
qualityAssuranceRouter.post(
  '/projects/:projectId/reports',
  qaAnalysisRateLimit,
  validateParams(projectIdParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const report = await analyzeProjectQuality(projectId, ownerId, { saveReport: true });
    res.status(201).json({ report });
  }),
);

// List saved QA reports
qualityAssuranceRouter.get(
  '/projects/:projectId/reports',
  validateParams(projectIdParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const reports = await listQualityReports(projectId, ownerId);
    res.status(200).json({ reports });
  }),
);

// Export saved QA report (md | txt | json)
qualityAssuranceRouter.get(
  '/projects/:projectId/reports/:reportId/export',
  exportRateLimit,
  validateParams(reportParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const reportId = String(req.params['reportId']);
    await assertProjectOwner(projectId, ownerId);

    const [row] = await db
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

    if (!row) throw notFound('Quality report not found.');

    const rawFmt = String(req.query['format'] ?? 'md').toLowerCase();
    const format: 'md' | 'txt' | 'json' =
      rawFmt === 'txt' || rawFmt === 'json' ? rawFmt : 'md';
    const exported = formatQualityReportExport({ report: row, format });

    res.setHeader('Content-Type', exported.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${exported.filename}"`);
    res.status(200).send(exported.body);
  }),
);

// List dependency tracking alerts (flagged when approved objectives change)
qualityAssuranceRouter.get(
  '/projects/:projectId/dependencies',
  validateParams(projectIdParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const dependencies = await listDependencyAlerts(projectId, ownerId);
    res.status(200).json({ dependencies });
  }),
);

// Approve or dismiss a dependency review item (never auto-modifies linked records)
qualityAssuranceRouter.post(
  '/projects/:projectId/dependencies/:entryId/resolve',
  validateParams(dependencyParamSchema),
  validateBody(resolveDependencySchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const entryId = Number(req.params['entryId']);
    const dependency = await resolveDependencyAlert(projectId, entryId, ownerId, req.body);
    res.status(200).json({ dependency });
  }),
);
