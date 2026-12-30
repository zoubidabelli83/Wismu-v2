import { and, asc, count, desc, eq } from 'drizzle-orm';
import { db, handleDbError, schema, withTransaction } from '../database/client.ts';
import { notFound } from '../utils/errors.ts';

export type ProjectRecord = typeof schema.learningProjects.$inferSelect;

export interface CreateProjectInput {
  title: string;
  subject?: string;
  description?: string;
  targetAudience?: string;
  educationLevel?: string;
  learnerCount?: number;
  deliveryFormat?: string;
  duration?: string;
  instructionLanguage?: string;
  educationalContext?: string;
  prerequisites?: string;
  availableResources?: string;
  learningConstraints?: string;
  status?: string;
  progressPercent?: number;
  currentStage?: string;
  conceptData?: Record<string, unknown>;
  needsAnalysisData?: Record<string, unknown>;
}

export type UpdateProjectInput = Partial<CreateProjectInput>;

/**
 * Shared ownership gate used by all project-scoped studio services.
 * Returns 404 (not 403) so cross-user project IDs cannot be enumerated.
 */
export async function assertProjectOwner(projectId: number, ownerId: number): Promise<ProjectRecord> {
  try {
    const [project] = await db
      .select()
      .from(schema.learningProjects)
      .where(
        and(eq(schema.learningProjects.id, projectId), eq(schema.learningProjects.ownerId, ownerId)),
      )
      .limit(1);

    if (!project) {
      throw notFound('Learning project not found.');
    }
    return project;
  } catch (err) {
    handleDbError('projectService.assertProjectOwner', err);
  }
}

export async function listProjects(
  ownerId: number,
  options: { status?: string; limit: number; offset: number },
): Promise<{ projects: ProjectRecord[]; total: number }> {
  try {
    const whereClause = options.status
      ? and(
          eq(schema.learningProjects.ownerId, ownerId),
          eq(schema.learningProjects.status, options.status),
        )
      : eq(schema.learningProjects.ownerId, ownerId);

    const [projects, totalRows] = await Promise.all([
      db
        .select()
        .from(schema.learningProjects)
        .where(whereClause)
        .orderBy(desc(schema.learningProjects.updatedAt))
        .limit(options.limit)
        .offset(options.offset),
      db.select({ total: count() }).from(schema.learningProjects).where(whereClause),
    ]);

    return {
      projects,
      total: Number(totalRows[0]?.total ?? 0),
    };
  } catch (err) {
    handleDbError('projectService.listProjects', err);
  }
}

export async function getProjectById(projectId: number, ownerId: number): Promise<ProjectRecord> {
  return assertProjectOwner(projectId, ownerId);
}

export async function getDashboardSummary(ownerId: number): Promise<{
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  resourcesCreated: number;
}> {
  try {
    const [projects, resourceCountRows] = await Promise.all([
      db
        .select({ status: schema.learningProjects.status })
        .from(schema.learningProjects)
        .where(eq(schema.learningProjects.ownerId, ownerId)),
      db
        .select({ total: count() })
        .from(schema.learningResources)
        .where(eq(schema.learningResources.ownerId, ownerId)),
    ]);

    return {
      totalProjects: projects.length,
      activeProjects: projects.filter((p) => p.status === 'active' || p.status === 'in-review').length,
      completedProjects: projects.filter((p) => p.status === 'completed').length,
      resourcesCreated: Number(resourceCountRows[0]?.total ?? 0),
    };
  } catch (err) {
    handleDbError('projectService.getDashboardSummary', err);
  }
}

export async function createProject(
  ownerId: number,
  input: CreateProjectInput,
): Promise<ProjectRecord> {
  try {
    const [created] = await db
      .insert(schema.learningProjects)
      .values({
        ownerId,
        title: input.title,
        subject: input.subject ?? '',
        description: input.description ?? '',
        targetAudience: input.targetAudience ?? '',
        educationLevel: input.educationLevel ?? '',
        learnerCount: input.learnerCount ?? 0,
        deliveryFormat: input.deliveryFormat ?? 'blended',
        duration: input.duration ?? '',
        instructionLanguage: input.instructionLanguage ?? 'en',
        educationalContext: input.educationalContext ?? '',
        prerequisites: input.prerequisites ?? '',
        availableResources: input.availableResources ?? '',
        learningConstraints: input.learningConstraints ?? '',
        status: input.status ?? 'draft',
        progressPercent: input.progressPercent ?? 0,
        currentStage: input.currentStage ?? 'concept',
        conceptData: input.conceptData ?? {},
        needsAnalysisData: input.needsAnalysisData ?? {},
      })
      .returning();

    if (!created) {
      throw new Error('Project creation returned no record.');
    }
    return created;
  } catch (err) {
    handleDbError('projectService.createProject', err);
  }
}

