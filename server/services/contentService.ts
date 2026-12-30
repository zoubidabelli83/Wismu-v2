import { and, asc, eq } from 'drizzle-orm';
import { db, handleDbError, schema } from '../database/client.ts';
import { notFound } from '../utils/errors.ts';
import { assertProjectOwner } from './projectService.ts';

export type ContentSectionRecord = typeof schema.learningContentSections.$inferSelect;

export interface CreateContentSectionInput {
  heading: string;
  explanation?: string;
  example?: string;
  keyTakeaway?: string;
  sortOrder?: number;
}

export type UpdateContentSectionInput = Partial<CreateContentSectionInput>;

export async function listContentSections(
  projectId: number,
  ownerId: number,
): Promise<ContentSectionRecord[]> {
  await assertProjectOwner(projectId, ownerId);

  try {
    return await db
      .select()
      .from(schema.learningContentSections)
      .where(
        and(
          eq(schema.learningContentSections.projectId, projectId),
          eq(schema.learningContentSections.ownerId, ownerId),
        ),
      )
      .orderBy(asc(schema.learningContentSections.sortOrder), asc(schema.learningContentSections.id));
  } catch (err) {
    handleDbError('contentService.listContentSections', err);
  }
}

export async function createContentSection(
  projectId: number,
  ownerId: number,
  input: CreateContentSectionInput,
): Promise<ContentSectionRecord> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const [created] = await db
      .insert(schema.learningContentSections)
      .values({
        projectId,
        ownerId,
        heading: input.heading,
        explanation: input.explanation ?? '',
        example: input.example ?? '',
        keyTakeaway: input.keyTakeaway ?? '',
        sortOrder: input.sortOrder ?? 0,
      })
      .returning();

    if (!created) throw new Error('Content section creation returned no record.');
    return created;
  } catch (err) {
    handleDbError('contentService.createContentSection', err);
  }
}

export async function updateContentSection(
  projectId: number,
  sectionId: number,
  ownerId: number,
  input: UpdateContentSectionInput,
): Promise<ContentSectionRecord> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const [updated] = await db
      .update(schema.learningContentSections)
      .set({ ...input, updatedAt: new Date() })
      .where(
        and(
          eq(schema.learningContentSections.id, sectionId),
          eq(schema.learningContentSections.projectId, projectId),
          eq(schema.learningContentSections.ownerId, ownerId),
        ),
      )
      .returning();

    if (!updated) throw notFound('Learning content section not found.');
    return updated;
  } catch (err) {
    handleDbError('contentService.updateContentSection', err);
  }
}

export async function deleteContentSection(
  projectId: number,
  sectionId: number,
  ownerId: number,
): Promise<void> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const deleted = await db
      .delete(schema.learningContentSections)
      .where(
        and(
          eq(schema.learningContentSections.id, sectionId),
          eq(schema.learningContentSections.projectId, projectId),
          eq(schema.learningContentSections.ownerId, ownerId),
        ),
      )
      .returning({ id: schema.learningContentSections.id });

    if (deleted.length === 0) throw notFound('Learning content section not found.');
  } catch (err) {
    handleDbError('contentService.deleteContentSection', err);
  }
}
