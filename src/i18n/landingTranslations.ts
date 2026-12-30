import type { Language } from '../types/navigation.ts';

export interface LandingTranslations {
  nav: {
    pillars: string;
    presence: string;
    process: string;
    audience: string;
    workspace: string;
    startDesigning: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    kicker: string;
    headline: string;
    supportingText: string;
    primaryCta: string;
    secondaryCta: string;
    imageAlt: string;
    registrationNote: string;
  };
  problem: {
    kicker: string;
    heading: string;
    lead: string;
    items: Array<{ title: string; detail: string }>;
  };
  solution: {
    kicker: string;
    heading: string;
    lead: string;
    pillars: Array<{
      index: string;
      name: string;
      subtitle: string;
      description: string;
      linkLabel: string;
      route: 'concept' | 'content' | 'quality';
    }>;
  };
  presence: {
    kicker: string;
    heading: string;
    subtitle: string;
    description: string;
    imageAlt: string;
    pathwayLabel: string;
    pathways: Array<{ title: string; description: string }>;
    cta: string;
  };
  process: {
    kicker: string;
    heading: string;
    lead: string;
    steps: Array<{ index: string; label: string; description: string }>;
  };
  audience: {
    kicker: string;
    heading: string;
    lead: string;
    groups: Array<{ title: string; description: string }>;
  };
  benefits: {
    kicker: string;
    heading: string;
    lead: string;
    items: Array<{ title: string; description: string }>;
  };
  cta: {
    heading: string;
    body: string;
    primary: string;
    secondary: string;
    note: string;
  };
  footer: {
    aboutHeading: string;
    aboutText: string;
    linksHeading: string;
    legalHeading: string;
    socialHeading: string;
    contact: string;
    privacy: string;
    terms: string;
    designSystem: string;
    workspace: string;
    socialPlaceholderNote: string;
    socials: string[];
    copyright: string;
  };
  publicInfo: {
    backToHome: string;
    openWorkspace: string;
    draftNoticeTitle: string;
    draftNoticeBody: string;
    contact: {
      title: string;
      subtitle: string;
      body: string[];
      channelsHeading: string;
      channelNote: string;
      returnAction: string;
    };
    privacy: {
      title: string;
      subtitle: string;
      sections: Array<{ heading: string; body: string }>;
    };
    terms: {
      title: string;
      subtitle: string;
      sections: Array<{ heading: string; body: string }>;
    };
  };
}

