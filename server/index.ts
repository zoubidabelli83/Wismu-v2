import express, { type Express } from 'express';
import { apiNotFoundHandler, errorHandler } from './middleware/errorHandler.ts';
import { authIpRateLimit, globalApiRateLimit } from './middleware/rateLimit.ts';
import { requestLogger, securityMiddleware } from './middleware/security.ts';
import { apiV1Router } from './routes/index.ts';

export function createApp(): Express {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(securityMiddleware);
  app.use(express.json({ limit: '2mb' }));
  app.use(requestLogger);

  // Public liveness endpoint (intentionally performs no database probe or secret disclosure)
  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'wismu-api',
    });
  });

  // Global pre-auth IP rate limiting for /api/v1/* (skips /api/health and SPA routes)
  app.use('/api/v1/auth', authIpRateLimit);
  app.use('/api/v1', globalApiRateLimit, apiV1Router);

  // Return structured JSON 404 for unknown API paths (never fall through to SPA HTML)
  app.use('/api', apiNotFoundHandler);

  // Centralized error handler
  app.use(errorHandler);

  return app;
}
