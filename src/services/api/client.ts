import { auth } from '../../lib/firebase.ts';

const DEFAULT_TIMEOUT_MS = 15000;

const KNOWN_ERROR_MESSAGES: Record<string, string> = {
  DATABASE_UNAVAILABLE:
    'Database service is currently unavailable. Please configure or reconnect PostgreSQL to load and save workspace records.',
  AI_NOT_CONFIGURED:
    'AI features are not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to enable AI proposals.',
  AI_AUTH_ERROR:
    'AI service authentication failed. Verify the server-side Gemini API key in Settings > Secrets.',
  AI_RATE_LIMITED:
    'AI service quota or rate limit reached. Please wait a moment and try again.',
  AI_TIMEOUT: 'The AI request timed out. Please try again.',
};

function resolveApiErrorMessage(
  code: string,
  status: number,
  mode: 'request' | 'download',
): string {
  if (KNOWN_ERROR_MESSAGES[code]) {
    return KNOWN_ERROR_MESSAGES[code];
  }
  if (status === 401) return 'Your session has expired. Please sign in again.';
  if (status === 403) {
    return mode === 'download'
      ? 'You do not have permission to export this document.'
      : 'You do not have permission to perform this action.';
  }
  if (status === 404) {
    return mode === 'download'
      ? 'The requested document was not found.'
      : 'The requested record was not found.';
  }
  if (status === 429 && mode === 'download') {
    return 'Too many export requests. Please wait a moment and try again.';
  }
  if (status === 503) {
    return 'This service is temporarily unavailable. Please try again later.';
  }
  if (status >= 500) {
    return mode === 'download'
      ? 'A server error occurred while generating the document. Please try again.'
      : 'A server error occurred. Please try again.';
  }
  return mode === 'download'
    ? 'Unable to export document file.'
    : `Request failed with status ${status}.`;
}

function resolveBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL as string | undefined;
  if (!configured) return '';
  return configured.replace(/\/+$/, '');
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(message: string, status: number, code = 'API_ERROR', details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  timeoutMs?: number;
  requiresAuth?: boolean;
}

async function getBearerToken(
  requiresAuth: boolean,
  forceRefresh = false,
): Promise<string | null> {
  if (!requiresAuth) return null;
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) {
    throw new ApiError('Please sign in to continue.', 401, 'UNAUTHORIZED');
  }
  return user.getIdToken(forceRefresh);
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
  hasRetriedAuth = false,
): Promise<T> {
  const {
    body,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    requiresAuth = true,
    headers: rawHeaders,
    signal: callerSignal,
    ...rest
  } = options;

  const baseUrl = resolveBaseUrl();
  const url = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
  const token = await getBearerToken(requiresAuth, hasRetriedAuth);

  const headers = new Headers(rawHeaders);
  headers.set('Accept', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let serializedBody: string | FormData | undefined;
  if (body instanceof FormData) {
    serializedBody = body;
  } else if (body !== undefined) {
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    serializedBody = JSON.stringify(body);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort('timeout'), timeoutMs);
  const onCallerAbort = () => controller.abort(callerSignal?.reason);
  if (callerSignal) {
    if (callerSignal.aborted) {
      clearTimeout(timeoutId);
      throw new ApiError('Request was cancelled.', 0, 'ABORTED');
    }
    callerSignal.addEventListener('abort', onCallerAbort, { once: true });
  }

  try {
    const response = await fetch(url, {
      ...rest,
      headers,
      body: serializedBody,
      signal: controller.signal,
    });

    if (response.status === 204) {
      return undefined as T;
    }

    const contentType = response.headers.get('content-type') ?? '';
    const isJson = contentType.includes('application/json');
    const payload = isJson ? await response.json().catch(() => null) : await response.text().catch(() => '');

    if (!response.ok) {
      const errorObj =
        payload && typeof payload === 'object' && 'error' in payload
          ? (payload as { error?: { message?: string; code?: string; details?: unknown } }).error
          : undefined;
      const resolvedCode = errorObj?.code || `HTTP_${response.status}`;

      // Refresh an expired Firebase ID token once and replay the rejected request.
      if (
        response.status === 401 &&
        resolvedCode === 'UNAUTHORIZED' &&
        requiresAuth &&
        !hasRetriedAuth &&
        auth.currentUser
      ) {
        clearTimeout(timeoutId);
        if (callerSignal) {
          callerSignal.removeEventListener('abort', onCallerAbort);
        }
        return apiRequest<T>(path, options, true);
      }

      const fallbackMessage = resolveApiErrorMessage(resolvedCode, response.status, 'request');
      throw new ApiError(
        errorObj?.message || fallbackMessage,
        response.status,
        resolvedCode,
        errorObj?.details,
      );
    }

    return payload as T;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      const isTimeout = controller.signal.reason === 'timeout';
      throw new ApiError(
        isTimeout
          ? 'The request timed out. Please check your connection and try again.'
          : 'Request was cancelled.',
        isTimeout ? 408 : 0,
        isTimeout ? 'TIMEOUT' : 'ABORTED',
      );
    }
    if (err instanceof TypeError) {
      throw new ApiError(
        'Unable to reach the server. Please check your network connection and try again.',
        0,
        'NETWORK_ERROR',
      );
    }
    throw new ApiError(
      err instanceof Error ? err.message : 'Network error. Please try again.',
      0,
      'NETWORK_ERROR',
    );
  } finally {
    clearTimeout(timeoutId);
    if (callerSignal) {
      callerSignal.removeEventListener('abort', onCallerAbort);
    }
  }
}

