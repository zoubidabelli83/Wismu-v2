import { and, desc, eq, max } from 'drizzle-orm';
import { z } from 'zod';
import { db, handleDbError, schema } from '../database/client.ts';
import { AppError, badRequest, notFound } from '../utils/errors.ts';
import { AIContextBuilder } from './ai/AIContextBuilder.ts';
import { AIUsageManager } from './ai/AIUsageManager.ts';
import { GeminiClient } from './ai/GeminiClient.ts';
import { assertProjectOwner } from './projectService.ts';
import {
  createResource,
  getResourceById,
  updateResource,
  type ResourceRecord,
} from './resourceService.ts';
import { deleteFileMetadata } from './fileService.ts';
import { storeGeneratedResourceFile } from './resourceStorageService.ts';

export const RESOURCE_TYPES = [
  'lesson-plan',
  'teaching-notes',
  'learner-workbook',
  'course-outline',
  'presentation-slides',
  'worksheet',
  'classroom-activity',
  'practical-exercise',
  'case-study',
  'problem-solving-task',
  'quiz',
  'examination',
  'assessment-rubric',
  'trainer-guide',
  'student-handout',
] as const;

export type LearningResourceType = (typeof RESOURCE_TYPES)[number];

export interface ResourceTypeCatalogItem {
  id: LearningResourceType;
  label: { en: string; fr: string; ar: string };
  structureHint: string;
}

export const RESOURCE_TYPE_CATALOG: ResourceTypeCatalogItem[] = [
  {
    id: 'lesson-plan',
    label: { en: 'Detailed lesson plan', fr: 'Plan de leçon détaillé', ar: 'خطة درس تفصيلية' },
    structureHint: 'Metadata, aligned objectives, timed opener/instruction/practice/closure segments, materials, formative checks.',
  },
  {
    id: 'teaching-notes',
    label: { en: 'Teaching notes', fr: 'Notes d’enseignement', ar: 'ملاحظات التدريس' },
    structureHint: 'Core talking points, transitions, anticipated learner misconceptions, clarification prompts, and time cues.',
  },
  {
    id: 'learner-workbook',
    label: { en: 'Learner workbook', fr: 'Cahier de l’apprenant', ar: 'كتيّب المتعلّم' },
    structureHint: 'Learning overview, guided note-taking sections, worked examples, reflection prompts, and self-assessment checklist.',
  },
  {
    id: 'course-outline',
    label: { en: 'Course outline', fr: 'Plan de cours', ar: 'مخطط المقرر' },
    structureHint: 'Course summary, prerequisites, learning objectives, module/session schedule, assessment breakdown, and policies.',
  },
  {
    id: 'presentation-slides',
    label: { en: 'Presentation slide content', fr: 'Contenu de diapositives', ar: 'محتوى شرائح العرض' },
    structureHint: 'Slide-by-slide outline with title, concise bullet points, visual/diagram cue, and speaker notes.',
  },
  {
    id: 'worksheet',
    label: { en: 'Worksheet', fr: 'Fiche de travail', ar: 'ورقة عمل' },
    structureHint: 'Clear instructions, scaffolded tasks from foundational to applied, answer space indicators, and review prompt.',
  },
  {
    id: 'classroom-activity',
    label: { en: 'Classroom activity', fr: 'Activité en classe', ar: 'نشاط صفي' },
    structureHint: 'Setup, timing, learner roles, step-by-step instructions, debrief questions, and expected output.',
  },
  {
    id: 'practical-exercise',
    label: { en: 'Practical exercise', fr: 'Exercice pratique', ar: 'تمرين عملي' },
    structureHint: 'Scenario context, required tools/inputs, step-by-step tasks, quality checklist, and solution guidance.',
  },
  {
    id: 'case-study',
    label: { en: 'Case study', fr: 'Étude de cas', ar: 'دراسة حالة' },
    structureHint: 'Realistic background context (clearly labeled illustrative if fictional), dilemma/evidence, discussion questions, and analysis guide.',
  },
  {
    id: 'problem-solving-task',
    label: { en: 'Problem-solving task', fr: 'Tâche de résolution de problème', ar: 'مهمة حل المشكلات' },
    structureHint: 'Open-ended problem statement, constraints, investigative prompts, milestone deliverables, and evaluation criteria.',
  },
  {
    id: 'quiz',
    label: { en: 'Quiz', fr: 'Quiz', ar: 'اختبار قصير' },
    structureHint: 'Mixed-format check items aligned to objectives, answer key, brief rationales, and suggested scoring.',
  },
  {
    id: 'examination',
    label: { en: 'Examination', fr: 'Examen', ar: 'امتحان' },
    structureHint: 'Exam instructions, duration/points table, structured sections by Bloom level, marking guide, and integrity note.',
  },
  {
    id: 'assessment-rubric',
    label: { en: 'Assessment rubric', fr: 'Grille d’évaluation', ar: 'سلم تقدير' },
    structureHint: 'Performance criteria with weights, 4 mastery levels (e.g. Developing to Exemplary), and observable descriptors.',
  },
  {
    id: 'trainer-guide',
    label: { en: 'Trainer guide', fr: 'Guide du formateur', ar: 'دليل المدرب' },
    structureHint: 'Preparation checklist, facilitation script, group dynamics tips, troubleshooting notes, and debrief framework.',
  },
  {
    id: 'student-handout',
    label: { en: 'Student handout', fr: 'Support étudiant', ar: 'مذكرة الطالب' },
    structureHint: 'Concise visual-friendly summary, key definitions, step-by-step reference box, common pitfalls, and further study prompts.',
  },
];

