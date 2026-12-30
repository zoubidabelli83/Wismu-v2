export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const REDACTED_KEYS = new Set([
  'authorization',
  'cookie',
  'set-cookie',
  'password',
  'sql_password',
  'sql_admin_password',
  'gemini_api_key',
  'token',
  'idtoken',
  'secret',
  'apikey',
  'api_key',
]);

function redactValue(value: unknown, depth = 0): unknown {
  if (depth > 4 || value === null || value === undefined) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.slice(0, 25).map((item) => redactValue(item, depth + 1));
  }
  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
    };
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (REDACTED_KEYS.has(k.toLowerCase())) {
        out[k] = '[REDACTED]';
      } else {
        out[k] = redactValue(v, depth + 1);
      }
    }
    return out;
  }
  return value;
}

function writeLog(level: LogLevel, event: string, meta?: Record<string, unknown>): void {
  const payload = {
    level,
    service: 'wismu-api',
    event,
    timestamp: new Date().toISOString(),
    ...(meta ? (redactValue(meta) as Record<string, unknown>) : {}),
  };

  const line = JSON.stringify(payload);
  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  debug: (event: string, meta?: Record<string, unknown>) => writeLog('debug', event, meta),
  info: (event: string, meta?: Record<string, unknown>) => writeLog('info', event, meta),
  warn: (event: string, meta?: Record<string, unknown>) => writeLog('warn', event, meta),
  error: (event: string, meta?: Record<string, unknown>) => writeLog('error', event, meta),
};