export const LANDING_TRANSLATIONS: Record<Language, LandingTranslations> = {
  en: {
    nav: {
      pillars: 'Pillars',
      presence: 'Presence',
      process: 'Process',
      audience: 'Audience',
      workspace: 'Workspace',
      startDesigning: 'Start Designing',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
    },
    hero: {
      kicker: 'AI-Powered Learning Design & Development Ecosystem',
      headline: 'Design Better Learning Experiences with AI.',
      supportingText:
        'WISMU helps educators, trainers and learning designers analyse learning needs, structure courses, create professional learning resources and continuously improve teaching and learning.',
      primaryCta: 'Start Designing',
      secondaryCta: 'Explore WISMU',
      imageAlt:
        'Minimalist contemporary university research library with deep navy stone columns, frosted teal glass partitions, and a warm brass light fixture above a pale travertine desk',
      registrationNote: 'Accounts and saved projects will be enabled in a subsequent phase.',
    },
    problem: {
      kicker: 'The Challenge',
      heading: 'Expertise alone does not build effective learning.',
      lead: 'Designing coherent, rigorous education demands pedagogical structure alongside subject mastery. Educators and trainers face persistent operational and instructional friction.',
      items: [
        {
          title: 'Subject knowledge does not automatically translate into effective teaching.',
          detail:
            'Deep disciplinary fluency rarely provides a clear sequence for novice comprehension, scaffolding, or active practice.',
        },
        {
          title: 'Course planning can be complex and time-consuming.',
          detail:
            'Balancing learner backgrounds, credit hours, delivery modalities, and curricular sequencing often takes weeks of fragmented work.',
        },
        {
          title: 'Creating professional learning resources requires considerable effort.',
          detail:
            'Producing consistent lecture guides, case studies, classroom activities, and rubrics strains individual preparation capacity.',
        },
        {
          title: 'Learning objectives, activities and assessments are often poorly aligned.',
          detail:
            'Without explicit constructive alignment, assessments drift away from stated outcomes and instructional tasks lose focus.',
        },
        {
          title: 'Educators need continuous pedagogical development.',
          detail:
            'Sustained teaching quality requires structured reflection on clarity, delivery presence, and evolving instructional methods.',
        },
      ],
    },
    solution: {
      kicker: 'The WISMU Solution',
      heading: 'Three connected pillars for coherent education.',
      lead: 'WISMU replaces disconnected documents and ad-hoc prompting with one disciplined academic workflow.',
      pillars: [
        {
          index: '01',
          name: 'STRUCTURE',
          subtitle: 'Instructional Design',
          description:
            'Analyse learner needs, articulate measurable outcomes, sequence modules, and select evidence-informed methodologies before authoring.',
          linkLabel: 'Explore Structure',
          route: 'concept',
        },
        {
          index: '02',
          name: 'CREATION',
          subtitle: 'AI-Powered Development',
          description:
            'Develop coherent course content, interactive activities, criterion-referenced assessments, and structured educational resources.',
          linkLabel: 'Explore Creation',
          route: 'content',
        },
        {
          index: '03',
          name: 'DEVELOPMENT',
          subtitle: 'Learning & Continuous Improvement',
          description:
            'Review instructional quality, strengthen alignment, and refine educator delivery through structured reflection and coaching.',
          linkLabel: 'Explore Development',
          route: 'quality',
        },
      ],
    },
    presence: {
      kicker: 'Specialist Feature · Within Development',
      heading: 'WISMU PRESENCE',
      subtitle: 'Presentation, Communication & Performance Coach.',
      description:
        'Great learning design comes alive in the moment of delivery. WISMU PRESENCE supports educators, trainers, and speakers in communicating complex ideas with structure, poise, and audience clarity.',
      imageAlt:
        'Modern European university seminar auditorium with curved light oak seating, deep navy slate stone walls, frosted teal acoustic glass, and restrained brushed brass reading lights',
      pathwayLabel: 'Two Focused Pathways',
      pathways: [
        {
          title: 'Teaching & Pedagogical Delivery',
          description:
            'Refine lecture pacing, conceptual signposting, questioning cadence, and classroom engagement for academic and training sessions.',
        },
        {
          title: 'Public Speaking & Persuasive Communication',
          description:
            'Prepare keynotes, institutional briefings, research defences, and executive presentations with clear narrative structure.',
        },
      ],
      cta: 'Open WISMU PRESENCE',
    },
    process: {
      kicker: 'How It Works',
      heading: 'A disciplined learning design journey.',
      lead: 'Move intentionally from context analysis to continuous improvement — each phase informing the next.',
      steps: [
        {
          index: '01',
          label: 'Analyse',
          description: 'Clarify learner profile, prerequisites, context, and educational need.',
        },
        {
          index: '02',
          label: 'Design',
          description: 'Define measurable outcomes, course architecture, and pedagogical method.',
        },
        {
          index: '03',
          label: 'Create',
          description: 'Produce aligned content, learning activities, assessments, and resources.',
        },
        {
          index: '04',
          label: 'Validate',
          description: 'Audit alignment, clarity, accessibility, and cognitive load systematically.',
        },
        {
          index: '05',
          label: 'Improve',
          description: 'Refine materials and delivery presence through structured reflection.',
        },
      ],
    },
    audience: {
      kicker: 'Who Can Use WISMU?',
      heading: 'Built for academic rigour and professional training.',
      lead: 'Designed to serve individual practitioners and institutional teams across higher education, schools, and enterprise learning.',
      groups: [
        {
          title: 'University & school educators',
          description: 'Structure degree modules, curricula, and semester syllabi with pedagogical clarity.',
        },
        {
          title: 'Lecturers & teachers',
          description: 'Prepare cohesive sessions, explanations, and aligned classroom assessments.',
        },
        {
          title: 'Corporate trainers & consultants',
          description: 'Design practical workshops, executive programmes, and measurable skill pathways.',
        },
        {
          title: 'Instructional designers',
          description: 'Maintain rigorous alignment across outcomes, tasks, rubrics, and resources.',
        },
        {
          title: 'E-learning creators',
          description: 'Author structured digital modules with consistent sequencing and learner guidance.',
        },
        {
          title: 'Entrepreneurs & subject-matter experts',
          description: 'Translate specialized domain expertise into clear, teachable programmes.',
        },
        {
          title: 'Educational & training institutions',
          description: 'Standardize design quality and multilingual readiness across faculties and teams.',
        },
      ],
    },
    benefits: {
      kicker: 'Key Benefits',
      heading: 'Designed to strengthen instructional craft.',
      lead: 'Every capability in WISMU supports clarity, methodological coherence, and educator agency.',
      items: [
        {
          title: 'Structured instructional design',
          description: 'Replace blank-page guesswork with disciplined frameworks before generating content.',
        },
        {
          title: 'AI-assisted resource development',
          description: 'Draft outlines, activities, rubrics, and guides anchored directly in your objectives.',
        },
        {
          title: 'Pedagogical alignment',
          description: 'Keep intended outcomes, learning tasks, and assessment criteria connected throughout.',
        },
        {
          title: 'Adaptive guidance',
          description: 'Receive context-sensitive suggestions tailored to level, discipline, and delivery mode.',
        },
        {
          title: 'Multilingual support',
          description: 'Work natively across English, French, and Arabic with full right-to-left layout.',
        },
        {
          title: 'Continuous improvement',
          description: 'Treat courses and teaching delivery as evolving scholarly work refined over time.',
        },
      ],
    },
    cta: {
      heading: 'Ready to design your first learning project?',
      body: 'Explore the WISMU workspace structure, inspect the reusable design system, or navigate to My Learning Projects to preview the upcoming project workflow.',
      primary: 'Start Designing',
      secondary: 'Explore Workspace',
      note: 'Frontend preview · Account creation and persistent storage follow in subsequent phases.',
    },
    footer: {
      aboutHeading: 'About WISMU',
      aboutText:
        'AI-Powered Learning Design & Development Ecosystem built for educators, trainers, instructional designers, and academic institutions.',
      linksHeading: 'Platform',
      legalHeading: 'Information',
      socialHeading: 'Social Channels',
      contact: 'Contact',
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
      designSystem: 'Design System',
      workspace: 'Workspace Overview',
      socialPlaceholderNote: 'Official channels pending launch.',
      socials: ['LinkedIn (planned)', 'X / Twitter (planned)', 'YouTube (planned)'],
      copyright: '© 2026 WISMU. All rights reserved.',
    },
    publicInfo: {
      backToHome: 'Back to Home',
      openWorkspace: 'Open Workspace',
      draftNoticeTitle: 'Phase 2 Public Page Preview',
      draftNoticeBody:
        'No backend forms, authentication, or database services are active yet. Content here documents WISMU’s planned public structure.',
      contact: {
        title: 'Contact WISMU',
        subtitle: 'Institutional inquiries, pedagogical collaboration, and product feedback.',
        body: [
          'WISMU is currently being developed incrementally across structured engineering phases.',
          'Once server-side messaging and institutional onboarding are enabled in a subsequent phase, educators and training organizations will be able to submit inquiries directly through this page.',
        ],
        channelsHeading: 'Planned Inquiry Channels',
        channelNote:
          'A validated server-side contact form will be connected after the backend phase is approved. No inquiries are transmitted or stored in Phase 2.',
        returnAction: 'Return to Landing Page',
      },
      privacy: {
        title: 'Privacy Policy',
        subtitle: 'Preliminary framework outlining WISMU’s privacy and data-isolation commitments.',
        sections: [
          {
            heading: 'Data Ownership & Isolation',
            body: 'All persistent learning projects and educator records will be stored in PostgreSQL and strictly isolated by authenticated user identity.',
          },
          {
            heading: 'Authentication & Security',
            body: 'Account access will use verified server-side authentication. API keys, credentials, and service accounts are never exposed to client-side code.',
          },
          {
            heading: 'Local Preferences in Current Phase',
            body: 'In this Phase 2 frontend preview, only non-sensitive interface preferences (language, theme, and sidebar state) are stored locally in your browser.',
          },
        ],
      },
      terms: {
        title: 'Terms of Service',
        subtitle: 'Preliminary overview prior to public institutional launch.',
        sections: [
          {
            heading: 'Current Preview Status',
            body: 'WISMU is presently in active phased development. Public terms will be formally reviewed and finalized before any open registration or public deployment.',
          },
          {
            heading: 'Responsible AI Assistance',
            body: 'WISMU is designed to support educator judgement and pedagogical rigour. Educators remain responsible for reviewing and validating instructional materials prior to classroom or institutional use.',
          },
          {
            heading: 'Intellectual Property',
            body: 'Instructional content authored by educators and institutions will remain their intellectual property under final production terms.',
          },
        ],
      },
    },
  },
  fr: {
    nav: {
      pillars: 'Piliers',
      presence: 'Presence',
      process: 'Méthode',
      audience: 'Publics',
      workspace: 'Espace',
      startDesigning: 'Commencer à concevoir',
      openMenu: 'Ouvrir le menu',
      closeMenu: 'Fermer le menu',
    },
    hero: {
      kicker: 'Écosystème de conception et de développement pédagogique assisté par IA',
      headline: 'Concevez de meilleures expériences d’apprentissage avec l’IA.',
      supportingText:
        'WISMU aide les enseignants, formateurs et concepteurs pédagogiques à analyser les besoins, structurer les cours, créer des ressources professionnelles et améliorer continuellement l’enseignement et l’apprentissage.',
      primaryCta: 'Commencer à concevoir',
      secondaryCta: 'Découvrir WISMU',
      imageAlt:
        'Bibliothèque universitaire contemporaine à l’architecture épurée avec colonnes en pierre bleu nuit, cloisons en verre dépoli sarcelle et suspension en laiton',
      registrationNote: 'Les comptes et projets enregistrés seront activés dans une phase ultérieure.',
    },
    problem: {
      kicker: 'Le constat',
      heading: 'La maîtrise d’une discipline ne garantit pas un apprentissage efficace.',
      lead: 'Concevoir une formation cohérente exige une rigueur pédagogique autant qu’une expertise scientifique. Les praticiens font face à des obstacles récurrents.',
      items: [
        {
          title: 'Maîtriser un sujet ne se traduit pas automatiquement par un enseignement efficace.',
          detail:
            'Une expertise avancée n’offre pas d’emblée une progression claire pour la compréhension et la pratique des apprenants.',
        },
        {
          title: 'La planification de cours peut être complexe et chronophage.',
          detail:
            'Concilier prérequis, volume horaire, modalités et progression demande souvent un travail long et fragmenté.',
        },
        {
          title: 'Créer des ressources pédagogiques professionnelles demande un effort considérable.',
          detail:
            'Produire guides de cours, études de cas, activités et grilles d’évaluation pèse lourdement sur la préparation.',
        },
        {
          title: 'Objectifs, activités et évaluations sont souvent insuffisamment alignés.',
          detail:
            'Sans alignement constructif explicite, les évaluations s’éloignent des acquis visés et les tâches perdent leur cohérence.',
        },
        {
          title: 'Les enseignants ont besoin d’un développement pédagogique continu.',
          detail:
            'La qualité de l’enseignement s’appuie sur une réflexion continue autour de la clarté, de la posture et des méthodes.',
        },
      ],
    },
    solution: {
      kicker: 'La solution WISMU',
      heading: 'Trois piliers interconnectés pour une pédagogie cohérente.',
      lead: 'WISMU remplace les documents dispersés par un parcours académique structuré et unifié.',
      pillars: [
        {
          index: '01',
          name: 'STRUCTURE',
          subtitle: 'Ingénierie pédagogique',
          description:
            'Analyser les besoins, formuler des acquis mesurables, structurer les modules et choisir des méthodologies fondées sur les preuves.',
          linkLabel: 'Explorer Structure',
          route: 'concept',
        },
        {
          index: '02',
          name: 'CRÉATION',
          subtitle: 'Développement assisté par IA',
          description:
            'Élaborer contenus cohérents, activités interactives, évaluations critériées et ressources éducatives structurées.',
          linkLabel: 'Explorer Création',
          route: 'content',
        },
        {
          index: '03',
          name: 'DÉVELOPPEMENT',
          subtitle: 'Apprentissage et amélioration continue',
          description:
            'Évaluer la qualité pédagogique, vérifier l’alignement et perfectionner la transmission grâce au coaching réflexif.',
          linkLabel: 'Explorer Développement',
          route: 'quality',
        },
      ],
    },
    presence: {
      kicker: 'Fonctionnalité spécialisée · Pilier Développement',
      heading: 'WISMU PRESENCE',
      subtitle: 'Coach de présentation, communication et performance.',
      description:
        'Une conception rigoureuse prend vie lors de la transmission. WISMU PRESENCE accompagne enseignants, formateurs et orateurs pour exposer des idées complexes avec clarté et maîtrise.',
      imageAlt:
        'Auditorium universitaire européen contemporain avec gradins en chêne clair, mur en pierre bleu nuit, verre acoustique sarcelle et lampes en laiton',
      pathwayLabel: 'Deux parcours ciblés',
      pathways: [
        {
          title: 'Enseignement et posture pédagogique',
          description:
            'Affiner le rythme de séance, la structuration du discours, le questionnement et l’engagement du groupe.',
        },
        {
          title: 'Prise de parole en public et communication persuasive',
          description:
            'Préparer conférences, soutenances, présentations institutionnelles et interventions structurées.',
        },
      ],
      cta: 'Ouvrir WISMU PRESENCE',
    },
    process: {
      kicker: 'Comment ça marche',
      heading: 'Un parcours de conception pédagogique maîtrisé.',
      lead: 'Avancez de manière structurée de l’analyse du contexte à l’amélioration continue.',
      steps: [
        {
          index: '01',
          label: 'Analyser',
          description: 'Clarifier le profil des apprenants, les prérequis et le besoin réel.',
        },
        {
          index: '02',
          label: 'Concevoir',
          description: 'Définir acquis mesurables, architecture du cours et méthode pédagogique.',
        },
        {
          index: '03',
          label: 'Créer',
          description: 'Produire contenus, activités, évaluations et supports alignés.',
        },
        {
          index: '04',
          label: 'Valider',
          description: 'Contrôler alignement, clarté, accessibilité et charge cognitive.',
        },
        {
          index: '05',
          label: 'Améliorer',
          description: 'Affiner supports et posture d’animation grâce au retour réflexif.',
        },
      ],
    },
    audience: {
      kicker: 'À qui s’adresse WISMU ?',
      heading: 'Conçu pour la rigueur académique et la formation professionnelle.',
      lead: 'Pensé pour les praticiens indépendants comme pour les équipes pédagogiques et institutions.',
      groups: [
        {
          title: 'Enseignants du supérieur et du secondaire',
          description: 'Structurer cours, programmes et plans de semestre avec clarté.',
        },
        {
          title: 'Maîtres de conférences et professeurs',
          description: 'Préparer séances cohérentes, explications et évaluations alignées.',
        },
        {
          title: 'Formateurs et consultants',
          description: 'Concevoir ateliers pratiques, programmes exécutifs et parcours ciblés.',
        },
        {
          title: 'Ingénieurs et concepteurs pédagogiques',
          description: 'Garantir l’alignement entre acquis, tâches, grilles et ressources.',
        },
        {
          title: 'Créateurs e-learning',
          description: 'Rédiger des modules numériques structurés avec progression cohérente.',
        },
        {
          title: 'Entrepreneurs et experts métier',
          description: 'Transformer une expertise pointue en programme clair et transmissible.',
        },
        {
          title: 'Établissements et organismes de formation',
          description: 'Harmoniser qualité de conception et préparation multilingue.',
        },
      ],
    },
    benefits: {
      kicker: 'Bénéfices clés',
      heading: 'Des leviers concrets pour la qualité pédagogique.',
      lead: 'Chaque fonction soutient la clarté méthodologique et l’autonomie des enseignants.',
      items: [
        {
          title: 'Ingénierie pédagogique structurée',
          description: 'Remplacer la page blanche par un cadre rigoureux avant toute génération.',
        },
        {
          title: 'Développement de ressources assisté par IA',
          description: 'Ébaucher plans, activités, grilles et supports ancrés dans vos objectifs.',
        },
        {
          title: 'Alignement pédagogique',
          description: 'Maintenir la cohérence entre acquis visés, tâches et critères d’évaluation.',
        },
        {
          title: 'Accompagnement adaptatif',
          description: 'Obtenir des repères adaptés au niveau, à la discipline et à la modalité.',
        },
        {
          title: 'Support multilingue',
          description: 'Travailler nativement en français, anglais et arabe avec support RTL complet.',
        },
        {
          title: 'Amélioration continue',
          description: 'Faire évoluer vos cours et votre pratique dans la durée.',
        },
      ],
    },
    cta: {
      heading: 'Prêt à concevoir votre premier projet pédagogique ?',
      body: 'Explorez l’espace WISMU, consultez le Design System ou accédez à Mes projets d’apprentissage pour découvrir le parcours prévu.',
      primary: 'Commencer à concevoir',
      secondary: 'Explorer l’espace',
      note: 'Aperçu frontend · Création de compte et persistance prévues dans les phases suivantes.',
    },
    footer: {
      aboutHeading: 'À propos de WISMU',
      aboutText:
        'Écosystème de conception et de développement pédagogique assisté par IA pour les enseignants, formateurs, concepteurs et institutions.',
      linksHeading: 'Plateforme',
      legalHeading: 'Informations',
      socialHeading: 'Réseaux sociaux',
      contact: 'Contact',
      privacy: 'Confidentialité',
      terms: 'Conditions d’utilisation',
      designSystem: 'Design System',
      workspace: 'Vue d’ensemble',
      socialPlaceholderNote: 'Canaux officiels en préparation.',
      socials: ['LinkedIn (prévu)', 'X / Twitter (prévu)', 'YouTube (prévu)'],
      copyright: '© 2026 WISMU. Tous droits réservés.',
    },
    publicInfo: {
      backToHome: 'Retour à l’accueil',
      openWorkspace: 'Ouvrir l’espace',
      draftNoticeTitle: 'Aperçu page publique — Phase 2',
      draftNoticeBody:
        'Aucun formulaire serveur, aucune authentification ni base de données n’est encore connecté.',
      contact: {
        title: 'Contacter WISMU',
        subtitle: 'Demandes institutionnelles, collaborations pédagogiques et retours.',
        body: [
          'WISMU est développé de manière incrémentale selon des phases techniques définies.',
          'Lorsque la messagerie côté serveur sera activée, les enseignants et institutions pourront transmettre leurs demandes ici.',
        ],
        channelsHeading: 'Canaux prévus',
        channelNote:
          'Un formulaire serveur validé sera intégré après validation de la phase backend. Aucune donnée n’est envoyée en Phase 2.',
        returnAction: 'Retour à la page d’accueil',
      },
      privacy: {
        title: 'Politique de confidentialité',
        subtitle: 'Cadre préliminaire des engagements de confidentialité et d’isolation des données.',
        sections: [
          {
            heading: 'Propriété et isolation des données',
            body: 'Les projets persistants seront stockés dans PostgreSQL et isolés strictement par identité utilisateur authentifiée.',
          },
          {
            heading: 'Authentification et sécurité',
            body: 'L’accès reposera sur une authentification vérifiée côté serveur sans jamais exposer de clés ou secrets dans le navigateur.',
          },
          {
            heading: 'Préférences locales',
            body: 'Dans cet aperçu Phase 2, seules la langue, le thème et la préférence de barre latérale sont conservés localement.',
          },
        ],
      },
      terms: {
        title: 'Conditions d’utilisation',
        subtitle: 'Aperçu préliminaire avant ouverture publique.',
        sections: [
          {
            heading: 'Statut actuel',
            body: 'WISMU est en développement progressif. Les conditions définitives seront publiées avant tout déploiement public.',
          },
          {
            heading: 'Usage responsable de l’IA',
            body: 'L’IA accompagne le jugement pédagogique de l’enseignant, qui demeure garant des contenus diffusés.',
          },
          {
            heading: 'Propriété intellectuelle',
            body: 'Les contenus conçus par les enseignants et institutions resteront leur propriété intellectuelle.',
          },
        ],
      },
    },
  },
  ar: {
    nav: {
      pillars: 'الركائز',
      presence: 'Presence',
      process: 'المنهجية',
      audience: 'المستفيدون',
      workspace: 'مساحة العمل',
      startDesigning: 'ابدأ التصميم',
      openMenu: 'فتح القائمة',
      closeMenu: 'إغلاق القائمة',
    },
    hero: {
      kicker: 'منظومة تصميم وتطوير التعلّم المدعومة بالذكاء الاصطناعي',
      headline: 'صمّم تجارب تعلّم أفضل بمساعدة الذكاء الاصطناعي.',
      supportingText:
        'تساعد WISMU المعلّمين والمدرّبين ومصمّمي التعلّم على تحليل الاحتياجات التعليمية، وهيكلة المقررات، وإنشاء موارد تعليمية احترافية، والتحسين المستمر للتدريس والتعلّم.',
      primaryCta: 'ابدأ التصميم',
      secondaryCta: 'استكشف WISMU',
      imageAlt:
        'مكتبة بحثية جامعية معاصرة بأعمدة حجرية زرقاء داكنة وفواصل زجاجية بلون أزرق مخضر هادئ وإضاءة نحاسية دافئة فوق مكتب حجري',
      registrationNote: 'سيتم تفعيل الحسابات وحفظ المشاريع في مرحلة لاحقة.',
    },
    problem: {
      kicker: 'التحدي',
      heading: 'التمكّن العلمي وحده لا يكفي لبناء تعلّم فعّال.',
      lead: 'يتطلب تصميم التعليم المتماسك منهجية تربوية إلى جانب العمق المعرفي. ويواجه المعلّمون والمدرّبون تحديات عملية متكررة.',
      items: [
        {
          title: 'المعرفة بالتخصص لا تتحول تلقائياً إلى تدريس فعّال.',
          detail:
            'نادراً ما يوفّر التعمّق الأكاديمي وحده تسلسلاً واضحاً للفهم التدريجي والتطبيق النشط لدى المتعلّمين.',
        },
        {
          title: 'تخطيط المقررات قد يكون معقداً ويستغرق وقتاً طويلاً.',
          detail:
            'الموازنة بين خلفيات المتعلّمين والساعات المعتمدة وأنماط التقديم وتسلسل الوحدات غالباً ما تتطلب عملاً متفرقاً.',
        },
        {
          title: 'إنشاء موارد تعليمية احترافية يتطلب جهداً كبيراً.',
          detail:
            'إعداد أدلة المحاضرات ودراسات الحالة والأنشطة الصفية وسلالم التقدير يشكّل عبئاً كبيراً على وقت التحضير.',
        },
        {
          title: 'غالباً ما تفتقر الأهداف والأنشطة والتقييمات إلى المواءمة.',
          detail:
            'من دون مواءمة بنّاءة واضحة، تنفصل أدوات التقييم عن المخرجات المعلنة وتفقد الأنشطة تركيزها.',
        },
        {
          title: 'يحتاج المعلّمون إلى تطوير تربوي مستمر.',
          detail:
            'تتطلب جودة التدريس مراجعة منهجية مستمرة لوضوح الشرح وحضور الأداء وتطوّر الطرائق التعليمية.',
        },
      ],
    },
    solution: {
      kicker: 'حل WISMU',
      heading: 'ثلاث ركائز مترابطة لبناء تعليم متماسك.',
      lead: 'تستبدل WISMU المستندات المتفرقة بمسار أكاديمي منضبط وموحّد.',
      pillars: [
        {
          index: '01',
          name: 'STRUCTURE — البناء',
          subtitle: 'التصميم التعليمي',
          description:
            'تحليل احتياجات المتعلّمين، وصياغة مخرجات قابلة للقياس، وهيكلة الوحدات، واختيار منهجيات قائمة على الأدلة قبل التأليف.',
          linkLabel: 'استكشف البناء',
          route: 'concept',
        },
        {
          index: '02',
          name: 'CREATION — الإبداع',
          subtitle: 'التطوير المدعوم بالذكاء الاصطناعي',
          description:
            'إنتاج محتوى تعليمي متسق، وأنشطة تفاعلية، وتقييمات معيارية، وموارد معرفية منظمة.',
          linkLabel: 'استكشف الإبداع',
          route: 'content',
        },
        {
          index: '03',
          name: 'DEVELOPMENT — التطوير',
          subtitle: 'التعلّم والتحسين المستمر',
          description:
            'مراجعة الجودة التربوية، والتحقق من المواءمة، وتجويد مهارات التقديم عبر التأمل المهني والتوجيه.',
          linkLabel: 'استكشف التطوير',
          route: 'quality',
        },
      ],
    },
    presence: {
      kicker: 'ميزة متخصصة · ضمن ركيزة التطوير',
      heading: 'WISMU PRESENCE',
      subtitle: 'مدرّب العرض والتواصل والأداء.',
      description:
        'تتجلى قيمة التصميم التعليمي الجيد عند لحظة التقديم. تدعم WISMU PRESENCE المعلّمين والمدرّبين والمتحدثين في إيصال الأفكار المركّبة بوضوح وثقة واتساق.',
      imageAlt:
        'قاعة محاضرات جامعية حديثة بمقاعد خشبية منحنية وجدار حجري أزرق داكن وفواصل زجاجية بلون أزرق مخضر وإضاءة نحاسية هادئة',
      pathwayLabel: 'مساران مركّزان',
      pathways: [
        {
          title: 'التدريس والأداء التربوي',
          description:
            'تجويد إيقاع المحاضرة، والإشارات المفاهيمية، وطرح الأسئلة، وتفاعل الطلبة خلال الجلسات التعليمية.',
        },
        {
          title: 'الخطابة والتواصل الإقناعي',
          description:
            'إعداد العروض الرئيسية والمناقشات البحثية والكلمات المؤسسية ببنية سردية واضحة ومؤثرة.',
        },
      ],
      cta: 'فتح WISMU PRESENCE',
    },
    process: {
      kicker: 'كيف تعمل المنصة',
      heading: 'رحلة منظّمة لتصميم التعلّم.',
      lead: 'انتقل بخطوات مترابطة من تحليل السياق إلى التحسين المستمر، حيث تُبنى كل مرحلة على ما قبلها.',
      steps: [
        {
          index: '01',
          label: 'تحليل',
          description: 'تحديد خصائص المتعلّمين والمتطلبات السابقة والحاجة التعليمية.',
        },
        {
          index: '02',
          label: 'تصميم',
          description: 'صياغة المخرجات القابلة للقياس وهيكلة المقرر والمنهجية.',
        },
        {
          index: '03',
          label: 'إنشاء',
          description: 'تطوير المحتوى والأنشطة والتقييمات والموارد المتسقة.',
        },
        {
          index: '04',
          label: 'تحقق',
          description: 'تدقيق المواءمة والوضوح وإمكانية الوصول والعبء المعرفي.',
        },
        {
          index: '05',
          label: 'تحسين',
          description: 'تجويد المواد وأداء التقديم عبر المراجعة والتأمل المنظم.',
        },
      ],
    },
    audience: {
      kicker: 'لمن صُمّمت WISMU؟',
      heading: 'مبنية للدقة الأكاديمية والتدريب المهني.',
      lead: 'تخدم الممارسين الأفراد والفرق المؤسسية في التعليم العالي والمدارس وبرامج التدريب.',
      groups: [
        {
          title: 'أساتذة الجامعات ومعلّمو المدارس',
          description: 'هيكلة المقررات والمناهج والخطط الفصلية بوضوح تربوي.',
        },
        {
          title: 'المحاضرون والمدرّسون',
          description: 'إعداد جلسات متماسكة وشروحات وتقييمات صفية موائمة.',
        },
        {
          title: 'المدرّبون والمستشارون المؤسسيون',
          description: 'تصميم ورش عمل تطبيقية وبرامج تطوير مهني قابلة للقياس.',
        },
        {
          title: 'مصمّمو التعلّم والتعليم',
          description: 'ضمان اتساق المخرجات والمهام وسلالم التقدير والموارد.',
        },
        {
          title: 'صنّاع التعليم الإلكتروني',
          description: 'بناء وحدات رقمية منظمة بتسلسل واضح وإرشاد متكامل.',
        },
        {
          title: 'روّاد الأعمال والخبراء المتخصصون',
          description: 'تحويل الخبرة التخصصية إلى برامج تعليمية واضحة وقابلة للتدريس.',
        },
        {
          title: 'المؤسسات التعليمية والتدريبية',
          description: 'توحيد معايير الجودة والجاهزية متعددة اللغات عبر الفرق والأقسام.',
        },
      ],
    },
    benefits: {
      kicker: 'المزايا الرئيسية',
      heading: 'أدوات عملية للارتقاء بالممارسة التعليمية.',
      lead: 'تدعم كل ميزة في WISMU الوضوح والاتساق المنهجي ودور المعلّم القيادي.',
      items: [
        {
          title: 'تصميم تعليمي منظّم',
          description: 'تجاوز العشوائية بالاعتماد على أطر تربوية منضبطة قبل توليد المحتوى.',
        },
        {
          title: 'تطوير الموارد بمساعدة الذكاء الاصطناعي',
          description: 'إعداد المخططات والأنشطة وسلالم التقدير مرتبطةً مباشرة بأهدافك.',
        },
        {
          title: 'المواءمة التربوية',
          description: 'الحفاظ على الترابط المستمر بين المخرجات والمهام ومعايير التقييم.',
        },
        {
          title: 'إرشاد تكيّفي',
          description: 'مقترحات ملائمة لمستوى المتعلّمين والتخصص ونمط التقديم.',
        },
        {
          title: 'دعم متعدد اللغات',
          description: 'عمل أصيل باللغات الإنجليزية والفرنسية والعربية مع تخطيط RTL كامل.',
        },
        {
          title: 'التحسين المستمر',
          description: 'معاملة المقررات ومهارات التقديم كعمل أكاديمي يتطور بانتظام.',
        },
      ],
    },
    cta: {
      heading: 'هل أنت مستعد لتصميم مشروعك التعليمي الأول؟',
      body: 'استكشف بنية مساحة عمل WISMU، أو اطّلع على نظام التصميم، أو انتقل إلى مشاريعي التعليمية لمعاينة مسار العمل القادم.',
      primary: 'ابدأ التصميم',
      secondary: 'استكشف مساحة العمل',
      note: 'معاينة واجهة أمامية · سيتم تفعيل الحسابات والتخزين الدائم في المراحل القادمة.',
    },
    footer: {
      aboutHeading: 'عن WISMU',
      aboutText:
        'منظومة تصميم وتطوير التعلّم المدعومة بالذكاء الاصطناعي للمعلّمين والمدرّبين ومصمّمي التعلّم والمؤسسات الأكاديمية.',
      linksHeading: 'المنصة',
      legalHeading: 'معلومات',
      socialHeading: 'قنوات التواصل',
      contact: 'تواصل معنا',
      privacy: 'سياسة الخصوصية',
      terms: 'شروط الاستخدام',
      designSystem: 'نظام التصميم',
      workspace: 'نظرة عامة على مساحة العمل',
      socialPlaceholderNote: 'القنوات الرسمية قيد الإطلاق.',
      socials: ['LinkedIn (مُخطّط)', 'X / Twitter (مُخطّط)', 'YouTube (مُخطّط)'],
      copyright: '© 2026 WISMU. جميع الحقوق محفوظة.',
    },
    publicInfo: {
      backToHome: 'العودة إلى الرئيسية',
      openWorkspace: 'فتح مساحة العمل',
      draftNoticeTitle: 'معاينة صفحة عامة — المرحلة الثانية',
      draftNoticeBody:
        'لا توجد نماذج خادمية أو مصادقة أو قواعد بيانات مفعّلة بعد. توضح هذه الصفحة البنية العامة المخططة.',
      contact: {
        title: 'تواصل مع WISMU',
        subtitle: 'الاستفسارات المؤسسية والتعاون التربوي وملاحظات تطوير المنصة.',
        body: [
          'يتم تطوير WISMU بشكل مرحلي منظّم وفق خطة هندسية واضحة.',
          'عند تفعيل خدمات الخادم والتسجيل المؤسسي في مرحلة لاحقة، سيتمكن المعلّمون والمؤسسات من إرسال استفساراتهم مباشرة عبر هذه الصفحة.',
        ],
        channelsHeading: 'قنوات التواصل المخططة',
        channelNote:
          'سيتم ربط نموذج تواصل خادمي بعد اعتماد مرحلة الخادم. لا يتم إرسال أو تخزين أي رسائل في المرحلة الثانية.',
        returnAction: 'العودة إلى الصفحة الرئيسية',
      },
      privacy: {
        title: 'سياسة الخصوصية',
        subtitle: 'إطار مبدئي يوضح التزامات WISMU بالخصوصية وعزل البيانات.',
        sections: [
          {
            heading: 'ملكية البيانات وعزلها',
            body: 'ستُحفظ جميع المشاريع التعليمية الدائمة في PostgreSQL مع عزل صارم حسب هوية المستخدم الموثّق.',
          },
          {
            heading: 'المصادقة والأمان',
            body: 'سيعتمد الوصول إلى الحسابات على مصادقة موثّقة على الخادم دون كشف أي مفاتيح أو بيانات اعتماد في المتصفح.',
          },
          {
            heading: 'التفضيلات المحلية الحالية',
            body: 'في معاينة المرحلة الثانية، تُحفظ تفضيلات الواجهة غير الحساسة فقط (اللغة والمظهر وحالة الشريط الجانبي) محلياً في المتصفح.',
          },
        ],
      },
      terms: {
        title: 'شروط الاستخدام',
        subtitle: 'نظرة مبدئية قبل الإطلاق المؤسسي العام.',
        sections: [
          {
            heading: 'حالة المعاينة الحالية',
            body: 'تخضع منصة WISMU حالياً للتطوير المرحلي. وستتم مراجعة الشروط النهائية واعتمادها قبل أي تسجيل عام أو نشر مؤسسي.',
          },
          {
            heading: 'الاستخدام المسؤول للذكاء الاصطناعي',
            body: 'صُمّمت المنصة لدعم القرار التربوي للمعلّم، الذي يبقى مسؤولاً عن مراجعة المواد التعليمية واعتمادها قبل الاستخدام.',
          },
          {
            heading: 'الملكية الفكرية',
            body: 'يحتفظ المعلّمون والمؤسسات بالملكية الفكرية الكاملة للمحتوى التعليمي الذي يقومون بإنتاجه.',
          },
        ],
      },
    },
  },
};
