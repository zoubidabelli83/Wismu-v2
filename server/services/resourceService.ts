import { and, desc, eq } from 'drizzle-orm';
import { db, handleDbError, schema } from '../database/client.ts';
import { badRequest, notFound } from '../utils/errors.ts';
import { assertProjectOwner } from './projectService.ts';

export type ResourceRecord = typeof schema.learningResources.$inferSelect;

export interface CreateResourceInput {
  resourceType: string;
  title: string;
  targetAudience?: string;
  language?: string;
  instructions?: string;
  filePath?: string;
  content?: string;
  version?: number;
  status?: string;
  fileId?: number | null;
}

export type UpdateResourceInput = Partial<CreateResourceInput>;

async function assertFileOwner(fileId: number, ownerId: number): Promise<void> {
  const [file] = await db
    .select({ id: schema.files.id })
    .from(schema.files)
    .where(and(eq(schema.files.id, fileId), eq(schema.files.ownerId, ownerId)))
    .limit(1);

  if (!file) {
    throw badRequest('Referenced file does not exist or is not accessible.');
  }
}

export async function listResources(projectId: number, ownerId: number): Promise<ResourceRecord[]> {
  await assertProjectOwner(projectId, ownerId);

  try {
    return await db
      .select()
      .from(schema.learningResources)
      .where(
        and(
          eq(schema.learningResources.projectId, projectId),
          eq(schema.learningResources.ownerId, ownerId),
        ),
      )
      .orderBy(desc(schema.learningResources.updatedAt));
  } catch (err) {
    handleDbError('resourceService.listResources', err);
  }
}

export async function getResourceById(
  projectId: number,
  resourceId: number,
  ownerId: number,
): Promise<ResourceRecord> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const [resource] = await db
      .select()
      .from(schema.learningResources)
      .where(
        and(
          eq(schema.learningResources.id, resourceId),
          eq(schema.learningResources.projectId, projectId),
          eq(schema.learningResources.ownerId, ownerId),
        ),
      )
      .limit(1);
    if (!resource) throw notFound('Learning resource not found.');
    return resource;
  } catch (err) {
    handleDbError('resourceService.getResourceById', err);
  }
}

export async function createResource(
  projectId: number,
  ownerId: number,
  input: CreateResourceInput,
): Promise<ResourceRecord> {
  await assertProjectOwner(projectId, ownerId);

  try {
    if (input.fileId !== undefined && input.fileId !== null) {
      await assertFileOwner(input.fileId, ownerId);
    }

    const [created] = await db
      .insert(schema.learningResources)
      .values({
        projectId,
        ownerId,
        resourceType: input.resourceType,
        title: input.title,
        targetAudience: input.targetAudience ?? '',
        language: input.language ?? 'en',
        instructions: input.instructions ?? '',
        filePath: input.filePath ?? '',
        content: input.content ?? '',
        version: input.version ?? 1,
        status: input.status ?? 'draft',
        fileId: input.fileId ?? null,
      })
      .returning();

    if (!created) throw new Error('Resource creation returned no record.');
    return created;
  } catch (err) {
    handleDbError('resourceService.createResource', err);
  }
}

export async function updateResource(
  projectId: number,
  resourceId: number,
  ownerId: number,
  input: UpdateResourceInput,
): Promise<ResourceRecord> {
  await assertProjectOwner(projectId, ownerId);

  try {
    if (input.fileId !== undefined && input.fileId !== null) {
      await assertFileOwner(input.fileId, ownerId);
    }

    const [updated] = await db
      .update(schema.learningResources)
      .set({ ...input, updatedAt: new Date() })
      .where(
        and(
          eq(schema.learningResources.id, resourceId),
          eq(schema.learningResources.projectId, projectId),
          eq(schema.learningResources.ownerId, ownerId),
        ),
      )
      .returning();

    if (!updated) throw notFound('Learning resource not found.');
    return updated;
  } catch (err) {
    handleDbError('resourceService.updateResource', err);
  }
}

export async function deleteResource(
  projectId: number,
  resourceId: number,
  ownerId: number,
): Promise<void> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const deleted = await db
      .delete(schema.learningResources)
      .where(
        and(
          eq(schema.learningResources.id, resourceId),
          eq(schema.learningResources.projectId, projectId),
          eq(schema.learningResources.ownerId, ownerId),
        ),
      )
      .returning({ id: schema.learningResources.id });

    if (deleted.length === 0) throw notFound('Learning resource not found.');
  } catch (err) {
    handleDbError('resourceService.deleteResource', err);
  }
}
