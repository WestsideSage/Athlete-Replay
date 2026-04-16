# Athlete Replay

Athlete Replay is a concierge recruiting app for JUCO women's basketball transfers. The current product phase is intentionally narrow:

- Athletes submit intake information and film.
- Founders/evaluators produce evaluator-authored Prospect Cards.
- Coach search, coach accounts, and the broader Prospect Network are not part of the current build.

## Current State

The repo has completed the foundation and Phase A schema reconciliation work:

- Next.js 15 + TypeScript app scaffold
- Neon + Drizzle data layer
- Revised `Program` schema aligned to the synthesized MVP doc
- `ProspectCard` and `OutreachRecord` tables, queries, and tests
- Multi-step athlete intake with draft persistence

What is live in runtime code today:

- `/` lightweight project status page
- `/intake` multi-step athlete intake with save-draft flow
- `/intake/thanks` intake confirmation route

What exists as foundation but is not yet used by runtime app flows:

- `programs` queries
- `prospect_cards` queries
- `outreach_records` queries

## Source Of Truth

Read these in this order:

1. `docs/Athlete_Replay_MVP_v2_Synthesized.md`
2. `README.md`
3. `src/db/schema/*`
4. `src/app/intake/*`

Historical planning docs in `docs/plans/` are retained for context only. They predate the Phase A schema reconciliation and should not be treated as the current implementation plan.

## Domain Model

The core object model in the repo is:

- `Athlete`
  Self-authored intake and athlete profile data. Broader than the current intake UI by design.
- `Program`
  Coach/program record with structured recruiting fields plus free-text identity/roles fields.
- `ProspectCard`
  Evaluator-authored, coach-facing artifact. This is separate from the athlete-authored intake.
- `OutreachRecord`
  Founder-side outreach log between an athlete and a program. No fit score; only human-readable fit reasons.

Important implementation rule:

- The intake UI is intentionally narrower than the `athletes` table right now.
- The intake is still an early workflow, not the full long-term athlete editing experience.
- The Prospect Card remains evaluator-authored and must not collapse back into athlete self-editing.

## Commands

```bash
pnpm dev
pnpm test
pnpm lint
pnpm build
pnpm db:migrate:dev
pnpm db:migrate:test
pnpm db:studio:dev
```

## Database Notes

- Dev and test both run against Neon branches.
- Migrations are committed SQL files in `drizzle/`.
- Phase A was implemented with a custom SQL migration because the Drizzle diff flow required interactive prompts for renamed/dropped columns.
- `drizzle/meta/0001_snapshot.json` was repaired so normal `drizzle-kit generate` works again.
- `0002_intake_drafts_phase_b.sql` was generated through the normal Drizzle diff flow after that repair.

## Next Build Priorities

Near-term implementation order:

1. File upload path for transcripts and film assets
2. Evaluator-only Prospect Card authoring UI
3. Coach Preview Page
4. Founder/admin workflow view for drafts, submitted intakes, and card status

Explicitly out of scope for the current build:

- Coach portal
- Coach search UI
- Prospect Network login flows
- AI classification or fit scoring
