# Lane: two-district rehearsal

**Branch:** `claude/lane-two-district-rehearsal`. **Reports to:** the district platform lead.
**Updated:** 2026-12-16.

## Status, 2026-12-16 (for whoever leads next)

- **Last gated spine-based head: `8289af8ed`** (tree `fff4195be03587ad82273765d7942bcb4fd41557`). It is integration G on main `9865dcece`: the rehearsals' real shapes, the spine `361ab6690` (this lane's merge leaves `slice-patches/` out), the switches lane's `9ce5083a7`, 5a2 following the plan (D2), and the audit's last gap closed (section 6's kept records written by `recordDisciplineIncident` and `queueFamilyMessages`, both copies pinned against them). Gate on it, in a separate worktree:
  - lint, build, build:firebase, ledger and text-pinned: all 0; first-load budget within baseline (exact gzip bytes +3 / +12 / +11 over main);
  - manifest vs `9865dcece`: 5 added; the audits and rules 406;
  - all 32 emulator suites in `package.json`: break rehearsal 31/31, two-district rehearsal 28/28, student-purge 29, student-deletion 50, record-district 13, district-jobs 15, callable-boundaries 73;
  - `live-challenge-launch` 6/4 under load inside the gate, then 10/10 alone on the same head;
  - shards 5304 / 5230 / 5319 / 5516, 0 failed.
- **In progress, not gated:** integration G against the current main, `bb371248e` (#796 class-joined rules, #795 O), on top of `8289af8ed`. Done and pushed, gate running:
  - `3368a60d1`: main merged. Two documents conflicted, both resolved: the rules table was regenerated with its script (its test passes), and both sections of the switch-off document were kept.
  - `69e2eb765`: #795's five ledger entries moved to `on-main/pr795.json` and hashed. #796 carried none.
  - The ledger is clean, and the duplicate scan over the 12 files both sides changed found nothing.
  - `69e2eb765` is the candidate head; it is not gated until this line says so.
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
