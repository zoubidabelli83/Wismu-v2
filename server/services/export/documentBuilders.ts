import type { schema } from '../../database/client.ts';
import type { getProjectWorkspace } from '../projectService.ts';
import {
  directionForLanguage,
  normalizeDocumentLanguage,
  type DocumentBlock,
  type DocumentLanguage,
  type DocumentModel,
  type DocumentSection,
} from './types.ts';

type WorkspaceData = Awaited<ReturnType<typeof getProjectWorkspace>>;
type ResourceRow = typeof schema.learningResources.$inferSelect;
type QualityReportRow = typeof schema.qualityReports.$inferSelect;

interface LocalizedLabels {
  institution: string;
  footer: string;
  blueprintSubtitle: string;
  overview: string;
  needsAnalysis: string;
  objectives: string;
  architecture: string;
  methodology: string;
  content: string;
  activities: string;
  assessments: string;
  resources: string;
  resourceSubtitle: string;
  resourceMeta: string;
  instructions: string;
  resourceBody: string;
  qaTitle: string;
  qaSubtitle: string;
  qaScoreSummary: string;
  qaDisclaimerTitle: string;
  qaDimensionsTable: string;
  qaDetailedFindings: string;
  qaAlignmentGaps: string;
  qaRecommendations: string;
  noneRecorded: string;
  headers: {
    verb: string;
    domain: string;
    performance: string;
    criteria: string;
    module: string;
    session: string;
    duration: string;
    outcomes: string;
    title: string;
    category: string;
    output: string;
    type: string;
    timing: string;
    weight: string;
    version: string;
    status: string;
    dimension: string;
    priority: string;
    points: string;
    finding: string;
  };
  fields: {
    subject: string;
    audience: string;
    level: string;
    format: string;
    duration: string;
    language: string;
    context: string;
    constraints: string;
    priorKnowledge: string;
    learningGaps: string;
    availableResources: string;
    selectedMethods: string;
    rationale: string;
    version: string;
    status: string;
    score: string;
    projectId: string;
    generatedAt: string;
    recommendedImprovement: string;
  };
}

