export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(
    statusCode: number,
    code: string,
    message: string,
    options?: { details?: unknown; cause?: unknown },
  ) {
    super(message, options?.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = options?.details;
  }
}

export function badRequest(message: string, details?: unknown): AppError {
  return new AppError(400, 'BAD_REQUEST', message, { details });
}

export function unauthorized(message = 'Authentication is required.'): AppError {
  return new AppError(401, 'UNAUTHORIZED', message);
}

export function forbidden(message = 'You do not have permission to access this resource.'): AppError {
  return new AppError(403, 'FORBIDDEN', message);
}

export function notFound(message = 'The requested resource was not found.'): AppError {
  return new AppError(404, 'NOT_FOUND', message);
}

export function conflict(message: string): AppError {
  return new AppError(409, 'CONFLICT', message);
}

export function serviceUnavailable(message: string, code = 'SERVICE_UNAVAILABLE'): AppError {
  return new AppError(503, code, message);
}

export function internalError(message = 'An internal server error occurred.', cause?: unknown): AppError {
  return new AppError(500, 'INTERNAL_ERROR', message, { cause });
}
