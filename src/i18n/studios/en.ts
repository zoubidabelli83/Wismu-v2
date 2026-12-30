import type { StudioTranslations } from './types.ts';

export const STUDIOS_EN: StudioTranslations = {
  layout: {
    inMemoryBadge: 'In-memory draft · Backend pending',
    updatedLocallyPrefix: 'Updated locally at',
    myProjects: 'My Learning Projects',
    backToDashboard: 'Back to Dashboard',
    frontendOnlyTitle: 'Frontend workspace only — no simulated AI results',
    frontendOnlyBody:
      'Entries you add here are kept in memory for this session only so you can evaluate the studio structure. PostgreSQL persistence, authenticated project linking, and server-side Gemini API assistance will be connected in upcoming backend phases.',
    otherStudiosPrefix: 'Other studios in',
  },
  common: {
    saveInMemory: 'Save in-memory draft',
    clearDraft: 'Clear draft',
    add: 'Add',
    delete: 'Delete',
    remove: 'Remove',
    searchPlaceholder: 'Filter by title or keyword...',
    minutesUnit: 'min',
    all: 'All',
    selected: 'Selected',
    planned: 'Planned',
    inProgress: 'In progress',
    completed: 'Completed',
    notDefinedYet: 'Not defined yet',
    aiPlannedButton: 'AI Assistance (Planned)',
    aiNotConnectedTitle: 'Server-side Gemini API is not yet connected',
    aiNotConnectedBody:
      'Automated drafting and critique will run exclusively through an authenticated server-side endpoint in an upcoming phase. No simulated results are shown.',
    curriculumLanguageNotice:
      'Interface controls are fully translated. Instructional module content remains in English until approved multilingual curriculum editions are added.',
  },
  presence: {
    brandTitle: 'WISMU PRESENCE',
    subtitle:
      'Presentation, Communication & Performance Coach — structured development across two 14-module pathways grounded in observable behaviours.',
    specialistBadge: 'Specialist Feature · Development Pillar',
    overviewHeading: 'Presentation, Communication & Performance Coach',
    overviewBody:
      'Build observable clarity, vocal control, spatial presence, and composed Q&A skills across 28 structured coaching modules. Progress tracking in this preview reflects only your current session checks.',
    tabOverview: 'Overview',
    tabTeaching: 'Pathway A · Teaching (14)',
    tabPublicSpeaking: 'Pathway B · Public Speaking (14)',
    tabVideoAnalysis: 'Future Video Analysis',
    exploreTeaching: 'Explore Pathway A · Teaching',
    explorePublicSpeaking: 'Explore Pathway B · Public Speaking',
    openPathway: 'Open pathway',
    startModuleOne: 'Start Module 01',
    pathwayLabel: 'Pathway',
    modulesCountUnit: 'modules',
    startedThisSession: 'started this session',
    sessionProgressAcross: 'Session progress across',
    moduleProgress: 'Module progress',
    searchModulesPlaceholder: 'Filter modules by title or number...',
    searchModulesAria: 'Search modules',
    noModulesMatch: 'No modules match your search query.',
    pathwayA: {
      code: 'A',
      title: 'Teaching & Pedagogical Delivery',
      description:
        '14 modules covering classroom presence, trainer positioning, eye contact, voice, pauses, questioning, storytelling, and handling live classroom situations.',
    },
    pathwayB: {
      code: 'B',
      title: 'Public Speaking & Persuasive Communication',
      description:
        '14 modules covering speech structure, body language, audience engagement, voice projection, conference talks, pitches, negotiation, Q&A, and stage anxiety.',
    },
    coachingCycle: {
      ariaLabel: 'WISMU PRESENCE Coaching Cycle',
      headerLine:
        'Coaching Cycle · Learn → Observe → Practise → Receive Feedback → Improve',
      stages: {
        learn: { label: 'Learn', hint: 'Review objectives & explanation' },
        observe: { label: 'Observe', hint: 'Study cues & examples' },
        practise: { label: 'Practise', hint: 'Complete rehearsal drill' },
        feedback: { label: 'Receive Feedback', hint: 'Self-check or peer notes' },
        improve: { label: 'Improve', hint: 'Set one focused revision goal' },
      },
    },
    moduleView: {
      allModulesPrefix: 'All modules',
      previousModule: 'Previous module',
      nextModule: 'Next module',
      moduleBadgePrefix: 'Module',
      sessionProgress: 'Session progress',
      progressFormulaPrefix: 'Progress calculated from your coaching cycle and self-assessment checks',
      learningObjectives: 'Learning Objectives',
      explanationHeading: 'Explanation & Principle',
      appropriateUse: 'Examples of Appropriate Use',
      inappropriateUse: 'Contextually Inappropriate Use',
      practiceActivityPrefix: 'Practice Activity',
      observationPrompt: 'Observation prompt:',
      practiceNotesLabel: 'Practice rehearsal notes (in-memory)',
      practiceNotesPlaceholder:
        'Write what worked during your rehearsal or what felt awkward to adjust next.',
      videoPlannedHint: 'Video-based practice analysis is planned for a future release.',
      futureVideoButton: 'Future Video Analysis',
      selfAssessmentTitle: 'Observable Self-Assessment',
      selfAssessmentSubtitle: 'Check behaviours you observed clearly during practice.',
      feedbackHeading: 'Receive Feedback & Plan Improvement',
      feedbackSubtitle:
        'Capture peer feedback or self-review observations and select one clear improvement target for your next delivery.',
      feedbackLabel: 'Feedback received (peer or self-review)',
      improvementLabel: 'Next improvement commitment',
    },
    demonstration: {
      header: 'Demonstration & Visual Pattern',
      setting: 'Setting',
      observablePattern: 'Observable pattern',
      timingCue: 'Timing cue',
      focusMarkers: 'Key focus markers',
    },
    videoPreview: {
      calloutBadge: 'Planned Future Feature',
      calloutTitle: 'Video-Based Practice Analysis (Not Yet Implemented)',
      calloutBody:
        'Inspect the planned ethical preview focused strictly on observable speaking and delivery behaviours—never claiming to infer honesty, personality, or inner emotions.',
      viewPreviewButton: 'View Future Preview',
      alertTitle: 'Planned Future Feature — Video Analysis Is Not Yet Implemented',
      alertBody:
        'This preview outlines how opt-in, video-based practice review will work once secure server-side media storage and processing pipelines are approved and built. No video files are accepted, uploaded, or analyzed in this phase.',
      roadmapBadge: 'Future Roadmap · Not Active',
      cardTitle: 'Video-Based Practice Review (Preview Interface)',
      cardSubtitle: 'Designed exclusively around observable, coachable communication behaviours.',
      dropzoneTitle: 'Practice clip upload disabled (backend not connected)',
      dropzoneBody:
        'Future releases will support short rehearsal recordings stored privately per educator account with full delete controls.',
      uploadButton: 'Upload Rehearsal Video (Planned)',
      signalsHeading: 'Observable Behaviours Planned for Future Feedback',
      signals: [
        {
          title: 'Vocal pacing & rhythm',
          detail: 'Estimated words per minute, pause frequency, pause duration, and volume consistency.',
        },
        {
          title: 'Gaze & framing orientation',
          detail: 'Time spent facing the camera or room zones versus reading notes or screens.',
        },
        {
          title: 'Posture & gesture visibility',
          detail: 'Observable stance stability, pacing patterns, and gesture timing during transitions.',
        },
      ],
      exclusionsHeading: 'Scientific & Ethical Boundaries',
      exclusions: [
        'Does NOT detect or score honesty, deception, or trustworthiness.',
        'Does NOT infer personality traits, character, or psychological profiles.',
        'Does NOT claim to read private inner emotions from facial expressions.',
      ],
      privacyHeading: 'Privacy Architecture (Planned)',
      privacyItems: [
        'Opt-in recording only, strictly isolated to the authenticated user.',
        'Server-side processing only — never exposing provider keys in the browser.',
      ],
    },
  },
};