const LABELS: Record<DocumentLanguage, LocalizedLabels> = {
  en: {
    institution: 'WISMU',
    footer: 'WISMU — AI-Powered Learning Design Ecosystem',
    blueprintSubtitle: 'Instructional Design Project Blueprint',
    overview: '1. Project Overview & Concept',
    needsAnalysis: '2. Needs Analysis',
    objectives: '3. Learning Objectives',
    architecture: '4. Course Architecture',
    methodology: '5. Instructional Methodology',
    content: '6. Learning Content Overview',
    activities: '7. Learning Activities',
    assessments: '8. Assessments & Evaluation',
    resources: '9. Saved Learning Resources',
    resourceSubtitle: 'Approved Learning Resource',
    resourceMeta: 'Resource Metadata',
    instructions: 'Instructions & Usage Notes',
    resourceBody: 'Resource Content',
    qaTitle: 'Pedagogical Quality Assurance Report',
    qaSubtitle: 'Deterministic Structural & Coherence Evaluation',
    qaScoreSummary: 'Quality Score Summary',
    qaDisclaimerTitle: 'Non-Accreditation Notice',
    qaDimensionsTable: 'Review Dimensions Overview',
    qaDetailedFindings: 'Detailed Dimension Findings',
    qaAlignmentGaps: 'Objective Alignment Gaps',
    qaRecommendations: 'Prioritized Improvement Recommendations',
    noneRecorded: 'No records saved for this section yet.',
    headers: {
      verb: 'Action Verb',
      domain: 'Domain',
      performance: 'Expected Performance',
      criteria: 'Success Criteria',
      module: 'Module',
      session: 'Session',
      duration: 'Duration',
      outcomes: 'Outcomes',
      title: 'Title',
      category: 'Category',
      output: 'Expected Output',
      type: 'Type',
      timing: 'Timing',
      weight: 'Weight',
      version: 'Version',
      status: 'Status',
      dimension: 'Dimension',
      priority: 'Priority',
      points: 'Points',
      finding: 'Finding',
    },
    fields: {
      subject: 'Subject',
      audience: 'Target Audience',
      level: 'Education Level',
      format: 'Delivery Format',
      duration: 'Duration',
      language: 'Language',
      context: 'Educational Context',
      constraints: 'Constraints',
      priorKnowledge: 'Prior Knowledge',
      learningGaps: 'Learning Gaps',
      availableResources: 'Available Resources',
      selectedMethods: 'Selected Methods',
      rationale: 'Pedagogical Rationale',
      version: 'Version',
      status: 'Status',
      score: 'Quality Score',
      projectId: 'Project ID',
      generatedAt: 'Generated At',
      recommendedImprovement: 'Recommended Improvement',
    },
  },
  fr: {
    institution: 'WISMU',
    footer: 'WISMU — Écosystème de conception pédagogique assisté par IA',
    blueprintSubtitle: 'Plan directeur du projet pédagogique',
    overview: '1. Aperçu et concept du projet',
    needsAnalysis: '2. Analyse des besoins',
    objectives: '3. Objectifs d’apprentissage',
    architecture: '4. Architecture du cours',
    methodology: '5. Méthodologie pédagogique',
    content: '6. Aperçu des contenus',
    activities: '7. Activités d’apprentissage',
    assessments: '8. Évaluations',
    resources: '9. Ressources pédagogiques enregistrées',
    resourceSubtitle: 'Ressource pédagogique validée',
    resourceMeta: 'Métadonnées de la ressource',
    instructions: 'Instructions et consignes d’utilisation',
    resourceBody: 'Contenu de la ressource',
    qaTitle: 'Rapport d’assurance qualité pédagogique',
    qaSubtitle: 'Évaluation déterministe de la structure et de la cohérence',
    qaScoreSummary: 'Synthèse du score qualité',
    qaDisclaimerTitle: 'Avis de non-accréditation',
    qaDimensionsTable: 'Vue d’ensemble des dimensions évaluées',
    qaDetailedFindings: 'Constats détaillés par dimension',
    qaAlignmentGaps: 'Écarts d’alignement des objectifs',
    qaRecommendations: 'Recommandations d’amélioration prioritaires',
    noneRecorded: 'Aucune donnée enregistrée pour cette section.',
    headers: {
      verb: 'Verbe d’action',
      domain: 'Domaine',
      performance: 'Performance attendue',
      criteria: 'Critères de réussite',
      module: 'Module',
      session: 'Séance',
      duration: 'Durée',
      outcomes: 'Résultats',
      title: 'Titre',
      category: 'Catégorie',
      output: 'Production attendue',
      type: 'Type',
      timing: 'Moment',
      weight: 'Pondération',
      version: 'Version',
      status: 'Statut',
      dimension: 'Dimension',
      priority: 'Priorité',
      points: 'Points',
      finding: 'Constat',
    },
    fields: {
      subject: 'Discipline / Sujet',
      audience: 'Public cible',
      level: 'Niveau éducatif',
      format: 'Modalité de formation',
      duration: 'Durée',
      language: 'Langue',
      context: 'Contexte pédagogique',
      constraints: 'Contraintes',
      priorKnowledge: 'Prérequis / Acquis',
      learningGaps: 'Besoins / Écarts identifiés',
      availableResources: 'Ressources disponibles',
      selectedMethods: 'Méthodes retenues',
      rationale: 'Justification pédagogique',
      version: 'Version',
      status: 'Statut',
      score: 'Score qualité',
      projectId: 'ID du projet',
      generatedAt: 'Généré le',
      recommendedImprovement: 'Amélioration recommandée',
    },
  },
  ar: {
    institution: 'WISMU',
    footer: 'وسمو — منظومة تصميم التعلم المدعومة بالذكاء الاصطناعي',
    blueprintSubtitle: 'المخطط التنفيذي لمشروع التصميم التعليمي',
    overview: '1. نظرة عامة على المشروع والمفهوم',
    needsAnalysis: '2. تحليل الاحتياجات',
    objectives: '3. الأهداف التعليمية',
    architecture: '4. هيكلة المساق',
    methodology: '5. المنهجية التعليمية',
    content: '6. ملخص المحتوى التعليمي',
    activities: '7. الأنشطة التعليمية',
    assessments: '8. التقييم والقياس',
    resources: '9. الموارد التعليمية المحفوظة',
    resourceSubtitle: 'مورد تعليمي معتمد',
    resourceMeta: 'البيانات الوصفية للمورد',
    instructions: 'الإرشادات وملاحظات الاستخدام',
    resourceBody: 'محتوى المورد التعليمي',
    qaTitle: 'تقرير ضمان الجودة البيداغوجية',
    qaSubtitle: 'تقييم حتمي للبنية والتماسك البيداغوجي',
    qaScoreSummary: 'ملخص مؤشر الجودة',
    qaDisclaimerTitle: 'تنويه عدم الاعتماد',
    qaDimensionsTable: 'ملخص أبعاد المراجعة',
    qaDetailedFindings: 'النتائج التفصيلية لكل بُعد',
    qaAlignmentGaps: 'فجوات مواءمة الأهداف',
    qaRecommendations: 'توصيات التحسين حسب الأولوية',
    noneRecorded: 'لا توجد بيانات محفوظة لهذا القسم بعد.',
    headers: {
      verb: 'الفعل الإجرائي',
      domain: 'المجال',
      performance: 'الأداء المتوقع',
      criteria: 'معايير النجاح',
      module: 'الوحدة',
      session: 'الجلسة',
      duration: 'المدة',
      outcomes: 'المخرجات',
      title: 'العنوان',
      category: 'الفئة',
      output: 'المخرج المتوقع',
      type: 'النوع',
      timing: 'التوقيت',
      weight: 'الوزن',
      version: 'الإصدار',
      status: 'الحالة',
      dimension: 'البُعد',
      priority: 'الأولوية',
      points: 'النقاط',
      finding: 'النتيجة',
    },
    fields: {
      subject: 'الموضوع',
      audience: 'الفئة المستهدفة',
      level: 'المستوى التعليمي',
      format: 'نمط التقديم',
      duration: 'المدة',
      language: 'اللغة',
      context: 'السياق التعليمي',
      constraints: 'القيود',
      priorKnowledge: 'المعرفة المسبقة',
      learningGaps: 'فجوات التعلم',
      availableResources: 'الموارد المتاحة',
      selectedMethods: 'الأساليب المختارة',
      rationale: 'المبرر البيداغوجي',
      version: 'الإصدار',
      status: 'الحالة',
      score: 'درجة الجودة',
      projectId: 'معرّف المشروع',
      generatedAt: 'تاريخ الإنشاء',
      recommendedImprovement: 'التحسين المقترح',
    },
  },
};

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .trim();
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => stripInlineMarkdown(cell));
}

