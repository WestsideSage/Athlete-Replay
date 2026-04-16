# Athlete Replay — Session 1 Scaffold Design

> Historical note: this file predates the Phase A schema reconciliation. It still reflects the old `programs` shape and `ProspectMatch` terminology. Use it only as implementation history, not as the current source of truth.

**Date:** 2026-04-09
**Session:** 1 of N (per Section 12 of `docs/Athlete_Replay_MVP_v2_Synthesized.md`)
**Scope:** Project skeleton and data layer only — no UI, no auth, no payments.

---

## Goal

Scaffold a Next.js + TypeScript + Drizzle project directly in `C:\GPT5-Projects\Athlete Replay` (no subdirectory — `docs/` stays at root). Produce two typed schemas (`athletes`, `programs`), a committed migration SQL file, a typed query layer, and smoke tests against a Neon test branch. Sessions 2–4 have a typed foundation to build on.

---

## Locked Decisions

| # | Question | Decision |
|---|---|---|
| 1 | Monorepo vs single app | Single Next.js app, scaffolded in-place (`.`) |
| 2 | ORM | Drizzle + `@neondatabase/serverless` + `drizzle-kit` |
| 3 | ProspectMatch in Session 1 | Deferred to Session 2; TODO comment in schema dir |
| 4 | Verification status shape | Booleans + per-flag `*VerifiedAt` timestamps; audit table waits for Phase 2 |
| 5 | Array / list fields | Native Postgres arrays for primitives; `jsonb` for `filmLinks` with TODO to promote in Session 2 |
| 6 | UUID format | v4 via `gen_random_uuid()` |
| 7 | Audit columns | `createdAt` + `updatedAt` on every table; no `deletedAt` |
| 8 | Telemetry | Sentry + PostHog installed and configured; `init()` gated on `ENABLE_TELEMETRY` env var (defaults off in dev) |
| 9 | Testing | Vitest, smoke tests against a separate Neon `test` branch, `TRUNCATE` between tests |
| 10 | Env validation | `@t3-oss/env-nextjs` + zod |
| 11 | Versions | pnpm 9, Node 20 LTS, Next.js 15, TypeScript 5.6+ |
| 12 | Lint / format | ESLint `next/core-web-vitals` + Prettier + `eslint-plugin-drizzle` |

---

## Database Strategy

**Driver: `drizzle-orm/neon-http` everywhere.**