export const generateResourceRequestSchema = z.object({
  resourceType: z.enum(RESOURCE_TYPES),
  title: z.string().max(240).optional(),
  targetAudience: z.string().max(400).optional(),
  educationLevel: z.string().max(200).optional(),
  language: z.enum(['en', 'fr', 'ar']).default('en'),
  difficulty: z
    .enum(['introductory', 'standard', 'challenging', 'advanced'])
    .default('standard'),
  length: z.enum(['concise', 'standard', 'comprehensive']).default('standard'),
  tone: z
    .enum(['academic', 'practical', 'supportive', 'formal', 'concise'])
    .default('practical'),
  learningObjectiveId: z.number().int().positive().nullable().optional(),
  sessionId: z.string().uuid().nullable().optional(),
  formattingPreferences: z.string().max(1000).optional(),
  references: z.string().max(3000).optional(),
  additionalInstructions: z.string().max(2500).optional(),
});

export type GenerateResourceRequestInput = z.infer<typeof generateResourceRequestSchema>;

const generatedResourceOutputSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  pedagogicalApproach: z.string().min(1),
  alignedObjectives: z.array(z.string().min(1)),
  sections: z
    .array(
      z.object({
        heading: z.string().min(1),
        body: z.string().min(1),
        practicalExample: z.string().optional(),
      }),
    )
    .min(1),
  referencesCited: z.array(z.string()),
  generatedSuggestionsNote: z.string().min(1),
  factualityCheckNote: z.string().min(1),
});

export type GeneratedResourceOutput = z.infer<typeof generatedResourceOutputSchema> & {
  markdownContent: string;
};

const RESOURCE_JSON_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    summary: { type: 'string' },
    pedagogicalApproach: { type: 'string' },
    alignedObjectives: { type: 'array', items: { type: 'string' } },
    sections: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          heading: { type: 'string' },
          body: { type: 'string' },
          practicalExample: { type: 'string' },
        },
        required: ['heading', 'body'],
      },
    },
    referencesCited: { type: 'array', items: { type: 'string' } },
    generatedSuggestionsNote: { type: 'string' },
    factualityCheckNote: { type: 'string' },
  },
  required: [
    'title',
    'summary',
    'pedagogicalApproach',
    'alignedObjectives',
    'sections',
    'referencesCited',
    'generatedSuggestionsNote',
    'factualityCheckNote',
  ],
};

