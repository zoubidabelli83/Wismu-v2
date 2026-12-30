import type { StudioTranslations } from './types.ts';

export const STUDIOS_FR: StudioTranslations = {
  layout: {
    inMemoryBadge: 'Brouillon en mémoire · Backend en attente',
    updatedLocallyPrefix: 'Mis à jour localement à',
    myProjects: 'Mes projets pédagogiques',
    backToDashboard: 'Retour au tableau de bord',
    frontendOnlyTitle: 'Interface frontend uniquement — aucun résultat IA simulé',
    frontendOnlyBody:
      'Les éléments saisis ici restent en mémoire pour cette session afin d’évaluer la structure du studio. La persistance PostgreSQL, le lien aux projets authentifiés et l’API Gemini côté serveur seront connectés lors des prochaines phases backend.',
    otherStudiosPrefix: 'Autres studios —',
  },
  common: {
    saveInMemory: 'Enregistrer en mémoire',
    clearDraft: 'Effacer le brouillon',
    add: 'Ajouter',
    delete: 'Supprimer',
    remove: 'Retirer',
    searchPlaceholder: 'Filtrer par titre ou mot-clé…',
    minutesUnit: 'min',
    all: 'Tout',
    selected: 'Sélectionné',
    planned: 'Planifié',
    inProgress: 'En cours',
    completed: 'Terminé',
    notDefinedYet: 'Non défini',
    aiPlannedButton: 'Assistance IA (planifiée)',
    aiNotConnectedTitle: 'L’API Gemini côté serveur n’est pas encore connectée',
    aiNotConnectedBody:
      'La rédaction assistée et la critique pédagogique s’exécuteront exclusivement via un endpoint serveur authentifié lors d’une phase ultérieure. Aucun résultat simulé n’est affiché.',
    curriculumLanguageNotice:
      'L’interface est entièrement traduite. Les contenus pédagogiques des modules restent en anglais jusqu’à validation des éditions multilingues.',
  },
  presence: {
    brandTitle: 'WISMU PRESENCE',
    subtitle:
      'Coach en présentation, communication et performance — deux parcours structurés de 14 modules centrés sur des comportements observables.',
    specialistBadge: 'Fonctionnalité spécialisée · Pilier Développement',
    overviewHeading: 'Coach en présentation, communication et performance',
    overviewBody:
      'Développez clarté observable, maîtrise vocale, présence spatiale et aisance en questions-réponses grâce à 28 modules structurés. La progression affichée reflète uniquement vos actions de session.',
    tabOverview: 'Aperçu',
    tabTeaching: 'Parcours A · Enseignement (14)',
    tabPublicSpeaking: 'Parcours B · Prise de parole (14)',
    tabVideoAnalysis: 'Analyse vidéo (future)',
    exploreTeaching: 'Ouvrir Parcours A · Enseignement',
    explorePublicSpeaking: 'Ouvrir Parcours B · Prise de parole',
    openPathway: 'Ouvrir le parcours',
    startModuleOne: 'Démarrer le Module 01',
    pathwayLabel: 'Parcours',
    modulesCountUnit: 'modules',
    startedThisSession: 'démarrés dans cette session',
    sessionProgressAcross: 'Progression sur',
    moduleProgress: 'Progression du module',
    searchModulesPlaceholder: 'Filtrer les modules par titre ou numéro…',
    searchModulesAria: 'Rechercher un module',
    noModulesMatch: 'Aucun module ne correspond à votre recherche.',
    pathwayA: {
      code: 'A',
      title: 'Enseignement et animation pédagogique',
      description:
        '14 modules couvrant présence en classe, positionnement, contact visuel, voix, pauses, questionnement, récit pédagogique et gestion des situations en direct.',
    },
    pathwayB: {
      code: 'B',
      title: 'Prise de parole et communication persuasive',
      description:
        '14 modules couvrant structure du discours, langage corporel, engagement du public, projection vocale, conférences, pitchs, négociation, questions-réponses et trac.',
    },
    coachingCycle: {
      ariaLabel: 'Cycle de coaching WISMU PRESENCE',
      headerLine:
        'Cycle de coaching · Apprendre → Observer → Pratiquer → Recevoir un retour → Progresser',
      stages: {
        learn: { label: 'Apprendre', hint: 'Lire objectifs et explication' },
        observe: { label: 'Observer', hint: 'Analyser repères et exemples' },
        practise: { label: 'Pratiquer', hint: 'Réaliser l’exercice' },
        feedback: { label: 'Recevoir un retour', hint: 'Auto-évaluation ou pairs' },
        improve: { label: 'Progresser', hint: 'Fixer un axe d’ajustement' },
      },
    },
    moduleView: {
      allModulesPrefix: 'Tous les modules',
      previousModule: 'Module précédent',
      nextModule: 'Module suivant',
      moduleBadgePrefix: 'Module',
      sessionProgress: 'Progression de session',
      progressFormulaPrefix: 'Progression calculée selon vos étapes du cycle et votre auto-évaluation',
      learningObjectives: 'Objectifs d’apprentissage',
      explanationHeading: 'Explication et principe',
      appropriateUse: 'Exemples d’utilisation appropriée',
      inappropriateUse: 'Usages contextuellement inadaptés',
      practiceActivityPrefix: 'Exercice pratique',
      observationPrompt: 'Repère d’observation :',
      practiceNotesLabel: 'Notes de répétition (en mémoire)',
      practiceNotesPlaceholder:
        'Notez ce qui a bien fonctionné pendant la répétition ou ce qui doit être ajusté.',
      videoPlannedHint: 'L’analyse vidéo de pratique est planifiée pour une version ultérieure.',
      futureVideoButton: 'Analyse vidéo future',
      selfAssessmentTitle: 'Auto-évaluation observable',
      selfAssessmentSubtitle: 'Cochez les comportements clairement observés durant la pratique.',
      feedbackHeading: 'Retours et plan d’amélioration',
      feedbackSubtitle:
        'Consignez les retours de pairs ou votre auto-analyse puis fixez un objectif clair pour votre prochaine intervention.',
      feedbackLabel: 'Retour reçu (pair ou auto-évaluation)',
      improvementLabel: 'Objectif d’amélioration suivant',
    },
    demonstration: {
      header: 'Démonstration et schéma observable',
      setting: 'Contexte',
      observablePattern: 'Comportement observable',
      timingCue: 'Repère temporel',
      focusMarkers: 'Points de vigilance',
    },
    videoPreview: {
      calloutBadge: 'Fonctionnalité future',
      calloutTitle: 'Analyse vidéo de pratique (non implémentée)',
      calloutBody:
        'Consultez l’aperçu éthique axé strictement sur les comportements observables—sans jamais prétendre déduire l’honnêteté, la personnalité ou les émotions intérieures.',
      viewPreviewButton: 'Voir l’aperçu futur',
      alertTitle: 'Fonctionnalité future planifiée — L’analyse vidéo n’est pas encore implémentée',
      alertBody:
        'Cet aperçu décrit le futur fonctionnement de la revue vidéo volontaire une fois le stockage serveur sécurisé mis en place. Aucun fichier vidéo n’est accepté, importé ou analysé dans cette phase.',
      roadmapBadge: 'Feuille de route · Non actif',
      cardTitle: 'Revue de pratique par vidéo (interface prévisionnelle)',
      cardSubtitle: 'Conçue exclusivement autour de comportements de communication observables.',
      dropzoneTitle: 'Dépôt de vidéo désactivé (backend non connecté)',
      dropzoneBody:
        'Les prochaines versions prendront en charge de courts enregistrements stockés de façon privée par compte enseignant avec suppression complète.',
      uploadButton: 'Importer une vidéo de répétition (planifié)',
      signalsHeading: 'Comportements observables visés par le futur retour',
      signals: [
        {
          title: 'Rythme et débit vocal',
          detail: 'Mots par minute estimés, fréquence et durée des pauses, régularité du volume.',
        },
        {
          title: 'Orientation du regard et cadrage',
          detail: 'Proportion du temps face à l’audience ou à la caméra par rapport aux notes ou écrans.',
        },
        {
          title: 'Stabilité posturale et visibilité gestuelle',
          detail: 'Stabilité observée de l’appui, déplacements et synchronisation des gestes lors des transitions.',
        },
      ],
      exclusionsHeading: 'Limites scientifiques et éthiques',
      exclusions: [
        'NE détecte PAS l’honnêteté, la sincérité ou la fiabilité.',
        'NE déduit PAS les traits de personnalité ou profils psychologiques.',
        'NE prétend PAS lire les émotions intérieures à partir des expressions faciales.',
      ],
      privacyHeading: 'Architecture de confidentialité (planifiée)',
      privacyItems: [
        'Enregistrement volontaire uniquement, strictement isolé par utilisateur authentifié.',
        'Traitement côté serveur uniquement — aucune clé API exposée dans le navigateur.',
      ],
    },
  },
};
