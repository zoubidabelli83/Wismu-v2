import { and, eq } from 'drizzle-orm';
import { db, schema } from '../../database/client.ts';
import { assertProjectOwner } from '../projectService.ts';
import { getAiConfig } from './aiConfig.ts';

export interface ProjectAiContext {
  projectId: number;
  title: string;
  subject: string;
  description: string;
  targetAudience: string;
  educationLevel: string;
  learnerCount: number;
  deliveryFormat: string;
  duration: string;
  instructionLanguage: string;
  educationalContext: string;
  prerequisites: string;
  availableResources: string;
  learningConstraints: string;
  currentStage: string;
  needsAnalysis: {
    learnerProfile: string;
    priorKnowledge: string;
    learningGaps: string;
    learningContext: string;
    constraints: string;
    availableResources: string;
  } | null;
  objectives: Array<{
    domain: string;
    actionVerb: string;
    statement: string;
  }>;
  modules: Array<{
    title: string;
    description: string;
    estimatedDurationMinutes: number;
    sessions: Array<{
      title: string;
      durationMinutes: number;
      learningOutcomes: string[];
    }>;
  }>;
  activities: Array<{
    category: string;
    title: string;
    durationMinutes: number;
  }>;
  assessments: Array<{
    type: string;
    title: string;
    weightPercent: number;
  }>;
}

/**
 * Retrieves sanitized pedagogical project context strictly from PostgreSQL
 * for the authenticated owner. Never includes credentials, emails, UIDs, or secrets.
 */
export class AIContextBuilder {
  static async build(projectId: number | null | undefined, ownerId: number): Promise<ProjectAiContext | null> {
    if (!projectId) return null;

    const project = await assertProjectOwner(projectId, ownerId);

    const [needsRows, objectivesRows, modulesRows, sessionsRows, activitiesRows, assessmentsRows] =
      await Promise.all([
        db
          .select({
            learnerProfile: schema.needsAnalyses.learnerProfile,
            priorKnowledge: schema.needsAnalyses.priorKnowledge,
            learningGaps: schema.needsAnalyses.learningGaps,
            learningContext: schema.needsAnalyses.learningContext,
            constraints: schema.needsAnalyses.constraints,
            availableResources: schema.needsAnalyses.availableResources,
          })
          .from(schema.needsAnalyses)
          .where(
            and(
              eq(schema.needsAnalyses.projectId, projectId),
              eq(schema.needsAnalyses.ownerId, ownerId),
            ),
          )
          .limit(1),
        db
          .select({
            domain: schema.learningObjectives.domain,
            actionVerb: schema.learningObjectives.actionVerb,
            statement: schema.learningObjectives.statement,
          })
          .from(schema.learningObjectives)
          .where(
            and(
              eq(schema.learningObjectives.projectId, projectId),
              eq(schema.learningObjectives.ownerId, ownerId),
            ),
          )
          .limit(20),
        db
          .select({
            id: schema.courseModules.id,
            title: schema.courseModules.title,
            description: schema.courseModules.description,
            estimatedDurationMinutes: schema.courseModules.estimatedDurationMinutes,
          })
          .from(schema.courseModules)
          .where(
            and(
              eq(schema.courseModules.projectId, projectId),
              eq(schema.courseModules.ownerId, ownerId),
            ),
          )
          .limit(20),
        db
          .select({
            moduleId: schema.courseSessions.moduleId,
            title: schema.courseSessions.title,
            durationMinutes: schema.courseSessions.durationMinutes,
            learningOutcomes: schema.courseSessions.learningOutcomes,
          })
          .from(schema.courseSessions)
          .where(
            and(
              eq(schema.courseSessions.projectId, projectId),
              eq(schema.courseSessions.ownerId, ownerId),
            ),
          )
          .limit(50),
        db
          .select({
            category: schema.learningActivities.category,
            title: schema.learningActivities.title,
            durationMinutes: schema.learningActivities.durationMinutes,
          })
          .from(schema.learningActivities)
          .where(
            and(
              eq(schema.learningActivities.projectId, projectId),
              eq(schema.learningActivities.ownerId, ownerId),
            ),
          )
          .limit(20),
        db
          .select({
            type: schema.assessments.type,
            title: schema.assessments.title,
            weightPercent: schema.assessments.weightPercent,
          })
          .from(schema.assessments)
          .where(
            and(
              eq(schema.assessments.projectId, projectId),
              eq(schema.assessments.ownerId, ownerId),
            ),
          )
          .limit(20),
      ]);

    const sessionsByModule = new Map<
      string,
      Array<{ title: string; durationMinutes: number; learningOutcomes: string[] }>
    >();
    for (const s of sessionsRows) {
      const list = sessionsByModule.get(s.moduleId) ?? [];
      list.push({
        title: s.title,
        durationMinutes: s.durationMinutes,
        learningOutcomes: Array.isArray(s.learningOutcomes) ? s.learningOutcomes.slice(0, 10) : [],
      });
      sessionsByModule.set(s.moduleId, list);
    }

    return {
      projectId: project.id,
      title: project.title,
      subject: project.subject,
      description: project.description,
      targetAudience: project.targetAudience,
      educationLevel: project.educationLevel,
      learnerCount: project.learnerCount,
      deliveryFormat: project.deliveryFormat,
      duration: project.duration,
      instructionLanguage: project.instructionLanguage,
      educationalContext: project.educationalContext,
      prerequisites: project.prerequisites,
      availableResources: project.availableResources,
      learningConstraints: project.learningConstraints,
      currentStage: project.currentStage,
      needsAnalysis: needsRows[0] ?? null,
      objectives: objectivesRows,
      modules: modulesRows.map((m) => ({
        title: m.title,
        description: m.description,
        estimatedDurationMinutes: m.estimatedDurationMinutes,
        sessions: sessionsByModule.get(m.id) ?? [],
      })),
      activities: activitiesRows,
      assessments: assessmentsRows,
    };
  }

  static serialize(context: ProjectAiContext | null): string {
    if (!context) return 'No linked learning project provided.';
    const { maxContextChars } = getAiConfig();
    const json = JSON.stringify(context, null, 2);
    if (json.length <= maxContextChars) return json;
    return `${json.slice(0, maxContextChars)}\n...[truncated]`;
  }
}
