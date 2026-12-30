import type {
  DeliveryFormat,
  ExperienceLevel,
  StageCompletionStatus,
  WorkspaceStageId,
} from '../types/workspace.ts';
import type { Language } from '../types/navigation.ts';

export interface StageGuidanceCopy {
  title: string;
  shortTitle: string;
  instructions: string;
  explanation: string;
  principles: string[];
  suggestedActions: string[];
  experienceTips: Record<ExperienceLevel, string>;
}

export interface WorkspaceTranslations {
  hub: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyBody: string;
    createBtn: string;
    sessionNoticeTitle: string;
    sessionNoticeBody: string;
  };
  creation: {
    title: string;
    subtitle: string;
    backToHub: string;
    sectionIdentity: string;
    sectionDelivery: string;
    sectionContext: string;
    submit: string;
    fields: {
      title: string;
      titlePlaceholder: string;
      discipline: string;
      disciplinePlaceholder: string;
      description: string;
      descriptionPlaceholder: string;
      targetAudience: string;
      targetAudiencePlaceholder: string;
      learnerLevel: string;
      learnerLevelPlaceholder: string;
      learnerCount: string;
      learnerCountPlaceholder: string;
      deliveryFormat: string;
      duration: string;
      durationPlaceholder: string;
      instructionLanguage: string;
      countryContext: string;
      countryContextPlaceholder: string;
      prerequisites: string;
      prerequisitesPlaceholder: string;
      availableResources: string;
      availableResourcesPlaceholder: string;
      constraints: string;
      constraintsPlaceholder: string;
    };
    validationRequired: string;
    validationPositiveNumber: string;
    deliveryFormats: Record<DeliveryFormat, string>;
  };
  header: {
    statusDraft: string;
    progressLabel: string;
    lastSavedPrefix: string;
    notSavedYet: string;
    saveStatusMemory: string;
    exportBtn: string;
    historyBtn: string;
    closeBtn: string;
  };
  nav: {
    label: string;
    statuses: Record<StageCompletionStatus, string>;
    previous: string;
    next: string;
    saveAndContinue: string;
    saveStage: string;
    savedToast: string;
  };
  guidance: {
    panelTitle: string;
    ruleBasedBadge: string;
    experienceLabel: string;
    experienceLevels: Record<ExperienceLevel, string>;
    currentStageHeading: string;
    principlesHeading: string;
    actionsHeading: string;
    warningsHeading: string;
    noWarnings: string;
    tailoredTipHeading: string;
    missingLabels: Record<string, string>;
  };
  history: {
    title: string;
    description: string;
    emptyTitle: string;
    emptyBody: string;
    colVersion: string;
    colDate: string;
    colDescription: string;
    colAction: string;
    restoreBtn: string;
    restoredNotice: string;
    sessionNote: string;
  };
  exportModal: {
    title: string;
    description: string;
    professionalSectionTitle: string;
    professionalSectionDescription: string;
    documentLanguageLabel: string;
    langEn: string;
    langFr: string;
    langAr: string;
    downloadPdf: string;
    downloadDocx: string;
    exportingPdf: string;
    exportingDocx: string;
    pdfSuccess: string;
    docxSuccess: string;
    exportError: string;
    saveProjectFirst: string;
    noticeTitleWarning: string;
    noticeTitleError: string;
    noticeTitleSuccess: string;
    rawJsonLabel: string;
    downloadJson: string;
    copyJson: string;
    copied: string;
    close: string;
  };
  stageForms: {
    addObjective: string;
    objectiveStatement: string;
    objectiveLevel: string;
    objectiveEvidence: string;
    addModule: string;
    moduleTitle: string;
    moduleDuration: string;
    moduleFocus: string;
    addActivity: string;
    activityTitle: string;
    activityModality: string;
    activityDuration: string;
    activityInstructions: string;
    addAssessment: string;
    assessmentTitle: string;
    assessmentType: string;
    assessmentWeight: string;
    assessmentCriteria: string;
    assessmentTypes: Record<'diagnostic' | 'formative' | 'summative', string>;
    removeItem: string;
    noItemsYet: string;
    labels: {
      problemStatement: string;
      pedagogicalRationale: string;
      scopeBoundaries: string;
      learnerChallenges: string;
      priorMastery: string;
      contextualFactors: string;
      successIndicators: string;
      overarchingGoal: string;
      sequencingApproach: string;
      primaryStrategy: string;
      facilitationNotes: string;
      inclusionStrategy: string;
      keyConcepts: string;
      readingGuide: string;
      terminologyNotes: string;
      engagementApproach: string;
      alignmentSummary: string;
      feedbackApproach: string;
      reviewNotes: string;
      qualityChecks: Record<
        | 'alignmentVerified'
        | 'outcomesMeasurable'
        | 'accessibilityReviewed'
        | 'cognitiveLoadBalanced'
        | 'assessmentFair',
        string
      >;
    };
  };
  stages: Record<WorkspaceStageId, StageGuidanceCopy>;
}

