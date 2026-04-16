# Session 1 Scaffold Implementation Plan

> Historical note: this file predates the Phase A schema reconciliation. It still describes the old `programs` shape and `ProspectMatch` TODO. Use it only as implementation history, not as the current source of truth.

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Scaffold Next.js 15 + TypeScript + Drizzle + Neon data layer — typed schemas, committed migration SQL, query functions, and passing smoke tests — so Sessions 2–4 have a typed foundation.

**Architecture:** Single Next.js app scaffolded in-place (`pnpm create next-app .`). `drizzle-orm/neon-http` driver throughout (Edge-compatible for Session 3's Coach Preview Page). Three Neon branches (main/dev/test); migrations via `drizzle-kit generate` + commit + `migrate` — never `push`. Vitest smoke tests run against the test branch with `TRUNCATE` between tests.

**Tech Stack:** Next.js 15, React 19, TypeScript 5.6+, Drizzle ORM 0.36, @neondatabase/serverless, @t3-oss/env-nextjs + zod, Vitest 2, @sentry/nextjs 8, posthog-node 4, dotenv-cli, eslint-plugin-drizzle

---

## Task 1: Scaffold the Next.js app in-place

**Files:**
- Create: everything via `create-next-app`
- Create: `.nvmrc`

**Step 1: Run the scaffold command**

Working directory is `C:\GPT5-Projects\Athlete Replay`. The `.` target scaffolds into the current directory — `docs/` will be left untouched.

```bash
pnpm create next-app@latest . --typescript --eslint --app --src-dir --no-tailwind --import-alias "@/*" --use-pnpm
```

When prompted about the existing directory: confirm yes. When prompted about Turbopack: **No** (keep standard webpack for now — Sentry v8 integration is more predictable without it in Session 1).

**Step 2: Pin Node version**

```bash
echo "20" > .nvmrc
```

**Step 3: Verify scaffold**

```bash
pnpm build
```

Expected: exits 0. The placeholder `src/app/page.tsx` compiles fine.

---

## Task 2: Install dependencies

**Step 1: Install runtime dependencies**

```bash
pnpm add drizzle-orm @neondatabase/serverless @t3-oss/env-nextjs zod @sentry/nextjs posthog-node
```

**Step 2: Install dev dependencies**

```bash
pnpm add -D drizzle-kit vitest tsx dotenv-cli eslint-plugin-drizzle prettier @types/node
```

(`@types/node` may already be present from the scaffold — `pnpm add -D` is idempotent.)

**Step 3: Verify install**

```bash
pnpm list drizzle-orm drizzle-kit @neondatabase/serverless vitest
```

Expected: all four appear with versions.

---

## Task 3: Env files and .gitignore

**Files:**
- Create: `.env.example`
- Create: `.env.local` (gitignored)
- Create: `.env.test` (gitignored)
- Modify: `.gitignore`

**Step 1: Create `.env.example`** (committed — no secrets)

```bash
cat > .env.example << 'EOF'
# Copy to .env.local for dev, .env.test for test runs. Never commit either.

# Neon branch connection string (get from Neon dashboard > your branch > Connect)
DATABASE_URL=postgresql://...

# Observability — off by default in dev. Set to "true" to emit.
SENTRY_DSN=
NEXT_PUBLIC_SENTRY_DSN=
ENABLE_TELEMETRY=false
NEXT_PUBLIC_ENABLE_TELEMETRY=false

# PostHog
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
EOF
```

**Step 2: Create `.env.local`** (dev branch — gitignored)

```bash
cat > .env.local << 'EOF'
DATABASE_URL=<your-neon-dev-branch-connection-string>
ENABLE_TELEMETRY=false
NEXT_PUBLIC_ENABLE_TELEMETRY=false
EOF
```

**Step 3: Create `.env.test`** (test branch — gitignored)

```bash
cat > .env.test << 'EOF'
DATABASE_URL=<your-neon-test-branch-connection-string>
ENABLE_TELEMETRY=false
NEXT_PUBLIC_ENABLE_TELEMETRY=false
EOF
```

**Step 4: Tighten `.gitignore`**

The scaffold's `.gitignore` excludes `.env*.local` (catches `.env.local`) but NOT `.env.test`. Append:

```bash
echo "" >> .gitignore
echo "# Additional env files" >> .gitignore
echo ".env.test" >> .gitignore
echo ".env.*.local" >> .gitignore
```

**Step 5: Verify both files are ignored**

```bash
git check-ignore -v .env.test .env.local
```

Expected: both lines report a match. If git isn't initialized yet, skip this and come back after Task 24 step 1.

---

## Task 4: Environment validation (`src/env.ts`)

**Files:**
- Create: `src/env.ts`

**Step 1: Create the file**

```ts
// src/env.ts
import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.string().url(),
    SENTRY_DSN: z.string().url().optional(),
    ENABLE_TELEMETRY: z.enum(["true", "false"]).default("false"),
  },
  client: {
    NEXT_PUBLIC_SENTRY_DSN: z.string().url().optional(),
    NEXT_PUBLIC_POSTHOG_KEY: z.string().optional(),
    NEXT_PUBLIC_POSTHOG_HOST: z.string().url().optional(),
    NEXT_PUBLIC_ENABLE_TELEMETRY: z.enum(["true", "false"]).default("false"),
  },
  runtimeEnv: {
    DATABASE_URL: process.env.DATABASE_URL,
    SENTRY_DSN: process.env.SENTRY_DSN,
    ENABLE_TELEMETRY: process.env.ENABLE_TELEMETRY,
    NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
    NEXT_PUBLIC_POSTHOG_KEY: process.env.NEXT_PUBLIC_POSTHOG_KEY,
    NEXT_PUBLIC_POSTHOG_HOST: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    NEXT_PUBLIC_ENABLE_TELEMETRY: process.env.NEXT_PUBLIC_ENABLE_TELEMETRY,
  },
});
```

**Step 2: Verify it compiles**

```bash
pnpm tsc --noEmit
```

Expected: no errors. (May warn about missing env at build time — that's fine, we haven't wired the Next.js build yet.)

---

## Task 5: Tighten TypeScript config

**Files:**
- Modify: `tsconfig.json`

**Step 1: Add stricter flags**

Open `tsconfig.json`. Inside `"compilerOptions"`, add these two lines (the `strict` flag from the scaffold already enables the base set):

```json
"noUncheckedIndexedAccess": true,
"exactOptionalPropertyTypes": true
```

**Step 2: Verify**

```bash
pnpm tsc --noEmit
```

Expected: exits 0. If existing scaffold code breaks, fix the specific violations (they'll be obvious — usually array index access now typed as `T | undefined`).

---

## Task 6: Update `package.json` scripts

**Files:**
- Modify: `package.json`

**Step 1: Replace the `scripts` block**

The scaffold generates: `dev`, `build`, `start`, `lint`. Replace with:

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint",
  "test": "dotenv -e .env.test -- vitest run",
  "test:watch": "dotenv -e .env.test -- vitest",
  "db:generate": "drizzle-kit generate",
  "db:migrate:dev": "dotenv -e .env.local -- drizzle-kit migrate",
  "db:migrate:test": "dotenv -e .env.test -- drizzle-kit migrate",
  "db:studio:dev": "dotenv -e .env.local -- drizzle-kit studio"
}
```

---

## Task 7: ESLint (drizzle rules) and Prettier

**Files:**
- Modify: `eslint.config.mjs` (or `.eslintrc.json` — check what the scaffold generated)
- Create: `.prettierrc`

**Step 1: Check what ESLint config the scaffold created**

```bash
ls eslint*
```

Next.js 15 scaffolds `eslint.config.mjs` (ESLint v9 flat config). If you see `.eslintrc.json`, use the legacy format in Step 2b instead.

**Step 2a: If `eslint.config.mjs` exists — flat config format**

```js
// eslint.config.mjs
import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";
import drizzle from "eslint-plugin-drizzle";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({ baseDirectory: __dirname });

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    plugins: { drizzle },
    rules: {
      "drizzle/enforce-delete-with-where": ["error", { drizzleObjectName: ["db"] }],
      "drizzle/enforce-update-with-where": ["error", { drizzleObjectName: ["db"] }],
    },
  },
];