function buildResourceMarkdown(data: z.infer<typeof generatedResourceOutputSchema>): string {
  const lines: string[] = [
    `# ${data.title}`,
    '',
    data.summary,
    '',
    `## Pedagogical Approach`,
    data.pedagogicalApproach,
  ];

  if (data.alignedObjectives.length > 0) {
    lines.push('', '## Aligned Learning Objectives');
    for (const obj of data.alignedObjectives) {
      lines.push(`- ${obj}`);
    }
  }

  for (const section of data.sections) {
    lines.push('', `## ${section.heading}`, '', section.body);
    if (section.practicalExample?.trim()) {
      lines.push('', `> **Example:** ${section.practicalExample.trim()}`);
    }
  }

  if (data.referencesCited.length > 0) {
    lines.push('', '## References Cited');
    for (const ref of data.referencesCited) {
      lines.push(`- ${ref}`);
    }
  }

  lines.push(
    '',
    '---',
    `> **Generated Suggestions Note:** ${data.generatedSuggestionsNote}`,
    `> **Factuality Check Note:** ${data.factualityCheckNote}`,
  );

  return lines.join('\n');
}

const LANGUAGE_NAME: Record<'en' | 'fr' | 'ar', string> = {
  en: 'English',
  fr: 'French',
  ar: 'Arabic (Modern Standard educational Arabic)',
};

function sanitizeOutputJson(rawText: string): GeneratedResourceOutput {
  let cleaned = rawText.trim();
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenceMatch && fenceMatch[1]) {
    cleaned = fenceMatch[1].trim();
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw badRequest('AI returned invalid JSON structure. Please retry.');
  }
  const result = generatedResourceOutputSchema.safeParse(parsed);
  if (!result.success) {
    throw new AppError(
      502,
      'AI_INVALID_RESPONSE',
      'The AI resource response did not match the expected structure. Nothing was saved; please retry.',
      {
        details: result.error.issues.slice(0, 6).map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      },
    );
  }
  return {
    ...result.data,
    markdownContent: buildResourceMarkdown(result.data),
  };
}

