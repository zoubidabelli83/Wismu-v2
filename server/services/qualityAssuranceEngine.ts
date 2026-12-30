import { and, asc, desc, eq } from 'drizzle-orm';
import { db, handleDbError, schema } from '../database/client.ts';
import { notFound } from '../utils/errors.ts';
import { evaluateNeedsAnalysis, validateBloomObjective, type EngineLanguage, type ObjectiveDomain } from './instructionalDesignEngine.ts';
import { assertProjectOwner } from './projectService.ts';

export type QaStatus =
  | 'Satisfactory'
  | 'Needs Improvement'
  | 'Missing Information'
  | 'Not Applicable';

export type QaPriority = 'high' | 'medium' | 'low';

export interface QaDimensionResult {
  id: string;
  dimension: string;
  status: QaStatus;
  finding: string;
  explanation: string;
  evidence: string;
  recommendedImprovement: string;
  priority: QaPriority;
  points: number | null; // 100 | 50 | 0 | null (Not Applicable)
}

export interface UnalignedObjectiveItem {
  id: number;
  actionVerb: string;
  statement: string;
}

export interface QaScoreCalculation {
  score: number;
  formula: string;
  scoringScale: {
    Satisfactory: number;
    'Needs Improvement': number;
    'Missing Information': number;
    'Not Applicable': string;
  };
  counts: {
    satisfactory: number;
    needsImprovement: number;
    missingInformation: number;
    notApplicable: number;
    applicable: number;
    total: number;
  };
  totalPointsEarned: number;
  maxPossiblePoints: number;
}

export interface QaAnalysisReport {
  projectId: number;
  projectTitle: string;
  generatedAt: string;
  disclaimer: string;
  scoreCalculation: QaScoreCalculation;
  dimensions: QaDimensionResult[];
  alignmentGaps: {
    objectivesWithoutContent: UnalignedObjectiveItem[];
    objectivesWithoutActivities: UnalignedObjectiveItem[];
    objectivesWithoutAssessments: UnalignedObjectiveItem[];
  };
  pendingDependencies: number;
  savedReportId: string | null;
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'will', 'able',
  'their', 'learners', 'students', 'given', 'using', 'under', 'over', 'when',
  'les', 'des', 'pour', 'avec', 'dans', 'sur', 'une', 'par', 'aux', 'est',
  'من', 'في', 'على', 'إلى', 'عن', 'التي', 'الذي', 'هذا', 'هذه', 'أن',
]);

function extractKeywords(text: string): Set<string> {
  const tokens = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
  return new Set(tokens);
}

function hasKeywordOverlap(a: Set<string>, b: Set<string>): boolean {
  for (const token of a) {
    if (b.has(token)) return true;
  }
  return false;
}

function pointsForStatus(status: QaStatus): number | null {
  if (status === 'Satisfactory') return 100;
  if (status === 'Needs Improvement') return 50;
  if (status === 'Missing Information') return 0;
  return null;
}

function computeScoreCalculation(dimensions: QaDimensionResult[]): QaScoreCalculation {
  let satisfactory = 0;
  let needsImprovement = 0;
  let missingInformation = 0;
  let notApplicable = 0;
  let totalPointsEarned = 0;

  for (const dim of dimensions) {
    if (dim.status === 'Satisfactory') {
      satisfactory += 1;
      totalPointsEarned += 100;
    } else if (dim.status === 'Needs Improvement') {
      needsImprovement += 1;
      totalPointsEarned += 50;
    } else if (dim.status === 'Missing Information') {
      missingInformation += 1;
    } else {
      notApplicable += 1;
    }
  }

  const applicable = satisfactory + needsImprovement + missingInformation;
  const maxPossiblePoints = applicable * 100;
  const score = applicable === 0 ? 0 : Math.round(totalPointsEarned / applicable);

  return {
    score,
    formula:
      'Quality Score = Round(Sum of applicable dimension points ÷ Count of applicable dimensions). Not Applicable dimensions are excluded from the denominator.',
    scoringScale: {
      Satisfactory: 100,
      'Needs Improvement': 50,
      'Missing Information': 0,
      'Not Applicable': 'Excluded from denominator',
    },
    counts: {
      satisfactory,
      needsImprovement,
      missingInformation,
      notApplicable,
      applicable,
      total: dimensions.length,
    },
    totalPointsEarned,
    maxPossiblePoints,
  };
}

const NON_ACCREDITATION_DISCLAIMER =
  'This report reflects deterministic structural and pedagogical coherence checks computed strictly from saved project records. It does not represent accreditation, certification, regulatory approval, or an AI confidence score.';

