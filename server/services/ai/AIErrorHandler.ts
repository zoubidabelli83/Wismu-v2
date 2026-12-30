import { AppError, serviceUnavailable } from '../../utils/errors.ts';
import { logger } from '../../utils/logger.ts';

export class AIErrorHandler {
  static handle(error: unknown, context: { task?: string; model?: string } = {}): AppError {
    if (error instanceof AppError) {
      return error;
    }

    const message = error instanceof Error ? error.message : String(error);
    const upper = message.toUpperCase();
    const status = extractStatus(error);

    logger.error('ai_service_error', {
      task: context.task,
      model: context.model,
      status,
      // Never log API keys or full upstream payload bodies
      message: message.slice(0, 300),
    });

    if (
      status === 401 ||
      status === 403 ||
      upper.includes('API_KEY_INVALID') ||
      upper.includes('PERMISSION_DENIED')
    ) {
      return new AppError(
        503,
        'AI_AUTH_ERROR',
        'AI service authentication failed. Please verify the server-side Gemini API key in Settings > Secrets.',
      );
    }

    if (status === 429 || upper.includes('RESOURCE_EXHAUSTED') || upper.includes('RATE_LIMIT')) {
      return new AppError(
        429,
        'AI_RATE_LIMITED',
        'AI service quota or rate limit has been reached. Please wait a moment and try again.',
      );
    }

    if (status === 404 || upper.includes('NOT_FOUND')) {
      return new AppError(
        502,
        'AI_MODEL_NOT_FOUND',
        'The configured Gemini model could not be found. Check GEMINI_MODEL configuration on the server.',
      );
    }

    if (upper.includes('TIMEOUT') || upper.includes('ABORT')) {
      return new AppError(
        504,
        'AI_TIMEOUT',
        'The AI request timed out. Please retry.',
      );
    }

    return serviceUnavailable(
      'The AI service encountered an unexpected error. Please try again.',
      'AI_REQUEST_FAILED',
    );
  }

  static isTransient(error: unknown): boolean {
    const status = extractStatus(error);
    if (status === 429 || status === 500 || status === 502 || status === 503 || status === 504) {
      return true;
    }
    const msg = (error instanceof Error ? error.message : String(error)).toUpperCase();
    return msg.includes('ECONNRESET') || msg.includes('ETIMEDOUT') || msg.includes('UNAVAILABLE');
  }
}

function extractStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const candidate = error as { status?: unknown; statusCode?: unknown; code?: unknown };
  if (typeof candidate.status === 'number') return candidate.status;
  if (typeof candidate.statusCode === 'number') return candidate.statusCode;
  if (typeof candidate.code === 'number') return candidate.code;
  return undefined;
}