export async function updateProject(
  projectId: number,
  ownerId: number,
  input: UpdateProjectInput,
): Promise<ProjectRecord> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const [updated] = await db
      .update(schema.learningProjects)
      .set({
        ...input,
        updatedAt: new Date(),
      })
      .where(
        and(eq(schema.learningProjects.id, projectId), eq(schema.learningProjects.ownerId, ownerId)),
      )
      .returning();

    if (!updated) {
      throw notFound('Learning project not found.');
    }
    return updated;
  } catch (err) {
    handleDbError('projectService.updateProject', err);
  }
}

export async function deleteProject(projectId: number, ownerId: number): Promise<void> {
  await assertProjectOwner(projectId, ownerId);

  try {
    const deleted = await db
      .delete(schema.learningProjects)
      .where(
        and(eq(schema.learningProjects.id, projectId), eq(schema.learningProjects.ownerId, ownerId)),
      )
      .returning({ id: schema.learningProjects.id });

    if (deleted.length === 0) {
      throw notFound('Learning project not found.');
    }
  } catch (err) {
    handleDbError('projectService.deleteProject', err);
  }
}

export async function archiveProject(projectId: number, ownerId: number): Promise<ProjectRecord> {
  return updateProject(projectId, ownerId, { status: 'archived' });
}

