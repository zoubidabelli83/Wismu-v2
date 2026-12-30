import { and, desc, eq, max } from 'drizzle-orm';
import { db, handleDbError, schema, withTransaction } from '../database/client.ts';
import { notFound } from '../utils/errors.ts';
import { assertProjectOwner } from './projectService.ts';

export type VersionRecord = typeof schema.versionHistory.$inferSelect;

export async function listVersions(
  projectId: number,
  ownerId: number,
): Promise<Array<Omit<VersionRecord, 'snapshot'>>> {
  await assertProjectOwner(projectId, ownerId);

  try {
    return await db
      .select({
        id: schema.versionHistory.id,
        projectId: schema.versionHistory.projectId,
        ownerId: schema.versionHistory.ownerId,
        versionNumber: schema.versionHistory.versionNumber,
        label: schema.versionHistory.label,
        createdAt: schema.versionHistory.createdAt,
      })
      .from(schema.versionHistory)
      .where(
        and(
          eq(schema.versionHistory.projectId, projectId),
          eq(schema.versionHistory.ownerId, ownerId),
        ),
      )
      .orderBy(desc(schema.versionHistory.versionNumber));
  } catch (err) {
    handleDbError('versionService.listVersions', err);
  }
}

export async function getVersionById(
  projectId: number,
  versionId: number,
  ownerId: number,
): Promise<VersionRecord> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const [row] = await db
      .select()
      .from(schema.versionHistory)
      .where(
        and(
          eq(schema.versionHistory.id, versionId),
          eq(schema.versionHistory.projectId, projectId),
          eq(schema.versionHistory.ownerId, ownerId),
        ),
      )
      .limit(1);

    if (!row) throw notFound('Version snapshot not found.');
    return row;
  } catch (err) {
    handleDbError('versionService.getVersionById', err);
  }
}

