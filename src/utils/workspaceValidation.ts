import type {
  StageCompletionStatus,
  WorkspaceStageId,
  WorkspaceStagesData,
} from '../types/workspace.ts';
import { WORKSPACE_STAGE_ORDER } from '../data/workspaceConfig.ts';

export interface StageEvaluation {
  status: StageCompletionStatus;
  missingFields: string[];
}

export function evaluateStage(
  stageId: WorkspaceStageId,
  stages: WorkspaceStagesData,
): StageEvaluation {
  const missing: string[] = [];
  let hasAnyContent = false;

  switch (stageId) {
    case 'concept': {
      const s = stages.concept;
      hasAnyContent = Boolean(
        s.problemStatement.trim() || s.pedagogicalRationale.trim() || s.scopeBoundaries.trim(),
      );
      if (!s.problemStatement.trim()) missing.push('problemStatement');
      if (!s.pedagogicalRationale.trim()) missing.push('pedagogicalRationale');
      if (!s.scopeBoundaries.trim()) missing.push('scopeBoundaries');
      break;
    }
    case 'needs_analysis': {
      const s = stages.needs_analysis;
      hasAnyContent = Boolean(
        s.learnerChallenges.trim() ||
          s.priorMastery.trim() ||
          s.contextualFactors.trim() ||
          s.successIndicators.trim(),
      );
      if (!s.learnerChallenges.trim()) missing.push('learnerChallenges');
      if (!s.priorMastery.trim()) missing.push('priorMastery');
      if (!s.successIndicators.trim()) missing.push('successIndicators');
      break;
    }
    case 'objectives': {
      const s = stages.objectives;
      hasAnyContent = Boolean(s.overarchingGoal.trim() || s.items.length > 0);
      if (!s.overarchingGoal.trim()) missing.push('overarchingGoal');
      if (s.items.length === 0) missing.push('objectiveItems');
      else if (s.items.some((item) => !item.statement.trim() || !item.measurableEvidence.trim())) {
        missing.push('objectiveIncomplete');
      }
      break;
    }
    case 'architecture': {
      const s = stages.architecture;
      hasAnyContent = Boolean(s.sequencingApproach.trim() || s.modules.length > 0);
      if (!s.sequencingApproach.trim()) missing.push('sequencingApproach');
      if (s.modules.length === 0) missing.push('moduleItems');
      else if (s.modules.some((m) => !m.title.trim())) {
        missing.push('moduleIncomplete');
      }
      break;
    }
    case 'methodology': {
      const s = stages.methodology;
      hasAnyContent = Boolean(
        s.primaryStrategy.trim() || s.facilitationNotes.trim() || s.inclusionStrategy.trim(),
      );
      if (!s.primaryStrategy.trim()) missing.push('primaryStrategy');
      if (!s.facilitationNotes.trim()) missing.push('facilitationNotes');
      break;
    }
    case 'content': {
      const s = stages.content;
      hasAnyContent = Boolean(
        s.keyConcepts.trim() || s.readingGuide.trim() || s.terminologyNotes.trim(),
      );
      if (!s.keyConcepts.trim()) missing.push('keyConcepts');
      if (!s.readingGuide.trim()) missing.push('readingGuide');
      break;
    }
    case 'activities': {
      const s = stages.activities;
      hasAnyContent = Boolean(s.engagementApproach.trim() || s.items.length > 0);
      if (!s.engagementApproach.trim()) missing.push('engagementApproach');
      if (s.items.length === 0) missing.push('activityItems');
      break;
    }
    case 'assessment': {
      const s = stages.assessment;
      hasAnyContent = Boolean(
        s.alignmentSummary.trim() || s.feedbackApproach.trim() || s.items.length > 0,
      );
      if (!s.alignmentSummary.trim()) missing.push('alignmentSummary');
      if (s.items.length === 0) missing.push('assessmentItems');
      break;
    }
    case 'quality': {
      const s = stages.quality;
      const checkedCount = Object.values(s.checks).filter(Boolean).length;
      hasAnyContent = checkedCount > 0 || Boolean(s.reviewNotes.trim());
      if (checkedCount < 5) missing.push('qualityChecks');
      if (!s.reviewNotes.trim()) missing.push('reviewNotes');
      break;
    }
  }

  if (!hasAnyContent) {
    return { status: 'not_started', missingFields: missing };
  }
  if (missing.length === 0) {
    return { status: 'complete', missingFields: [] };
  }
  return { status: 'incomplete', missingFields: missing };
}

export function computeWorkspaceProgress(stages: WorkspaceStagesData): number {
  const completedCount = WORKSPACE_STAGE_ORDER.filter(
    (id) => evaluateStage(id, stages).status === 'complete',
  ).length;
  return Math.round((completedCount / WORKSPACE_STAGE_ORDER.length) * 100);
}

export function cloneStages(stages: WorkspaceStagesData): WorkspaceStagesData {
  return {
    concept: { ...stages.concept },
    needs_analysis: { ...stages.needs_analysis },
    objectives: {
      overarchingGoal: stages.objectives.overarchingGoal,
      items: stages.objectives.items.map((item) => ({ ...item })),
    },
    architecture: {
      sequencingApproach: stages.architecture.sequencingApproach,
      modules: stages.architecture.modules.map((m) => ({ ...m })),
    },
    methodology: { ...stages.methodology },
    content: { ...stages.content },
    activities: {
      engagementApproach: stages.activities.engagementApproach,
      items: stages.activities.items.map((a) => ({ ...a })),
    },
    assessment: {
      alignmentSummary: stages.assessment.alignmentSummary,
      feedbackApproach: stages.assessment.feedbackApproach,
      items: stages.assessment.items.map((a) => ({ ...a })),
    },
    quality: {
      checks: { ...stages.quality.checks },
      reviewNotes: stages.quality.reviewNotes,
    },
  };
}
