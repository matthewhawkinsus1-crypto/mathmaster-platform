# The next round onto main: preparation

**Written:** 22 December 2026, by the first-release readiness lane, at the integrator's rulings of 01:55 UTC. **Nothing here is merged or pushed to a district branch.** The round waits for the integrator's word, after the switch-ledger filing (and probably #881 and R5-PRE4) are on `main`.

## 1. Dry merges of `main` 68a1347a1684 into the five tips

The tips are the drafts as they now sit: R1 `00f0b7a24147`, R2 `aff9383f663c`, R3 `6b6ae982e456`, R4 `d4168b07ef61`, claims `7d8dd99b9664`. I ran `git merge-tree --write-tree` of each tip with `main`. That covers everything that tip's round would meet, its own branch's and those below it.

**Onto `main` 68a1347a1684 as it is: no conflict on any of the five.** Outside the ledger, `main` (since 09b0271d92) and the stack share only two files, `tests/integration/lineGraphLaunch/lineGraphLaunchCertification.test.mjs` and `tests/platform/unissuedDistrictRefusedFirst.test.mjs`. Both merge cleanly. No source file under `functions/` or `src/` is changed by both, so no ledger row should need re-keying.

**Onto `main` after the filing:** I simulated it in a local worktree. I ran the housekeeping lane's own tool (`slice-patches/tools/file-ledger-to-on-main.mjs` on `claude/lane-integrator-housekeeping`) over its merge list (`merges-fadc4f0.txt`) plus #878 and #879, on 68a1347a1684, and committed the result locally (not pushed). With #878 and #879 it deletes 97 live records; the lane's own dry run, without them, gives 68.

The tips then meet **six conflicts, all in the ledger, all modify/delete**: the filing deletes a record that the stack adds rows to.

| Record (`docs/plans/switch-ledger/…`) | Its main rows filed from | First conflicts on |
|---|---|---|
| `functions/lib/districtStamp.js.json` | #864 (8 entries) | R1 |
| `functions/shared/districtTenancy.mjs.json` | #864 (1) | R1 |
| `functions/accountsFunctions.js.json` | #864 (7) | R2 |
| `functions/shared/rosterMembership.mjs.json` | #866 (1) | R2 |
| `src/App.jsx.json` | #867 (1) | R4 |
| `src/app/student/studentShellViews.jsx.json` | #867 (2) | R4 |

R3 meets only those of R1 and R2. Claims meets the same six as R4.

**Yes, the filing's deleted records are among them:** all six, and all six are in the lane's 68 (filed from #864, #866 and #867), whether or not #878 and #879 are in the cut. No code file conflicts.

**The resolution is mechanical.** Keep the record, holding only the stack's own rows, and drop the rows that `main` now files to `on-main/`. Then the ledger and the dup-filed check confirm on each tip: no live row repeats a filed one, and no hunk lacks its box.

## 2. Line 12 and the connection check (ruled: make it)

**The patch:** `slice-patches/line12-connection-probe/0001-readiness-line-12-connection-check.patch`. It is one commit, made locally on R1's head (`00f0b7a24147`) as `be716542aa`.

- **Where:** R1. `scripts/lib/districtReadiness.mjs` and line 12's count are already on `main`, so R1 is the first branch of the stack that holds the file. The commit goes on R1 in the next round, after R1's merge of `main`.
- **No ledger record:** the ledger covers only `functions/` and `src/` (`scripts/switch-ledger.mjs`, `SCOPE`), and the change is in `scripts/` and `tests/`.
- **The change:** line 12 counts a `grades` document only if it is not the connection check (`isConnectionProbe('grades', doc.id)`, from `functions/shared/connectionProbe.js`). That is one condition, one import and a comment.
- **The test:** `tests/integration/districtReadiness/districtReadiness.test.mjs` seeds `grades/test_connection`, stamped as the backfill leaves it.
  - Red without the change: 8 of 9, with line 12 reading `2 student records are in no class`.
  - With it: 9 of 9.
  - `tests/platform/districtReadiness.test.mjs` and `districtRulesFlag.test.mjs`: 38 of 38. Lint exit 0.
- **The merge above it:** R2's merge of R1 then meets four small conflicts. Two are in `districtReadiness.mjs`: the import line, which R2 changed, and the reads block above the count, to which R2 added lines 22 to 24. Two are in the test: the seed, where R2 added line 19's rows, and line 12's assertion, which R2 made NOT READY.
  - Each joins by keeping both sides: R2's lines, plus the connection check's import, condition, seed row and comment.
  - R3, R4 and claims inherit it.
  - Then `test:district-readiness:emulator` on R2 should still read line 12 `1 student record is in no class` (the same seeded student), now with the check seeded too.

## 3. R3's browser journeys with the switch on (gap 15): what it would take

- **The switch is already on in R3's build.** From R3, `BROWSER_CARRIES_DISTRICT` is `true` in `src/platform/district/browserCarriesDistrict.js`, and `vite.config.js` folds it into every build. Any browser journey built from R3's head runs the switched-on code. No harness change is needed for that.
- **CI has never run them there.** `ci.yml` runs only for pull requests into `main`. #871's base is `claude/pr-district-r2`, so no check has run on R3's head (`6b6ae982e456`: 0 check runs).
- **In CI, the quickest:** start the two journey workflows by hand on R3's branch. Both take `workflow_dispatch`:
  - "Student and Teacher Journeys" (`student-teacher-journeys.yml`, 24 jobs, the nightly);
  - "Student Pass 3 Emulator Journeys" (`student-pass3-emulator-journeys.yml`, 6 jobs).

  It is one dispatch each, with `ref` `claude/pr-district-r3`. It is the nightlies' cost, and no code change. Starting them is an outward act on the repository, so it is **the integrator's to start**, or mine on the integrator's word.
- **Its limit:** the journeys sign in with made-up accounts whose tokens carry no district label (for example `tests/browser/liveChallengeShellQa.mjs` 174 to 175: role, email and student number only). With the switch on and no label, the browser carries nothing. So such a run proves that the switched-on build breaks no journey. It does not exercise a write that carries the district.
- **To exercise the label as well:** a test-only change gives the journeys' tokens `district: 'tx-desoto'` (one place per harness: `tests/browser/teacherWorkflow/fakeAuth.js` and the emulator QA tokens), then the same dispatch. That is small, and mine if ruled.
- **By hand:** my check (`slice-patches/switch-on-checks/r3`) already covers the label for two of the 22 writes, the teacher's topic style and the Pre-Flight create. I can widen it to all 22 on R3's final head, against the emulators. It is not the journeys.