export async function generateLearningResourceProposal(
  projectId: number,
  ownerId: number,
  input: GenerateResourceRequestInput,
) {
  await assertProjectOwner(projectId, ownerId);
  const usageBefore = await AIUsageManager.assertWithinLimits(ownerId);

  const projectContext = await AIContextBuilder.build(projectId, ownerId);

  // Fetch optional targeted objective, session, and saved methodology strictly scoped to owner
  const [selectedObjective, selectedSession, methodologyRows] = await Promise.all([
    input.learningObjectiveId
      ? db
          .select()
          .from(schema.learningObjectives)
          .where(
            and(
              eq(schema.learningObjectives.id, input.learningObjectiveId),
              eq(schema.learningObjectives.projectId, projectId),
              eq(schema.learningObjectives.ownerId, ownerId),
            ),
          )
          .limit(1)
          .then((r) => r[0] ?? null)
      : Promise.resolve(null),
    input.sessionId
      ? db
          .select()
          .from(schema.courseSessions)
          .where(
            and(
              eq(schema.courseSessions.id, input.sessionId),
              eq(schema.courseSessions.projectId, projectId),
              eq(schema.courseSessions.ownerId, ownerId),
            ),
          )
          .limit(1)
          .then((r) => r[0] ?? null)
      : Promise.resolve(null),
    db
      .select()
      .from(schema.instructionalMethodologies)
      .where(
        and(
          eq(schema.instructionalMethodologies.projectId, projectId),
          eq(schema.instructionalMethodologies.ownerId, ownerId),
        ),
      )
      .limit(1),
  ]);

  const methodology = methodologyRows[0] ?? null;
  const catalogMeta = RESOURCE_TYPE_CATALOG.find((item) => item.id === input.resourceType)!;

  const systemInstruction = [
    `You are WISMU's expert instructional resource designer generating a "${catalogMeta.label.en}" (${input.resourceType}).`,
    `Write ALL generated resource content strictly in ${LANGUAGE_NAME[input.language]}.`,
    'Pedagogical structure requirements:',
    `- Expected format structure: ${catalogMeta.structureHint}`,
    '- Align explicitly with the approved learning objectives and session context provided.',
    '- Match the stated target audience, education level, difficulty, length, and tone.',
    '- Include practical, realistic examples where helpful.',
    '- Strictly avoid unsupported factual claims or fabricated statistics/citations.',
    '- ONLY cite references that the user explicitly supplied; list them in `referencesCited`. If none were supplied, return an empty array for `referencesCited`.',
    '- Clearly distinguish AI-generated pedagogical suggestions (and illustrative fictional examples) from verified project information inside `generatedSuggestionsNote` and `factualityCheckNote`.',
    '- Keep responses focused and well-structured. Respond ONLY with valid JSON matching the requested schema.',
  ].join('\n');

  const userPromptParts = [
    `PROJECT CONTEXT (Approved PostgreSQL data):\n${AIContextBuilder.serialize(projectContext)}`,
    methodology
      ? `APPROVED METHODOLOGY:\nSelected methods: ${(methodology.selectedMethods ?? []).join(', ') || 'None'}\nObjective focus: ${methodology.objectiveFocus}\nLearner level: ${methodology.learnerLevel}\nRationale: ${methodology.rationale}`
      : 'APPROVED METHODOLOGY: None saved yet.',
    selectedObjective
      ? `TARGET LEARNING OBJECTIVE:\n[${selectedObjective.domain}] (${selectedObjective.actionVerb}) ${selectedObjective.statement || selectedObjective.expectedPerformance}\nConditions: ${selectedObjective.conditions}\nCriteria: ${selectedObjective.criteriaForSuccess}`
      : 'TARGET LEARNING OBJECTIVE: Align to all relevant approved objectives in project context.',
    selectedSession
      ? `RELATED SESSION:\nTitle: ${selectedSession.title}\nDuration: ${selectedSession.durationMinutes} min\nOutcomes: ${(selectedSession.learningOutcomes ?? []).join('; ')}`
      : 'RELATED SESSION: General / cross-session resource.',
    `GENERATION CONTROLS:\n- Resource Type: ${input.resourceType}\n- Requested Title: ${input.title?.trim() || 'Auto-suggest a clear title'}\n- Target Audience: ${input.targetAudience?.trim() || projectContext?.targetAudience || 'Use project audience'}\n- Education Level: ${input.educationLevel?.trim() || projectContext?.educationLevel || 'Use project level'}\n- Language: ${LANGUAGE_NAME[input.language]}\n- Difficulty: ${input.difficulty}\n- Length: ${input.length}\n- Tone: ${input.tone}\n- Formatting preferences: ${input.formattingPreferences?.trim() || 'Clean headings, bullet lists, and tables where useful'}\n- User-provided references (ONLY cite these): ${input.references?.trim() || 'None provided'}\n- Additional instructions: ${input.additionalInstructions?.trim() || 'None'}`,
  ];

  const logHandle = await AIUsageManager.startInteraction({
    ownerId,
    projectId,
    task: `resource-${input.resourceType}`,
    studio: `resources:${input.resourceType}`,
    promptSummary: `${input.resourceType} (${input.language}, ${input.difficulty}, ${input.length})`,
    model: 'gemini-helium',
  });

  try {
    const aiResult = await GeminiClient.generate({
      systemInstruction,
      input: userPromptParts.join('\n\n'),
      jsonSchema: RESOURCE_JSON_SCHEMA,
      thinkingLevel: 'low',
      task: `resource-${input.resourceType}`,
    });

    const parsed = sanitizeOutputJson(aiResult.text);

    await AIUsageManager.finishInteraction({
      ownerId,
      requestId: logHandle.requestId,
      interactionUuid: logHandle.interactionUuid,
      status: 'completed',
      responseSummary: parsed.summary.slice(0, 280),
    });

    return {
      status: 'proposal' as const,
      requiresUserConfirmation: true as const,
      interactionId: logHandle.interactionUuid,
      requestId: logHandle.requestId,
      model: aiResult.model,
      latencyMs: aiResult.latencyMs,
      controlsUsed: input,
      resource: parsed,
      usage: {
        ...usageBefore,
        requestsLastMinute: usageBefore.requestsLastMinute + 1,
        requestsLast24Hours: usageBefore.requestsLast24Hours + 1,
        remainingToday: Math.max(0, usageBefore.remainingToday - 1),
      },
    };
  } catch (err) {
    await AIUsageManager.finishInteraction({
      ownerId,
      requestId: logHandle.requestId,
      interactionUuid: logHandle.interactionUuid,
      status: 'failed',
      responseSummary: err instanceof Error ? err.message.slice(0, 240) : 'Generation failed',
    });
    throw err;
  }
}

