# Answers for the release prompts, from the final merges

**Written:** 22 December 2026, by the first-release readiness lane. **For:** the integrator, for the gaps list of `docs/plans/2026-12-22-purge-and-first-releases-terminal-prompts.md` (documents lane, `02eef8a5b8e2`).

**Answers only.** No code was changed for this note. Nothing was run against a real project. Every run named here was against the emulators, on a `demo-` project.

**The commits read.** These are the final merges of `main` 09b0271d92 (local; delivered as the bundle on this branch):

| | Commit |
|---|---|
| Live build | `e281c2f33c48` |
| R1 | `00f0b7a24147` |
| R2 | `aff9383f663c` |
| R3 | `6b6ae982e456` |

Line numbers are R2's unless the line says otherwise. "Read" means I read the code. "Run" means I ran it and saw the result.

---

## Gap 2. Readiness lines before R2 (most urgent)

**Run on the final R2 tip** (`aff9383f663c`), emulators only, project `demo-rdy`. The scripts are in this lane's scratch directory and are not committed.

1. Seed: the December rehearsal's made-up fall semester, the same as `docs/plans/2026-12-19-december-steps-rehearsal.md`. Six students in two classes, their records, teacher content, and the connection check `grades/test_connection`.
2. The purge: plan, `--execute`, then `--verify`, all exit 0.
3. The record, from R2's own tool: dry run, then `--execute`.
4. The settings copy: dry run, then `--execute`.
5. `--count-all`, then one labelling run for every collection with a record without a district (21 runs, each `COMPLETE`), then `--count-all` again: `COMPLETE: no record without a district in any collection.`
6. Readiness with `--expect stampNewWrites=true --expect dualWriteDistrictSettings=true --expect issueDistrictClaim=true --expect requestDistrictFromAccount=true`.

**Which lines exist on R2.** Lines 0 to 14 and 19 to 24. **There is no line 16:** it was a patch from this lane and never reached `main`, so no release commit has it. There are no lines 15, 17 or 18 either.

**What each line read at the end (step 6). Exit 1, one line NOT READY:**

| Line | Read | Words |
|---|---|---|
| 1 record | READY | exists, valid, active |
| 2 other records | READY | none |
| 3 backfill | READY | all 118 collections, the nine among them |
| 4 settings copy | READY | every document there and equal to its source |
| 5 switches | READY ×4 | each of the four, on in this checkout as expected (and the NOTED list line) |
| 6 accounts | NOTED | "no accounts yet", for staff and students. **See below** |
| 7 rules flag | NOTED | does not exist |
| 8 known to the server | READY | |
| 9 scheduled jobs | READY | 1 active district |
| 10 records no pass walks | NOTED | every walked record carries the active district, or none |
| 11 records stamped in time | READY | |
| **12 grades in no class** | **NOT READY** | `1 student record is in no class` |
| 13 first links | READY | every class and class code carries a district |
| 14 typed goal words | NOTED | the words are off; the emulator has no time-to-live policies |
| 19 roster rows | READY | |
| 20 one active district | READY | 1 record active |
| 21 claimRequired pair | READY | claimRequired off, requestDistrictFromAccount on |
| 22 assignments in no class | READY | none of 1 |
| 23 root administrator's record | NOTED | no staff record (judged only once claimRequired is to go on) |
| 24 staff records | READY | 0 accounts labelled a teacher |

**Right after the purge** (step 2, before the record), from the same checkout and without `--expect`, it exits 1 with 25 lines NOT READY:
- line 1 (no record);
- line 4 (not copied: `classSchedule`, `gradingPeriods`, `familyMessaging`);
- line 10 (one `liveChallengeMatchResults` record named the district before it had a record);
- line 12;
- 21 lines 3, one per collection still to label.

What is left after the purge: 33 records in 24 collections, 24 of them without a district. `grades` holds exactly 1 record, the connection check.

**Line 12 is a fault, and the only cause is the connection check.**
- After the purge, `grades` holds only `grades/test_connection`. The labelling stamps it, as it stamps any grade.
- Line 12 then still counts it, because the count is every `grades` document with no class (`scripts/lib/districtReadiness.mjs` 275). It does not leave the check out.
- `functions/shared/connectionProbe.js` says readiness does leave it out, but no commit (`main`, the live build, or any of the five tips) does.
- The check is no student. Nothing writes it, so no grade trigger ever fires on it, and line 12's warning about the triggers does not apply.

