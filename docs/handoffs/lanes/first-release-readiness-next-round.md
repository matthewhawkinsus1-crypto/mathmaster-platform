# The next round onto main: preparation

**Written:** 22 December 2026, by the first-release readiness lane, at the integrator's rulings of 01:55 UTC. **Nothing in sections 1 to 5 is merged or pushed to a district branch** (section 6 is the round as made). When written, the round waited for the integrator's word, after the switch-ledger filing (and probably #881 and R5-PRE4) are on `main`.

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

- **Correction (written after the integrator's ruling): the journeys did NOT run the switched-on code.** I said above that any journey built from R3's head runs it. It does not. The browser journeys build through their own Vite configs, not `vite.config.js`, and none of them defined `__BROWSER_CARRIES_DISTRICT__`, so it read undefined: off.
  - The teacher-workflow harness (`tests/browser/teacherWorkflow/vite.config.mjs`) and the configs built on it (the accessibility harness, which the Ask my teacher journey uses, and the new-student-view and production builds) all had the switch off. (The calculator-technique harness builds on `vite.config.js` itself, so it already had it.)
  - The Pass 3 emulator harness replaces `src/firebase.js` with `tests/browser/emulator/firebaseEmulator.js`. That file has no auth and never wires `carryCallerDistrict`, so its browser cannot carry a district whatever the switch says. Its tokens (`liveChallengeShellQa.mjs` 174 to 175) go only to the callables bridge, the server side.
- **CI has never run them there.** `ci.yml` runs only for pull requests into `main`. #871's base is `claude/pr-district-r2`, so no check has run on R3's head (`6b6ae982e456`: 0 check runs).
- **The patch (ruled: build it):** `slice-patches/r3-journeys-district/0001-teacher-harness-district-switch-and-label.patch`. It is one commit, made locally on R3's head (`6b6ae982e456`) as `d30e0af7bb`, and touches tests only (no ledger record).
  1. The teacher harness folds `BROWSER_CARRIES_DISTRICT` from `src/platform/district/browserCarriesDistrict.js`, as `vite.config.js` does. Every config built on it inherits this, since all of them spread `base.define`.
  2. `fakeAuth.js` gives every made-up account, teacher and student, `district: CURRENT_DISTRICT_ID` (`tx-desoto`) on its token. `?noDistrict=1` signs in without it.
  3. In Ask my teacher (`askMyTeacherJourneys.mjs`), Q1 now asserts that the stored question carries the district exactly as the switch ships: on, `tx-desoto`; off, none.
- **Shown, on R3's head with a fresh harness server each time:**

  | Run | Result |
  |---|---|
  | With the patch | 84 of 84 |
  | Without the harness's `define` (the browser does not send it) | **82 of 84**: Q1 on both viewports, `district undefined, expected "tx-desoto"` |
  | With the switch turned off in the module (as on a branch that ships it off) | 84 of 84 |
  | The shared-device journey (`privateControlsJourneys.mjs`, accounts changing in one tab) | 436 checks, 0 findings |

  - Lint exits 0. `teacherHarnessFakes` and `browserCarriesDistrict` pass, 24 of 24.
  - The patch merges into R4 and claims with no conflict, and on R4's head the journey is 84 of 84.
- **Left out, and why (R4):** the role-wide lists' switch, `QUERIES_ASK_BY_DISTRICT`, is still not defined in the harness, so it reads off there.
  - Defined and on (as R4 ships it), the student's Home is empty. R4's head with both defined fails at Q1 ("Home does not offer Linear Equations — Lesson 5"), and the same head without the patch passes.
  - That is because the lists ask by district and the fake school's records (`fixture.js`) carry none.
  - To run R4's lists in the journeys, the fake school's records must first carry the district, as the backfill stamps them, and then the define goes in. That is an R4 piece for the integrator to rule.
- **The Pass 3 emulator journeys stay blind to the label.** Giving them a carrying browser means wiring auth into `firebaseEmulator.js`. That is a larger change, not in this patch. The dispatch there still proves the switched-on build (once it is defined) breaks no journey, but no write carries the district.
- **The dispatch (the integrator's, after the round):** "Student and Teacher Journeys" (`student-teacher-journeys.yml`, 24 jobs) and "Student Pass 3 Emulator Journeys" (`student-pass3-emulator-journeys.yml`, 6 jobs), each once with `ref` `claude/pr-district-r3`. With the patch in, the first of them runs R3's writes switched on, with labelled accounts.
- **By hand, after the round (ruled):** I widen my check (`slice-patches/switch-on-checks/r3`) from 2 to all 22 writes on R3's final head, against the emulators, and post the table.

## 4. R4's lists in the journeys (ruled: build it)

**The patch:** `slice-patches/r4-journeys-district/0001-teacher-harness-stamped-school-and-lists-switch.patch`. It is one commit, `df38fa8641`, made locally on R4's head (`d4168b07ef61`) after a local merge of section 3's R3 commit. It goes on R4 in the round, after R4's merge of R3. It touches tests and the nightly's workflow only, so no ledger record.

1. **The fake school is stamped** (`fixture.js`, `stampFixtureDistrict`), as the backfill stamps a real one.
   - Every top-level record carries the current district, except the collections that are no district's records. It reads `COLLECTIONS_NOT_STAMPED` from `functions/shared/districtTenancy.mjs` itself.
   - A record under a roster row never carries one, and a record that already names a district keeps it.
   - `&unstamped=<path>` leaves a record out on purpose.
2. **The harness folds `QUERIES_ASK_BY_DISTRICT`** from the module, as `vite.config.js` does. From R4 the journeys run the role-wide lists asking by district.
3. **A new journey, `districtListsJourneys.mjs`,** sits beside Ask my teacher in "Student and Teacher Journeys":
   - L1: with everything stamped, an Algebra II Period 3 student's Home offers today's lesson ("Do this next").
   - L2: today's lesson is left unstamped. It is still in the store, with no district. With the switch on, Home does not offer it, and offers My Math Path in its place. With the switch off, Home still offers it.

**This is exactly what an incomplete backfill would look like to a real student once R4's switch is on.** The lesson is there, and the student cannot see it: no error, nothing to report, just a missing lesson. **The R4 release gate: the backfill's dry count of unstamped records must be zero before R4's switch goes on.**

**Shown, on R4's head with R3's commit merged, a fresh harness server each run:**

| Run | Result |
|---|---|
| The lists journey, as shipped (switch on) | 8 of 8 |
| The same, switch turned off in the module | 8 of 8 |
| The same, the fake school left unstamped (stamping disabled) | **4 of 8**: L1 on both viewports, Home without the lesson |
| Ask my teacher | 84 of 84 |
| Shared device (`privateControlsJourneys.mjs`) | 436 checks, 0 findings |
| The teacher journeys (`journeys.mjs`, A to K and retry, 1440 and 1024) | pass |
| District ID (`districtIdJourneys.mjs`) | pass |

Lint exits 0. The harness and switch tests pass 32 of 32, and the CI-shape tests 640 of 640. The commit merges into claims with no conflict. These are five of the nightly's journeys, not all 24 jobs: the dispatch is the full check.

## 5. Known gap: the Pass 3 emulator journeys carry no district (for the owner)

The Pass 3 emulator journeys and the other emulator-bridge journeys build through `tests/browser/emulator/` (21 drivers under `tests/browser/` use those configs). They swap `src/firebase.js` for `firebaseEmulator.js`, which connects Firestore to the emulator only:
- no auth (`auth = null`);
- carryCallerDistrict never wired;
- the emulator runs with Firestore only (`emulator/firebase.json`), under deliberately permissive rules (`harnessRules.rules`), because the browser is not signed in.

So whatever the switches say, no write from those browsers carries a district, and the lists there do not ask by one. Their tokens (for example `liveChallengeShellQa.mjs` 174 to 175) reach only the callables bridge, the server side.

**What closing it takes:**
1. Add the Auth emulator to `emulator/firebase.json`.
2. Connect auth in `firebaseEmulator.js` and wire `carryCallerDistrict` as `src/firebase.js` does.
3. Sign each driver's browser in with a custom token that carries role, student number and district. That touches the page setup of each driver; the six nightly Pass 3 jobs come first.
4. Stamp what each driver seeds, as section 4 does for the fake school.
5. Then, ideally, run them under the real `firestore.rules` instead of the permissive file. That is the larger half: every seeded record and every write would have to pass the real rules.

Steps 1 to 4 are one harness change plus a per-driver sign-in. Step 5 is a change of what those journeys prove. Not in this round.

## 6. The round, made and gated (22 December, main d9b7ad8b57e4)

**The bundle:** `slice-patches/merges-d9b7ad8/district-stack-merges.bundle`, sha256 `17ac2d9be8ba025f60d361232d1a046c4b0e2cd0fea0cef9bf070c14ee2dbe50`. Refs `tmp-final-r1` to `tmp-final-claims`; eight commits over the drafts and `main`. Every head is a fast-forward of its draft. It is not pushed to any district branch: that is the integrator's step.

| Branch | Draft | New head | Commits | By hand |
|---|---|---|---|---|
| R1 | `00f0b7a24147` | `9f64144e75fa` | merge of `main`, then the line 12 fix (section 2) | ledger records `districtStamp.js.json`, `districtTenancy.mjs.json` |
| R2 | `aff9383f663c` | `9a4363af5d8f` | merge of the new R1 | ledger records `accountsFunctions.js.json`, `rosterMembership.mjs.json`; both sides kept in `scripts/lib/districtReadiness.mjs`, its emulator test, and `liveChallengeLaunchCertification.test.mjs` |
| R3 | `6b6ae982e456` | `882f0d153ca1` | merge of the new R2, then section 3's journeys patch | none |
| R4 | `d4168b07ef61` | `dff5b9b0ae8b` | merge of the new R3, then section 4's journeys patch | ledger records `App.jsx.json`, `studentShellViews.jsx.json` |
| claims | `7d8dd99b9664` | `630dbeb6e4e1` | merge of the new R4 | none |

In each ledger record, `main`'s filed rows are dropped and the stack's own are kept, as section 1 planned.

**The gate, on these heads:**

| Head | Ledger | Lint | Platform (tests / failed / skipped) |
|---|---|---|---|
| R1 | pass | pass | 24062 / 0 / 2 |
| R2 | pass | pass | 24133 / 0 / 2 |
| R3 | pass | pass | 24133 / 0 / 2 |
| R4 | pass | pass | 24139 / 0 / 2 |
| claims | pass | pass | 24140 / 0 / 2 |

R1's readiness emulator suite passes. On claims, the rules suite, `build`, `build:firebase` and all 41 emulator suites pass. The browser journeys were not run again on these heads: the numbers in sections 3 and 4 are from the earlier local commits, and the dispatch is the integrator's.

**R5's preconditions:** PRE3 and PRE4 are on `main`. Nothing in the stack duplicates or conflicts with them.

**The demo pages' texts A and B** are not in this round: those pages are on none of the five branches and not on `main`, only on `claude/district-platform-phase2`. The patch for that branch is `slice-patches/demo-way-back-pages/`.

## 7. The 22 browser writes with the switch on, on R3 `882f0d153ca1` (22 December)

**All 22 carry the district with the switch as R3 ships it (on), and none carries one in the same build with it off.** One of them, write 22, has a fault of its own that has nothing to do with the switch: see below.

**What was run:** `slice-patches/switch-on-checks/r3-22-writes/run.sh`, on R3's final head, against the Firestore and Auth emulators only, under R3's own `firestore.rules` (the same file as `main`'s). The real `src/firebase.js`; only its app setup points at the emulators. No Cloud Function runs. Teacher and student accounts both labelled `tx-desoto`. Each record was read back from the store after its write.
- 17 writes were made by calling the app's own save function, five by pressing the real app's buttons.
- As a control, a write labelled with another district is refused.

| Write | Collection | Where | How | Switch on | Switch off |
|---|---|---|---|---|---|
| 1 | `assignments` | workspaceAssignmentActions.js, Create in Pre-Flight | save function | `tx-desoto` | none |
| 2 | `modelingLabDefinitions` | workspaceAssignmentActions.js, the lesson's private lab | save function | `tx-desoto` | none |
| 3 | `assignments` | workspaceAssignmentActions.js, Duplicate | save function | `tx-desoto` | none |
| 4 | `walkthroughSessions` | App.jsx, the Walkthrough as it goes | buttons | `tx-desoto` | none |
| 5 | `walkthroughSessions` | App.jsx, the end of a Walkthrough | buttons | `tx-desoto` | none |
| 6 | `presence` | App.jsx, the student's presence | buttons | `tx-desoto` | none |
| 7 | `walkthroughSessions` | teacherPreviewNavigation.js, retiring a stale Walkthrough | save function | `tx-desoto` | none |
| 8 | `studentResponseCheckpoints` | studentOutbox.js, a response checkpoint | save function | `tx-desoto` | none |
| 9 | `studentWorkspaceDrafts` | workspaceDraftStore.js, first save after opening | save function | `tx-desoto` | none |
| 9 | `studentWorkspaceDrafts` | workspaceDraftStore.js, a later save | save function | `tx-desoto` | none |
| 10 | `studentWorkspaceDrafts` | recoveryAnswerDraftStore.js, first save after opening | save function | `tx-desoto` | none |
| 10 | `studentWorkspaceDrafts` | recoveryAnswerDraftStore.js, a later save | save function | `tx-desoto` | none |
| 11 | `askTeacherQuestions` | askTeacherStore.js, a student's question | save function | `tx-desoto` | none |
| 12 | `helpAcknowledgements` | askTeacherStore.js, "On my way" | save function | `tx-desoto` | none |
| 13 | `liveSpotlightFrames` | useStudentSpotlight.js, the frame a student presents | buttons | `tx-desoto` | none |
| 14 | `teacherPreferences` | teacherTopicStyle.js | save function | `tx-desoto` | none |
| 15 | `liveSpotlightRequests` | LiveClassMonitor.jsx, "Ask to Present" | buttons | `tx-desoto` | none |
| 16 | `parentContactLogs` | parentContactStore.js, a contact | save function | `tx-desoto` | none |
| 17 | `parentContactLogs` | parentContactStore.js, follow-up completed | save function | `tx-desoto` | none |
| 18 | `studentSupportEvents` | studentSupportStore.js | save function | `tx-desoto` | none |
| 19 | `assignmentAuthoringDrafts` | incompleteAssignmentDraftStore.js | save function | `tx-desoto` | none |
| 20 | `assignmentReviewScreenshots` | teacherReviewScreenshotStore.js | save function | `tx-desoto` | none |
| 21 | `pathHistory` | pathStore.js, route history | save function | `tx-desoto` | none |
| 22 | `assignmentQuestionReviews` | assignmentQuestionReviewStore.js, a teacher's later save | save function | `tx-desoto` | none |
| 22 | `assignmentQuestionReviews` | assignmentQuestionReviewStore.js, the root administrator's first save | save function | `tx-desoto` | none |

Writes 9, 10 and 22 have two rows because each has two ways in. Before a later save (9 and 10), and before the end of a Walkthrough (5), the label was taken off the record, so the save had to bring its own.

**What it does not show:** the draft rules enforced (`tests/rules/browserCarriesDistrictRules.test.mjs` covers those), an account with no district claim, or anything the server writes.

**A fault it found, on `main` today, not from this stack: a teacher's first review note on an assignment is refused.**
- `saveAssignmentTeacherReviewContext` reads the review before it writes it, and `loadAssignmentTeacherReviewContext` reads it when the panel opens. When there is no review yet, the read rule (`match /assignmentQuestionReviews/{reviewId}`) asks who owns a record that is not there, so the read is refused (`permission-denied`).
- Shown here for the save, with the switch on and off. From the code, the load fails in the same way, so the review panel would open with an error on every assignment the teacher has not reviewed.
- The root administrator does not meet it, so it is easy to miss. A later save works for everyone.
- The rules test creates a review without reading first, so it passes.
- Likely fix, for the integrator to rule: let a teacher read a missing review whose id starts with their own uid. That is a rules change, so it is not made here.
