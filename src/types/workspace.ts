import type { Language } from './navigation.ts';

export type DeliveryFormat = 'face_to_face' | 'online' | 'blended';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type StageCompletionStatus = 'not_started' | 'incomplete' | 'complete';

export type WorkspaceStageId =
  | 'concept'
  | 'needs_analysis'
  | 'objectives'
  | 'architecture'
  | 'methodology'
  | 'content'
  | 'activities'
  | 'assessment'
  | 'quality';

export interface ProjectBriefData {
  title: string;
  discipline: string;
  description: string;
  targetAudience: string;
  learnerLevel: string;
  learnerCount: string;
  deliveryFormat: DeliveryFormat;
  duration: string;
  instructionLanguage: Language;
  countryContext: string;
  prerequisites: string;
  availableResources: string;
  constraints: string;
}

export interface LearningObjectiveItem {
  id: string;
  statement: string;
  level: string;
  measurableEvidence: string;
}

export interface ArchitectureModuleItem {
  id: string;
  title: string;
  duration: string;
  focus: string;
}

export interface ActivityPlanItem {
  id: string;
  title: string;
  modality: DeliveryFormat;
  duration: string;
  instructions: string;
}

export interface AssessmentItem {
  id: string;
  title: string;
  type: 'diagnostic' | 'formative' | 'summative';
  weight: string;
  criteria: string;
}

export interface WorkspaceStagesData {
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
    items: LearningObjectiveItem[];
  };
  architecture: {
    sequencingApproach: string;
    modules: ArchitectureModuleItem[];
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
    items: ActivityPlanItem[];
  };
  assessment: {
    alignmentSummary: string;
    feedbackApproach: string;
    items: AssessmentItem[];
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
}

export interface WorkspaceSessionProject {
  brief: ProjectBriefData;
  stages: WorkspaceStagesData;
  lastSavedAt: string | null;
  versionCounter: number;
}

export interface WorkspaceVersionEntry {
  id: string;
  versionNumber: string;
  timestamp: string;
  description: string;
  snapshot: WorkspaceStagesData;
  summary?: {
    completedStages: number;
    objectives: number;
    modules: number;
    activities: number;
    assessments: number;
  };
}