**Smallest fix** (proposed, not made): at line 275, count a document only if `!isConnectionProbe('grades', doc.id)` (from `functions/shared/connectionProbe.js`), and add one test with the check in the seed. One condition and one import. It could go in R2's merge, or in one small commit on `main` before R2. Until then, **"12 READY, or NOT READY for exactly 1 student record"** is the right reading on a freshly purged platform.

**Line 6 was not tested by this run:** the seed has no sign-in accounts. By reading (`readinessLines`, line 6):
- With `--expect issueDistrictClaim=true`, any staff or student account that belongs to the district but lacks the label reads **NOT READY**.
- On the real platform the teachers' accounts survive the purge, and by the ruling on E they get the label at their first sign-in after R2, or from the claims labelling.
- **So before R2, line 6 reads NOT READY for staff when R2's switches are expected,** and it must not gate R2. Without that `--expect` it reads NOTED ("some lack the label, not judged").

**The nine are empty after this purge**, but that is the seed. On the real platform, `teacherPreferences` and other teacher records among the nine may have records. Their lines 3 then read NOT READY until P4 labels them after R3. Line 3 gates R2 for all collections but the nine.

**Which set should gate:**
- **R2:** lines 1, 2, 3 (all but the nine), 4, 5 (the four switches expected), 8, 9, 11, 13, 19, 20, 21, 22 READY, and **12 READY or exactly one record** (until the fix). Lines 6, 7, 10, 14, 23 and 24 are information before R2.
- **R3:** the same, run from R3's checkout, which has the same switches for these lines.
- **After R3:** lines 3 for the nine, once P4 labels them. Then line 6, once the accounts are labelled. Line 6 READY with `--expect issueDistrictClaim=true` is the check that the claims labelling is done.

---

## Gap 5. Which checkout writes the first district record

**Use the live commit's tool (`e281c2f33c48`).** Read and confirmed:

- The live build's record check refuses a feature it does not know: `functions/shared/districtRecord.mjs:151` at `e281c2f33c48`, `Unknown feature switch "<id>".`
- The live build knows nine features. `main` and R1 add a tenth, `studentGoals`, so a record written by `main`'s or R1's tool is not valid to the live code. (Feature lists read from `functions/shared/districtFeatures.mjs` at each commit.)
- **Nobody is locked out by it today.** The live server reads the record only behind `knownDistrictsFromRecords` or `refuseInactiveDistrict` (`functions/lib/districtRecords.js:26-28` at `e281c2f33c48`), and both are off there. The only thing that fails is readiness run from the live checkout (its line 1 reads NOT READY).

**At R1, a record written from the live tool is accepted.** R1's check reads a feature the record does not store as off and keeps the record valid. Readiness line 1 reads READY, with a note: `features not stored, read as off: studentGoals. Rewrite the record to store it when convenient.` (`scripts/lib/districtReadiness.mjs` `unstoredInfo`, and the December rehearsal showed the same for a record from an older tool: `docs/plans/2026-12-19-december-steps-rehearsal.md`, the section on the spine.)

**Off is the right reading.** Through R3 the server still never reads the record's features. R1's `aiLessonImport` gate reads the district's profile, which takes nothing from the record while `knownDistrictsFromRecords` is off (it is off on R1, R2 and R3). So rewriting the record later is tidy, not urgent.

**The dry run and its `--execute` must come from the same checkout.** The fingerprint covers the two documents, and they differ by checkout.

## Gap 9. The settings copy and the labels: R1's day or R2's

**Both belong after R1 is live. Neither needs R2.** Read:

- The labels (`scripts/backfill-district.mjs`) refuse every `--execute` unless `stampNewWrites` is on **in the checkout they run from** (lines 111 and 141). That is R1's code. Without R1 live, a record saved after the labelling would have no district.
- The settings copy needs the server to write both copies (`dualWriteDistrictSettings`, R1). Otherwise the next teacher save changes only the shared document, and the copy then differs (readiness line 4 says so). The copy tool does not check this. The December rehearsal saw it copy with the switch off (step 5b2).
- R1's switches: `stampNewWrites` and `dualWriteDistrictSettings` on, the rest off. R2 adds `issueDistrictClaim` and `requestDistrictFromAccount`. `readDistrictSettings` stays off through R3, so nothing reads the district's copies yet. (Read from `functions/shared/districtTenancy.mjs` at each tip.)

