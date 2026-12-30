import type { CoachingStageId } from '../../types/presence.ts';

export interface StudioTranslations {
  layout: {
    inMemoryBadge: string;
    updatedLocallyPrefix: string;
    myProjects: string;
    backToDashboard: string;
    frontendOnlyTitle: string;
    frontendOnlyBody: string;
    otherStudiosPrefix: string;
  };
  common: {
    saveInMemory: string;
    clearDraft: string;
    add: string;
    delete: string;
    remove: string;
    searchPlaceholder: string;
    minutesUnit: string;
    all: string;
    selected: string;
    planned: string;
    inProgress: string;
    completed: string;
    notDefinedYet: string;
    aiPlannedButton: string;
    aiNotConnectedTitle: string;
    aiNotConnectedBody: string;
    curriculumLanguageNotice: string;
  };
  presence: {
    brandTitle: string;
    subtitle: string;
    specialistBadge: string;
    overviewHeading: string;
    overviewBody: string;
    tabOverview: string;
    tabTeaching: string;
    tabPublicSpeaking: string;
    tabVideoAnalysis: string;
    exploreTeaching: string;
    explorePublicSpeaking: string;
    openPathway: string;
    startModuleOne: string;
    pathwayLabel: string;
    modulesCountUnit: string;
    startedThisSession: string;
    sessionProgressAcross: string;
    moduleProgress: string;
    searchModulesPlaceholder: string;
    searchModulesAria: string;
    noModulesMatch: string;
    pathwayA: {
      code: string;
      title: string;
      description: string;
    };
    pathwayB: {
      code: string;
      title: string;
      description: string;
    };
    coachingCycle: {
      ariaLabel: string;
      headerLine: string;
      stages: Record<CoachingStageId, { label: string; hint: string }>;
    };
    moduleView: {
      allModulesPrefix: string;
      previousModule: string;
      nextModule: string;
      moduleBadgePrefix: string;
      sessionProgress: string;
      progressFormulaPrefix: string;
      learningObjectives: string;
      explanationHeading: string;
      appropriateUse: string;
      inappropriateUse: string;
      practiceActivityPrefix: string;
      observationPrompt: string;
      practiceNotesLabel: string;
      practiceNotesPlaceholder: string;
      videoPlannedHint: string;
      futureVideoButton: string;
      selfAssessmentTitle: string;
      selfAssessmentSubtitle: string;
      feedbackHeading: string;
      feedbackSubtitle: string;
      feedbackLabel: string;
      improvementLabel: string;
    };
    demonstration: {
      header: string;
      setting: string;
      observablePattern: string;
      timingCue: string;
      focusMarkers: string;
    };
    videoPreview: {
      calloutBadge: string;
      calloutTitle: string;
      calloutBody: string;
      viewPreviewButton: string;
      alertTitle: string;
      alertBody: string;
      roadmapBadge: string;
      cardTitle: string;
      cardSubtitle: string;
      dropzoneTitle: string;
      dropzoneBody: string;
      uploadButton: string;
      signalsHeading: string;
      signals: Array<{ title: string; detail: string }>;
      exclusionsHeading: string;
      exclusions: string[];
      privacyHeading: string;
      privacyItems: string[];
    };
  };
}