// =============================================================================
// APPROVED RESOURCE PERSISTENCE + FILE STORAGE + VERSION HISTORY
// =============================================================================

export const acceptResourceSchema = z.object({
  resourceType: z.enum(RESOURCE_TYPES),
  title: z.string().min(1).max(240),
  targetAudience: z.string().max(400).default(''),
  language: z.enum(['en', 'fr', 'ar']).default('en'),
  instructions: z.string().max(5000).default(''),
  content: z.string().min(1),
  status: z.enum(['draft', 'in-review', 'approved']).default('approved'),
  changeNote: z.string().max(400).optional(),
});

export const createRevisionSchema = z.object({
  title: z.string().min(1).max(240).optional(),
  targetAudience: z.string().max(400).optional(),
  language: z.enum(['en', 'fr', 'ar']).optional(),
  instructions: z.string().max(5000).optional(),
  content: z.string().min(1),
  status: z.enum(['draft', 'in-review', 'approved', 'archived']).optional(),
  changeNote: z.string().max(400).optional(),
});

async function writeResourceVersionSnapshot(params: {
  projectId: number;
  ownerId: number;
  resource: ResourceRecord;
  changeNote?: string;
}) {
  const [maxRow] = await db
    .select({ maxVersion: max(schema.versionHistory.versionNumber) })
    .from(schema.versionHistory)
    .where(eq(schema.versionHistory.projectId, params.projectId));

  const nextProjectVersionSeq = (maxRow?.maxVersion ?? 0) + 1;

  await db.insert(schema.versionHistory).values({
    projectId: params.projectId,
    ownerId: params.ownerId,
    versionNumber: nextProjectVersionSeq,
    label: `resource:${params.resource.id}:v${params.resource.version}`,
    snapshot: {
      kind: 'learning-resource',
      resourceId: params.resource.id,
      resourceVersion: params.resource.version,
      resourceType: params.resource.resourceType,
      title: params.resource.title,
      targetAudience: params.resource.targetAudience,
      language: params.resource.language,
      instructions: params.resource.instructions,
      content: params.resource.content,
      filePath: params.resource.filePath,
      status: params.resource.status,
      changeNote: params.changeNote ?? `Saved v${params.resource.version}`,
      savedAt: new Date().toISOString(),
    },
  });
}

