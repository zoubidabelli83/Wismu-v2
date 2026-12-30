import { Router } from 'express';
import { z } from 'zod';
import { authenticate, getRequiredUserId } from '../middleware/auth.ts';
import { validateBody, validateParams } from '../middleware/validate.ts';
import {
  upsertPresenceProgress,
  upsertPresenceProgressSchema,
} from '../services/domainExtrasService.ts';
import {
  coachRequestSchema,
  getEnrichedPresenceModule,
  getPresenceHistory,
  getPresenceProgressSummary,
  listEnrichedPresenceModules,
  listPracticeAttempts,
  recordAttemptSchema,
  recordPracticeAttempt,
  requestPresenceCoaching,
  saveModuleProgressSchema,
  savePresenceModuleProgress,
} from '../services/presenceCoachingEngine.ts';
import {
  getVideoAnalysisArchitectureSpec,
  UnapprovedVideoAnalysisProvider,
} from '../services/presenceVideoAnalysisArchitecture.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';

const moduleKeyParamSchema = z.object({
  moduleKey: z
    .string()
    .trim()
    .regex(/^(t|p)-(0[1-9]|1[0-4])$/, 'Invalid WISMU PRESENCE module key (expected t-01..t-14 or p-01..p-14).'),
});

const parseOptionalPathway = (raw: unknown): 'teaching' | 'public-speaking' | undefined => {
  if (raw === 'teaching' || raw === 'public-speaking') return raw;
  return undefined;
};

export const presenceRouter = Router();
presenceRouter.use(...authenticate);

// Pathway overview with user progress metrics
presenceRouter.get(
  '/pathways',
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const summary = await getPresenceProgressSummary(userId);
    res.status(200).json({ pathways: summary.pathways });
  }),
);

// Enriched modules list (idempotently seeds PostgreSQL presence_modules)
presenceRouter.get(
  '/modules',
  asyncHandler(async (req, res) => {
    const pathway = parseOptionalPathway(req.query['pathway']);
    const modules = await listEnrichedPresenceModules(pathway);
    res.status(200).json({ modules });
  }),
);

// Single module with objectives, explanation, practical examples, exercise, reflections, progress & attempts
presenceRouter.get(
  '/modules/:moduleKey',
  validateParams(moduleKeyParamSchema),
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const moduleKey = String(req.params['moduleKey']);
    const detail = await getEnrichedPresenceModule(moduleKey, userId);
    res.status(200).json(detail);
  }),
);

// Full progress summary across both pathways
presenceRouter.get(
  '/progress',
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const summary = await getPresenceProgressSummary(userId);
    res.status(200).json({
      progress: summary.modules,
      pathways: summary.pathways,
    });
  }),
);

// Backward-compatible UUID-based progress upsert
presenceRouter.put(
  '/progress',
  validateBody(upsertPresenceProgressSchema),
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const item = await upsertPresenceProgress(userId, req.body);
    res.status(200).json({ item });
  }),
);

// Save full module coaching state (stages, checklist, notes, feedback, improvement goal)
presenceRouter.put(
  '/modules/:moduleKey/progress',
  validateParams(moduleKeyParamSchema),
  validateBody(saveModuleProgressSchema),
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const moduleKey = String(req.params['moduleKey']);
    const progress = await savePresenceModuleProgress(userId, moduleKey, req.body);
    res.status(200).json({ progress });
  }),
);

// Practice attempts for a module
presenceRouter.get(
  '/modules/:moduleKey/attempts',
  validateParams(moduleKeyParamSchema),
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const moduleKey = String(req.params['moduleKey']);
    const attempts = await listPracticeAttempts(userId, moduleKey);
    res.status(200).json({ attempts });
  }),
);

presenceRouter.post(
  '/modules/:moduleKey/attempts',
  validateParams(moduleKeyParamSchema),
  validateBody(recordAttemptSchema),
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const moduleKey = String(req.params['moduleKey']);
    const attempt = await recordPracticeAttempt(userId, moduleKey, req.body);
    res.status(201).json({ attempt });
  }),
);

// Gemini AI coaching feedback tailored to pathway, module exercise, and written reflection
presenceRouter.post(
  '/modules/:moduleKey/coach',
  validateParams(moduleKeyParamSchema),
  validateBody(coachRequestSchema),
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const moduleKey = String(req.params['moduleKey']);
    const coaching = await requestPresenceCoaching({
      userId,
      moduleKey,
      input: req.body,
    });
    res.status(200).json({ coaching });
  }),
);

// Unified progress & practice history across both pathways
presenceRouter.get(
  '/history',
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const pathway = parseOptionalPathway(req.query['pathway']);
    const history = await getPresenceHistory(userId, pathway);
    res.status(200).json({ history });
  }),
);

// Future video analysis architecture contract (explicitly disabled until approved)
presenceRouter.get(
  '/video-analysis/architecture',
  asyncHandler(async (_req, res) => {
    res.status(200).json({ architecture: getVideoAnalysisArchitectureSpec() });
  }),
);

presenceRouter.post(
  '/video-analysis/request',
  asyncHandler(async (req, res) => {
    const userId = getRequiredUserId(req);
    const provider = new UnapprovedVideoAnalysisProvider();
    await provider.analyze({
      ownerId: userId,
      moduleKey: String(req.body?.moduleKey ?? 't-01'),
      pathway: req.body?.pathway === 'public-speaking' ? 'public-speaking' : 'teaching',
      consent: {
        consentId: '',
        ownerId: userId,
        moduleKey: String(req.body?.moduleKey ?? 't-01'),
        explicitlyAccepted: false,
        acceptedAt: '',
        purposeScope: 'observable-delivery-coaching',
        retentionDays: 30,
        allowsThirdPartySharing: false,
        revokedAt: null,
      },
      storageKey: '',
      durationSeconds: 0,
    });
    res.status(501).end();
  }),
);
