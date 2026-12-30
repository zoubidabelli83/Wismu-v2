import { Router } from 'express';
import { z } from 'zod';
import { authenticate, getRequiredUserId } from '../middleware/auth.ts';
import { validateBody, validateParams } from '../middleware/validate.ts';
import {
  auditCourseArchitecture,
  auditProjectObjectives,
  checkInstructionalAlignment,
  evaluateConceptAnalysis,
  evaluateNeedsAnalysis,
  recommendFrameworksAndMethods,
  saveApprovedConceptAnalysis,
  saveApprovedNeedsAnalysis,
  validateBloomObjective,
} from '../services/instructionalDesignEngine.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';
import { projectIdParamSchema } from '../validators/common.ts';

const conceptAnalysisSchema = z.object({
  learningProblem: z.string().max(4000).optional(),
  intendedTransformation: z.string().max(4000).optional(),
  subject: z.string().max(300).optional(),
  targetLearners: z.string().max(1000).optional(),
  learningContext: z.string().max(1500).optional(),
  deliveryConstraints: z.string().max(2000).optional(),
  evidenceOrTriggers: z.string().max(3000).optional(),
  scopeBoundaries: z.string().max(3000).optional(),
});

const needsAnalysisSchema = z.object({
  learnerProfile: z.string().max(4000).optional(),
  priorKnowledge: z.string().max(4000).optional(),
  learningGaps: z.string().max(4000).optional(),
  requiredCompetencies: z.string().max(4000).optional(),
  learningContext: z.string().max(4000).optional(),
  constraints: z.string().max(4000).optional(),
  availableResources: z.string().max(4000).optional(),
});

const validateObjectiveSchema = z.object({
  actionVerb: z.string().max(120).default(''),
  expectedPerformance: z.string().max(2000).default(''),
  domain: z.enum(['cognitive', 'affective', 'psychomotor']).optional(),
  conditions: z.string().max(1000).optional(),
  criteriaForSuccess: z.string().max(1000).optional(),
  language: z.enum(['en', 'fr', 'ar']).optional(),
});

const recommendMethodologySchema = z.object({
  objectiveFocus: z.enum(['foundation', 'application', 'synthesis']).optional(),
  learnerLevel: z.enum(['novice', 'intermediate', 'advanced']).optional(),
  contentNature: z.enum(['conceptual', 'procedural', 'applied']).optional(),
  deliveryFormat: z.enum(['face-to-face', 'online', 'blended']).optional(),
  contextConstraints: z.string().max(3000).optional(),
});

const alignmentCheckBodySchema = z.object({
  saveReport: z.boolean().optional().default(false),
});

export const designEngineRouter = Router();
designEngineRouter.use(...authenticate);

// Stateless Revised Bloom & vague-verb check (instant feedback in editor)
designEngineRouter.post(
  '/objectives/validate',
  validateBody(validateObjectiveSchema),
  asyncHandler(async (req, res) => {
    const result = validateBloomObjective(req.body);
    res.status(200).json({ validation: result });
  }),
);

// Module 1: Concept Analysis
designEngineRouter.post(
  '/projects/:projectId/concept-analysis/evaluate',
  validateParams(projectIdParamSchema),
  validateBody(conceptAnalysisSchema),
  asyncHandler(async (req, res) => {
    const evaluation = evaluateConceptAnalysis(req.body);
    res.status(200).json({ evaluation });
  }),
);

designEngineRouter.put(
  '/projects/:projectId/concept-analysis',
  validateParams(projectIdParamSchema),
  validateBody(conceptAnalysisSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const result = await saveApprovedConceptAnalysis(projectId, ownerId, req.body);
    res.status(200).json(result);
  }),
);

// Module 2: Needs Analysis
designEngineRouter.post(
  '/projects/:projectId/needs-analysis/evaluate',
  validateParams(projectIdParamSchema),
  validateBody(needsAnalysisSchema),
  asyncHandler(async (req, res) => {
    const evaluation = evaluateNeedsAnalysis(req.body);
    res.status(200).json({ evaluation });
  }),
);

designEngineRouter.put(
  '/projects/:projectId/needs-analysis',
  validateParams(projectIdParamSchema),
  validateBody(needsAnalysisSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const result = await saveApprovedNeedsAnalysis(projectId, ownerId, req.body);
    res.status(200).json(result);
  }),
);

// Module 3: Learning Objectives audit
designEngineRouter.get(
  '/projects/:projectId/objectives/audit',
  validateParams(projectIdParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const audit = await auditProjectObjectives(projectId, ownerId);
    res.status(200).json({ audit });
  }),
);

// Module 4: Course Architecture audit
designEngineRouter.get(
  '/projects/:projectId/architecture/audit',
  validateParams(projectIdParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const audit = await auditCourseArchitecture(projectId, ownerId);
    res.status(200).json({ audit });
  }),
);

// Module 5: Selective Methodology & Framework Recommendation
designEngineRouter.post(
  '/projects/:projectId/methodology/recommend',
  validateParams(projectIdParamSchema),
  validateBody(recommendMethodologySchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const recommendation = await recommendFrameworksAndMethods(projectId, ownerId, req.body);
    res.status(200).json({ recommendation });
  }),
);

// Module 6: Instructional Alignment Check
designEngineRouter.get(
  '/projects/:projectId/alignment/check',
  validateParams(projectIdParamSchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const alignment = await checkInstructionalAlignment(projectId, ownerId, { saveReport: false });
    res.status(200).json({ alignment });
  }),
);

designEngineRouter.post(
  '/projects/:projectId/alignment/check',
  validateParams(projectIdParamSchema),
  validateBody(alignmentCheckBodySchema),
  asyncHandler(async (req, res) => {
    const ownerId = getRequiredUserId(req);
    const projectId = Number(req.params['projectId']);
    const alignment = await checkInstructionalAlignment(projectId, ownerId, {
      saveReport: Boolean(req.body.saveReport),
    });
    res.status(200).json({ alignment });
  }),
);
