import { and, eq, inArray, notInArray } from 'drizzle-orm';
import { db, schema, withTransaction } from '../database/client.ts';
import { assertProjectOwner, getProjectWorkspace } from './projectService.ts';
import { createVersionSnapshot } from './versionService.ts';

export type WorkspaceStageKey =
  | 'concept'
  | 'needs_analysis'
  | 'objectives'
  | 'architecture'
  | 'methodology'
  | 'content'
  | 'activities'
  | 'assessment'
  | 'quality';

export interface WorkspaceObjectiveInput {
  id?: string;
  statement: string;
  level: string;
  measurableEvidence: string;
}

export interface WorkspaceModuleInput {
  id?: string;
  title: string;
  duration: string;
  focus: string;
}

export interface WorkspaceActivityInput {
  id?: string;
  title: string;
  modality: 'face_to_face' | 'online' | 'blended';
  duration: string;
  instructions: string;
}

export interface WorkspaceAssessmentInput {
  id?: string;
  title: string;
  type: 'diagnostic' | 'formative' | 'summative';
  weight: string;
  criteria: string;
}

export interface SyncWorkspaceInput {
  status?: 'draft' | 'active' | 'in-review' | 'completed' | 'archived';
  progressPercent?: number;
  currentStage?: string;
  versionLabel?: string;
  dirtyStages: WorkspaceStageKey[];
  brief?: {
    targetAudience?: string;
    constraints?: string;
    availableResources?: string;
  };
  stages: {
    concept: {
      problemStatement: string;
      pedagogicalRationale: string;
      scopeBoundaries: string;
    };
    needs_analysis: {
      learnerChallenges: string;
      priorMastery: string;
      contextualFactors: string;
      successIndicators: string;
    };
    objectives: {
      overarchingGoal: string;
      items: WorkspaceObjectiveInput[];
    };
    architecture: {
      sequencingApproach: string;
      modules: WorkspaceModuleInput[];
    };
    methodology: {
      primaryStrategy: string;
      facilitationNotes: string;
      inclusionStrategy: string;
    };
    content: {
      keyConcepts: string;
      readingGuide: string;
      terminologyNotes: string;
    };
    activities: {
      engagementApproach: string;
      items: WorkspaceActivityInput[];
    };
    assessment: {
      alignmentSummary: string;
      feedbackApproach: string;
      items: WorkspaceAssessmentInput[];
    };
    quality: {
      checks: {
        alignmentVerified: boolean;
        outcomesMeasurable: boolean;
        accessibilityReviewed: boolean;
        cognitiveLoadBalanced: boolean;
        assessmentFair: boolean;
      };
      reviewNotes: string;
    };
  };
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NUMERIC_ID_REGEX = /^\d+$/;

function parseDurationMinutes(raw: string): number {
  const value = raw.trim().toLowerCase();
  if (!value) return 0;

  const numMatch = value.match(/(\d+(?:[.,]\d+)?)/);
  if (!numMatch) return 0;
  const num = Number.parseFloat(numMatch[1].replace(',', '.'));
  if (!Number.isFinite(num) || num < 0) return 0;

  if (/\b(week|weeks|semaine|semaines|أسبوع|أسابيع)\b/.test(value)) {
    return Math.round(num * 60 * 3);
  }
  if (/\b(day|days|jour|jours|يوم|أيام)\b/.test(value)) {
    return Math.round(num * 60 * 6);
  }
  if (/\b(hour|hours|hr|hrs|heure|heures|h|ساعة|ساعات)\b/.test(value)) {
    return Math.round(num * 60);
  }
  return Math.min(100000, Math.round(num));
}

function parseWeightPercent(raw: string): number {
  const match = raw.trim().match(/(\d+(?:[.,]\d+)?)/);
  if (!match) return 0;
  const num = Math.round(Number.parseFloat(match[1].replace(',', '.')));
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, num));
}

