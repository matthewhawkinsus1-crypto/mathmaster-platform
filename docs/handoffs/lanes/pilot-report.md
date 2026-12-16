# Lane: the pilot results report

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

Branch `claude/lane-report-a-question-design`. Design: `docs/plans/2026-12-11-pilot-results-report-design.md` (sections 11 to 14). Lead: the district-platform lead session. The audit lane attacks each pushed head (`docs/plans/2026-12-12-pilot-report-adversarial-read.md` on `claude/lane-rostering-designs`).

## Status (2026-12-16), kept current: read this first

**FINAL GATED HEAD: `7af7a393d`** (tree `43ebcefff3f2928d0f4269326b2e3923d2cf471c`). For the audit to read next; the lead takes it only after the audit's verdict. It is `d6213a2a7` (this lane merged with the spine `fba6151e0`, integration G: `main` `88f2b6c1a`; the merge itself is `39128fcaa`) plus ONE commit, which changes one file, `tests/integration/breakRehearsal/breakRehearsal.test.mjs`.

**What that commit does** (the rehearsal lane's "Owed" items 1 to 3, made here on the lead's word):
- **G 29** (item 1): the expected list is `['5 switch scopeJobWalks (this checkout)', '6 accounts: staff']`. With it the break rehearsal is 31 of 31.
- **G 28** (item 3, its second option: "pins why scopeJobWalks is not ready at the break"). The January order has this step as 4a (finding J1). The step was not moved. It now asks the switches' own rule (`jobWalksReadiness`) as a release at the break would: the break's switches with `scopeJobWalks` on and the browser's switch as shipped (off; the test also holds that it ships off). The one problem named is `BROWSER_CARRIES_DISTRICT`; with it on, the same rule on the same counts is ready. Why not the first option (move G 28 to a step 4a): readiness line 9 judges the switches of the checkout it runs from, where `scopeJobWalks` is off, so the new refusal never shows in the tool's own output in this rehearsal, and moving the step means reordering G 29, G 30 and the January steps that run with `scopeJobWalks` on. That is the rehearsal lane's to do if it wants it.
- **Item 2, the staff record with `claimRequired` on: measured, and it is NOT what both status files said.** In "January, week of 19", the teacher's staff record is stood in as one that names no district (their token carries the district since G 26), and the teacher signs in. Claim not required: served, the record left without a district (A2). **Claim required: the sign-in is refused, "This account is not assigned to a district", before anything is written, so the record is not stamped there either.** The earlier line here ("with A2, a staff record there IS stamped") was wrong for this case. The `claimRequired` branch of `storedDecides` was not reached by this sign-in; whether any sign-in reaches it was not looked for. The record is put back as the backfill left it before the step goes on.
- **Mutations, each run in the rehearsal, seen red at its pin, and restored:** readiness line 6 not judged under an expected `scopeJobWalks` (G 29 red); `jobWalksReadiness` not refusing the browser's switch (G 28 red); `districtStampFor` ignoring `storedDecides` (week of 19 red: the record comes back stamped). Not mutated on its own: the refusal with the claim required.

