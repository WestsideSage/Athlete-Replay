// sentry.server.config.ts
import * as Sentry from "@sentry/nextjs";
import { env } from "./src/env";

if (env.ENABLE_TELEMETRY === "true") {
  Sentry.init({
    dsn: env.SENTRY_DSN,
    tracesSampleRate: 1.0,
  });
}