export async function analyzeProjectQuality(
  projectId: number,
  ownerId: number,
  options: { saveReport?: boolean } = {},
): Promise<QaAnalysisReport> {
  const project = await assertProjectOwner(projectId, ownerId);
  const lang = (['en', 'fr', 'ar'].includes(project.instructionLanguage)
    ? project.instructionLanguage
    : 'en') as EngineLanguage;

  const [
    needsRows,
    objectives,
    modules,
    sessions,
    contents,
    contentSections,
    activities,
    assessments,
    methodologyRows,
    resources,
    dependencyEntries,
  ] = await Promise.all([
    db.select().from(schema.needsAnalyses).where(and(eq(schema.needsAnalyses.projectId, projectId), eq(schema.needsAnalyses.ownerId, ownerId))).limit(1),
    db.select().from(schema.learningObjectives).where(and(eq(schema.learningObjectives.projectId, projectId), eq(schema.learningObjectives.ownerId, ownerId))).orderBy(asc(schema.learningObjectives.sortOrder), asc(schema.learningObjectives.id)),
    db.select().from(schema.courseModules).where(and(eq(schema.courseModules.projectId, projectId), eq(schema.courseModules.ownerId, ownerId))).orderBy(asc(schema.courseModules.sequenceOrder)),
    db.select().from(schema.courseSessions).where(and(eq(schema.courseSessions.projectId, projectId), eq(schema.courseSessions.ownerId, ownerId))).orderBy(asc(schema.courseSessions.sequenceOrder)),
    db.select().from(schema.learningContents).where(and(eq(schema.learningContents.projectId, projectId), eq(schema.learningContents.ownerId, ownerId))),
    db.select().from(schema.learningContentSections).where(and(eq(schema.learningContentSections.projectId, projectId), eq(schema.learningContentSections.ownerId, ownerId))),
    db.select().from(schema.learningActivities).where(and(eq(schema.learningActivities.projectId, projectId), eq(schema.learningActivities.ownerId, ownerId))),
    db.select().from(schema.assessments).where(and(eq(schema.assessments.projectId, projectId), eq(schema.assessments.ownerId, ownerId))),
    db.select().from(schema.instructionalMethodologies).where(and(eq(schema.instructionalMethodologies.projectId, projectId), eq(schema.instructionalMethodologies.ownerId, ownerId))).limit(1),
    db.select().from(schema.learningResources).where(and(eq(schema.learningResources.projectId, projectId), eq(schema.learningResources.ownerId, ownerId))),
    db.select().from(schema.improvementEntries).where(and(eq(schema.improvementEntries.projectId, projectId), eq(schema.improvementEntries.ownerId, ownerId), eq(schema.improvementEntries.source, 'qa-dependency'), eq(schema.improvementEntries.status, 'planned'))),
  ]);

  const needs = needsRows[0] ?? null;
  const needsMeta = (project.needsAnalysisData ?? {}) as Record<string, unknown>;
  const methodology = methodologyRows[0] ?? null;
  const totalContentItems = contents.length + contentSections.length;

  const contentCorpus = extractKeywords([
    ...contents.map((c) => `${c.title} ${c.contentBody}`),
    ...contentSections.map((c) => `${c.heading} ${c.explanation} ${c.keyTakeaway}`),
    ...resources.map((r) => `${r.title} ${r.content}`),
    ...sessions.map((s) => `${s.title} ${(s.learningOutcomes ?? []).join(' ')}`),
  ].join(' '));
  const activityCorpus = extractKeywords(
    activities.map((a) => `${a.title} ${a.instructions} ${a.expectedOutput}`).join(' '),
  );
  const assessmentCorpus = extractKeywords(
    assessments.map((a) => `${a.title} ${a.linkedOutcome} ${a.criteria} ${a.instructions}`).join(' '),
  );
  const subjectKeywords = extractKeywords(`${project.title} ${project.subject} ${project.description}`);

  // Compute alignment gaps per objective
  const objectivesWithoutContent: UnalignedObjectiveItem[] = [];
  const objectivesWithoutActivities: UnalignedObjectiveItem[] = [];
  const objectivesWithoutAssessments: UnalignedObjectiveItem[] = [];

  for (const obj of objectives) {
    const objKeys = extractKeywords(`${obj.actionVerb} ${obj.expectedPerformance} ${obj.statement}`);
    const ref: UnalignedObjectiveItem = {
      id: obj.id,
      actionVerb: obj.actionVerb,
      statement: obj.statement || `${obj.actionVerb} ${obj.expectedPerformance}`,
    };
    if (totalContentItems + resources.length === 0 || !hasKeywordOverlap(objKeys, contentCorpus)) {
      objectivesWithoutContent.push(ref);
    }
    if (activities.length === 0 || !hasKeywordOverlap(objKeys, activityCorpus)) {
      objectivesWithoutActivities.push(ref);
    }
    if (assessments.length === 0 || !hasKeywordOverlap(objKeys, assessmentCorpus)) {
      objectivesWithoutAssessments.push(ref);
    }
  }

  const dimensions: QaDimensionResult[] = [];
  const pushDim = (
    id: string,
    dimension: string,
    status: QaStatus,
    finding: string,
    explanation: string,
    evidence: string,
    recommendedImprovement: string,
    priority: QaPriority,
  ) => {
    dimensions.push({
      id,
      dimension,
      status,
      finding,
      explanation,
      evidence,
      recommendedImprovement,
      priority,
      points: pointsForStatus(status),
    });
  };

  // 1. Needs-analysis completeness
  if (!needs) {
    pushDim(
      'needs-analysis-completeness',
      'Needs-analysis completeness',
      'Missing Information',
      'No needs analysis record has been saved for this project.',
      'A complete needs analysis anchors objectives, pacing, and learner support in real evidence.',
      '0 saved needs_analyses records.',
      'Complete and save the Needs Analysis studio fields including learner profile, prior knowledge, gaps, constraints, and resources.',
      'high',
    );
  } else {
    const needsEval = evaluateNeedsAnalysis({
      learnerProfile: needs.learnerProfile,
      priorKnowledge: needs.priorKnowledge,
      learningGaps: needs.learningGaps,
      requiredCompetencies: String(needsMeta.requiredCompetencies ?? ''),
      learningContext: needs.learningContext,
      constraints: needs.constraints,
      availableResources: needs.availableResources,
    });
    const status: QaStatus =
      needsEval.status === 'ready' ? 'Satisfactory' : 'Needs Improvement';
    pushDim(
      'needs-analysis-completeness',
      'Needs-analysis completeness',
      status,
      `Needs analysis completeness is ${needsEval.completenessScore}%.`,
      needsEval.gapCompetencyAligned
        ? 'Learning gaps and required competencies are both documented.'
        : 'Learning gaps and required competencies are not yet fully linked.',
      `Missing: ${needsEval.missingFields.length > 0 ? needsEval.missingFields.join(', ') : 'none'}. Brief: ${needsEval.weakFields.length > 0 ? needsEval.weakFields.join(', ') : 'none'}.`,
      needsEval.recommendations[0] ?? 'Maintain periodic updates as learner cohorts change.',
      status === 'Satisfactory' ? 'low' : 'medium',
    );
  }

  // 2. Learning objective clarity
  if (objectives.length === 0) {
    pushDim(
      'objective-clarity',
      'Learning objective clarity',
      'Missing Information',
      'No approved learning objectives are saved.',
      'Course design requires clear, unambiguous statements of expected learner outcomes.',
      '0 saved learning objectives.',
      'Add at least one complete learning objective with action verb, performance, and conditions.',
      'high',
    );
  } else {
    const incompleteClarity = objectives.filter(
      (o) => !o.actionVerb.trim() || o.expectedPerformance.trim().length < 10 || !o.conditions.trim(),
    );
    const status: QaStatus = incompleteClarity.length === 0 ? 'Satisfactory' : 'Needs Improvement';
    pushDim(
      'objective-clarity',
      'Learning objective clarity',
      status,
      incompleteClarity.length === 0
        ? `All ${objectives.length} objective(s) specify action, performance, and conditions.`
        : `${incompleteClarity.length} of ${objectives.length} objective(s) lack clear performance detail or conditions.`,
      'Clear objectives tell learners and evaluators exactly what must be demonstrated and under what context.',
      `Checked ${objectives.length} saved objectives; ${incompleteClarity.length} flagged.`,
      incompleteClarity.length === 0
        ? 'Keep statements concise and learner-centered.'
        : 'Specify missing conditions or sharpen the expected performance clause.',
      status === 'Satisfactory' ? 'low' : 'high',
    );
  }

  // 3. Objective measurability (Revised Bloom + vague-verb guard)
  if (objectives.length === 0) {
    pushDim(
      'objective-measurability',
      'Objective measurability',
      'Missing Information',
      'Cannot assess measurability without saved objectives.',
      'Revised Bloom taxonomy checks require concrete observable verbs and success criteria.',
      '0 saved objectives.',
      'Create objectives using observable Bloom action verbs (avoid understand/know/learn).',
      'high',
    );
  } else {
    const validations = objectives.map((o) =>
      validateBloomObjective({
        actionVerb: o.actionVerb,
        expectedPerformance: o.expectedPerformance,
        domain: (o.domain as ObjectiveDomain) ?? 'cognitive',
        conditions: o.conditions,
        criteriaForSuccess: o.criteriaForSuccess,
        language: lang,
      }),
    );
    const vagueCount = validations.filter((v) => v.hasVagueVerb).length;
    const unmeasurableCount = validations.filter((v) => !v.isMeasurable).length;
    const status: QaStatus =
      vagueCount === 0 && unmeasurableCount === 0 ? 'Satisfactory' : 'Needs Improvement';
    pushDim(
      'objective-measurability',
      'Objective measurability',
      status,
      status === 'Satisfactory'
        ? `All ${objectives.length} objective(s) pass Revised Bloom measurability checks.`
        : `${unmeasurableCount} objective(s) are not yet measurable (${vagueCount} use vague verbs).`,
      'Observable verbs and explicit success criteria allow objective assessment.',
      `Vague verbs found: ${vagueCount}. Missing success criteria or brief performance: ${unmeasurableCount}.`,
      status === 'Satisfactory'
        ? 'Maintain a balanced spread across Bloom levels matching course difficulty.'
        : 'Replace vague verbs with observable alternatives and add explicit success criteria.',
      vagueCount > 0 ? 'high' : status === 'Satisfactory' ? 'low' : 'medium',
    );
  }

  // 4. Course structure coherence
  if (modules.length === 0) {
    pushDim(
      'course-structure-coherence',
      'Course structure coherence',
      'Missing Information',
      'No course modules exist yet.',
      'A coherent architecture organizes content into sequenced modules and timed sessions.',
      '0 modules, 0 sessions.',
      'Create modules and break them down into timed sessions with outcomes.',
      'high',
    );
  } else {
    const sessionsByModule = new Map<string, number>();
    for (const s of sessions) {
      sessionsByModule.set(s.moduleId, (sessionsByModule.get(s.moduleId) ?? 0) + 1);
    }
    const emptyModules = modules.filter((m) => (sessionsByModule.get(m.id) ?? 0) === 0);
    const sessionsMissingDuration = sessions.filter((s) => !s.durationMinutes || s.durationMinutes <= 0);
    const status: QaStatus =
      emptyModules.length === 0 && sessions.length > 0 && sessionsMissingDuration.length === 0
        ? 'Satisfactory'
        : 'Needs Improvement';
    pushDim(
      'course-structure-coherence',
      'Course structure coherence',
      status,
      status === 'Satisfactory'
        ? `${modules.length} module(s) and ${sessions.length} timed session(s) are coherently structured.`
        : `Structural gaps found: ${emptyModules.length} empty module(s), ${sessionsMissingDuration.length} session(s) without duration.`,
      'Empty modules or missing durations hinder learner pacing and facilitator planning.',
      `${modules.length} module(s), ${sessions.length} session(s), total ${sessions.reduce((s, r) => s + (r.durationMinutes || 0), 0)} min.`,
      status === 'Satisfactory'
        ? 'Periodically verify total planned time against delivery calendar.'
        : 'Populate every module with timed sessions.',
      emptyModules.length > 0 ? 'high' : 'medium',
    );
  }

  // 5. Content relevance
  if (totalContentItems === 0 && resources.length === 0) {
    pushDim(
      'content-relevance',
      'Content relevance',
      'Missing Information',
      'No teaching content or learning resources are saved.',
      'Content must directly support the stated subject and learner transformation.',
      '0 content items, 0 saved resources.',
      'Add session content or approved generated resources linked to your course objectives.',
      'high',
    );
  } else {
    const alignedToSubject =
      subjectKeywords.size === 0 || hasKeywordOverlap(subjectKeywords, contentCorpus);
    const status: QaStatus = alignedToSubject ? 'Satisfactory' : 'Needs Improvement';
    pushDim(
      'content-relevance',
      'Content relevance',
      status,
      alignedToSubject
        ? 'Saved content aligns topically with the project subject.'
        : 'Weak lexical overlap detected between saved content and project subject/description.',
      'Course readings, notes, and examples should visibly reinforce the core discipline.',
      `${totalContentItems} content item(s), ${resources.length} approved resource(s).`,
      alignedToSubject
        ? 'Continue checking factual accuracy and up-to-date examples.'
        : 'Verify content headings and body text explicitly reflect the target subject concepts.',
      alignedToSubject ? 'low' : 'medium',
    );
  }

  // 6. Instructional sequencing
  if (sessions.length < 2) {
    pushDim(
      'instructional-sequencing',
      'Instructional sequencing',
      sessions.length === 0 ? 'Missing Information' : 'Not Applicable',
      sessions.length === 0
        ? 'No sessions exist to evaluate sequencing.'
        : 'Single-session project: multi-session progression is not applicable.',
      'Sequencing reviews require at least two ordered sessions to verify logical progression.',
      `${sessions.length} session(s) recorded.`,
      sessions.length === 0
        ? 'Add sequenced sessions across your modules.'
        : 'Within a single session, ensure opener -> instruction -> practice -> closure flow.',
      sessions.length === 0 ? 'medium' : 'low',
    );
  } else {
    const outcomesPopulated = sessions.filter(
      (s) => Array.isArray(s.learningOutcomes) && s.learningOutcomes.some((o) => o.trim()),
    ).length;
    const status: QaStatus = outcomesPopulated === sessions.length ? 'Satisfactory' : 'Needs Improvement';
    pushDim(
      'instructional-sequencing',
      'Instructional sequencing',
      status,
      status === 'Satisfactory'
        ? `All ${sessions.length} sequenced sessions carry explicit outcomes.`
        : `${sessions.length - outcomesPopulated} of ${sessions.length} session(s) are missing outcomes needed to verify progression.`,
      'Explicit session outcomes let reviewers trace scaffolding from foundational to applied skills.',
      `${outcomesPopulated}/${sessions.length} sessions have documented learning outcomes.`,
      status === 'Satisfactory'
        ? 'Confirm prerequisite topics appear before complex application tasks.'
        : 'Add learning outcomes to each session in sequence order.',
      status === 'Satisfactory' ? 'low' : 'medium',
    );
  }

  // 7. Objective-content alignment
  if (objectives.length === 0 || (totalContentItems === 0 && resources.length === 0)) {
    pushDim(
      'objective-content-alignment',
      'Objective-content alignment',
      'Missing Information',
      'Objectives or teaching content are missing.',
      'Every approved objective must be explicitly taught through course content or resources.',
      `${objectives.length} objective(s), ${totalContentItems + resources.length} content/resource item(s).`,
      'Add teaching content directly addressing each learning objective.',
      'high',
    );
  } else {
    const gapCount = objectivesWithoutContent.length;
    const status: QaStatus = gapCount === 0 ? 'Satisfactory' : 'Needs Improvement';
    pushDim(
      'objective-content-alignment',
      'Objective-content alignment',
      status,
      gapCount === 0
        ? 'All approved objectives have related teaching content.'
        : `${gapCount} objective(s) lack related teaching content.`,
      'Uncovered objectives leave learners without instructional scaffolding prior to practice or grading.',
      gapCount === 0
        ? `${objectives.length}/${objectives.length} objectives matched.`
        : `Unmatched: ${objectivesWithoutContent.map((o) => o.actionVerb).join(', ')}.`,
      gapCount === 0
        ? 'Maintain links when revising objectives.'
        : 'Author content or resources covering the flagged objective(s).',
      gapCount === 0 ? 'low' : 'high',
    );
  }

  // 8. Objective-activity alignment
  if (objectives.length === 0 || activities.length === 0) {
    pushDim(
      'objective-activity-alignment',
      'Objective-activity alignment',
      'Missing Information',
      'Objectives or learning activities are missing.',
      'Learners need guided practice aligned with each objective before assessment.',
      `${objectives.length} objective(s), ${activities.length} activity item(s).`,
      'Add practice activities targeting each approved objective.',
      'high',
    );
  } else {
    const gapCount = objectivesWithoutActivities.length;
    const status: QaStatus = gapCount === 0 ? 'Satisfactory' : 'Needs Improvement';
    pushDim(
      'objective-activity-alignment',
      'Objective-activity alignment',
      status,
      gapCount === 0
        ? 'All approved objectives have aligned practice activities.'
        : `${gapCount} objective(s) have no clearly linked practice activity.`,
      'Active practice turns conceptual understanding into observable competency.',
      `${objectives.length - gapCount}/${objectives.length} objectives matched against ${activities.length} activity item(s).`,
      gapCount === 0
        ? 'Review timing so learners have adequate practice duration.'
        : 'Add hands-on tasks or exercises addressing the uncovered objectives.',
      gapCount === 0 ? 'low' : 'high',
    );
  }

  // 9. Objective-assessment alignment
  if (objectives.length === 0 || assessments.length === 0) {
    pushDim(
      'objective-assessment-alignment',
      'Objective-assessment alignment',
      'Missing Information',
      'Objectives or assessments are missing.',
      'Constructive alignment requires every objective to be measured by an explicit assessment.',
      `${objectives.length} objective(s), ${assessments.length} assessment(s).`,
      'Configure assessments linked to every approved objective.',
      'high',
    );
  } else {
    const gapCount = objectivesWithoutAssessments.length;
    const status: QaStatus = gapCount === 0 ? 'Satisfactory' : 'Needs Improvement';
    pushDim(
      'objective-assessment-alignment',
      'Objective-assessment alignment',
      status,
      gapCount === 0
        ? 'All approved objectives are measured by at least one assessment.'
        : `${gapCount} objective(s) have no corresponding assessment.`,
      'Unassessed objectives leave mastery unverified.',
      `${objectives.length - gapCount}/${objectives.length} objectives matched against ${assessments.length} assessment(s).`,
      gapCount === 0
        ? 'Verify assessment difficulty matches each objective Bloom level.'
        : 'Add or update assessment tasks to cover the unassessed objectives.',
      gapCount === 0 ? 'low' : 'high',
    );
  }

  // 10. Assessment quality
  if (assessments.length === 0) {
    pushDim(
      'assessment-quality',
      'Assessment quality',
      'Missing Information',
      'No assessments are recorded.',
      'High-quality assessments specify clear criteria, linked outcomes, and balanced weighting.',
      '0 assessments.',
      'Create diagnostic, formative, or summative assessments with grading criteria.',
      'high',
    );
  } else {
    const missingCriteria = assessments.filter((a) => !a.criteria.trim());
    const missingLink = assessments.filter((a) => !a.linkedOutcome.trim());
    const totalWeight = assessments.reduce((sum, a) => sum + (a.weightPercent || 0), 0);
    const weightIssue = totalWeight > 0 && totalWeight !== 100;
    const status: QaStatus =
      missingCriteria.length === 0 && missingLink.length === 0 && !weightIssue
        ? 'Satisfactory'
        : 'Needs Improvement';
    pushDim(
      'assessment-quality',
      'Assessment quality',
      status,
      status === 'Satisfactory'
        ? 'Assessments include criteria, linked outcomes, and balanced weights.'
        : `Issues found: ${missingCriteria.length} missing criteria, ${missingLink.length} unlinked, weight total ${totalWeight}%.`,
      'Transparent criteria and valid weighting support fair, consistent evaluation.',
      `${assessments.length} assessment(s), total weight ${totalWeight}%.`,
      status === 'Satisfactory'
        ? 'Consider adding a rubric for complex performance tasks.'
        : 'Complete missing criteria/linked outcomes and balance weights to sum to 100%.',
      missingCriteria.length > 0 ? 'high' : 'medium',
    );
  }

  // 11. Learner engagement
  const selectedMethods = methodology?.selectedMethods ?? [];
  const activeMethods = selectedMethods.filter((m) =>
    ['active-learning', 'problem-based', 'case-based', 'inquiry', 'collaborative', 'experiential', 'flipped'].includes(m),
  );
  if (activities.length === 0 && selectedMethods.length === 0) {
    pushDim(
      'learner-engagement',
      'Learner engagement',
      'Missing Information',
      'No activities or instructional methods have been selected yet.',
      'Engagement depends on active strategies rather than passive content delivery.',
      '0 activities, 0 methodology selections.',
      'Select active instructional methods and add participatory learner activities.',
      'medium',
    );
  } else {
    const status: QaStatus =
      activeMethods.length > 0 || activities.length >= 1 ? 'Satisfactory' : 'Needs Improvement';
    pushDim(
      'learner-engagement',
      'Learner engagement',
      status,
      status === 'Satisfactory'
        ? 'Active learning evidence is present via methods or participatory activities.'
        : 'Selected approach appears largely passive with no interactive tasks.',
      'Active processing deepens retention and motivation.',
      `${activeMethods.length} active method(s), ${activities.length} activity item(s).`,
      status === 'Satisfactory'
        ? 'Balance instructor explanation with short check-ins or peer dialogue.'
        : 'Incorporate collaborative, case-based, or problem-solving activities.',
      status === 'Satisfactory' ? 'low' : 'medium',
    );
  }

  // 12. Accessibility and inclusion
  const inclusionText = [
    needs?.learnerProfile ?? '',
    needs?.constraints ?? '',
    methodology?.contextConstraints ?? '',
    methodology?.rationale ?? '',
    project.learningConstraints ?? '',
  ].join(' ').toLowerCase();
  const hasInclusionEvidence =
    /(accessib|inclu|udl|universal design|divers|accommodat|caption|multimodal|bilingual|heterogen|إتاحة|وصول|شمول|تنوع)/i.test(
      inclusionText,
    );
  if (!needs && !methodology) {
    pushDim(
      'accessibility-inclusion',
      'Accessibility and inclusion',
      'Missing Information',
      'Needs analysis and methodology notes are not yet recorded.',
      'Inclusion requires planning for diverse backgrounds, pacing, language, and accessibility.',
      'No learner profile or methodology context available.',
      'Document accessibility considerations, UDL options, or language support in Needs Analysis or Methodology.',
      'medium',
    );
  } else {
    pushDim(
      'accessibility-inclusion',
      'Accessibility and inclusion',
      hasInclusionEvidence ? 'Satisfactory' : 'Needs Improvement',
      hasInclusionEvidence
        ? 'Accessibility or learner inclusion considerations are explicitly noted.'
        : 'No explicit accessibility or UDL considerations were found in saved records.',
      'Designing multiple means of representation and engagement removes avoidable barriers.',
      hasInclusionEvidence
        ? 'Inclusion signals detected in project learner profile/constraints/methodology.'
        : 'Reviewed needs analysis, constraints, and methodology text; no explicit inclusion markers found.',
      hasInclusionEvidence
        ? 'Verify exported handouts and slides maintain readable contrast and clear headings.'
        : 'Add explicit accessibility accommodations, captioning, or flexible representation notes.',
      hasInclusionEvidence ? 'low' : 'medium',
    );
  }

  // 13. Practical application
  const hasPracticalEvidence =
    activities.some((a) => a.expectedOutput.trim().length >= 5) ||
    resources.some((r) =>
      ['case-study', 'practical-exercise', 'problem-solving-task', 'worksheet', 'classroom-activity'].includes(
        r.resourceType,
      ),
    );
  if (activities.length === 0 && resources.length === 0) {
    pushDim(
      'practical-application',
      'Practical application',
      'Missing Information',
      'No applied activities or practical resources exist yet.',
      'Real-world scenarios and concrete outputs help learners transfer knowledge to practice.',
      '0 activities, 0 resources.',
      'Add practical exercises, case studies, or activities with defined learner outputs.',
      'medium',
    );
  } else {
    pushDim(
      'practical-application',
      'Practical application',
      hasPracticalEvidence ? 'Satisfactory' : 'Needs Improvement',
      hasPracticalEvidence
        ? 'Practical application tasks or expected learner outputs are documented.'
        : 'Activities exist, but expected outputs or applied resources are unspecified.',
      'Concrete deliverables strengthen transfer from theory to performance.',
      `${activities.filter((a) => a.expectedOutput.trim()).length}/${activities.length} activities define an expected output; ${resources.length} resource(s).`,
      hasPracticalEvidence
        ? 'Keep examples realistic and clearly labeled when illustrative.'
        : 'Define concrete expected outputs for activities or add a case study/exercise.',
      hasPracticalEvidence ? 'low' : 'medium',
    );
  }

  // 14. Language and consistency
  const hasTitleAndSubject = project.title.trim().length >= 3 && project.subject.trim().length >= 2;
  const mismatchedResources = resources.filter((r) => r.language !== project.instructionLanguage);
  const untitledModules = modules.filter((m) => m.title.trim().length < 3);
  const status14: QaStatus =
    hasTitleAndSubject && mismatchedResources.length === 0 && untitledModules.length === 0
      ? 'Satisfactory'
      : 'Needs Improvement';
  pushDim(
    'language-consistency',
    'Language and consistency',
    status14,
    status14 === 'Satisfactory'
      ? `Project metadata and ${resources.length} resource(s) are consistent with language "${project.instructionLanguage.toUpperCase()}".`
      : `Consistency issues: ${mismatchedResources.length} resource(s) use a different language than "${project.instructionLanguage.toUpperCase()}"; ${untitledModules.length} brief/untitled module(s).`,
    'Uniform language and clear naming lower cognitive load for learners and facilitators.',
    `Instruction language: ${project.instructionLanguage}. Resources checked: ${resources.length}.`,
    status14 === 'Satisfactory'
      ? 'Keep glossary terms consistent across sessions and assessments.'
      : 'Align resource languages intentionally or note bilingual intent explicitly.',
    status14 === 'Satisfactory' ? 'low' : 'medium',
  );

  const scoreCalculation = computeScoreCalculation(dimensions);
  let savedReportId: string | null = null;

  if (options.saveReport) {
    const [saved] = await db
      .insert(schema.qualityReports)
      .values({
        projectId,
        ownerId,
        alignmentScore: scoreCalculation.score,
        findings: dimensions.map((d) => ({
          id: d.id,
          dimension: d.dimension,
          status: d.status,
          finding: d.finding,
          explanation: d.explanation,
          evidence: d.evidence,
          priority: d.priority,
          points: d.points,
        })),
        recommendations: [
          {
            type: 'score-calculation',
            ...scoreCalculation,
            disclaimer: NON_ACCREDITATION_DISCLAIMER,
            alignmentGaps: {
              objectivesWithoutContent,
              objectivesWithoutActivities,
              objectivesWithoutAssessments,
            },
          },
          ...dimensions
            .filter((d) => d.status !== 'Satisfactory' && d.status !== 'Not Applicable')
            .map((d) => ({
              dimensionId: d.id,
              dimension: d.dimension,
              priority: d.priority,
              recommendedImprovement: d.recommendedImprovement,
            })),
        ],
      })
      .returning({ id: schema.qualityReports.id });

    savedReportId = saved?.id ?? null;
  }

  return {
    projectId,
    projectTitle: project.title,
    generatedAt: new Date().toISOString(),
    disclaimer: NON_ACCREDITATION_DISCLAIMER,
    scoreCalculation,
    dimensions,
    alignmentGaps: {
      objectivesWithoutContent,
      objectivesWithoutActivities,
      objectivesWithoutAssessments,
    },
    pendingDependencies: dependencyEntries.length,
    savedReportId,
  };
}

