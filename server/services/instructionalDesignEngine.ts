import { and, asc, eq } from 'drizzle-orm';
import { db, handleDbError, schema } from '../database/client.ts';
import { upsertNeedsAnalysis } from './courseDesignService.ts';
import { createQualityReport } from './domainExtrasService.ts';
import { assertProjectOwner } from './projectService.ts';

export type EngineLanguage = 'en' | 'fr' | 'ar';
export type BloomLevel =
  | 'remember'
  | 'understand'
  | 'apply'
  | 'analyze'
  | 'evaluate'
  | 'create';
export type ObjectiveDomain = 'cognitive' | 'affective' | 'psychomotor';
export type ValidationStatus = 'unvalidated' | 'needs_review' | 'validated';

export interface EngineFinding {
  id: string;
  severity: 'high' | 'medium' | 'low';
  category: string;
  message: string;
  recommendation: string;
}

// =============================================================================
// MODULE 1: CONCEPT ANALYSIS
// =============================================================================

export interface ConceptAnalysisInput {
  learningProblem?: string;
  intendedTransformation?: string;
  subject?: string;
  targetLearners?: string;
  learningContext?: string;
  deliveryConstraints?: string;
  evidenceOrTriggers?: string;
  scopeBoundaries?: string;
}

export interface ConceptAnalysisEvaluation {
  completenessScore: number;
  status: 'unvalidated' | 'needs_review' | 'ready';
  fieldResults: Array<{
    field: keyof ConceptAnalysisInput;
    present: boolean;
    quality: 'missing' | 'brief' | 'strong';
    note: string;
  }>;
  missingFields: string[];
  weakFields: string[];
  strengths: string[];
  recommendations: string[];
}

export function evaluateConceptAnalysis(input: ConceptAnalysisInput): ConceptAnalysisEvaluation {
  const requiredFields: Array<{
    key: keyof ConceptAnalysisInput;
    label: string;
    minStrongChars: number;
    hint: string;
  }> = [
    {
      key: 'learningProblem',
      label: 'Learning problem',
      minStrongChars: 40,
      hint: 'State the specific gap, misconception, or performance issue to resolve.',
    },
    {
      key: 'intendedTransformation',
      label: 'Intended transformation',
      minStrongChars: 40,
      hint: 'Describe what learners will be able to do or decide differently afterward.',
    },
    {
      key: 'subject',
      label: 'Subject',
      minStrongChars: 3,
      hint: 'Name the core subject or discipline clearly.',
    },
    {
      key: 'targetLearners',
      label: 'Target learners',
      minStrongChars: 12,
      hint: 'Identify who the learners are (role, level, or cohort profile).',
    },
    {
      key: 'learningContext',
      label: 'Learning context',
      minStrongChars: 15,
      hint: 'Specify institutional, workplace, or programme delivery context.',
    },
    {
      key: 'deliveryConstraints',
      label: 'Delivery constraints',
      minStrongChars: 12,
      hint: 'Document time limits, modality, cohort size, or resource boundaries.',
    },
  ];

  const missingFields: string[] = [];
  const weakFields: string[] = [];
  const strengths: string[] = [];
  const recommendations: string[] = [];
  const fieldResults: ConceptAnalysisEvaluation['fieldResults'] = [];

  let points = 0;

  for (const field of requiredFields) {
    const raw = (input[field.key] ?? '').trim();
    if (!raw) {
      missingFields.push(field.label);
      recommendations.push(`Add ${field.label.toLowerCase()}: ${field.hint}`);
      fieldResults.push({
        field: field.key,
        present: false,
        quality: 'missing',
        note: field.hint,
      });
    } else if (raw.length < field.minStrongChars) {
      points += 0.5;
      weakFields.push(field.label);
      recommendations.push(`Expand ${field.label.toLowerCase()}: ${field.hint}`);
      fieldResults.push({
        field: field.key,
        present: true,
        quality: 'brief',
        note: `Entry is brief (${raw.length} chars). ${field.hint}`,
      });
    } else {
      points += 1;
      strengths.push(`${field.label} is clearly articulated.`);
      fieldResults.push({
        field: field.key,
        present: true,
        quality: 'strong',
        note: 'Sufficient detail recorded.',
      });
    }
  }

  const optionalKeys: Array<{ key: keyof ConceptAnalysisInput; label: string }> = [
    { key: 'evidenceOrTriggers', label: 'Evidence or triggers' },
    { key: 'scopeBoundaries', label: 'Scope boundaries' },
  ];
  for (const opt of optionalKeys) {
    const val = (input[opt.key] ?? '').trim();
    if (val.length >= 20) {
      strengths.push(`${opt.label} adds focus to the concept framing.`);
    }
  }

  const completenessScore = Math.round((points / requiredFields.length) * 100);
  const status: ConceptAnalysisEvaluation['status'] =
    points === 0
      ? 'unvalidated'
      : missingFields.length === 0 && weakFields.length === 0
        ? 'ready'
        : 'needs_review';

  return {
    completenessScore,
    status,
    fieldResults,
    missingFields,
    weakFields,
    strengths,
    recommendations,
  };
}

export async function saveApprovedConceptAnalysis(
  projectId: number,
  ownerId: number,
  input: ConceptAnalysisInput,
) {
  const project = await assertProjectOwner(projectId, ownerId);

  const existingConcept =
    project.conceptData && typeof project.conceptData === 'object' ? project.conceptData : {};

  const mergedConcept: Record<string, unknown> = {
    ...existingConcept,
    learningProblem: (input.learningProblem ?? '').trim(),
    intendedTransformation: (input.intendedTransformation ?? '').trim(),
    subject: (input.subject ?? project.subject).trim(),
    targetLearners: (input.targetLearners ?? project.targetAudience).trim(),
    learningContext: (input.learningContext ?? project.educationalContext).trim(),
    deliveryConstraints: (input.deliveryConstraints ?? project.learningConstraints).trim(),
    evidenceOrTriggers: (input.evidenceOrTriggers ?? '').trim(),
    scopeBoundaries: (input.scopeBoundaries ?? '').trim(),
    approvedAt: new Date().toISOString(),
  };

  try {
    const [updated] = await db
      .update(schema.learningProjects)
      .set({
        conceptData: mergedConcept,
        ...(input.subject !== undefined && input.subject.trim()
          ? { subject: input.subject.trim() }
          : {}),
        ...(input.targetLearners !== undefined && input.targetLearners.trim()
          ? { targetAudience: input.targetLearners.trim() }
          : {}),
        ...(input.learningContext !== undefined && input.learningContext.trim()
          ? { educationalContext: input.learningContext.trim() }
          : {}),
        ...(input.deliveryConstraints !== undefined && input.deliveryConstraints.trim()
          ? { learningConstraints: input.deliveryConstraints.trim() }
          : {}),
        updatedAt: new Date(),
      })
      .where(
        and(eq(schema.learningProjects.id, projectId), eq(schema.learningProjects.ownerId, ownerId)),
      )
      .returning();

    if (!updated) throw new Error('Failed to save concept analysis.');
    return {
      project: updated,
      evaluation: evaluateConceptAnalysis({
        learningProblem: String(mergedConcept.learningProblem ?? ''),
        intendedTransformation: String(mergedConcept.intendedTransformation ?? ''),
        subject: String(mergedConcept.subject ?? ''),
        targetLearners: String(mergedConcept.targetLearners ?? ''),
        learningContext: String(mergedConcept.learningContext ?? ''),
        deliveryConstraints: String(mergedConcept.deliveryConstraints ?? ''),
        evidenceOrTriggers: String(mergedConcept.evidenceOrTriggers ?? ''),
        scopeBoundaries: String(mergedConcept.scopeBoundaries ?? ''),
      }),
    };
  } catch (err) {
    handleDbError('instructionalDesignEngine.saveApprovedConceptAnalysis', err);
  }
}

