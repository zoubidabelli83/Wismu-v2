import { randomUUID } from 'node:crypto';
import { and, asc, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { ALL_PRESENCE_MODULES } from '../../src/data/presencePublicSpeakingModules.ts';
import type {
  CoachingStageId,
  PresenceModule,
  PresencePathwayId,
} from '../../src/types/presence.ts';
import { db, handleDbError, schema } from '../database/client.ts';
import { AppError, badRequest, notFound } from '../utils/errors.ts';
import { getAiConfig } from './ai/aiConfig.ts';
import { AIErrorHandler } from './ai/AIErrorHandler.ts';
import { AIUsageManager } from './ai/AIUsageManager.ts';
import { GeminiClient } from './ai/GeminiClient.ts';

export const COACHING_CYCLE: CoachingStageId[] = [
  'learn',
  'observe',
  'practise',
  'feedback',
  'improve',
];

export const PATHWAY_METADATA: Record<
  PresencePathwayId,
  { id: PresencePathwayId; code: string; name: string; focus: string }
> = {
  teaching: {
    id: 'teaching',
    code: 'Pathway A',
    name: 'Teaching & Pedagogical Delivery',
    focus:
      'Classroom presence, trainer positioning, eye contact, facial expression, explanatory gestures, voice and intonation, rhythm and pauses, instructions, explanation and demonstration, questioning techniques, interaction, and storytelling in teaching.',
  },
  'public-speaking': {
    id: 'public-speaking',
    code: 'Pathway B',
    name: 'Public Speaking & Persuasive Communication',
    focus:
      'Speech structure, speaker confidence, persuasive communication, gestures and body language, audience engagement, voice projection, storytelling, conferences, business pitches, negotiation, handling objections, difficult questions, and stage anxiety.',
  },
};

export interface EnrichedPresenceModule {
  id: string; // PostgreSQL UUID
  moduleKey: string; // t-01..t-14 | p-01..p-14
  pathway: PresencePathwayId;
  sequenceOrder: number;
  title: string;
  subtitle: string;
  learningObjectives: string[];
  explanation: string;
  practicalExamples: {
    appropriateUse: string[];
    inappropriateUse: string[];
    demonstrationCue: PresenceModule['demonstrationCue'];
  };
  practiceExercise: PresenceModule['practiceActivity'];
  reflectionQuestions: string[];
  selfAssessment: string[];
  coachingCycle: CoachingStageId[];
}

export interface PresenceModuleState {
  moduleId: string;
  moduleKey: string;
  pathway: PresencePathwayId;
  completionStatus: 'not-started' | 'in-progress' | 'completed';
  completedStages: CoachingStageId[];
  checkedAssessment: Record<string, boolean>;
  practiceNotes: string;
  feedbackNote: string;
  improvementGoal: string;
  percentComplete: number;
  updatedAt: string | null;
}

export interface PresenceAttemptRecord {
  id: number;
  moduleKey: string;
  pathway: PresencePathwayId;
  exerciseTitle: string;
  reflection: string;
  checkedCount: number;
  totalChecks: number;
  improvementGoal: string;
  aiFeedback: PresenceCoachFeedback | null;
  createdAt: string;
}

export interface PresenceCoachFeedback {
  pathway: PresencePathwayId;
  moduleKey: string;
  focusArea: string;
  feedbackSummary: string;
  observableStrengths: string[];
  personalisedFeedback: string;
  improvementRecommendations: Array<{
    area: string;
    recommendation: string;
    observableCue: string;
  }>;
  reflectionPrompts: string[];
  practicePrompt: string;
  ethicalGuardrailNote: string;
}

const CATALOG_MAP = new Map<string, PresenceModule>();
for (const mod of [...ALL_PRESENCE_MODULES.teaching, ...ALL_PRESENCE_MODULES['public-speaking']]) {
  CATALOG_MAP.set(mod.id, mod);
}

let seedPromise: Promise<void> | null = null;
let seededUuidByKey = new Map<string, string>();
let seededKeyByUuid = new Map<string, string>();

function buildReflectionQuestions(mod: PresenceModule): string[] {
  const firstObj = mod.learningObjectives[0] ?? mod.title;
  return [
    `During "${mod.practiceActivity.title}", which specific observable behaviour did you execute consistently?`,
    `Reflecting on "${mod.practiceActivity.observablePrompt}", where did you notice a gap between your intention and what a listener could actually observe?`,
    `Which single measurable adjustment will you test in your next repetition to strengthen: ${firstObj.toLowerCase()}?`,
  ];
}

function enrichModule(mod: PresenceModule, uuid: string): EnrichedPresenceModule {
  return {
    id: uuid,
    moduleKey: mod.id,
    pathway: mod.pathway,
    sequenceOrder: mod.number,
    title: mod.title,
    subtitle: mod.subtitle,
    learningObjectives: mod.learningObjectives,
    explanation: mod.explanation,
    practicalExamples: {
      appropriateUse: mod.appropriateUse,
      inappropriateUse: mod.inappropriateUse,
      demonstrationCue: mod.demonstrationCue,
    },
    practiceExercise: mod.practiceActivity,
    reflectionQuestions: buildReflectionQuestions(mod),
    selfAssessment: mod.selfAssessment,
    coachingCycle: [...COACHING_CYCLE],
  };
}

/**
 * Idempotently seeds all 28 canonical WISMU PRESENCE modules into PostgreSQL
 * `presence_modules` and caches their UUID <-> moduleKey mapping.
 */
export async function ensurePresenceModulesSeeded(): Promise<void> {
  if (seededUuidByKey.size >= CATALOG_MAP.size) return;

  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        const all = [...ALL_PRESENCE_MODULES.teaching, ...ALL_PRESENCE_MODULES['public-speaking']];
        for (const mod of all) {
          await db
            .insert(schema.presenceModules)
            .values({
              moduleKey: mod.id,
              pathway: mod.pathway,
              title: mod.title,
              description: mod.subtitle,
              learningObjectives: mod.learningObjectives,
              sequenceOrder: mod.number,
            })
            .onConflictDoUpdate({
              target: schema.presenceModules.moduleKey,
              set: {
                pathway: mod.pathway,
                title: mod.title,
                description: mod.subtitle,
                learningObjectives: mod.learningObjectives,
                sequenceOrder: mod.number,
                updatedAt: new Date(),
              },
            });
        }

        const rows = await db
          .select({ id: schema.presenceModules.id, moduleKey: schema.presenceModules.moduleKey })
          .from(schema.presenceModules);

        const nextByKey = new Map<string, string>();
        const nextByUuid = new Map<string, string>();
        for (const row of rows) {
          nextByKey.set(row.moduleKey, row.id);
          nextByUuid.set(row.id, row.moduleKey);
        }
        seededUuidByKey = nextByKey;
        seededKeyByUuid = nextByUuid;
      } catch (err) {
        seedPromise = null;
        handleDbError('presenceCoachingEngine.ensurePresenceModulesSeeded', err);
      }
    })();
  }

  await seedPromise;
}