export default eslintConfig;
```

**Step 2b: If `.eslintrc.json` exists — legacy format**

```json
{
  "extends": ["next/core-web-vitals"],
  "plugins": ["drizzle"],
  "rules": {
    "drizzle/enforce-delete-with-where": ["error", { "drizzleObjectName": ["db"] }],
    "drizzle/enforce-update-with-where": ["error", { "drizzleObjectName": ["db"] }]
  }
}
```

**Step 3: Create `.prettierrc`**

```json
{
  "semi": true,
  "singleQuote": false,
  "trailingComma": "es5",
  "printWidth": 100,
  "tabWidth": 2
}
```

**Step 4: Verify lint passes on the scaffold**

```bash
pnpm lint
```

Expected: exits 0 (no drizzle violations yet — the query functions don't exist).

---

## Task 8: Drizzle config and client

**Files:**
- Create: `drizzle.config.ts`
- Create: `src/db/client.ts`

**Step 1: Create `drizzle.config.ts`** (project root)

```ts
// drizzle.config.ts
import type { Config } from "drizzle-kit";

export default {
  out: "./drizzle",
  dialect: "postgresql",
  schema: "./src/db/schema",
} satisfies Config;
```

**Step 2: Create `src/db/client.ts`**

```ts
// src/db/client.ts
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { env } from "@/env";
import * as schema from "./schema";