**The gate, run once, whole, in a separate worktree, on tree `a5dfb501e`** (commit `1fd6736fd`, not pushed: the same commit on `39128fcaa`). The head's tree differs from it in this status file only, which no test or script reads. Every step exit 0:
- lint; `npm run build`; `npm run build:firebase`; first-load budget within baseline (signIn 133.6 KB, studentHome 690.0 KB, teacherHome 802.2 KB gzip); `ledger:switches` (every hunk boxed); text-pinned (26 findings, 26 in the baseline, nothing beyond); functions manifest against the spine: 272 functions, every definition identical.
- `npm run test:platform`, whole, not in shards: 21,387 tests, 21,385 passed, 0 failed, 2 skipped (`main`'s own two "real callable" tests). `node --test tests/tools/*.test.mjs`: 2,001 passed, 0 skipped. Run in a full clone, so the two tests that skip on a shallow one ran.
- `npm run test:rules`: 406.
- **Every `*:emulator` script in `package.json`, all 32, each green:** break rehearsal 31/31; two-district rehearsal 28/28; live-challenge-launch 10; line-graph-launch 4; path-release 4; path-choice-report 5; classroom-regrade-report 7; identity-repair 4; warmup-reopen 1; pilot-report 32; district-records 6; student-purge 29; student-deletion 50; my-path-journey 11; district-jobs 15; demo-district-seed 7; classroom-push-drain 3; record-district 14; district-guard 11; district-backfill 11; district-settings-copy 9; district-readiness 9; outside-ids 11; teacher-tokens 4; schools 6; district-settings-read 8; district-backfill-undo 3; district-end-mark 7; district-export-purge 6; account-merge 4; callable-boundaries 73; callable-isolation 5.
- The other `npm run` steps of `full-platform-suite.yml`: challenge-finish 652; secure-exam-auto-finalize 11; `release:path:verify`; `validate:authoring-v5`; the four audits (assignment-authoring-boundary, legacy-assignment-source, theme-colors, answer-acceptance).
- Not run: any browser driver.

**The merge (`39128fcaa`, made by the earlier session), audited like code by this one:** five files were changed on both sides and merged by themselves (`scripts/lib/districtReadiness.mjs`, the two district-readiness tests, the record-district suite, the two-district rehearsal). For each, every distinct line was counted: base count plus the lane's change plus the spine's change equals the merged count, and no line was added by both sides, so nothing is lost and nothing doubled. The two ledger records the spine had removed hold this lane's own eight hunks again, each boxed.

**The spine has moved since** (`311c81322`: the audit's deletion seed, the switches lane's coverage-test follow-up, documents). It is NOT merged here. A trial merge with it in the worktree is clean (tree `88ada2243`), and on it: lint 0; ledger 0; the changed or new tests (`studentDeletionSeedShapes`, `integrationSuiteCoverage`, `ciWorkflow`, `ciPlan`, `switchLedger`) 69 passed, 0 failed; student-deletion 50 of 50, break rehearsal 31 of 31, two-district rehearsal 28 of 28. Nothing else was run on that tree. `main` has also moved (`c0801f902`: #798 J and #799 A2); it is not merged here, and A2 will then arrive both from `main` and in this lane (the lead's "integration H").

What this lane holds above the spine: P1 (`8920ba322`, rides with P-server), A2 (on `main` as #799), the jobWalksReadiness change (`5d8273552`, the audit's TAKE), the audit's items 1 to 3 (`bd862504f`), the two-district rehearsal's step 2b (`d89b43a0f`), the break rehearsal's three pins (`7af7a393d`), and `slice-patches/` (the lead leaves it out when it takes a lane).

**One thing in this lane's history to know:** `c54319caa` and `d6213a2a7` (status commits by the earlier session) end with a session link. They are not rewritten (no amend, no force-push); a squash at merge time removes them, as for the spine's `a40786cf2`.

**Slices for `main`** (patch route; the lead opens them):
- **A2**: **merged to `main` as #799** (`main` `c0801f902`, 20:42 UTC on 16 December, the lead's handoff). The patch is history; what follows is what was checked before it was opened. (finding A2: a staff record is not stamped from a district decided by its own absence): `slice-patches/A2.patch`, cut on main `9865dcece` (K and L merged). Commit `dc27b9a7c`, tree `42929fc93afcddbbbdd12c13bb18d8a2125ae82d`, patch sha256 `1d9f913cc7413881a05a4bfddf961fb9cf5d1019c06d63a6817776002f0c045c`. 8 files. **Checked, all green, on `9865dcece`:** lint and both builds; ledger exit 0; text-pinned nothing beyond the baseline; manifest 267 functions, all identical; a fixed-stamp build identical to main, every file (signIn 136,821 / 430,811; studentHome 706,540 / 2,170,814; teacherHome 821,372 / 2,519,866); shards 5404, 5476, 5056, 5212 (0 failing; 2 skips, main's own); rules 345; every `*:emulator` suite in `package.json` and challenge-finish (30), the two-district rehearsal 27 (step 2b red with main's code).
- **Q** (the pilot report: `createPilot`, `storePilotWeeks`, `getPilotReport`, and the deletion's `pilotMembers` step): `slice-patches/Q.patch` (kept here so it is not lost; no pull request branch), cut on main `9865dcece`: commit `ec47ef8d7`, tree `99388d6381de38399959aa2c4e480af5ad068300`, patch sha256 `4d2353b9c98bfe82d14d2727273de67d94c29f33255a4fcb0be2f0794d81410c`, 63 files. **Checked on `9865dcece`:** lint and both builds; ledger exit 0; text-pinned nothing beyond the baseline; manifest 270 functions, exactly these three added, every other identical; shards 5438, 5254, 5216, 5300 (0 failing; 2 skips, main's own); rules 347. First load: every built file's raw size identical to main; gzip moves by the renamed lazy chunk's hash only (signIn +5, studentHome -1, teacherHome +3), as the lead accepted for Q before. Every `*:emulator` suite in `package.json` and challenge-finish: 31, all green (pilot-report 32, student-deletion 50, two-district rehearsal 27, callable-isolation 5, callable-boundaries 73). Depends on nothing beyond `main`; waits for the owner (the yes to list 3, released alone; who gets the report; who sees the class-by-class version; the screen) and for after January.
- **P1** rides with P-server (`8920ba322` on this lane; the audit's TAKE).
- **jobWalksReadiness** (`5d8273552`): the audit's TAKE as switch code.


**In flight:** nothing. Next for a successor: when the audit's verdict on `7af7a393d` is in, nothing more is owed here unless it asks for a change; after integration H, re-merge the spine and re-run both rehearsals (never resolve either rehearsal file by taking one side). Q stays as it is (the owner decides it after January).

Libraries only: `functions/shared/pilotReport.mjs` (the calculation), `functions/lib/pilotReportGatherer.js` (what it reads), `functions/lib/pilotSnapshotStore.js` (the stored weeks). Nothing loads them; the functions manifest is main's. The owner's yes to `createPilot`, `storePilotWeeks`, `getPilotReport` and the deletion step waits for a clean audit (design section 13).

## Decision D11: which test catches which mutation

Each mutation below was made to `functions/shared/pilotReport.mjs` alone, `node --test tests/platform/pilotReport.test.mjs tests/platform/pilotReportPrintingRule.test.mjs` was run, and the file was restored. Every one turns at least one named test red. The store and gatherer mutations of D7 to D10 are in each commit's message.

| # | Mutation | Tests red | Which |
| --- | --- | --- | --- |
| M1 | no rounding to 5 | 10 | "a joiner counts from the week their account was made; an account made before the pilot cou…" (pilotReport.test); "a real joiner counts from the week their record was made, and a record with no date from w…" (pilotReport.test); "completion: complete over assigned, per class and once per student and assignment for the …" (pilotReport.test); "a student in two classes counts in each class and once in the pilot" (pilotReport.test); "a class of 4 shows no student number at all, and is left out of the pilot's figures (decis…" (pilotReport.test); "in a class of 10 or more, a week with fewer than 10 enrolled prints nothing; the other fig…" (pilotReport.test); "a share is computed from rounded counts, so it names no child: 1 of 12 active prints as 0 …" (pilotReport.test); "a count OF students under 10 prints as "fewer than 10": the leavers, and the students in s…" (pilotReport.test); "a class that drops under 10 stops printing from that week on; its past weeks, and the pilo…" (pilotReport.test); P1 the oracle (pilotReportPrintingRule) |
| M2 | shares from raw counts | 5 | "a joiner counts from the week their account was made; an account made before the pilot cou…" (pilotReport.test); "completion: complete over assigned, per class and once per student and assignment for the …" (pilotReport.test); "a student in two classes counts in each class and once in the pilot" (pilotReport.test); "a share is computed from rounded counts, so it names no child: 1 of 12 active prints as 0 …" (pilotReport.test); P1 the oracle (pilotReportPrintingRule) |
| M3 | small group of 5 | 3 | "a class that drops under 10 stops printing from that week on; its past weeks, and the pilo…" (pilotReport.test); P1 the oracle (pilotReportPrintingRule); P2 small classes out of the pilot (pilotReportPrintingRule) |
| M4 | a week prints whatever its size | 5 | "a class of 4 shows no student number at all, and is left out of the pilot's figures (decis…" (pilotReport.test); "in a class of 10 or more, a week with fewer than 10 enrolled prints nothing; the other fig…" (pilotReport.test); "one hidden week does not hide "weeks at target": it counts the printed weeks and says how …" (pilotReport.test); "a class that drops under 10 stops printing from that week on; its past weeks, and the pilo…" (pilotReport.test); P1 the oracle (pilotReportPrintingRule) |
| M5 | the pilot counts every class | 4 | "a class of 4 shows no student number at all, and is left out of the pilot's figures (decis…" (pilotReport.test); "a class that drops under 10 stops printing from that week on; its past weeks, and the pilo…" (pilotReport.test); P1 the oracle (pilotReportPrintingRule); P2 small classes out of the pilot (pilotReportPrintingRule) |
| M6 | weeks at target count hidden weeks | 5 | "a class of 4 shows no student number at all, and is left out of the pilot's figures (decis…" (pilotReport.test); "in a class of 10 or more, a week with fewer than 10 enrolled prints nothing; the other fig…" (pilotReport.test); "weeks at target are counted from the PRINTED shares, over printed weeks only (decision D9)" (pilotReport.test); "one hidden week does not hide "weeks at target": it counts the printed weeks and says how …" (pilotReport.test); P1 the oracle (pilotReportPrintingRule) |
| M7 | counts of students rounded, not 'fewer than 10' | 3 | "a class of 4 shows no student number at all, and is left out of the pilot's figures (decis…" (pilotReport.test); "a count OF students under 10 prints as "fewer than 10": the leavers, and the students in s…" (pilotReport.test); P1 the oracle (pilotReportPrintingRule) |
| M8 | grading counts summed over every week, printed or not | 1 | P1 the oracle (pilotReportPrintingRule) |
| M9 | a class that drops under 10 prints again | 2 | "a class that drops under 10 stops printing from that week on; its past weeks, and the pilo…" (pilotReport.test); P1 the oracle (pilotReportPrintingRule) |
| M10 | completion summed over every week | 2 | "a class of 4 shows no student number at all, and is left out of the pilot's figures (decis…" (pilotReport.test); P1 the oracle (pilotReportPrintingRule) |
| M11 | the pilot's leavers counted against every class last week | 3 | "a count OF students under 10 prints as "fewer than 10": the leavers, and the students in s…" (pilotReport.test); P1 the oracle (pilotReportPrintingRule); P2 small classes out of the pilot (pilotReportPrintingRule) |
| M12 | students in small classes counted twice when also in the pilot | 1 | P1 the oracle (pilotReportPrintingRule) |
| M14 | weeks not shown counts the printed weeks | 4 | "a class of 4 shows no student number at all, and is left out of the pilot's figures (decis…" (pilotReport.test); "in a class of 10 or more, a week with fewer than 10 enrolled prints nothing; the other fig…" (pilotReport.test); "one hidden week does not hide "weeks at target": it counts the printed weeks and says how …" (pilotReport.test); P1 the oracle (pilotReportPrintingRule) |
| M15 | the pilot counts a student in two classes twice | 2 | "a student in two classes counts in each class and once in the pilot" (pilotReport.test); P1 the oracle (pilotReportPrintingRule) |
| M16 | a week with no stored count is reconstructed as empty, not left out | 1 | "no stored week, no report; a week with none is not in it (decision D7)" (pilotReport.test) |

There is no M13: two branches were removed rather than mutated (the first run's M13 and M15, both surviving): in a printed week every assignment was given to the group's 10 or more students, so "an assignment's share over fewer than 10 is hidden" could never be reached; a mutation of it could not be caught by any test, because no input reaches it.

**The audit's twelve mutations** (its third-pass document, not yet published when this was written) are to be mapped here, one row each, when it lands. M6 and M8 above are the two the lead named (weeks at target counting hidden weeks; grading counts judged by everyone ever on the roster, here summed over weeks that do not print).

## Fourth pass (2026-12-12): second tests for the audit's M8, M14 and M15

Each rested on a single test; each now has a second, independent one in `tests/platform/pilotReport.test.mjs`, and each was mutated and seen red:

| Audit mutation | Tests that catch it now |
| --- | --- |
| M8 grading counts summed over hidden weeks | "grading counts are summed over printed weeks only, whatever a stored week that does not print holds" (hand-made stored weeks). Since F4 a week that does not print stores no count, so on real stored weeks the mutation changes nothing; the F4 test ("a class-week that does not print stores { prints: false } and nothing else") is the other guard. |
| M14 a moved-in student counted from week 1 | the D10 test; "a student who moved in is counted from the week the rolling record gives" (a hand-written rolling record); and the two joiner tests |
| M15 "since" reset every week | the D10 test; "the rolling record keeps the week each student has been in a class since" (the builder alone, four weeks, a student who leaves and comes back) |

## Fifth pass (2026-12-12)

One commit each, red test first, each mutation-checked:

- **F2, rest.** "Not shown" is the one word for a figure not printed, shares included. HIDDEN_SHARE is gone.
- **F1, undercount.** Leavers count against everyone ever in the pilot's figures (the rolling record's `everIncluded`). The property test's oracle counts the same way. The oracle did not catch the old rule on its own; the new unit test does.
- **F4, rest.** The stored pilot week keeps the students in small classes as they print, never exact.
- **F3, comment and order.** The comment is corrected, and the design states the rule: the deletion calls forgetStudent after it writes its mark. New store tests: race5b (catches S4, the re-read moved outside the transaction), S7 and S8.
- **F5.** gatherPilotReport gives the whole pilot alone unless the server passes an audience. Roles match exactly (N12). A teacher's version is read only for classes named.

## Sixth pass and the functions (2026-12-13)

The sixth audit (on ad8350a99) was clean. Then, in the lead's order:

- **A, six small commits:**
  - race5 DURING, so a roster re-read outside the transaction goes red;
  - SE2, an id held only in `everIncluded`;
  - GA2, a teacher never gets a class the request names;
  - the role read once, from the audience's own value;
  - `WEEK_SNAPSHOT_SCHEMA` set to 4;
  - the report's notes (a student deleted between weeks is not counted as having left).
  - Each has its red test and its mutation.
- **The spine merged** (f56e036c2). district-jobs is green: 13/13.
- **B, one commit** (design, section 18): createPilot, storePilotWeeks and getPilotReport, and the deletion's stage `pilotMembers` after the mark.
  - Mutations caught:
    - the hook moved before the mark (the order test);
    - the hook missing (every deletion test, both batch tests);
    - no switch check (the emulator suite and three feature-gate tests);
    - a teacher's classes from the request;
    - the role from the request;
    - createPilot without the root administrator.
  - Manifest: the spine and exactly these three.
