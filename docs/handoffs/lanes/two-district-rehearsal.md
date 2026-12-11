# Lane: two-district rehearsal

**Branch:** `claude/lane-two-district-rehearsal`. **Reports to:** the district platform lead.
**Updated:** 2026-12-11.

## What this lane does

It runs the whole district chain together for the first time, on the practice database and sign-in service on one machine (the emulators). It starts with one district as production is today, follows the runbook steps in order, adds a second district, measures what keeps the two apart, and tries every undo. It reports what breaks or is missing. It changes no program code, rules, tools or switch defaults.

## Done

- The rehearsal is `tests/integration/twoDistrictRehearsal/twoDistrictRehearsal.rehearsal.mjs`, run with `npm run test:two-district-rehearsal:emulator`. It has its own ports (8193 and 9193) and is not part of the four shards or the required check. The lead decided the file name and the npm-script-only run stay as they are, and will decide about CI at merge. It has 22 steps, including the PIN sign-in and the ending of a district with the real export and purge tools, and takes about one minute.
- The findings, for a teacher to read, are in `docs/plans/2026-12-11-two-district-rehearsal.md`: a table of every step, and 18 gaps (one closed). For the gaps to close before a second district, it also says whether each can be built now with no visible change. Each gap says whether it can hurt today's district, the smallest change that would close it, and the test that would prove it closed. They are sorted by when each must be closed.
- The lead asked for one point first, and it was sent to the lead. Runbook step 11's "existing records are not touched" is false for a set with merge: such a record gains the district. A plain update leaves it as it was (step 2b2).
- Draft runbooks for the eight steps that have none: `docs/plans/2026-12-11-district-go-ahead-runbooks-DRAFT.md`. Every command in them was run in the rehearsal; where there is no tool, it says NO TOOL YET with the gap.
- The callers' district design note (`docs/plans/2026-12-11-callers-district-design.md`): one answer per request for "which district", behind switches that are off.
- Gap 17 built: `scripts/mark-district-ended.mjs` (and its undo), its own emulator suite (`npm run test:district-end-mark:emulator`, port 8196, one step in `full-platform-suite.yml` beside the backfill's) and `tests/platform/districtEndMark.test.mjs`. The rehearsal uses it.
- Exact proposals for the export lane's tools (gaps 8, 9, 10, 16, 18) are in the plan, and the label's undo text is in draft runbook B.
- Pieces 1 to 4 of the callers' district design (piece 4: the stamp refuses a stored record of another district, handed in by 107 of the 157 merge writers; piece 3: the feature switches and family outreach ask the same answer; the PIN sign-in decides from the roster record before any write): one answer per request, and every stamp asking it, every switch off (`0e4392fc`, `1739a47d`, and a second commit for piece 2 with the settings switches).
- **With today's switches, no district refusal can arise inside a wrapped function, so no caller sees a different answer** (measured, piece 2). Today no sign-in carries a label (the label switch is off), so no caller's district is unknown; stamping is off, so no stamp refuses; and `claimRequired` is off. The wrapped-function proofs run every wrapped function wrapped and unwrapped for nine kinds of caller and compare the answers, the database and the logs, and they pass with the refusal conversion in place. Had a district refusal reached the conversion in any of them, the wrapped side would have answered differently from the unwrapped side.
- Gap 10 closed by the connectors lane (`dd506e8e`); rehearsal step 5d now runs its undo tool, after stamping is off, and runbook A carries its text.
- Each step's check was broken on purpose once, to see it fail (the commit message lists them).

## Standing rule for this lane's gates (the lead, 2026-12-11, 07:42 UTC)

Before any push, in a separate worktree:
- **Every `npm run` step in `.github/workflows/full-platform-suite.yml`:** the emulator suites, and the audits and validations (`audit:theme-colors`, `audit:answer-acceptance`, `audit:assignment-authoring-boundary`, `audit:legacy-assignment-source`, `validate:authoring-v5`, `release:path:verify`).
- **Also:** lint, both builds, the first-load budget, the functions manifest, and this lane's rehearsal.
- **The four shards,** in a checkout whose installed packages match CI's shard job (the root and `functions/`).
- **No clock fakes** in emulator suites, and no test that skips itself by the time of day.

## Needs the lead

From the plan, in its order:
- **Before stamping is turned on:** gap 3, the runbook's sentence on existing records (the lead has corrected it, commit 69079531b, not yet on this branch).
- **Before a second district:** 7 is closed (piece 4); the 30 merge writers that hold no stored record, and the stamped sets without a merge, are the lead's to decide. 15 (a refused sign-in writes first, in the wrong district), 16 (a district cannot be exported until every record carries a district; the backfill and the export lock each other out), 5 and 4 (districts known only from the code's list: a code change per district, or the server reads the records), 6 (no server path to create anything for another district), 8 (finish A, then add B: not written anywhere), 9 (the undo of a new district is the purge), 10 (the backfill's undo needs a list of what it stamped), 12, 13, and 1 (eight steps with no runbook, listed).
- **Tidy:** 2, 11 (the label's undo strips PIN students' labels), 18 (the accounts purge has no practice path). Gap 14 (the PIN sign-in) is closed.

No test hook was missing.

## Next

- Rerun the rehearsal when any gap is closed. The step that records the gap will fail, and is then turned round together with the plan.
