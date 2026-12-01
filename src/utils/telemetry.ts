import type { App } from 'vue';

export interface TelemetryConfig {
  app?: App;
  dsn?: string;
  environment?: string;
  release?: string;
  tracesSampleRate?: number;
}

/**
 * Lazy-initialize Sentry Vue error tracking only when a DSN is configured.
 * Adds 0 kB to the initial bundle when disabled.
 */
export async function initErrorTracking(config: TelemetryConfig): Promise<boolean> {
  if (!config.dsn) return false;
  const Sentry = await import('@sentry/vue');
  Sentry.init({
    app: config.app,
    dsn: config.dsn,
    environment: config.environment ?? 'production',
    release: config.release,
    tracesSampleRate: config.tracesSampleRate ?? 0.1
  });
  return true;
}
