import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './server/index.ts';
import { errorHandler } from './server/middleware/errorHandler.ts';
import { initializeStorageOnStartup } from './server/services/gcsStorageService.ts';
import { logger } from './server/utils/logger.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer(): Promise<void> {
  await initializeStorageOnStartup();
  const app = createApp();
  const isProd = process.env['NODE_ENV'] === 'production';
  const port = Number(process.env['PORT'] || 3000);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Keep error handler at the end of the stack
  app.use(errorHandler);

  app.listen(port, '0.0.0.0', () => {
    logger.info('server_started', {
      port,
      mode: isProd ? 'production' : 'development',
    });
  });
}

startServer().catch((err) => {
  logger.error('server_startup_failed', {
    message: err instanceof Error ? err.message : String(err),
  });
  process.exit(1);
});
