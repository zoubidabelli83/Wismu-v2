import { and, eq } from 'drizzle-orm';
import { db, handleDbError, schema } from '../database/client.ts';
import { assertProjectOwner } from './projectService.ts';

export type MethodologyRecord = typeof schema.instructionalMethodologies.$inferSelect;

export interface UpsertMethodologyInput {
  selectedMethods?: string[];
  objectiveFocus?: string;
  learnerLevel?: string;
  contentNature?: string;
  contextConstraints?: string;
  rationale?: string;
}

export async function getMethodology(
  projectId: number,
  ownerId: number,
): Promise<MethodologyRecord | null> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const [row] = await db
      .select()
      .from(schema.instructionalMethodologies)
      .where(
        and(
          eq(schema.instructionalMethodologies.projectId, projectId),
          eq(schema.instructionalMethodologies.ownerId, ownerId),
        ),
      )
      .limit(1);

    return row ?? null;
  } catch (err) {
    handleDbError('methodologyService.getMethodology', err);
  }
}

export async function upsertMethodology(
  projectId: number,
  ownerId: number,
  input: UpsertMethodologyInput,
): Promise<MethodologyRecord> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const [row] = await db
      .insert(schema.instructionalMethodologies)
      .values({
        projectId,
        ownerId,
        selectedMethods: input.selectedMethods ?? [],
        objectiveFocus: input.objectiveFocus ?? 'application',
        learnerLevel: input.learnerLevel ?? 'intermediate',
        contentNature: input.contentNature ?? 'applied',
        contextConstraints: input.contextConstraints ?? '',
        rationale: input.rationale ?? '',
      })
      .onConflictDoUpdate({
        target: schema.instructionalMethodologies.projectId,
        set: {
          ...(input.selectedMethods !== undefined ? { selectedMethods: input.selectedMethods } : {}),
          ...(input.objectiveFocus !== undefined ? { objectiveFocus: input.objectiveFocus } : {}),
          ...(input.learnerLevel !== undefined ? { learnerLevel: input.learnerLevel } : {}),
          ...(input.contentNature !== undefined ? { contentNature: input.contentNature } : {}),
          ...(input.contextConstraints !== undefined
            ? { contextConstraints: input.contextConstraints }
            : {}),
          ...(input.rationale !== undefined ? { rationale: input.rationale } : {}),
          updatedAt: new Date(),
        },
      })
      .returning();

    if (!row) throw new Error('Methodology upsert returned no record.');
    return row;
  } catch (err) {
    handleDbError('methodologyService.upsertMethodology', err);
  }
}