HTTP-based, works in Vercel Edge runtime (needed for Session 3's Coach Preview Page), runs fine in Node for dev and tests. Avoids the trap of picking `node-postgres` (TCP) now and discovering Edge incompatibility in Session 3.

**Tradeoff:** No interactive multi-round-trip transactions. Mitigation: `db.batch([...])` for atomic multi-statement writes. Session 1 CRUD is all single-statement — not a blocker. If a later session needs interactive transactions, a second client using `drizzle-orm/neon-serverless` (WebSocket) can be added pointing at the same schema, without touching the HTTP client.

**Neon branch layout:**
- `main` — canonical schema; all migrations applied here; never used in dev
- `dev` — `.env.local` → `DATABASE_URL`
- `test` — `.env.test` → `DATABASE_URL`

**Migration discipline:** `drizzle-kit generate` writes SQL to `drizzle/`, committed to git. `drizzle-kit migrate` applies it. `drizzle-kit push` is never used — it bypasses the migration file and creates a one-way door.

**Test isolation:** `TRUNCATE athletes, programs CASCADE` in a global `beforeEach`. Vitest runs single-fork (`singleFork: true`) to prevent racey truncates between parallel test files.

---

## File Tree

```
C:\GPT5-Projects\Athlete Replay\        ← Next.js root (scaffolded in-place)
├── docs/                                ← existing, untouched
│   ├── plans/
│   │   └── 2026-04-09-session-1-scaffold-design.md  ← this file
│   └── Athlete_Replay_MVP_v2_Synthesized.md
├── .env.example
├── .env.local                           # dev branch URL (gitignored)
├── .env.test                            # test branch URL (gitignored)
├── .eslintrc.json
├── .gitignore
├── .nvmrc                               # "20"
├── .prettierrc
├── drizzle.config.ts
├── instrumentation.ts
├── instrumentation-client.ts
├── next.config.ts
├── package.json
├── pnpm-lock.yaml
├── sentry.edge.config.ts
├── sentry.server.config.ts
├── tsconfig.json                        # strict + noUncheckedIndexedAccess + exactOptionalPropertyTypes
├── vitest.config.ts
├── drizzle/
│   ├── 0000_initial.sql                 # generated, committed
│   └── meta/_journal.json
├── src/
│   ├── env.ts                           # t3-env + zod
│   ├── app/
│   │   ├── layout.tsx                   # minimal HTML shell
│   │   └── page.tsx                     # "Athlete Replay — scaffold"
│   ├── db/
│   │   ├── client.ts                    # single drizzle(neon(...)) instance
│   │   ├── schema/
│   │   │   ├── index.ts
│   │   │   ├── shared.ts                # positionEnum, divisionEnum, dominantHandEnum
│   │   │   ├── athletes.ts
│   │   │   ├── programs.ts
│   │   │   └── TODO.md                  # "ProspectMatch deferred to Session 2"
│   │   └── queries/
│   │       ├── athletes.ts              # getAthleteById, listAthletes, createAthlete, updateAthlete, deleteAthlete
│   │       └── programs.ts
│   └── lib/
│       ├── sentry.ts                    # initSentry() — no-op unless ENABLE_TELEMETRY
│       └── posthog.ts                   # getPostHogServer() — no-op unless ENABLE_TELEMETRY
└── tests/
    ├── setup.ts                         # beforeEach: TRUNCATE athletes, programs CASCADE
    ├── athletes.test.ts
    └── programs.test.ts
```

---

## Schema

### `src/db/schema/shared.ts`
```ts
export const positionEnum = pgEnum('position', ['PG','SG','SF','PF','C']);
export const divisionEnum = pgEnum('division', ['D1','D2','D3','NAIA']);
export const dominantHandEnum = pgEnum('dominant_hand', ['left','right','ambidextrous']);
```

### `src/db/schema/athletes.ts`
All fields from Section 8.1 of the MVP doc. Notable choices:
- Per-game stats: `numeric(4,1)`
- Shooting percentages: `numeric(5,3)` as decimal fractions (0.000–1.000), not percentages
- `filmLinks`: `jsonb.$type<{url:string; label:string; season:string}[]>()` — TODO to promote to child table in Session 2
- Verification: `idVerified: boolean` + `idVerifiedAt: timestamp`, same for `transcriptVerified` and `filmReviewed`
- `updatedAt` uses `.$onUpdate(() => new Date())` — not just `defaultNow()` (which is INSERT-only)

### `src/db/schema/programs.ts`
All fields from Section 8.2. `academicProfile` stored as `jsonb.$type<{avgGpa?:number; avgTestScore?:number; majorsOffered:string[]}>()`.

### Query layer (`src/db/queries/*.ts`)
Five typed functions per table using `typeof table.$inferSelect` / `.$inferInsert`:
- `getById`, `list` (with `limit`/`offset`, ordered by `desc(createdAt)`), `create`, `update`, `delete`

---

## Dependencies

**Runtime:** `next@^15`, `react@^19`, `react-dom@^19`, `drizzle-orm@^0.36`, `@neondatabase/serverless@^0.10`, `@t3-oss/env-nextjs@^0.11`, `zod@^3.23`, `@sentry/nextjs@^8`, `posthog-node@^4`

**Dev:** `typescript@^5.6`, `@types/node@^20`, `@types/react@^19`, `@types/react-dom@^19`, `drizzle-kit@^0.28`, `vitest@^2.1`, `tsx@^4.19`, `dotenv-cli@^7.4`, `eslint@^9`, `eslint-config-next@^15`, `eslint-plugin-drizzle@^0.2.3`, `prettier@^3.3`

---

## Explicit Non-Scope (Session 1)

Intake form UI, Coach Preview Page, Stripe, admin view, `ProspectMatch` table, `film_links` child table, `verification_event` audit table, auth (magic link / Clerk), coach login/portal/search, email sending pipeline, file uploads/storage, Tailwind, search infra, recommendation engine, real-time messaging, community/ARN, middle-school data, health/wellness features, multi-sport abstractions.

---

## Verification Checklist

1. `pnpm build` exits 0 (TypeScript strict + ESLint + drizzle rules pass)
2. `pnpm test` exits 0 — CRUD smoke tests run against Neon `test` branch; `updatedAt` confirmed to advance after `updateAthlete`
3. `pnpm db:studio:dev` shows both tables with correct columns, enums, defaults; `drizzle/0000_initial.sql` exists and is committed
4. Toggle `ENABLE_TELEMETRY=true` in `.env.local` — Sentry/PostHog init logs appear, no errors
5. `src/db/client.ts` imports only from `drizzle-orm/neon-http` and `@neondatabase/serverless` — no `pg`, no `drizzle-orm/node-postgres`
6. `git check-ignore -v .env.test .env.local` reports both as ignored; `git status` shows neither staged nor tracked
7. Deliberate `db.delete(athletes)` without `.where()` → `pnpm lint` fails with `drizzle/enforce-delete-with-where`
8. `git log --oneline` shows a single `chore: session 1 scaffold` commit