export function resolveStaticModule(moduleKey: string): PresenceModule {
  const mod = CATALOG_MAP.get(moduleKey);
  if (!mod) throw notFound(`WISMU PRESENCE module "${moduleKey}" not found.`);
  return mod;
}

function computeProgressPercent(
  mod: PresenceModule,
  completedStages: string[],
  checklistState: Record<string, boolean>,
): { percent: number; status: 'not-started' | 'in-progress' | 'completed' } {
  const totalUnits = COACHING_CYCLE.length + mod.selfAssessment.length;
  const doneStages = completedStages.filter((s) =>
    COACHING_CYCLE.includes(s as CoachingStageId),
  ).length;
  const doneChecks = Object.values(checklistState).filter(Boolean).length;
  const percent = totalUnits <= 0 ? 0 : Math.min(100, Math.round(((doneStages + doneChecks) / totalUnits) * 100));

  let status: 'not-started' | 'in-progress' | 'completed' = 'not-started';
  if (percent >= 100 || doneStages >= COACHING_CYCLE.length) {
    status = 'completed';
  } else if (percent > 0 || doneStages > 0 || doneChecks > 0) {
    status = 'in-progress';
  }

  return { percent, status };
}

export async function listEnrichedPresenceModules(
  pathway?: PresencePathwayId,
): Promise<EnrichedPresenceModule[]> {
  await ensurePresenceModulesSeeded();
  const list = pathway
    ? ALL_PRESENCE_MODULES[pathway]
    : [...ALL_PRESENCE_MODULES.teaching, ...ALL_PRESENCE_MODULES['public-speaking']];

  return list.map((mod) => {
    const uuid = seededUuidByKey.get(mod.id);
    if (!uuid) throw new Error(`Missing seeded UUID for presence module ${mod.id}`);
    return enrichModule(mod, uuid);
  });
}

