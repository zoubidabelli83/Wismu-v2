import { and, asc, eq } from 'drizzle-orm';
import { db, handleDbError, schema } from '../database/client.ts';
import { badRequest, notFound } from '../utils/errors.ts';
import { assertProjectOwner } from './projectService.ts';

export type ArchitectureItemRecord = typeof schema.courseArchitectureItems.$inferSelect;

export interface CreateArchitectureItemInput {
  parentId?: number | null;
  nodeType: string;
  title: string;
  outcome?: string;
  durationMinutes?: number;
  sortOrder?: number;
}

export type UpdateArchitectureItemInput = Partial<CreateArchitectureItemInput>;

async function assertParentInProject(
  parentId: number,
  projectId: number,
  ownerId: number,
): Promise<void> {
  const [parent] = await db
    .select({ id: schema.courseArchitectureItems.id })
    .from(schema.courseArchitectureItems)
    .where(
      and(
        eq(schema.courseArchitectureItems.id, parentId),
        eq(schema.courseArchitectureItems.projectId, projectId),
        eq(schema.courseArchitectureItems.ownerId, ownerId),
      ),
    )
    .limit(1);

  if (!parent) {
    throw badRequest('Referenced parent architecture item does not belong to this project.');
  }
}

export async function listArchitectureItems(
  projectId: number,
  ownerId: number,
): Promise<ArchitectureItemRecord[]> {
  await assertProjectOwner(projectId, ownerId);

  try {
    return await db
      .select()
      .from(schema.courseArchitectureItems)
      .where(
        and(
          eq(schema.courseArchitectureItems.projectId, projectId),
          eq(schema.courseArchitectureItems.ownerId, ownerId),
        ),
      )
      .orderBy(asc(schema.courseArchitectureItems.sortOrder), asc(schema.courseArchitectureItems.id));
  } catch (err) {
    handleDbError('architectureService.listArchitectureItems', err);
  }
}

export async function createArchitectureItem(
  projectId: number,
  ownerId: number,
  input: CreateArchitectureItemInput,
): Promise<ArchitectureItemRecord> {
  await assertProjectOwner(projectId, ownerId);

  try {
    if (input.parentId !== undefined && input.parentId !== null) {
      await assertParentInProject(input.parentId, projectId, ownerId);
    }

    const [created] = await db
      .insert(schema.courseArchitectureItems)
      .values({
        projectId,
        ownerId,
        parentId: input.parentId ?? null,
        nodeType: input.nodeType,
        title: input.title,
        outcome: input.outcome ?? '',
        durationMinutes: input.durationMinutes ?? 0,
        sortOrder: input.sortOrder ?? 0,
      })
      .returning();

    if (!created) throw new Error('Architecture item creation returned no record.');
    return created;
  } catch (err) {
    handleDbError('architectureService.createArchitectureItem', err);
  }
}

export async function updateArchitectureItem(
  projectId: number,
  itemId: number,
  ownerId: number,
  input: UpdateArchitectureItemInput,
): Promise<ArchitectureItemRecord> {
  await assertProjectOwner(projectId, ownerId);

  if (input.parentId !== undefined && input.parentId === itemId) {
    throw badRequest('An architecture item cannot be its own parent.');
  }

  try {
    if (input.parentId !== undefined && input.parentId !== null) {
      await assertParentInProject(input.parentId, projectId, ownerId);
    }

    const [updated] = await db
      .update(schema.courseArchitectureItems)
      .set({ ...input, updatedAt: new Date() })
      .where(
        and(
          eq(schema.courseArchitectureItems.id, itemId),
          eq(schema.courseArchitectureItems.projectId, projectId),
          eq(schema.courseArchitectureItems.ownerId, ownerId),
        ),
      )
      .returning();

    if (!updated) throw notFound('Course architecture item not found.');
    return updated;
  } catch (err) {
    handleDbError('architectureService.updateArchitectureItem', err);
  }
}

export async function deleteArchitectureItem(
  projectId: number,
  itemId: number,
  ownerId: number,
): Promise<void> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const deleted = await db
      .delete(schema.courseArchitectureItems)
      .where(
        and(
          eq(schema.courseArchitectureItems.id, itemId),
          eq(schema.courseArchitectureItems.projectId, projectId),
          eq(schema.courseArchitectureItems.ownerId, ownerId),
        ),
      )
      .returning({ id: schema.courseArchitectureItems.id });

    if (deleted.length === 0) throw notFound('Course architecture item not found.');
  } catch (err) {
    handleDbError('architectureService.deleteArchitectureItem', err);
  }
}
