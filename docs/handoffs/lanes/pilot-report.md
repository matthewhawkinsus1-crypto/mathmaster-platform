# Lane: the pilot results report

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

Branch `claude/lane-report-a-question-design`. Design: `docs/plans/2026-12-11-pilot-results-report-design.md` (sections 11 to 14). Lead: the district-platform lead session. The audit lane attacks each pushed head (`docs/plans/2026-12-12-pilot-report-adversarial-read.md` on `claude/lane-rostering-designs`).

## Status (2026-12-16), kept current: read this first

**Last GATED head: `9c3976018`** (gatelogs50: lint, builds, four shards, rules, text-pinned, ledger, manifest against the spine, every emulator suite the workflows run, the last six steps run after the 2-hour cap on the same commit). **Not in that gate: `test:two-district-rehearsal:emulator`** (in no workflow; the gate lists every `*:emulator` script from `package.json` from now on). With A2 in, that rehearsal fails step 2b on `9c3976018` and on `5005bd61f`.

Above it, **not gated**:
- `5005bd61f`: merge of spine `361ab6690` (two documents only). Re-run on it: ledger, four shards (5401, 5308, 5249, 5425, 0 failing), tools (2001). No emulator suite.
- `d89b43a0f`: two-district rehearsal step 2b measures A2 (an existing staff record is not stamped from its absence at sign-in). The rehearsal on this head: 28 pass. Red against the code before A2.
- `bd862504f`: from the audit of `5d8273552`: readiness line 6 judges unlabelled accounts when the walks are scoped (on or expected); an emulator readiness case for line 9's `BROWSER_CARRIES_DISTRICT` (district-readiness emulator suite: 8 pass on this head; red when the gatherer hands in `true`); the switch module's comment and every importer outside `src/` pinned. Mutations checked, each red. Built files unchanged.
- This status commit, and `slice-patches/A2.patch`.

Rehearsals on `9c3976018`: break rehearsal 30/30. Two-district rehearsal: not run there (see above); 28/28 on `d89b43a0f`.

**Slices for `main`** (patch route; the lead opens them):
- **A2** (finding A2: a staff record is not stamped from a district decided by its own absence): `slice-patches/A2.patch`, cut on main `9865dcece` (K and L merged). Commit `dc27b9a7c`, tree `42929fc93afcddbbbdd12c13bb18d8a2125ae82d`, patch sha256 `1d9f913cc7413881a05a4bfddf961fb9cf5d1019c06d63a6817776002f0c045c`. 8 files. **Checked, all green, on `9865dcece`:** lint and both builds; ledger exit 0; text-pinned nothing beyond the baseline; manifest 267 functions, all identical; a fixed-stamp build identical to main, every file (signIn 136,821 / 430,811; studentHome 706,540 / 2,170,814; teacherHome 821,372 / 2,519,866); shards 5404, 5476, 5056, 5212 (0 failing; 2 skips, main's own); rules 345; every `*:emulator` suite in `package.json` and challenge-finish (30), the two-district rehearsal 27 (step 2b red with main's code). Needs the owner's yes to open.
- **Q** (the pilot report: `createPilot`, `storePilotWeeks`, `getPilotReport`, and the deletion's `pilotMembers` step): `slice-patches/Q.patch` (kept here so it is not lost; no pull request branch), cut on main `9865dcece`: commit `ec47ef8d7`, tree `99388d6381de38399959aa2c4e480af5ad068300`, patch sha256 `4d2353b9c98bfe82d14d2727273de67d94c29f33255a4fcb0be2f0794d81410c`, 63 files. **Checked on `9865dcece`:** lint and both builds; ledger exit 0; text-pinned nothing beyond the baseline; manifest 270 functions, exactly these three added, every other identical; shards 5438, 5254, 5216, 5300 (0 failing; 2 skips, main's own); rules 347. First load: every built file's raw size identical to main; gzip moves by the renamed lazy chunk's hash only (signIn +5, studentHome -1, teacherHome +3), as the lead accepted for Q before. Every `*:emulator` suite in `package.json` and challenge-finish: 31, all green (pilot-report 32, student-deletion 50, two-district rehearsal 27, callable-isolation 5, callable-boundaries 73). Depends on nothing beyond `main`; waits for the owner (the yes to list 3, released alone; who gets the report; who sees the class-by-class version; the screen) and for after January.
- **P1** rides with P-server (`8920ba322` on this lane; the audit's TAKE).
- **jobWalksReadiness** (`5d8273552`): the audit's TAKE as switch code.

**For the break rehearsal's editor** (not mine to edit): the audit asks for a measured stamp of the staff record at a step with `claimRequired` on. The two-district rehearsal never turns `claimRequired` on; the break rehearsal does (`switches({ ...G_SWITCHES, scopeJobWalks: true, claimRequired: true })`). With A2, a staff record there IS stamped (claimRequired on decides it).

**Gate on `5b40def4e` (gatelogs51, every `*:emulator` script in `package.json`, both rehearsals included): green except ONE test of the break rehearsal.**
- Green: lint, builds, four shards (5402, 5308, 5249, 5425, 0 failing), rules, text-pinned, ledger, manifest against the spine; every emulator suite but one, including the two-district rehearsal 28/28, district-readiness 8/8 and record-district 14/14; the rest of the break rehearsal 29/30.
- **Red: break rehearsal G 29**, "the readiness report is clean": readiness line 6 says `accounts: staff` is NOT READY, "1 carry the district's label; 1 belong to it by their record and do not". The cause is `bd862504f` (the audit's item 3): with `scopeJobWalks` on, as in step G, an account without the label is now judged, and the rehearsal has one staff account that belongs by its record and does not carry the label. On `9c3976018` (no line 6 change, A2 already in) the same step was green, 30/30.
- The break rehearsal has one editor; this lane does not edit it. For its editor or the lead to decide: either give that account its label before G 29 (the claims tool), or record it as a finding the new rule is right to raise. Until then, **`5b40def4e` is not a gated head**; the last gated head stays `9c3976018`.

**In flight:** nothing. This lane is idle until the lead answers on G 29, or integration G lands (then: re-merge, and re-run the two-district rehearsal; never resolve its file by taking one side).

**After integration G lands on the spine:** re-merge, and re-run the two-district rehearsal; its file is also edited by the rehearsal lane (steps 5a2/3a, section 6): never resolved by taking one side.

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