export async function createVersionSnapshot(
  projectId: number,
  ownerId: number,
  label: string,
): Promise<VersionRecord> {
  const project = await assertProjectOwner(projectId, ownerId);

  return withTransaction('versionService.createVersionSnapshot', async (tx) => {
    const needsAnalysisRows = await tx
      .select()
      .from(schema.needsAnalyses)
      .where(
        and(
          eq(schema.needsAnalyses.projectId, projectId),
          eq(schema.needsAnalyses.ownerId, ownerId),
        ),
      );
    const modules = await tx
      .select()
      .from(schema.courseModules)
      .where(
        and(
          eq(schema.courseModules.projectId, projectId),
          eq(schema.courseModules.ownerId, ownerId),
        ),
      );
    const sessions = await tx
      .select()
      .from(schema.courseSessions)
      .where(
        and(
          eq(schema.courseSessions.projectId, projectId),
          eq(schema.courseSessions.ownerId, ownerId),
        ),
      );
    const contents = await tx
      .select()
      .from(schema.learningContents)
      .where(
        and(
          eq(schema.learningContents.projectId, projectId),
          eq(schema.learningContents.ownerId, ownerId),
        ),
      );
    const architecture = await tx
      .select()
      .from(schema.courseArchitectureItems)
      .where(
        and(
          eq(schema.courseArchitectureItems.projectId, projectId),
          eq(schema.courseArchitectureItems.ownerId, ownerId),
        ),
      );
    const objectives = await tx
      .select()
      .from(schema.learningObjectives)
      .where(
        and(
          eq(schema.learningObjectives.projectId, projectId),
          eq(schema.learningObjectives.ownerId, ownerId),
        ),
      );
    const methodologyRows = await tx
      .select()
      .from(schema.instructionalMethodologies)
      .where(
        and(
          eq(schema.instructionalMethodologies.projectId, projectId),
          eq(schema.instructionalMethodologies.ownerId, ownerId),
        ),
      );
    const contentSections = await tx
      .select()
      .from(schema.learningContentSections)
      .where(
        and(
          eq(schema.learningContentSections.projectId, projectId),
          eq(schema.learningContentSections.ownerId, ownerId),
        ),
      );
    const activities = await tx
      .select()
      .from(schema.learningActivities)
      .where(
        and(
          eq(schema.learningActivities.projectId, projectId),
          eq(schema.learningActivities.ownerId, ownerId),
        ),
      );
    const assessmentRows = await tx
      .select()
      .from(schema.assessments)
      .where(
        and(eq(schema.assessments.projectId, projectId), eq(schema.assessments.ownerId, ownerId)),
      );
    const resources = await tx
      .select()
      .from(schema.learningResources)
      .where(
        and(
          eq(schema.learningResources.projectId, projectId),
          eq(schema.learningResources.ownerId, ownerId),
        ),
      );
    const qualityRows = await tx
      .select()
      .from(schema.qualityReviews)
      .where(
        and(
          eq(schema.qualityReviews.projectId, projectId),
          eq(schema.qualityReviews.ownerId, ownerId),
        ),
      );
    const reports = await tx
      .select()
      .from(schema.qualityReports)
      .where(
        and(
          eq(schema.qualityReports.projectId, projectId),
          eq(schema.qualityReports.ownerId, ownerId),
        ),
      );
    const improvements = await tx
      .select()
      .from(schema.improvementEntries)
      .where(
        and(
          eq(schema.improvementEntries.projectId, projectId),
          eq(schema.improvementEntries.ownerId, ownerId),
        ),
      );
    const latestVersionRows = await tx
      .select({ maxVersion: max(schema.versionHistory.versionNumber) })
      .from(schema.versionHistory)
      .where(
        and(
          eq(schema.versionHistory.projectId, projectId),
          eq(schema.versionHistory.ownerId, ownerId),
        ),
      );

    const nextVersionNumber = Number(latestVersionRows[0]?.maxVersion ?? 0) + 1;
    const snapshot: Record<string, unknown> = {
      capturedAt: new Date().toISOString(),
      project,
      needsAnalysis: needsAnalysisRows[0] ?? null,
      courseModules: modules,
      courseSessions: sessions,
      learningContents: contents,
      architecture,
      objectives,
      methodology: methodologyRows[0] ?? null,
      contentSections,
      activities,
      assessments: assessmentRows,
      resources,
      qualityReviews: qualityRows,
      qualityReports: reports,
      improvements,
    };

    const [created] = await tx
      .insert(schema.versionHistory)
      .values({
        projectId,
        ownerId,
        versionNumber: nextVersionNumber,
        label,
        snapshot,
      })
      .returning();

    // Mirror into Phase 10 UUID-keyed project_versions table in the same atomic transaction
    await tx.insert(schema.projectVersions).values({
      projectId,
      ownerId,
      versionNumber: nextVersionNumber,
      changeDescription: label,
      snapshot,
    });

    if (!created) throw new Error('Version snapshot creation returned no record.');
    return created;
  });
}