function parseAttemptRow(row: typeof schema.userProgress.$inferSelect): PresenceAttemptRecord | null {
  const parts = row.itemKey.split(':');
  const moduleKey = parts[0] ?? '';
  const mod = CATALOG_MAP.get(moduleKey);
  if (!mod) return null;

  let aiFeedback: PresenceCoachFeedback | null = null;
  if (row.feedbackNote) {
    try {
      const parsed = JSON.parse(row.feedbackNote) as PresenceCoachFeedback;
      if (parsed && typeof parsed.feedbackSummary === 'string') {
        aiFeedback = parsed;
      }
    } catch {
      // Plain-text feedback fallback stored directly without error
    }
  }

  const checkedCount = Object.values(row.checklistState ?? {}).filter(Boolean).length;
  return {
    id: row.id,
    moduleKey,
    pathway: mod.pathway,
    exerciseTitle: mod.practiceActivity.title,
    reflection: row.practiceNotes,
    checkedCount,
    totalChecks: mod.selfAssessment.length,
    improvementGoal: row.improvementGoal,
    aiFeedback,
    createdAt: row.updatedAt.toISOString(),
  };
}

export async function listPracticeAttempts(
  userId: number,
  moduleKey?: string,
): Promise<PresenceAttemptRecord[]> {
  try {
    const rows = await db
      .select()
      .from(schema.userProgress)
      .where(
        and(
          eq(schema.userProgress.ownerId, userId),
          eq(schema.userProgress.domain, 'presence-attempt'),
        ),
      )
      .orderBy(desc(schema.userProgress.updatedAt));

    const results: PresenceAttemptRecord[] = [];
    for (const row of rows) {
      const parsed = parseAttemptRow(row);
      if (!parsed) continue;
      if (moduleKey && parsed.moduleKey !== moduleKey) continue;
      results.push(parsed);
    }
    return results;
  } catch (err) {
    handleDbError('presenceCoachingEngine.listPracticeAttempts', err);
  }
}

