import { and, asc, eq } from 'drizzle-orm';
import { db, handleDbError, schema } from '../database/client.ts';
import { notFound } from '../utils/errors.ts';
import { assertProjectOwner } from './projectService.ts';

export type ActivityRecord = typeof schema.learningActivities.$inferSelect;

export interface CreateActivityInput {
  category?: string;
  title: string;
  durationMinutes?: number;
  instructions?: string;
  facilitationNotes?: string;
  expectedOutput?: string;
  sortOrder?: number;
}

export type UpdateActivityInput = Partial<CreateActivityInput>;

export async function listActivities(projectId: number, ownerId: number): Promise<ActivityRecord[]> {
  await assertProjectOwner(projectId, ownerId);

  try {
    return await db
      .select()
      .from(schema.learningActivities)
      .where(
        and(
          eq(schema.learningActivities.projectId, projectId),
          eq(schema.learningActivities.ownerId, ownerId),
        ),
      )
      .orderBy(asc(schema.learningActivities.sortOrder), asc(schema.learningActivities.id));
  } catch (err) {
    handleDbError('activityService.listActivities', err);
  }
}

export async function createActivity(
  projectId: number,
  ownerId: number,
  input: CreateActivityInput,
): Promise<ActivityRecord> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const [created] = await db
      .insert(schema.learningActivities)
      .values({
        projectId,
        ownerId,
        category: input.category ?? 'classroom',
        title: input.title,
        durationMinutes: input.durationMinutes ?? 0,
        instructions: input.instructions ?? '',
        facilitationNotes: input.facilitationNotes ?? '',
        expectedOutput: input.expectedOutput ?? '',
        sortOrder: input.sortOrder ?? 0,
      })
      .returning();

    if (!created) throw new Error('Activity creation returned no record.');
    return created;
  } catch (err) {
    handleDbError('activityService.createActivity', err);
  }
}

export async function updateActivity(
  projectId: number,
  activityId: number,
  ownerId: number,
  input: UpdateActivityInput,
): Promise<ActivityRecord> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const [updated] = await db
      .update(schema.learningActivities)
      .set({ ...input, updatedAt: new Date() })
      .where(
        and(
          eq(schema.learningActivities.id, activityId),
          eq(schema.learningActivities.projectId, projectId),
          eq(schema.learningActivities.ownerId, ownerId),
        ),
      )
      .returning();

    if (!updated) throw notFound('Learning activity not found.');
    return updated;
  } catch (err) {
    handleDbError('activityService.updateActivity', err);
  }
}

export async function deleteActivity(
  projectId: number,
  activityId: number,
  ownerId: number,
): Promise<void> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const deleted = await db
      .delete(schema.learningActivities)
      .where(
        and(
          eq(schema.learningActivities.id, activityId),
          eq(schema.learningActivities.projectId, projectId),
          eq(schema.learningActivities.ownerId, ownerId),
        ),
      )
      .returning({ id: schema.learningActivities.id });

    if (deleted.length === 0) throw notFound('Learning activity not found.');
  } catch (err) {
    handleDbError('activityService.deleteActivity', err);
  }
}