function isMarkdownTableSeparator(line: string): boolean {
  return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(line.trim());
}

/**
 * Converts structured Markdown text (headings, lists, blockquotes, tables, paragraphs)
 * into reusable DocumentBlock elements for clean PDF & DOCX formatting.
 */
export function parseMarkdownToBlocks(markdown: string): DocumentBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: DocumentBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i] ?? '';
    const trimmed = raw.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Markdown heading
    const headingMatch = /^(#{1,3})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = Math.min(3, headingMatch[1].length) as 1 | 2 | 3;
      blocks.push({ type: 'heading', level, text: stripInlineMarkdown(headingMatch[2]) });
      i += 1;
      continue;
    }

    // Markdown table
    if (trimmed.includes('|') && i + 1 < lines.length && isMarkdownTableSeparator(lines[i + 1] ?? '')) {
      const headers = parseTableRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length) {
        const rowLine = (lines[i] ?? '').trim();
        if (!rowLine || !rowLine.includes('|')) break;
        rows.push(parseTableRow(rowLine));
        i += 1;
      }
      if (headers.length > 0) {
        blocks.push({ type: 'table', headers, rows });
      }
      continue;
    }

    // Blockquote -> info note
    if (trimmed.startsWith('>')) {
      const noteLines: string[] = [];
      while (i < lines.length && (lines[i] ?? '').trim().startsWith('>')) {
        noteLines.push(stripInlineMarkdown((lines[i] ?? '').trim().replace(/^>\s?/, '')));
        i += 1;
      }
      blocks.push({ type: 'note', variant: 'info', text: noteLines.join(' ') });
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*+]\s+/.test((lines[i] ?? '').trim())) {
        items.push(stripInlineMarkdown((lines[i] ?? '').trim().replace(/^[-*+]\s+/, '')));
        i += 1;
      }
      blocks.push({ type: 'list', ordered: false, items });
      continue;
    }

    // Ordered list
    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test((lines[i] ?? '').trim())) {
        items.push(stripInlineMarkdown((lines[i] ?? '').trim().replace(/^\d+[.)]\s+/, '')));
        i += 1;
      }
      blocks.push({ type: 'list', ordered: true, items });
      continue;
    }

    // Paragraph (join contiguous plain lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = (lines[i] ?? '').trim();
      if (
        !cur ||
        /^#{1,3}\s+/.test(cur) ||
        cur.startsWith('>') ||
        /^[-*+]\s+/.test(cur) ||
        /^\d+[.)]\s+/.test(cur) ||
        (cur.includes('|') && i + 1 < lines.length && isMarkdownTableSeparator(lines[i + 1] ?? ''))
      ) {
        break;
      }
      paraLines.push(stripInlineMarkdown(cur));
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
    }
  }

  return blocks;
}

