import type { AiTaskType } from './aiConfig.ts';
import { AIContextBuilder, type ProjectAiContext } from './AIContextBuilder.ts';

export interface BuiltPrompt {
  systemInstruction: string;
  input: string;
  jsonSchema: Record<string, unknown>;
}

const LANGUAGE_LABELS: Record<string, string> = {
  en: 'English',
  fr: 'French',
  ar: 'Arabic',
};

const BASE_SYSTEM_RULES = [
  'You are the WISMU instructional design assistant.',
  'Always respond strictly as valid JSON matching the requested schema.',
  'Your outputs are proposals for human educator review — never claim changes have been saved automatically.',
  'Do not invent institutional facts, student personal data, or external URLs.',
  'Anchor every recommendation in the provided learning project context and educator request.',
  'Preserve brand names WISMU and WISMU PRESENCE without translating them.',
].join(' ');

const JSON_SCHEMAS: Record<AiTaskType, Record<string, unknown>> = {
  'instructional-design': {
    type: 'object',
    properties: {
      summary: { type: 'string' },
      recommendations: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            area: { type: 'string' },
            suggestion: { type: 'string' },
            rationale: { type: 'string' },
          },
          required: ['area', 'suggestion', 'rationale'],
        },
      },
      nextSteps: { type: 'array', items: { type: 'string' } },
    },
    required: ['summary', 'recommendations', 'nextSteps'],
  },
  'needs-analysis': {
    type: 'object',
    properties: {
      learnerProfile: { type: 'string' },
      priorKnowledge: { type: 'string' },
      learningGaps: { type: 'string' },
      learningContext: { type: 'string' },
      constraints: { type: 'string' },
      availableResources: { type: 'string' },
      keyAssumptionsToVerify: { type: 'array', items: { type: 'string' } },
    },
    required: [
      'learnerProfile',
      'priorKnowledge',
      'learningGaps',
      'learningContext',
      'constraints',
      'availableResources',
      'keyAssumptionsToVerify',
    ],
  },
  'learning-objectives': {
    type: 'object',
    properties: {
      objectives: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            domain: { type: 'string', enum: ['cognitive', 'affective', 'psychomotor'] },
            actionVerb: { type: 'string' },
            expectedPerformance: { type: 'string' },
            conditions: { type: 'string' },
            criteriaForSuccess: { type: 'string' },
            statement: { type: 'string' },
          },
          required: [
            'domain',
            'actionVerb',
            'expectedPerformance',
            'conditions',
            'criteriaForSuccess',
            'statement',
          ],
        },
      },
      alignmentNote: { type: 'string' },
    },
    required: ['objectives', 'alignmentNote'],
  },
  'course-architecture': {
    type: 'object',
    properties: {
      sequencingRationale: { type: 'string' },
      modules: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            description: { type: 'string' },
            estimatedDurationMinutes: { type: 'integer' },
            sessions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  durationMinutes: { type: 'integer' },
                  learningOutcomes: { type: 'array', items: { type: 'string' } },
                },
                required: ['title', 'durationMinutes', 'learningOutcomes'],
              },
            },
          },
          required: ['title', 'description', 'estimatedDurationMinutes', 'sessions'],
        },
      },
    },
    required: ['sequencingRationale', 'modules'],
  },
  methodology: {
    type: 'object',
    properties: {
      primaryStrategy: { type: 'string' },
      rationale: { type: 'string' },
      recommendedMethods: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            method: { type: 'string' },
            purpose: { type: 'string' },
            fitReason: { type: 'string' },
          },
          required: ['method', 'purpose', 'fitReason'],
        },
      },
      facilitationNotes: { type: 'string' },
      inclusionTips: { type: 'array', items: { type: 'string' } },
    },
    required: [
      'primaryStrategy',
      'rationale',
      'recommendedMethods',
      'facilitationNotes',
      'inclusionTips',
    ],
  },
  'lesson-content': {
    type: 'object',
    properties: {
      title: { type: 'string' },
      introduction: { type: 'string' },
      sections: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            heading: { type: 'string' },
            contentType: {
              type: 'string',
              enum: ['explanation', 'example', 'case-study', 'summary', 'reading', 'exercise'],
            },
            body: { type: 'string' },
          },
          required: ['heading', 'contentType', 'body'],
        },
      },
      keyTakeaways: { type: 'array', items: { type: 'string' } },
    },
    required: ['title', 'introduction', 'sections', 'keyTakeaways'],
  },
  'learning-activity': {
    type: 'object',
    properties: {
      activities: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            category: { type: 'string' },
            durationMinutes: { type: 'integer' },
            instructions: { type: 'string' },
            facilitationNotes: { type: 'string' },
            expectedOutput: { type: 'string' },
            materials: { type: 'array', items: { type: 'string' } },
          },
          required: [
            'title',
            'category',
            'durationMinutes',
            'instructions',
            'facilitationNotes',
            'expectedOutput',
            'materials',
          ],
        },
      },
    },
    required: ['activities'],
  },
  assessment: {
    type: 'object',
    properties: {
      assessments: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            type: { type: 'string', enum: ['diagnostic', 'formative', 'summative'] },
            linkedOutcome: { type: 'string' },
            timing: { type: 'string' },
            weightPercent: { type: 'number' },
            instructions: { type: 'string' },
            criteria: { type: 'string' },
          },
          required: [
            'title',
            'type',
            'linkedOutcome',
            'timing',
            'weightPercent',
            'instructions',
            'criteria',
          ],
        },
      },
      alignmentSummary: { type: 'string' },
    },
    required: ['assessments', 'alignmentSummary'],
  },
  rubric: {
    type: 'object',
    properties: {
      title: { type: 'string' },
      levels: { type: 'array', items: { type: 'string' } },
      criteria: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            criterion: { type: 'string' },
            weightPercent: { type: 'number' },
            descriptors: { type: 'array', items: { type: 'string' } },
          },
          required: ['criterion', 'weightPercent', 'descriptors'],
        },
      },
    },
    required: ['title', 'levels', 'criteria'],
  },
  'quality-review': {
    type: 'object',
    properties: {
      alignmentScore: { type: 'integer' },
      summary: { type: 'string' },
      strengths: { type: 'array', items: { type: 'string' } },
      findings: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            area: { type: 'string' },
            severity: { type: 'string', enum: ['low', 'medium', 'high'] },
            issue: { type: 'string' },
          },
          required: ['area', 'severity', 'issue'],
        },
      },
      recommendations: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            action: { type: 'string' },
            impact: { type: 'string' },
          },
          required: ['action', 'impact'],
        },
      },
    },
    required: ['alignmentScore', 'summary', 'strengths', 'findings', 'recommendations'],
  },
  'presence-coaching': {
    type: 'object',
    properties: {
      pathway: { type: 'string', enum: ['teaching', 'public-speaking'] },
      focusArea: { type: 'string' },
      feedbackSummary: { type: 'string' },
      strengths: { type: 'array', items: { type: 'string' } },
      actionableTechniques: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            technique: { type: 'string' },
            howToPractice: { type: 'string' },
            observableCue: { type: 'string' },
          },
          required: ['technique', 'howToPractice', 'observableCue'],
        },
      },
      practicePrompt: { type: 'string' },
    },
    required: [
      'pathway',
      'focusArea',
      'feedbackSummary',
      'strengths',
      'actionableTechniques',
      'practicePrompt',
    ],
  },
};

