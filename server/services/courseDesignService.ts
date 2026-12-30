import { and, asc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db, handleDbError, schema } from '../database/client.ts';
import { notFound } from '../utils/errors.ts';
import { assertProjectOwner } from './projectService.ts';

// --- Validators ---
export const upsertNeedsAnalysisSchema = z
  .object({
    learnerProfile: z.string().trim().max(10000).optional(),
    priorKnowledge: z.string().trim().max(10000).optional(),
    learningGaps: z.string().trim().max(10000).optional(),
    learningContext: z.string().trim().max(10000).optional(),
    constraints: z.string().trim().max(10000).optional(),
    availableResources: z.string().trim().max(10000).optional(),
  })
  .strict();

export const createCourseModuleSchema = z
  .object({
    title: z.string().trim().min(1, 'Module title is required.').max(240),
    description: z.string().trim().max(10000).optional(),
    sequenceOrder: z.number().int().min(0).max(10000).optional(),
    estimatedDurationMinutes: z.number().int().min(0).max(100000).optional(),
  })
  .strict();

export const updateCourseModuleSchema = createCourseModuleSchema.partial().strict();

export const createCourseSessionSchema = z
  .object({
    title: z.string().trim().min(1, 'Session title is required.').max(240),
    description: z.string().trim().max(10000).optional(),
    learningOutcomes: z.array(z.string().trim().min(1).max(500)).max(50).optional(),
    durationMinutes: z.number().int().min(0).max(10000).optional(),
    sequenceOrder: z.number().int().min(0).max(10000).optional(),
  })
  .strict();

export const updateCourseSessionSchema = createCourseSessionSchema.partial().strict();

export const createLearningContentSchema = z
  .object({
    title: z.string().trim().min(1, 'Content title is required.').max(240),
    contentType: z
      .enum([
        'explanation',
        'example',
        'case-study',
        'summary',
        'reading',
        'media-script',
        'exercise',
        'other',
      ])
      .optional(),
    contentBody: z.string().trim().max(50000).optional(),
    sequenceOrder: z.number().int().min(0).max(10000).optional(),
  })
  .strict();

export const updateLearningContentSchema = createLearningContentSchema.partial().strict();

// --- Needs Analysis ---
export async function getNeedsAnalysis(projectId: number, ownerId: number) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [row] = await db
      .select()
      .from(schema.needsAnalyses)
      .where(
        and(
          eq(schema.needsAnalyses.projectId, projectId),
          eq(schema.needsAnalyses.ownerId, ownerId),
        ),
      )
      .limit(1);
    return row ?? null;
  } catch (err) {
    handleDbError('courseDesignService.getNeedsAnalysis', err);
  }
}

export async function upsertNeedsAnalysis(
  projectId: number,
  ownerId: number,
  input: z.infer<typeof upsertNeedsAnalysisSchema>,
) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [row] = await db
      .insert(schema.needsAnalyses)
      .values({
        projectId,
        ownerId,
        learnerProfile: input.learnerProfile ?? '',
        priorKnowledge: input.priorKnowledge ?? '',
        learningGaps: input.learningGaps ?? '',
        learningContext: input.learningContext ?? '',
        constraints: input.constraints ?? '',
        availableResources: input.availableResources ?? '',
      })
      .onConflictDoUpdate({
        target: schema.needsAnalyses.projectId,
        set: {
          ...(input.learnerProfile !== undefined ? { learnerProfile: input.learnerProfile } : {}),
          ...(input.priorKnowledge !== undefined ? { priorKnowledge: input.priorKnowledge } : {}),
          ...(input.learningGaps !== undefined ? { learningGaps: input.learningGaps } : {}),
          ...(input.learningContext !== undefined
            ? { learningContext: input.learningContext }
            : {}),
          ...(input.constraints !== undefined ? { constraints: input.constraints } : {}),
          ...(input.availableResources !== undefined
            ? { availableResources: input.availableResources }
            : {}),
          updatedAt: new Date(),
        },
      })
      .returning();
    if (!row) throw new Error('Needs analysis upsert returned no record.');
    return row;
  } catch (err) {
    handleDbError('courseDesignService.upsertNeedsAnalysis', err);
  }
}