export function buildProjectBlueprintDocument(
  workspace: WorkspaceData,
  options: { language?: DocumentLanguage; author?: string; institution?: string } = {},
): DocumentModel {
  const { project } = workspace;
  const language = options.language ?? normalizeDocumentLanguage(project.instructionLanguage);
  const L = LABELS[language];
  const sections: DocumentSection[] = [];

  // 1. Overview
  const overviewBlocks: DocumentBlock[] = [
    {
      type: 'keyValue',
      pairs: [
        { label: L.fields.subject, value: project.subject || '—' },
        { label: L.fields.audience, value: project.targetAudience || '—' },
        { label: L.fields.level, value: project.educationLevel || '—' },
        { label: L.fields.format, value: project.deliveryFormat || '—' },
        { label: L.fields.duration, value: project.duration || '—' },
        { label: L.fields.language, value: project.instructionLanguage.toUpperCase() },
        { label: L.fields.context, value: project.educationalContext || '—' },
        { label: L.fields.constraints, value: project.learningConstraints || '—' },
      ],
    },
  ];
  if (project.description?.trim()) {
    overviewBlocks.push({ type: 'paragraph', text: project.description.trim() });
  }
  sections.push({ title: L.overview, blocks: overviewBlocks });

  // 2. Needs Analysis
  const needs = workspace.needsAnalysis;
  sections.push({
    title: L.needsAnalysis,
    blocks: needs
      ? [
          {
            type: 'keyValue',
            pairs: [
              { label: L.fields.audience, value: needs.learnerProfile || '—' },
              { label: L.fields.priorKnowledge, value: needs.priorKnowledge || '—' },
              { label: L.fields.learningGaps, value: needs.learningGaps || '—' },
              { label: L.fields.context, value: needs.learningContext || '—' },
              { label: L.fields.constraints, value: needs.constraints || '—' },
              { label: L.fields.availableResources, value: needs.availableResources || '—' },
            ],
          },
        ]
      : [{ type: 'paragraph', text: L.noneRecorded, muted: true, italic: true }],
  });

  // 3. Learning Objectives
  sections.push({
    title: L.objectives,
    blocks:
      workspace.objectives.length > 0
        ? [
            {
              type: 'table',
              headers: [L.headers.verb, L.headers.domain, L.headers.performance, L.headers.criteria],
              columnWidths: [16, 14, 40, 30],
              rows: workspace.objectives.map((o) => [
                o.actionVerb,
                o.domain,
                o.expectedPerformance || o.statement,
                o.criteriaForSuccess || '—',
              ]),
            },
          ]
        : [{ type: 'paragraph', text: L.noneRecorded, muted: true, italic: true }],
  });

  // 4. Course Architecture
  const moduleTitles = new Map(workspace.modules.map((m) => [m.id, m.title]));
  sections.push({
    title: L.architecture,
    blocks:
      workspace.sessions.length > 0
        ? [
            {
              type: 'table',
              headers: [L.headers.module, L.headers.session, L.headers.duration, L.headers.outcomes],
              columnWidths: [24, 26, 12, 38],
              rows: workspace.sessions.map((s) => [
                moduleTitles.get(s.moduleId) ?? '—',
                s.title,
                s.durationMinutes ? `${s.durationMinutes} ${language === 'ar' ? 'دقيقة' : 'min'}` : '—',
                Array.isArray(s.learningOutcomes) && s.learningOutcomes.length > 0
                  ? s.learningOutcomes.join('; ')
                  : '—',
              ]),
            },
          ]
        : workspace.modules.length > 0
          ? [
              {
                type: 'list',
                ordered: true,
                items: workspace.modules.map((m) => `${m.title}${m.description ? ` — ${m.description}` : ''}`),
              },
            ]
          : [{ type: 'paragraph', text: L.noneRecorded, muted: true, italic: true }],
  });

  // 5. Instructional Methodology
  const method = workspace.methodology;
  sections.push({
    title: L.methodology,
    blocks: method
      ? [
          {
            type: 'keyValue',
            pairs: [
              {
                label: L.fields.selectedMethods,
                value: method.selectedMethods?.length ? method.selectedMethods.join(', ') : '—',
              },
              { label: L.fields.constraints, value: method.contextConstraints || '—' },
              { label: L.fields.rationale, value: method.rationale || '—' },
            ],
          },
        ]
      : [{ type: 'paragraph', text: L.noneRecorded, muted: true, italic: true }],
  });

  // 6. Learning Content Overview
  const contentSections = workspace.contentSections ?? [];
  sections.push({
    title: L.content,
    blocks:
      workspace.contents.length > 0
        ? [
            {
              type: 'table',
              headers: [
                L.headers.title,
                L.headers.type,
                language === 'fr' ? 'Résumé' : language === 'ar' ? 'الملخص' : 'Summary',
              ],
              columnWidths: [28, 18, 54],
              rows: workspace.contents.map((c) => [
                c.title,
                c.contentType,
                (c.contentBody || '').slice(0, 220),
              ]),
            },
          ]
        : contentSections.length > 0
          ? [
              {
                type: 'table',
                headers: [
                  L.headers.title,
                  language === 'fr' ? 'Résumé' : language === 'ar' ? 'الملخص' : 'Summary',
                ],
                columnWidths: [30, 70],
                rows: contentSections.map((cs) => [
                  cs.heading,
                  (cs.explanation || cs.example || cs.keyTakeaway || '').slice(0, 320),
                ]),
              },
            ]
          : [{ type: 'paragraph', text: L.noneRecorded, muted: true, italic: true }],
  });

  // 7. Learning Activities
  sections.push({
    title: L.activities,
    blocks:
      workspace.activities.length > 0
        ? [
            {
              type: 'table',
              headers: [L.headers.title, L.headers.category, L.headers.duration, L.headers.output],
              columnWidths: [28, 18, 14, 40],
              rows: workspace.activities.map((a) => [
                a.title,
                a.category,
                a.durationMinutes ? `${a.durationMinutes} ${language === 'ar' ? 'دقيقة' : 'min'}` : '—',
                a.expectedOutput || a.instructions.slice(0, 140) || '—',
              ]),
            },
          ]
        : [{ type: 'paragraph', text: L.noneRecorded, muted: true, italic: true }],
  });

  // 8. Assessments
  sections.push({
    title: L.assessments,
    blocks:
      workspace.assessments.length > 0
        ? [
            {
              type: 'table',
              headers: [L.headers.title, L.headers.type, L.headers.timing, L.headers.weight],
              columnWidths: [38, 22, 24, 16],
              rows: workspace.assessments.map((a) => [
                a.title,
                a.type,
                a.timing || '—',
                a.weightPercent ? `${a.weightPercent}%` : '—',
              ]),
            },
          ]
        : [{ type: 'paragraph', text: L.noneRecorded, muted: true, italic: true }],
  });

  // 9. Saved Learning Resources
  sections.push({
    title: L.resources,
    blocks:
      workspace.resources.length > 0
        ? [
            {
              type: 'table',
              headers: [L.headers.title, L.headers.type, L.headers.version, L.headers.status],
              columnWidths: [42, 28, 14, 16],
              rows: workspace.resources.map((r) => [
                r.title,
                r.resourceType,
                `v${r.version}`,
                r.status,
              ]),
            },
          ]
        : [{ type: 'paragraph', text: L.noneRecorded, muted: true, italic: true }],
  });

  return {
    title: project.title,
    subtitle: L.blueprintSubtitle,
    baseFilename: `${project.title}-blueprint`,
    language,
    direction: directionForLanguage(language),
    metadata: {
      author: options.author,
      institution: options.institution || L.institution,
      subject: project.subject || L.blueprintSubtitle,
      keywords: ['WISMU', 'blueprint', project.subject].filter(Boolean),
      generatedAt: new Date().toISOString(),
      projectId: project.id,
      status: project.status,
    },
    headerText: `${project.title} — ${L.blueprintSubtitle}`,
    footerText: L.footer,
    sections,
  };
}