export async function getPresenceProgressSummary(userId: number): Promise<{
  modules: PresenceModuleState[];
  pathways: Record<
    PresencePathwayId,
    {
      id: PresencePathwayId;
      code: string;
      name: string;
      totalModules: number;
      completedModules: number;
      inProgressModules: number;
      averagePercent: number;
      practiceAttempts: number;
    }
  >;
}> {
  await ensurePresenceModulesSeeded();

  try {
    const [progressRows, detailRows, attemptRows] = await Promise.all([
      db
        .select()
        .from(schema.presenceProgress)
        .where(eq(schema.presenceProgress.userId, userId)),
      db
        .select()
        .from(schema.userProgress)
        .where(
          and(
            eq(schema.userProgress.ownerId, userId),
            eq(schema.userProgress.domain, 'presence-module'),
          ),
        ),
      db
        .select()
        .from(schema.userProgress)
        .where(
          and(
            eq(schema.userProgress.ownerId, userId),
            eq(schema.userProgress.domain, 'presence-attempt'),
          ),
        ),
    ]);

    const uuidRowMap = new Map<string, typeof schema.presenceProgress.$inferSelect>();
    for (const r of progressRows) uuidRowMap.set(r.moduleId, r);

    const detailMap = new Map<string, typeof schema.userProgress.$inferSelect>();
    for (const r of detailRows) detailMap.set(r.itemKey, r);

    const attemptCountByPathway: Record<PresencePathwayId, number> = {
      teaching: 0,
      'public-speaking': 0,
    };
    for (const a of attemptRows) {
      const key = a.itemKey.split(':')[0] ?? '';
      const mod = CATALOG_MAP.get(key);
      if (mod) attemptCountByPathway[mod.pathway] += 1;
    }

    const modules: PresenceModuleState[] = [];
    const buildStats = (pathway: PresencePathwayId) => {
      const list = ALL_PRESENCE_MODULES[pathway];
      let completed = 0;
      let inProgress = 0;
      let sumPct = 0;

      for (const mod of list) {
        const uuid = seededUuidByKey.get(mod.id) ?? '';
        const pRow = uuid ? uuidRowMap.get(uuid) : undefined;
        const dRow = detailMap.get(mod.id);
        const completedStages = (dRow?.completedStages ?? []) as CoachingStageId[];
        const checkedAssessment = dRow?.checklistState ?? {};
        const computed = computeProgressPercent(mod, completedStages, checkedAssessment);

        const completionStatus =
          dRow !== undefined
            ? computed.status
            : ((pRow?.completionStatus ?? 'not-started') as
                | 'not-started'
                | 'in-progress'
                | 'completed');
        const percentComplete =
          dRow !== undefined
            ? computed.percent
            : completionStatus === 'completed'
              ? 100
              : 0;

        if (completionStatus === 'completed') completed += 1;
        else if (completionStatus === 'in-progress') inProgress += 1;
        sumPct += percentComplete;

        modules.push({
          moduleId: uuid,
          moduleKey: mod.id,
          pathway,
          completionStatus,
          completedStages,
          checkedAssessment,
          practiceNotes: dRow?.practiceNotes ?? pRow?.practiceNotes ?? '',
          feedbackNote: dRow?.feedbackNote ?? pRow?.feedback ?? '',
          improvementGoal: dRow?.improvementGoal ?? '',
          percentComplete,
          updatedAt: (dRow?.updatedAt ?? pRow?.updatedAt)?.toISOString() ?? null,
        });
      }

      return {
        id: pathway,
        code: PATHWAY_METADATA[pathway].code,
        name: PATHWAY_METADATA[pathway].name,
        totalModules: list.length,
        completedModules: completed,
        inProgressModules: inProgress,
        averagePercent: list.length > 0 ? Math.round(sumPct / list.length) : 0,
        practiceAttempts: attemptCountByPathway[pathway],
      };
    };

    const teachingStats = buildStats('teaching');
    const speakingStats = buildStats('public-speaking');

    return {
      modules,
      pathways: {
        teaching: teachingStats,
        'public-speaking': speakingStats,
      },
    };
  } catch (err) {
    handleDbError('presenceCoachingEngine.getPresenceProgressSummary', err);
  }
}

export async function getEnrichedPresenceModule(moduleKey: string, userId: number) {
  await ensurePresenceModulesSeeded();
  const mod = resolveStaticModule(moduleKey);
  const uuid = seededUuidByKey.get(mod.id);
  if (!uuid) throw notFound(`WISMU PRESENCE module "${moduleKey}" not found.`);

  const [summary, attempts] = await Promise.all([
    getPresenceProgressSummary(userId),
    listPracticeAttempts(userId, moduleKey),
  ]);

  const progress = summary.modules.find((m) => m.moduleKey === moduleKey) ?? {
    moduleId: uuid,
    moduleKey,
    pathway: mod.pathway,
    completionStatus: 'not-started' as const,
    completedStages: [] as CoachingStageId[],
    checkedAssessment: {},
    practiceNotes: '',
    feedbackNote: '',
    improvementGoal: '',
    percentComplete: 0,
    updatedAt: null,
  };

  return {
    module: enrichModule(mod, uuid),
    progress,
    attempts,
    latestFeedback: attempts.find((a) => a.aiFeedback)?.aiFeedback ?? null,
  };
}

