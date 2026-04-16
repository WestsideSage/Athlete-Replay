# Phase B Foundation Handoff

## What Landed

- Drizzle snapshot metadata was repaired for `0001`, and normal diff generation works again.
- `athlete_intake_drafts` was added as a dedicated draft table.
- The intake flow is now multi-step and supports explicit draft saving.
- The live athlete record is still created only on final submit.

## Files To Know

- `src/db/schema/intake-drafts.ts`
- `src/db/queries/intake-drafts.ts`
- `src/app/intake/schema.ts`
- `src/app/intake/actions.ts`
- `src/app/intake/intake-form.tsx`
- `src/app/intake/page.tsx`
- `drizzle/0001_phase_a.sql`
- `drizzle/0002_intake_drafts_phase_b.sql`

## Important Design Decisions

1. Drafts do **not** create partial rows in `athletes`.
   The real `athletes` table remains the submitted, typed record.

2. The draft table stores a JSON payload plus `currentStep`.
   This keeps Phase B flexible while the intake contract is still evolving.

3. `ProspectCard` remains evaluator-authored and separate from athlete-authored intake data.
   Nothing in the new flow collapses those two objects.

4. `OutreachRecord` still uses the composite key `(athleteId, programId)`.
   No synthetic `id` was introduced.

## Verification Notes

- `pnpm db:migrate:dev` passes
- `pnpm db:migrate:test` passes
- `pnpm test` passes
- `pnpm lint` passes
- `pnpm build` passes
- `pnpm exec tsc --noEmit` passes when run **serially**

## Repo-Specific Quirk

Do not run `pnpm exec tsc --noEmit` in parallel with `pnpm build`.

Reason:
- `tsconfig.json` includes `.next/types/**/*.ts`
- `next build` rewrites `.next/types`
- parallel execution can make `tsc` fail with missing `.next/types/app/...` files even though the repo is otherwise healthy

Run them serially instead.

## Useful Next Moves

1. Add file upload support for transcripts and film assets.
2. Add a founder/admin view for intake drafts and submitted athletes.
3. Build evaluator-only Prospect Card authoring on top of the existing tables.
4. Add tests around draft reloading in the page/component layer if UI behavior becomes more complex.