export async function duplicateProject(projectId: number, ownerId: number): Promise<ProjectRecord> {
  const source = await assertProjectOwner(projectId, ownerId);

  return withTransaction('projectService.duplicateProject', async (tx) => {
    const [copied] = await tx
      .insert(schema.learningProjects)
      .values({
        ownerId,
        title: `${source.title} (Copy)`.slice(0, 200),
        subject: source.subject,
        description: source.description,
        targetAudience: source.targetAudience,
        educationLevel: source.educationLevel,
        learnerCount: source.learnerCount,
        deliveryFormat: source.deliveryFormat,
        duration: source.duration,
        instructionLanguage: source.instructionLanguage,
        educationalContext: source.educationalContext,
        prerequisites: source.prerequisites,
        availableResources: source.availableResources,
        learningConstraints: source.learningConstraints,
        status: 'draft',
        progressPercent: source.progressPercent,
        currentStage: source.currentStage,
        conceptData: source.conceptData ?? {},
        needsAnalysisData: source.needsAnalysisData ?? {},
      })
      .returning();

    if (!copied) throw new Error('Project duplication returned no record.');

    // Copy needs analysis
    const [sourceNeeds] = await tx
      .select()
      .from(schema.needsAnalyses)
      .where(
        and(
          eq(schema.needsAnalyses.projectId, projectId),
          eq(schema.needsAnalyses.ownerId, ownerId),
        ),
      )
      .limit(1);
    if (sourceNeeds) {
      await tx.insert(schema.needsAnalyses).values({
        projectId: copied.id,
        ownerId,
        learnerProfile: sourceNeeds.learnerProfile,
        priorKnowledge: sourceNeeds.priorKnowledge,
        learningGaps: sourceNeeds.learningGaps,
        learningContext: sourceNeeds.learningContext,
        constraints: sourceNeeds.constraints,
        availableResources: sourceNeeds.availableResources,
      });
    }

    // Copy modules -> sessions -> contents with remapped UUIDs
    const sourceModules = await tx
      .select()
      .from(schema.courseModules)
      .where(
        and(
          eq(schema.courseModules.projectId, projectId),
          eq(schema.courseModules.ownerId, ownerId),
        ),
      );
    const sessionMap = new Map<string, string>();
    for (const mod of sourceModules) {
      const [newMod] = await tx
        .insert(schema.courseModules)
        .values({
          projectId: copied.id,
          ownerId,
          title: mod.title,
          description: mod.description,
          sequenceOrder: mod.sequenceOrder,
          estimatedDurationMinutes: mod.estimatedDurationMinutes,
        })
        .returning();

      const sessions = await tx
        .select()
        .from(schema.courseSessions)
        .where(
          and(
            eq(schema.courseSessions.moduleId, mod.id),
            eq(schema.courseSessions.ownerId, ownerId),
          ),
        );
      for (const s of sessions) {
        const [newSess] = await tx
          .insert(schema.courseSessions)
          .values({
            moduleId: newMod.id,
            projectId: copied.id,
            ownerId,
            title: s.title,
            description: s.description,
            learningOutcomes: s.learningOutcomes,
            durationMinutes: s.durationMinutes,
            sequenceOrder: s.sequenceOrder,
          })
          .returning();
        sessionMap.set(s.id, newSess.id);

        const contents = await tx
          .select()
          .from(schema.learningContents)
          .where(
            and(
              eq(schema.learningContents.sessionId, s.id),
              eq(schema.learningContents.ownerId, ownerId),
            ),
          );
        for (const c of contents) {
          await tx.insert(schema.learningContents).values({
            sessionId: newSess.id,
            projectId: copied.id,
            ownerId,
            title: c.title,
            contentType: c.contentType,
            contentBody: c.contentBody,
            sequenceOrder: c.sequenceOrder,
          });
        }
      }
    }

    // Copy objectives, activities, assessments, methodology, content sections, resources
    const objectives = await tx
      .select()
      .from(schema.learningObjectives)
      .where(
        and(
          eq(schema.learningObjectives.projectId, projectId),
          eq(schema.learningObjectives.ownerId, ownerId),
        ),
      );
    for (const obj of objectives) {
      await tx.insert(schema.learningObjectives).values({
        projectId: copied.id,
        ownerId,
        sessionId: obj.sessionId ? (sessionMap.get(obj.sessionId) ?? null) : null,
        title: obj.title,
        description: obj.description,
        domain: obj.domain,
        actionVerb: obj.actionVerb,
        expectedPerformance: obj.expectedPerformance,
        conditions: obj.conditions,
        criteriaForSuccess: obj.criteriaForSuccess,
        statement: obj.statement,
        sortOrder: obj.sortOrder,
      });
    }

    const activities = await tx
      .select()
      .from(schema.learningActivities)
      .where(
        and(
          eq(schema.learningActivities.projectId, projectId),
          eq(schema.learningActivities.ownerId, ownerId),
        ),
      );
    for (const act of activities) {
      await tx.insert(schema.learningActivities).values({
        projectId: copied.id,
        ownerId,
        sessionId: act.sessionId ? (sessionMap.get(act.sessionId) ?? null) : null,
        category: act.category,
        title: act.title,
        durationMinutes: act.durationMinutes,
        instructions: act.instructions,
        facilitationNotes: act.facilitationNotes,
        expectedOutput: act.expectedOutput,
        resources: act.resources,
        sortOrder: act.sortOrder,
      });
    }

    const assessments = await tx
      .select()
      .from(schema.assessments)
      .where(
        and(eq(schema.assessments.projectId, projectId), eq(schema.assessments.ownerId, ownerId)),
      );
    for (const a of assessments) {
      await tx.insert(schema.assessments).values({
        projectId: copied.id,
        ownerId,
        sessionId: a.sessionId ? (sessionMap.get(a.sessionId) ?? null) : null,
        type: a.type,
        title: a.title,
        linkedOutcome: a.linkedOutcome,
        timing: a.timing,
        weightPercent: a.weightPercent,
        instructions: a.instructions,
        criteria: a.criteria,
        sortOrder: a.sortOrder,
      });
    }

    const [sourceMethodology] = await tx
      .select()
      .from(schema.instructionalMethodologies)
      .where(
        and(
          eq(schema.instructionalMethodologies.projectId, projectId),
          eq(schema.instructionalMethodologies.ownerId, ownerId),
        ),
      )
      .limit(1);
    if (sourceMethodology) {
      await tx.insert(schema.instructionalMethodologies).values({
        projectId: copied.id,
        ownerId,
        selectedMethods: sourceMethodology.selectedMethods,
        objectiveFocus: sourceMethodology.objectiveFocus,
        learnerLevel: sourceMethodology.learnerLevel,
        contentNature: sourceMethodology.contentNature,
        contextConstraints: sourceMethodology.contextConstraints,
        rationale: sourceMethodology.rationale,
      });
    }

    const contentSections = await tx
      .select()
      .from(schema.learningContentSections)
      .where(
        and(
          eq(schema.learningContentSections.projectId, projectId),
          eq(schema.learningContentSections.ownerId, ownerId),
        ),
      );
    for (const cs of contentSections) {
      await tx.insert(schema.learningContentSections).values({
        projectId: copied.id,
        ownerId,
        heading: cs.heading,
        explanation: cs.explanation,
        example: cs.example,
        keyTakeaway: cs.keyTakeaway,
        sortOrder: cs.sortOrder,
      });
    }

    const resources = await tx
      .select()
      .from(schema.learningResources)
      .where(
        and(
          eq(schema.learningResources.projectId, projectId),
          eq(schema.learningResources.ownerId, ownerId),
        ),
      );
    for (const r of resources) {
      await tx.insert(schema.learningResources).values({
        projectId: copied.id,
        ownerId,
        resourceType: r.resourceType,
        title: r.title,
        targetAudience: r.targetAudience,
        language: r.language,
        instructions: r.instructions,
        filePath: r.filePath,
        content: r.content,
        version: r.version,
        status: 'draft',
        fileId: r.fileId,
      });
    }

    return copied;
  });
}