export const saveModuleProgressSchema = z
  .object({
    completedStages: z
      .array(z.enum(['learn', 'observe', 'practise', 'feedback', 'improve']))
      .max(5)
      .optional(),
    checkedAssessment: z.record(z.string(), z.boolean()).optional(),
    practiceNotes: z.string().max(10000).optional(),
    feedbackNote: z.string().max(10000).optional(),
    improvementGoal: z.string().max(2000).optional(),
  })
  .strict();

export async function savePresenceModuleProgress(
  userId: number,
  moduleKey: string,
  input: z.infer<typeof saveModuleProgressSchema>,
): Promise<PresenceModuleState> {
  await ensurePresenceModulesSeeded();
  const mod = resolveStaticModule(moduleKey);
  const uuid = seededUuidByKey.get(mod.id);
  if (!uuid) throw notFound(`WISMU PRESENCE module "${moduleKey}" not found.`);

  try {
    const [existing] = await db
      .select()
      .from(schema.userProgress)
      .where(
        and(
          eq(schema.userProgress.ownerId, userId),
          eq(schema.userProgress.domain, 'presence-module'),
          eq(schema.userProgress.itemKey, moduleKey),
        ),
      )
      .limit(1);

    const nextStages = (input.completedStages ??
      existing?.completedStages ??
      []) as CoachingStageId[];
    const uniqueStages = Array.from(new Set(nextStages));
    const nextChecklist = input.checkedAssessment ?? existing?.checklistState ?? {};
    const nextNotes = input.practiceNotes ?? existing?.practiceNotes ?? '';
    const nextFeedback = input.feedbackNote ?? existing?.feedbackNote ?? '';
    const nextGoal = input.improvementGoal ?? existing?.improvementGoal ?? '';

    const { percent, status } = computeProgressPercent(mod, uniqueStages, nextChecklist);
    const effectiveStatus: 'not-started' | 'in-progress' | 'completed' =
      status === 'not-started' && (nextNotes.trim() || nextGoal.trim()) ? 'in-progress' : status;

    const [savedDetail] = await db
      .insert(schema.userProgress)
      .values({
        ownerId: userId,
        projectId: null,
        domain: 'presence-module',
        itemKey: moduleKey,
        completedStages: uniqueStages,
        checklistState: nextChecklist,
        practiceNotes: nextNotes,
        feedbackNote: nextFeedback,
        improvementGoal: nextGoal,
        percentComplete: percent,
      })
      .onConflictDoUpdate({
        target: [
          schema.userProgress.ownerId,
          schema.userProgress.domain,
          schema.userProgress.itemKey,
        ],
        set: {
          completedStages: uniqueStages,
          checklistState: nextChecklist,
          practiceNotes: nextNotes,
          feedbackNote: nextFeedback,
          improvementGoal: nextGoal,
          percentComplete: percent,
          updatedAt: new Date(),
        },
      })
      .returning();

    await db
      .insert(schema.presenceProgress)
      .values({
        userId,
        moduleId: uuid,
        completionStatus: effectiveStatus,
        practiceNotes: nextNotes,
        feedback: nextFeedback,
      })
      .onConflictDoUpdate({
        target: [schema.presenceProgress.userId, schema.presenceProgress.moduleId],
        set: {
          completionStatus: effectiveStatus,
          practiceNotes: nextNotes,
          feedback: nextFeedback,
          updatedAt: new Date(),
        },
      });

    return {
      moduleId: uuid,
      moduleKey,
      pathway: mod.pathway,
      completionStatus: effectiveStatus,
      completedStages: uniqueStages,
      checkedAssessment: nextChecklist,
      practiceNotes: nextNotes,
      feedbackNote: nextFeedback,
      improvementGoal: nextGoal,
      percentComplete: percent,
      updatedAt: savedDetail?.updatedAt.toISOString() ?? new Date().toISOString(),
    };
  } catch (err) {
    handleDbError('presenceCoachingEngine.savePresenceModuleProgress', err);
  }
}