export function buildLearningResourceDocument(
  resource: ResourceRow,
  projectTitle: string,
  options: { language?: DocumentLanguage; author?: string; institution?: string } = {},
): DocumentModel {
  const language = options.language ?? normalizeDocumentLanguage(resource.language);
  const L = LABELS[language];
  const sections: DocumentSection[] = [
    {
      title: L.resourceMeta,
      blocks: [
        {
          type: 'keyValue',
          pairs: [
            { label: L.headers.type, value: resource.resourceType },
            { label: L.fields.audience, value: resource.targetAudience || '—' },
            { label: L.fields.version, value: `v${resource.version}` },
            { label: L.fields.status, value: resource.status },
            { label: L.fields.language, value: resource.language.toUpperCase() },
            { label: L.fields.projectId, value: `${projectTitle} (#${resource.projectId})` },
          ],
        },
      ],
    },
  ];

  if (resource.instructions?.trim()) {
    sections.push({
      title: L.instructions,
      blocks: [{ type: 'note', variant: 'info', text: resource.instructions.trim() }],
    });
  }

  const parsedBlocks = parseMarkdownToBlocks(resource.content || '');
  sections.push({
    title: L.resourceBody,
    blocks:
      parsedBlocks.length > 0
        ? parsedBlocks
        : [{ type: 'paragraph', text: resource.content || L.noneRecorded }],
  });

  return {
    title: resource.title,
    subtitle: `${L.resourceSubtitle} — ${projectTitle}`,
    baseFilename: `${resource.title}-v${resource.version}`,
    language,
    direction: directionForLanguage(language),
    metadata: {
      author: options.author,
      institution: options.institution || L.institution,
      subject: resource.resourceType,
      keywords: ['WISMU', resource.resourceType, projectTitle],
      version: String(resource.version),
      generatedAt: new Date(resource.updatedAt).toISOString(),
      projectId: resource.projectId,
      status: resource.status,
    },
    headerText: `${resource.title} (v${resource.version})`,
    footerText: L.footer,
    sections,
  };
}

