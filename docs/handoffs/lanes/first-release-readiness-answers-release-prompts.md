# Answers for the release prompts, from the final merges

**Written:** 22 December 2026, by the first-release readiness lane. **For:** the integrator, for the gaps list of `docs/plans/2026-12-22-purge-and-first-releases-terminal-prompts.md` (documents lane, `02eef8a5b8e2`).

**DRAFT, not yet sent to the integrator.** Gap 2's results and gap 10's counts wait for one emulator run on the final R2 tip, after the gates. Every other answer is complete.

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

**To come:** what each line reads on a freshly purged and backfilled emulator, from the final R2 tip, and which lines should gate R2 and R3. Found already, by reading: line 12 counts `grades/test_connection` as a student in no class (`scripts/lib/districtReadiness.mjs` 275), although `functions/shared/connectionProbe.js` says readiness leaves it out. No commit on `main` or the five tips leaves it out.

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

**On a platform emptied by the purge, the first reason mostly goes.** `grades` holds only the connection check (gap 2). The student collections are empty. Over the break, few teacher screens are open. What is left is teacher content: classes, assignments, keys and settings. (The counts of what is left after the purge come from the same run as gap 2.)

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
