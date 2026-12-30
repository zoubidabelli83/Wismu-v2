import { and, desc, eq } from 'drizzle-orm';
import { db, handleDbError, schema } from '../database/client.ts';
import { assertProjectOwner } from './projectService.ts';

export type ProgressRecord = typeof schema.userProgress.$inferSelect;

export interface UpsertProgressInput {
  projectId?: number | null;
  domain: string;
  itemKey: string;
  completedStages?: string[];
  checklistState?: Record<string, boolean>;
  practiceNotes?: string;
  feedbackNote?: string;
  improvementGoal?: string;
  percentComplete?: number;
}

export async function listProgress(
  ownerId: number,
  options: { domain?: string; projectId?: number },
): Promise<ProgressRecord[]> {
  if (options.projectId !== undefined) {
    await assertProjectOwner(options.projectId, ownerId);
  }

  try {
    const conditions = [eq(schema.userProgress.ownerId, ownerId)];
    if (options.domain) {
      conditions.push(eq(schema.userProgress.domain, options.domain));
    }
    if (options.projectId !== undefined) {
      conditions.push(eq(schema.userProgress.projectId, options.projectId));
    }

    return await db
      .select()
      .from(schema.userProgress)
      .where(and(...conditions))
      .orderBy(desc(schema.userProgress.updatedAt));
  } catch (err) {
    handleDbError('progressService.listProgress', err);
  }
}

export async function upsertProgress(
  ownerId: number,
  input: UpsertProgressInput,
): Promise<ProgressRecord> {
  if (input.projectId !== undefined && input.projectId !== null) {
    await assertProjectOwner(input.projectId, ownerId);
  }

  try {
    const [row] = await db
      .insert(schema.userProgress)
      .values({
        ownerId,
        projectId: input.projectId ?? null,
        domain: input.domain,
        itemKey: input.itemKey,
        completedStages: input.completedStages ?? [],
        checklistState: input.checklistState ?? {},
        practiceNotes: input.practiceNotes ?? '',
        feedbackNote: input.feedbackNote ?? '',
        improvementGoal: input.improvementGoal ?? '',
        percentComplete: input.percentComplete ?? 0,
      })
      .onConflictDoUpdate({
        target: [schema.userProgress.ownerId, schema.userProgress.domain, schema.userProgress.itemKey],
        set: {
          ...(input.projectId !== undefined ? { projectId: input.projectId } : {}),
          ...(input.completedStages !== undefined
            ? { completedStages: input.completedStages }
            : {}),
          ...(input.checklistState !== undefined ? { checklistState: input.checklistState } : {}),
          ...(input.practiceNotes !== undefined ? { practiceNotes: input.practiceNotes } : {}),
          ...(input.feedbackNote !== undefined ? { feedbackNote: input.feedbackNote } : {}),
          ...(input.improvementGoal !== undefined
            ? { improvementGoal: input.improvementGoal }
            : {}),
          ...(input.percentComplete !== undefined
            ? { percentComplete: input.percentComplete }
            : {}),
          updatedAt: new Date(),
        },
      })
      .returning();

    if (!row) throw new Error('Progress upsert returned no record.');
    return row;
  } catch (err) {
    handleDbError('progressService.upsertProgress', err);
  }
}
