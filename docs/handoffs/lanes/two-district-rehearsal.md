# Lane: two-district rehearsal

**Branch:** `claude/lane-two-district-rehearsal`. **Reports to:** the district platform lead.
**Updated:** 2026-12-16 (integration H).

## Status, 2026-12-16, integration H (for whoever leads next)

- **FINAL HEAD OF INTEGRATION H: `4220bd511`** (tree `cbd01c7dd9fa58405493a1421fc0598a26f924d3`), checked green. It is the lane's `ff54365d1` (integration G, final head `00249cc83`) with two merges and one ledger commit on top. The commit that records this status above it changes only this page.
  - `7fe2cca23`: the spine `cfb71b6c` (documents only: `docs/handoffs/district-platform-lead.md`, `docs/commercial/owner-decisions.md`). Clean.
  - `8c58f0673`: `main` `c0801f902` (#798 slice J, #799 slice A2). Six conflicts, below.
  - `4220bd511`: the switch ledger. #798's four records are `on-main/pr798.json` and #799's three are `on-main/pr799.json`, both with their sha256 in `ON_MAIN_SHA256` (`b607d0ec...` and `6972b4c8...`). Twelve more live entries were the base's and already in `on-main/` (`pr789`, `pr791`, `pr792`); they left the live records, whose four files (`creationStamp.js`, `districtStamp.js`, `platformFunctions.js`, `districtTenancy.mjs`) were emptied and deleted. `npm run ledger:switches` exits 0, 178 hunks in 65 files, none unexplained, nothing "ON THE BASE".
- **No disagreement between `main` and the spine was found.** J is on both in the same one-function form (content equal, byte for byte in the code; see the audit). A2 is on `main` only, and this lane did not touch its files, so it arrives exactly as `main` has it.
- **The six conflicts, and what was kept:**
  - Three ledger records (`districtStamp.js.json`, `districtTenancy.mjs.json` deleted on this side, `platformFunctions.js.json`): `main`'s bytes taken, then moved as above.
  - `tests/platform/districtRequestCoverage.test.mjs` (callable 245/245, event 10/9), `tests/platform/districtStampTriggers.test.mjs` (the trigger list) and `tests/platform/tenancy/tenancyInventory.mjs` (the function list): this side's lines kept. They are the same lines as `main`'s plus this lane's own additions from the report lane's package (`createPilot`, `getPilotReport`, `storePilotWeeks`, `recordWeeklyPathClassWeekGoals`). Every line `main` added to these three files that is not one of those counted or listed lines is present.
- **The merge audit (like code).**
  - `main`'s side: all 603 lines added from `88f2b6c1a` to `c0801f902`, in 19 files, were looked up in the merged files. Two lines are absent, both counted by design: `event: { functions: 9, wrapped: 8 }` (this side reads `10`, the extra event being the weekly-goal trigger) and the trigger list's `'shadowAssignmentKeys', 'stampCreatedAskTeacherQuestion',` (this side lists `recordWeeklyPathClassWeekGoals` before it and breaks the line differently; both names are present). Every other line is present, A2's whole set included (`storedDecides`, `storedDistrictOf` and its export, the sign-in's one-line change, the new test file `staffRecordStampAtSignIn.test.mjs`, step 2b of the rehearsal, the two notes).
  - This lane's side: all 29,818 lines added from `88f2b6c1a` to `ff54365d1` in 477 files were looked up. One line differs: the ledger entry `a9b86fd65f87330c` in `platformFunctions.js.json`, by its trailing comma only (the entry is the same parsed, and it is now in `pr798.json`).
  - Both-sides files (14: the four ledger records, `functions/accountsFunctions.js`, `functions/lib/creationStamp.js`, `functions/platformFunctions.js`, `tests/integration/districtJobs`, `tests/integration/recordDistrict`, the rehearsal, `creationStamp.test.mjs` and the three conflicted tests) plus A2's other files (`districtStamp.js`, `districtTenancy.mjs`, `staffRecordStampAtSignIn.test.mjs`) and `switchLedger.test.mjs`: scanned for a top-level declaration, an `exports.` name, an import name, a `test(` title or a rehearsal step name that occurs twice. None. (The scan was checked on a file with a doubled import, declaration and test title: it reports all three.) `stampCreatedAskTeacherQuestion` is defined once. `package.json` was changed by neither side and has no repeated script.
  - No generated document had a conflict, so none needed regenerating. `scripts/generate-callable-isolation.mjs` has nothing new to say: `functions` differs from `main` by exactly the four functions above.
  - Rehearsal step 2b: `main` rewrote it for A2 (an existing staff record that names no district is not stamped at sign-in, `claimRequired` off); the merge took it as `main` has it, and it passes (28/28). Owed item 2 below stands.