// --- Ownership helpers for UUID children ---
async function assertModuleOwner(projectId: number, moduleId: string, ownerId: number) {
  const [mod] = await db
    .select()
    .from(schema.courseModules)
    .where(
      and(
        eq(schema.courseModules.id, moduleId),
        eq(schema.courseModules.projectId, projectId),
        eq(schema.courseModules.ownerId, ownerId),
      ),
    )
    .limit(1);
  if (!mod) throw notFound('Course module not found.');
  return mod;
}

async function assertSessionOwner(projectId: number, sessionId: string, ownerId: number) {
  const [session] = await db
    .select()
    .from(schema.courseSessions)
    .where(
      and(
        eq(schema.courseSessions.id, sessionId),
        eq(schema.courseSessions.projectId, projectId),
        eq(schema.courseSessions.ownerId, ownerId),
      ),
    )
    .limit(1);
  if (!session) throw notFound('Course session not found.');
  return session;
}

// --- Course Modules ---
export async function listCourseModules(projectId: number, ownerId: number) {
  await assertProjectOwner(projectId, ownerId);
  try {
    return await db
      .select()
      .from(schema.courseModules)
      .where(
        and(
          eq(schema.courseModules.projectId, projectId),
          eq(schema.courseModules.ownerId, ownerId),
        ),
      )
      .orderBy(asc(schema.courseModules.sequenceOrder), asc(schema.courseModules.createdAt));
  } catch (err) {
    handleDbError('courseDesignService.listCourseModules', err);
  }
}

export async function createCourseModule(
  projectId: number,
  ownerId: number,
  input: z.infer<typeof createCourseModuleSchema>,
) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [created] = await db
      .insert(schema.courseModules)
      .values({
        projectId,
        ownerId,
        title: input.title,
        description: input.description ?? '',
        sequenceOrder: input.sequenceOrder ?? 0,
        estimatedDurationMinutes: input.estimatedDurationMinutes ?? 0,
      })
      .returning();
    if (!created) throw new Error('Course module creation returned no record.');
    return created;
  } catch (err) {
    handleDbError('courseDesignService.createCourseModule', err);
  }
}

export async function updateCourseModule(
  projectId: number,
  moduleId: string,
  ownerId: number,
  input: z.infer<typeof updateCourseModuleSchema>,
) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [updated] = await db
      .update(schema.courseModules)
      .set({ ...input, updatedAt: new Date() })
      .where(
        and(
          eq(schema.courseModules.id, moduleId),
          eq(schema.courseModules.projectId, projectId),
          eq(schema.courseModules.ownerId, ownerId),
        ),
      )
      .returning();
    if (!updated) throw notFound('Course module not found.');
    return updated;
  } catch (err) {
    handleDbError('courseDesignService.updateCourseModule', err);
  }
}

export async function deleteCourseModule(projectId: number, moduleId: string, ownerId: number) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const deleted = await db
      .delete(schema.courseModules)
      .where(
        and(
          eq(schema.courseModules.id, moduleId),
          eq(schema.courseModules.projectId, projectId),
          eq(schema.courseModules.ownerId, ownerId),
        ),
      )
      .returning({ id: schema.courseModules.id });
    if (deleted.length === 0) throw notFound('Course module not found.');
  } catch (err) {
    handleDbError('courseDesignService.deleteCourseModule', err);
  }
}

// --- Course Sessions ---
export async function listCourseSessions(projectId: number, moduleId: string, ownerId: number) {
  await assertProjectOwner(projectId, ownerId);
  await assertModuleOwner(projectId, moduleId, ownerId);
  try {
    return await db
      .select()
      .from(schema.courseSessions)
      .where(
        and(
          eq(schema.courseSessions.moduleId, moduleId),
          eq(schema.courseSessions.projectId, projectId),
          eq(schema.courseSessions.ownerId, ownerId),
        ),
      )
      .orderBy(asc(schema.courseSessions.sequenceOrder), asc(schema.courseSessions.createdAt));
  } catch (err) {
    handleDbError('courseDesignService.listCourseSessions', err);
  }
}

