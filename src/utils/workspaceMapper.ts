import { createEmptyStages } from '../data/workspaceConfig.ts';
import type {
  BackendDeliveryFormat,
  ProjectRecord,
  ProjectWorkspacePayload,
  VersionRecord,
} from '../services/api/wismuApi.ts';
import type { LearningDesignStageId, StageCompletionState } from '../types/dashboard.ts';
import type {
  DeliveryFormat,
  ProjectBriefData,
  StageCompletionStatus,
  WorkspaceStageId,
  WorkspaceStagesData,
  WorkspaceVersionEntry,
} from '../types/workspace.ts';
import { cloneStages, evaluateStage } from './workspaceValidation.ts';

export function toBackendFormat(format: DeliveryFormat): BackendDeliveryFormat {
  if (format === 'face_to_face') return 'face-to-face';
  return format;
}

export function fromBackendFormat(format: BackendDeliveryFormat): DeliveryFormat {
  if (format === 'face-to-face') return 'face_to_face';
  return format;
}

function mapCategoryToModality(category: string): DeliveryFormat {
  const c = category.toLowerCase();
  if (c === 'online' || c === 'asynchronous' || c === 'virtual') return 'online';
  if (c === 'classroom' || c === 'face-to-face' || c === 'face_to_face' || c === 'in-person') {
    return 'face_to_face';
  }
  return 'blended';
}

function mapAssessmentType(type: string): 'diagnostic' | 'formative' | 'summative' {
  if (type === 'diagnostic' || type === 'summative') return type;
  return 'formative';
}