export async function getProjectWorkspace(projectId: number, ownerId: number) {
  const project = await assertProjectOwner(projectId, ownerId);

  try {
    const [
      needsAnalysisRows,
      objectives,
      modules,
      sessions,
      contents,
      contentSections,
      activities,
      assessments,
      methodologyRows,
      resources,
      qualityReviews,
      qualityReports,
      versions,
    ] = await Promise.all([
      db
        .select()
        .from(schema.needsAnalyses)
        .where(
          and(
            eq(schema.needsAnalyses.projectId, projectId),
            eq(schema.needsAnalyses.ownerId, ownerId),
          ),
        )
        .limit(1),
      db
        .select()
        .from(schema.learningObjectives)
        .where(
          and(
            eq(schema.learningObjectives.projectId, projectId),
            eq(schema.learningObjectives.ownerId, ownerId),
          ),
        )
        .orderBy(asc(schema.learningObjectives.sortOrder), asc(schema.learningObjectives.id)),
      db
        .select()
        .from(schema.courseModules)
        .where(
          and(
            eq(schema.courseModules.projectId, projectId),
            eq(schema.courseModules.ownerId, ownerId),
          ),
        )
        .orderBy(asc(schema.courseModules.sequenceOrder), asc(schema.courseModules.createdAt)),
      db
        .select()
        .from(schema.courseSessions)
        .where(
          and(
            eq(schema.courseSessions.projectId, projectId),
            eq(schema.courseSessions.ownerId, ownerId),
          ),
        )
        .orderBy(asc(schema.courseSessions.sequenceOrder), asc(schema.courseSessions.createdAt)),
      db
        .select()
        .from(schema.learningContents)
        .where(
          and(
            eq(schema.learningContents.projectId, projectId),
            eq(schema.learningContents.ownerId, ownerId),
          ),
        )
        .orderBy(
          asc(schema.learningContents.sequenceOrder),
          asc(schema.learningContents.createdAt),
        ),
      db
        .select()
        .from(schema.learningContentSections)
        .where(
          and(
            eq(schema.learningContentSections.projectId, projectId),
            eq(schema.learningContentSections.ownerId, ownerId),
          ),
        )
        .orderBy(
          asc(schema.learningContentSections.sortOrder),
          asc(schema.learningContentSections.id),
        ),
      db
        .select()
        .from(schema.learningActivities)
        .where(
          and(
            eq(schema.learningActivities.projectId, projectId),
            eq(schema.learningActivities.ownerId, ownerId),
          ),
        )
        .orderBy(asc(schema.learningActivities.sortOrder), asc(schema.learningActivities.id)),
      db
        .select()
        .from(schema.assessments)
        .where(
          and(eq(schema.assessments.projectId, projectId), eq(schema.assessments.ownerId, ownerId)),
        )
        .orderBy(asc(schema.assessments.sortOrder), asc(schema.assessments.id)),
      db
        .select()
        .from(schema.instructionalMethodologies)
        .where(
          and(
            eq(schema.instructionalMethodologies.projectId, projectId),
            eq(schema.instructionalMethodologies.ownerId, ownerId),
          ),
        )
        .limit(1),
      db
        .select()
        .from(schema.learningResources)
        .where(
          and(
            eq(schema.learningResources.projectId, projectId),
            eq(schema.learningResources.ownerId, ownerId),
          ),
        )
        .orderBy(desc(schema.learningResources.updatedAt)),
      db
        .select()
        .from(schema.qualityReviews)
        .where(
          and(
            eq(schema.qualityReviews.projectId, projectId),
            eq(schema.qualityReviews.ownerId, ownerId),
          ),
        )
        .orderBy(asc(schema.qualityReviews.categoryKey)),
      db
        .select()
        .from(schema.qualityReports)
        .where(
          and(
            eq(schema.qualityReports.projectId, projectId),
            eq(schema.qualityReports.ownerId, ownerId),
          ),
        )
        .orderBy(desc(schema.qualityReports.createdAt)),
      db
        .select()
        .from(schema.versionHistory)
        .where(
          and(
            eq(schema.versionHistory.projectId, projectId),
            eq(schema.versionHistory.ownerId, ownerId),
          ),
        )
        .orderBy(desc(schema.versionHistory.versionNumber)),
    ]);

    return {
      project,
      needsAnalysis: needsAnalysisRows[0] ?? null,
      objectives,
      modules,
      sessions,
      contents,
      contentSections,
      activities,
      assessments,
      methodology: methodologyRows[0] ?? null,
      resources,
      qualityReviews,
      qualityReports,
      versions,
    };
  } catch (err) {
    handleDbError('projectService.getProjectWorkspace', err);
  }
}