export async function createCourseSession(
  projectId: number,
  moduleId: string,
  ownerId: number,
  input: z.infer<typeof createCourseSessionSchema>,
) {
  await assertProjectOwner(projectId, ownerId);
  await assertModuleOwner(projectId, moduleId, ownerId);
  try {
    const [created] = await db
      .insert(schema.courseSessions)
      .values({
        moduleId,
        projectId,
        ownerId,
        title: input.title,
        description: input.description ?? '',
        learningOutcomes: input.learningOutcomes ?? [],
        durationMinutes: input.durationMinutes ?? 0,
        sequenceOrder: input.sequenceOrder ?? 0,
      })
      .returning();
    if (!created) throw new Error('Course session creation returned no record.');
    return created;
  } catch (err) {
    handleDbError('courseDesignService.createCourseSession', err);
  }
}

export async function updateCourseSession(
  projectId: number,
  sessionId: string,
  ownerId: number,
  input: z.infer<typeof updateCourseSessionSchema>,
) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [updated] = await db
      .update(schema.courseSessions)
      .set({ ...input, updatedAt: new Date() })
      .where(
        and(
          eq(schema.courseSessions.id, sessionId),
          eq(schema.courseSessions.projectId, projectId),
          eq(schema.courseSessions.ownerId, ownerId),
        ),
      )
      .returning();
    if (!updated) throw notFound('Course session not found.');
    return updated;
  } catch (err) {
    handleDbError('courseDesignService.updateCourseSession', err);
  }
}

export async function deleteCourseSession(projectId: number, sessionId: string, ownerId: number) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const deleted = await db
      .delete(schema.courseSessions)
      .where(
        and(
          eq(schema.courseSessions.id, sessionId),
          eq(schema.courseSessions.projectId, projectId),
          eq(schema.courseSessions.ownerId, ownerId),
        ),
      )
      .returning({ id: schema.courseSessions.id });
    if (deleted.length === 0) throw notFound('Course session not found.');
  } catch (err) {
    handleDbError('courseDesignService.deleteCourseSession', err);
  }
}

// --- Learning Contents ---
export async function listLearningContents(projectId: number, sessionId: string, ownerId: number) {
  await assertProjectOwner(projectId, ownerId);
  await assertSessionOwner(projectId, sessionId, ownerId);
  try {
    return await db
      .select()
      .from(schema.learningContents)
      .where(
        and(
          eq(schema.learningContents.sessionId, sessionId),
          eq(schema.learningContents.projectId, projectId),
          eq(schema.learningContents.ownerId, ownerId),
        ),
      )
      .orderBy(asc(schema.learningContents.sequenceOrder), asc(schema.learningContents.createdAt));
  } catch (err) {
    handleDbError('courseDesignService.listLearningContents', err);
  }
}

export async function createLearningContent(
  projectId: number,
  sessionId: string,
  ownerId: number,
  input: z.infer<typeof createLearningContentSchema>,
) {
  await assertProjectOwner(projectId, ownerId);
  await assertSessionOwner(projectId, sessionId, ownerId);
  try {
    const [created] = await db
      .insert(schema.learningContents)
      .values({
        sessionId,
        projectId,
        ownerId,
        title: input.title,
        contentType: input.contentType ?? 'explanation',
        contentBody: input.contentBody ?? '',
        sequenceOrder: input.sequenceOrder ?? 0,
      })
      .returning();
    if (!created) throw new Error('Learning content creation returned no record.');
    return created;
  } catch (err) {
    handleDbError('courseDesignService.createLearningContent', err);
  }
}

export async function updateLearningContent(
  projectId: number,
  contentId: string,
  ownerId: number,
  input: z.infer<typeof updateLearningContentSchema>,
) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [updated] = await db
      .update(schema.learningContents)
      .set({ ...input, updatedAt: new Date() })
      .where(
        and(
          eq(schema.learningContents.id, contentId),
          eq(schema.learningContents.projectId, projectId),
          eq(schema.learningContents.ownerId, ownerId),
        ),
      )
      .returning();
    if (!updated) throw notFound('Learning content not found.');
    return updated;
  } catch (err) {
    handleDbError('courseDesignService.updateLearningContent', err);
  }
}

export async function deleteLearningContent(projectId: number, contentId: string, ownerId: number) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const deleted = await db
      .delete(schema.learningContents)
      .where(
        and(
          eq(schema.learningContents.id, contentId),
          eq(schema.learningContents.projectId, projectId),
          eq(schema.learningContents.ownerId, ownerId),
        ),
      )
      .returning({ id: schema.learningContents.id });
    if (deleted.length === 0) throw notFound('Learning content not found.');
  } catch (err) {
    handleDbError('courseDesignService.deleteLearningContent', err);
  }
}