const TASK_INSTRUCTIONS: Record<AiTaskType, string> = {
  'instructional-design':
    'Provide structured, evidence-informed instructional design recommendations tailored to the project context.',
  'needs-analysis':
    'Draft a structured needs analysis separating learner profile, prior knowledge, learning gaps, context, constraints, resources, and assumptions to verify.',
  'learning-objectives':
    'Generate 3 to 5 measurable learning objectives using observable action verbs, clear conditions, success criteria, and Bloom domain classification.',
  'course-architecture':
    'Propose a coherent modular course architecture with sequenced modules, realistic session durations in minutes, and concrete learning outcomes.',
  methodology:
    'Recommend appropriate instructional methods aligned with the project objectives, target audience, delivery format, and constraints, including inclusive teaching tips.',
  'lesson-content':
    'Draft structured lesson content sections (explanation, example, case study, or summary) suitable for educator editing before publishing.',
  'learning-activity':
    'Design 2 to 4 active learning activities with clear timing, step-by-step learner instructions, facilitation notes, expected outputs, and required materials.',
  assessment:
    'Propose diagnostic, formative, or summative assessments constructively aligned to the project learning outcomes, including timing, weights, and criteria.',
  rubric:
    'Generate a clear criterion-referenced rubric with 4 performance levels (matching descriptor count per criterion) and balanced percentage weights summing to 100.',
  'quality-review':
    'Conduct a constructive pedagogical quality review evaluating constructive alignment, measurability, cognitive load, accessibility, and assessment fairness. Score alignmentScore from 0 to 100.',
  'presence-coaching':
    'Act as the WISMU PRESENCE Presentation, Communication & Performance Coach. Give supportive, concrete feedback and practice drills for either teaching delivery or public speaking.',
};

export class PromptManager {
  static build(params: {
    task: AiTaskType;
    userPrompt: string;
    language: string;
    projectContext: ProjectAiContext | null;
    extraParameters?: Record<string, unknown>;
  }): BuiltPrompt {
    const langLabel = LANGUAGE_LABELS[params.language] ?? 'English';
    const systemInstruction = [
      BASE_SYSTEM_RULES,
      TASK_INSTRUCTIONS[params.task],
      `Write all natural-language values in ${langLabel}.`,
    ].join(' ');

    const serializedContext = AIContextBuilder.serialize(params.projectContext);
    const extrasSection =
      params.extraParameters && Object.keys(params.extraParameters).length > 0
        ? `\nADDITIONAL PARAMETERS:\n${JSON.stringify(params.extraParameters, null, 2)}`
        : '';

    const input = [
      `TASK: ${params.task}`,
      `PROJECT CONTEXT (authoritative PostgreSQL record):\n${serializedContext}`,
      extrasSection,
      `EDUCATOR REQUEST:\n${params.userPrompt.trim()}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    return {
      systemInstruction,
      input,
      jsonSchema: JSON_SCHEMAS[params.task],
    };
  }
}
