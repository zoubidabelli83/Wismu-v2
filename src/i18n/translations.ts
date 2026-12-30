import type { Language } from '../types/navigation.ts';

export interface Translations {
  brand: {
    name: string;
    product: string;
    tagline: string;
    description: string;
  };
  common: {
    phase1Label: string;
    developmentState: string;
    implemented: string;
    planned: string;
    openModule: string;
    backToOverview: string;
    openSettings: string;
    openDesignSystem: string;
    close: string;
    cancel: string;
    save: string;
    reset: string;
    dismiss: string;
    copy: string;
    copied: string;
    searchPlaceholder: string;
    noResults: string;
    loading: string;
    skipToContent: string;
  };
  language: {
    label: string;
    en: string;
    fr: string;
    ar: string;
    directionLabel: string;
    ltr: string;
    rtl: string;
  };
  theme: {
    label: string;
    light: string;
    dark: string;
    system: string;
  };
  sidebar: {
    collapse: string;
    expand: string;
    openMenu: string;
    closeMenu: string;
    groups: {
      workspace: string;
      structure: string;
      creation: string;
      development: string;
      system: string;
    };
  };
  topbar: {
    notifications: string;
    markAllRead: string;
    clearAll: string;
    noNotifications: string;
    unreadCount: string;
    profile: string;
    profileTitle: string;
    profileSubtitle: string;
    profileMenuNote: string;
    designSystem: string;
    workspaceSettings: string;
  };
  notifications: {
    phase1ReadyTitle: string;
    phase1ReadyBody: string;
    backendPendingTitle: string;
    backendPendingBody: string;
    multilingualTitle: string;
    multilingualBody: string;
  };
  nav: {
    overview: string;
    projects: string;
    concept: string;
    'needs-analysis': string;
    objectives: string;
    architect: string;
    methodology: string;
    content: string;
    activity: string;
    assessment: string;
    resources: string;
    quality: string;
    feedback: string;
    improvement: string;
    presence: string;
    library: string;
    settings: string;
    designSystem: string;
  };
  overview: {
    kicker: string;
    heroTitle: string;
    heroSubtitle: string;
    primaryAction: string;
    secondaryAction: string;
    pillarsHeading: string;
    pillarsLead: string;
    pillar1Label: string;
    pillar1Title: string;
    pillar1Summary: string;
    pillar2Label: string;
    pillar2Title: string;
    pillar2Summary: string;
    pillar3Label: string;
    pillar3Title: string;
    pillar3Summary: string;
    readinessHeading: string;
    readinessLead: string;
    colLayer: string;
    colScope: string;
    colStatus: string;
    layerUi: string;
    scopeUi: string;
    layerRouting: string;
    scopeRouting: string;
    layerI18n: string;
    scopeI18n: string;
    layerAuth: string;
    scopeAuth: string;
    layerDb: string;
    scopeDb: string;
    layerAi: string;
    scopeAi: string;
    layerStorage: string;
    scopeStorage: string;
    heroImageAlt: string;
    quickJumpLabel: string;
  };
  studioView: {
    statusBannerTitle: string;
    statusBannerBody: string;
    tabOverview: string;
    tabPrerequisites: string;
    purposeHeading: string;
    capabilitiesHeading: string;
    prerequisitesHeading: string;
    emptyStateTitle: string;
    emptyStateBody: string;
    emptyStateAction: string;
    pillarContextLabel: string;
    routeLabel: string;
    plannedPhaseLabel: string;
    relatedModulesHeading: string;
    noBackendNotice: string;
  };
  settings: {
    title: string;
    subtitle: string;
    tabPreferences: string;
    tabArchitecture: string;
    tabDesignSystem: string;
    appearanceTitle: string;
    appearanceDescription: string;
    languageTitle: string;
    languageDescription: string;
    navigationTitle: string;
    navigationDescription: string;
    sidebarDefaultLabel: string;
    sidebarExpanded: string;
    sidebarCollapsed: string;
    savedNotice: string;
    resetPreferences: string;
    resetModalTitle: string;
    resetModalBody: string;
    accountCardTitle: string;
    accountCardBody: string;
    dataCardTitle: string;
    dataCardBody: string;
    aiCardTitle: string;
    aiCardBody: string;
    viewTokensAction: string;
    appliedLocallyPrefix: string;
    syncPreferenceFallbackError: string;
    statusUnavailable: string;
    statusActive: string;
    statusPending: string;
    statusChecking: string;
    statusConfigured: string;
    statusNotConfigured: string;
    aiNotConfiguredHint: string;
    aiStatusUnavailableHint: string;
    genericErrorTitle: string;
  };
  designSystem: {
    title: string;
    subtitle: string;
    tabTokens: string;
    tabControls: string;
    tabFeedback: string;
    colorsTitle: string;
    colorsDescription: string;
    typographyTitle: string;
    typographyDescription: string;
    spacingTitle: string;
    radiiTitle: string;
    shadowsTitle: string;
    buttonsTitle: string;
    inputsTitle: string;
    overlaysTitle: string;
    alertsTitle: string;
    progressTitle: string;
    skeletonTitle: string;
    emptyTitle: string;
    openModalBtn: string;
    modalDemoTitle: string;
    modalDemoBody: string;
    dropdownDemoBtn: string;
    dropdownOption1: string;
    dropdownOption2: string;
    dropdownOption3: string;
    tooltipDemoLabel: string;
    tooltipDemoContent: string;
    toggleSkeleton: string;
    showSkeleton: string;
    hideSkeleton: string;
    sampleInputLabel: string;
    sampleInputPlaceholder: string;
    sampleInputHelper: string;
    sampleErrorLabel: string;
    sampleErrorText: string;
    sampleSelectLabel: string;
    sampleSelectPlaceholder: string;
    sampleTextareaLabel: string;
    sampleTextareaPlaceholder: string;
    alertInfoTitle: string;
    alertInfoBody: string;
    alertSuccessTitle: string;
    alertSuccessBody: string;
    alertWarningTitle: string;
    alertWarningBody: string;
    alertErrorTitle: string;
    alertErrorBody: string;
    progressLabel: string;
    emptyDemoTitle: string;
    emptyDemoBody: string;
    emptyDemoAction: string;
    lastActionPrefix: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brand: {
      name: 'WISMU',
      product: 'AI-Powered Learning Design & Development Ecosystem',
      tagline: 'DESIGN FIRST. GENERATE SMARTER. TEACH BETTER.',
      description:
        'An institutional ecosystem uniting instructional design, structured development, and continuous educator growth.',
    },
    common: {
      phase1Label: 'Phase 1 · Frontend Foundation',
      developmentState: 'In Development',
      implemented: 'Implemented',
      planned: 'Planned',
      openModule: 'Open module',
      backToOverview: 'Return to Overview',
      openSettings: 'Open Settings',
      openDesignSystem: 'Explore Design System',
      close: 'Close',
      cancel: 'Cancel',
      save: 'Save changes',
      reset: 'Reset',
      dismiss: 'Dismiss',
      copy: 'Copy',
      copied: 'Copied',
      searchPlaceholder: 'Filter modules…',
      noResults: 'No matching entries found.',
      loading: 'Loading…',
      skipToContent: 'Skip to main content',
    },
    language: {
      label: 'Language',
      en: 'English',
      fr: 'Français',
      ar: 'العربية',
      directionLabel: 'Reading direction',
      ltr: 'Left to right (LTR)',
      rtl: 'Right to left (RTL)',
    },
    theme: {
      label: 'Appearance',
      light: 'Light',
      dark: 'Dark',
      system: 'System',
    },
    sidebar: {
      collapse: 'Collapse sidebar',
      expand: 'Expand sidebar',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      groups: {
        workspace: 'Workspace',
        structure: '1. Structure',
        creation: '2. Creation',
        development: '3. Development',
        system: 'Reference & System',
      },
    },
    topbar: {
      notifications: 'Notifications',
      markAllRead: 'Mark all read',
      clearAll: 'Clear all',
      noNotifications: 'No active notices.',
      unreadCount: 'unread',
      profile: 'Profile',
      profileTitle: 'Local Preview Session',
      profileSubtitle: 'Authentication not yet connected',
      profileMenuNote:
        'User accounts and Firebase Authentication will be configured in a subsequent phase.',
      designSystem: 'Design System',
      workspaceSettings: 'Settings',
    },
    notifications: {
      phase1ReadyTitle: 'Frontend foundation ready',
      phase1ReadyBody:
        'Design tokens, reusable UI components, responsive shell, and EN/FR/AR RTL support are active.',
      backendPendingTitle: 'Backend & database pending',
      backendPendingBody:
        'PostgreSQL persistence, Firebase Authentication, and server-side Gemini endpoints are deferred to later phases.',
      multilingualTitle: 'Right-to-left layout verified',
      multilingualBody:
        'Switch to Arabic from the language selector to preview full mirrored navigation and typography.',
    },
    nav: {
      overview: 'Overview',
      projects: 'My Learning Projects',
      concept: 'Concept Studio',
      'needs-analysis': 'Needs Analysis',
      objectives: 'Learning Objectives',
      architect: 'Learning Architect',
      methodology: 'Methodology Studio',
      content: 'Content Studio',
      activity: 'Activity Studio',
      assessment: 'Assessment Studio',
      resources: 'Resource Studio',
      quality: 'Quality Studio',
      feedback: 'Feedback & Reflection',
      improvement: 'Learning Improvement',
      presence: 'WISMU PRESENCE',
      library: 'Knowledge Library',
      settings: 'Settings',
      designSystem: 'Design System',
    },
    overview: {
      kicker: 'Institutional Workspace · Phase 1 Foundation',
      heroTitle: 'Structured rigor for modern learning design.',
      heroSubtitle:
        'WISMU connects instructional architecture, responsible AI-assisted creation, and continuous teaching improvement in a single multilingual environment.',
      primaryAction: 'Explore Design System',
      secondaryAction: 'Configure Preferences',
      pillarsHeading: 'Three Connected Pillars',
      pillarsLead:
        'Every studio module belongs to one coherent academic workflow — from conceptual grounding to classroom delivery.',
      pillar1Label: 'Pillar 01',
      pillar1Title: 'STRUCTURE — Instructional Design',
      pillar1Summary:
        'Establish pedagogical intent, constructive alignment, curriculum architecture, and evidence-informed methodology before authoring begins.',
      pillar2Label: 'Pillar 02',
      pillar2Title: 'CREATION — AI-Powered Development',
      pillar2Summary:
        'Produce coherent learning content, interactive activities, criterion-referenced assessments, and curated educational resources.',
      pillar3Label: 'Pillar 03',
      pillar3Title: 'DEVELOPMENT — Continuous Improvement',
      pillar3Summary:
        'Evaluate pedagogical quality and strengthen educator communication through WISMU PRESENCE coaching.',
      readinessHeading: 'Platform Architecture Status',
      readinessLead:
        'Transparent scope for Phase 1. Backend services, database storage, and authentication are intentionally deferred.',
      colLayer: 'Layer',
      colScope: 'Scope',
      colStatus: 'Phase 1 Status',
      layerUi: 'Design System & Shell',
      scopeUi: 'Semantic tokens, reusable primitives, collapsible sidebar, mobile drawer, light/dark themes',
      layerRouting: 'Navigation & Routing',
      scopeRouting: 'All 13 sidebar modules and the Design System documentation route',
      layerI18n: 'Multilingual & RTL',
      scopeI18n: 'English, French, and Arabic with native document direction switching',
      layerAuth: 'Authentication',
      scopeAuth: 'Firebase Authentication with verified server-side session checks',
      layerDb: 'PostgreSQL Persistence',
      scopeDb: 'Relational schema, migrations, and isolated per-user records via ORM',
      layerAi: 'Gemini Server Integration',
      scopeAi: 'Server-side AI endpoints without exposing keys or credentials to the client',
      layerStorage: 'Cloud File Storage',
      scopeStorage: 'Server-side abstraction for documents, media, and exported learning assets',
      heroImageAlt:
        'Contemporary architectural university research library with deep navy stone columns, frosted teal glass partitions, and a warm brass light fixture above a travertine desk',
      quickJumpLabel: 'Included Studios',
    },
    studioView: {
      statusBannerTitle: 'Module scheduled for a subsequent phase',
      statusBannerBody:
        'This view establishes the verified route, layout container, and institutional scope. No mock records, fabricated metrics, or simulated backend actions are displayed.',
      tabOverview: 'Module Scope',
      tabPrerequisites: 'Technical Prerequisites',
      purposeHeading: 'Academic Purpose',
      capabilitiesHeading: 'Planned Capabilities',
      prerequisitesHeading: 'Required Platform Foundations',
      emptyStateTitle: 'No live workspace records yet',
      emptyStateBody:
        'Once authentication and PostgreSQL persistence are enabled, authenticated user records for this studio will appear here.',
      emptyStateAction: 'Return to Overview',
      pillarContextLabel: 'Pillar',
      routeLabel: 'Route',
      plannedPhaseLabel: 'Delivery status',
      relatedModulesHeading: 'Related Modules in This Pillar',
      noBackendNotice: 'Frontend shell only · Backend and database not connected in Phase 1.',
    },
    settings: {
      title: 'Settings',
      subtitle:
        'Manage local interface preferences for Phase 1. Account, institution, and data governance controls will activate once authentication and PostgreSQL are configured.',
      tabPreferences: 'Interface Preferences',
      tabArchitecture: 'Planned Governance',
      tabDesignSystem: 'Design System Preview',
      appearanceTitle: 'Theme Preference',
      appearanceDescription:
        'Select a light, dark, or system-synchronized appearance. Stored locally in this browser.',
      languageTitle: 'Language & Reading Direction',
      languageDescription:
        'Choose your working interface language. Arabic switches the layout to native right-to-left (RTL).',
      navigationTitle: 'Sidebar Behaviour',
      navigationDescription:
        'Choose whether the desktop navigation sidebar opens expanded or collapsed by default.',
      sidebarDefaultLabel: 'Default desktop sidebar state',
      sidebarExpanded: 'Expanded',
      sidebarCollapsed: 'Collapsed',
      savedNotice: 'Preference updated and saved locally.',
      resetPreferences: 'Reset preferences',
      resetModalTitle: 'Reset local preferences?',
      resetModalBody:
        'This restores language to English, theme to System, and sidebar behaviour to Expanded.',
      accountCardTitle: 'Account & Authentication',
      accountCardBody:
        'Firebase Authentication integration, institutional role profiles, and verified session management are planned for the authentication phase.',
      dataCardTitle: 'PostgreSQL Data & Migrations',
      dataCardBody:
        'All persistent learning projects, studio drafts, and user-isolated records will be stored in PostgreSQL with formal schema migrations.',
      aiCardTitle: 'Server-Side AI Controls',
      aiCardBody:
        'All Gemini API requests will be executed strictly on the server with input validation and no client-exposed credentials.',
      viewTokensAction: 'Open full Design System',
      appliedLocallyPrefix: 'Applied locally only —',
      syncPreferenceFallbackError: 'Applied locally only — unable to sync preference to the server.',
      statusUnavailable: 'Unavailable',
      statusActive: 'Active',
      statusPending: 'Pending',
      statusChecking: 'Checking',
      statusConfigured: 'Configured',
      statusNotConfigured: 'Not configured',
      aiNotConfiguredHint:
        'Add GEMINI_API_KEY in Settings → Secrets to enable server-side AI proposals.',
      aiStatusUnavailableHint:
        'Unable to verify AI status while the backend database is unavailable.',
      genericErrorTitle: 'Error',
    },
    designSystem: {
      title: 'Design System',
      subtitle:
        'Living reference for WISMU colour tokens, typography, spacing, border radii, shadows, and accessible UI primitives.',
      tabTokens: 'Tokens & Foundations',
      tabControls: 'Inputs & Controls',
      tabFeedback: 'Feedback & States',
      colorsTitle: 'Colour Palette',
      colorsDescription:
        'Deep navy anchors authority, teal supports focused action, and restrained gold highlights scholarly distinction.',
      typographyTitle: 'Typography Scale',
      typographyDescription:
        'Plus Jakarta Sans provides crisp interface hierarchy, Source Serif 4 lends editorial poise, IBM Plex Sans Arabic supports RTL readability, and IBM Plex Mono displays technical tokens.',
      spacingTitle: 'Spacing Scale',
      radiiTitle: 'Border Radius Tokens',
      shadowsTitle: 'Elevation & Shadows',
      buttonsTitle: 'Buttons',
      inputsTitle: 'Inputs, Textarea & Select',
      overlaysTitle: 'Modal, Dropdown & Tooltip',
      alertsTitle: 'Semantic Alerts',
      progressTitle: 'Progress Indicators',
      skeletonTitle: 'Loading Skeletons',
      emptyTitle: 'Empty State',
      openModalBtn: 'Open Sample Modal',
      modalDemoTitle: 'Accessible Dialog Modal',
      modalDemoBody:
        'Supports Escape key dismissal, backdrop close, keyboard focus containment, and mirrored RTL alignment.',
      dropdownDemoBtn: 'Open Action Menu',
      dropdownOption1: 'Inspect overview',
      dropdownOption2: 'Open settings',
      dropdownOption3: 'Switch to Arabic (RTL)',
      tooltipDemoLabel: 'Hover or focus for tooltip',
      tooltipDemoContent: 'Tooltips adapt cleanly to light/dark themes and RTL placement.',
      toggleSkeleton: 'Toggle preview',
      showSkeleton: 'Show skeleton state',
      hideSkeleton: 'Show loaded state',
      sampleInputLabel: 'Course or module title',
      sampleInputPlaceholder: 'e.g., Research Methodology Seminar',
      sampleInputHelper: 'Used for demonstration only. Nothing is transmitted or saved.',
      sampleErrorLabel: 'Validated field example',
      sampleErrorText: 'Please provide a concise learning objective before continuing.',
      sampleSelectLabel: 'Educational context',
      sampleSelectPlaceholder: 'Select an academic context',
      sampleTextareaLabel: 'Pedagogical note',
      sampleTextareaPlaceholder: 'Enter notes on intended learning outcomes…',
      alertInfoTitle: 'Informational notice',
      alertInfoBody: 'Design tokens update dynamically when switching between light and dark themes.',
      alertSuccessTitle: 'Verification complete',
      alertSuccessBody: 'Action feedback always combines colour with an icon and clear text.',
      alertWarningTitle: 'Architectural boundary',
      alertWarningBody: 'Backend endpoints and database storage are deferred beyond Phase 1.',
      alertErrorTitle: 'Validation required',
      alertErrorBody: 'Review highlighted fields before submitting server-validated forms.',
      progressLabel: 'Linear phase readiness indicator (illustrative control demo)',
      emptyDemoTitle: 'No items available yet',
      emptyDemoBody: 'Empty states clarify why content is absent and present a single constructive next step.',
      emptyDemoAction: 'Return to Overview',
      lastActionPrefix: 'Last interaction:',
    },
  },
  fr: {
    brand: {
      name: 'WISMU',
      product: 'Écosystème de conception et de développement pédagogique assisté par IA',
      tagline: 'CONCEVOIR D’ABORD. GÉNÉRER MIEUX. ENSEIGNER MIEUX.',
      description:
        'Un écosystème institutionnel reliant ingénierie pédagogique, création structurée et développement continu des enseignants.',
    },
    common: {
      phase1Label: 'Phase 1 · Fondation Frontend',
      developmentState: 'En développement',
      implemented: 'Implémenté',
      planned: 'Planifié',
      openModule: 'Ouvrir le module',
      backToOverview: 'Retour à l’aperçu',
      openSettings: 'Ouvrir les paramètres',
      openDesignSystem: 'Explorer le Design System',
      close: 'Fermer',
      cancel: 'Annuler',
      save: 'Enregistrer',
      reset: 'Réinitialiser',
      dismiss: 'Fermer l’alerte',
      copy: 'Copier',
      copied: 'Copié',
      searchPlaceholder: 'Filtrer les modules…',
      noResults: 'Aucun résultat correspondant.',
      loading: 'Chargement…',
      skipToContent: 'Aller au contenu principal',
    },
    language: {
      label: 'Langue',
      en: 'English',
      fr: 'Français',
      ar: 'العربية',
      directionLabel: 'Sens de lecture',
      ltr: 'De gauche à droite (LTR)',
      rtl: 'De droite à gauche (RTL)',
    },
    theme: {
      label: 'Apparence',
      light: 'Clair',
      dark: 'Sombre',
      system: 'Système',
    },
    sidebar: {
      collapse: 'Réduire la barre latérale',
      expand: 'Déployer la barre latérale',
      openMenu: 'Ouvrir le menu de navigation',
      closeMenu: 'Fermer le menu de navigation',
      groups: {
        workspace: 'Espace de travail',
        structure: '1. Structure',
        creation: '2. Création',
        development: '3. Développement',
        system: 'Référence et système',
      },
    },
    topbar: {
      notifications: 'Notifications',
      markAllRead: 'Tout marquer lu',
      clearAll: 'Tout effacer',
      noNotifications: 'Aucun avis actif.',
      unreadCount: 'non lus',
      profile: 'Profil',
      profileTitle: 'Session d’aperçu local',
      profileSubtitle: 'Authentification non encore connectée',
      profileMenuNote:
        'Les comptes utilisateurs et Firebase Authentication seront configurés dans une phase ultérieure.',
      designSystem: 'Design System',
      workspaceSettings: 'Paramètres',
    },
    notifications: {
      phase1ReadyTitle: 'Fondation frontend opérationnelle',
      phase1ReadyBody:
        'Jetons de design, composants réutilisables, interface responsive et support EN/FR/AR RTL actifs.',
      backendPendingTitle: 'Backend et base de données en attente',
      backendPendingBody:
        'PostgreSQL, Firebase Authentication et les appels serveur Gemini sont prévus pour les phases suivantes.',
      multilingualTitle: 'Mise en page RTL vérifiée',
      multilingualBody:
        'Sélectionnez l’arabe dans le menu de langue pour prévisualiser la navigation inversée et la typographie.',
    },
    nav: {
      overview: 'Vue d’ensemble',
      projects: 'Mes projets d’apprentissage',
      concept: 'Studio Concept',
      'needs-analysis': 'Analyse des besoins',
      objectives: 'Objectifs pédagogiques',
      architect: 'Architecte pédagogique',
      methodology: 'Studio Méthodologie',
      content: 'Studio Contenu',
      activity: 'Studio Activités',
      assessment: 'Studio Évaluation',
      resources: 'Studio Ressources',
      quality: 'Studio Qualité',
      feedback: 'Rétroaction et réflexion',
      improvement: 'Amélioration continue',
      presence: 'WISMU PRESENCE',
      library: 'Bibliothèque de connaissances',
      settings: 'Paramètres',
      designSystem: 'Design System',
    },
    overview: {
      kicker: 'Espace institutionnel · Fondation Phase 1',
      heroTitle: 'La rigueur structurée au service de l’ingénierie pédagogique.',
      heroSubtitle:
        'WISMU réunit architecture pédagogique, création assistée par IA responsable et amélioration continue de l’enseignement dans un environnement multilingue.',
      primaryAction: 'Explorer le Design System',
      secondaryAction: 'Configurer les préférences',
      pillarsHeading: 'Trois piliers interconnectés',
      pillarsLead:
        'Chaque studio s’intègre dans un parcours académique cohérent, de l’intention conceptuelle à la transmission en séance.',
      pillar1Label: 'Pilier 01',
      pillar1Title: 'STRUCTURE — Ingénierie pédagogique',
      pillar1Summary:
        'Définir l’intention pédagogique, l’alignement constructif, l’architecture du programme et la méthodologie avant la rédaction.',
      pillar2Label: 'Pilier 02',
      pillar2Title: 'CRÉATION — Développement assisté par IA',
      pillar2Summary:
        'Produire des contenus cohérents, des activités interactives, des évaluations critériées et des ressources sélectionnées.',
      pillar3Label: 'Pilier 03',
      pillar3Title: 'DÉVELOPPEMENT — Amélioration continue',
      pillar3Summary:
        'Évaluer la qualité pédagogique et renforcer la présence et la communication grâce à WISMU PRESENCE.',
      readinessHeading: 'État de l’architecture',
      readinessLead:
        'Périmètre transparent pour la Phase 1. Le backend, la base de données et l’authentification sont volontairement différés.',
      colLayer: 'Couche',
      colScope: 'Périmètre',
      colStatus: 'État Phase 1',
      layerUi: 'Design System et coquille',
      scopeUi: 'Jetons sémantiques, composants réutilisables, barre latérale rétractable, thèmes clair/sombre',
      layerRouting: 'Navigation et routage',
      scopeRouting: 'Les 13 modules de la barre latérale et la page de documentation du Design System',
      layerI18n: 'Multilingue et RTL',
      scopeI18n: 'Anglais, français et arabe avec bascule native de direction du document',
      layerAuth: 'Authentification',
      scopeAuth: 'Firebase Authentication avec vérification serveur des sessions',
      layerDb: 'Persistance PostgreSQL',
      scopeDb: 'Schéma relationnel, migrations et isolation stricte des données par utilisateur',
      layerAi: 'Intégration serveur Gemini',
      scopeAi: 'Points d’accès IA exclusivement côté serveur sans exposition de clés au client',
      layerStorage: 'Stockage cloud des fichiers',
      scopeStorage: 'Abstraction serveur pour documents, médias et ressources exportées',
      heroImageAlt:
        'Bibliothèque universitaire contemporaine à l’architecture épurée avec colonnes en pierre bleu nuit, cloisons en verre dépoli sarcelle et suspension en laiton',
      quickJumpLabel: 'Studios inclus',
    },
    studioView: {
      statusBannerTitle: 'Module planifié pour une phase ultérieure',
      statusBannerBody:
        'Cette vue établit la route, le cadre visuel et le périmètre institutionnel. Aucune donnée fictive ni métrique simulée n’est affichée.',
      tabOverview: 'Périmètre du module',
      tabPrerequisites: 'Prérequis techniques',
      purposeHeading: 'Finalité académique',
      capabilitiesHeading: 'Capacités prévues',
      prerequisitesHeading: 'Fondations techniques requises',
      emptyStateTitle: 'Aucun enregistrement actif pour le moment',
      emptyStateBody:
        'Lorsque l’authentification et PostgreSQL seront activés, les données isolées de l’utilisateur pour ce studio apparaîtront ici.',
      emptyStateAction: 'Retour à l’aperçu',
      pillarContextLabel: 'Pilier',
      routeLabel: 'Route',
      plannedPhaseLabel: 'Statut',
      relatedModulesHeading: 'Modules associés dans ce pilier',
      noBackendNotice: 'Interface frontend uniquement · Backend et base de données non connectés en Phase 1.',
    },
    settings: {
      title: 'Paramètres',
      subtitle:
        'Gérez les préférences locales de l’interface pour la Phase 1. Les contrôles de compte, d’institution et de gouvernance seront activés avec l’authentification et PostgreSQL.',
      tabPreferences: 'Préférences d’interface',
      tabArchitecture: 'Gouvernance planifiée',
      tabDesignSystem: 'Aperçu du Design System',
      appearanceTitle: 'Préférence de thème',
      appearanceDescription:
        'Choisissez un thème clair, sombre ou synchronisé avec le système. Enregistré localement dans ce navigateur.',
      languageTitle: 'Langue et sens de lecture',
      languageDescription:
        'Sélectionnez la langue de l’interface. L’arabe bascule automatiquement la mise en page de droite à gauche (RTL).',
      navigationTitle: 'Comportement du menu latéral',
      navigationDescription:
        'Définissez si la barre latérale bureau s’ouvre déployée ou réduite par défaut.',
      sidebarDefaultLabel: 'État par défaut de la barre latérale',
      sidebarExpanded: 'Déployée',
      sidebarCollapsed: 'Réduite',
      savedNotice: 'Préférence mise à jour et enregistrée localement.',
      resetPreferences: 'Réinitialiser les préférences',
      resetModalTitle: 'Réinitialiser les préférences locales ?',
      resetModalBody:
        'La langue reviendra à l’anglais, le thème sur Système et la barre latérale sur Déployée.',
      accountCardTitle: 'Compte et authentification',
      accountCardBody:
        'Firebase Authentication, les profils institutionnels et la vérification des sessions sont prévus pour la phase d’authentification.',
      dataCardTitle: 'Données PostgreSQL et migrations',
      dataCardBody:
        'Tous les projets persistants et enregistrements isolés par utilisateur seront stockés dans PostgreSQL avec migrations formelles.',
      aiCardTitle: 'Contrôles IA côté serveur',
      aiCardBody:
        'Toutes les requêtes vers l’API Gemini seront exécutées strictement côté serveur avec validation des entrées.',
      viewTokensAction: 'Ouvrir le Design System complet',
      appliedLocallyPrefix: 'Appliqué localement uniquement —',
      syncPreferenceFallbackError:
        'Appliqué localement uniquement — impossible de synchroniser la préférence avec le serveur.',
      statusUnavailable: 'Indisponible',
      statusActive: 'Actif',
      statusPending: 'En attente',
      statusChecking: 'Vérification',
      statusConfigured: 'Configuré',
      statusNotConfigured: 'Non configuré',
      aiNotConfiguredHint:
        'Ajoutez GEMINI_API_KEY dans Paramètres → Secrets pour activer les propositions IA côté serveur.',
      aiStatusUnavailableHint:
        'Impossible de vérifier le statut de l’IA tant que la base de données est indisponible.',
      genericErrorTitle: 'Erreur',
    },
    designSystem: {
      title: 'Design System',
      subtitle:
        'Référence vivante des jetons couleur, typographie, espacement, rayons, ombres et composants accessibles de WISMU.',
      tabTokens: 'Jetons et fondations',
      tabControls: 'Champs et contrôles',
      tabFeedback: 'Retours et états',
      colorsTitle: 'Palette de couleurs',
      colorsDescription:
        'Le bleu nuit ancre la crédibilité, le sarcelle guide l’action et l’or discret souligne l’exigence académique.',
      typographyTitle: 'Échelle typographique',
      typographyDescription:
        'Plus Jakarta Sans structure l’interface, Source Serif 4 apporte une tonalité éditoriale, IBM Plex Sans Arabic assure la lisibilité RTL et IBM Plex Mono présente les jetons techniques.',
      spacingTitle: 'Échelle d’espacement',
      radiiTitle: 'Rayons de bordure',
      shadowsTitle: 'Élévation et ombres',
      buttonsTitle: 'Boutons',
      inputsTitle: 'Champs, zones de texte et menus',
      overlaysTitle: 'Modale, menu déroulant et infobulle',
      alertsTitle: 'Alertes sémantiques',
      progressTitle: 'Indicateurs de progression',
      skeletonTitle: 'Squelettes de chargement',
      emptyTitle: 'État vide',
      openModalBtn: 'Ouvrir une modale d’exemple',
      modalDemoTitle: 'Fenêtre modale accessible',
      modalDemoBody:
        'Fermeture par touche Échap ou clic extérieur, gestion du focus clavier et alignement RTL miroir.',
      dropdownDemoBtn: 'Ouvrir le menu d’actions',
      dropdownOption1: 'Consulter la vue d’ensemble',
      dropdownOption2: 'Ouvrir les paramètres',
      dropdownOption3: 'Passer en arabe (RTL)',
      tooltipDemoLabel: 'Survolez ou ciblez pour l’infobulle',
      tooltipDemoContent: 'Les infobulles s’adaptent aux thèmes clair/sombre et au sens RTL.',
      toggleSkeleton: 'Basculer l’aperçu',
      showSkeleton: 'Afficher le squelette',
      hideSkeleton: 'Afficher l’état chargé',
      sampleInputLabel: 'Titre du cours ou module',
      sampleInputPlaceholder: 'ex. Séminaire de méthodologie de la recherche',
      sampleInputHelper: 'Exemple visuel uniquement. Aucune donnée n’est transmise.',
      sampleErrorLabel: 'Exemple de champ validé',
      sampleErrorText: 'Veuillez renseigner un objectif pédagogique concis avant de poursuivre.',
      sampleSelectLabel: 'Contexte éducatif',
      sampleSelectPlaceholder: 'Sélectionnez un contexte académique',
      sampleTextareaLabel: 'Note pédagogique',
      sampleTextareaPlaceholder: 'Saisissez vos notes sur les acquis d’apprentissage visés…',
      alertInfoTitle: 'Avis d’information',
      alertInfoBody: 'Les jetons visuels s’adaptent dynamiquement entre les thèmes clair et sombre.',
      alertSuccessTitle: 'Vérification réussie',
      alertSuccessBody: 'Chaque état associe systématiquement couleur, icône et libellé clair.',
      alertWarningTitle: 'Limite architecturale',
      alertWarningBody: 'Les endpoints serveur et la base de données seront intégrés après la Phase 1.',
      alertErrorTitle: 'Validation requise',
      alertErrorBody: 'Vérifiez les champs signalés avant de soumettre un formulaire.',
      progressLabel: 'Indicateur de progression linéaire (démonstration visuelle)',
      emptyDemoTitle: 'Aucun élément disponible',
      emptyDemoBody: 'Les états vides expliquent clairement l’absence de contenu et proposent une action concrète.',
      emptyDemoAction: 'Retour à l’aperçu',
      lastActionPrefix: 'Dernière action :',
    },
  },
  ar: {
    brand: {
      name: 'WISMU',
      product: 'منظومة تصميم وتطوير التعلّم المدعومة بالذكاء الاصطناعي',
      tagline: 'صمّم أولاً. ولّد بذكاء. علّم أفضل.',
      description:
        'منظومة مؤسسية متكاملة تجمع بين التصميم التعليمي المنهجي، والتطوير المدعوم بالذكاء الاصطناعي المسؤول، والتحسين المستمر لممارسات التدريس.',
    },
    common: {
      phase1Label: 'المرحلة 1 · الأساس المرئي للواجهة',
      developmentState: 'قيد التطوير',
      implemented: 'مُنفّذ',
      planned: 'مُخطّط',
      openModule: 'فتح الوحدة',
      backToOverview: 'العودة إلى النظرة العامة',
      openSettings: 'فتح الإعدادات',
      openDesignSystem: 'استكشاف نظام التصميم',
      close: 'إغلاق',
      cancel: 'إلغاء',
      save: 'حفظ التغييرات',
      reset: 'إعادة تعيين',
      dismiss: 'إخفاء التنبيه',
      copy: 'نسخ',
      copied: 'تم النسخ',
      searchPlaceholder: 'تصفية الوحدات…',
      noResults: 'لا توجد نتائج مطابقة.',
      loading: 'جارٍ التحميل…',
      skipToContent: 'الانتقال إلى المحتوى الرئيسي',
    },
    language: {
      label: 'اللغة',
      en: 'English',
      fr: 'Français',
      ar: 'العربية',
      directionLabel: 'اتجاه القراءة',
      ltr: 'من اليسار إلى اليمين (LTR)',
      rtl: 'من اليمين إلى اليسار (RTL)',
    },
    theme: {
      label: 'المظهر',
      light: 'فاتح',
      dark: 'داكن',
      system: 'النظام',
    },
    sidebar: {
      collapse: 'طيّ الشريط الجانبي',
      expand: 'توسيع الشريط الجانبي',
      openMenu: 'فتح قائمة التنقل',
      closeMenu: 'إغلاق قائمة التنقل',
      groups: {
        workspace: 'مساحة العمل',
        structure: '1. البناء',
        creation: '2. الإبداع والتطوير',
        development: '3. التطوير والتحسين',
        system: 'المرجع والنظام',
      },
    },
    topbar: {
      notifications: 'الإشعارات',
      markAllRead: 'تعيين الكل كمقروء',
      clearAll: 'مسح الكل',
      noNotifications: 'لا توجد إشعارات نشطة.',
      unreadCount: 'غير مقروء',
      profile: 'الملف الشخصي',
      profileTitle: 'جلسة معاينة محلية',
      profileSubtitle: 'المصادقة غير مرتبطة بعد',
      profileMenuNote:
        'سيتم إعداد حسابات المستخدمين والمصادقة عبر Firebase في مرحلة لاحقة.',
      designSystem: 'نظام التصميم',
      workspaceSettings: 'الإعدادات',
    },
    notifications: {
      phase1ReadyTitle: 'الأساس المرئي للواجهة جاهز',
      phase1ReadyBody:
        'متغيرات التصميم، والمكوّنات القابلة لإعادة الاستخدام، والواجهة المتجاوبة، ودعم اللغات واتجاه RTL نشطة.',
      backendPendingTitle: 'الخادم وقاعدة البيانات في مرحلة لاحقة',
      backendPendingBody:
        'سيتم تفعيل PostgreSQL وFirebase Authentication ونقاط تكامل Gemini على الخادم في المراحل القادمة.',
      multilingualTitle: 'تخطيط من اليمين إلى اليسار مُفعّل',
      multilingualBody:
        'تم عكس شريط التنقل والمحاذاة والخطوط العربية لتقديم تجربة أصلية متناسقة.',
    },
    nav: {
      overview: 'نظرة عامة',
      projects: 'مشاريعي التعليمية',
      concept: 'استوديو المفاهيم',
      'needs-analysis': 'تحليل الاحتياجات',
      objectives: 'أهداف التعلّم',
      architect: 'معماري التعلّم',
      methodology: 'استوديو المنهجية',
      content: 'استوديو المحتوى',
      activity: 'استوديو الأنشطة',
      assessment: 'استوديو التقييم',
      resources: 'استوديو الموارد',
      quality: 'استوديو الجودة',
      feedback: 'التغذية الراجعة والتأمل',
      improvement: 'تحسين التعلّم',
      presence: 'WISMU PRESENCE',
      library: 'مكتبة المعرفة',
      settings: 'الإعدادات',
      designSystem: 'نظام التصميم',
    },
    overview: {
      kicker: 'مساحة عمل مؤسسية · أساس المرحلة الأولى',
      heroTitle: 'منهجية رصينة لتصميم التعلّم الحديث.',
      heroSubtitle:
        'توحد منصة WISMU هندسة التصميم التعليمي، والتطوير المدعوم بالذكاء الاصطناعي المسؤول، والتحسين المستمر لممارسات التدريس في بيئة متعددة اللغات.',
      primaryAction: 'استكشاف نظام التصميم',
      secondaryAction: 'ضبط التفضيلات',
      pillarsHeading: 'ثلاث ركائز مترابطة',
      pillarsLead:
        'يندرج كل استوديو ضمن مسار أكاديمي متماسك يبدأ بالتأسيس المفاهيمي وينتهي بتجويد الأداء التعليمي.',
      pillar1Label: 'الركيزة 01',
      pillar1Title: 'البناء (STRUCTURE) — التصميم التعليمي',
      pillar1Summary:
        'تحديد المقاصد التربوية، والمواءمة البنّاءة، وهيكلة المنهج، والمنهجية المبنية على الأدلة قبل بدء التأليف.',
      pillar2Label: 'الركيزة 02',
      pillar2Title: 'الإبداع (CREATION) — التطوير المدعوم بالذكاء الاصطناعي',
      pillar2Summary:
        'إنتاج محتوى تعليمي متسق، وأنشطة تفاعلية، وتقييمات معيارية، وموارد معرفية منتقاة.',
      pillar3Label: 'الركيزة 03',
      pillar3Title: 'التطوير (DEVELOPMENT) — التحسين المستمر',
      pillar3Summary:
        'تقييم الجودة التربوية وتعزيز مهارات العرض والتواصل عبر WISMU PRESENCE.',
      readinessHeading: 'حالة البنية التقنية',
      readinessLead:
        'نطاق شفاف للمرحلة الأولى. تم تأجيل خدمات الخادم وقاعدة البيانات والمصادقة إلى المراحل القادمة.',
      colLayer: 'الطبقة',
      colScope: 'النطاق',
      colStatus: 'حالة المرحلة 1',
      layerUi: 'نظام التصميم وهيكل الواجهة',
      scopeUi: 'متغيرات دلالية، ومكوّنات قابلة لإعادة الاستخدام، وشريط جانبي قابل للطي، ومظهر فاتح وداكن',
      layerRouting: 'التنقل والمسارات',
      scopeRouting: 'جميع وحدات الشريط الجانبي الـ 13 إضافةً إلى صفحة توثيق نظام التصميم',
      layerI18n: 'تعدد اللغات ودعم RTL',
      scopeI18n: 'الإنجليزية والفرنسية والعربية مع تحويل أصلي لاتجاه المستند',
      layerAuth: 'المصادقة',
      scopeAuth: 'Firebase Authentication مع التحقق من الجلسات على الخادم',
      layerDb: 'تخزين PostgreSQL',
      scopeDb: 'مخطط علائقي وترحيلات منظمة وعزل كامل لبيانات كل مستخدم',
      layerAi: 'تكامل Gemini على الخادم',
      scopeAi: 'نقاط نهاية ذكية على الخادم فقط دون كشف أي مفاتيح في الواجهة',
      layerStorage: 'تخزين الملفات السحابي',
      scopeStorage: 'طبقة تخزين خادمية للمستندات والوسائط والمخرجات التعليمية',
      heroImageAlt:
        'مكتبة بحثية جامعية معاصرة بأعمدة حجرية زرقاء داكنة وفواصل زجاجية بلون أزرق مخضر هادئ وإضاءة نحاسية دافئة فوق مكتب حجري',
      quickJumpLabel: 'الاستوديوهات المدرجة',
    },
    studioView: {
      statusBannerTitle: 'وحدة مجدولة لمرحلة تطوير لاحقة',
      statusBannerBody:
        'يُثبّت هذا العرض المسار المعتمد وهيكل الصفحة والنطاق المؤسسي. لا تُعرض بيانات تجريبية أو مؤشرات مصطنعة.',
      tabOverview: 'نطاق الوحدة',
      tabPrerequisites: 'المتطلبات التقنية',
      purposeHeading: 'الهدف الأكاديمي',
      capabilitiesHeading: 'القدرات المخطط لها',
      prerequisitesHeading: 'الأسس التقنية المطلوبة',
      emptyStateTitle: 'لا توجد سجلات عمل حية بعد',
      emptyStateBody:
        'عند تفعيل المصادقة وقاعدة بيانات PostgreSQL، ستظهر هنا السجلات الخاصة بالمستخدم الموثّق لهذا الاستوديو.',
      emptyStateAction: 'العودة إلى النظرة العامة',
      pillarContextLabel: 'الركيزة',
      routeLabel: 'المسار',
      plannedPhaseLabel: 'حالة التنفيذ',
      relatedModulesHeading: 'الوحدات المرتبطة في هذه الركيزة',
      noBackendNotice: 'واجهة أمامية فقط · لم يتم ربط الخادم أو قاعدة البيانات في المرحلة الأولى.',
    },
    settings: {
      title: 'الإعدادات',
      subtitle:
        'تحكّم في تفضيلات الواجهة المحلية للمرحلة الأولى. ستُفعّل إعدادات الحساب والمؤسسة وحوكمة البيانات عند ربط المصادقة وPostgreSQL.',
      tabPreferences: 'تفضيلات الواجهة',
      tabArchitecture: 'الحوكمة المخططة',
      tabDesignSystem: 'معاينة نظام التصميم',
      appearanceTitle: 'تفضيل المظهر',
      appearanceDescription:
        'اختر المظهر الفاتح أو الداكن أو المتزامن مع إعدادات النظام. يُحفظ محلياً في المتصفح.',
      languageTitle: 'اللغة واتجاه القراءة',
      languageDescription:
        'اختر لغة الواجهة. يؤدي اختيار العربية إلى تحويل التخطيط تلقائياً إلى الاتجاه من اليمين إلى اليسار (RTL).',
      navigationTitle: 'سلوك الشريط الجانبي',
      navigationDescription:
        'حدد ما إذا كان الشريط الجانبي على سطح المكتب يُفتح موسّعاً أو مطوياً افتراضياً.',
      sidebarDefaultLabel: 'الحالة الافتراضية للشريط الجانبي',
      sidebarExpanded: 'موسّع',
      sidebarCollapsed: 'مطوي',
      savedNotice: 'تم تحديث التفضيل وحفظه محلياً.',
      resetPreferences: 'إعادة تعيين التفضيلات',
      resetModalTitle: 'إعادة تعيين التفضيلات المحلية؟',
      resetModalBody:
        'سيؤدي هذا إلى إعادة اللغة إلى الإنجليزية والمظهر إلى النظام والشريط الجانبي إلى الحالة الموسّعة.',
      accountCardTitle: 'الحساب والمصادقة',
      accountCardBody:
        'سيتم إعداد Firebase Authentication وملفات الأدوار المؤسسية والتحقق من الجلسات في مرحلة المصادقة.',
      dataCardTitle: 'بيانات PostgreSQL والترحيلات',
      dataCardBody:
        'ستُحفظ جميع المشاريع الدائمة والسجلات المعزولة لكل مستخدم في PostgreSQL مع ترحيلات رسمية للمخطط.',
      aiCardTitle: 'ضوابط الذكاء الاصطناعي على الخادم',
      aiCardBody:
        'ستُنفّذ جميع طلبات Gemini API حصرياً على الخادم مع التحقق من المدخلات دون كشف المفاتيح للواجهة.',
      viewTokensAction: 'فتح نظام التصميم الكامل',
      appliedLocallyPrefix: 'تم التطبيق محلياً فقط —',
      syncPreferenceFallbackError:
        'تم التطبيق محلياً فقط — تعذّرت مزامنة التفضيل مع الخادم.',
      statusUnavailable: 'غير متاح',
      statusActive: 'نشط',
      statusPending: 'قيد الانتظار',
      statusChecking: 'جارٍ التحقق',
      statusConfigured: 'مُعدّ',
      statusNotConfigured: 'غير مُعدّ',
      aiNotConfiguredHint:
        'أضف GEMINI_API_KEY في الإعدادات ← الأسرار لتفعيل مقترحات الذكاء الاصطناعي على الخادم.',
      aiStatusUnavailableHint:
        'تعذّر التحقق من حالة الذكاء الاصطناعي أثناء عدم توفر قاعدة البيانات.',
      genericErrorTitle: 'خطأ',
    },
    designSystem: {
      title: 'نظام التصميم',
      subtitle:
        'مرجع حيّ لمتغيرات الألوان والخطوط والمسافات والزوايا والظلال والمكوّنات الميسّرة في منصة WISMU.',
      tabTokens: 'المتغيرات والأسس',
      tabControls: 'الحقول وعناصر التحكم',
      tabFeedback: 'التنبيهات والحالات',
      colorsTitle: 'لوحة الألوان',
      colorsDescription:
        'يمنح الأزرق الداكن الثقة والرصانة، ويدعم الأزرق المخضر الإجراءات المركّزة، ويبرز الذهبي الهادئ التميّز الأكاديمي.',
      typographyTitle: 'سلم الخطوط',
      typographyDescription:
        'يوفر Plus Jakarta Sans تسلسلاً واضحاً للواجهات اللاتينية، وSource Serif 4 طابعاً تحريرياً، وIBM Plex Sans Arabic قراءة عربية أصيلة، وIBM Plex Mono لعرض المتغيرات التقنية.',
      spacingTitle: 'مقياس المسافات',
      radiiTitle: 'متغيرات انحناء الزوايا',
      shadowsTitle: 'الظلال والعمق',
      buttonsTitle: 'الأزرار',
      inputsTitle: 'حقول الإدخال والقوائم المنسدلة',
      overlaysTitle: 'النوافذ المنبثقة والقوائم والتلميحات',
      alertsTitle: 'التنبيهات الدلالية',
      progressTitle: 'مؤشرات التقدّم',
      skeletonTitle: 'هياكل التحميل',
      emptyTitle: 'الحالة الفارغة',
      openModalBtn: 'فتح نافذة نموذجية',
      modalDemoTitle: 'نافذة حوار ميسّرة',
      modalDemoBody:
        'تدعم الإغلاق عبر مفتاح Escape أو النقر بالخارج، مع توافق كامل مع اتجاه RTL.',
      dropdownDemoBtn: 'فتح قائمة الإجراءات',
      dropdownOption1: 'معاينة النظرة العامة',
      dropdownOption2: 'فتح الإعدادات',
      dropdownOption3: 'التحويل إلى العربية (RTL)',
      tooltipDemoLabel: 'مرّر المؤشر أو ركّز لعرض التلميح',
      tooltipDemoContent: 'تتكيّف التلميحات مع المظهر الفاتح والداكن واتجاه RTL.',
      toggleSkeleton: 'تبديل المعاينة',
      showSkeleton: 'عرض حالة التحميل',
      hideSkeleton: 'عرض الحالة المكتملة',
      sampleInputLabel: 'عنوان المقرر أو الوحدة',
      sampleInputPlaceholder: 'مثال: ندوة منهجية البحث العلمي',
      sampleInputHelper: 'مثال توضيحي فقط. لا يتم إرسال أو حفظ أي بيانات.',
      sampleErrorLabel: 'مثال لحقل يتطلب تحققاً',
      sampleErrorText: 'يرجى إدخال هدف تعليمي موجز قبل المتابعة.',
      sampleSelectLabel: 'السياق التعليمي',
      sampleSelectPlaceholder: 'اختر السياق الأكاديمي',
      sampleTextareaLabel: 'ملاحظة تربوية',
      sampleTextareaPlaceholder: 'أدخل ملاحظاتك حول مخرجات التعلّم المستهدفة…',
      alertInfoTitle: 'إشعار معلوماتي',
      alertInfoBody: 'تتغير متغيرات التصميم تلقائياً عند التبديل بين المظهر الفاتح والداكن.',
      alertSuccessTitle: 'اكتمل التحقق',
      alertSuccessBody: 'تجمع حالات التفاعل دائماً بين اللون والأيقونة والنص الصريح.',
      alertWarningTitle: 'حدود معمارية',
      alertWarningBody: 'سيتم دمج نقاط الخادم وقاعدة البيانات في المراحل اللاحقة للمرحلة الأولى.',
      alertErrorTitle: 'مطلوب تحقق من البيانات',
      alertErrorBody: 'راجع الحقول المحددة قبل إرسال أي نموذج خاضع للتحقق.',
      progressLabel: 'مؤشر تقدّم خطي (عرض توضيحي للمكوّن)',
      emptyDemoTitle: 'لا توجد عناصر متاحة حالياً',
      emptyDemoBody: 'توضح الحالة الفارغة سبب غياب المحتوى وتقدّم خطوة تالية واضحة ومفيدة.',
      emptyDemoAction: 'العودة إلى النظرة العامة',
      lastActionPrefix: 'آخر إجراء:',
    },
  },
};
