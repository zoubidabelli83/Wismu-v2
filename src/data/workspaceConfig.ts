import type {
  ProjectBriefData,
  WorkspaceStageId,
  WorkspaceStagesData,
} from '../types/workspace.ts';
import type { Language } from '../types/navigation.ts';

export const WORKSPACE_STAGE_ORDER: readonly WorkspaceStageId[] = [
  'concept',
  'needs_analysis',
  'objectives',
  'architecture',
  'methodology',
  'content',
  'activities',
  'assessment',
  'quality',
] as const;

export function createEmptyBrief(defaultLanguage: Language): ProjectBriefData {
  return {
    title: '',
    discipline: '',
    description: '',
    targetAudience: '',
    learnerLevel: '',
    learnerCount: '',
    deliveryFormat: 'blended',
    duration: '',
    instructionLanguage: defaultLanguage,
    countryContext: '',
    prerequisites: '',
    availableResources: '',
    constraints: '',
  };
}

export function createEmptyStages(): WorkspaceStagesData {
  return {
    concept: {
      problemStatement: '',
      pedagogicalRationale: '',
      scopeBoundaries: '',
    },
    needs_analysis: {
      learnerChallenges: '',
      priorMastery: '',
      contextualFactors: '',
      successIndicators: '',
    },
    objectives: {
      overarchingGoal: '',
      items: [],
    },
    architecture: {
      sequencingApproach: '',
      modules: [],
    },
    methodology: {
      primaryStrategy: '',
      facilitationNotes: '',
      inclusionStrategy: '',
    },
    content: {
      keyConcepts: '',
      readingGuide: '',
      terminologyNotes: '',
    },
    activities: {
      engagementApproach: '',
      items: [],
    },
    assessment: {
      alignmentSummary: '',
      feedbackApproach: '',
      items: [],
    },
    quality: {
      checks: {
        alignmentVerified: false,
        outcomesMeasurable: false,
        accessibilityReviewed: false,
        cognitiveLoadBalanced: false,
        assessmentFair: false,
      },
      reviewNotes: '',
    },
  };
}