// =============================================================================
// MODULE 2: NEEDS ANALYSIS
// =============================================================================

export interface NeedsAnalysisEngineInput {
  learnerProfile?: string;
  priorKnowledge?: string;
  learningGaps?: string;
  requiredCompetencies?: string;
  learningContext?: string;
  constraints?: string;
  availableResources?: string;
}

export interface NeedsAnalysisEvaluation {
  completenessScore: number;
  status: 'unvalidated' | 'needs_review' | 'ready';
  gapCompetencyAligned: boolean;
  missingFields: string[];
  weakFields: string[];
  recommendations: string[];
}

export function evaluateNeedsAnalysis(input: NeedsAnalysisEngineInput): NeedsAnalysisEvaluation {
  const fields: Array<{
    key: keyof NeedsAnalysisEngineInput;
    label: string;
    minChars: number;
    hint: string;
  }> = [
    {
      key: 'learnerProfile',
      label: 'Learner characteristics',
      minChars: 25,
      hint: 'Detail demographics, motivation, language profile, and accessibility needs.',
    },
    {
      key: 'priorKnowledge',
      label: 'Prior knowledge',
      minChars: 20,
      hint: 'Specify baseline skills or prerequisites learners bring before starting.',
    },
    {
      key: 'learningGaps',
      label: 'Learning gaps',
      minChars: 25,
      hint: 'Describe the specific discrepancy between current and target performance.',
    },
    {
      key: 'requiredCompetencies',
      label: 'Required competencies',
      minChars: 20,
      hint: 'List the concrete competencies learners must demonstrate after instruction.',
    },
    {
      key: 'constraints',
      label: 'Contextual constraints',
      minChars: 15,
      hint: 'Capture time budget, technology limits, cohort size, and institutional rules.',
    },
    {
      key: 'availableResources',
      label: 'Available resources',
      minChars: 15,
      hint: 'Note instructors, labs, datasets, tools, and existing content assets.',
    },
  ];

  const missingFields: string[] = [];
  const weakFields: string[] = [];
  const recommendations: string[] = [];
  let points = 0;

  for (const field of fields) {
    const val = (input[field.key] ?? '').trim();
    if (!val) {
      missingFields.push(field.label);
      recommendations.push(`Document ${field.label.toLowerCase()}: ${field.hint}`);
    } else if (val.length < field.minChars) {
      points += 0.5;
      weakFields.push(field.label);
      recommendations.push(`Add more specificity to ${field.label.toLowerCase()}: ${field.hint}`);
    } else {
      points += 1;
    }
  }

  const gaps = (input.learningGaps ?? '').trim();
  const comps = (input.requiredCompetencies ?? '').trim();
  const gapCompetencyAligned = gaps.length >= 20 && comps.length >= 20;

  if (gaps && !comps) {
    recommendations.push(
      'Link each identified learning gap to the required competency it needs to build.',
    );
  } else if (comps && !gaps) {
    recommendations.push(
      'Identify where learners currently fall short relative to the required competencies.',
    );
  }

  const completenessScore = Math.round((points / fields.length) * 100);
  const status: NeedsAnalysisEvaluation['status'] =
    points === 0
      ? 'unvalidated'
      : missingFields.length === 0 && weakFields.length === 0 && gapCompetencyAligned
        ? 'ready'
        : 'needs_review';

  return {
    completenessScore,
    status,
    gapCompetencyAligned,
    missingFields,
    weakFields,
    recommendations,
  };
}

export async function saveApprovedNeedsAnalysis(
  projectId: number,
  ownerId: number,
  input: NeedsAnalysisEngineInput,
) {
  const project = await assertProjectOwner(projectId, ownerId);

  const savedNeeds = await upsertNeedsAnalysis(projectId, ownerId, {
    learnerProfile: input.learnerProfile ?? '',
    priorKnowledge: input.priorKnowledge ?? '',
    learningGaps: input.learningGaps ?? '',
    learningContext: input.learningContext ?? '',
    constraints: input.constraints ?? '',
    availableResources: input.availableResources ?? '',
  });

  const existingNeedsMeta =
    project.needsAnalysisData && typeof project.needsAnalysisData === 'object'
      ? project.needsAnalysisData
      : {};

  const mergedNeedsMeta: Record<string, unknown> = {
    ...existingNeedsMeta,
    requiredCompetencies: (input.requiredCompetencies ?? '').trim(),
    approvedAt: new Date().toISOString(),
  };

  try {
    await db
      .update(schema.learningProjects)
      .set({
        needsAnalysisData: mergedNeedsMeta,
        updatedAt: new Date(),
      })
      .where(
        and(eq(schema.learningProjects.id, projectId), eq(schema.learningProjects.ownerId, ownerId)),
      );
  } catch (err) {
    handleDbError('instructionalDesignEngine.saveApprovedNeedsAnalysis', err);
  }

  return {
    needsAnalysis: savedNeeds,
    requiredCompetencies: String(mergedNeedsMeta.requiredCompetencies ?? ''),
    evaluation: evaluateNeedsAnalysis({
      learnerProfile: savedNeeds.learnerProfile,
      priorKnowledge: savedNeeds.priorKnowledge,
      learningGaps: savedNeeds.learningGaps,
      requiredCompetencies: String(mergedNeedsMeta.requiredCompetencies ?? ''),
      learningContext: savedNeeds.learningContext,
      constraints: savedNeeds.constraints,
      availableResources: savedNeeds.availableResources,
    }),
  };
}

// =============================================================================
// MODULE 3: LEARNING OBJECTIVES (REVISED BLOOM'S TAXONOMY + VAGUE VERB GUARD)
// =============================================================================