const EN_WORKSPACE: WorkspaceTranslations = {
  hub: {
    title: 'My Learning Projects',
    subtitle:
      'Create, structure, and manage instructional design projects across WISMU’s nine stages.',
    emptyTitle: 'No saved learning projects yet',
    emptyBody:
      'Create your first learning project to structure all nine instructional design stages, save snapshots, and export blueprints.',
    createBtn: 'Create New Learning Project',
    sessionNoticeTitle: 'Saved to PostgreSQL',
    sessionNoticeBody:
      'All changes and version snapshots are saved securely to your account.',
  },
  creation: {
    title: 'Create New Learning Project',
    subtitle: 'Complete the project brief to initialize your structured nine-stage workspace.',
    backToHub: 'Back to Projects',
    sectionIdentity: 'Core Identity & Purpose',
    sectionDelivery: 'Learners & Delivery Format',
    sectionContext: 'Educational Context & Constraints',
    submit: 'Open Project Workspace',
    fields: {
      title: 'Project title',
      titlePlaceholder: 'e.g., Applied Qualitative Research Seminar',
      discipline: 'Subject or discipline',
      disciplinePlaceholder: 'e.g., Educational Sciences',
      description: 'Course description',
      descriptionPlaceholder: 'Summarize the central purpose and expected scope of this learning experience…',
      targetAudience: 'Target audience',
      targetAudiencePlaceholder: 'e.g., Postgraduate students and teaching assistants',
      learnerLevel: 'Learner age or education level',
      learnerLevelPlaceholder: 'e.g., Master’s / Level 7 or Adult Professionals',
      learnerCount: 'Number of learners',
      learnerCountPlaceholder: 'e.g., 35',
      deliveryFormat: 'Delivery format',
      duration: 'Course duration',
      durationPlaceholder: 'e.g., 6 weeks (18 contact hours)',
      instructionLanguage: 'Language of instruction',
      countryContext: 'Country or educational context',
      countryContextPlaceholder: 'e.g., European Higher Education / Bologna Framework',
      prerequisites: 'Prerequisite knowledge',
      prerequisitesPlaceholder: 'Summarize foundational concepts learners should already possess…',
      availableResources: 'Available resources',
      availableResourcesPlaceholder: 'e.g., LMS, seminar room, digital reading packets, lab equipment…',
      constraints: 'Learning constraints',
      constraintsPlaceholder: 'e.g., Mixed language proficiency, limited synchronous time, accessibility needs…',
    },
    validationRequired: 'This field is required.',
    validationPositiveNumber: 'Enter a valid positive number of learners.',
    deliveryFormats: {
      face_to_face: 'Face-to-face',
      online: 'Online',
      blended: 'Blended',
    },
  },
  header: {
    statusDraft: 'Session Draft',
    progressLabel: 'Stage completion',
    lastSavedPrefix: 'Last saved:',
    notSavedYet: 'Not saved yet',
    saveStatusMemory: 'Saved to PostgreSQL',
    exportBtn: 'Export',
    historyBtn: 'History',
    closeBtn: 'Projects',
  },
  nav: {
    label: 'Project stages',
    statuses: {
      not_started: 'Not started',
      incomplete: 'Incomplete',
      complete: 'Complete',
    },
    previous: 'Previous stage',
    next: 'Next stage',
    saveAndContinue: 'Save & Continue',
    saveStage: 'Save snapshot',
    savedToast: 'Project changes and version snapshot saved to PostgreSQL.',
  },
  guidance: {
    panelTitle: 'Contextual Guidance',
    ruleBasedBadge: 'Rule-based · AI planned',
    experienceLabel: 'Your experience level',
    experienceLevels: {
      beginner: 'Beginner',
      intermediate: 'Intermediate',
      advanced: 'Advanced',
    },
    currentStageHeading: 'Stage focus',
    principlesHeading: 'Instructional design principles',
    actionsHeading: 'Suggested actions',
    warningsHeading: 'Missing information warnings',
    noWarnings: 'All required fields for this stage are complete.',
    tailoredTipHeading: 'Guidance for your level',
    missingLabels: {
      problemStatement: 'Add a clear problem statement or learning need.',
      pedagogicalRationale: 'Explain why this learning experience is justified.',
      scopeBoundaries: 'Clarify what is included and excluded from scope.',
      learnerChallenges: 'Identify expected learner difficulties or barriers.',
      priorMastery: 'Document learners’ starting knowledge baseline.',
      successIndicators: 'Define observable indicators of success.',
      overarchingGoal: 'State the overarching learning goal.',
      objectiveItems: 'Add at least one measurable learning objective.',
      objectiveIncomplete: 'Complete statement and measurable evidence for every objective.',
      sequencingApproach: 'Describe how modules progress logically.',
      moduleItems: 'Add at least one course module.',
      moduleIncomplete: 'Give every module a clear title.',
      primaryStrategy: 'Specify your primary instructional methodology.',
      facilitationNotes: 'Explain how sessions and transitions will be facilitated.',
      keyConcepts: 'Outline the core concepts covered.',
      readingGuide: 'Add reference readings or core study guidance.',
      engagementApproach: 'Describe how learners will actively engage.',
      activityItems: 'Add at least one structured learning activity.',
      alignmentSummary: 'Explain how assessments align with objectives.',
      assessmentItems: 'Add at least one diagnostic, formative, or summative assessment.',
      qualityChecks: 'Review and confirm all five quality assurance criteria.',
      reviewNotes: 'Record brief quality review findings or next revisions.',
    },
  },
  history: {
    title: 'Project Version History',
    description: 'Snapshots captured when you save stage progress during this session.',
    emptyTitle: 'No snapshots recorded yet',
    emptyBody: 'Click Save & Continue inside any stage to capture your first version snapshot.',
    colVersion: 'Version',
    colDate: 'Timestamp',
    colDescription: 'Description of changes',
    colAction: 'Action',
    restoreBtn: 'Restore',
    restoredNotice: 'Restored project version to',
    sessionNote: 'Restoring an earlier version automatically creates a safety backup of your current state first.',
  },
  exportModal: {
    title: 'Export Project Blueprint',
    description: 'Generate a formatted PDF or DOCX document from your saved project, or copy and download the current JSON snapshot.',
    professionalSectionTitle: 'Formatted Document Export',
    professionalSectionDescription: 'Exports your saved PostgreSQL project blueprint in A4 layout with structured tables and headings.',
    documentLanguageLabel: 'Document language',
    langEn: 'English',
    langFr: 'Français',
    langAr: 'العربية',
    downloadPdf: 'Download PDF',
    downloadDocx: 'Download DOCX',
    exportingPdf: 'Generating PDF…',
    exportingDocx: 'Generating DOCX…',
    pdfSuccess: 'PDF blueprint downloaded successfully.',
    docxSuccess: 'DOCX blueprint downloaded successfully.',
    exportError: 'Unable to export blueprint document.',
    saveProjectFirst: 'Save this project first to generate formatted PDF or DOCX documents.',
    noticeTitleWarning: 'Project not saved yet',
    noticeTitleError: 'Export failed',
    noticeTitleSuccess: 'Export ready',
    rawJsonLabel: 'Current workspace JSON',
    downloadJson: 'Download JSON',
    copyJson: 'Copy JSON',
    copied: 'Copied',
    close: 'Close',
  },
  stageForms: {
    addObjective: 'Add learning objective',
    objectiveStatement: 'Objective statement (action verb + outcome)',
    objectiveLevel: 'Cognitive level',
    objectiveEvidence: 'Measurable evidence',
    addModule: 'Add module',
    moduleTitle: 'Module title',
    moduleDuration: 'Duration',
    moduleFocus: 'Primary focus',
    addActivity: 'Add activity',
    activityTitle: 'Activity title',
    activityModality: 'Format',
    activityDuration: 'Duration',
    activityInstructions: 'Learner instructions',
    addAssessment: 'Add assessment',
    assessmentTitle: 'Assessment title',
    assessmentType: 'Type',
    assessmentWeight: 'Weight / share',
    assessmentCriteria: 'Evaluation criteria',
    assessmentTypes: {
      diagnostic: 'Diagnostic',
      formative: 'Formative',
      summative: 'Summative',
    },
    removeItem: 'Remove',
    noItemsYet: 'No items added yet. Use the button above to build this section cleanly.',
    labels: {
      problemStatement: 'Problem statement / learning need',
      pedagogicalRationale: 'Pedagogical rationale',
      scopeBoundaries: 'Scope boundaries (included / out of scope)',
      learnerChallenges: 'Expected learner challenges & barriers',
      priorMastery: 'Prior mastery & baseline assumptions',
      contextualFactors: 'Institutional / contextual factors',
      successIndicators: 'Observable success indicators',
      overarchingGoal: 'Overarching course goal',
      sequencingApproach: 'Sequencing & progression rationale',
      primaryStrategy: 'Primary instructional strategy',
      facilitationNotes: 'Facilitation & delivery notes',
      inclusionStrategy: 'Inclusion & differentiation strategy',
      keyConcepts: 'Core concepts & structural outline',
      readingGuide: 'Guided readings / reference sources',
      terminologyNotes: 'Key terminology & definitions',
      engagementApproach: 'Active engagement strategy',
      alignmentSummary: 'Constructive alignment summary',
      feedbackApproach: 'Feedback timing & rubric approach',
      reviewNotes: 'Quality review notes & revision plan',
      qualityChecks: {
        alignmentVerified: 'Objectives, activities, and assessments are explicitly aligned.',
        outcomesMeasurable: 'Every learning outcome uses observable, measurable language.',
        accessibilityReviewed: 'Materials and tasks account for accessibility and clarity.',
        cognitiveLoadBalanced: 'Pacing and complexity are balanced across modules.',
        assessmentFair: 'Assessment criteria are transparent and equitable.',
      },
    },
  },
  stages: {
    concept: {
      title: 'Concept Definition',
      shortTitle: 'Concept',
      instructions: 'Articulate the core educational problem, justification, and boundaries before planning lessons.',
      explanation: 'Strong instructional design starts by distinguishing a genuine learning need from a simple content dump.',
      principles: [
        'Anchor the course in a concrete gap between current and desired learner capability.',
        'Keep scope tight enough for meaningful depth inside your allotted duration.',
      ],
      suggestedActions: [
        'State the problem in 2–3 clear sentences without listing topics yet.',
        'Document at least one explicit boundary of what the course will not cover.',
      ],
      experienceTips: {
        beginner: 'Start by asking: what should learners be able to do differently after completing this course?',
        intermediate: 'Test your rationale against institutional priorities and stakeholder constraints.',
        advanced: 'Frame trade-offs between conceptual breadth, transfer depth, and resource constraints explicitly.',
      },
    },
    needs_analysis: {
      title: 'Needs Analysis',
      shortTitle: 'Needs Analysis',
      instructions: 'Examine learner backgrounds, barriers, context, and concrete evidence of success.',
      explanation: 'Audience precision prevents designing too slowly for advanced cohorts or skipping foundations for novices.',
      principles: [
        'Separate prerequisite mastery assumptions from verified prior competence.',
        'Design for realistic constraints such as time, language, and access.',
      ],
      suggestedActions: [
        'Identify at least two recurring misconceptions or bottlenecks in this discipline.',
        'Define observable indicators that prove the learning need was met.',
      ],
      experienceTips: {
        beginner: 'List what a typical learner already knows and what commonly confuses them.',
        intermediate: 'Connect learner challenges directly to scaffolding choices you will make in Methodology.',
        advanced: 'Consider cohort variance and plan diagnostic checks to calibrate entry readiness.',
      },
    },
    objectives: {
      title: 'Learning Objectives',
      shortTitle: 'Objectives',
      instructions: 'Write an overarching goal and structured, measurable learning objectives.',
      explanation: 'Objectives drive every downstream decision: modules, activities, and assessments must map back here.',
      principles: [
        'Use observable action verbs (analyse, design, evaluate) rather than vague verbs (understand, know).',
        'Pair each objective with concrete evidence demonstrating mastery.',
      ],
      suggestedActions: [
        'Draft 3–5 concise objectives covering ascending cognitive complexity.',
        'Verify each objective can actually be assessed within course duration.',
      ],
      experienceTips: {
        beginner: 'Try this formula: “By the end of the course, learners will be able to [verb] [object] [context].”',
        intermediate: 'Balance foundational comprehension with applied transfer objectives.',
        advanced: 'Audit vertical progression across your objectives to eliminate cognitive gaps or redundancy.',
      },
    },
    architecture: {
      title: 'Course Architecture',
      shortTitle: 'Architecture',
      instructions: 'Define the sequencing logic and add structured modules with pacing estimates.',
      explanation: 'Architecture turns objectives into a navigable, cumulative learning journey.',
      principles: [
        'Sequence from simple-to-complex, concrete-to-abstract, or chronological logic intentionally.',
        'Verify that combined module durations match the total course brief.',
      ],
      suggestedActions: [
        'Add modules in delivery order with realistic time budgets.',
        'State the singular core focus of each module.',
      ],
      experienceTips: {
        beginner: 'Aim for 3–6 evenly sized modules so learners always feel clear momentum.',
        intermediate: 'Place consolidation checkpoints after cognitively dense units.',
        advanced: 'Interleave core concepts recursively so learners retrieve earlier foundations.',
      },
    },
    methodology: {
      title: 'Instructional Methodology',
      shortTitle: 'Methodology',
      instructions: 'Choose and justify teaching strategies matched to your delivery mode and cohort.',
      explanation: 'Methodology explains how learners actively construct competence rather than passively consume slides.',
      principles: [
        'Select methods aligned to objectives (e.g., case analysis for evaluation, lab tasks for application).',
        'Plan inclusive participation across diverse learner preferences and accessibility needs.',
      ],
      suggestedActions: [
        'Clarify how direct instruction alternates with active learner practice.',
        'Document at least one concrete inclusion or differentiation strategy.',
      ],
      experienceTips: {
        beginner: 'Pair short explanations (10–15 min) with immediate application tasks.',
        intermediate: 'Match facilitation timing closely to online, face-to-face, or blended affordances.',
        advanced: 'Explicitly address metacognitive reflection and desirable difficulty.',
      },
    },
    content: {
      title: 'Learning Content',
      shortTitle: 'Content',
      instructions: 'Structure key concepts, guided reading references, and terminology consistency notes.',
      explanation: 'Organizing content architecture before prose authoring prevents cognitive overload and drift.',
      principles: [
        'Keep only essential concepts tied to stated objectives; trim nice-to-know tangents.',
        'Define specialized terminology consistently across languages.',
      ],
      suggestedActions: [
        'Map core concepts to your Architecture modules.',
        'Curate concise, purposeful reading or reference prompts.',
      ],
      experienceTips: {
        beginner: 'Focus on explaining the 3–5 anchor concepts cleanly before adding detail.',
        intermediate: 'Flag common misconceptions directly inside your concept outline.',
        advanced: 'Annotate conceptual boundaries and multilingual terminology nuances.',
      },
    },
    activities: {
      title: 'Learning Activities',
      shortTitle: 'Activities',
      instructions: 'Design structured practice, discussion, and applied tasks with clear learner directions.',
      explanation: 'Learners retain what they actively retrieve, practise, and receive feedback on.',
      principles: [
        'Every activity should include a clear purpose, realistic duration, and unambiguous deliverable.',
        'Balance individual reflection with collaborative sense-making.',
      ],
      suggestedActions: [
        'Add at least one activity requiring learners to apply a core objective.',
        'Ensure online/blended formats specify asynchronous vs. live timing.',
      ],
      experienceTips: {
        beginner: 'Write student-facing instructions as short numbered steps.',
        intermediate: 'Include a brief debrief prompt so learners consolidate takeaways.',
        advanced: 'Vary retrieval, elaboration, and authentic transfer across the module sequence.',
      },
    },
    assessment: {
      title: 'Assessment Design',
      shortTitle: 'Assessment',
      instructions: 'Define alignment, feedback approach, and diagnostic, formative, or summative tasks.',
      explanation: 'Assessment provides trustworthy evidence that intended learning objectives were achieved.',
      principles: [
        'Combine low-stakes formative checks with well-scaffolded summative evidence.',
        'Publish explicit evaluation criteria before learners begin work.',
      ],
      suggestedActions: [
        'Confirm every major learning objective maps to at least one assessment item.',
        'Specify when and how learners receive actionable feedback.',
      ],
      experienceTips: {
        beginner: 'Include at least one quick formative check before any graded assignment.',
        intermediate: 'Check that assessment weights reflect objective importance and time invested.',
        advanced: 'Stress-test rubric descriptors for reliability across multiple graders.',
      },
    },
    quality: {
      title: 'Quality Assurance',
      shortTitle: 'Quality',
      instructions: 'Verify constructive alignment, accessibility, cognitive load, and assessment fairness.',
      explanation: 'Systematic review protects academic credibility before materials reach learners.',
      principles: [
        'Treat quality review as evidence-based improvement, not a rubber-stamp checklist.',
        'Document unresolved questions for peer or institutional review.',
      ],
      suggestedActions: [
        'Verify all five core criteria against your drafted stages.',
        'Capture concrete revision priorities in your review notes.',
      ],
      experienceTips: {
        beginner: 'Re-read your objectives alongside your assessments to confirm they truly match.',
        intermediate: 'Audit total learner workload against the declared course duration.',
        advanced: 'Prepare the exported JSON blueprint for external institutional QA review.',
      },
    },
  },
};

