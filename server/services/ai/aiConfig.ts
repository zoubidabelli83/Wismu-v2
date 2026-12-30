export type AiTaskType =
  | 'instructional-design'
  | 'needs-analysis'
  | 'learning-objectives'
  | 'course-architecture'
  | 'methodology'
  | 'lesson-content'
  | 'learning-activity'
  | 'assessment'
  | 'rubric'
  | 'quality-review'
  | 'presence-coaching';

export type GeminiThinkingLevel = 'minimal' | 'low' | 'medium' | 'high';

export interface AiRuntimeConfig {
  provider: 'google-genai';
  model: string;
  requestTimeoutMs: number;
  maxRetries: number;
  retryBaseDelayMs: number;
  rateLimitPerMinute: number;
  rateLimitPerDay: number;
  maxContextChars: number;
}

const DEFAULT_MODEL = 'gemini-helium';

// Prohibited deprecated models guard: always fall back safely if someone configures a retired model
const DEPRECATED_MODELS = new Set([
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-pro',
  'gemini-2.0-flash',
  'gemini-2.0-pro',
  'gemini-2.0-flash-thinking',
]);

function parsePositiveInt(raw: string | undefined, fallback: number, min = 1, max = 10000): number {
  const num = Number(raw);
  if (!Number.isInteger(num) || num < min || num > max) return fallback;
  return num;
}

export function getAiConfig(): AiRuntimeConfig {
  const envModel = process.env['GEMINI_MODEL']?.trim();
  const safeModel =
    envModel && !DEPRECATED_MODELS.has(envModel) ? envModel : DEFAULT_MODEL;

  return {
    provider: 'google-genai',
    model: safeModel,
    requestTimeoutMs: parsePositiveInt(process.env['AI_TIMEOUT_MS'], 30000, 3000, 120000),
    maxRetries: parsePositiveInt(process.env['AI_MAX_RETRIES'], 2, 0, 4),
    retryBaseDelayMs: 500,
    rateLimitPerMinute: parsePositiveInt(process.env['AI_RATE_LIMIT_PER_MINUTE'], 10, 1, 200),
    rateLimitPerDay: parsePositiveInt(process.env['AI_RATE_LIMIT_PER_DAY'], 100, 1, 5000),
    maxContextChars: 12000,
  };
}

export function isGeminiConfigured(): boolean {
  const key = process.env['GEMINI_API_KEY'];
  return Boolean(key && key.trim().length > 0);
}

export const TASK_THINKING_LEVEL: Record<AiTaskType, GeminiThinkingLevel> = {
  'instructional-design': 'medium',
  'needs-analysis': 'medium',
  'learning-objectives': 'low',
  'course-architecture': 'medium',
  methodology: 'medium',
  'lesson-content': 'medium',
  'learning-activity': 'low',
  assessment: 'medium',
  rubric: 'medium',
  'quality-review': 'high',
  'presence-coaching': 'low',
};
