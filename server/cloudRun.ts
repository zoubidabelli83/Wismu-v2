import { loadRuntimeConfig } from './config/runtimeConfig.ts';
import { pool } from './database/client.ts';
import { createApp } from './index.ts';
import { logger } from './utils/logger.ts';

const SHUTDOWN_GRACE_PERIOD_MS = 10_000;

function startCloudRunServer(): void {
  const config = loadRuntimeConfig();
  const app = createApp();
  const port = config.port;
  const host = '0.0.0.0';

  const server = app.listen(port, host, () => {
    logger.info('cloud_run_server_started', {
      port,
      host,
      mode: config.nodeEnv,
      databaseConfigured: config.sql.configured,
      databaseHostType: config.sql.hostType,
      storageProvider: config.storage.provider,
      geminiConfigured: config.ai.hasGeminiApiKey,
      corsOriginCount: config.corsAllowedOrigins.length,
    });
  });

  server.on('error', (err) => {
    logger.error('cloud_run_server_error', {
      errorName: err.name,
    });
    process.exit(1);
  });

  let shuttingDown = false;

  const shutdown = (signal: NodeJS.Signals) => {
    if (shuttingDown) return;
    shuttingDown = true;

    logger.info('cloud_run_shutdown_started', { signal });

    const forceTimer = setTimeout(() => {
      logger.warn('cloud_run_shutdown_grace_period_elapsed', {
        signal,
        gracePeriodMs: SHUTDOWN_GRACE_PERIOD_MS,
      });
      if (typeof server.closeAllConnections === 'function') {
        server.closeAllConnections();
      }
      process.exit(1);
    }, SHUTDOWN_GRACE_PERIOD_MS);
    forceTimer.unref();

    server.close(async (closeErr) => {
      if (closeErr) {
        logger.error('cloud_run_http_close_failed', {
          signal,
          errorName: closeErr.name,
        });
      } else {
        logger.info('cloud_run_http_closed', { signal });
      }

      let dbCloseFailed = false;
      try {
        await pool.end();
        logger.info('cloud_run_db_pool_closed', { signal });
      } catch (dbErr) {
        dbCloseFailed = true;
        logger.error('cloud_run_db_pool_close_failed', {
          signal,
          errorName: dbErr instanceof Error ? dbErr.name : typeof dbErr,
        });
      }

      clearTimeout(forceTimer);
      process.exit(closeErr || dbCloseFailed ? 1 : 0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

try {
  startCloudRunServer();
} catch (err) {
  logger.error('cloud_run_startup_failed', {
    errorName: err instanceof Error ? err.name : typeof err,
  });
  process.exit(1);
}