export const recordAttemptSchema = z
  .object({
    reflection: z.string().trim().min(5, 'Please write a brief reflection on your practice attempt.').max(6000),
    checkedAssessment: z.record(z.string(), z.boolean()).optional(),
    improvementGoal: z.string().trim().max(1500).optional(),
  })
  .strict();

export async function recordPracticeAttempt(
  userId: number,
  moduleKey: string,
  input: z.infer<typeof recordAttemptSchema>,
  aiFeedback?: PresenceCoachFeedback | null,
): Promise<PresenceAttemptRecord> {
  await ensurePresenceModulesSeeded();
  const mod = resolveStaticModule(moduleKey);
  const itemKey = `${moduleKey}:${Date.now()}:${randomUUID().slice(0, 8)}`;

  try {
    const checklist = input.checkedAssessment ?? {};
    const { percent } = computeProgressPercent(mod, ['practise'], checklist);

    const [row] = await db
      .insert(schema.userProgress)
      .values({
        ownerId: userId,
        projectId: null,
        domain: 'presence-attempt',
        itemKey,
        completedStages: aiFeedback ? ['practise', 'feedback'] : ['practise'],
        checklistState: checklist,
        practiceNotes: input.reflection,
        feedbackNote: aiFeedback ? JSON.stringify(aiFeedback) : '',
        improvementGoal: input.improvementGoal ?? '',
        percentComplete: percent,
      })
      .returning();

    if (!row) throw new Error('Practice attempt insert returned no record.');

    // Reflect latest notes / goal / feedback on module progress without losing checked stages
    const [existing] = await db
      .select()
      .from(schema.userProgress)
      .where(
        and(
          eq(schema.userProgress.ownerId, userId),
          eq(schema.userProgress.domain, 'presence-module'),
          eq(schema.userProgress.itemKey, moduleKey),
        ),
      )
      .limit(1);

    const nextStages = new Set<CoachingStageId>(
      ((existing?.completedStages ?? []) as CoachingStageId[]),
    );
    nextStages.add('practise');
    if (aiFeedback) nextStages.add('feedback');

    await savePresenceModuleProgress(userId, moduleKey, {
      completedStages: Array.from(nextStages),
      checkedAssessment: input.checkedAssessment ?? existing?.checklistState ?? {},
      practiceNotes: input.reflection,
      ...(aiFeedback ? { feedbackNote: aiFeedback.feedbackSummary } : {}),
      ...(input.improvementGoal !== undefined
        ? { improvementGoal: input.improvementGoal }
        : existing?.improvementGoal
          ? { improvementGoal: existing.improvementGoal }
          : {}),
    });

    const parsed = parseAttemptRow(row);
    if (!parsed) throw new Error('Failed to parse inserted practice attempt.');
    return parsed;
  } catch (err) {
    handleDbError('presenceCoachingEngine.recordPracticeAttempt', err);
  }
}

export async function getPresenceHistory(userId: number, pathway?: PresencePathwayId) {
  await ensurePresenceModulesSeeded();

  const [summary, attempts, interactions] = await Promise.all([
    getPresenceProgressSummary(userId),
    listPracticeAttempts(userId),
    db
      .select({
        id: schema.aiInteractions.id,
        status: schema.aiInteractions.status,
        model: schema.aiInteractions.model,
        requestSummary: schema.aiInteractions.requestSummary,
        responseSummary: schema.aiInteractions.responseSummary,
        createdAt: schema.aiInteractions.createdAt,
      })
      .from(schema.aiInteractions)
      .where(
        and(
          eq(schema.aiInteractions.userId, userId),
          eq(schema.aiInteractions.studio, 'presence'),
        ),
      )
      .orderBy(desc(schema.aiInteractions.createdAt))
      .limit(30),
  ]);

  const filteredModules = pathway
    ? summary.modules.filter((m) => m.pathway === pathway)
    : summary.modules;
  const filteredAttempts = pathway
    ? attempts.filter((a) => a.pathway === pathway)
    : attempts;

  return {
    pathways: summary.pathways,
    completedModules: filteredModules.filter((m) => m.completionStatus === 'completed'),
    inProgressModules: filteredModules.filter((m) => m.completionStatus === 'in-progress'),
    practiceAttempts: filteredAttempts,
    coachingInteractions: interactions,
  };
}