const FR_WORKSPACE: WorkspaceTranslations = {
  ...EN_WORKSPACE,
  hub: {
    title: 'Mes projets d’apprentissage',
    subtitle: 'Créez, structurez et pilotez vos projets pédagogiques à travers les neuf étapes de WISMU.',
    emptyTitle: 'Aucun projet enregistré pour le moment',
    emptyBody:
      'Créez votre premier projet pédagogique pour structurer les neuf étapes, enregistrer vos versions et exporter vos plans.',
    createBtn: 'Créer un nouveau projet',
    sessionNoticeTitle: 'Enregistré dans PostgreSQL',
    sessionNoticeBody:
      'Toutes vos modifications et versions sont sauvegardées sur votre compte.',
  },
  creation: {
    ...EN_WORKSPACE.creation,
    title: 'Créer un nouveau projet pédagogique',
    subtitle: 'Renseignez la fiche initiale pour ouvrir votre espace structuré en neuf étapes.',
    backToHub: 'Retour aux projets',
    sectionIdentity: 'Identité et finalité',
    sectionDelivery: 'Apprenants et modalité',
    sectionContext: 'Contexte et contraintes',
    submit: 'Ouvrir l’espace projet',
    deliveryFormats: {
      face_to_face: 'Présentiel',
      online: 'En ligne',
      blended: 'Hybride',
    },
  },
  header: {
    ...EN_WORKSPACE.header,
    statusDraft: 'Brouillon de session',
    progressLabel: 'Avancement des étapes',
    lastSavedPrefix: 'Dernier enregistrement :',
    notSavedYet: 'Non encore enregistré',
    saveStatusMemory: 'Sauvegardé dans PostgreSQL',
    exportBtn: 'Exporter',
    historyBtn: 'Historique',
    closeBtn: 'Projets',
  },
  nav: {
    label: 'Étapes du projet',
    statuses: {
      not_started: 'Non démarré',
      incomplete: 'Incomplet',
      complete: 'Complet',
    },
    previous: 'Étape précédente',
    next: 'Étape suivante',
    saveAndContinue: 'Enregistrer et continuer',
    saveStage: 'Enregistrer un instantané',
    savedToast: 'Modifications et instantané enregistrés dans PostgreSQL.',
  },
  guidance: {
    ...EN_WORKSPACE.guidance,
    panelTitle: 'Guidage contextuel',
    ruleBasedBadge: 'Règles · IA planifiée',
    experienceLabel: 'Votre niveau d’expérience',
    experienceLevels: {
      beginner: 'Débutant',
      intermediate: 'Intermédiaire',
      advanced: 'Avancé',
    },
    currentStageHeading: 'Priorité de l’étape',
    principlesHeading: 'Principes d’ingénierie pédagogique',
    actionsHeading: 'Actions suggérées',
    warningsHeading: 'Informations manquantes',
    noWarnings: 'Tous les champs requis pour cette étape sont complétés.',
    tailoredTipHeading: 'Conseil selon votre niveau',
  },
  history: {
    ...EN_WORKSPACE.history,
    title: 'Historique des versions',
    description: 'Instantanés créés lors de la sauvegarde des étapes durant cette session.',
    emptyTitle: 'Aucun instantané enregistré',
    emptyBody: 'Cliquez sur Enregistrer et continuer dans une étape pour créer la première version.',
    restoreBtn: 'Restaurer',
    restoredNotice: 'Projet restauré vers',
    sessionNote: 'La restauration crée automatiquement une sauvegarde de sécurité de l’état actuel.',
  },
  exportModal: {
    ...EN_WORKSPACE.exportModal,
    title: 'Exporter le plan du projet',
    description: 'Générez un document PDF ou DOCX mis en page depuis votre projet enregistré, ou copiez et téléchargez l’instantané JSON.',
    professionalSectionTitle: 'Export documentaire structuré',
    professionalSectionDescription: 'Exporte le plan enregistré dans PostgreSQL au format A4 avec titres et tableaux structurés.',
    documentLanguageLabel: 'Langue du document',
    langEn: 'English',
    langFr: 'Français',
    langAr: 'العربية',
    downloadPdf: 'Télécharger PDF',
    downloadDocx: 'Télécharger DOCX',
    exportingPdf: 'Génération PDF…',
    exportingDocx: 'Génération DOCX…',
    pdfSuccess: 'Le plan PDF a été téléchargé avec succès.',
    docxSuccess: 'Le plan DOCX a été téléchargé avec succès.',
    exportError: 'Impossible d’exporter le document du plan.',
    saveProjectFirst: 'Enregistrez d’abord ce projet pour générer les documents PDF ou DOCX.',
    noticeTitleWarning: 'Projet non enregistré',
    noticeTitleError: 'Échec de l’export',
    noticeTitleSuccess: 'Export prêt',
    rawJsonLabel: 'JSON actuel de l’espace de travail',
    downloadJson: 'Télécharger JSON',
    copyJson: 'Copier JSON',
    copied: 'Copié',
    close: 'Fermer',
  },
};

