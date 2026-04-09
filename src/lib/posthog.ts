// src/lib/posthog.ts
import { PostHog } from "posthog-node";
import { env } from "@/env";

let client: PostHog | null = null;

/**
 * Returns a PostHog server client, or null if telemetry is off or key is not set.
 * Safe to call in any server-side code — no-op when telemetry is disabled.
 */
export function getPostHogServer(): PostHog | null {
  if (env.ENABLE_TELEMETRY !== "true") return null;
  if (!env.NEXT_PUBLIC_POSTHOG_KEY) return null;

  if (!client) {
    client = new PostHog(env.NEXT_PUBLIC_POSTHOG_KEY, {
      host: env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com",
      flushAt: 1,
      flushInterval: 0,
    });
  }

  return client;
}