function deriveActionVerb(level: string, statement: string): string {
  const trimmedLevel = level.trim();
  if (trimmedLevel) return trimmedLevel.slice(0, 60);
  const firstWord = statement.trim().split(/\s+/)[0] ?? '';
  return firstWord ? firstWord.replace(/[^\p{L}\p{N}-]/gu, '').slice(0, 60) : 'Apply';
}

function mapModalityToCategory(modality: 'face_to_face' | 'online' | 'blended'): string {
  if (modality === 'face_to_face') return 'classroom';
  return modality;
}

const WORKSPACE_CONTENT_HEADINGS = {
  keyConcepts: 'Key Concepts',
  readingGuide: 'Reading Guide',
  terminologyNotes: 'Terminology Notes',
} as const;

const WORKSPACE_QUALITY_KEYS: Array<keyof SyncWorkspaceInput['stages']['quality']['checks']> = [
  'alignmentVerified',
  'outcomesMeasurable',
  'accessibilityReviewed',
  'cognitiveLoadBalanced',
  'assessmentFair',
];

/**
 * Transactional single-request sync from the Project Workspace to `learning_projects`
 * and normalized relational tables so studios, QA analyzer, Design Engine, and
 * Blueprint PDF/DOCX exports always read a consistent database state.
 */
export async function syncWorkspaceStages(
  projectId: number,
  ownerId: number,
  input: SyncWorkspaceInput,
) {
  const existingProject = await assertProjectOwner(projectId, ownerId);
  const dirty = new Set<WorkspaceStageKey>(input.dirtyStages);

  await withTransaction('workspaceSyncService.syncWorkspaceStages', async (tx) => {
    const prevConcept =
      existingProject.conceptData && typeof existingProject.conceptData === 'object'
        ? existingProject.conceptData
        : {};
    const prevNeedsMeta =
      existingProject.needsAnalysisData && typeof existingProject.needsAnalysisData === 'object'
        ? existingProject.needsAnalysisData
        : {};

    const mergedConcept: Record<string, unknown> = {
      ...prevConcept,
      stages: input.stages,
      problemStatement: input.stages.concept.problemStatement,
      pedagogicalRationale: input.stages.concept.pedagogicalRationale,
      scopeBoundaries: input.stages.concept.scopeBoundaries,
      ...(dirty.has('concept') || !prevConcept['learningProblem']
        ? { learningProblem: input.stages.concept.problemStatement.trim() }
        : {}),
      ...(dirty.has('concept') || !prevConcept['intendedTransformation']
        ? { intendedTransformation: input.stages.concept.pedagogicalRationale.trim() }
        : {}),
    };

    const mergedNeedsMeta: Record<string, unknown> = {
      ...prevNeedsMeta,
      ...input.stages.needs_analysis,
    };

    await tx
      .update(schema.learningProjects)
      .set({
        ...(input.status ? { status: input.status } : {}),
        ...(input.progressPercent !== undefined ? { progressPercent: input.progressPercent } : {}),
        ...(input.currentStage ? { currentStage: input.currentStage } : {}),
        conceptData: mergedConcept,
        needsAnalysisData: mergedNeedsMeta,
        updatedAt: new Date(),
      })
      .where(
        and(eq(schema.learningProjects.id, projectId), eq(schema.learningProjects.ownerId, ownerId)),
      );

    // 1. Needs Analysis (always upsert if dirty or missing)
    const [existingNeeds] = await tx
      .select({ id: schema.needsAnalyses.id })
      .from(schema.needsAnalyses)
      .where(
        and(
          eq(schema.needsAnalyses.projectId, projectId),
          eq(schema.needsAnalyses.ownerId, ownerId),
        ),
      )
      .limit(1);

    if (dirty.has('needs_analysis') || !existingNeeds) {
      const learnerProfile =
        input.brief?.targetAudience ?? existingProject.targetAudience ?? '';
      const constraints =
        input.brief?.constraints ?? existingProject.learningConstraints ?? '';
      const availableResources =
        input.brief?.availableResources ?? existingProject.availableResources ?? '';

      await tx
        .insert(schema.needsAnalyses)
        .values({
          projectId,
          ownerId,
          learnerProfile,
          priorKnowledge: input.stages.needs_analysis.priorMastery,
          learningGaps: input.stages.needs_analysis.learnerChallenges,
          learningContext: input.stages.needs_analysis.contextualFactors,
          constraints,
          availableResources,
        })
        .onConflictDoUpdate({
          target: schema.needsAnalyses.projectId,
          set: {
            learnerProfile,
            priorKnowledge: input.stages.needs_analysis.priorMastery,
            learningGaps: input.stages.needs_analysis.learnerChallenges,
            learningContext: input.stages.needs_analysis.contextualFactors,
            constraints,
            availableResources,
            updatedAt: new Date(),
          },
        });
    }

    // 2. Learning Objectives
    if (dirty.has('objectives')) {
      const existingRows = await tx
        .select({ id: schema.learningObjectives.id })
        .from(schema.learningObjectives)
        .where(
          and(
            eq(schema.learningObjectives.projectId, projectId),
            eq(schema.learningObjectives.ownerId, ownerId),
          ),
        );
      const existingIds = new Set(existingRows.map((r) => r.id));
      const keptIds: number[] = [];

      for (let idx = 0; idx < input.stages.objectives.items.length; idx += 1) {
        const item = input.stages.objectives.items[idx];
        const statement = item.statement.trim();
        const criteria = item.measurableEvidence.trim();
        if (!statement && !criteria) continue;

        const actionVerb = deriveActionVerb(item.level, statement);
        const numericId =
          item.id && NUMERIC_ID_REGEX.test(item.id) ? Number(item.id) : null;

        if (numericId !== null && existingIds.has(numericId)) {
          keptIds.push(numericId);
          await tx
            .update(schema.learningObjectives)
            .set({
              actionVerb,
              expectedPerformance: statement || criteria,
              criteriaForSuccess: criteria,
              statement: statement || criteria,
              sortOrder: idx,
              updatedAt: new Date(),
            })
            .where(
              and(
                eq(schema.learningObjectives.id, numericId),
                eq(schema.learningObjectives.projectId, projectId),
                eq(schema.learningObjectives.ownerId, ownerId),
              ),
            );
        } else {
          const [inserted] = await tx
            .insert(schema.learningObjectives)
            .values({
              projectId,
              ownerId,
              domain: 'cognitive',
              actionVerb,
              expectedPerformance: statement || criteria,
              criteriaForSuccess: criteria,
              statement: statement || criteria,
              sortOrder: idx,
            })
            .returning({ id: schema.learningObjectives.id });
          if (inserted) keptIds.push(inserted.id);
        }
      }

      if (keptIds.length === 0) {
        if (existingIds.size > 0) {
          await tx
            .delete(schema.learningObjectives)
            .where(
              and(
                eq(schema.learningObjectives.projectId, projectId),
                eq(schema.learningObjectives.ownerId, ownerId),
              ),
            );
        }
      } else {
        await tx
          .delete(schema.learningObjectives)
          .where(
            and(
              eq(schema.learningObjectives.projectId, projectId),
              eq(schema.learningObjectives.ownerId, ownerId),
              notInArray(schema.learningObjectives.id, keptIds),
            ),
          );
      }
    }

    // 3. Course Modules (Architecture)
    if (dirty.has('architecture')) {
      const existingMods = await tx
        .select({ id: schema.courseModules.id })
        .from(schema.courseModules)
        .where(
          and(
            eq(schema.courseModules.projectId, projectId),
            eq(schema.courseModules.ownerId, ownerId),
          ),
        );
      const existingIds = new Set(existingMods.map((r) => r.id));
      const keptIds: string[] = [];

      for (let idx = 0; idx < input.stages.architecture.modules.length; idx += 1) {
        const mod = input.stages.architecture.modules[idx];
        const title = mod.title.trim();
        if (!title) continue;

        const durationMinutes = parseDurationMinutes(mod.duration);
        const isExistingUuid = Boolean(mod.id && UUID_REGEX.test(mod.id) && existingIds.has(mod.id));

        if (isExistingUuid && mod.id) {
          keptIds.push(mod.id);
          await tx
            .update(schema.courseModules)
            .set({
              title,
              description: mod.focus.trim(),
              estimatedDurationMinutes: durationMinutes,
              sequenceOrder: idx,
              updatedAt: new Date(),
            })
            .where(
              and(
                eq(schema.courseModules.id, mod.id),
                eq(schema.courseModules.projectId, projectId),
                eq(schema.courseModules.ownerId, ownerId),
              ),
            );
        } else {
          const [inserted] = await tx
            .insert(schema.courseModules)
            .values({
              projectId,
              ownerId,
              title,
              description: mod.focus.trim(),
              estimatedDurationMinutes: durationMinutes,
              sequenceOrder: idx,
            })
            .returning({ id: schema.courseModules.id });
          if (inserted) keptIds.push(inserted.id);
        }
      }

      // Only delete modules removed by the user if they have no child sessions, preserving studio sessions
      const removedIds = existingMods
        .map((m) => m.id)
        .filter((id) => !keptIds.includes(id));

      if (removedIds.length > 0) {
        const sessionsOnRemoved = await tx
          .select({ moduleId: schema.courseSessions.moduleId })
          .from(schema.courseSessions)
          .where(
            and(
              eq(schema.courseSessions.projectId, projectId),
              eq(schema.courseSessions.ownerId, ownerId),
              inArray(schema.courseSessions.moduleId, removedIds),
            ),
          );
        const protectedIds = new Set(sessionsOnRemoved.map((s) => s.moduleId));
        const safeToDelete = removedIds.filter((id) => !protectedIds.has(id));
        if (safeToDelete.length > 0) {
          await tx
            .delete(schema.courseModules)
            .where(
              and(
                eq(schema.courseModules.projectId, projectId),
                eq(schema.courseModules.ownerId, ownerId),
                inArray(schema.courseModules.id, safeToDelete),
              ),
            );
        }
      }
    }

    // 4. Instructional Methodology
    if (dirty.has('methodology')) {
      const m = input.stages.methodology;
      const parts: string[] = [];
      if (m.primaryStrategy.trim()) parts.push(`Primary strategy: ${m.primaryStrategy.trim()}`);
      if (m.facilitationNotes.trim()) parts.push(`Facilitation: ${m.facilitationNotes.trim()}`);
      if (m.inclusionStrategy.trim()) parts.push(`Inclusion: ${m.inclusionStrategy.trim()}`);
      const rationale = parts.join('\n\n');

      const [existingMethod] = await tx
        .select()
        .from(schema.instructionalMethodologies)
        .where(
          and(
            eq(schema.instructionalMethodologies.projectId, projectId),
            eq(schema.instructionalMethodologies.ownerId, ownerId),
          ),
        )
        .limit(1);

      await tx
        .insert(schema.instructionalMethodologies)
        .values({
          projectId,
          ownerId,
          selectedMethods: existingMethod?.selectedMethods ?? [],
          objectiveFocus: existingMethod?.objectiveFocus ?? 'application',
          learnerLevel: existingMethod?.learnerLevel ?? 'intermediate',
          contentNature: existingMethod?.contentNature ?? 'applied',
          contextConstraints:
            existingMethod?.contextConstraints ?? existingProject.learningConstraints ?? '',
          rationale,
        })
        .onConflictDoUpdate({
          target: schema.instructionalMethodologies.projectId,
          set: {
            rationale,
            updatedAt: new Date(),
          },
        });
    }

    // 5. Learning Content Overview (anchored workspace sections)
    if (dirty.has('content')) {
      const existingSections = await tx
        .select()
        .from(schema.learningContentSections)
        .where(
          and(
            eq(schema.learningContentSections.projectId, projectId),
            eq(schema.learningContentSections.ownerId, ownerId),
          ),
        );
      const byHeading = new Map(existingSections.map((s) => [s.heading, s]));

      const entries: Array<{ heading: string; value: string; order: number }> = [
        {
          heading: WORKSPACE_CONTENT_HEADINGS.keyConcepts,
          value: input.stages.content.keyConcepts.trim(),
          order: 0,
        },
        {
          heading: WORKSPACE_CONTENT_HEADINGS.readingGuide,
          value: input.stages.content.readingGuide.trim(),
          order: 1,
        },
        {
          heading: WORKSPACE_CONTENT_HEADINGS.terminologyNotes,
          value: input.stages.content.terminologyNotes.trim(),
          order: 2,
        },
      ];

      for (const entry of entries) {
        const match = byHeading.get(entry.heading);
        if (match && entry.value) {
          await tx
            .update(schema.learningContentSections)
            .set({
              explanation: entry.value,
              sortOrder: entry.order,
              updatedAt: new Date(),
            })
            .where(
              and(
                eq(schema.learningContentSections.id, match.id),
                eq(schema.learningContentSections.projectId, projectId),
                eq(schema.learningContentSections.ownerId, ownerId),
              ),
            );
        } else if (!match && entry.value) {
          await tx.insert(schema.learningContentSections).values({
            projectId,
            ownerId,
            heading: entry.heading,
            explanation: entry.value,
            sortOrder: entry.order,
          });
        } else if (match && !entry.value) {
          await tx
            .delete(schema.learningContentSections)
            .where(
              and(
                eq(schema.learningContentSections.id, match.id),
                eq(schema.learningContentSections.projectId, projectId),
                eq(schema.learningContentSections.ownerId, ownerId),
              ),
            );
        }
      }
    }

    // 6. Learning Activities
    if (dirty.has('activities')) {
      const existingRows = await tx
        .select({ id: schema.learningActivities.id })
        .from(schema.learningActivities)
        .where(
          and(
            eq(schema.learningActivities.projectId, projectId),
            eq(schema.learningActivities.ownerId, ownerId),
          ),
        );
      const existingIds = new Set(existingRows.map((r) => r.id));
      const keptIds: number[] = [];

      for (let idx = 0; idx < input.stages.activities.items.length; idx += 1) {
        const item = input.stages.activities.items[idx];
        const title = item.title.trim();
        if (!title) continue;

        const category = mapModalityToCategory(item.modality);
        const durationMinutes = parseDurationMinutes(item.duration);
        const instructions = item.instructions.trim();
        const numericId =
          item.id && NUMERIC_ID_REGEX.test(item.id) ? Number(item.id) : null;

        if (numericId !== null && existingIds.has(numericId)) {
          keptIds.push(numericId);
          await tx
            .update(schema.learningActivities)
            .set({
              title,
              category,
              durationMinutes,
              instructions,
              sortOrder: idx,
              updatedAt: new Date(),
            })
            .where(
              and(
                eq(schema.learningActivities.id, numericId),
                eq(schema.learningActivities.projectId, projectId),
                eq(schema.learningActivities.ownerId, ownerId),
              ),
            );
        } else {
          const [inserted] = await tx
            .insert(schema.learningActivities)
            .values({
              projectId,
              ownerId,
              title,
              category,
              durationMinutes,
              instructions,
              sortOrder: idx,
            })
            .returning({ id: schema.learningActivities.id });
          if (inserted) keptIds.push(inserted.id);
        }
      }

      if (keptIds.length === 0) {
        if (existingIds.size > 0) {
          await tx
            .delete(schema.learningActivities)
            .where(
              and(
                eq(schema.learningActivities.projectId, projectId),
                eq(schema.learningActivities.ownerId, ownerId),
              ),
            );
        }
      } else {
        await tx
          .delete(schema.learningActivities)
          .where(
            and(
              eq(schema.learningActivities.projectId, projectId),
              eq(schema.learningActivities.ownerId, ownerId),
              notInArray(schema.learningActivities.id, keptIds),
            ),
          );
      }
    }

    // 7. Assessments
    if (dirty.has('assessment')) {
      const existingRows = await tx
        .select({ id: schema.assessments.id })
        .from(schema.assessments)
        .where(
          and(
            eq(schema.assessments.projectId, projectId),
            eq(schema.assessments.ownerId, ownerId),
          ),
        );
      const existingIds = new Set(existingRows.map((r) => r.id));
      const keptIds: number[] = [];

      for (let idx = 0; idx < input.stages.assessment.items.length; idx += 1) {
        const item = input.stages.assessment.items[idx];
        const title = item.title.trim();
        if (!title) continue;

        const weightPercent = parseWeightPercent(item.weight);
        const criteria = item.criteria.trim();
        const numericId =
          item.id && NUMERIC_ID_REGEX.test(item.id) ? Number(item.id) : null;

        if (numericId !== null && existingIds.has(numericId)) {
          keptIds.push(numericId);
          await tx
            .update(schema.assessments)
            .set({
              title,
              type: item.type,
              weightPercent,
              criteria,
              sortOrder: idx,
              updatedAt: new Date(),
            })
            .where(
              and(
                eq(schema.assessments.id, numericId),
                eq(schema.assessments.projectId, projectId),
                eq(schema.assessments.ownerId, ownerId),
              ),
            );
        } else {
          const [inserted] = await tx
            .insert(schema.assessments)
            .values({
              projectId,
              ownerId,
              title,
              type: item.type,
              weightPercent,
              criteria,
              sortOrder: idx,
            })
            .returning({ id: schema.assessments.id });
          if (inserted) keptIds.push(inserted.id);
        }
      }

      if (keptIds.length === 0) {
        if (existingIds.size > 0) {
          await tx
            .delete(schema.assessments)
            .where(
              and(
                eq(schema.assessments.projectId, projectId),
                eq(schema.assessments.ownerId, ownerId),
              ),
            );
        }
      } else {
        await tx
          .delete(schema.assessments)
          .where(
            and(
              eq(schema.assessments.projectId, projectId),
              eq(schema.assessments.ownerId, ownerId),
              notInArray(schema.assessments.id, keptIds),
            ),
          );
      }
    }

    // 8. Quality Reviews checklist
    if (dirty.has('quality')) {
      const notes = input.stages.quality.reviewNotes.trim();
      for (const checkKey of WORKSPACE_QUALITY_KEYS) {
        const checked = Boolean(input.stages.quality.checks[checkKey]);
        const categoryKey = `workspace.${checkKey}`;
        const status = checked ? 'meets-standard' : 'not-reviewed';
        await tx
          .insert(schema.qualityReviews)
          .values({
            projectId,
            ownerId,
            categoryKey,
            status,
            evidenceNotes: notes,
          })
          .onConflictDoUpdate({
            target: [schema.qualityReviews.projectId, schema.qualityReviews.categoryKey],
            set: {
              status,
              evidenceNotes: notes,
              updatedAt: new Date(),
            },
          });
      }
    }
  });

  // Capture a full relational snapshot in version_history + project_versions
  const version = await createVersionSnapshot(
    projectId,
    ownerId,
    input.versionLabel?.trim() || 'Workspace update',
  );

  // Return refreshed authoritative workspace state
  const workspace = await getProjectWorkspace(projectId, ownerId);

  return {
    version,
    workspace,
  };
}
