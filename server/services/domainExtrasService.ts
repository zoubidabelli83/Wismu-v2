import { and, asc, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db, handleDbError, schema } from '../database/client.ts';
import { notFound } from '../utils/errors.ts';
import { assertProjectOwner } from './projectService.ts';

// --- Quality Reports ---
export const createQualityReportSchema = z
  .object({
    alignmentScore: z.number().int().min(0).max(100),
    findings: z.array(z.record(z.string(), z.unknown())).max(100).optional(),
    recommendations: z.array(z.record(z.string(), z.unknown())).max(100).optional(),
  })
  .strict();

export async function listQualityReports(projectId: number, ownerId: number) {
  await assertProjectOwner(projectId, ownerId);
  try {
    return await db
      .select()
      .from(schema.qualityReports)
      .where(
        and(
          eq(schema.qualityReports.projectId, projectId),
          eq(schema.qualityReports.ownerId, ownerId),
        ),
      )
      .orderBy(desc(schema.qualityReports.createdAt));
  } catch (err) {
    handleDbError('isolationExtras.listQualityReports', err);
  }
}

export async function createQualityReport(
  projectId: number,
  ownerId: number,
  input: z.infer<typeof createQualityReportSchema>,
) {
  await assertProjectOwner(projectId, ownerId);
  try {
    const [created] = await db
      .insert(schema.qualityReports)
      .values({
        projectId,
        ownerId,
        alignmentScore: input.alignmentScore,
        findings: input.findings ?? [],
        recommendations: input.recommendations ?? [],
      })
      .returning();
    if (!created) throw new Error('Quality report creation returned no record.');
    return created;
  } catch (err) {
    handleDbError('isolationExtras.createQualityReport', err);
  }
}

// --- Project Versions (UUID table) ---
export async function listProjectVersions(projectId: number, ownerId: number) {
  await assertProjectOwner(projectId, ownerId);
  try {
    return await db
      .select({
        id: schema.projectVersions.id,
        projectId: schema.projectVersions.projectId,
        versionNumber: schema.projectVersions.versionNumber,
        changeDescription: schema.projectVersions.changeDescription,
        createdAt: schema.projectVersions.createdAt,
        updatedAt: schema.projectVersions.updatedAt,
      })
      .from(schema.projectVersions)
      .where(
        and(
          eq(schema.projectVersions.projectId, projectId),
          eq(schema.projectVersions.ownerId, ownerId),
        ),
      )
      .orderBy(desc(schema.projectVersions.versionNumber));
  } catch (err) {
    handleDbError('isolationExtras.listProjectVersions', err);
  }
}

// --- AI Interactions History ---
export async function listAiInteractions(ownerId: number, projectId?: number) {
  if (projectId !== undefined) {
    await assertProjectOwner(projectId, ownerId);
  }
  try {
    const whereClause =
      projectId !== undefined
        ? and(
            eq(schema.aiInteractions.userId, ownerId),
            eq(schema.aiInteractions.projectId, projectId),
          )
        : eq(schema.aiInteractions.userId, ownerId);

    return await db
      .select()
      .from(schema.aiInteractions)
      .where(whereClause)
      .orderBy(desc(schema.aiInteractions.createdAt))
      .limit(50);
  } catch (err) {
    handleDbError('isolationExtras.listAiInteractions', err);
  }
}

// --- WISMU PRESENCE Modules & Progress ---
export const upsertPresenceProgressSchema = z
  .object({
    moduleId: z.string().uuid('Module ID must be a valid UUID.'),
    completionStatus: z.enum(['not-started', 'in-progress', 'completed']).optional(),
    practiceNotes: z.string().trim().max(10000).optional(),
    feedback: z.string().trim().max(10000).optional(),
  })
  .strict();

export async function listPresenceModules() {
  try {
    return await db
      .select()
      .from(schema.presenceModules)
      .orderBy(asc(schema.presenceModules.pathway), asc(schema.presenceModules.sequenceOrder));
  } catch (err) {
    handleDbError('isolationExtras.listPresenceModules', err);
  }
}

export async function listPresenceProgress(userId: number) {
  try {
    return await db
      .select()
      .from(schema.presenceProgress)
      .where(eq(schema.presenceProgress.userId, userId))
      .orderBy(desc(schema.presenceProgress.updatedAt));
  } catch (err) {
    handleDbError('isolationExtras.listPresenceProgress', err);
  }
}

export async function upsertPresenceProgress(
  userId: number,
  input: z.infer<typeof upsertPresenceProgressSchema>,
) {
  try {
    const [mod] = await db
      .select({ id: schema.presenceModules.id })
      .from(schema.presenceModules)
      .where(eq(schema.presenceModules.id, input.moduleId))
      .limit(1);

    if (!mod) throw notFound('WISMU PRESENCE module not found.');

    const [row] = await db
      .insert(schema.presenceProgress)
      .values({
        userId,
        moduleId: input.moduleId,
        completionStatus: input.completionStatus ?? 'not-started',
        practiceNotes: input.practiceNotes ?? '',
        feedback: input.feedback ?? '',
      })
      .onConflictDoUpdate({
        target: [schema.presenceProgress.userId, schema.presenceProgress.moduleId],
        set: {
          ...(input.completionStatus !== undefined
            ? { completionStatus: input.completionStatus }
            : {}),
          ...(input.practiceNotes !== undefined ? { practiceNotes: input.practiceNotes } : {}),
          ...(input.feedback !== undefined ? { feedback: input.feedback } : {}),
          updatedAt: new Date(),
        },
      })
      .returning();

    if (!row) throw new Error('PRESENCE progress upsert returned no record.');
    return row;
  } catch (err) {
    handleDbError('isolationExtras.upsertPresenceProgress', err);
  }
}
