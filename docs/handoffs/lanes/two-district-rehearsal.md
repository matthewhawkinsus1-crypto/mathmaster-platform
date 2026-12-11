# Lane: two-district rehearsal

**Branch:** `claude/lane-two-district-rehearsal`. **Reports to:** the district platform lead.
**Updated:** 2026-12-11.

## What this lane does

It runs the whole district chain together for the first time, on the practice database and sign-in service on one machine (the emulators). It starts with one district as production is today, follows the runbook steps in order, adds a second district, measures what keeps the two apart, and tries every undo. It reports what breaks or is missing. It changes no program code, rules, tools or switch defaults.

## Done

- The rehearsal is `tests/integration/twoDistrictRehearsal/twoDistrictRehearsal.rehearsal.mjs`, run with `npm run test:two-district-rehearsal:emulator`. It has its own ports (8193 and 9193) and is not part of the four shards or the required check. The lead decided the file name and the npm-script-only run stay as they are, and will decide about CI at merge. It has 20 steps and takes about one minute.
- The findings, for a teacher to read, are in `docs/plans/2026-12-11-two-district-rehearsal.md`: a table of every step, and 14 gaps. Each gap says whether it can hurt today's district, the smallest change that would close it, and the test that would prove it closed. They are sorted by when each must be closed.
- The lead asked for one point first, and it was sent to the lead. Runbook step 11's "existing records are not touched" is false for a set with merge: such a record gains the district. A plain update leaves it as it was (step 2b2).
- Each step's check was broken on purpose once, to see it fail (the commit message lists them).

## Needs the lead

From the plan, in its order:
- **Before stamping is turned on:** gap 3, the runbook's sentence on existing records.
- **Before a second district:** 7 (a sign-in can move a record between districts), 5 and 4 (districts known only from the code's list: a code change per district, or the server reads the records), 6 (no server path to create anything for another district), 8 (finish A, then add B: not written anywhere), 9 (the undo of a new district is the purge), 10 (the backfill's undo needs a list of what it stamped), 12, 13, and 1 (eight steps with no runbook, listed).
- **Tidy:** 2, 11, 14.

No test hook was missing.

## Next

- Add the PIN sign-in to the rehearsal (gap 14).
- Rerun the rehearsal when any gap is closed. The step that records the gap will fail, and is then turned round together with the plan.