// =============================================================================
// DEPENDENCY TRACKING (Never auto-modifies related records!)
// =============================================================================

export async function recordObjectiveChangeDependencies(params: {
  projectId: number;
  ownerId: number;
  objectiveId: number;
  previousText: string;
  updatedText: string;
  sessionId?: string | null;
}): Promise<number> {
  const prevKeys = extractKeywords(params.previousText);
  const newKeys = extractKeywords(params.updatedText);
  const combinedKeys = new Set([...prevKeys, ...newKeys]);

  const [sessions, activities, assessments] = await Promise.all([
    db.select().from(schema.courseSessions).where(and(eq(schema.courseSessions.projectId, params.projectId), eq(schema.courseSessions.ownerId, params.ownerId))),
    db.select().from(schema.learningActivities).where(and(eq(schema.learningActivities.projectId, params.projectId), eq(schema.learningActivities.ownerId, params.ownerId))),
    db.select().from(schema.assessments).where(and(eq(schema.assessments.projectId, params.projectId), eq(schema.assessments.ownerId, params.ownerId))),
  ]);

  const flagged: Array<{ targetArea: string; title: string; observation: string }> = [];

  for (const s of sessions) {
    const textKeys = extractKeywords(`${s.title} ${(s.learningOutcomes ?? []).join(' ')}`);
    if (s.id === params.sessionId || hasKeywordOverlap(combinedKeys, textKeys)) {
      flagged.push({
        targetArea: `session:${s.id}`,
        title: `Review session: ${s.title}`,
        observation: `Linked approved objective #${params.objectiveId} was updated. Verify session outcomes and content still align.`,
      });
    }
  }

  for (const a of activities) {
    const textKeys = extractKeywords(`${a.title} ${a.instructions} ${a.expectedOutput}`);
    if ((params.sessionId && a.sessionId === params.sessionId) || hasKeywordOverlap(combinedKeys, textKeys)) {
      flagged.push({
        targetArea: `activity:${a.id}`,
        title: `Review activity: ${a.title}`,
        observation: `Linked approved objective #${params.objectiveId} was updated. Verify practice instructions and expected output still align.`,
      });
    }
  }

  for (const asmt of assessments) {
    const textKeys = extractKeywords(`${asmt.title} ${asmt.linkedOutcome} ${asmt.criteria}`);
    if ((params.sessionId && asmt.sessionId === params.sessionId) || hasKeywordOverlap(combinedKeys, textKeys)) {
      flagged.push({
        targetArea: `assessment:${asmt.id}`,
        title: `Review assessment: ${asmt.title}`,
        observation: `Linked approved objective #${params.objectiveId} was updated. Verify assessment criteria and linked outcome still measure it.`,
      });
    }
  }

  for (const item of flagged) {
    await db.insert(schema.improvementEntries).values({
      projectId: params.projectId,
      ownerId: params.ownerId,
      entryType: 'feedback',
      source: 'qa-dependency',
      title: item.title,
      targetArea: item.targetArea,
      priority: 'high',
      status: 'planned',
      observation: item.observation,
      reflection: `Objective changed from "${params.previousText.slice(0, 140)}" to "${params.updatedText.slice(0, 140)}".`,
      decision: '',
    });
  }

  return flagged.length;
}