export function buildQualityReportDocument(
  report: QualityReportRow,
  projectTitle: string,
  options: { language?: DocumentLanguage; author?: string; institution?: string } = {},
): DocumentModel {
  const language = options.language ?? 'en';
  const L = LABELS[language];

  const rawFindings = Array.isArray(report.findings) ? report.findings : [];
  const findings = rawFindings.map((item) => item as Record<string, unknown>);
  const rawRecs = Array.isArray(report.recommendations) ? report.recommendations : [];
  const scoreMeta = rawRecs.find(
    (r) => typeof r === 'object' && r !== null && (r as Record<string, unknown>)['type'] === 'score-calculation',
  ) as Record<string, unknown> | undefined;
  const improvementRecs = rawRecs
    .filter(
      (r) => typeof r === 'object' && r !== null && (r as Record<string, unknown>)['type'] !== 'score-calculation',
    )
    .map((r) => r as Record<string, unknown>);

  const DEFAULT_EN_DISCLAIMER =
    'This report reflects deterministic structural and pedagogical coherence checks computed strictly from saved project records. It does not represent accreditation, certification, regulatory approval, or an AI confidence score.';
  const LOCALIZED_DISCLAIMERS: Record<DocumentLanguage, string> = {
    en: DEFAULT_EN_DISCLAIMER,
    fr: 'Ce rapport reflète des vérifications déterministes de structure et de cohérence pédagogique calculées strictement à partir des enregistrements sauvegardés. Il ne constitue ni une accréditation, ni une certification, ni une validation réglementaire, ni un score de confiance IA.',
    ar: 'يعكس هذا التقرير فحوصات حتمية للبنية والتماسك البيداغوجي محسوبة حصرياً من سجلات المشروع المحفوظة، ولا يمثّل اعتماداً أكاديمياً أو شهادة أو موافقة تنظيمية أو مؤشر ثقة للذكاء الاصطناعي.',
  };

  const rawDisclaimer =
    typeof scoreMeta?.['disclaimer'] === 'string' ? scoreMeta['disclaimer'].trim() : '';
  const disclaimer =
    !rawDisclaimer || (language !== 'en' && rawDisclaimer === DEFAULT_EN_DISCLAIMER)
      ? LOCALIZED_DISCLAIMERS[language]
      : rawDisclaimer;

  const counts = (scoreMeta?.['counts'] as Record<string, unknown> | undefined) ?? {};
  const formula = typeof scoreMeta?.['formula'] === 'string' ? scoreMeta['formula'] : '';

  const sections: DocumentSection[] = [
    {
      title: L.qaScoreSummary,
      blocks: [
        {
          type: 'keyValue',
          pairs: [
            { label: L.fields.score, value: `${report.alignmentScore}%` },
            { label: L.fields.projectId, value: `${projectTitle} (#${report.projectId})` },
            { label: L.fields.generatedAt, value: new Date(report.createdAt).toISOString().slice(0, 19).replace('T', ' ') + ' UTC' },
            ...(counts['applicable'] !== undefined
              ? [
                  {
                    label:
                      language === 'fr'
                        ? 'Répartition des dimensions'
                        : language === 'ar'
                          ? 'توزيع الأبعاد'
                          : 'Dimensions Breakdown',
                    value: `${counts['satisfactory'] ?? 0} / ${counts['needsImprovement'] ?? 0} / ${counts['missingInformation'] ?? 0} (N/A: ${counts['notApplicable'] ?? 0})`,
                  },
                ]
              : []),
          ],
        },
        ...(formula ? [{ type: 'paragraph' as const, text: formula, muted: true, italic: true }] : []),
        {
          type: 'note',
          variant: 'disclaimer',
          title: L.qaDisclaimerTitle,
          text: disclaimer,
        },
      ],
    },
    {
      title: L.qaDimensionsTable,
      blocks:
        findings.length > 0
          ? [
              {
                type: 'table',
                headers: [
                  L.headers.dimension,
                  L.headers.status,
                  L.headers.priority,
                  L.headers.points,
                  L.headers.finding,
                ],
                columnWidths: [25, 16, 11, 10, 38],
                rows: findings.map((f) => [
                  String(f['dimension'] ?? ''),
                  String(f['status'] ?? ''),
                  String(f['priority'] ?? ''),
                  f['points'] === null || f['points'] === undefined ? 'N/A' : String(f['points']),
                  String(f['finding'] ?? ''),
                ]),
              },
            ]
          : [{ type: 'paragraph', text: L.noneRecorded, muted: true, italic: true }],
    },
    {
      title: L.qaDetailedFindings,
      blocks: findings.flatMap((f): DocumentBlock[] => {
        const explLabel = language === 'fr' ? 'Explication' : language === 'ar' ? 'التفسير' : 'Explanation';
        const evidLabel = language === 'fr' ? 'Preuve' : language === 'ar' ? 'الدليل' : 'Evidence';
        return [
          {
            type: 'heading',
            level: 2,
            text: `${String(f['dimension'] ?? L.headers.dimension)} — [${String(f['status'] ?? '')}]`,
          },
          {
            type: 'list',
            ordered: false,
            items: [
              `${L.headers.finding}: ${String(f['finding'] ?? '—')}`,
              `${explLabel}: ${String(f['explanation'] ?? '—')}`,
              `${evidLabel}: ${String(f['evidence'] ?? '—')}`,
              `${L.headers.priority}: ${String(f['priority'] ?? '—')}`,
            ],
          },
        ];
      }),
    },
  ];

  const alignmentGaps = scoreMeta?.['alignmentGaps'] as Record<string, unknown> | undefined;
  if (alignmentGaps) {
    const noneLabel = language === 'fr' ? 'Aucun' : language === 'ar' ? 'لا يوجد' : 'None';
    const gapLabels =
      language === 'fr'
        ? {
            content: 'Objectifs sans contenu',
            activities: 'Objectifs sans activités',
            assessments: 'Objectifs sans évaluations',
          }
        : language === 'ar'
          ? {
              content: 'أهداف بدون محتوى',
              activities: 'أهداف بدون أنشطة',
              assessments: 'أهداف بدون تقييمات',
            }
          : {
              content: 'Objectives without content',
              activities: 'Objectives without activities',
              assessments: 'Objectives without assessments',
            };
    const formatGapList = (key: string): string => {
      const arr = Array.isArray(alignmentGaps[key]) ? (alignmentGaps[key] as Array<Record<string, unknown>>) : [];
      if (arr.length === 0) return noneLabel;
      return arr.map((item) => String(item['statement'] ?? item['actionVerb'] ?? 'Objective')).join('; ');
    };
    sections.push({
      title: L.qaAlignmentGaps,
      blocks: [
        {
          type: 'keyValue',
          pairs: [
            { label: gapLabels.content, value: formatGapList('objectivesWithoutContent') },
            { label: gapLabels.activities, value: formatGapList('objectivesWithoutActivities') },
            { label: gapLabels.assessments, value: formatGapList('objectivesWithoutAssessments') },
          ],
        },
      ],
    });
  }

  if (improvementRecs.length > 0) {
    sections.push({
      title: L.qaRecommendations,
      blocks: [
        {
          type: 'table',
          headers: [L.headers.dimension, L.headers.priority, L.fields.recommendedImprovement],
          columnWidths: [28, 12, 60],
          rows: improvementRecs.map((r) => [
            String(r['dimension'] ?? ''),
            String(r['priority'] ?? ''),
            String(r['recommendedImprovement'] ?? ''),
          ]),
        },
      ],
    });
  }

  const shortId = report.id.slice(0, 8);
  return {
    title: L.qaTitle,
    subtitle: `${projectTitle} — ${L.qaSubtitle}`,
    baseFilename: `wismu-qa-report-${report.projectId}-${shortId}`,
    language,
    direction: directionForLanguage(language),
    metadata: {
      author: options.author,
      institution: options.institution || L.institution,
      subject: L.qaSubtitle,
      keywords: ['WISMU', 'quality-assurance', 'pedagogical-review'],
      generatedAt: new Date(report.createdAt).toISOString(),
      projectId: report.projectId,
      status: `${report.alignmentScore}%`,
    },
    headerText: `${L.qaTitle} — ${projectTitle}`,
    footerText: L.footer,
    sections,
  };
}