const sql = neon(env.DATABASE_URL);
export const db = drizzle(sql, { schema });
```

This file must only import from `drizzle-orm/neon-http` and `@neondatabase/serverless` — never `pg` or `drizzle-orm/node-postgres`. This is the Edge compatibility guarantee for Session 3.

---

## Task 9: Shared enums schema

**Files:**
- Create: `src/db/schema/shared.ts`

**Step 1: Create the file**

```ts
// src/db/schema/shared.ts
import { pgEnum } from "drizzle-orm/pg-core";

export const positionEnum = pgEnum("position", ["PG", "SG", "SF", "PF", "C"]);
export const divisionEnum = pgEnum("division", ["D1", "D2", "D3", "NAIA"]);
export const dominantHandEnum = pgEnum("dominant_hand", ["left", "right", "ambidextrous"]);
```

---

## Task 10: Athletes schema

**Files:**
- Create: `src/db/schema/athletes.ts`

**Step 1: Create the file**

```ts
// src/db/schema/athletes.ts
import {
  pgTable,
  uuid,
  text,
  date,
  integer,
  boolean,
  timestamp,
  jsonb,
  numeric,
} from "drizzle-orm/pg-core";
import { positionEnum, divisionEnum, dominantHandEnum } from "./shared";

export const athletes = pgTable("athletes", {
  id: uuid("id").primaryKey().defaultRandom(),

  // Identity
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  dateOfBirth: date("date_of_birth").notNull(),
  pronouns: text("pronouns"),
  email: text("email").notNull().unique(),
  phone: text("phone"),

  // Enrollment
  currentSchool: text("current_school").notNull(),
  division: divisionEnum("division").notNull(),
  classYear: integer("class_year").notNull(),
  expectedGradDate: date("expected_grad_date"),
  yearsEligibilityRemaining: integer("years_eligibility_remaining").notNull(),

  // Athletic
  primaryPosition: positionEnum("primary_position").notNull(),
  secondaryPosition: positionEnum("secondary_position"),
  heightInches: integer("height_inches"),
  weightLbs: integer("weight_lbs"),
  wingspanInches: integer("wingspan_inches"),
  dominantHand: dominantHandEnum("dominant_hand"),

  // Performance — per-game stats
  // Shooting percentages are stored as decimal fractions (0.000–1.000), not 0–100.
  // The Session 2 intake form converts on input.
  ppg: numeric("ppg", { precision: 4, scale: 1 }),
  rpg: numeric("rpg", { precision: 4, scale: 1 }),
  apg: numeric("apg", { precision: 4, scale: 1 }),
  spg: numeric("spg", { precision: 4, scale: 1 }),
  bpg: numeric("bpg", { precision: 4, scale: 1 }),
  fgPct: numeric("fg_pct", { precision: 5, scale: 3 }),
  threePtPct: numeric("three_pt_pct", { precision: 5, scale: 3 }),
  ftPct: numeric("ft_pct", { precision: 5, scale: 3 }),
  statSeason: text("stat_season"),
  statSource: text("stat_source"),

  // Film — jsonb for now; TODO: promote to film_links child table in Session 2
  // when the intake form needs per-link validation
  filmLinks: jsonb("film_links")
    .$type<{ url: string; label: string; season: string }[]>()
    .notNull()
    .default([]),

  // Academic
  cumulativeGpa: numeric("cumulative_gpa", { precision: 3, scale: 2 }),
  satScore: integer("sat_score"),
  actScore: integer("act_score"),
  intendedMajor: text("intended_major"),
  academicPriorities: text("academic_priorities").array().notNull().default([]),

  // Intent
  targetDivisions: divisionEnum("target_divisions").array().notNull().default([]),
  geographicPreferences: text("geographic_preferences").array().notNull().default([]),
  programSizePreference: text("program_size_preference"),
  climateOk: boolean("climate_ok"),
  costSensitivity: text("cost_sensitivity"),

  // Verification — booleans + per-flag timestamps (audit table deferred to Phase 2)
  idVerified: boolean("id_verified").notNull().default(false),
  idVerifiedAt: timestamp("id_verified_at", { withTimezone: true }),
  transcriptVerified: boolean("transcript_verified").notNull().default(false),
  transcriptVerifiedAt: timestamp("transcript_verified_at", { withTimezone: true }),
  filmReviewed: boolean("film_reviewed").notNull().default(false),
  filmReviewedAt: timestamp("film_reviewed_at", { withTimezone: true }),

  intakeCompletedAt: timestamp("intake_completed_at", { withTimezone: true }),

  // Audit
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  // $onUpdate is required — defaultNow() alone only fires on INSERT, not UPDATE
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type Athlete = typeof athletes.$inferSelect;
export type NewAthlete = typeof athletes.$inferInsert;
```

---

## Task 11: Programs schema

**Files:**
- Create: `src/db/schema/programs.ts`

**Step 1: Create the file**

```ts
// src/db/schema/programs.ts
import { pgTable, uuid, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { positionEnum, divisionEnum } from "./shared";

export const programs = pgTable("programs", {
  id: uuid("id").primaryKey().defaultRandom(),

  schoolName: text("school_name").notNull(),
  division: divisionEnum("division").notNull(),
  conference: text("conference"),
  location: text("location").notNull(), // e.g. "Seattle, WA"

  headCoach: text("head_coach"),
  recruitingCoordinator: text("recruiting_coordinator"),

  // Roster needs
  openScholarships: integer("open_scholarships"),
  walkOnSpots: integer("walk_on_spots"),
  positionsNeeded: positionEnum("positions_needed").array().notNull().default([]),
  classYearsRecruiting: integer("class_years_recruiting").array().notNull().default([]),

  // Style / fit signals
  playStyle: text("play_style").array().notNull().default([]), // 'pace', 'pack-line-d', 'motion'

  // Academic profile — nested object, jsonb
  academicProfile: jsonb("academic_profile")
    .$type<{ avgGpa?: number; avgTestScore?: number; majorsOffered: string[] }>()
    .notNull()
    .default({ majorsOffered: [] }),

  // Verification (Phase 2 only — stored now to avoid a migration later)
  verifiedCoachEmails: text("verified_coach_emails").array().notNull().default([]),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),

  // Audit
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type Program = typeof programs.$inferSelect;
export type NewProgram = typeof programs.$inferInsert;
```

---

## Task 12: Schema index and ProspectMatch TODO

**Files:**
- Create: `src/db/schema/index.ts`
- Create: `src/db/schema/TODO.md`

**Step 1: Create `src/db/schema/index.ts`**

```ts
// src/db/schema/index.ts
export * from "./shared";
export * from "./athletes";
export * from "./programs";
```

**Step 2: Create `src/db/schema/TODO.md`**

```markdown
# ProspectMatch — deferred to Session 2

The `ProspectMatch` table (Section 8.3 of the MVP doc) is not in Session 1 scope.
No caller exists yet. Add it in Session 2 when the intake form is built and there
is something to match against.

Fields: athleteId, programId, fitScore (1-100, internal only), fitReasons (string[]),
outreachStatus enum('not_sent','drafted','sent','responded','passed'), notes.
```

**Step 3: Verify TypeScript compiles with the full schema**

```bash
pnpm tsc --noEmit
```

Expected: exits 0.

---

## Task 13: Vitest config and test setup

**Files:**
- Create: `vitest.config.ts`
- Create: `tests/setup.ts`

**Step 1: Create `vitest.config.ts`**

```ts
// vitest.config.ts
import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    pool: "forks",
    poolOptions: {
      forks: {
        singleFork: true, // prevents racey TRUNCATE between parallel test files
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

**Step 2: Create `tests/setup.ts`**

```ts
// tests/setup.ts
import { sql } from "drizzle-orm";
import { db } from "../src/db/client";

beforeEach(async () => {
  // Wipe all test data between tests. singleFork mode above prevents races.
  await db.execute(sql`TRUNCATE athletes, programs CASCADE`);
});
```

---

## Task 14: Generate migration and apply to both branches

**Step 1: Generate the migration file**

```bash
pnpm db:generate --name initial
```

Expected output: creates `drizzle/0000_initial_initial.sql` (or similar name) and `drizzle/meta/_journal.json`.

**Step 2: Inspect the generated SQL**

```bash
cat drizzle/0000_initial_initial.sql
```

Confirm it contains `CREATE TYPE "position"`, `CREATE TYPE "division"`, `CREATE TYPE "dominant_hand"`, `CREATE TABLE "athletes"`, `CREATE TABLE "programs"`. If anything looks wrong, fix the schema and re-run `db:generate`.

**Step 3: Apply migration to the dev branch**

```bash
pnpm db:migrate:dev
```

Expected: `[✓] migrations applied` (or similar Drizzle output). No errors.

**Step 4: Apply migration to the test branch**

```bash
pnpm db:migrate:test
```

Expected: same success output. Both branches now have the same schema.

---

## Task 15: Write failing athlete smoke tests (TDD step 1)

**Files:**
- Create: `tests/athletes.test.ts`

**Step 1: Create the test file**

The query functions don't exist yet — this file will fail to compile or produce import errors when run.

```ts
// tests/athletes.test.ts
import { describe, it, expect } from "vitest";
import {
  createAthlete,
  getAthleteById,
  listAthletes,
  updateAthlete,
  deleteAthlete,
} from "../src/db/queries/athletes";
import type { NewAthlete } from "../src/db/schema";

const minimalAthlete: NewAthlete = {
  firstName: "Test",
  lastName: "Player",
  dateOfBirth: "2003-01-15",
  email: "test@example.com",
  currentSchool: "Columbia Basin College",
  division: "D2",
  classYear: 2027,
  yearsEligibilityRemaining: 2,
  primaryPosition: "PG",
};

describe("athletes CRUD", () => {
  it("creates and retrieves an athlete by id", async () => {
    const created = await createAthlete(minimalAthlete);
    expect(created.id).toBeTruthy();
    expect(created.email).toBe("test@example.com");

    const found = await getAthleteById(created.id);
    expect(found).toBeDefined();
    expect(found!.id).toBe(created.id);
  });

  it("lists athletes ordered by createdAt descending", async () => {
    await createAthlete({ ...minimalAthlete, email: "a@example.com" });
    await createAthlete({ ...minimalAthlete, email: "b@example.com" });
    const list = await listAthletes();
    expect(list).toHaveLength(2);
    expect(list[0]!.createdAt >= list[1]!.createdAt).toBe(true);
  });

  it("updates an athlete and advances updatedAt", async () => {
    const created = await createAthlete(minimalAthlete);
    await new Promise((r) => setTimeout(r, 50)); // ensure timestamps differ
    const updated = await updateAthlete(created.id, { firstName: "Updated" });
    expect(updated?.firstName).toBe("Updated");
    expect(updated!.updatedAt > created.updatedAt).toBe(true);
  });

  it("deletes an athlete", async () => {
    const created = await createAthlete(minimalAthlete);
    const deleted = await deleteAthlete(created.id);
    expect(deleted).toBe(true);

    const found = await getAthleteById(created.id);
    expect(found).toBeUndefined();
  });

  it("returns undefined for a non-existent id", async () => {
    const found = await getAthleteById("00000000-0000-0000-0000-000000000000");
    expect(found).toBeUndefined();
  });
});
```

**Step 2: Run tests — expect failure**

```bash
pnpm test
```

Expected: fails with a module-not-found or TypeScript error on `../src/db/queries/athletes`. That's correct. Proceed to Task 16.

---

## Task 16: Implement athlete query functions (TDD step 2)

**Files:**
- Create: `src/db/queries/athletes.ts`

**Step 1: Create the file**

```ts
// src/db/queries/athletes.ts
import { eq, desc } from "drizzle-orm";
import { db } from "../client";
import { athletes } from "../schema";
import type { Athlete, NewAthlete } from "../schema";

export async function getAthleteById(id: string): Promise<Athlete | undefined> {
  const result = await db.select().from(athletes).where(eq(athletes.id, id)).limit(1);
  return result[0];
}

export async function listAthletes(opts?: {
  limit?: number;
  offset?: number;
}): Promise<Athlete[]> {
  return db
    .select()
    .from(athletes)
    .orderBy(desc(athletes.createdAt))
    .limit(opts?.limit ?? 100)
    .offset(opts?.offset ?? 0);
}

export async function createAthlete(input: NewAthlete): Promise<Athlete> {
  const result = await db.insert(athletes).values(input).returning();
  if (!result[0]) throw new Error("Insert returned no rows");
  return result[0];
}

export async function updateAthlete(
  id: string,
  patch: Partial<NewAthlete>
): Promise<Athlete | undefined> {
  const result = await db
    .update(athletes)
    .set(patch)
    .where(eq(athletes.id, id))
    .returning();
  return result[0];
}

export async function deleteAthlete(id: string): Promise<boolean> {
  const result = await db
    .delete(athletes)
    .where(eq(athletes.id, id))
    .returning({ id: athletes.id });
  return result.length > 0;
}
```

**Step 2: Run tests — expect athlete tests to pass**

```bash
pnpm test
```

Expected: `tests/athletes.test.ts` passes (5 tests). If `tests/programs.test.ts` doesn't exist yet, only athletes run. Proceed.

**Step 3: Commit**

```bash
git add src/db/schema/ src/db/client.ts src/db/queries/athletes.ts tests/athletes.test.ts tests/setup.ts vitest.config.ts drizzle/
git commit -m "feat: athletes schema, query layer, and smoke tests"
```

---

## Task 17: Write failing program smoke tests (TDD step 1)

**Files:**
- Create: `tests/programs.test.ts`

**Step 1: Create the test file**

```ts
// tests/programs.test.ts
import { describe, it, expect } from "vitest";
import {
  createProgram,
  getProgramById,
  listPrograms,
  updateProgram,
  deleteProgram,
} from "../src/db/queries/programs";
import type { NewProgram } from "../src/db/schema";

const minimalProgram: NewProgram = {
  schoolName: "University of Washington",
  division: "D1",
  location: "Seattle, WA",
};

describe("programs CRUD", () => {
  it("creates and retrieves a program by id", async () => {
    const created = await createProgram(minimalProgram);
    expect(created.id).toBeTruthy();
    expect(created.schoolName).toBe("University of Washington");

    const found = await getProgramById(created.id);
    expect(found).toBeDefined();
    expect(found!.id).toBe(created.id);
  });

  it("lists programs ordered by createdAt descending", async () => {
    await createProgram({ ...minimalProgram, schoolName: "Oregon" });
    await createProgram({ ...minimalProgram, schoolName: "Oregon State" });
    const list = await listPrograms();
    expect(list).toHaveLength(2);
    expect(list[0]!.createdAt >= list[1]!.createdAt).toBe(true);
  });

  it("updates a program and advances updatedAt", async () => {
    const created = await createProgram(minimalProgram);
    await new Promise((r) => setTimeout(r, 50));
    const updated = await updateProgram(created.id, { headCoach: "Coach Name" });
    expect(updated?.headCoach).toBe("Coach Name");
    expect(updated!.updatedAt > created.updatedAt).toBe(true);
  });

  it("deletes a program", async () => {
    const created = await createProgram(minimalProgram);
    const deleted = await deleteProgram(created.id);
    expect(deleted).toBe(true);

    const found = await getProgramById(created.id);
    expect(found).toBeUndefined();
  });

  it("returns undefined for a non-existent id", async () => {
    const found = await getProgramById("00000000-0000-0000-0000-000000000000");
    expect(found).toBeUndefined();
  });
});
```

**Step 2: Run tests — programs fail, athletes still pass**

```bash
pnpm test
```

Expected: athletes (5 passing), programs (5 failing — module not found). Correct. Proceed.

---

## Task 18: Implement program query functions (TDD step 2)

**Files:**
- Create: `src/db/queries/programs.ts`

**Step 1: Create the file**

```ts
// src/db/queries/programs.ts
import { eq, desc } from "drizzle-orm";
import { db } from "../client";
import { programs } from "../schema";
import type { Program, NewProgram } from "../schema";

export async function getProgramById(id: string): Promise<Program | undefined> {
  const result = await db.select().from(programs).where(eq(programs.id, id)).limit(1);
  return result[0];
}

export async function listPrograms(opts?: {
  limit?: number;
  offset?: number;
}): Promise<Program[]> {
  return db
    .select()
    .from(programs)
    .orderBy(desc(programs.createdAt))
    .limit(opts?.limit ?? 100)
    .offset(opts?.offset ?? 0);
}

export async function createProgram(input: NewProgram): Promise<Program> {
  const result = await db.insert(programs).values(input).returning();
  if (!result[0]) throw new Error("Insert returned no rows");
  return result[0];
}

export async function updateProgram(
  id: string,
  patch: Partial<NewProgram>
): Promise<Program | undefined> {
  const result = await db
    .update(programs)
    .set(patch)
    .where(eq(programs.id, id))
    .returning();
  return result[0];
}

export async function deleteProgram(id: string): Promise<boolean> {
  const result = await db
    .delete(programs)
    .where(eq(programs.id, id))
    .returning({ id: programs.id });
  return result.length > 0;
}
```

**Step 2: Run all tests — all 10 should pass**

```bash
pnpm test
```

Expected: 10 passing (5 athletes + 5 programs). If any fail, read the error — likely a Neon connection issue or a TypeScript mismatch in the test fixture.

**Step 3: Commit**

```bash
git add src/db/queries/programs.ts tests/programs.test.ts
git commit -m "feat: programs schema, query layer, and smoke tests"
```

---

## Task 19: Wire Sentry (server + edge)

**Files:**
- Create: `sentry.server.config.ts`
- Create: `sentry.edge.config.ts`
- Create: `src/lib/sentry.ts`
- Modify: `instrumentation.ts`
- Create: `instrumentation-client.ts`

**Step 1: Create `sentry.server.config.ts`**

```ts
// sentry.server.config.ts
import * as Sentry from "@sentry/nextjs";
import { env } from "./src/env";

if (env.ENABLE_TELEMETRY === "true") {
  Sentry.init({
    dsn: env.SENTRY_DSN,
    tracesSampleRate: 1.0,
  });
}
```

**Step 2: Create `sentry.edge.config.ts`**

```ts
// sentry.edge.config.ts
import * as Sentry from "@sentry/nextjs";
import { env } from "./src/env";

if (env.ENABLE_TELEMETRY === "true") {
  Sentry.init({
    dsn: env.SENTRY_DSN,
    tracesSampleRate: 1.0,
  });
}
```

**Step 3: Create `src/lib/sentry.ts`** (re-export for app code)

```ts
// src/lib/sentry.ts
export { captureException, captureMessage } from "@sentry/nextjs";
```

**Step 4: Replace or create `instrumentation.ts`**

If the scaffold created `instrumentation.ts`, replace its contents. If not, create it.

```ts
// instrumentation.ts
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./sentry.server.config");
  }
  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./sentry.edge.config");
  }
}
```

**Step 5: Create `instrumentation-client.ts`**

```ts
// instrumentation-client.ts
import * as Sentry from "@sentry/nextjs";

// Gated on NEXT_PUBLIC_ENABLE_TELEMETRY so it's off in dev by default.
if (process.env.NEXT_PUBLIC_ENABLE_TELEMETRY === "true") {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    tracesSampleRate: 1.0,
  });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
```

---

## Task 20: Wire PostHog

**Files:**
- Create: `src/lib/posthog.ts`

**Step 1: Create the file**

```ts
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
```

---

## Task 21: Minimal app pages

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/app/page.tsx`

**Step 1: Simplify `src/app/layout.tsx`**

The scaffold generates a layout with Google Fonts and metadata. Replace with a minimal version (no Tailwind, no fonts — those come in Session 2):

```tsx
// src/app/layout.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Athlete Replay",
  description: "Concierge recruiting for JUCO women's basketball transfers.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

**Step 2: Simplify `src/app/page.tsx`**

```tsx
// src/app/page.tsx
export default function Home() {
  return <main>Athlete Replay — scaffold</main>;
}
```

**Step 3: Delete `src/app/globals.css` if it imports Tailwind or Next.js font utilities**

If the file only contains CSS resets, keep it. If it has `@tailwind` directives or `next/font` references that will break the build, delete it and remove the import from `layout.tsx`.

---

## Task 22: Verify the full build

**Step 1: TypeScript strict pass**

```bash
pnpm tsc --noEmit
```

Expected: exits 0.

**Step 2: Lint pass (including drizzle rules)**

```bash
pnpm lint
```

Expected: exits 0.

**Step 3: Deliberate lint violation test**

Add this line temporarily to `src/db/queries/athletes.ts`:
```ts
await db.delete(athletes); // missing .where() — should fail lint
```

Run:
```bash
pnpm lint
```

Expected: fails with `drizzle/enforce-delete-with-where`. Revert the line.

**Step 4: All tests pass**

```bash
pnpm test
```

Expected: 10 passing.

**Step 5: Production build**

```bash
pnpm build
```

Expected: exits 0. Next.js compiles all routes successfully.

---

## Task 23: Telemetry smoke test

**Step 1: Enable telemetry temporarily**

Add to `.env.local`:
```
ENABLE_TELEMETRY=true
NEXT_PUBLIC_ENABLE_TELEMETRY=true
```

(No DSN needed for this test — the Sentry client is init'd but won't flush to any project.)

**Step 2: Start dev server and check logs**

```bash
pnpm dev
```

Expected: server starts, no unhandled errors from Sentry/PostHog init. A warning like "Sentry DSN is empty" is acceptable — it confirms the init code ran.

**Step 3: Revert**

Set both vars back to `false` in `.env.local`.

---

## Task 24: Security checks, git init, and commit

**Step 1: Initialize git** (if not already done by the scaffold)

```bash
git init
git branch -m main
```

**Step 2: Verify env files are ignored**

```bash
git check-ignore -v .env.test .env.local
```

Expected: both lines report a `.gitignore` match. If either is NOT ignored, do not proceed — fix `.gitignore` and re-run.

**Step 3: Check status — confirm no credentials are staged**

```bash
git status
```

Confirm `.env.local` and `.env.test` do NOT appear in the output. If they do, stop and fix `.gitignore`.

**Step 4: Stage everything except gitignored files**

```bash
git add .
```

**Step 5: Final sanity check**

```bash
git diff --cached --stat
```

Confirm the diff includes: `src/`, `tests/`, `drizzle/`, `package.json`, `tsconfig.json`, `vitest.config.ts`, `drizzle.config.ts`, `.env.example`, `.gitignore`, `docs/plans/`. Confirm it does NOT include `.env.local`, `.env.test`, `node_modules/`.

**Step 6: Commit**

```bash
git commit -m "chore: session 1 scaffold — next.js + drizzle + neon + observability wiring"
```

**Step 7: Verify final state**

```bash
git log --oneline
```

Expected: one commit. `git status` shows clean working tree.

---

## Verification Checklist (from design doc)

Run these after the commit to confirm Session 1 is complete:

- [ ] `pnpm build` exits 0
- [ ] `pnpm test` exits 0 — 10 passing, `updatedAt` advances after `updateAthlete`
- [ ] `pnpm db:studio:dev` opens and shows `athletes` + `programs` with correct columns; `drizzle/0000_initial_initial.sql` (or similar) exists
- [ ] Toggle `ENABLE_TELEMETRY=true`, run `pnpm dev`, confirm no init errors, flip back
- [ ] `src/db/client.ts` imports only `drizzle-orm/neon-http` + `@neondatabase/serverless`
- [ ] `git check-ignore -v .env.test .env.local` — both ignored
- [ ] Deliberate `db.delete(athletes)` without `.where()` → `pnpm lint` fails
- [ ] `git log --oneline` — single scaffold commit
