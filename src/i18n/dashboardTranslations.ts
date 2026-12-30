import type {
  LearningDesignStageId,
  ProjectStatus,
  StageCompletionState,
} from '../types/dashboard.ts';
import type { Language } from '../types/navigation.ts';

export interface DashboardTranslations {
  header: {
    kicker: string;
    welcomeAuthenticated: string;
    welcomeUnauthenticated: string;
    subtitleUnauthenticated: string;
    signInLink: string;
    createProjectBtn: string;
    dateLabel: string;
  };
  metrics: {
    sectionTitle: string;
    totalProjects: string;
    activeProjects: string;
    completedProjects: string;
    resourcesCreated: string;
    awaitingBackend: string;
    notConnectedNote: string;
  };
  recentProjects: {
    title: string;
    subtitle: string;
    viewAll: string;
    columns: {
      project: string;
      discipline: string;
      audience: string;
      status: string;
      updated: string;
      progress: string;
      action: string;
    };
    openProject: string;
    status: Record<ProjectStatus, string>;
  };
  emptyState: {
    title: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    checklistTitle: string;
    checklist: string[];
  };
  progress: {
    title: string;
    subtitle: string;
    stageStates: Record<StageCompletionState, string>;
    stages: Record<LearningDesignStageId, { title: string; summary: string }>;
  };
  quickAccess: {
    title: string;
    subtitle: string;
    descriptions: {
      concept: string;
      architect: string;
      content: string;
      assessment: string;
      resources: string;
      presence: string;
    };
  };
  guidance: {
    title: string;
    subtitle: string;
    plannedLabel: string;
    assistantTitle: string;
    assistantDescription: string;
    assistantAction: string;
    coachTitle: string;
    coachDescription: string;
    coachAction: string;
    serverNotice: string;
  };
  createModal: {
    title: string;
    description: string;
    projectTitleLabel: string;
    projectTitlePlaceholder: string;
    disciplineLabel: string;
    disciplinePlaceholder: string;
    audienceLabel: string;
    audiencePlaceholder: string;
    validationRequired: string;
    submit: string;
    notConnectedTitle: string;
    notConnectedBody: string;
    viewProjectsRoute: string;
  };
}

