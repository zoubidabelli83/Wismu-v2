export type PresencePathwayId = 'teaching' | 'public-speaking';

export type CoachingStageId = 'learn' | 'observe' | 'practise' | 'feedback' | 'improve';

export interface PresenceDemonstrationCue {
  setting: string;
  observablePattern: string;
  timingNote: string;
  focusPoints: string[];
  visualMode: 'spatial' | 'vocal' | 'rhythm' | 'structure' | 'interaction' | 'gesture';
}

export interface PresencePracticeActivity {
  title: string;
  durationMinutes: number;
  instructions: string;
  observablePrompt: string;
}

export interface PresenceModule {
  id: string;
  pathway: PresencePathwayId;
  number: number;
  title: string;
  subtitle: string;
  learningObjectives: string[];
  explanation: string;
  demonstrationCue: PresenceDemonstrationCue;
  appropriateUse: string[];
  inappropriateUse: string[];
  practiceActivity: PresencePracticeActivity;
  selfAssessment: string[];
}

export interface PresenceModuleProgress {
  completedStages: CoachingStageId[];
  checkedAssessment: Record<number, boolean>;
  practiceNotes: string;
  feedbackNote: string;
  improvementGoal: string;
}

export function createEmptyModuleProgress(): PresenceModuleProgress {
  return {
    completedStages: [],
    checkedAssessment: {},
    practiceNotes: '',
    feedbackNote: '',
    improvementGoal: '',
  };
}

export function computeModuleProgressPercent(
  module: PresenceModule,
  progress?: PresenceModuleProgress,
): number {
  if (!progress) return 0;
  const totalUnits = 5 + module.selfAssessment.length;
  if (totalUnits <= 0) return 0;
  const doneStages = progress.completedStages.length;
  const doneChecks = Object.values(progress.checkedAssessment).filter(Boolean).length;
  return Math.round(((doneStages + doneChecks) / totalUnits) * 100);
}
