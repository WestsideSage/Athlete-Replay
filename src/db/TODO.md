# Data Layer Follow-Up Notes

Phase A is complete:

- `programs` now uses the revised free-text + structured-field model
- `prospect_cards` exists as the evaluator-authored coach-facing object
- `outreach_records` exists as the founder-managed outreach log

Remaining follow-up work:

- Build the evaluator-facing Prospect Card authoring workflow on top of `prospect_cards`
- Decide whether `Program.level` should stay open text or tighten into a controlled enum once real data-entry patterns exist
- Add higher-level workflow/admin queries once the founder dashboard exists
- Revisit `outreach_records` history if one athlete/program pair needs multiple outreach cycles over time
- Repair Drizzle snapshot metadata so future schema diffs are reliable
