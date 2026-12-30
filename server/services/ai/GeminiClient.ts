import { GoogleGenAI } from '@google/genai';
import { AppError, serviceUnavailable } from '../../utils/errors.ts';
import { getAiConfig, isGeminiConfigured, type GeminiThinkingLevel } from './aiConfig.ts';
import { AIErrorHandler } from './AIErrorHandler.ts';

let cachedClient: GoogleGenAI | null = null;
let cachedKeyFingerprint = '';

function getClientInstance(): GoogleGenAI {
  const apiKey = process.env['GEMINI_API_KEY'];
  if (!apiKey || !apiKey.trim()) {
    throw serviceUnavailable(
      'Server-side AI is not configured. Please attach GEMINI_API_KEY in Settings > Secrets.',
      'AI_NOT_CONFIGURED',
    );
  }

  const fingerprint = `${apiKey.length}:${apiKey.slice(-4)}`;
  if (!cachedClient || cachedKeyFingerprint !== fingerprint) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedKeyFingerprint = fingerprint;
  }

  return cachedClient;
}

export interface GeminiStructuredRequest {
  systemInstruction: string;
  input: string;
  jsonSchema?: Record<string, unknown>;
  thinkingLevel?: GeminiThinkingLevel;
  task?: string;
}

export interface GeminiCallResult {
  text: string;
  model: string;
  latencyMs: number;
  interactionId: string | null;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface GeminiHealthResult {
  healthy: boolean;
  configured: boolean;
  model: string;
  latencyMs: number;
  sampleResponse: string;
}

export type HealthCacheStatus = 'HIT' | 'MISS' | 'BYPASS';

export const HEALTH_CHECK_CACHE_TTL_MS = 45_000;
const HEALTH_CHECK_FAILURE_CACHE_TTL_MS = 15_000;

interface CachedHealthEntry {
  cacheKey: string;
  result: GeminiHealthResult;
  expiresAt: number;
}

let cachedHealth: CachedHealthEntry | null = null;
let inFlightHealth: { cacheKey: string; promise: Promise<GeminiHealthResult> } | null = null;

function getHealthCacheKey(model: string): string {
  const apiKey = process.env['GEMINI_API_KEY'] ?? '';
  const fingerprint = `${apiKey.length}:${apiKey.slice(-4)}`;
  return `${model}:${fingerprint}`;
}

export class GeminiClient {
  static isConfigured(): boolean {
    return isGeminiConfigured();
  }

  static async generate(request: GeminiStructuredRequest): Promise<GeminiCallResult> {
    const config = getAiConfig();
    const ai = getClientInstance();
    const startMs = Date.now();

    let lastError: unknown;

    for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
      try {
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('AI_REQUEST_TIMEOUT')), config.requestTimeoutMs),
        );

        const callPromise = ai.interactions.create({
          model: config.model,
          system_instruction: request.systemInstruction,
          input: request.input,
          store: false,
          ...(request.thinkingLevel
            ? { generation_config: { thinking_level: request.thinkingLevel } }
            : {}),
          ...(request.jsonSchema
            ? {
                response_format: {
                  type: 'text' as const,
                  mime_type: 'application/json' as const,
                  schema: request.jsonSchema,
                },
              }
            : {}),
        });

        const interaction = await Promise.race([callPromise, timeoutPromise]);
        const text = interaction.output_text?.trim() ?? '';

        if (!text) {
          throw new AppError(
            502,
            'AI_EMPTY_RESPONSE',
            'Gemini returned an empty response. Please retry your request.',
          );
        }

        return {
          text,
          model: config.model,
          latencyMs: Date.now() - startMs,
          interactionId: interaction.id ?? null,
        };
      } catch (err) {
        lastError = err;
        const canRetry = attempt < config.maxRetries && AIErrorHandler.isTransient(err);
        if (!canRetry) {
          throw AIErrorHandler.handle(err, { task: request.task, model: config.model });
        }
        const delay = config.retryBaseDelayMs * Math.pow(2, attempt);
        await sleep(delay);
      }
    }

    throw AIErrorHandler.handle(lastError, { task: request.task, model: config.model });
  }

  static async healthCheckWithCacheStatus(): Promise<{
    result: GeminiHealthResult;
    cacheStatus: HealthCacheStatus;
  }> {
    const config = getAiConfig();
    if (!isGeminiConfigured()) {
      return {
        result: {
          healthy: false,
          configured: false,
          model: config.model,
          latencyMs: 0,
          sampleResponse: '',
        },
        cacheStatus: 'BYPASS',
      };
    }

    const cacheKey = getHealthCacheKey(config.model);
    const now = Date.now();
    if (cachedHealth && cachedHealth.cacheKey === cacheKey && now < cachedHealth.expiresAt) {
      return {
        result: { ...cachedHealth.result },
        cacheStatus: 'HIT',
      };
    }

    if (inFlightHealth && inFlightHealth.cacheKey === cacheKey) {
      const result = await inFlightHealth.promise;
      return {
        result: { ...result },
        cacheStatus: 'HIT',
      };
    }

    const startedAt = Date.now();
    const probePromise = (async (): Promise<GeminiHealthResult> => {
      try {
        const result = await GeminiClient.generate({
          systemInstruction: 'Respond with exactly {"status":"ok"} as valid JSON.',
          input: 'Health check ping.',
          thinkingLevel: 'minimal',
          jsonSchema: {
            type: 'object',
            properties: {
              status: { type: 'string' },
            },
            required: ['status'],
          },
          task: 'health-check',
        });

        const healthResult: GeminiHealthResult = {
          healthy: true,
          configured: true,
          model: result.model,
          latencyMs: result.latencyMs,
          sampleResponse: result.text.slice(0, 64),
        };

        cachedHealth = {
          cacheKey,
          result: healthResult,
          expiresAt: Date.now() + HEALTH_CHECK_CACHE_TTL_MS,
        };
        return healthResult;
      } catch {
        const failedResult: GeminiHealthResult = {
          healthy: false,
          configured: true,
          model: config.model,
          latencyMs: Date.now() - startedAt,
          sampleResponse: '',
        };

        cachedHealth = {
          cacheKey,
          result: failedResult,
          expiresAt: Date.now() + HEALTH_CHECK_FAILURE_CACHE_TTL_MS,
        };
        return failedResult;
      } finally {
        if (inFlightHealth && inFlightHealth.cacheKey === cacheKey) {
          inFlightHealth = null;
        }
      }
    })();

    inFlightHealth = { cacheKey, promise: probePromise };
    const result = await probePromise;
    return {
      result: { ...result },
      cacheStatus: 'MISS',
    };
  }

  static async healthCheck(): Promise<GeminiHealthResult> {
    const { result } = await GeminiClient.healthCheckWithCacheStatus();
    return result;
  }
}
