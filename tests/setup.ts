// tests/setup.ts
/// <reference types="vitest/globals" />
import { sql } from "drizzle-orm";
import { db } from "../src/db/client";

beforeEach(async () => {
  // Wipe all test data between tests. singleFork mode prevents races.
  await db.execute(
    sql`TRUNCATE athlete_intake_drafts, outreach_records, prospect_cards, athletes, programs CASCADE`
  );
});
