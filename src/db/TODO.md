# ProspectMatch — deferred to Session 2

The `ProspectMatch` table (Section 8.3 of the MVP doc) is not in Session 1 scope.
No caller exists yet. Add it in Session 2 when the intake form is built and there
is something to match against.

Fields: athleteId, programId, fitScore (1-100, internal only), fitReasons (string[]),
outreachStatus enum('not_sent','drafted','sent','responded','passed'), notes.
