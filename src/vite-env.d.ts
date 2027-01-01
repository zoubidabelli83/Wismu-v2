/// <reference types="vite/client" />

/**
 * Public, browser-safe environment variables exposed to Vite.
 * NEVER place database credentials, Gemini API keys, service-account keys,
 * or any backend secret in a VITE_* variable.
 */
interface ImportMetaEnv {
  /** Optional Cloud Run API base URL (leave unset for same-origin /api rewrites). */
  readonly VITE_API_BASE_URL?: string;

  /**
   * Optional public Firebase web config descriptors.
   * Currently loaded from `firebase-applet-config.json` (project: stalwart-outlet-gtpdm).
   */
  readonly VITE_FIREBASE_API_KEY?: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string;
  readonly VITE_FIREBASE_PROJECT_ID?: string;
  readonly VITE_FIREBASE_APP_ID?: string;
  readonly VITE_FIREBASE_STORAGE_BUCKET?: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
