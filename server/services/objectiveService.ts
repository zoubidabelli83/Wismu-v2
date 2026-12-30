import { and, asc, eq } from 'drizzle-orm';
import { db, handleDbError, schema } from '../database/client.ts';
import { notFound } from '../utils/errors.ts';
import { assertProjectOwner } from './projectService.ts';

export type ObjectiveRecord = typeof schema.learningObjectives.$inferSelect;

export interface CreateObjectiveInput {
  domain?: string;
  actionVerb: string;
  expectedPerformance: string;
  conditions?: string;
  criteriaForSuccess?: string;
  statement?: string;
  sortOrder?: number;
}

export type UpdateObjectiveInput = Partial<CreateObjectiveInput>;

export async function listObjectives(projectId: number, ownerId: number): Promise<ObjectiveRecord[]> {
  await assertProjectOwner(projectId, ownerId);

  try {
    return await db
      .select()
      .from(schema.learningObjectives)
      .where(
        and(
          eq(schema.learningObjectives.projectId, projectId),
          eq(schema.learningObjectives.ownerId, ownerId),
        ),
      )
      .orderBy(asc(schema.learningObjectives.sortOrder), asc(schema.learningObjectives.id));
  } catch (err) {
    handleDbError('objectiveService.listObjectives', err);
  }
}

export async function createObjective(
  projectId: number,
  ownerId: number,
  input: CreateObjectiveInput,
): Promise<ObjectiveRecord> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const [created] = await db
      .insert(schema.learningObjectives)
      .values({
        projectId,
        ownerId,
        domain: input.domain ?? 'cognitive',
        actionVerb: input.actionVerb,
        expectedPerformance: input.expectedPerformance,
        conditions: input.conditions ?? '',
        criteriaForSuccess: input.criteriaForSuccess ?? '',
        statement: input.statement ?? '',
        sortOrder: input.sortOrder ?? 0,
      })
      .returning();

    if (!created) throw new Error('Objective creation returned no record.');
    return created;
  } catch (err) {
    handleDbError('objectiveService.createObjective', err);
  }
}

export async function updateObjective(
  projectId: number,
  objectiveId: number,
  ownerId: number,
  input: UpdateObjectiveInput,
): Promise<ObjectiveRecord> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const [existing] = await db
      .select()
      .from(schema.learningObjectives)
      .where(
        and(
          eq(schema.learningObjectives.id, objectiveId),
          eq(schema.learningObjectives.projectId, projectId),
          eq(schema.learningObjectives.ownerId, ownerId),
        ),
      )
      .limit(1);

    if (!existing) throw notFound('Learning objective not found.');

    const [updated] = await db
      .update(schema.learningObjectives)
      .set({ ...input, updatedAt: new Date() })
      .where(
        and(
          eq(schema.learningObjectives.id, objectiveId),
          eq(schema.learningObjectives.projectId, projectId),
          eq(schema.learningObjectives.ownerId, ownerId),
        ),
      )
      .returning();

    if (!updated) throw notFound('Learning objective not found.');

    const prevText = `${existing.actionVerb} ${existing.expectedPerformance} ${existing.statement}`.trim();
    const newText = `${updated.actionVerb} ${updated.expectedPerformance} ${updated.statement}`.trim();
    if (prevText !== newText) {
      const { recordObjectiveChangeDependencies } = await import('./qualityAssuranceEngine.ts');
      await recordObjectiveChangeDependencies({
        projectId,
        ownerId,
        objectiveId,
        previousText: prevText,
        updatedText: newText,
        sessionId: updated.sessionId,
      });
    }

    return updated;
  } catch (err) {
    handleDbError('objectiveService.updateObjective', err);
  }
}

export async function deleteObjective(
  projectId: number,
  objectiveId: number,
  ownerId: number,
): Promise<void> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const deleted = await db
      .delete(schema.learningObjectives)
      .where(
        and(
          eq(schema.learningObjectives.id, objectiveId),
          eq(schema.learningObjectives.projectId, projectId),
          eq(schema.learningObjectives.ownerId, ownerId),
        ),
      )
      .returning({ id: schema.learningObjectives.id });

    if (deleted.length === 0) throw notFound('Learning objective not found.');
  } catch (err) {
    handleDbError('objectiveService.deleteObjective', err);
  }
}
