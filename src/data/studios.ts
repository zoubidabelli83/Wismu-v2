import type { Language, PillarId, SidebarRouteId } from '../types/navigation.ts';

export interface StudioMetadata {
  id: SidebarRouteId;
  pillar: PillarId;
  plannedPhase: Record<Language, string>;
  purpose: Record<Language, string>;
  capabilities: Record<Language, string[]>;
  prerequisites: Record<Language, string[]>;
}

export const SIDEBAR_GROUPS: Array<{
  pillar: PillarId;
  items: SidebarRouteId[];
}> = [
  { pillar: 'workspace', items: ['overview', 'projects'] },
  {
    pillar: 'structure',
    items: ['concept', 'needs-analysis', 'objectives', 'architect', 'methodology'],
  },
  { pillar: 'creation', items: ['content', 'activity', 'assessment', 'resources'] },
  { pillar: 'development', items: ['quality', 'feedback', 'improvement', 'presence'] },
  { pillar: 'system', items: ['library', 'settings'] },
];

export const STUDIOS_METADATA: Partial<
  Record<Exclude<SidebarRouteId, 'overview' | 'settings'>, StudioMetadata>
> = {
  projects: {
    id: 'projects',
    pillar: 'workspace',
    plannedPhase: {
      en: 'Planned · Database & Auth Phase',
      fr: 'Planifié · Phase Base de données & Auth',
      ar: 'مُخطّط · مرحلة قاعدة البيانات والمصادقة',
    },
    purpose: {
      en: 'Central repository for all courses, curricula, workshops, and instructional design projects owned by the authenticated educator or institution.',
      fr: 'Répertoire central de tous les cours, programmes, ateliers et projets pédagogiques appartenant à l’enseignant ou à l’institution authentifiée.',
      ar: 'مستودع مركزي لجميع المقررات والمناهج وورش العمل ومشاريع التصميم التعليمي الخاصة بالمعلّم أو المؤسسة الموثّقة.',
    },
    capabilities: {
      en: [
        'Create, archive, filter, and duplicate structured learning projects.',
        'Maintain strict per-user data isolation in PostgreSQL.',
        'Track lifecycle status across Structure, Creation, and Development studios.',
        'Export structured project blueprints for institutional review.',
      ],
      fr: [
        'Créer, archiver, filtrer et dupliquer des projets pédagogiques structurés.',
        'Assurer une isolation stricte des données par utilisateur dans PostgreSQL.',
        'Suivre l’avancement à travers les studios Structure, Création et Développement.',
        'Exporter des plans de projet structurés pour validation institutionnelle.',
      ],
      ar: [
        'إنشاء المشاريع التعليمية المنظمة وأرشفتها وتصفيتها ونسخها.',
        'تطبيق عزل صارم لبيانات كل مستخدم داخل قاعدة بيانات PostgreSQL.',
        'متابعة حالة المشروع عبر استوديوهات البناء والإبداع والتطوير.',
        'تصدير مخططات المشاريع للمراجعة المؤسسية والأكاديمية.',
      ],
    },
    prerequisites: {
      en: [
        'Firebase Authentication with verified server-side ID tokens.',
        'PostgreSQL schema and migrations for projects and ownership records.',
        'Server-side validation layer for all CRUD requests.',
      ],
      fr: [
        'Firebase Authentication avec jetons vérifiés côté serveur.',
        'Schéma PostgreSQL et migrations pour les projets et droits d’accès.',
        'Couche de validation serveur pour toutes les requêtes CRUD.',
      ],
      ar: [
        'مصادقة Firebase مع التحقق من الرموز على الخادم.',
        'مخطط PostgreSQL والترحيلات الخاصة بالمشاريع وملكيتها.',
        'طبقة تحقق خادمية لجميع عمليات الإنشاء والقراءة والتعديل والحذف.',
      ],
    },
  },
  concept: {
    id: 'concept',
    pillar: 'structure',
    plannedPhase: {
      en: 'Planned · Structure Pillar Phase',
      fr: 'Planifié · Phase Pilier Structure',
      ar: 'مُخطّط · مرحلة ركيزة البناء',
    },
    purpose: {
      en: 'Clarify learning need, target audience, institutional constraints, prerequisite mastery, and pedagogical rationale before structuring a curriculum.',
      fr: 'Clarifier le besoin pédagogique, le public cible, les contraintes institutionnelles, les prérequis et la justification avant de structurer un programme.',
      ar: 'توضيح الحاجة التعليمية، والفئة المستهدفة، والقيود المؤسسية، والمتطلبات السابقة، والمبرّر التربوي قبل بناء المنهج.',
    },
    capabilities: {
      en: [
        'Guided needs-analysis and learner-persona framing.',
        'Problem-statement and instructional-goal articulation.',
        'Server-assisted conceptual refinement grounded in user inputs.',
      ],
      fr: [
        'Cadrage guidé de l’analyse des besoins et du profil des apprenants.',
        'Formulation de la problématique et des finalités pédagogiques.',
        'Affinement conceptuel assisté côté serveur à partir des données saisies.',
      ],
      ar: [
        'تأطير موجّه لتحليل الاحتياجات وخصائص المتعلّمين.',
        'صياغة الإشكالية والأهداف التربوية الكبرى بدقة.',
        'تنقيح مفاهيمي مدعوم على الخادم استناداً إلى مدخلات المستخدم.',
      ],
    },
    prerequisites: {
      en: [
        'Authenticated project record in PostgreSQL.',
        'Server-side Gemini API integration with strict prompt schemas.',
      ],
      fr: [
        'Projet authentifié enregistré dans PostgreSQL.',
        'Intégration serveur de l’API Gemini avec schémas de requêtes stricts.',
      ],
      ar: [
        'سجل مشروع موثّق داخل PostgreSQL.',
        'تكامل خادمي مع Gemini API وفق قوالب منظمة.',
      ],
    },
  },
  architect: {
    id: 'architect',
    pillar: 'structure',
    plannedPhase: {
      en: 'Planned · Structure Pillar Phase',
      fr: 'Planifié · Phase Pilier Structure',
      ar: 'مُخطّط · مرحلة ركيزة البناء',
    },
    purpose: {
      en: 'Design course blueprints, measurable learning outcomes, module sequencing, credit weighting, and constructive alignment matrices.',
      fr: 'Concevoir l’architecture du cours, les acquis d’apprentissage mesurables, la progression des modules et les matrices d’alignement constructif.',
      ar: 'تصميم مخططات المقررات، ومخرجات التعلّم القابلة للقياس، وتسلسل الوحدات، ومصفوفات المواءمة البنّاءة.',
    },
    capabilities: {
      en: [
        'Structured syllabus hierarchy (program, module, unit, session).',
        'Taxonomy-aware outcome authoring and alignment checks.',
        'Time-budget and pacing distribution across learning modalities.',
      ],
      fr: [
        'Hiérarchie structurée du programme (parcours, module, unité, séance).',
        'Rédaction d’acquis selon les taxonomies cognitives et contrôle d’alignement.',
        'Répartition du volume horaire et du rythme selon les modalités.',
      ],
      ar: [
        'هيكلة متدرّجة للمنهج (برنامج، وحدة، درس، جلسة).',
        'صياغة المخرجات وفق التصنيفات المعرفية وفحص اتساقها.',
        'توزيع الزمن الدراسي وإيقاع التعلّم عبر أنماط التقديم.',
      ],
    },
    prerequisites: {
      en: [
        'Relational schema for modules, outcomes, and alignment mappings.',
        'Upstream Concept Studio definitions linked to the active project.',
      ],
      fr: [
        'Schéma relationnel pour les modules, acquis et liens d’alignement.',
        'Définitions du Studio Concept rattachées au projet actif.',
      ],
      ar: [
        'مخطط علائقي للوحدات والمخرجات وروابط المواءمة.',
        'ربط مخرجات استوديو المفاهيم بالمشروع النشط.',
      ],
    },
  },
  methodology: {
    id: 'methodology',
    pillar: 'structure',
    plannedPhase: {
      en: 'Planned · Structure Pillar Phase',
      fr: 'Planifié · Phase Pilier Structure',
      ar: 'مُخطّط · مرحلة ركيزة البناء',
    },
    purpose: {
      en: 'Select, justify, and operationalize evidence-informed instructional strategies suited to discipline, cohort size, and delivery mode.',
      fr: 'Sélectionner, justifier et opérationnaliser des stratégies pédagogiques fondées sur la recherche, adaptées à la discipline et aux modalités.',
      ar: 'اختيار وتبرير وتفعيل استراتيجيات تدريس قائمة على الأدلة تلائم التخصص وحجم المجموعة ونمط التقديم.',
    },
    capabilities: {
      en: [
        'Structured comparison of active, inquiry, problem-based, and blended methods.',
        'Alignment notes linking chosen strategies to assessment evidence.',
        'Reusable institutional methodology templates.',
      ],
      fr: [
        'Comparaison structurée des pédagogies actives, par projet, par problème et hybrides.',
        'Notes d’alignement reliant les méthodes aux preuves d’évaluation.',
        'Modèles méthodologiques institutionnels réutilisables.',
      ],
      ar: [
        'مقارنة منهجية بين أساليب التعلّم النشط والاستقصائي والمستند إلى المشكلات والمدمج.',
        'ربط الاستراتيجيات المختارة بأدلة التقييم المستهدفة.',
        'قوالب منهجية مؤسسية قابلة لإعادة الاستخدام.',
      ],
    },
    prerequisites: {
      en: [
        'PostgreSQL storage for methodology selections and rationales.',
        'Reference entries from the Knowledge Library.',
      ],
      fr: [
        'Stockage PostgreSQL pour les choix et justifications méthodologiques.',
        'Références issues de la Bibliothèque de connaissances.',
      ],
      ar: [
        'تخزين الاختيارات والمبررات المنهجية داخل PostgreSQL.',
        'الربط بمراجع مكتبة المعرفة.',
      ],
    },
  },
  content: {
    id: 'content',
    pillar: 'creation',
    plannedPhase: {
      en: 'Planned · Creation Pillar Phase',
      fr: 'Planifié · Phase Pilier Création',
      ar: 'مُخطّط · مرحلة ركيزة الإبداع',
    },
    purpose: {
      en: 'Author, refine, and structure multilingual instructional prose, lecture outlines, reading guides, and explanatory sequences derived from your architecture.',
      fr: 'Rédiger, affiner et structurer des contenus pédagogiques multilingues, plans de cours, guides de lecture et séquences explicatives.',
      ar: 'تأليف وتنقيح وهيكلة النصوص التعليمية متعددة اللغات وخطط المحاضرات وأدلة القراءة والشروحات المبنية على معمارية المقرر.',
    },
    capabilities: {
      en: [
        'Drafting anchored directly to approved Learning Architect outcomes.',
        'Terminology consistency and readability adaptation for learner level.',
        'Versioned editorial revisions stored in PostgreSQL.',
      ],
      fr: [
        'Rédaction ancrée dans les acquis validés par l’Architecte pédagogique.',
        'Cohérence terminologique et adaptation du niveau de lecture.',
        'Révisions éditoriales versionnées dans PostgreSQL.',
      ],
      ar: [
        'صياغة مرتبطة مباشرةً بمخرجات معماري التعلّم المعتمدة.',
        'ضبط اتساق المصطلحات وملاءمة مستوى القراءة للمتعلّمين.',
        'حفظ الإصدارات والمراجعات التحريرية في PostgreSQL.',
      ],
    },
    prerequisites: {
      en: [
        'Server-side Gemini API pipeline with structured output validation.',
        'Content revision tables in PostgreSQL.',
      ],
      fr: [
        'Pipeline serveur Gemini API avec validation structurée des sorties.',
        'Tables de révision de contenu dans PostgreSQL.',
      ],
      ar: [
        'قناة تكامل Gemini API على الخادم مع التحقق المنظّم للمخرجات.',
        'جداول حفظ ومراجعة المحتوى في PostgreSQL.',
      ],
    },
  },
  activity: {
    id: 'activity',
    pillar: 'creation',
    plannedPhase: {
      en: 'Planned · Creation Pillar Phase',
      fr: 'Planifié · Phase Pilier Création',
      ar: 'مُخطّط · مرحلة ركيزة الإبداع',
    },
    purpose: {
      en: 'Design purposeful classroom, lab, seminar, and asynchronous learning activities with clear facilitation timing and student instructions.',
      fr: 'Concevoir des activités de cours, travaux pratiques, séminaires et tâches asynchrones avec minutage d’animation et consignes claires.',
      ar: 'تصميم أنشطة تعليمية هادفة للصف والمختبر والندوات والتعلّم غير المتزامن مع توقيت التيسير وإرشادات واضحة للطلبة.',
    },
    capabilities: {
      en: [
        'Structured activity sheets with objectives, roles, timing, and debrief cues.',
        'Support for collaborative, reflective, and case-based tasks.',
        'Adaptations for in-person, online, and hybrid cohorts.',
      ],
      fr: [
        'Fiches d’activités structurées : objectifs, rôles, minutage et débriefing.',
        'Prise en charge des tâches collaboratives, réflexives et études de cas.',
        'Adaptation présentiel, distanciel et hybride.',
      ],
      ar: [
        'بطاقات أنشطة منظمة تشمل الأهداف والأدوار والزمن ومؤشرات النقاش الختامي.',
        'دعم المهام التعاونية والتأملية ودراسة الحالات.',
        'تكييف النشاط للتعليم الحضوري والرقمي والمدمج.',
      ],
    },
    prerequisites: {
      en: [
        'Activity record schema tied to curriculum modules.',
        'Methodology and content metadata from preceding studios.',
      ],
      fr: [
        'Schéma d’activités relié aux modules du programme.',
        'Métadonnées méthodologiques et éditoriales des studios précédents.',
      ],
      ar: [
        'مخطط بيانات للأنشطة مرتبط بوحدات المنهج.',
        'بيانات المنهجية والمحتوى من الاستوديوهات السابقة.',
      ],
    },
  },
  assessment: {
    id: 'assessment',
    pillar: 'creation',
    plannedPhase: {
      en: 'Planned · Creation Pillar Phase',
      fr: 'Planifié · Phase Pilier Création',
      ar: 'مُخطّط · مرحلة ركيزة الإبداع',
    },
    purpose: {
      en: 'Build diagnostic, formative, and summative assessments, criterion-referenced rubrics, and feedback guides aligned to stated outcomes.',
      fr: 'Concevoir des évaluations diagnostiques, formatives et sommatives, grilles critériées et guides de rétroaction alignés sur les acquis.',
      ar: 'بناء أدوات التقييم التشخيصي والتكويني والختامي، وسلالم التقدير المعيارية، وأدلة التغذية الراجعة الموائمة للمخرجات.',
    },
    capabilities: {
      en: [
        'Outcome-linked rubric builders with explicit performance descriptors.',
        'Balanced item banks spanning foundational recall to applied synthesis.',
        'Equitable feedback prompts for instructors and peer review.',
      ],
      fr: [
        'Éditeurs de grilles critériées liées aux acquis d’apprentissage.',
        'Banques d’items équilibrées de la compréhension à la synthèse appliquée.',
        'Repères de rétroaction équitable pour enseignants et évaluation par les pairs.',
      ],
      ar: [
        'بناء سلالم تقدير مرتبطة بمخرجات التعلّم بأوصاف أداء واضحة.',
        'بنوك أسئلة متوازنة تتدرج من الفهم الأساسي إلى التطبيق والتحليل.',
        'موجهات تغذية راجعة منصفة للمعلّم وتقويم الأقران.',
      ],
    },
    prerequisites: {
      en: [
        'Relational schema for assessments, items, and rubric criteria.',
        'Verified outcome IDs from Learning Architect.',
      ],
      fr: [
        'Schéma relationnel pour évaluations, items et critères de grille.',
        'Identifiants d’acquis validés issus de l’Architecte pédagogique.',
      ],
      ar: [
        'مخطط علائقي للتقييمات والبنود ومعايير سلالم التقدير.',
        'معرّفات مخرجات معتمدة من معماري التعلّم.',
      ],
    },
  },
  resources: {
    id: 'resources',
    pillar: 'creation',
    plannedPhase: {
      en: 'Planned · Creation & Storage Phase',
      fr: 'Planifié · Phase Création & Stockage',
      ar: 'مُخطّط · مرحلة الإبداع والتخزين',
    },
    purpose: {
      en: 'Organize, attach, tag, and package course handouts, visual diagrams, slide structures, and downloadable media files.',
      fr: 'Organiser, joindre, qualifier et exporter supports de cours, schémas, structures de présentation et médias pédagogiques.',
      ar: 'تنظيم وإرفاق وتصنيف وتصدير المطبوعات التعليمية والرسوم التوضيحية وهياكل العروض وملفات الوسائط.',
    },
    capabilities: {
      en: [
        'Secure file ingestion via a server-side cloud storage abstraction.',
        'Structured attribution, licensing, and accessibility metadata.',
        'Cohesive export bundles for LMS or classroom distribution.',
      ],
      fr: [
        'Gestion sécurisée des fichiers via une abstraction de stockage cloud côté serveur.',
        'Métadonnées d’attribution, de licence et d’accessibilité.',
        'Paquets d’export cohérents pour diffusion LMS ou présentielle.',
      ],
      ar: [
        'إدارة آمنة للملفات عبر طبقة تخزين سحابي على الخادم.',
        'توثيق بيانات المصدر والترخيص وإمكانية الوصول.',
        'حزم تصدير متماسكة لأنظمة إدارة التعلّم أو الاستخدام الصفي.',
      ],
    },
    prerequisites: {
      en: [
        'Server-side Google Cloud Storage (or equivalent) abstraction.',
        'File metadata records with ownership checks in PostgreSQL.',
      ],
      fr: [
        'Abstraction serveur Google Cloud Storage (ou équivalent).',
        'Enregistrements de métadonnées de fichiers protégés dans PostgreSQL.',
      ],
      ar: [
        'طبقة تخزين خادمية عبر Google Cloud Storage أو بديل معتمد.',
        'جداول بيانات وصفية للملفات مع التحقق من الملكية في PostgreSQL.',
      ],
    },
  },
  quality: {
    id: 'quality',
    pillar: 'development',
    plannedPhase: {
      en: 'Planned · Development Pillar Phase',
      fr: 'Planifié · Phase Pilier Développement',
      ar: 'مُخطّط · مرحلة ركيزة التطوير',
    },
    purpose: {
      en: 'Conduct systematic academic quality reviews covering constructive alignment, accessibility, cognitive load, inclusion, and assessment validity.',
      fr: 'Mener des revues qualité systématiques couvrant alignement constructif, accessibilité, charge cognitive, inclusion et validité évaluative.',
      ar: 'إجراء مراجعات جودة أكاديمية منهجية تشمل المواءمة البنّاءة، وإمكانية الوصول، والعبء المعرفي، والشمولية، وصدق التقييم.',
    },
    capabilities: {
      en: [
        'Structured quality checklists aligned with institutional standards.',
        'Evidence-backed revision recommendations without opaque vanity scores.',
        'Audit history documenting design improvements over time.',
      ],
      fr: [
        'Grilles de contrôle qualité alignées sur les référentiels institutionnels.',
        'Recommandations de révision argumentées sans scores artificiels.',
        'Historique des audits documentant l’évolution du cours.',
      ],
      ar: [
        'قوائم تدقيق جودة منظمة متوافقة مع المعايير المؤسسية.',
        'توصيات تحسين موثّقة بالأدلة دون درجات مصطنعة.',
        'سجل مراجعات يوثّق تطوّر التصميم عبر الزمن.',
      ],
    },
    prerequisites: {
      en: [
        'Cross-studio read access to active project artefacts in PostgreSQL.',
        'Review log schema capturing findings and resolution status.',
      ],
      fr: [
        'Accès en lecture aux artefacts du projet actif dans PostgreSQL.',
        'Schéma de journalisation des constats et résolutions.',
      ],
      ar: [
        'قراءة متكاملة لمخرجات المشروع النشط من PostgreSQL.',
        'مخطط سجل ملاحظات الجودة وحالة معالجتها.',
      ],
    },
  },
  presence: {
    id: 'presence',
    pillar: 'development',
    plannedPhase: {
      en: 'Planned · WISMU PRESENCE Specialist Phase',
      fr: 'Planifié · Phase Spécialiste WISMU PRESENCE',
      ar: 'مُخطّط · مرحلة WISMU PRESENCE المتخصصة',
    },
    purpose: {
      en: 'Specialist presentation, communication, and performance coaching space helping educators deliver complex material with clarity, poise, and audience engagement.',
      fr: 'Espace spécialisé de coaching en présentation, communication et performance aidant les formateurs à transmettre avec clarté et impact.',
      ar: 'مساحة متخصصة للتدريب على العرض والتواصل والأداء لمساعدة المعلّمين والمحاضرين على تقديم المحتوى بوضوح وثقة وتفاعل مؤثر.',
    },
    capabilities: {
      en: [
        'Structured session rehearsal plans with pacing and transition cues.',
        'Communication clarity checklists covering framing, voice, and signposting.',
        'Reflective post-session debrief notes and growth goals stored privately.',
      ],
      fr: [
        'Plans de répétition structurés avec rythme et transitions.',
        'Grilles de clarté communicationnelle (cadrage, voix, structuration).',
        'Notes réflexives post-séance et objectifs privés de progression.',
      ],
      ar: [
        'خطط بروفات منظمة تشمل الإيقاع والانتقالات الأساسية.',
        'معايير وضوح التواصل من حيث التأطير والصوت والتوجيه.',
        'ملاحظات تأملية بعد الجلسة وأهداف نمو مهني محفوظة بخصوصية.',
      ],
    },
    prerequisites: {
      en: [
        'Private user-isolated coaching records in PostgreSQL.',
        'Optional media handling via server-side storage abstraction when approved.',
      ],
      fr: [
        'Dossiers de coaching privés et isolés par utilisateur dans PostgreSQL.',
        'Gestion optionnelle de médias via stockage serveur si approuvée.',
      ],
      ar: [
        'سجلات تدريب خاصة ومعزولة لكل مستخدم في PostgreSQL.',
        'دعم اختياري للوسائط عبر طبقة التخزين الخادمية عند الاعتماد.',
      ],
    },
  },
  library: {
    id: 'library',
    pillar: 'system',
    plannedPhase: {
      en: 'Active · Curated Reference Catalog & Saved Resources',
      fr: 'Actif · Catalogue de référence et ressources enregistrées',
      ar: 'مفعّل · فهرس المراجع المعتمدة والموارد المحفوظة',
    },
    purpose: {
      en: 'Curated, searchable reference library of pedagogical frameworks, institutional guidelines, approved templates, and multilingual bibliographic entries.',
      fr: 'Bibliothèque de référence consultable regroupant cadres pédagogiques, directives institutionnelles, modèles et références multilingues.',
      ar: 'مكتبة مرجعية قابلة للبحث تضم الأطر التربوية، والإرشادات المؤسسية، والقوالب المعتمدة، والمراجع متعددة اللغات.',
    },
    capabilities: {
      en: [
        'Searchable catalog of instructional design models and standards.',
        'Institution-specific guides and reusable reference collections.',
        'Direct citation linking into Concept, Architect, and Quality studios.',
      ],
      fr: [
        'Catalogue interrogeable de modèles et standards d’ingénierie pédagogique.',
        'Guides internes et collections de référence réutilisables.',
        'Liaison directe des citations vers Concept, Architecte et Qualité.',
      ],
      ar: [
        'فهرس قابل للبحث لنماذج ومعايير التصميم التعليمي.',
        'أدلة مؤسسية ومجموعات مرجعية قابلة لإعادة الاستخدام.',
        'ربط مباشر للاستشهادات مع استوديوهات المفاهيم والمعمارية والجودة.',
      ],
    },
    prerequisites: {
      en: [
        'PostgreSQL indexing and search endpoints for curated references.',
        'Document governance and visibility permissions (private vs. institutional).',
      ],
      fr: [
        'Indexation PostgreSQL et endpoints de recherche pour les références.',
        'Droits de gouvernance et visibilité (privé vs. institutionnel).',
      ],
      ar: [
        'فهرسة وبحث في PostgreSQL للمراجع المعتمدة.',
        'صلاحيات الحوكمة والنشر (خاص مقابل مؤسسي).',
      ],
    },
  },
};

export function getRelatedStudios(id: SidebarRouteId): SidebarRouteId[] {
  const entry = STUDIOS_METADATA[id as Exclude<SidebarRouteId, 'overview' | 'settings'>];
  if (!entry) return [];
  const group = SIDEBAR_GROUPS.find((g) => g.pillar === entry.pillar);
  if (!group) return [];
  return group.items.filter((item) => item !== id && item !== 'overview' && item !== 'settings');
}
