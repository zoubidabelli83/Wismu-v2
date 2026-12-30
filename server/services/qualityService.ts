import { and, asc, eq } from 'drizzle-orm';
import { db, handleDbError, schema, withTransaction } from '../database/client.ts';
import { assertProjectOwner } from './projectService.ts';

export type QualityReviewRecord = typeof schema.qualityReviews.$inferSelect;

export interface QualityReviewItemInput {
  categoryKey: string;
  status: string;
  evidenceNotes?: string;
}

export async function listQualityReviews(
  projectId: number,
  ownerId: number,
): Promise<QualityReviewRecord[]> {
  await assertProjectOwner(projectId, ownerId);

  try {
    return await db
      .select()
      .from(schema.qualityReviews)
      .where(
        and(
          eq(schema.qualityReviews.projectId, projectId),
          eq(schema.qualityReviews.ownerId, ownerId),
        ),
      )
      .orderBy(asc(schema.qualityReviews.categoryKey));
  } catch (err) {
    handleDbError('qualityService.listQualityReviews', err);
  }
}

export async function upsertQualityReviews(
  projectId: number,
  ownerId: number,
  items: QualityReviewItemInput[],
): Promise<QualityReviewRecord[]> {
  await assertProjectOwner(projectId, ownerId);

  return withTransaction('qualityService.upsertQualityReviews', async (tx) => {
    const saved: QualityReviewRecord[] = [];
    for (const item of items) {
      const [row] = await tx
        .insert(schema.qualityReviews)
        .values({
          projectId,
          ownerId,
          categoryKey: item.categoryKey,
          status: item.status,
          evidenceNotes: item.evidenceNotes ?? '',
        })
        .onConflictDoUpdate({
          target: [schema.qualityReviews.projectId, schema.qualityReviews.categoryKey],
          set: {
            status: item.status,
            evidenceNotes: item.evidenceNotes ?? '',
            updatedAt: new Date(),
          },
        })
        .returning();

      if (row) saved.push(row);
    }

    return saved;
  });
}