- **What was run, in a separate worktree, on `4220bd511`** (`npm ci` at the root and in `functions/`; nothing run against a real project, emulators only):
  - `npm run lint` 0; `npm run build` 0; `npm run build:firebase` 0; first-load budget within baseline (signIn 133.6 KB, studentHome 690.0 KB, teacherHome 802.1 KB gzip); `npm run ledger:switches` 0; `audit:theme-colors`, `audit:answer-acceptance`, `audit:assignment-authoring-boundary`, `audit:legacy-assignment-source`, `validate:authoring-v5`, `release:path:verify` each 0.
  - `node scripts/check-text-pinned-tests.mjs`: 469 test files, 26 findings, all 26 in the baseline, nothing beyond it.
  - `node scripts/functions-manifest.mjs --compare c0801f902`: 268 functions on `main`, 272 here; four added (`createPilot`, `getPilotReport`, `recordWeeklyPathClassWeekGoals`, `storePilotWeeks`, the report lane's package), none removed or changed.
  - `npm run test:platform` as one run: 21,385 tests, 21,383 passed, 0 failed, 2 skipped (the two `real callable ...` tests, which mark themselves SKIP; not compared with the lane's earlier run here, so not known to be unchanged). The four shards were not run as shards: the whole directory was run in one process, which holds the same files. Shard counts are therefore not given.
  - All 32 `*:emulator` scripts in `package.json`, every one exit 0, plus `test:rules` (406 passed), `test:challenge-finish` and `test:secure-exam-auto-finalize`: break rehearsal 31/31, two-district rehearsal 28/28, student-purge 29, student-deletion 50, record-district 13, district-jobs 15, callable-boundaries 73, live-challenge-launch 10 (run first, on an idle machine, so no retry alone was needed); callable-isolation and the rest exit 0.
  - Not run: GitHub's own CI; the browser workflows.
- **The spine has moved since this was cut.** It was `cfb71b6c` when this head was built and is `311c81322` now (the audit's deletion seed `c9f4622cc` and the switches lane's coverage-test follow-up `21ca9ddfb`, both with their handoff notes). That is code: `tests/platform/helpers/ciWorkflows.mjs`, `tests/platform/integrationSuiteCoverage.test.mjs`, `tests/integration/studentDeletion/studentDeletionSeed.json` and `tests/platform/studentDeletionSeedShapes.test.mjs`. This head does not carry it. The next integration needs it, and its coverage test counts what a workflow step can run, which touches this lane's two rehearsal steps: re-run `integrationSuiteCoverage` and `ciWorkflow` there.
- **Owed, unchanged from G:** items 1, 2 and 3 of the list under the integration G status below. Owed item 2 is now partly answered by step 2b (the record is not stamped at sign-in while `claimRequired` is off); the measurement at a step where `claimRequired` is on is still owed.

## Status, 2026-12-16 (integration G)

- **Last gated spine-based head: `69e2eb765`** (tree `0681779ad433d61f43c4cb9384aff32628ebd0e1`). It is integration G on main `bb371248e` (#796 class-joined rules, #795 O), on top of `8289af8ed`. `8289af8ed` was G on `9865dcece`: the rehearsals' real shapes, the spine `361ab6690` (with `slice-patches/` left out), the switches lane's `9ce5083a7`, 5a2 following the plan (D2), and section 6's kept records written by `recordDisciplineIncident` and `queueFamilyMessages`, with both copies pinned against them.
  - Merging `bb371248e`: two documents conflicted. The rules table was regenerated by its script; both sections of the switch-off document were kept. #795's five ledger entries moved to `on-main/pr795.json`, with its hash added.
  - Gate on `69e2eb765`, in a separate worktree: lint, build, build:firebase, ledger and text-pinned all 0; manifest vs `bb371248e` 5 added; the audits; rules 406.
  - All 32 emulator suites in `package.json`, every one green: break rehearsal 31/31, two-district rehearsal 28/28, student-purge 29, student-deletion 50, record-district 13, district-jobs 15, callable-boundaries 73, live-challenge-launch 10.
  - Shards 5304 / 5230 / 5319 / 5516, 0 failed.
  - Exact gzip bytes vs main: signIn 136824 (+7), studentHome 706552 (+42), teacherHome 821383 (+47); first-load budget within baseline.
- **FINAL HEAD: `00249cc83`** (tree `78a67199fadb772a3233ca6b62abf8f02a36fc81`), checked green. It is `69e2eb765` (gated above) with main `88f2b6c1a` (#797, the CI-rehearsal slice) merged.
  - The merge's one conflict was `.github/workflows/full-platform-suite.yml`: both steps kept, the spine's break rehearsal and main's two-district rehearsal, each once, with the job's 45-minute cap. Against `69e2eb765` it changes only #797's two files.
  - The check on it, in a separate worktree: lint 0, ledger clean, text-pinned nothing beyond the baseline, `tests/platform/integrationSuiteCoverage.test.mjs` with `switchLedger.test.mjs` 18/18, `test:break-rehearsal:emulator` 31/31, `test:two-district-rehearsal:emulator` 28/28, `test:live-challenge-launch:emulator` alone 10/10.
  - Everything else is as gated on `69e2eb765`.
- **Owed:**
  1. When the report lane's `bd862504f` reaches the spine: in that merge, G 29's expected list becomes `['5 switch scopeJobWalks (this checkout)', '6 accounts: staff']` (readiness line 6 judges unlabelled staff NOT READY when scopeJobWalks is on or expected). Not before.
  2. A measured stamp of a staff record at a step where `claimRequired` is on (with A2 the record is stamped there, not at sign-in while it is off).
  3. When the switches lane's new January order and the report lane's jobWalksReadiness refusal reach the spine: G 28 ("per-district jobs on") either moves to step 4a with `BROWSER_CARRIES_DISTRICT` and `issueDistrictClaim` in its stand-in, or pins why scopeJobWalks is not ready at the break.
- KNOWN GAP KG24 (a typed answer published as a literal is graded by the device, never by the server) is with the owner.

## What this lane does

It runs the whole district chain together for the first time, on the practice database and sign-in service on one machine (the emulators). It starts with one district as production is today, follows the runbook steps in order, adds a second district, measures what keeps the two apart, and tries every undo. It reports what breaks or is missing. It changes no program code, rules, tools or switch defaults.

## Done

- The rehearsal is `tests/integration/twoDistrictRehearsal/twoDistrictRehearsal.rehearsal.mjs`, run with `npm run test:two-district-rehearsal:emulator`. It has its own ports (8193 and 9193) and is not part of the four shards or the required check. The lead decided the file name and the npm-script-only run stay as they are, and will decide about CI at merge. It has 27 steps, including the PIN sign-in and the ending of a district with the real export and purge tools, and takes about one minute.
- The findings, for a teacher to read, are in `docs/plans/2026-12-11-two-district-rehearsal.md`: a table of every step, and 18 gaps (several closed since; the plan marks each). For the gaps to close before a second district, it also says whether each can be built now with no visible change. Each gap says whether it can hurt today's district, the smallest change that would close it, and the test that would prove it closed. They are sorted by when each must be closed.
- The lead asked for one point first, and it was sent to the lead. Runbook step 11's "existing records are not touched" is false for a set with merge: such a record gains the district. A plain update leaves it as it was (step 2b2).
- Draft runbooks for the eight steps that have none: `docs/plans/2026-12-11-district-go-ahead-runbooks-DRAFT.md`. Every command in them was run in the rehearsal; where there is no tool, it says NO TOOL YET with the gap.
- The callers' district design note (`docs/plans/2026-12-11-callers-district-design.md`): one answer per request for "which district", behind switches that are off.
- Gap 17 built: `scripts/mark-district-ended.mjs` (and its undo), its own emulator suite (`npm run test:district-end-mark:emulator`, port 8196, one step in `full-platform-suite.yml` beside the backfill's) and `tests/platform/districtEndMark.test.mjs`. The rehearsal uses it.
- Exact proposals for the export lane's tools (gaps 8, 9, 10, 16, 18) are in the plan, and the label's undo text is in draft runbook B.
- Pieces 1 to 5 of the callers' district design, every switch off:
  - piece 1 and 2: one answer per request for "which district", and every stamp asking it (`0e4392fc`, `1739a47d`, and a second commit for piece 2 with the settings switches);
  - piece 3: the feature switches and family outreach ask the same answer, and the PIN sign-in decides from the roster record before any write;
  - piece 4: the stamp refuses a stored record of another district. Of the 159 merge writes, 107 hand in the record they hold and 52 are listed. The list's test also sees writes through the shared settings helper and writes with `mergeFields`;
  - piece 5: with `knownDistrictsFromRecords` on, a district whose record is active is known to the server. The checked-in district keeps its own profile. Rehearsal step 4d now passes: B's reward is stamped B.
  - gap 12: with `refuseInactiveDistrict` on, a district whose record says it is suspended, ended or being set up is refused at sign-in and at every call. A district with no record is not refused. Rehearsal step 4c now passes.
- **With today's switches, no district refusal can arise inside a wrapped function, so no caller sees a different answer** (measured, piece 2). Today no sign-in carries a label (the label switch is off), so no caller's district is unknown; stamping is off, so no stamp refuses; and `claimRequired` is off. The wrapped-function proofs run every wrapped function wrapped and unwrapped for nine kinds of caller and compare the answers, the database and the logs, and they pass with the refusal conversion in place. Had a district refusal reached the conversion in any of them, the wrapped side would have answered differently from the unwrapped side.
- Gap 10 closed by the connectors lane (`dd506e8e`); rehearsal step 5d now runs its undo tool, after stamping is off, and runbook A carries its text.
- Each step's check was broken on purpose once, to see it fail (the commit message lists them).

## Files changed outside this lane's own

Each with the lead's permission (2026-12-11):
- `functions/lib/districtClaims.js`: one line, so that both sign-in paths ask about an inactive district before any claim is set or token minted (gap 12).
- The connectors lane's readiness report, only what the switch's move forces (a one-off permission):
  - `scripts/lib/districtReadiness.mjs`: line 5 reads the switch from `DISTRICT_TENANCY`; `--expect` takes the same names; line 8 hands the server the active records' profiles first when `knownDistrictsFromRecords` is on.
  - `tests/platform/districtReadiness.test.mjs` and `tests/integration/districtReadiness/districtReadiness.test.mjs`: their expected text and names follow.
  - Rehearsal step 3b2 gained a second run with `knownDistrictsFromRecords` on; its first run is unchanged.
  - The connectors lane's own switch list, `OUTSIDE_ID_SWITCHES`, stays where it is and stays on line 5.
- The platform's second address (the owner's job, 2026-12-12; `docs/plans/2026-12-12-platform-address.md`): the three browser extensions (`extensions/*/manifest.json` and `lib/chromeTabs.js`, versions 1.2.6, 0.8.4 and 0.1.4) and `scripts/lib/outboundServices.mjs` no longer name `mathmasterlearning.com`, which the owner does not hold, and now name `app.mathmasterlearning.org`; the generated list of outside addresses is regenerated; the retire-aleks plan names the `.org` address. The extensions reach teachers only when the owner republishes them.
- `package.json`: this lane's own rehearsal script also starts the file-storage emulator (`--only firestore,auth,storage`), which the accounts purge needs; the rehearsal's own `firebase.json` names its port (9192) and a rules file that refuses every browser read and write.
- `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`: one row, for the new switch that keeps each scheduled job to its own district (`scopeJobWalks`, off). Its test requires a row for every switch.
- Stamp call sites (`functions/lib/classroom.js`, `functions/accountsFunctions.js`, and the 107 of piece 4) hand in the record they hold.
- Piece 4b (the writes that replace a whole record): 85 more stamp call sites hand in the record they hold; 23 are given the record's place instead of its collection's name; two grading writes name one new record instead of two. Nothing written changes while stamping is off. The full list is in the design note, piece 4b. Rehearsal step 4e shows it with stamping on: an administrator, a teacher and a student each try to replace a record that belongs to district B, and each is refused with nothing written; the same works on a record of district A. A student's PIN setup, which reads its record without a transaction, is not refused and moves the record to A. That is what enforcement must still cover.

## Standing rule for this lane's gates (the lead, 2026-12-11, 07:42 UTC)

Before any push, in a separate worktree:
- **Every `npm run` step in `.github/workflows/full-platform-suite.yml`:** the emulator suites, and the audits and validations (`audit:theme-colors`, `audit:answer-acceptance`, `audit:assignment-authoring-boundary`, `audit:legacy-assignment-source`, `validate:authoring-v5`, `release:path:verify`).
- **Also:** lint, both builds, the first-load budget, the functions manifest, and this lane's rehearsal.
- **The four shards,** in a checkout whose installed packages match CI's shard job (the root and `functions/`).
- **No clock fakes** in emulator suites, and no test that skips itself by the time of day.

## Needs the lead

From the plan, in its order:
- **Before stamping is turned on:** gap 3, the runbook's sentence on existing records (the lead has corrected it, commit 69079531b, not yet on this branch).
- **Before a second district:** 7 is closed (piece 4); the 31 merge writers that hold no district record they write, and the stamped sets without a merge, are the lead's to decide. 5 is built behind `knownDistrictsFromRecords` (piece 5); 4, 8, 10, 16 are closed and 15 is closed behind its switch. 12 is built behind `refuseInactiveDistrict`. Still open: 6 (no server path to create anything for another district), 9 (the undo of a new district is the purge; runbook H), 13, and 1 (eight steps with no runbook, listed).
- **Tidy:** 2, 11 (the label's undo strips PIN students' labels), 18 (the accounts purge now runs in the rehearsal and deletes none of B's 5 accounts, because nothing in B's export proves them B's; it waits on gap 6). Gap 14 (the PIN sign-in) is closed.

No test hook was missing.

## For the owner's later list (the lead carries it to him)

- **Class join codes.** A new class join code is short and random. The server checks up to five codes for one already in use; if all five are taken, it makes a sixth and writes it without checking, so it could replace another class's code (`issueClassJoinCode`, `functions/accountsFunctions.js`). This was there before this lane and is not changed here.

## Next

- Rerun the rehearsal when any gap is closed. The step that records the gap will fail, and is then turned round together with the plan.
- **Section 6 of the two-district rehearsal reaches `main` later, as a slice of its own** (the lead, 2026-12-15). `tests/integration/twoDistrictRehearsal/twoDistrictRehearsal.rehearsal.mjs` goes to `main` in two parts. Slice K (the export lane) carries the spine's case 3b: A's typed backfill is refused, naming `--district-from-anchors`. It does not carry section 6 (the fresh start's student purge), which needs I's purge tool. Once I, with its I2 fix, is on `main`: cut a small slice of section 6 alone on `main` + I, run `test:two-district-rehearsal:emulator` there, and send it by the patch route (`slice-patches/`, with base, commit, tree and sha256).
- **The break rehearsal's pins for I2, when the connectors lane says I2 is on the spine.** Pin each change: the purge plan refuses unless every dry-run answer is planned; the receipt's status `done-with-mismatch`; `--execute` refuses an old-shape dry-run file; `--verify`'s line 2 is stricter. Mutation-check each pin.