const VAGUE_VERBS_BY_LANG: Record<EngineLanguage, string[]> = {
  en: [
    'understand',
    'know',
    'learn',
    'appreciate',
    'be familiar with',
    'familiarize',
    'become aware',
    'be aware',
    'grasp',
    'comprehend',
    'study',
    'master',
    'realize',
    'believe',
  ],
  fr: [
    'comprendre',
    'savoir',
    'connaître',
    'connaitre',
    'apprendre',
    'apprécier',
    'apprecier',
    'se familiariser',
    'maîtriser',
    'maitriser',
    'étudier',
    'etudier',
    'assimiler',
  ],
  ar: [
    'يفهم',
    'يعرف',
    'يتعلم',
    'يتعلّم',
    'يلم',
    'يلمّ',
    'يستوعب',
    'يدرك',
    'يقدّر',
    'يقدر',
    'يتعرف',
    'يدرس',
  ],
};

const BLOOM_VERBS: Record<BloomLevel, string[]> = {
  remember: [
    'define',
    'list',
    'recall',
    'identify',
    'name',
    'label',
    'state',
    'recognize',
    'définir',
    'lister',
    'identifier',
    'nommer',
    'citer',
    'يعرّف',
    'يعدد',
    'يحدد',
    'يسمي',
    'يذكر',
  ],
  understand: [
    'explain',
    'summarize',
    'classify',
    'paraphrase',
    'interpret',
    'illustrate',
    'compare',
    'describe',
    'expliquer',
    'résumer',
    'classer',
    'interpréter',
    'illustrer',
    'comparer',
    'décrire',
    'يشرح',
    'يلخص',
    'يصنف',
    'يفسر',
    'يقارن',
    'يصف',
  ],
  apply: [
    'apply',
    'demonstrate',
    'implement',
    'execute',
    'solve',
    'use',
    'operate',
    'calculate',
    'perform',
    'appliquer',
    'démontrer',
    'mettre en œuvre',
    'exécuter',
    'résoudre',
    'utiliser',
    'calculer',
    'réaliser',
    'يطبق',
    'يبرهن',
    'ينفذ',
    'يحل',
    'يستخدم',
    'يحسب',
    'يؤدي',
  ],
  analyze: [
    'analyze',
    'analyse',
    'differentiate',
    'organize',
    'deconstruct',
    'examine',
    'diagnose',
    'contrast',
    'distinguish',
    'analyser',
    'différencier',
    'organiser',
    'examiner',
    'diagnostiquer',
    'distinguer',
    'يحلل',
    'يميز',
    'ينظم',
    'يفحص',
    'يشخص',
    'يفرق',
  ],
  evaluate: [
    'evaluate',
    'assess',
    'critique',
    'justify',
    'appraise',
    'judge',
    'prioritize',
    'recommend',
    'defend',
    'évaluer',
    'critiquer',
    'justifier',
    'juger',
    'prioriser',
    'recommander',
    'défendre',
    'يقيم',
    'ينقد',
    'يبرر',
    'يحكم',
    'يوصي',
    'يدافع',
  ],
  create: [
    'create',
    'design',
    'develop',
    'formulate',
    'construct',
    'synthesize',
    'produce',
    'propose',
    'assemble',
    'compose',
    'créer',
    'concevoir',
    'développer',
    'formuler',
    'construire',
    'synthétiser',
    'produire',
    'proposer',
    'يصمم',
    'يطور',
    'يصوغ',
    'يبني',
    'يركب',
    'ينتج',
    'يقترح',
  ],
};

const SUGGESTED_REPLACEMENTS: Record<ObjectiveDomain, Record<EngineLanguage, string[]>> = {
  cognitive: {
    en: ['Explain', 'Apply', 'Analyze', 'Compare', 'Evaluate', 'Design', 'Justify'],
    fr: ['Expliquer', 'Appliquer', 'Analyser', 'Comparer', 'Évaluer', 'Concevoir', 'Justifier'],
    ar: ['يشرح', 'يطبق', 'يحلل', 'يقارن', 'يقيّم', 'يصمم', 'يبرر'],
  },
  affective: {
    en: ['Advocate', 'Collaborate', 'Defend', 'Demonstrate', 'Prioritize', 'Resolve'],
    fr: ['Défendre', 'Collaborer', 'Démontrer', 'Prioriser', 'Respecter', 'Résoudre'],
    ar: ['يدافع', 'يتعاون', 'يبرهن', 'يرتب الأولويات', 'يحترم', 'يحل'],
  },
  psychomotor: {
    en: ['Perform', 'Assemble', 'Calibrate', 'Execute', 'Operate', 'Demonstrate'],
    fr: ['Réaliser', 'Assembler', 'Calibrer', 'Exécuter', 'Manipuler', 'Démontrer'],
    ar: ['يؤدي', 'يركب', 'يعاير', 'ينفذ', 'يشغل', 'يبرهن'],
  },
};

export interface ObjectiveValidationInput {
  actionVerb: string;
  expectedPerformance: string;
  domain?: ObjectiveDomain;
  conditions?: string;
  criteriaForSuccess?: string;
  language?: EngineLanguage;
}

export interface ObjectiveValidationResult {
  isMeasurable: boolean;
  measurabilityScore: number;
  bloomLevel: BloomLevel | 'undetermined';
  domain: ObjectiveDomain;
  hasVagueVerb: boolean;
  vagueVerbDetected: string | null;
  suggestedReplacements: string[];
  components: {
    observableAction: boolean;
    learningDomain: boolean;
    expectedPerformance: boolean;
    conditions: boolean;
    successCriteria: boolean;
  };
  issues: string[];
}