export const DASHBOARD_TRANSLATIONS: Record<Language, DashboardTranslations> = {
  en: {
    header: {
      kicker: 'Workspace Dashboard',
      welcomeAuthenticated: 'Welcome back, {name}',
      welcomeUnauthenticated: 'Welcome to your WISMU workspace',
      subtitleUnauthenticated:
        'Design first, generate smarter, teach better. Sign in once authentication is connected to load your personal projects.',
      signInLink: 'Sign in',
      createProjectBtn: 'Create New Learning Project',
      dateLabel: 'Today',
    },
    metrics: {
      sectionTitle: 'Overview',
      totalProjects: 'Total learning projects',
      activeProjects: 'Active projects',
      completedProjects: 'Completed projects',
      resourcesCreated: 'Resources created',
      awaitingBackend: 'Awaiting PostgreSQL',
      notConnectedNote:
        'Summary counts will populate automatically from PostgreSQL once backend persistence and authentication are connected.',
    },
    recentProjects: {
      title: 'Recent Projects',
      subtitle: 'Your most recently updated learning design projects and progress.',
      viewAll: 'View all projects',
      columns: {
        project: 'Project title',
        discipline: 'Subject / Discipline',
        audience: 'Target audience',
        status: 'Status',
        updated: 'Last updated',
        progress: 'Progress',
        action: 'Action',
      },
      openProject: 'Open project',
      status: {
        draft: 'Draft',
        active: 'Active',
        review: 'In Review',
        completed: 'Completed',
        archived: 'Archived',
      },
    },
    emptyState: {
      title: 'Begin your first learning design project',
      description:
        'No projects are stored yet. Once authentication and PostgreSQL are connected, your courses, workshops, and instructional blueprints will appear here ready to resume.',
      primaryCta: 'Create Your First Project',
      secondaryCta: 'Explore Learning Architect',
      checklistTitle: 'Recommended starting sequence',
      checklist: [
        'Define the educational need and learner profile in Concept Studio.',
        'Establish measurable outcomes and module sequencing in Learning Architect.',
        'Build aligned content, activities, and assessments across the Creation studios.',
      ],
    },
    progress: {
      title: 'Learning Design Progress',
      subtitle:
        'Follow WISMU’s nine structured stages. Statuses update automatically once project data is connected.',
      stageStates: {
        not_started: 'Not started',
        in_progress: 'In progress',
        complete: 'Complete',
      },
      stages: {
        concept: {
          title: 'Concept',
          summary: 'Define purpose, scope, and pedagogical framing.',
        },
        needs_analysis: {
          title: 'Needs Analysis',
          summary: 'Examine learner profile, prerequisites, and context.',
        },
        learning_objectives: {
          title: 'Learning Objectives',
          summary: 'Write clear, measurable learning outcomes.',
        },
        course_architecture: {
          title: 'Course Architecture',
          summary: 'Sequence modules, units, pacing, and alignment.',
        },
        methodology: {
          title: 'Methodology',
          summary: 'Select evidence-informed instructional strategies.',
        },
        content: {
          title: 'Content',
          summary: 'Author structured guides, outlines, and explanations.',
        },
        activities: {
          title: 'Activities',
          summary: 'Design purposeful practice and engagement tasks.',
        },
        assessment: {
          title: 'Assessment',
          summary: 'Create aligned tests, tasks, and criterion rubrics.',
        },
        quality_review: {
          title: 'Quality Review',
          summary: 'Audit alignment, accessibility, and clarity.',
        },
      },
    },
    quickAccess: {
      title: 'Quick Access',
      subtitle: 'Navigate directly into WISMU’s core instructional design and coaching studios.',
      descriptions: {
        concept: 'Frame learning need, audience, and rationale.',
        architect: 'Structure outcomes, modules, and alignment.',
        content: 'Develop coherent multilingual teaching content.',
        assessment: 'Build aligned assessments and rubrics.',
        resources: 'Organize handouts, diagrams, and exports.',
        presence: 'Coach presentation, clarity, and delivery.',
      },
    },
    guidance: {
      title: 'Guidance & Coaching',
      subtitle: 'Structured pedagogical support designed to run exclusively via server-side AI.',
      plannedLabel: 'Server-side AI · Planned',
      assistantTitle: 'AI Course Design Assistant',
      assistantDescription:
        'Context-aware support for clarifying learning outcomes, verifying constructive alignment, and drafting structured outlines anchored in your project inputs.',
      assistantAction: 'Open Concept Studio',
      coachTitle: 'Instructional Design Learning Coach',
      coachDescription:
        'Reflective guidance on instructional methodology, cognitive load balance, inclusive teaching practices, and presentation delivery.',
      coachAction: 'Open WISMU PRESENCE',
      serverNotice:
        'No live AI requests run from the browser. Gemini API integration will connect strictly server-side in a subsequent phase.',
    },
    createModal: {
      title: 'Create New Learning Project',
      description:
        'Preview the initial project brief fields. Full creation and PostgreSQL storage activate in the database phase.',
      projectTitleLabel: 'Project title',
      projectTitlePlaceholder: 'e.g., Applied Research Methods Seminar',
      disciplineLabel: 'Subject or discipline',
      disciplinePlaceholder: 'e.g., Educational Sciences',
      audienceLabel: 'Target audience',
      audiencePlaceholder: 'e.g., Master’s students, cohort of 40',
      validationRequired: 'Please complete this field to validate the project brief.',
      submit: 'Validate Project Brief',
      notConnectedTitle: 'Backend persistence not yet connected',
      notConnectedBody:
        'Your brief passed client-side validation, but PostgreSQL and Firebase Authentication are not connected yet. No project record was saved or simulated.',
      viewProjectsRoute: 'Open My Learning Projects',
    },
  },
  fr: {
    header: {
      kicker: 'Tableau de bord',
      welcomeAuthenticated: 'Bienvenue, {name}',
      welcomeUnauthenticated: 'Bienvenue dans votre espace WISMU',
      subtitleUnauthenticated:
        'Concevez d’abord, générez mieux, enseignez mieux. Connectez-vous dès que l’authentification sera activée pour retrouver vos projets.',
      signInLink: 'Se connecter',
      createProjectBtn: 'Créer un nouveau projet pédagogique',
      dateLabel: 'Aujourd’hui',
    },
    metrics: {
      sectionTitle: 'Aperçu',
      totalProjects: 'Total des projets',
      activeProjects: 'Projets actifs',
      completedProjects: 'Projets terminés',
      resourcesCreated: 'Ressources créées',
      awaitingBackend: 'En attente de PostgreSQL',
      notConnectedNote:
        'Les compteurs s’afficheront automatiquement depuis PostgreSQL dès que la persistance et l’authentification seront connectées.',
    },
    recentProjects: {
      title: 'Projets récents',
      subtitle: 'Vos projets de conception pédagogique les plus récents et leur avancement.',
      viewAll: 'Voir tous les projets',
      columns: {
        project: 'Titre du projet',
        discipline: 'Discipline / Sujet',
        audience: 'Public cible',
        status: 'Statut',
        updated: 'Dernière mise à jour',
        progress: 'Progression',
        action: 'Action',
      },
      openProject: 'Ouvrir le projet',
      status: {
        draft: 'Brouillon',
        active: 'Actif',
        review: 'En revue',
        completed: 'Terminé',
        archived: 'Archivé',
      },
    },
    emptyState: {
      title: 'Démarrez votre premier projet pédagogique',
      description:
        'Aucun projet n’est enregistré pour le moment. Une fois l’authentification et PostgreSQL connectés, vos cours et programmes apparaîtront ici.',
      primaryCta: 'Créer votre premier projet',
      secondaryCta: 'Explorer l’Architecte pédagogique',
      checklistTitle: 'Parcours de départ recommandé',
      checklist: [
        'Définir le besoin et le profil des apprenants dans le Studio Concept.',
        'Formaliser les acquis mesurables dans l’Architecte pédagogique.',
        'Produire contenus, activités et évaluations alignés dans les studios Création.',
      ],
    },
    progress: {
      title: 'Progression de conception pédagogique',
      subtitle:
        'Les neuf étapes structurées de WISMU. Les statuts évolueront automatiquement avec les données serveur.',
      stageStates: {
        not_started: 'Non démarré',
        in_progress: 'En cours',
        complete: 'Terminé',
      },
      stages: {
        concept: {
          title: 'Concept',
          summary: 'Définir l’intention, la portée et le cadre pédagogique.',
        },
        needs_analysis: {
          title: 'Analyse des besoins',
          summary: 'Étudier le profil des apprenants, les prérequis et le contexte.',
        },
        learning_objectives: {
          title: 'Objectifs d’apprentissage',
          summary: 'Formuler des acquis clairs et mesurables.',
        },
        course_architecture: {
          title: 'Architecture du cours',
          summary: 'Organiser modules, séquences, rythme et alignement.',
        },
        methodology: {
          title: 'Méthodologie',
          summary: 'Choisir des stratégies pédagogiques fondées sur les preuves.',
        },
        content: {
          title: 'Contenu',
          summary: 'Rédiger guides structurés, plans et explications.',
        },
        activities: {
          title: 'Activités',
          summary: 'Concevoir des tâches pratiques et engageantes.',
        },
        assessment: {
          title: 'Évaluation',
          summary: 'Élaborer évaluations alignées et grilles critériées.',
        },
        quality_review: {
          title: 'Revue qualité',
          summary: 'Vérifier alignement, accessibilité et clarté.',
        },
      },
    },
    quickAccess: {
      title: 'Accès rapide',
      subtitle: 'Accédez directement aux principaux studios de conception et de coaching.',
      descriptions: {
        concept: 'Cadrer le besoin, le public et la justification.',
        architect: 'Structurer acquis, modules et alignement.',
        content: 'Développer des contenus pédagogiques multilingues.',
        assessment: 'Concevoir évaluations alignées et grilles.',
        resources: 'Organiser supports, schémas et exports.',
        presence: 'Accompagner la présentation et la posture.',
      },
    },
    guidance: {
      title: 'Accompagnement et coaching',
      subtitle: 'Soutien pédagogique structuré fonctionnant exclusivement côté serveur.',
      plannedLabel: 'IA serveur · Planifié',
      assistantTitle: 'Assistant IA de conception de cours',
      assistantDescription:
        'Aide contextuelle pour clarifier les acquis, vérifier l’alignement constructif et structurer vos plans à partir de vos données.',
      assistantAction: 'Ouvrir le Studio Concept',
      coachTitle: 'Coach pédagogique en ingénierie',
      coachDescription:
        'Accompagnement réflexif sur la méthodologie, la charge cognitive, l’inclusion et la qualité de transmission.',
      coachAction: 'Ouvrir WISMU PRESENCE',
      serverNotice:
        'Aucun appel IA ne part du navigateur. Gemini API sera connecté strictement côté serveur dans une phase ultérieure.',
    },
    createModal: {
      title: 'Créer un nouveau projet pédagogique',
      description:
        'Prévisualisez les champs initiaux du projet. La persistance PostgreSQL sera activée dans la phase base de données.',
      projectTitleLabel: 'Titre du projet',
      projectTitlePlaceholder: 'ex. Séminaire de méthodologie appliquée',
      disciplineLabel: 'Discipline ou sujet',
      disciplinePlaceholder: 'ex. Sciences de l’éducation',
      audienceLabel: 'Public cible',
      audiencePlaceholder: 'ex. Étudiants en master',
      validationRequired: 'Veuillez compléter ce champ pour valider le dossier.',
      submit: 'Valider la fiche projet',
      notConnectedTitle: 'Base de données non encore connectée',
      notConnectedBody:
        'Votre fiche est valide, mais PostgreSQL et Firebase Authentication ne sont pas encore connectés. Aucun projet n’a été enregistré.',
      viewProjectsRoute: 'Ouvrir Mes projets',
    },
  },
  ar: {
    header: {
      kicker: 'لوحة التحكم',
      welcomeAuthenticated: 'مرحباً بعودتك، {name}',
      welcomeUnauthenticated: 'مرحباً بك في مساحة عمل WISMU',
      subtitleUnauthenticated:
        'صمّم أولاً، ولّد بذكاء، علّم أفضل. سجّل الدخول فور ربط المصادقة لتحميل مشاريعك الشخصية.',
      signInLink: 'تسجيل الدخول',
      createProjectBtn: 'إنشاء مشروع تعليمي جديد',
      dateLabel: 'اليوم',
    },
    metrics: {
      sectionTitle: 'ملخص عام',
      totalProjects: 'إجمالي المشاريع التعليمية',
      activeProjects: 'المشاريع النشطة',
      completedProjects: 'المشاريع المكتملة',
      resourcesCreated: 'الموارد المنشأة',
      awaitingBackend: 'بانتظار PostgreSQL',
      notConnectedNote:
        'ستظهر المؤشرات تلقائياً من قاعدة بيانات PostgreSQL بمجرد ربط الخادم والمصادقة.',
    },
    recentProjects: {
      title: 'المشاريع الأخيرة',
      subtitle: 'أحدث مشاريع التصميم التعليمي التي تعمل عليها ومستوى تقدّمها.',
      viewAll: 'عرض جميع المشاريع',
      columns: {
        project: 'عنوان المشروع',
        discipline: 'المادة / التخصص',
        audience: 'الفئة المستهدفة',
        status: 'الحالة',
        updated: 'آخر تحديث',
        progress: 'التقدّم',
        action: 'إجراء',
      },
      openProject: 'فتح المشروع',
      status: {
        draft: 'مسودة',
        active: 'نشط',
        review: 'قيد المراجعة',
        completed: 'مكتمل',
        archived: 'مؤرشف',
      },
    },
    emptyState: {
      title: 'ابدأ مشروعك التعليمي الأول',
      description:
        'لا توجد مشاريع محفوظة بعد. عند ربط المصادقة وقاعدة بيانات PostgreSQL، ستظهر مقرراتك وورش العمل هنا لتكمل عملك بسهولة.',
      primaryCta: 'أنشئ مشروعك الأول',
      secondaryCta: 'استكشف معماري التعلّم',
      checklistTitle: 'مسار البداية الموصى به',
      checklist: [
        'حدّد الحاجة التعليمية وخصائص المتعلّمين في استوديو المفاهيم.',
        'صغ مخرجات التعلّم وهيكلة الوحدات في معماري التعلّم.',
        'طوّر المحتوى والأنشطة والتقييمات الموائمة في استوديوهات الإبداع.',
      ],
    },
    progress: {
      title: 'تقدّم مراحل التصميم التعليمي',
      subtitle:
        'المراحل التسع المنظمة في WISMU. ستتحدث الحالات تلقائياً عند ربط بيانات المشاريع.',
      stageStates: {
        not_started: 'لم يبدأ',
        in_progress: 'قيد التنفيذ',
        complete: 'مكتمل',
      },
      stages: {
        concept: {
          title: 'المفهوم',
          summary: 'تحديد الغاية والنطاق والتأطير التربوي.',
        },
        needs_analysis: {
          title: 'تحليل الاحتياجات',
          summary: 'دراسة خصائص المتعلّمين والمتطلبات السابقة والسياق.',
        },
        learning_objectives: {
          title: 'أهداف التعلّم',
          summary: 'صياغة مخرجات تعلّم واضحة وقابلة للقياس.',
        },
        course_architecture: {
          title: 'معمارية المقرر',
          summary: 'تسلسل الوحدات والدروس والإيقاع والمواءمة.',
        },
        methodology: {
          title: 'المنهجية',
          summary: 'اختيار استراتيجيات تدريس قائمة على الأدلة.',
        },
        content: {
          title: 'المحتوى',
          summary: 'إعداد الأدلة والمخططات والشروحات المنظمة.',
        },
        activities: {
          title: 'الأنشطة',
          summary: 'تصميم مهام تطبيق وتفاعل هادفة.',
        },
        assessment: {
          title: 'التقييم',
          summary: 'بناء أدوات تقييم وسلالم تقدير معيارية.',
        },
        quality_review: {
          title: 'مراجعة الجودة',
          summary: 'تدقيق المواءمة وإمكانية الوصول والوضوح.',
        },
      },
    },
    quickAccess: {
      title: 'وصول سريع',
      subtitle: 'انتقل مباشرةً إلى الاستوديوهات الأساسية للتصميم والتدريب.',
      descriptions: {
        concept: 'تأطير الحاجة التعليمية والفئة المستهدفة.',
        architect: 'هيكلة المخرجات والوحدات والمواءمة.',
        content: 'إعداد محتوى تعليمي متعدد اللغات.',
        assessment: 'بناء التقييمات وسلالم التقدير.',
        resources: 'تنظيم المطبوعات والرسوم والمخرجات.',
        presence: 'تدريب مهارات العرض والوضوح والأداء.',
      },
    },
    guidance: {
      title: 'التوجيه والإرشاد',
      subtitle: 'دعم تربوي منظّم مصمّم للعمل حصرياً عبر الخادم.',
      plannedLabel: 'ذكاء اصطناعي على الخادم · مُخطّط',
      assistantTitle: 'مساعد تصميم المقررات بالذكاء الاصطناعي',
      assistantDescription:
        'دعم مرتبط بالسياق لتوضيح مخرجات التعلّم والتحقق من المواءمة البنّاءة وصياغة المخططات استناداً إلى مدخلات مشروعك.',
      assistantAction: 'فتح استوديو المفاهيم',
      coachTitle: 'مدرّب التعلّم للتصميم التعليمي',
      coachDescription:
        'توجيه تأملي حول المنهجية التربوية والعبء المعرفي والممارسات الشاملة وجودة التقديم.',
      coachAction: 'فتح WISMU PRESENCE',
      serverNotice:
        'لا تُنفّذ أي طلبات ذكاء اصطناعي من المتصفح. سيُربط Gemini API حصرياً على الخادم في مرحلة لاحقة.',
    },
    createModal: {
      title: 'إنشاء مشروع تعليمي جديد',
      description:
        'معاينة حقول بطاقة المشروع الأولية. سيتم تفعيل الحفظ في PostgreSQL خلال مرحلة قاعدة البيانات.',
      projectTitleLabel: 'عنوان المشروع',
      projectTitlePlaceholder: 'مثال: ندوة مناهج البحث التطبيقي',
      disciplineLabel: 'المادة أو التخصص',
      disciplinePlaceholder: 'مثال: علوم التربية',
      audienceLabel: 'الفئة المستهدفة',
      audiencePlaceholder: 'مثال: طلبة الماجستير',
      validationRequired: 'يرجى تعبئة هذا الحقل للتحقق من البطاقة.',
      submit: 'التحقق من بيانات المشروع',
      notConnectedTitle: 'قاعدة البيانات غير مرتبطة بعد',
      notConnectedBody:
        'البيانات صحيحة، ولكن PostgreSQL وFirebase Authentication غير مرتبطين بعد. لم يتم حفظ أو محاكاة أي مشروع.',
      viewProjectsRoute: 'فتح مشاريعي التعليمية',
    },
  },
};