export async function listDependencyAlerts(projectId: number, ownerId: number) {
  await assertProjectOwner(projectId, ownerId);
  try {
    return await db
      .select()
      .from(schema.improvementEntries)
      .where(
        and(
          eq(schema.improvementEntries.projectId, projectId),
          eq(schema.improvementEntries.ownerId, ownerId),
          eq(schema.improvementEntries.source, 'qa-dependency'),
        ),
      )
      .orderBy(desc(schema.improvementEntries.createdAt));
  } catch (err) {
    handleDbError('qualityAssuranceEngine.listDependencyAlerts', err);
  }
}

export async function resolveDependencyAlert(
  projectId: number,
  entryId: number,
  ownerId: number,
  input: { status: 'completed' | 'in-progress' | 'dismissed'; decision?: string },
) {
  await assertProjectOwner(projectId, ownerId);
  const [updated] = await db
    .update(schema.improvementEntries)
    .set({
      status: input.status,
      ...(input.decision !== undefined ? { decision: input.decision } : {}),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(schema.improvementEntries.id, entryId),
        eq(schema.improvementEntries.projectId, projectId),
        eq(schema.improvementEntries.ownerId, ownerId),
        eq(schema.improvementEntries.source, 'qa-dependency'),
      ),
    )
    .returning();

  if (!updated) throw notFound('Dependency review item not found.');
  return updated;
}