export async function apiDownload(
  path: string,
  fallbackFilename: string,
  hasRetriedAuth = false,
): Promise<void> {
  const baseUrl = resolveBaseUrl();
  const url = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
  const token = await getBearerToken(true, hasRetriedAuth);

  const headers = new Headers();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(url, { method: 'GET', headers });
  } catch (err) {
    if (err instanceof TypeError) {
      throw new ApiError(
        'Unable to reach the server while exporting document. Please check your network connection and try again.',
        0,
        'NETWORK_ERROR',
      );
    }
    throw new ApiError(
      err instanceof Error ? err.message : 'Network error while exporting document.',
      0,
      'NETWORK_ERROR',
    );
  }

  if (!response.ok) {
    const contentType = response.headers.get('content-type') ?? '';
    const payload = contentType.includes('application/json')
      ? await response.json().catch(() => null)
      : null;
    const errorObj =
      payload && typeof payload === 'object' && 'error' in payload
        ? (payload as { error?: { message?: string; code?: string } }).error
        : undefined;
    const resolvedCode = errorObj?.code || `HTTP_${response.status}`;

    // Refresh an expired Firebase ID token once and replay the rejected download.
    if (
      response.status === 401 &&
      resolvedCode === 'UNAUTHORIZED' &&
      !hasRetriedAuth &&
      auth.currentUser
    ) {
      return apiDownload(path, fallbackFilename, true);
    }

    const fallbackMessage = resolveApiErrorMessage(resolvedCode, response.status, 'download');
    throw new ApiError(
      errorObj?.message || fallbackMessage,
      response.status,
      resolvedCode,
    );
  }

  const blob = await response.blob();
  const disposition = response.headers.get('content-disposition') ?? '';
  const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  const asciiMatch = disposition.match(/filename="([^"]+)"/i);
  let filename = fallbackFilename;
  if (utf8Match?.[1]) {
    try {
      filename = decodeURIComponent(utf8Match[1].trim());
    } catch {
      filename = asciiMatch?.[1] || fallbackFilename;
    }
  } else if (asciiMatch?.[1]) {
    filename = asciiMatch[1];
  }
  const safeFilename = filename.replace(/[/\\]/g, '_').replace(/[\u0000-\u001f\u007f]/g, '').trim() || fallbackFilename;

  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = safeFilename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

export const apiClient = {
  get: <T>(path: string, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(path: string, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'DELETE' }),
};