**So:** part A of P3 runs from R1's code, on R1's day once R1 is proven live, or any day between R1 and R2. **The tools cannot tell that R1 is live.** They check only their own checkout. The agent must prove it first (`release-firebase.mjs --whats-live` shows Hosting and the functions at R1's commit).

## Gap 10. How fast to label

**The rule is the owner's decision G3** (`docs/commercial/owner-decisions.md` 58 to 59): smallest collections first, one a day at the start, the two largest (assignments and grades) outside class hours, each run reported and checked before the next. Not mine to change. Here is what it protects against, so the owner can rule:

- **Load from triggers.** `grades` and `assignments` are the two collections with triggers. Each stamp starts two functions per `grades` record and four per `assignments` record. Every open teacher screen listening to those records is told of each change (`docs/plans/2026-12-10-district-backfill-design.md`, B9 and the cost line).
- **Time to see a run's effect** before the next one, in normal use.

**On a platform emptied by the purge, the first reason mostly goes.** `grades` holds only the connection check (gap 2). The student collections are empty. Over the break, few teacher screens are open. What is left is teacher content: classes, assignments, keys and settings. On the seeded emulator (gap 2), what was left after the purge was 33 records in 24 collections, 24 of them without a district. The 21 labelling runs, one collection each, finished in seconds. That seed is small; the real platform's teacher content is larger, and `--count-all` gives its counts.

The tool still takes one collection per run (`--collection`, "There is no all"), and the two triggered ones are paced slower by default (25 a batch, 10 s pause: `scripts/lib/districtBackfill.mjs`, `TRIGGERED_PACING`). **A ruling that all the collections may run in one sitting is the owner's**, as an exception to G3 for the emptied platform.

## Gap 11. If R1 is turned back after students are made

Read; not run.

**What is on the records.** Records saved while R1 was live carry `district`. Records saved after the turn-back do not. The code before R1 ignores the field, so the labelled records do no harm while R1 is off.

**No undo is needed, and none should be run.** The undo (`scripts/undo-district-backfill.mjs`) refuses while stamping is on in the checkout it runs from (line 54), and it undoes only one labelling run's list. It does not touch records the server stamped as they were saved.

**The steps before R2:**

1. Release R1 again. The labels refuse while stamping is off (line 141), and run from R1's checkout they would label correctly while the live server did not stamp.
2. Prove it is live (`--whats-live`).
3. `node scripts/backfill-district.mjs --count-all --project <id> --district tx-desoto --out <new-file.json>`. It lists every collection's records with no district.
4. For each collection with a count above zero, other than the nine, run the labelling run for that collection (dry run, then `--execute`).
5. Run `--count-all` again until only the nine show records without a district, then run readiness.

**The counts** are whatever step 3 prints: exactly the records saved in the turned-back window, and nothing that can be known in advance. P3 part B step 4's count just before R2 is the right check.

**Not ready:** no switch-off release has been cut. If one is ever needed, it is R1's commit with `stampNewWrites` off, released by the same tool.

## Gap 12. The night after R2

Read.

**What R2 changes at night.** R2 turns on `issueDistrictClaim` and `requestDistrictFromAccount`. Neither changes the scheduled jobs: they still run once, for the one known district (`withEachDistrict` with its default list, `currentDistrictOnly`; `functions/lib/districtRequest.js` 825 onward), since `knownDistrictsFromRecords` and `scopeJobWalks` stay off. **What R2 adds is refusals in the record triggers and the callables**, decided by the record's class.

**The 14 scheduled jobs**, all through `withEachDistrict` (each checked):

| Job | Schedule |
|---|---|
| `closeOverdueLiveChallengeRounds` | every 1 minute |
| `finalizeStudentResponseCheckpoints` | every 1 minute |
| `deleteExpiredStudentSpotlightFrames` | every 5 minutes |
| `expireStaleStudentPresence` | every 5 minutes |
| `finalizeAbandonedSecureExams` | every 5 minutes |
| `queueClassroomGradeCheckpoints` | every 5 minutes |
| `submitDisciplineFormsOnSchedule` | every 10 minutes, 07:00 to 18:00 |
| `retryLiveChallengeAchievementJobs` | every 15 minutes |
| `publishTeamsSyncTargetsOnSchedule` | every 30 minutes, 06:00 to 22:00 |
| `expireAskTeacherQuestions` | 03:17 daily |
| `purgeExpiredLessonImports` (new in R1) | 03:17 daily |
| `prunePlatformHealth` | 03:41 daily |
| `reduceStudentAnswerHistory` | 04:23 daily |
| `publishWeeklyPathGrades` | 07:00 Mondays |

All are in America/Chicago time.

**The exact words**, all logged at ERROR. `<name>` is the function's name.

- **A scheduled job** (`functions/lib/districtRequest.js`):
  - `<name>: the list of districts could not be read; nothing was done.` (830)
  - `<name>: no district to run for; nothing was done.` (842)
  - `<name>: <district> is not a known district; its pass was not run (...)` (858, 868)
  - `<name> failed for one district; the others still run.` (876)
- **A record trigger** (the grade triggers among them; 735 to 758):
  - `<name>: the record names "<district>", which is not a known active district; the trigger did not run.`
  - `<name>: nothing the browser cannot write gives this record's district (<anchor or none>); the trigger did not run.`
  - `<name>: what the browser cannot write (<anchor>) names "<district>", which is not a known active district; the trigger did not run.`
  - `<name>: the record names "<district>", but what the browser cannot write (<anchor>) says "<district>"; the trigger did not run.`
- **A callable**, as the user sees it (592 and the request wrapper):
  - `This student's class is not assigned to a district yet. Ask your teacher.`
  - `This student's roster record and class name different districts. Ask your teacher.`
  - `Your account's record could not be read just now. Try again.`

**Where to read them:** Google Cloud Logging for the project, severity ERROR, resource Cloud Functions or Cloud Run, searching the text `the trigger did not run`, `nothing was done` and `its pass was not run`. I have not seen these in the real console. The commands in P3 part C are the documents lane's, UNVERIFIED there.

**What shows a quiet job did its work:** nothing a tool reads. A job logs only when it acts or fails. The check is the absence of these words, plus the jobs' own lines (for example `Lesson import retention sweep`, `functions/lessonImportFunctions.js` 117, logged at INFO on each run).

## Gap 13. The labelling tools do not check that R3 is live

**Confirmed, by reading:**

- `--browser-carries-district` is only a typed flag (`scripts/backfill-district.mjs` 61, 162, 178; `scripts/lib/districtBackfill.mjs` 177). Nothing checks the checkout's `BROWSER_CARRIES_DISTRICT`, nor what is deployed.
- The account labels (`scripts/backfill-district-claims.mjs`) check only that `issueDistrictClaim` is on in the checkout (line 53, `claimSwitchForRun`), which is R2's.

**A guard on the checkout is a small change worth making:** refuse `--browser-carries-district` unless the checkout's own `BROWSER_CARRIES_DISTRICT` is true. The readiness library already has the test, `browserCarriesDistrictInThisCheckout()` (`scripts/lib/districtReadiness.mjs` 151). It is about five lines and a test.

**It does not prove R3 is live,** only that the agent runs from R3's code. A guard on what is deployed would have to read Hosting's live build, as `release-firebase.mjs --whats-live` does. That is a larger change, and it reads production, so I would leave it to the prompt: P4 makes the agent prove it.

## Gap 14. R3 is Hosting only

**Confirmed on the final tips, by running the release tool's own sorter** (`classifyChangedFiles`, `scripts/lib/releasePlan.mjs` 195) over each release's changed files:

| Release | Diffed against | Targets |
|---|---|---|
| R1 | live `e281c2f33c48` | indexes, functions, Path admin, Firestore rules, Hosting |
| R2 | R1 | functions, Path admin, Hosting |
| R3 | R2 | Hosting only (`src/firebase.js`, `src/platform/district/browserCarriesDistrict.js`, `vite.config.js`) |

`storage.rules` and `firestore.rules.district-draft` are listed as "deployed by nothing".

**What it means.** After R3, Hosting shows R3's commit and the functions show R2's.

- **R2 to R3 changes no file under `functions/` or `scripts/`.** So an operator tool run from R3's checkout is the same code as R2's. A later purge or operator step can run from R3's commit. Where a step compares with the live functions' commit (`check-deploy-provenance.mjs`, `--whats-live`), it must expect R2's commit for the functions and R3's for Hosting.
- **The release tool's base is Hosting's live commit.** The next release after R3 is diffed from R3, which is right.
- **If R3 is ever released while Hosting is still at R1** (R2 skipped), the sorter gives functions, Path admin and Hosting, because R2's function changes come along (run). That is not the plan; it is why R2 goes first.

## Gap 15. R3's browser journeys with the switch on

**Still owed. Not run by anyone, as far as I can find.**

- **What exists:** my check by hand against the emulators (`slice-patches/switch-on-checks/r3`, results in `r3/results.json`). It ran the real `saveTeacherTopicStyle` and the real Pre-Flight create, with the switch built on and off. With a district claim, the preference and the assignment carry `district`, and that is the only difference from off. With no claim, neither carries it.
- **What is owed:** one run of the browser journeys against a build with the switch on (audit four's R3 verdict, 2026-12-19; `first-release-readiness.md` 303, 368, 413). The plan was the restroom lane's harness, run switched on. CI builds only the off path.
- **I can rerun the check by hand on the final R3 tip** (`6b6ae982e456`) if that is wanted. It is not the browser journeys.

## Gap 4. R1 deploys `firestore.rules`

**Confirmed on the final R1** (run and read):

- **Rules.** From live to R1, `firestore.rules` gains exactly seven blocks, each `allow read, write: if false`: `studentGoals`, `studentGoalCheckIns`, `studentGoalWords` (#858), and `aiLessonImports`, `aiUsageBudgets`, `aiUsageMonths`, `aiUsageLedger` (#862). Nothing else changes. R2 and R3 do not change the rules.
- **Indexes.** 45 live, 49 at R1. The four new ones:
  - `aiLessonImports` (district, expiresAtMs)
  - `studentGoals` (district, classId, status)
  - `studentGoalCheckIns` (district, classId, weekKey)
  - `studentGoals` (studentId, startsAt descending)

  There is also one automatic-deletion rule (`studentGoalWords.expireAt`, `ttl: true`).
- **Functions (default codebase).** 272 live, 277 at R1. The five new ones are `discardLessonImport`, `draftAssignmentFromLesson`, `listClassTechniqueStages`, `purgeExpiredLessonImports` (the night job) and `startLessonImport`. R2's definitions are identical to R1's (`scripts/functions-manifest.mjs --compare`, run). **Path admin was not measured here:** its packages are not installed in this checkout.

## Gap 7. `storage.rules`

**Confirmed: no tool deploys it.**

- The release tool has no storage target (`RELEASE_TARGETS`, `scripts/lib/releasePlan.mjs` 57 to 64), and the sorter lists `storage.rules` as deployed by nothing.
- No `package.json` deploy script names storage. Every release step deploys with `--only <target>`, so the `storage` entry `firebase.json` now has is not picked up by a release.

**What needs it, and when.** The file says it takes effect only by `firebase deploy --only storage`, that it replaces the bucket's current rules (which this repository does not hold), and that `aiLessonImport` must not go on in any district until it is deployed (`storage.rules` header). The lesson import reaches Storage only through the server and signed upload links, which these rules do not govern. The rules close the bucket to every browser. So it is needed before `aiLessonImport` goes on anywhere, and not for R1 to R3.

**The new night job with no bucket set up.** `purgeExpiredLessonImports` (03:17 daily, from R1) first queries `aiLessonImports` by district and expiry (`functions/lib/lessonImportStore.js` 110 to 134). It touches the bucket only for a record it finds. With the collection empty (the switch is off, so nothing creates one), it makes one query, deletes nothing, and never touches the bucket. **The one way it fails is if that query's index is not built yet.** R1 deploys the indexes before the functions, and an index on an empty collection builds quickly. If it is not ready by 03:17, the first night's run fails, logged at ERROR, and the next night runs.
