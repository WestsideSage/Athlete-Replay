// instrumentation-client.ts
import * as Sentry from "@sentry/nextjs";

// Off by default in dev. Set NEXT_PUBLIC_ENABLE_TELEMETRY=true to enable.
if (process.env.NEXT_PUBLIC_ENABLE_TELEMETRY === "true") {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    tracesSampleRate: 1.0,
    integrations: [Sentry.browserTracingIntegration()],
  });
}
