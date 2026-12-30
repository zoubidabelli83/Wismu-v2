import { and, desc, eq } from 'drizzle-orm';
import { db, handleDbError, schema } from '../database/client.ts';
import { notFound } from '../utils/errors.ts';
import { assertProjectOwner } from './projectService.ts';

export type ImprovementEntryRecord = typeof schema.improvementEntries.$inferSelect;

export interface CreateImprovementInput {
  entryType?: string;
  source?: string;
  title: string;
  targetArea?: string;
  priority?: string;
  status?: string;
  observation?: string;
  reflection?: string;
  decision?: string;
}

export type UpdateImprovementInput = Partial<CreateImprovementInput>;

export async function listImprovements(
  projectId: number,
  ownerId: number,
): Promise<ImprovementEntryRecord[]> {
  await assertProjectOwner(projectId, ownerId);

  try {
    return await db
      .select()
      .from(schema.improvementEntries)
      .where(
        and(
          eq(schema.improvementEntries.projectId, projectId),
          eq(schema.improvementEntries.ownerId, ownerId),
        ),
      )
      .orderBy(desc(schema.improvementEntries.updatedAt));
  } catch (err) {
    handleDbError('improvementService.listImprovements', err);
  }
}

export async function createImprovement(
  projectId: number,
  ownerId: number,
  input: CreateImprovementInput,
): Promise<ImprovementEntryRecord> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const [created] = await db
      .insert(schema.improvementEntries)
      .values({
        projectId,
        ownerId,
        entryType: input.entryType ?? 'feedback',
        source: input.source ?? 'self',
        title: input.title,
        targetArea: input.targetArea ?? '',
        priority: input.priority ?? 'medium',
        status: input.status ?? 'planned',
        observation: input.observation ?? '',
        reflection: input.reflection ?? '',
        decision: input.decision ?? '',
      })
      .returning();

    if (!created) throw new Error('Improvement entry creation returned no record.');
    return created;
  } catch (err) {
    handleDbError('improvementService.createImprovement', err);
  }
}

export async function updateImprovement(
  projectId: number,
  entryId: number,
  ownerId: number,
  input: UpdateImprovementInput,
): Promise<ImprovementEntryRecord> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const [updated] = await db
      .update(schema.improvementEntries)
      .set({ ...input, updatedAt: new Date() })
      .where(
        and(
          eq(schema.improvementEntries.id, entryId),
          eq(schema.improvementEntries.projectId, projectId),
          eq(schema.improvementEntries.ownerId, ownerId),
        ),
      )
      .returning();

    if (!updated) throw notFound('Improvement entry not found.');
    return updated;
  } catch (err) {
    handleDbError('improvementService.updateImprovement', err);
  }
}

export async function deleteImprovement(
  projectId: number,
  entryId: number,
  ownerId: number,
): Promise<void> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const deleted = await db
      .delete(schema.improvementEntries)
      .where(
        and(
          eq(schema.improvementEntries.id, entryId),
          eq(schema.improvementEntries.projectId, projectId),
          eq(schema.improvementEntries.ownerId, ownerId),
        ),
      )
      .returning({ id: schema.improvementEntries.id });

    if (deleted.length === 0) throw notFound('Improvement entry not found.');
  } catch (err) {
    handleDbError('improvementService.deleteImprovement', err);
  }
}