// =============================================================================
// GEMINI AI COACHING (strictly observable behaviours; never infers psychology)
// =============================================================================

export const coachRequestSchema = z
  .object({
    reflection: z
      .string()
      .trim()
      .min(10, 'Please describe your practice attempt and reflection (at least 10 characters).')
      .max(5000),
    language: z.enum(['en', 'fr', 'ar']).optional(),
    checkedAssessment: z.record(z.string(), z.boolean()).optional(),
    improvementGoal: z.string().trim().max(1500).optional(),
    contextNote: z.string().trim().max(1500).optional(),
  })
  .strict();

const coachOutputZodSchema = z.object({
  feedbackSummary: z.string().min(1),
  observableStrengths: z.array(z.string().min(1)).min(1),
  personalisedFeedback: z.string().min(1),
  improvementRecommendations: z
    .array(
      z.object({
        area: z.string().min(1),
        recommendation: z.string().min(1),
        observableCue: z.string().min(1),
      }),
    )
    .min(1),
  reflectionPrompts: z.array(z.string().min(1)).min(1),
  practicePrompt: z.string().min(1),
});

const COACH_JSON_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    feedbackSummary: { type: 'string' },
    observableStrengths: { type: 'array', items: { type: 'string' } },
    personalisedFeedback: { type: 'string' },
    improvementRecommendations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          area: { type: 'string' },
          recommendation: { type: 'string' },
          observableCue: { type: 'string' },
        },
        required: ['area', 'recommendation', 'observableCue'],
      },
    },
    reflectionPrompts: { type: 'array', items: { type: 'string' } },
    practicePrompt: { type: 'string' },
  },
  required: [
    'feedbackSummary',
    'observableStrengths',
    'personalisedFeedback',
    'improvementRecommendations',
    'reflectionPrompts',
    'practicePrompt',
  ],
};

const LANGUAGE_NAME: Record<'en' | 'fr' | 'ar', string> = {
  en: 'English',
  fr: 'French',
  ar: 'Arabic',
};

const ETHICAL_GUARDRAIL_NOTE =
  'Feedback focuses strictly on observable communication behaviours (structure, pacing, pauses, vocal clarity, positioning, eye-contact distribution, gesture purposefulness, and question phrasing). It does not infer honesty, personality, or hidden emotional states.';