export function formatWorkspaceDateTime(iso: string, locale: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(locale === 'ar' ? 'ar' : locale === 'fr' ? 'fr-FR' : 'en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function mapRecordToBrief(p: ProjectRecord): ProjectBriefData {
  return {
    title: p.title,
    discipline: p.subject,
    description: p.description,
    targetAudience: p.targetAudience,
    learnerLevel: p.educationLevel,
    learnerCount: String(p.learnerCount || ''),
    deliveryFormat: fromBackendFormat(p.deliveryFormat),
    duration: p.duration,
    instructionLanguage: p.instructionLanguage || 'en',
    countryContext: p.educationalContext,
    prerequisites: p.prerequisites,
    availableResources: p.availableResources,
    constraints: p.learningConstraints,
  };
}

/**
 * Hydrates the nine-stage Project Workspace model from the authoritative
 * relational PostgreSQL workspace payload, falling back to `conceptData.stages`
 * only for workspace-only narrative fields or when relational rows are absent.
 */
export function mapWorkspaceToStages(ws: ProjectWorkspacePayload): WorkspaceStagesData {
  const base = createEmptyStages();
  const conceptData =
    ws.project.conceptData && typeof ws.project.conceptData === 'object'
      ? ws.project.conceptData
      : {};
  const storedStages =
    'stages' in conceptData && conceptData['stages'] && typeof conceptData['stages'] === 'object'
      ? (conceptData['stages'] as Partial<WorkspaceStagesData>)
      : null;

  const merged: WorkspaceStagesData = storedStages
    ? {
        concept: { ...base.concept, ...(storedStages.concept ?? {}) },
        needs_analysis: { ...base.needs_analysis, ...(storedStages.needs_analysis ?? {}) },
        objectives: {
          overarchingGoal: storedStages.objectives?.overarchingGoal ?? base.objectives.overarchingGoal,
          items: Array.isArray(storedStages.objectives?.items)
            ? storedStages.objectives.items.map((item) => ({ ...item }))
            : base.objectives.items,
        },
        architecture: {
          sequencingApproach:
            storedStages.architecture?.sequencingApproach ?? base.architecture.sequencingApproach,
          modules: Array.isArray(storedStages.architecture?.modules)
            ? storedStages.architecture.modules.map((m) => ({ ...m }))
            : base.architecture.modules,
        },
        methodology: { ...base.methodology, ...(storedStages.methodology ?? {}) },
        content: { ...base.content, ...(storedStages.content ?? {}) },
        activities: {
          engagementApproach:
            storedStages.activities?.engagementApproach ?? base.activities.engagementApproach,
          items: Array.isArray(storedStages.activities?.items)
            ? storedStages.activities.items.map((a) => ({ ...a }))
            : base.activities.items,
        },
        assessment: {
          alignmentSummary:
            storedStages.assessment?.alignmentSummary ?? base.assessment.alignmentSummary,
          feedbackApproach:
            storedStages.assessment?.feedbackApproach ?? base.assessment.feedbackApproach,
          items: Array.isArray(storedStages.assessment?.items)
            ? storedStages.assessment.items.map((a) => ({ ...a }))
            : base.assessment.items,
        },
        quality: {
          checks: { ...base.quality.checks, ...(storedStages.quality?.checks ?? {}) },
          reviewNotes: storedStages.quality?.reviewNotes ?? base.quality.reviewNotes,
        },
      }
    : base;

  // Concept Studio sync
  if (typeof conceptData['learningProblem'] === 'string' && conceptData['learningProblem'].trim()) {
    if (!merged.concept.problemStatement.trim()) {
      merged.concept.problemStatement = conceptData['learningProblem'];
    }
  }
  if (
    typeof conceptData['intendedTransformation'] === 'string' &&
    conceptData['intendedTransformation'].trim()
  ) {
    if (!merged.concept.pedagogicalRationale.trim()) {
      merged.concept.pedagogicalRationale = conceptData['intendedTransformation'];
    }
  }
  if (typeof conceptData['scopeBoundaries'] === 'string' && conceptData['scopeBoundaries'].trim()) {
    if (!merged.concept.scopeBoundaries.trim()) {
      merged.concept.scopeBoundaries = conceptData['scopeBoundaries'];
    }
  }

  // Prefer normalized relational needs_analyses fields whenever populated
  if (ws.needsAnalysis) {
    if (ws.needsAnalysis.learningGaps.trim()) {
      merged.needs_analysis.learnerChallenges = ws.needsAnalysis.learningGaps;
    }
    if (ws.needsAnalysis.priorKnowledge.trim()) {
      merged.needs_analysis.priorMastery = ws.needsAnalysis.priorKnowledge;
    }
    if (ws.needsAnalysis.learningContext.trim()) {
      merged.needs_analysis.contextualFactors = ws.needsAnalysis.learningContext;
    }
  }

  // Hydrate relational objectives whenever present (preserves real DB IDs)
  if (ws.objectives.length > 0) {
    merged.objectives.items = ws.objectives.map((o) => ({
      id: String(o.id),
      statement: o.expectedPerformance || o.statement || '',
      level: o.actionVerb || 'Apply',
      measurableEvidence: o.criteriaForSuccess || '',
    }));
  }

  // Hydrate relational course_modules whenever present (preserves real UUID IDs)
  if (ws.modules.length > 0) {
    merged.architecture.modules = ws.modules.map((m) => ({
      id: m.id,
      title: m.title,
      duration: m.estimatedDurationMinutes > 0 ? `${m.estimatedDurationMinutes} min` : '',
      focus: m.description || '',
    }));
  }

  // Hydrate methodology rationale when workspace fields are empty
  if (ws.methodology) {
    const rationale = ws.methodology.rationale?.trim() ?? '';
    if (!merged.methodology.primaryStrategy.trim() && rationale) {
      merged.methodology.primaryStrategy = rationale;
    } else if (
      !merged.methodology.primaryStrategy.trim() &&
      Array.isArray(ws.methodology.selectedMethods) &&
      ws.methodology.selectedMethods.length > 0
    ) {
      merged.methodology.primaryStrategy = ws.methodology.selectedMethods.join(', ');
    }
  }

  // Hydrate anchored content sections when present
  const contentSections = ws.contentSections ?? [];
  if (contentSections.length > 0) {
    for (const sec of contentSections) {
      const heading = sec.heading.toLowerCase();
      if (heading === 'key concepts' && sec.explanation.trim()) {
        merged.content.keyConcepts = sec.explanation;
      } else if (heading === 'reading guide' && sec.explanation.trim()) {
        merged.content.readingGuide = sec.explanation;
      } else if (heading === 'terminology notes' && sec.explanation.trim()) {
        merged.content.terminologyNotes = sec.explanation;
      }
    }
  }

  // Hydrate relational activities whenever present (preserves real DB IDs)
  if (ws.activities.length > 0) {
    merged.activities.items = ws.activities.map((a) => ({
      id: String(a.id),
      title: a.title,
      modality: mapCategoryToModality(a.category),
      duration: a.durationMinutes > 0 ? `${a.durationMinutes} min` : '',
      instructions: a.instructions || '',
    }));
  }

  // Hydrate relational assessments whenever present (preserves real DB IDs)
  if (ws.assessments.length > 0) {
    merged.assessment.items = ws.assessments.map((a) => ({
      id: String(a.id),
      title: a.title,
      type: mapAssessmentType(a.type),
      weight: a.weightPercent > 0 ? `${a.weightPercent}%` : '',
      criteria: a.criteria || '',
    }));
  }

  // Hydrate workspace quality checklist flags from normalized quality_reviews
  const qualityReviews = ws.qualityReviews ?? [];
  if (qualityReviews.length > 0) {
    const checkKeys: Array<keyof WorkspaceStagesData['quality']['checks']> = [
      'alignmentVerified',
      'outcomesMeasurable',
      'accessibilityReviewed',
      'cognitiveLoadBalanced',
      'assessmentFair',
    ];
    let latestNote = '';
    for (const qr of qualityReviews) {
      if (qr.categoryKey.startsWith('workspace.')) {
        const key = qr.categoryKey.replace('workspace.', '') as keyof WorkspaceStagesData['quality']['checks'];
        if (checkKeys.includes(key)) {
          merged.quality.checks[key] = qr.status === 'meets-standard';
          if (qr.evidenceNotes?.trim() && !latestNote) {
            latestNote = qr.evidenceNotes.trim();
          }
        }
      }
    }
    if (latestNote) {
      merged.quality.reviewNotes = latestNote;
    }
  }

  return merged;
}

/**
 * Extracts real historical stage data from a version_history snapshot row
 * rather than falling back to the current workspace state.
 */
export function extractSnapshotStages(
  snapshot: Record<string, unknown> | undefined,
  fallbackStages: WorkspaceStagesData,
): { stages: WorkspaceStagesData; hasHistoricalData: boolean } {
  if (!snapshot || typeof snapshot !== 'object') {
    return { stages: cloneStages(fallbackStages), hasHistoricalData: false };
  }

  const snapProject =
    snapshot['project'] && typeof snapshot['project'] === 'object'
      ? (snapshot['project'] as Partial<ProjectRecord>)
      : null;

  if (!snapProject) {
    return { stages: cloneStages(fallbackStages), hasHistoricalData: false };
  }

  const syntheticPayload: ProjectWorkspacePayload = {
    project: {
      ...(snapProject as ProjectRecord),
      conceptData:
        snapProject.conceptData && typeof snapProject.conceptData === 'object'
          ? snapProject.conceptData
          : {},
      needsAnalysisData:
        snapProject.needsAnalysisData && typeof snapProject.needsAnalysisData === 'object'
          ? snapProject.needsAnalysisData
          : {},
    },
    needsAnalysis: (snapshot['needsAnalysis'] as ProjectWorkspacePayload['needsAnalysis']) ?? null,
    objectives: Array.isArray(snapshot['objectives'])
      ? (snapshot['objectives'] as ProjectWorkspacePayload['objectives'])
      : [],
    modules: Array.isArray(snapshot['courseModules'])
      ? (snapshot['courseModules'] as ProjectWorkspacePayload['modules'])
      : [],
    sessions: Array.isArray(snapshot['courseSessions'])
      ? (snapshot['courseSessions'] as ProjectWorkspacePayload['sessions'])
      : [],
    contents: Array.isArray(snapshot['learningContents'])
      ? (snapshot['learningContents'] as ProjectWorkspacePayload['contents'])
      : [],
    contentSections: Array.isArray(snapshot['contentSections'])
      ? (snapshot['contentSections'] as NonNullable<ProjectWorkspacePayload['contentSections']>)
      : [],
    activities: Array.isArray(snapshot['activities'])
      ? (snapshot['activities'] as ProjectWorkspacePayload['activities'])
      : [],
    assessments: Array.isArray(snapshot['assessments'])
      ? (snapshot['assessments'] as ProjectWorkspacePayload['assessments'])
      : [],
    methodology: (snapshot['methodology'] as ProjectWorkspacePayload['methodology']) ?? null,
    resources: Array.isArray(snapshot['resources'])
      ? (snapshot['resources'] as ProjectWorkspacePayload['resources'])
      : [],
    qualityReviews: Array.isArray(snapshot['qualityReviews'])
      ? (snapshot['qualityReviews'] as NonNullable<ProjectWorkspacePayload['qualityReviews']>)
      : [],
    qualityReports: Array.isArray(snapshot['qualityReports'])
      ? (snapshot['qualityReports'] as ProjectWorkspacePayload['qualityReports'])
      : [],
    versions: [],
  };

  return { stages: mapWorkspaceToStages(syntheticPayload), hasHistoricalData: true };
}

export function mapVersionEntries(
  rows: VersionRecord[],
  fallbackStages: WorkspaceStagesData,
  locale: string,
): WorkspaceVersionEntry[] {
  return rows.map((v) => {
    const { stages, hasHistoricalData } = extractSnapshotStages(v.snapshot, fallbackStages);
    const completedCount = (
      [
        'concept',
        'needs_analysis',
        'objectives',
        'architecture',
        'methodology',
        'content',
        'activities',
        'assessment',
        'quality',
      ] as WorkspaceStageId[]
    ).filter((id) => evaluateStage(id, stages).status === 'complete').length;

    return {
      id: String(v.id),
      versionNumber: `v${v.versionNumber}`,
      timestamp: formatWorkspaceDateTime(v.createdAt, locale),
      description: v.label,
      snapshot: stages,
      summary: hasHistoricalData
        ? {
            completedStages: completedCount,
            objectives: stages.objectives.items.length,
            modules: stages.architecture.modules.length,
            activities: stages.activities.items.length,
            assessments: stages.assessment.items.length,
          }
        : undefined,
    };
  });
}

function toDashboardState(status: StageCompletionStatus): StageCompletionState {
  if (status === 'complete') return 'complete';
  if (status === 'incomplete') return 'in_progress';
  return 'not_started';
}

export function deriveDashboardStageStates(
  ws: ProjectWorkspacePayload,
): Partial<Record<LearningDesignStageId, StageCompletionState>> {
  const stages = mapWorkspaceToStages(ws);
  return {
    concept: toDashboardState(evaluateStage('concept', stages).status),
    needs_analysis: toDashboardState(evaluateStage('needs_analysis', stages).status),
    learning_objectives: toDashboardState(evaluateStage('objectives', stages).status),
    course_architecture: toDashboardState(evaluateStage('architecture', stages).status),
    methodology: toDashboardState(evaluateStage('methodology', stages).status),
    content: toDashboardState(evaluateStage('content', stages).status),
    activities: toDashboardState(evaluateStage('activities', stages).status),
    assessment: toDashboardState(evaluateStage('assessment', stages).status),
    quality_review: toDashboardState(evaluateStage('quality', stages).status),
  };
}