export async function acceptAndSaveResource(
  projectId: number,
  ownerId: number,
  input: z.infer<typeof acceptResourceSchema>,
) {
  await assertProjectOwner(projectId, ownerId);

  const stored = await storeGeneratedResourceFile({
    ownerId,
    projectId,
    title: input.title,
    content: input.content,
    format: 'md',
  });

  let resource: ResourceRecord;
  try {
    resource = await createResource(projectId, ownerId, {
      resourceType: input.resourceType,
      title: input.title,
      targetAudience: input.targetAudience,
      language: input.language,
      instructions: input.instructions,
      content: input.content,
      filePath: stored.filePath,
      fileId: stored.fileRecord.id,
      version: 1,
      status: input.status,
    });
  } catch (err) {
    await deleteFileMetadata(stored.fileRecord.id, ownerId).catch(() => undefined);
    throw err;
  }

  await writeResourceVersionSnapshot({
    projectId,
    ownerId,
    resource,
    changeNote: input.changeNote ?? 'Initial approved resource',
  });

  return resource;
}

export async function saveResourceRevision(
  projectId: number,
  resourceId: number,
  ownerId: number,
  input: z.infer<typeof createRevisionSchema>,
) {
  const existing = await getResourceById(projectId, resourceId, ownerId);
  const nextVersion = existing.version + 1;
  const nextTitle = input.title?.trim() || existing.title;

  const stored = await storeGeneratedResourceFile({
    ownerId,
    projectId,
    title: `${nextTitle}-v${nextVersion}`,
    content: input.content,
    format: 'md',
  });

  let updated: ResourceRecord;
  try {
    updated = await updateResource(projectId, resourceId, ownerId, {
      title: nextTitle,
      targetAudience: input.targetAudience ?? existing.targetAudience,
      language: input.language ?? existing.language,
      instructions: input.instructions ?? existing.instructions,
      content: input.content,
      filePath: stored.filePath,
      fileId: stored.fileRecord.id,
      version: nextVersion,
      status: input.status ?? existing.status,
    });
  } catch (err) {
    await deleteFileMetadata(stored.fileRecord.id, ownerId).catch(() => undefined);
    throw err;
  }

  await writeResourceVersionSnapshot({
    projectId,
    ownerId,
    resource: updated,
    changeNote: input.changeNote ?? `Revision v${nextVersion}`,
  });

  return updated;
}

export async function listResourceHistory(
  projectId: number,
  resourceId: number,
  ownerId: number,
) {
  await getResourceById(projectId, resourceId, ownerId);

  try {
    const rows = await db
      .select()
      .from(schema.versionHistory)
      .where(
        and(
          eq(schema.versionHistory.projectId, projectId),
          eq(schema.versionHistory.ownerId, ownerId),
        ),
      )
      .orderBy(desc(schema.versionHistory.versionNumber));

    return rows
      .filter((row) => {
        const snap = row.snapshot as Record<string, unknown> | null;
        return snap?.kind === 'learning-resource' && Number(snap.resourceId) === resourceId;
      })
      .map((row) => {
        const snap = row.snapshot as Record<string, unknown>;
        return {
          historyId: row.id,
          resourceVersion: Number(snap.resourceVersion ?? 1),
          title: String(snap.title ?? ''),
          status: String(snap.status ?? 'approved'),
          changeNote: String(snap.changeNote ?? ''),
          filePath: String(snap.filePath ?? ''),
          content: String(snap.content ?? ''),
          savedAt: String(snap.savedAt ?? row.createdAt.toISOString()),
        };
      });
  } catch (err) {
    handleDbError('resourceGenerationService.listResourceHistory', err);
  }
}

export async function restoreResourceVersion(
  projectId: number,
  resourceId: number,
  targetVersion: number,
  ownerId: number,
) {
  const history = await listResourceHistory(projectId, resourceId, ownerId);
  const match = history.find((item) => item.resourceVersion === targetVersion);
  if (!match) {
    throw notFound(`Resource version v${targetVersion} not found.`);
  }

  return saveResourceRevision(projectId, resourceId, ownerId, {
    title: match.title,
    content: match.content,
    changeNote: `Restored from v${targetVersion}`,
  });
}
