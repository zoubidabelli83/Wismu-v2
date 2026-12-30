import { and, asc, eq } from 'drizzle-orm';
import { db, handleDbError, schema } from '../database/client.ts';
import { notFound } from '../utils/errors.ts';
import { assertProjectOwner } from './projectService.ts';

export type AssessmentRecord = typeof schema.assessments.$inferSelect;

export interface CreateAssessmentInput {
  type?: string;
  title: string;
  linkedOutcome?: string;
  timing?: string;
  weightPercent?: number;
  criteria?: string;
  sortOrder?: number;
}

export type UpdateAssessmentInput = Partial<CreateAssessmentInput>;

export async function listAssessments(
  projectId: number,
  ownerId: number,
): Promise<AssessmentRecord[]> {
  await assertProjectOwner(projectId, ownerId);

  try {
    return await db
      .select()
      .from(schema.assessments)
      .where(
        and(eq(schema.assessments.projectId, projectId), eq(schema.assessments.ownerId, ownerId)),
      )
      .orderBy(asc(schema.assessments.sortOrder), asc(schema.assessments.id));
  } catch (err) {
    handleDbError('assessmentService.listAssessments', err);
  }
}

export async function createAssessment(
  projectId: number,
  ownerId: number,
  input: CreateAssessmentInput,
): Promise<AssessmentRecord> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const [created] = await db
      .insert(schema.assessments)
      .values({
        projectId,
        ownerId,
        type: input.type ?? 'formative',
        title: input.title,
        linkedOutcome: input.linkedOutcome ?? '',
        timing: input.timing ?? '',
        weightPercent: input.weightPercent ?? 0,
        criteria: input.criteria ?? '',
        sortOrder: input.sortOrder ?? 0,
      })
      .returning();

    if (!created) throw new Error('Assessment creation returned no record.');
    return created;
  } catch (err) {
    handleDbError('assessmentService.createAssessment', err);
  }
}

export async function updateAssessment(
  projectId: number,
  assessmentId: number,
  ownerId: number,
  input: UpdateAssessmentInput,
): Promise<AssessmentRecord> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const [updated] = await db
      .update(schema.assessments)
      .set({ ...input, updatedAt: new Date() })
      .where(
        and(
          eq(schema.assessments.id, assessmentId),
          eq(schema.assessments.projectId, projectId),
          eq(schema.assessments.ownerId, ownerId),
        ),
      )
      .returning();

    if (!updated) throw notFound('Assessment not found.');
    return updated;
  } catch (err) {
    handleDbError('assessmentService.updateAssessment', err);
  }
}

export async function deleteAssessment(
  projectId: number,
  assessmentId: number,
  ownerId: number,
): Promise<void> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const deleted = await db
      .delete(schema.assessments)
      .where(
        and(
          eq(schema.assessments.id, assessmentId),
          eq(schema.assessments.projectId, projectId),
          eq(schema.assessments.ownerId, ownerId),
        ),
      )
      .returning({ id: schema.assessments.id });

    if (deleted.length === 0) throw notFound('Assessment not found.');
  } catch (err) {
    handleDbError('assessmentService.deleteAssessment', err);
  }
}