export async function requestPresenceCoaching(params: {
  userId: number;
  moduleKey: string;
  input: z.infer<typeof coachRequestSchema>;
}) {
  await ensurePresenceModulesSeeded();
  const mod = resolveStaticModule(params.moduleKey);
  const config = getAiConfig();
  const language = params.input.language ?? 'en';
  const pathwayMeta = PATHWAY_METADATA[mod.pathway];

  if (!pathwayMeta) throw badRequest('Invalid coaching pathway.');

  // 1. Enforce rate limits in PostgreSQL
  await AIUsageManager.assertWithinLimits(params.userId);

  // 2. Audit log pending AI coaching call
  const tracking = await AIUsageManager.startInteraction({
    ownerId: params.userId,
    projectId: null,
    task: 'presence-coaching',
    studio: 'presence',
    model: config.model,
    promptSummary: `[${mod.pathway}/${mod.id}] ${mod.title}: ${params.input.reflection.slice(0, 120)}`,
  });

  try {
    const checkedItems = mod.selfAssessment.map((item, idx) => ({
      statement: item,
      checked: Boolean(params.input.checkedAssessment?.[String(idx)]),
    }));

    const systemInstruction = [
      'You are WISMU PRESENCE, a Presentation, Communication & Performance Coach grounded in the coaching cycle: Learn → Observe → Practise → Receive Feedback → Improve.',
      `Write all feedback in ${LANGUAGE_NAME[language]}.`,
      'Keep every field concise and practical: feedbackSummary (1-2 sentences), personalisedFeedback (2-3 sentences), observableStrengths (2 short bullets), improvementRecommendations (2-3 targeted items with concrete observable cues), reflectionPrompts (2 short questions), practicePrompt (1 next micro-drill).',
      'Ethical rules (mandatory):',
      '- Comment ONLY on observable communication behaviours (speaking pace, pauses, eye-contact distribution, posture anchors, explanatory gestures, instruction sequencing, question phrasing, evidence-backed responses).',
      '- NEVER infer honesty, deception, personality traits, morality, mental health, or hidden emotional states from gestures or descriptions.',
      '- Respond strictly as JSON matching the provided schema.',
    ].join('\n');

    const userInput = JSON.stringify({
      pathway: pathwayMeta.name,
      module: `${mod.id}: ${mod.title}`,
      objectives: mod.learningObjectives.slice(0, 3),
      exercise: `${mod.practiceActivity.title} — ${mod.practiceActivity.observablePrompt}`,
      selfAssessment: checkedItems,
      reflection: params.input.reflection,
      goal: params.input.improvementGoal ?? '',
      context: params.input.contextNote ?? '',
    });

    const result = await GeminiClient.generate({
      systemInstruction,
      input: userInput,
      jsonSchema: COACH_JSON_SCHEMA,
      thinkingLevel: 'minimal',
      task: 'presence-coaching',
    });

    let cleaned = result.text.trim();
    const fence = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (fence?.[1]) cleaned = fence[1].trim();

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(cleaned);
    } catch {
      throw new AppError(
        502,
        'AI_INVALID_JSON',
        'Coaching feedback response was not valid JSON. Please retry.',
      );
    }

    const validated = coachOutputZodSchema.safeParse(parsedJson);
    if (!validated.success) {
      throw new AppError(
        502,
        'AI_INVALID_RESPONSE',
        'Coaching feedback response was incomplete. Please retry.',
      );
    }

    const feedback: PresenceCoachFeedback = {
      pathway: mod.pathway,
      moduleKey: mod.id,
      focusArea: mod.title,
      feedbackSummary: validated.data.feedbackSummary,
      observableStrengths: validated.data.observableStrengths,
      personalisedFeedback: validated.data.personalisedFeedback,
      improvementRecommendations: validated.data.improvementRecommendations,
      reflectionPrompts: validated.data.reflectionPrompts,
      practicePrompt: validated.data.practicePrompt,
      ethicalGuardrailNote: ETHICAL_GUARDRAIL_NOTE,
    };

    // 3. Persist practice attempt + personalised feedback + improvement goal
    const suggestedGoal =
      params.input.improvementGoal?.trim() ||
      feedback.improvementRecommendations[0]?.recommendation ||
      '';

    const attempt = await recordPracticeAttempt(
      params.userId,
      mod.id,
      {
        reflection: params.input.reflection,
        checkedAssessment: params.input.checkedAssessment,
        improvementGoal: suggestedGoal,
      },
      feedback,
    );

    await AIUsageManager.finishInteraction({
      ownerId: params.userId,
      requestId: tracking.requestId,
      interactionUuid: tracking.interactionUuid,
      status: 'completed',
      responseSummary: `PRESENCE coaching [${mod.pathway}/${mod.id}] completed in ${result.latencyMs}ms`,
    });

    return {
      interactionId: tracking.interactionUuid,
      model: result.model,
      latencyMs: result.latencyMs,
      feedback,
      attempt,
    };
  } catch (err) {
    const appError = AIErrorHandler.handle(err, { task: 'presence-coaching', model: config.model });
    await AIUsageManager.finishInteraction({
      ownerId: params.userId,
      requestId: tracking.requestId,
      interactionUuid: tracking.interactionUuid,
      status: appError.code === 'AI_NOT_CONFIGURED' ? 'unavailable' : 'failed',
      responseSummary: appError.code,
    });
    throw appError;
  }
}

export async function listLegacyPresenceModules() {
  await ensurePresenceModulesSeeded();
  return db
    .select()
    .from(schema.presenceModules)
    .orderBy(asc(schema.presenceModules.pathway), asc(schema.presenceModules.sequenceOrder));
}