const AR_WORKSPACE: WorkspaceTranslations = {
  ...EN_WORKSPACE,
  hub: {
    title: 'مشاريعي التعليمية',
    subtitle: 'أنشئ ونظّم وأدر مشاريع التصميم التعليمي عبر المراحل التسع في منصة WISMU.',
    emptyTitle: 'لا توجد مشاريع محفوظة بعد',
    emptyBody:
      'أنشئ مشروعك التعليمي الأول لهيكلة المراحل التسع وحفظ الإصدارات وتصدير المخططات.',
    createBtn: 'إنشاء مشروع تعليمي جديد',
    sessionNoticeTitle: 'محفوظ في PostgreSQL',
    sessionNoticeBody:
      'تُحفظ جميع التغييرات وإصدارات المشروع بشكل آمن في حسابك.',
  },
  creation: {
    ...EN_WORKSPACE.creation,
    title: 'إنشاء مشروع تعليمي جديد',
    subtitle: 'أكمل بطاقة المشروع لفتح مساحة العمل المنظّمة ذات المراحل التسع.',
    backToHub: 'العودة إلى المشاريع',
    sectionIdentity: 'الهوية والغاية الأساسية',
    sectionDelivery: 'المتعلّمون ونمط التقديم',
    sectionContext: 'السياق التعليمي والقيود',
    submit: 'فتح مساحة عمل المشروع',
    deliveryFormats: {
      face_to_face: 'حضوري',
      online: 'عن بُعد',
      blended: 'مدمج',
    },
  },
  header: {
    ...EN_WORKSPACE.header,
    statusDraft: 'مسودة جلسة',
    progressLabel: 'نسبة إتمام المراحل',
    lastSavedPrefix: 'آخر حفظ:',
    notSavedYet: 'لم يُحفظ بعد',
    saveStatusMemory: 'محفوظ في PostgreSQL',
    exportBtn: 'تصدير',
    historyBtn: 'السجل',
    closeBtn: 'المشاريع',
  },
  nav: {
    label: 'مراحل المشروع',
    statuses: {
      not_started: 'لم يبدأ',
      incomplete: 'غير مكتمل',
      complete: 'مكتمل',
    },
    previous: 'المرحلة السابقة',
    next: 'المرحلة التالية',
    saveAndContinue: 'حفظ ومتابعة',
    saveStage: 'حفظ لقطة',
    savedToast: 'تم حفظ التعديلات وإصدار المشروع في PostgreSQL.',
  },
  guidance: {
    ...EN_WORKSPACE.guidance,
    panelTitle: 'التوجيه السياقي',
    ruleBasedBadge: 'إرشادات منظّمة · AI مُخطّط',
    experienceLabel: 'مستوى خبرتك',
    experienceLevels: {
      beginner: 'مبتدئ',
      intermediate: 'متوسط',
      advanced: 'متقدم',
    },
    currentStageHeading: 'تركيز المرحلة',
    principlesHeading: 'مبادئ التصميم التعليمي',
    actionsHeading: 'إجراءات مقترحة',
    warningsHeading: 'تنبيهات المعلومات الناقصة',
    noWarnings: 'تم استيفاء جميع الحقول المطلوبة لهذه المرحلة.',
    tailoredTipHeading: 'توجيه حسب مستوى خبرتك',
  },
  history: {
    ...EN_WORKSPACE.history,
    title: 'سجل إصدارات المشروع',
    description: 'اللقطات المحفوظة عند متابعة المراحل خلال هذه الجلسة.',
    emptyTitle: 'لا توجد إصدارات مسجّلة بعد',
    emptyBody: 'انقر على حفظ ومتابعة داخل أي مرحلة لإنشاء أول إصدار محفوظ.',
    restoreBtn: 'استعادة',
    restoredNotice: 'تمت استعادة المشروع إلى',
    sessionNote: 'تُنشئ الاستعادة نسخة احتياطية تلقائية للحالة الحالية أولاً.',
  },
  exportModal: {
    ...EN_WORKSPACE.exportModal,
    title: 'تصدير مخطط المشروع',
    description: 'أنشئ مستند PDF أو DOCX منسّقاً من مشروعك المحفوظ، أو انسخ ونزّل لقطة JSON الحالية.',
    professionalSectionTitle: 'تصدير المستند المنسّق',
    professionalSectionDescription: 'يصدّر مخطط المشروع المحفوظ في PostgreSQL بتنسيق A4 مع جداول وعناوين منظّمة.',
    documentLanguageLabel: 'لغة المستند',
    langEn: 'English',
    langFr: 'Français',
    langAr: 'العربية',
    downloadPdf: 'تنزيل PDF',
    downloadDocx: 'تنزيل DOCX',
    exportingPdf: 'جارٍ إنشاء PDF…',
    exportingDocx: 'جارٍ إنشاء DOCX…',
    pdfSuccess: 'تم تنزيل مخطط PDF بنجاح.',
    docxSuccess: 'تم تنزيل مخطط DOCX بنجاح.',
    exportError: 'تعذّر تصدير مستند المخطط.',
    saveProjectFirst: 'احفظ هذا المشروع أولاً لإنشاء مستندات PDF أو DOCX المنسّقة.',
    noticeTitleWarning: 'المشروع غير محفوظ بعد',
    noticeTitleError: 'فشل التصدير',
    noticeTitleSuccess: 'التصدير جاهز',
    rawJsonLabel: 'ملف JSON الحالي لمساحة العمل',
    downloadJson: 'تنزيل JSON',
    copyJson: 'نسخ JSON',
    copied: 'تم النسخ',
    close: 'إغلاق',
  },
};

export const WORKSPACE_TRANSLATIONS: Record<Language, WorkspaceTranslations> = {
  en: EN_WORKSPACE,
  fr: FR_WORKSPACE,
  ar: AR_WORKSPACE,
};