export async function restoreVersionSnapshot(
  projectId: number,
  versionId: number,
  ownerId: number,
): Promise<{ project: typeof schema.learningProjects.$inferSelect; backupVersion: VersionRecord }> {
  const targetVersion = await getVersionById(projectId, versionId, ownerId);
  const backupVersion = await createVersionSnapshot(
    projectId,
    ownerId,
    `Auto-backup before restoring v${targetVersion.versionNumber}`,
  );

  const snap = targetVersion.snapshot as {
    project?: {
      title?: string;
      subject?: string;
      description?: string;
      status?: string;
      progressPercent?: number;
      currentStage?: string;
      conceptData?: Record<string, unknown>;
      needsAnalysisData?: Record<string, unknown>;
    };
    needsAnalysis?: {
      learnerProfile?: string;
      priorKnowledge?: string;
      learningGaps?: string;
      learningContext?: string;
      constraints?: string;
      availableResources?: string;
    } | null;
    objectives?: Array<{
      domain?: string;
      title?: string;
      description?: string;
      actionVerb?: string;
      expectedPerformance?: string;
      conditions?: string;
      criteriaForSuccess?: string;
      statement?: string;
      sortOrder?: number;
    }>;
    methodology?: {
      selectedMethods?: string[];
      objectiveFocus?: string;
      learnerLevel?: string;
      contentNature?: string;
      contextConstraints?: string;
      rationale?: string;
    } | null;
    contentSections?: Array<{
      heading?: string;
      explanation?: string;
      example?: string;
      keyTakeaway?: string;
      sortOrder?: number;
    }>;
    activities?: Array<{
      category?: string;
      title?: string;
      durationMinutes?: number;
      instructions?: string;
      facilitationNotes?: string;
      expectedOutput?: string;
      resources?: string[];
      sortOrder?: number;
    }>;
    assessments?: Array<{
      type?: string;
      title?: string;
      linkedOutcome?: string;
      timing?: string;
      weightPercent?: number;
      instructions?: string;
      criteria?: string;
      sortOrder?: number;
    }>;
    qualityReviews?: Array<{
      categoryKey?: string;
      status?: string;
      evidenceNotes?: string;
    }>;
  };

  return withTransaction('versionService.restoreVersionSnapshot', async (tx) => {
    const projectSnap = snap.project;
    const [restoredProject] = await tx
      .update(schema.learningProjects)
      .set({
        ...(projectSnap?.title ? { title: projectSnap.title } : {}),
        ...(projectSnap?.subject !== undefined ? { subject: projectSnap.subject } : {}),
        ...(projectSnap?.description !== undefined ? { description: projectSnap.description } : {}),
        ...(projectSnap?.status !== undefined ? { status: projectSnap.status } : {}),
        ...(projectSnap?.progressPercent !== undefined
          ? { progressPercent: projectSnap.progressPercent }
          : {}),
        ...(projectSnap?.currentStage !== undefined
          ? { currentStage: projectSnap.currentStage }
          : {}),
        ...(projectSnap?.conceptData !== undefined ? { conceptData: projectSnap.conceptData } : {}),
        ...(projectSnap?.needsAnalysisData !== undefined
          ? { needsAnalysisData: projectSnap.needsAnalysisData }
          : {}),
        updatedAt: new Date(),
      })
      .where(
        and(eq(schema.learningProjects.id, projectId), eq(schema.learningProjects.ownerId, ownerId)),
      )
      .returning();

    if (!restoredProject) {
      throw notFound('Learning project not found.');
    }

    if (snap.needsAnalysis) {
      await tx
        .insert(schema.needsAnalyses)
        .values({
          projectId,
          ownerId,
          learnerProfile: snap.needsAnalysis.learnerProfile ?? '',
          priorKnowledge: snap.needsAnalysis.priorKnowledge ?? '',
          learningGaps: snap.needsAnalysis.learningGaps ?? '',
          learningContext: snap.needsAnalysis.learningContext ?? '',
          constraints: snap.needsAnalysis.constraints ?? '',
          availableResources: snap.needsAnalysis.availableResources ?? '',
        })
        .onConflictDoUpdate({
          target: schema.needsAnalyses.projectId,
          set: {
            learnerProfile: snap.needsAnalysis.learnerProfile ?? '',
            priorKnowledge: snap.needsAnalysis.priorKnowledge ?? '',
            learningGaps: snap.needsAnalysis.learningGaps ?? '',
            learningContext: snap.needsAnalysis.learningContext ?? '',
            constraints: snap.needsAnalysis.constraints ?? '',
            availableResources: snap.needsAnalysis.availableResources ?? '',
            updatedAt: new Date(),
          },
        });
    }

    if (Array.isArray(snap.objectives)) {
      await tx
        .delete(schema.learningObjectives)
        .where(
          and(
            eq(schema.learningObjectives.projectId, projectId),
            eq(schema.learningObjectives.ownerId, ownerId),
          ),
        );
      for (const obj of snap.objectives) {
        if (!obj.actionVerb && !obj.expectedPerformance && !obj.statement) continue;
        await tx.insert(schema.learningObjectives).values({
          projectId,
          ownerId,
          domain:
            obj.domain === 'affective' || obj.domain === 'psychomotor' ? obj.domain : 'cognitive',
          title: obj.title ?? '',
          description: obj.description ?? '',
          actionVerb: obj.actionVerb ?? 'Apply',
          expectedPerformance: obj.expectedPerformance ?? obj.statement ?? '',
          conditions: obj.conditions ?? '',
          criteriaForSuccess: obj.criteriaForSuccess ?? '',
          statement: obj.statement ?? obj.expectedPerformance ?? '',
          sortOrder: obj.sortOrder ?? 0,
        });
      }
    }

    if (snap.methodology) {
      await tx
        .insert(schema.instructionalMethodologies)
        .values({
          projectId,
          ownerId,
          selectedMethods: Array.isArray(snap.methodology.selectedMethods)
            ? snap.methodology.selectedMethods
            : [],
          objectiveFocus: snap.methodology.objectiveFocus ?? 'application',
          learnerLevel: snap.methodology.learnerLevel ?? 'intermediate',
          contentNature: snap.methodology.contentNature ?? 'applied',
          contextConstraints: snap.methodology.contextConstraints ?? '',
          rationale: snap.methodology.rationale ?? '',
        })
        .onConflictDoUpdate({
          target: schema.instructionalMethodologies.projectId,
          set: {
            selectedMethods: Array.isArray(snap.methodology.selectedMethods)
              ? snap.methodology.selectedMethods
              : [],
            objectiveFocus: snap.methodology.objectiveFocus ?? 'application',
            learnerLevel: snap.methodology.learnerLevel ?? 'intermediate',
            contentNature: snap.methodology.contentNature ?? 'applied',
            contextConstraints: snap.methodology.contextConstraints ?? '',
            rationale: snap.methodology.rationale ?? '',
            updatedAt: new Date(),
          },
        });
    }

    if (Array.isArray(snap.contentSections)) {
      await tx
        .delete(schema.learningContentSections)
        .where(
          and(
            eq(schema.learningContentSections.projectId, projectId),
            eq(schema.learningContentSections.ownerId, ownerId),
          ),
        );
      for (const sec of snap.contentSections) {
        if (!sec.heading) continue;
        await tx.insert(schema.learningContentSections).values({
          projectId,
          ownerId,
          heading: sec.heading,
          explanation: sec.explanation ?? '',
          example: sec.example ?? '',
          keyTakeaway: sec.keyTakeaway ?? '',
          sortOrder: sec.sortOrder ?? 0,
        });
      }
    }

    if (Array.isArray(snap.activities)) {
      await tx
        .delete(schema.learningActivities)
        .where(
          and(
            eq(schema.learningActivities.projectId, projectId),
            eq(schema.learningActivities.ownerId, ownerId),
          ),
        );
      for (const act of snap.activities) {
        if (!act.title) continue;
        await tx.insert(schema.learningActivities).values({
          projectId,
          ownerId,
          category: act.category ?? 'classroom',
          title: act.title,
          durationMinutes: Math.max(0, Number(act.durationMinutes ?? 0)),
          instructions: act.instructions ?? '',
          facilitationNotes: act.facilitationNotes ?? '',
          expectedOutput: act.expectedOutput ?? '',
          resources: Array.isArray(act.resources) ? act.resources : [],
          sortOrder: act.sortOrder ?? 0,
        });
      }
    }

    if (Array.isArray(snap.assessments)) {
      await tx
        .delete(schema.assessments)
        .where(
          and(eq(schema.assessments.projectId, projectId), eq(schema.assessments.ownerId, ownerId)),
        );
      for (const a of snap.assessments) {
        if (!a.title) continue;
        await tx.insert(schema.assessments).values({
          projectId,
          ownerId,
          type:
            a.type === 'diagnostic' || a.type === 'summative' ? a.type : 'formative',
          title: a.title,
          linkedOutcome: a.linkedOutcome ?? '',
          timing: a.timing ?? '',
          weightPercent: Math.max(0, Math.min(100, Number(a.weightPercent ?? 0))),
          instructions: a.instructions ?? '',
          criteria: a.criteria ?? '',
          sortOrder: a.sortOrder ?? 0,
        });
      }
    }

    if (Array.isArray(snap.qualityReviews)) {
      for (const qr of snap.qualityReviews) {
        if (!qr.categoryKey) continue;
        await tx
          .insert(schema.qualityReviews)
          .values({
            projectId,
            ownerId,
            categoryKey: qr.categoryKey,
            status: qr.status ?? 'not-reviewed',
            evidenceNotes: qr.evidenceNotes ?? '',
          })
          .onConflictDoUpdate({
            target: [schema.qualityReviews.projectId, schema.qualityReviews.categoryKey],
            set: {
              status: qr.status ?? 'not-reviewed',
              evidenceNotes: qr.evidenceNotes ?? '',
              updatedAt: new Date(),
            },
          });
      }
    }

    return { project: restoredProject, backupVersion };
  });
}
