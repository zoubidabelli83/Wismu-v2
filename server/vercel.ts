import { createApp } from './index.ts';

/**
 * Vercel Serverless Function entry point.
 *
 * Exports the shared Express application created by `createApp()` without
 * calling `app.listen()`. Storage initialization is intentionally deferred
 * to per-request handling so cold starts remain fast and liveness probes
 * (`/api/health`) are never blocked by external services; GCS remains
 * fail-closed on upload/download when misconfigured.
 */
const app = createApp();

export default app;