export function formatQualityReportExport(params: {
  report: typeof schema.qualityReports.$inferSelect;
  format: 'md' | 'txt' | 'json';
}): { filename: string; mimeType: string; body: string } {
  const shortId = params.report.id.slice(0, 8);
  const filename = `wismu-qa-report-${params.report.projectId}-${shortId}.${params.format}`;

  if (params.format === 'json') {
    return {
      filename,
      mimeType: 'application/json; charset=utf-8',
      body: JSON.stringify(
        {
          id: params.report.id,
          projectId: params.report.projectId,
          qualityScore: params.report.alignmentScore,
          disclaimer: NON_ACCREDITATION_DISCLAIMER,
          findings: params.report.findings,
          recommendations: params.report.recommendations,
          createdAt: params.report.createdAt,
        },
        null,
        2,
      ),
    };
  }

  const lines: string[] = [
    `# WISMU Pedagogical Quality Assurance Report`,
    `Project ID: ${params.report.projectId} | Quality Score: ${params.report.alignmentScore}%`,
    `Generated: ${new Date(params.report.createdAt).toISOString()}`,
    '',
    `> ${NON_ACCREDITATION_DISCLAIMER}`,
    '',
    '## Review Dimensions',
    '',
  ];

  for (const item of params.report.findings ?? []) {
    const f = item as Record<string, unknown>;
    lines.push(
      `### ${String(f.dimension ?? 'Dimension')} — [${String(f.status ?? '')}] (Priority: ${String(f.priority ?? '')})`,
      `- Finding: ${String(f.finding ?? '')}`,
      `- Explanation: ${String(f.explanation ?? '')}`,
      `- Evidence: ${String(f.evidence ?? '')}`,
      '',
    );
  }

  const body =
    params.format === 'txt'
      ? lines.join('\n').replace(/^#{1,6}\s+/gm, '')
      : lines.join('\n');

  return {
    filename,
    mimeType:
      params.format === 'txt'
        ? 'text/plain; charset=utf-8'
        : 'text/markdown; charset=utf-8',
    body,
  };
}