function normalizeToken(value: string): string {
  return value.trim().toLowerCase().replace(/[.,;:!?()[\]"'«»]/g, '');
}

export function validateBloomObjective(input: ObjectiveValidationInput): ObjectiveValidationResult {
  const domain: ObjectiveDomain = input.domain ?? 'cognitive';
  const lang: EngineLanguage = input.language ?? 'en';
  const normalizedVerb = normalizeToken(input.actionVerb);
  const normalizedPerf = normalizeToken(input.expectedPerformance);

  let vagueVerbDetected: string | null = null;
  for (const candidateLang of ['en', 'fr', 'ar'] as EngineLanguage[]) {
    for (const vague of VAGUE_VERBS_BY_LANG[candidateLang]) {
      const nv = normalizeToken(vague);
      if (
        normalizedVerb === nv ||
        normalizedVerb.startsWith(`${nv} `) ||
        normalizedVerb.endsWith(` ${nv}`)
      ) {
        vagueVerbDetected = vague;
        break;
      }
    }
    if (vagueVerbDetected) break;
  }

  let bloomLevel: BloomLevel | 'undetermined' = 'undetermined';
  if (!vagueVerbDetected && normalizedVerb) {
    const firstWord = normalizedVerb.split(/\s+/)[0] ?? normalizedVerb;
    for (const level of ['create', 'evaluate', 'analyze', 'apply', 'understand', 'remember'] as BloomLevel[]) {
      const verbs = BLOOM_VERBS[level];
      if (verbs.some((v) => v === normalizedVerb || v === firstWord || normalizedVerb.startsWith(v))) {
        bloomLevel = level;
        break;
      }
    }
  }

  const hasObservableAction = Boolean(normalizedVerb) && !vagueVerbDetected;
  const hasDomain = ['cognitive', 'affective', 'psychomotor'].includes(domain);
  const hasExpectedPerformance = normalizedPerf.length >= 10;
  const hasConditions = (input.conditions ?? '').trim().length >= 5;
  const hasSuccessCriteria = (input.criteriaForSuccess ?? '').trim().length >= 5;

  const issues: string[] = [];
  if (!normalizedVerb) {
    issues.push('Missing observable action verb.');
  } else if (vagueVerbDetected) {
    issues.push(
      `Vague verb "${vagueVerbDetected}" is not directly observable or measurable. Replace it with a concrete Bloom action verb.`,
    );
  }
  if (!hasExpectedPerformance) {
    issues.push('Expected performance is missing or too brief to evaluate.');
  }
  if (!hasConditions) {
    issues.push('Performance conditions are not specified (e.g., tools, context, or constraints).');
  }
  if (!hasSuccessCriteria) {
    issues.push('Success criteria are missing (e.g., accuracy threshold, rubric standard, or time limit).');
  }
  if (!vagueVerbDetected && normalizedVerb && bloomLevel === 'undetermined') {
    issues.push(
      'Action verb is not recognized in the standard Revised Bloom taxonomy list. Verify that learners can visibly demonstrate it.',
    );
  }

  let score = 0;
  if (hasObservableAction) score += 30;
  if (hasDomain) score += 10;
  if (hasExpectedPerformance) score += 25;
  if (hasConditions) score += 15;
  if (hasSuccessCriteria) score += 20;

  const isMeasurable = hasObservableAction && hasExpectedPerformance && hasSuccessCriteria;

  return {
    isMeasurable,
    measurabilityScore: score,
    bloomLevel,
    domain,
    hasVagueVerb: Boolean(vagueVerbDetected),
    vagueVerbDetected,
    suggestedReplacements: SUGGESTED_REPLACEMENTS[domain][lang],
    components: {
      observableAction: hasObservableAction,
      learningDomain: hasDomain,
      expectedPerformance: hasExpectedPerformance,
      conditions: hasConditions,
      successCriteria: hasSuccessCriteria,
    },
    issues,
  };
}

export async function auditProjectObjectives(projectId: number, ownerId: number) {
  const project = await assertProjectOwner(projectId, ownerId);
  const lang = (['en', 'fr', 'ar'].includes(project.instructionLanguage)
    ? project.instructionLanguage
    : 'en') as EngineLanguage;

  const rows = await db
    .select()
    .from(schema.learningObjectives)
    .where(
      and(
        eq(schema.learningObjectives.projectId, projectId),
        eq(schema.learningObjectives.ownerId, ownerId),
      ),
    )
    .orderBy(asc(schema.learningObjectives.sortOrder), asc(schema.learningObjectives.id));

  const audits = rows.map((row) => ({
    objectiveId: row.id,
    actionVerb: row.actionVerb,
    statement: row.statement,
    validation: validateBloomObjective({
      actionVerb: row.actionVerb,
      expectedPerformance: row.expectedPerformance,
      domain: (row.domain as ObjectiveDomain) ?? 'cognitive',
      conditions: row.conditions,
      criteriaForSuccess: row.criteriaForSuccess,
      language: lang,
    }),
  }));

  const bloomDistribution: Record<string, number> = {
    remember: 0,
    understand: 0,
    apply: 0,
    analyze: 0,
    evaluate: 0,
    create: 0,
    undetermined: 0,
  };

  for (const audit of audits) {
    const key = audit.validation.bloomLevel;
    bloomDistribution[key] = (bloomDistribution[key] ?? 0) + 1;
  }

  const avgScore =
    audits.length === 0
      ? 0
      : Math.round(
          audits.reduce((sum, item) => sum + item.validation.measurabilityScore, 0) / audits.length,
        );
  const vagueCount = audits.filter((a) => a.validation.hasVagueVerb).length;
  const measurableCount = audits.filter((a) => a.validation.isMeasurable).length;

  return {
    totalObjectives: audits.length,
    measurableCount,
    vagueCount,
    averageMeasurabilityScore: avgScore,
    bloomDistribution,
    status:
      audits.length === 0
        ? 'unvalidated'
        : vagueCount === 0 && measurableCount === audits.length
          ? 'validated'
          : 'needs_review',
    audits,
  };
}

// =============================================================================
// MODULE 4: COURSE ARCHITECTURE AUDIT
// =============================================================================

function parseTargetDurationMinutes(raw: string): number | null {
  const value = raw.trim().toLowerCase();
  if (!value) return null;
  const hourMatch = value.match(/(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours|heure|heures|ساعة|ساعات)/);
  if (hourMatch && hourMatch[1]) {
    return Math.round(Number(hourMatch[1]) * 60);
  }
  const minMatch = value.match(/(\d+(?:\.\d+)?)\s*(?:m|min|mins|minute|minutes|دقيقة|دقائق)/);
  if (minMatch && minMatch[1]) {
    return Math.round(Number(minMatch[1]));
  }
  const weekMatch = value.match(/(\d+(?:\.\d+)?)\s*(?:w|wk|wks|week|weeks|semaine|semaines|أسبوع|أسابيع)/);
  if (weekMatch && weekMatch[1]) {
    return Math.round(Number(weekMatch[1]) * 120); // rough planning baseline: 2h/week
  }
  return null;
}

export async function auditCourseArchitecture(projectId: number, ownerId: number) {
  const project = await assertProjectOwner(projectId, ownerId);

  const [modules, sessions, contents] = await Promise.all([
    db
      .select()
      .from(schema.courseModules)
      .where(
        and(eq(schema.courseModules.projectId, projectId), eq(schema.courseModules.ownerId, ownerId)),
      )
      .orderBy(asc(schema.courseModules.sequenceOrder)),
    db
      .select()
      .from(schema.courseSessions)
      .where(
        and(eq(schema.courseSessions.projectId, projectId), eq(schema.courseSessions.ownerId, ownerId)),
      )
      .orderBy(asc(schema.courseSessions.sequenceOrder)),
    db
      .select()
      .from(schema.learningContents)
      .where(
        and(
          eq(schema.learningContents.projectId, projectId),
          eq(schema.learningContents.ownerId, ownerId),
        ),
      ),
  ]);

  const findings: EngineFinding[] = [];
  const totalSessionMinutes = sessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
  const targetMinutes = parseTargetDurationMinutes(project.duration);

  if (modules.length === 0) {
    findings.push({
      id: 'arch-no-modules',
      severity: 'high',
      category: 'structure',
      message: 'No course modules have been created yet.',
      recommendation: 'Add at least one module with timed sessions to establish a course sequence.',
    });
  }

  const sessionsByModule = new Map<string, typeof sessions>();
  for (const session of sessions) {
    const bucket = sessionsByModule.get(session.moduleId) ?? [];
    bucket.push(session);
    sessionsByModule.set(session.moduleId, bucket);
  }

  for (const mod of modules) {
    const modSessions = sessionsByModule.get(mod.id) ?? [];
    if (modSessions.length === 0) {
      findings.push({
        id: `arch-empty-module-${mod.id}`,
        severity: 'high',
        category: 'structure',
        message: `Module "${mod.title}" has no sessions.`,
        recommendation: `Break "${mod.title}" into sequenced sessions with clear learning outcomes.`,
      });
    }
  }

  const sessionsWithoutOutcome = sessions.filter(
    (s) => !Array.isArray(s.learningOutcomes) || s.learningOutcomes.filter((o) => o.trim()).length === 0,
  );
  if (sessionsWithoutOutcome.length > 0) {
    findings.push({
      id: 'arch-sessions-missing-outcomes',
      severity: 'medium',
      category: 'outcomes',
      message: `${sessionsWithoutOutcome.length} session(s) do not specify learning outcomes.`,
      recommendation: 'Attach at least one concrete learning outcome to every session.',
    });
  }

  const sessionsWithoutDuration = sessions.filter((s) => !s.durationMinutes || s.durationMinutes <= 0);
  if (sessionsWithoutDuration.length > 0) {
    findings.push({
      id: 'arch-sessions-missing-duration',
      severity: 'medium',
      category: 'timing',
      message: `${sessionsWithoutDuration.length} session(s) have no duration estimate.`,
      recommendation: 'Assign realistic minute estimates to support learner pacing and workload checks.',
    });
  }

  if (targetMinutes && totalSessionMinutes > 0) {
    const deltaRatio = Math.abs(totalSessionMinutes - targetMinutes) / targetMinutes;
    if (deltaRatio > 0.35) {
      findings.push({
        id: 'arch-duration-mismatch',
        severity: 'low',
        category: 'timing',
        message: `Planned sessions total ${totalSessionMinutes} min vs. project target of ~${targetMinutes} min.`,
        recommendation: 'Review session pacing or update the project target duration so they align.',
      });
    }
  }

  const highCount = findings.filter((f) => f.severity === 'high').length;
  const mediumCount = findings.filter((f) => f.severity === 'medium').length;
  const score =
    modules.length === 0
      ? 0
      : Math.max(0, Math.min(100, 100 - highCount * 25 - mediumCount * 12));

  return {
    structureScore: score,
    status:
      modules.length === 0
        ? 'unvalidated'
        : highCount === 0 && mediumCount === 0
          ? 'validated'
          : 'needs_review',
    stats: {
      moduleCount: modules.length,
      sessionCount: sessions.length,
      contentItemCount: contents.length,
      totalSessionMinutes,
      targetMinutes,
    },
    findings,
  };
}

// =============================================================================
// MODULE 5: SELECTIVE METHODOLOGY & FRAMEWORK RECOMMENDATION
// =============================================================================

export interface FrameworkRecommendationInput {
  objectiveFocus?: 'foundation' | 'application' | 'synthesis';
  learnerLevel?: 'novice' | 'intermediate' | 'advanced';
  contentNature?: 'conceptual' | 'procedural' | 'applied';
  deliveryFormat?: 'face-to-face' | 'online' | 'blended';
  contextConstraints?: string;
}

export interface FrameworkCandidate {
  id:
    | 'addie'
    | 'backward-design'
    | 'constructive-alignment'
    | 'gagne-nine-events'
    | 'experiential-learning'
    | 'udl'
    | 'project-based-learning'
    | 'competency-based-education';
  name: string;
  fitScore: number;
  summary: string;
  reasons: string[];
  recommendedMethodIds: string[];
}

export interface ExcludedFramework {
  id: FrameworkCandidate['id'];
  name: string;
  fitScore: number;
  whyExcluded: string;
}

export async function recommendFrameworksAndMethods(
  projectId: number,
  ownerId: number,
  overrides: FrameworkRecommendationInput = {},
) {
  const project = await assertProjectOwner(projectId, ownerId);
  const objectivesAudit = await auditProjectObjectives(projectId, ownerId);
  const methodologyRows = await db
    .select()
    .from(schema.instructionalMethodologies)
    .where(
      and(
        eq(schema.instructionalMethodologies.projectId, projectId),
        eq(schema.instructionalMethodologies.ownerId, ownerId),
      ),
    )
    .limit(1);

  const existingMethod = methodologyRows[0] ?? null;

  const objectiveFocus =
    overrides.objectiveFocus ??
    ((existingMethod?.objectiveFocus as FrameworkRecommendationInput['objectiveFocus']) || 'application');
  const learnerLevel =
    overrides.learnerLevel ??
    ((existingMethod?.learnerLevel as FrameworkRecommendationInput['learnerLevel']) || 'intermediate');
  const contentNature =
    overrides.contentNature ??
    ((existingMethod?.contentNature as FrameworkRecommendationInput['contentNature']) || 'applied');
  const deliveryFormat = overrides.deliveryFormat ?? (project.deliveryFormat as 'face-to-face' | 'online' | 'blended');
  const constraintsText = `${overrides.contextConstraints ?? ''} ${existingMethod?.contextConstraints ?? ''} ${project.learningConstraints}`.toLowerCase();

  const higherOrderCount =
    (objectivesAudit.bloomDistribution.analyze ?? 0) +
    (objectivesAudit.bloomDistribution.evaluate ?? 0) +
    (objectivesAudit.bloomDistribution.create ?? 0);
  const hasPsychomotor = objectivesAudit.audits.some((a) => a.validation.domain === 'psychomotor');
  const hasAccessibilitySignal =
    constraintsText.includes('accessib') ||
    constraintsText.includes('diverse') ||
    constraintsText.includes('inclusion') ||
    constraintsText.includes('heterogen') ||
    constraintsText.includes('handicap');
  const hasTimeConstraint =
    constraintsText.includes('short') ||
    constraintsText.includes('tight') ||
    constraintsText.includes('limited time') ||
    constraintsText.includes('court');
  const hasAccreditationSignal =
    constraintsText.includes('accredit') ||
    constraintsText.includes('certif') ||
    constraintsText.includes('compliance') ||
    constraintsText.includes('competenc') ||
    constraintsText.includes('standard');
  const isLargeCohort = project.learnerCount >= 60;

  const candidates: Array<FrameworkCandidate & { exclusionNote: string }> = [
    {
      id: 'backward-design',
      name: 'Backward Design (UbD)',
      fitScore: 62,
      summary: 'Design assessment evidence and learning activities directly backward from target outcomes.',
      reasons: [],
      recommendedMethodIds: ['active-learning', 'case-based'],
      exclusionNote: 'Better prioritized when outcome-to-assessment alignment is the primary design bottleneck.',
    },
    {
      id: 'constructive-alignment',
      name: 'Constructive Alignment',
      fitScore: 58,
      summary: 'Explicitly align observable learning objectives, teaching activities, and assessment criteria.',
      reasons: [],
      recommendedMethodIds: ['active-learning', 'collaborative'],
      exclusionNote: 'Most impactful once formal, measurable objectives are drafted and linked to graded tasks.',
    },
    {
      id: 'addie',
      name: 'ADDIE',
      fitScore: 45,
      summary: 'Phased lifecycle model (Analysis, Design, Development, Implementation, Evaluation) for institutional governance.',
      reasons: [],
      recommendedMethodIds: ['direct-instruction'],
      exclusionNote: 'Adds process overhead when a rapid, focused workshop or agile iteration is sufficient.',
    },
    {
      id: 'gagne-nine-events',
      name: "Gagné's Nine Events of Instruction",
      fitScore: 44,
      summary: 'Structured lesson-level sequence ideal for procedural clarity and novice scaffolding.',
      reasons: [],
      recommendedMethodIds: ['direct-instruction', 'flipped'],
      exclusionNote: 'Too prescriptive for open-ended advanced studios or self-directed synthesis projects.',
    },
    {
      id: 'experiential-learning',
      name: 'Experiential Learning (Kolb)',
      fitScore: 42,
      summary: 'Cycles learners through concrete experience, reflection, conceptualization, and active experimentation.',
      reasons: [],
      recommendedMethodIds: ['experiential', 'case-based'],
      exclusionNote: 'Less suitable for purely foundational recall units or tight lecture-only schedules.',
    },
    {
      id: 'udl',
      name: 'Universal Design for Learning (UDL)',
      fitScore: 46,
      summary: 'Multiple means of engagement, representation, and expression to support diverse learners.',
      reasons: [],
      recommendedMethodIds: ['flipped', 'active-learning'],
      exclusionNote: 'Not selected as a primary driver unless cohort diversity or accessibility flexibility is critical.',
    },
    {
      id: 'project-based-learning',
      name: 'Project-Based Learning (PBL)',
      fitScore: 38,
      summary: 'Organizes learning around an authentic, extended problem or deliverable.',
      reasons: [],
      recommendedMethodIds: ['problem-based', 'collaborative'],
      exclusionNote: 'Requires substantial time and coaching bandwidth; poor fit for short or recall-heavy programmes.',
    },
    {
      id: 'competency-based-education',
      name: 'Competency-Based Education (CBE)',
      fitScore: 40,
      summary: 'Advances learners based on demonstrated mastery of specific workplace or professional standards.',
      reasons: [],
      recommendedMethodIds: ['experiential', 'direct-instruction'],
      exclusionNote: 'Unnecessary unless mastery-based progression, certification, or strict performance standards apply.',
    },
  ];

  const byId = new Map(candidates.map((c) => [c.id, c]));

  // Apply selective evidence-based scoring rules
  if (objectivesAudit.totalObjectives > 0) {
    const ca = byId.get('constructive-alignment')!;
    ca.fitScore += 28;
    ca.reasons.push(`${objectivesAudit.totalObjectives} saved objective(s) can be directly aligned to tasks and assessments.`);
  }
  if (objectiveFocus === 'synthesis' || higherOrderCount > 0) {
    const bd = byId.get('backward-design')!;
    bd.fitScore += 24;
    bd.reasons.push('Higher-order outcomes (analyze/evaluate/create) require designing evidence first.');
    const pbl = byId.get('project-based-learning')!;
    if (!hasTimeConstraint) {
      pbl.fitScore += 32;
      pbl.reasons.push('Authentic project deliverables match synthesis and evaluation outcomes.');
    }
  }
  if (learnerLevel === 'novice' || objectiveFocus === 'foundation' || contentNature === 'procedural') {
    const gagne = byId.get('gagne-nine-events')!;
    gagne.fitScore += 30;
    gagne.reasons.push('Novice/foundational or procedural learning benefits from structured step-by-step scaffolding.');
  }
  if (contentNature === 'applied' || hasPsychomotor || learnerLevel === 'advanced') {
    const exp = byId.get('experiential-learning')!;
    exp.fitScore += 30;
    exp.reasons.push('Applied, hands-on, or practitioner learning thrives on practice-and-reflection cycles.');
  }
  if (hasAccreditationSignal || project.subject.toLowerCase().includes('clinical') || project.subject.toLowerCase().includes('engineering')) {
    const addie = byId.get('addie')!;
    addie.fitScore += 25;
    addie.reasons.push('Institutional governance and accreditation contexts benefit from ADDIE documentation.');
    const cbe = byId.get('competency-based-education')!;
    cbe.fitScore += 30;
    cbe.reasons.push('Certification or professional mastery standards fit competency-based progression.');
  }
  if (deliveryFormat === 'online' || deliveryFormat === 'blended' || hasAccessibilitySignal || isLargeCohort) {
    const udl = byId.get('udl')!;
    udl.fitScore += hasAccessibilitySignal ? 36 : 24;
    udl.reasons.push(
      hasAccessibilitySignal
        ? 'Explicit accessibility/diversity constraints require flexible UDL representation and expression.'
        : `${deliveryFormat} delivery and cohort scale benefit from flexible multi-modal engagement.`,
    );
  }
  if (hasTimeConstraint) {
    const pbl = byId.get('project-based-learning')!;
    pbl.fitScore -= 20;
    pbl.exclusionNote = 'Excluded because stated time constraints make extended project cycles unrealistic.';
  }
  if (isLargeCohort) {
    const pbl = byId.get('project-based-learning')!;
    pbl.fitScore -= 12;
  }

  // Sort and strictly select ONLY the top 3 best-fit frameworks (never all 8)
  const ranked = [...candidates].sort((a, b) => b.fitScore - a.fitScore);
  const selectedCount = ranked[3] && ranked[3].fitScore >= 72 ? 4 : ranked[2] && ranked[2].fitScore >= 60 ? 3 : 2;

  const selectedFrameworks: FrameworkCandidate[] = ranked.slice(0, selectedCount).map((item) => ({
    id: item.id,
    name: item.name,
    fitScore: Math.min(100, Math.max(0, item.fitScore)),
    summary: item.summary,
    reasons:
      item.reasons.length > 0
        ? item.reasons
        : [`Strong baseline match for ${learnerLevel} learners in ${deliveryFormat} delivery.`],
    recommendedMethodIds: item.recommendedMethodIds,
  }));

  const notAppliedFrameworks: ExcludedFramework[] = ranked.slice(selectedCount).map((item) => ({
    id: item.id,
    name: item.name,
    fitScore: Math.min(100, Math.max(0, item.fitScore)),
    whyExcluded: item.exclusionNote,
  }));

  const recommendedMethodIds = Array.from(
    new Set(selectedFrameworks.flatMap((fw) => fw.recommendedMethodIds)),
  ).slice(0, 4);

  return {
    parametersUsed: {
      objectiveFocus,
      learnerLevel,
      contentNature,
      deliveryFormat,
      objectiveCount: objectivesAudit.totalObjectives,
    },
    selectedFrameworks,
    notAppliedFrameworks,
    recommendedMethodIds,
    selectivePolicyNote:
      'Only the highest-fit frameworks are recommended for this project; applying all frameworks simultaneously adds unnecessary complexity.',
  };
}

// =============================================================================
// MODULE 6: INSTRUCTIONAL ALIGNMENT CHECK
// =============================================================================

function extractKeywords(text: string): Set<string> {
  const stopWords = new Set([
    'the',
    'and',
    'for',
    'with',
    'that',
    'this',
    'from',
    'into',
    'will',
    'able',
    'their',
    'learners',
    'students',
    'given',
    'les',
    'des',
    'pour',
    'avec',
    'dans',
    'sur',
    'une',
    'par',
    'من',
    'في',
    'على',
    'إلى',
    'عن',
    'التي',
    'الذي',
  ]);
  const tokens = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stopWords.has(w));
  return new Set(tokens);
}

function hasOverlap(a: Set<string>, b: Set<string>): boolean {
  for (const token of a) {
    if (b.has(token)) return true;
  }
  return false;
}

export interface AlignmentCheckDimension {
  key: 'objectives-content' | 'sessions-outcomes' | 'activities-practice' | 'assessments-outcomes';
  label: string;
  passed: boolean;
  score: number;
  detail: string;
}

export interface AlignmentCheckResult {
  projectId: number;
  alignmentScore: number;
  validationStatus: ValidationStatus;
  checks: AlignmentCheckDimension[];
  findings: EngineFinding[];
  recommendations: Array<{ area: string; action: string }>;
  counts: {
    objectives: number;
    modules: number;
    sessions: number;
    contents: number;
    activities: number;
    assessments: number;
  };
  checkedAt: string;
  savedReportId: string | null;
}

export async function checkInstructionalAlignment(
  projectId: number,
  ownerId: number,
  options: { saveReport?: boolean } = {},
): Promise<AlignmentCheckResult> {
  await assertProjectOwner(projectId, ownerId);

  const [objectives, modules, sessions, contents, contentSections, activities, assessments] =
    await Promise.all([
      db
        .select()
        .from(schema.learningObjectives)
        .where(
          and(
            eq(schema.learningObjectives.projectId, projectId),
            eq(schema.learningObjectives.ownerId, ownerId),
          ),
        ),
      db
        .select()
        .from(schema.courseModules)
        .where(
          and(
            eq(schema.courseModules.projectId, projectId),
            eq(schema.courseModules.ownerId, ownerId),
          ),
        ),
      db
        .select()
        .from(schema.courseSessions)
        .where(
          and(
            eq(schema.courseSessions.projectId, projectId),
            eq(schema.courseSessions.ownerId, ownerId),
          ),
        ),
      db
        .select()
        .from(schema.learningContents)
        .where(
          and(
            eq(schema.learningContents.projectId, projectId),
            eq(schema.learningContents.ownerId, ownerId),
          ),
        ),
      db
        .select()
        .from(schema.learningContentSections)
        .where(
          and(
            eq(schema.learningContentSections.projectId, projectId),
            eq(schema.learningContentSections.ownerId, ownerId),
          ),
        ),
      db
        .select()
        .from(schema.learningActivities)
        .where(
          and(
            eq(schema.learningActivities.projectId, projectId),
            eq(schema.learningActivities.ownerId, ownerId),
          ),
        ),
      db
        .select()
        .from(schema.assessments)
        .where(
          and(eq(schema.assessments.projectId, projectId), eq(schema.assessments.ownerId, ownerId)),
        ),
    ]);

  const totalContentItems = contents.length + contentSections.length;
  const counts = {
    objectives: objectives.length,
    modules: modules.length,
    sessions: sessions.length,
    contents: totalContentItems,
    activities: activities.length,
    assessments: assessments.length,
  };

  const findings: EngineFinding[] = [];
  const recommendations: Array<{ area: string; action: string }> = [];

  // Precompute keyword corpora
  const contentCorpus = extractKeywords(
    [
      ...contents.map((c) => `${c.title} ${c.contentBody}`),
      ...contentSections.map((c) => `${c.heading} ${c.explanation} ${c.keyTakeaway}`),
      ...sessions.map((s) => `${s.title} ${(s.learningOutcomes ?? []).join(' ')}`),
    ].join(' '),
  );
  const activityCorpus = extractKeywords(
    activities.map((a) => `${a.title} ${a.instructions} ${a.expectedOutput}`).join(' '),
  );
  const assessmentCorpus = extractKeywords(
    assessments.map((a) => `${a.title} ${a.linkedOutcome} ${a.criteria}`).join(' '),
  );

  // Check 1: Objectives addressed by course content
  let objContentScore = 0;
  if (objectives.length === 0) {
    findings.push({
      id: 'align-no-objectives',
      severity: 'high',
      category: 'objectives',
      message: 'No approved learning objectives exist yet.',
      recommendation: 'Define measurable learning objectives before validating alignment.',
    });
    recommendations.push({
      area: 'objectives',
      action: 'Create measurable learning objectives using Revised Bloom verbs.',
    });
  } else if (totalContentItems === 0) {
    objContentScore = 20;
    findings.push({
      id: 'align-no-content',
      severity: 'high',
      category: 'content',
      message: 'Course content has not been added to address the saved objectives.',
      recommendation: 'Add lesson content mapped directly to each learning objective.',
    });
    recommendations.push({
      area: 'content',
      action: 'Author session content covering every saved learning objective.',
    });
  } else {
    const covered = objectives.filter((obj) =>
      hasOverlap(
        extractKeywords(`${obj.actionVerb} ${obj.expectedPerformance} ${obj.statement}`),
        contentCorpus,
      ),
    ).length;
    objContentScore = Math.round((covered / objectives.length) * 100);
    if (covered < objectives.length) {
      findings.push({
        id: 'align-uncovered-objectives-content',
        severity: covered === 0 ? 'high' : 'medium',
        category: 'content',
        message: `${objectives.length - covered} of ${objectives.length} objective(s) lack clear topical coverage in course content.`,
        recommendation: 'Add explanations or examples referencing the uncovered objective concepts.',
      });
      recommendations.push({
        area: 'content',
        action: 'Expand course content to explicitly teach each remaining objective.',
      });
    }
  }

  // Check 2: Sessions support intended outcomes
  let sessionsScore = 0;
  if (sessions.length === 0) {
    findings.push({
      id: 'align-no-sessions',
      severity: 'high',
      category: 'architecture',
      message: 'No course sessions are defined yet.',
      recommendation: 'Build modules and timed sessions in Learning Architect.',
    });
    recommendations.push({
      area: 'architecture',
      action: 'Add modules and sessions with explicit learning outcomes.',
    });
  } else {
    const sessionsWithOutcomes = sessions.filter(
      (s) => Array.isArray(s.learningOutcomes) && s.learningOutcomes.some((o) => o.trim().length > 0),
    ).length;
    sessionsScore = Math.round((sessionsWithOutcomes / sessions.length) * 100);
    if (sessionsWithOutcomes < sessions.length) {
      findings.push({
        id: 'align-sessions-without-outcomes',
        severity: sessionsWithOutcomes === 0 ? 'high' : 'medium',
        category: 'architecture',
        message: `${sessions.length - sessionsWithOutcomes} of ${sessions.length} session(s) do not list learning outcomes.`,
        recommendation: 'Assign specific session-level outcomes aligned with project objectives.',
      });
      recommendations.push({
        area: 'architecture',
        action: 'Document intended learning outcomes on every session.',
      });
    }
  }

  // Check 3: Activities provide practice opportunities
  let activitiesScore = 0;
  if (objectives.length === 0 || activities.length === 0) {
    findings.push({
      id: 'align-no-activities',
      severity: 'high',
      category: 'activities',
      message:
        activities.length === 0
          ? 'No learning activities exist to let learners practice target outcomes.'
          : 'Activities cannot be verified because no learning objectives exist.',
      recommendation: 'Create active practice tasks aligned to each objective.',
    });
    recommendations.push({
      area: 'activities',
      action: 'Add guided practice activities tied to your learning objectives.',
    });
  } else {
    const practiced = objectives.filter((obj) =>
      hasOverlap(
        extractKeywords(`${obj.actionVerb} ${obj.expectedPerformance} ${obj.statement}`),
        activityCorpus,
      ),
    ).length;
    activitiesScore = Math.max(25, Math.round((practiced / objectives.length) * 100));
    if (practiced < objectives.length) {
      findings.push({
        id: 'align-activities-gap',
        severity: 'medium',
        category: 'activities',
        message: `${objectives.length - practiced} of ${objectives.length} objective(s) lack clearly aligned practice activities.`,
        recommendation: 'Ensure learners practice each performance verb before graded assessment.',
      });
      recommendations.push({
        area: 'activities',
        action: 'Include practice exercises or labs for every uncovered objective.',
      });
    }
  }

  // Check 4: Assessments measure intended outcomes
  let assessmentsScore = 0;
  if (objectives.length === 0 || assessments.length === 0) {
    findings.push({
      id: 'align-no-assessments',
      severity: 'high',
      category: 'assessments',
      message:
        assessments.length === 0
          ? 'No assessments have been configured to measure intended outcomes.'
          : 'Assessments cannot be verified because no learning objectives exist.',
      recommendation: 'Add formative and summative assessments linked to specific learning outcomes.',
    });
    recommendations.push({
      area: 'assessments',
      action: 'Configure assessments with clear linked outcomes and grading criteria.',
    });
  } else {
    const assessed = objectives.filter((obj) =>
      hasOverlap(
        extractKeywords(`${obj.actionVerb} ${obj.expectedPerformance} ${obj.statement}`),
        assessmentCorpus,
      ),
    ).length;
    const totalWeight = assessments.reduce((sum, a) => sum + (a.weightPercent || 0), 0);
    const hasLinkedOutcome = assessments.some((a) => (a.linkedOutcome ?? '').trim().length > 0);
    assessmentsScore = Math.round((assessed / objectives.length) * 100);
    if (!hasLinkedOutcome) {
      assessmentsScore = Math.max(0, assessmentsScore - 20);
      findings.push({
        id: 'align-assessment-unlinked',
        severity: 'medium',
        category: 'assessments',
        message: 'Assessments do not explicitly specify a linked learning outcome.',
        recommendation: 'Populate the linked outcome field on each assessment item.',
      });
    }
    if (totalWeight > 0 && totalWeight !== 100) {
      findings.push({
        id: 'align-assessment-weight',
        severity: 'low',
        category: 'assessments',
        message: `Assessment weights currently total ${totalWeight}% instead of 100%.`,
        recommendation: 'Balance assessment weights to sum cleanly to 100% if graded.',
      });
    }
    if (assessed < objectives.length) {
      findings.push({
        id: 'align-assessment-gap',
        severity: assessed === 0 ? 'high' : 'medium',
        category: 'assessments',
        message: `${objectives.length - assessed} of ${objectives.length} objective(s) are not clearly measured by an assessment.`,
        recommendation: 'Verify every learning objective is covered by at least one assessment task.',
      });
    }
  }

  const checks: AlignmentCheckDimension[] = [
    {
      key: 'objectives-content',
      label: 'Objectives addressed by course content',
      passed: objContentScore >= 75,
      score: objContentScore,
      detail: `${counts.objectives} objective(s) checked against ${counts.contents} content item(s).`,
    },
    {
      key: 'sessions-outcomes',
      label: 'Sessions support intended outcomes',
      passed: sessionsScore >= 75,
      score: sessionsScore,
      detail: `${counts.sessions} session(s) across ${counts.modules} module(s).`,
    },
    {
      key: 'activities-practice',
      label: 'Activities provide practice opportunities',
      passed: activitiesScore >= 75,
      score: activitiesScore,
      detail: `${counts.activities} practice activity item(s) checked.`,
    },
    {
      key: 'assessments-outcomes',
      label: 'Assessments measure intended outcomes',
      passed: assessmentsScore >= 75,
      score: assessmentsScore,
      detail: `${counts.assessments} assessment item(s) checked.`,
    },
  ];

  const alignmentScore = Math.round(
    checks.reduce((sum, c) => sum + c.score, 0) / checks.length,
  );
  const hasHighSeverity = findings.some((f) => f.severity === 'high');

  let validationStatus: ValidationStatus = 'unvalidated';
  if (counts.objectives === 0 && counts.sessions === 0) {
    validationStatus = 'unvalidated';
  } else if (hasHighSeverity || alignmentScore < 75) {
    validationStatus = 'needs_review';
  } else {
    validationStatus = 'validated';
  }

  let savedReportId: string | null = null;
  if (options.saveReport) {
    const report = await createQualityReport(projectId, ownerId, {
      alignmentScore,
      findings: findings.map((f) => ({ ...f })),
      recommendations: recommendations.map((r) => ({ ...r })),
    });
    savedReportId = report.id;
  }

  return {
    projectId,
    alignmentScore,
    validationStatus,
    checks,
    findings,
    recommendations,
    counts,
    checkedAt: new Date().toISOString(),
    savedReportId,
  };
}
