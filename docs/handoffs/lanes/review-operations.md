# Review lane: operations ("7 AM on a school day")

Read from `main` at `d9b7ad8`. Nothing was read from or written to production. **SHOWN** means a run against the Firestore emulator with Google Classroom stood in by a stub; **READ** means read from the code or a page in this repository. What is live in the Google Cloud and Firebase consoles (alerts, backups, indexes) was not seen, so "not defined" below means *not defined in the repository*.

## Findings

| # | Severity | Finding | How sure |
|---|---|---|---|
| 1 | BLOCKER | Nothing in the repository turns a server failure into a message to any person: no alert, no uptime check, no notification | READ |
| 2 | SERIOUS | Deleted work is recoverable for 7 days at most, and no written or rehearsed step says how to give one student their work back | READ |
| 3 | SERIOUS | A revoked Google token leaves grades unsent while the connection still says `connected`; a teacher learns of it only by opening Classroom Manager | SHOWN |
| 4 | SERIOUS | 74 server log calls lose the reason for the failure, because a `message` field is overwritten by the logger | SHOWN (one call), READ (the count) |
| 5 | SERIOUS | The Monday 7:00 weekly Path grade job reports success when a class failed, and does not run again | SHOWN |
| 6 | SERIOUS | A grade-push trigger that crashes or times out drops that grade; nothing retries it or compares later | READ |
| 7 | SERIOUS | Hosting can ship ahead of the functions it calls, and nothing detects it | READ |
| 8 | SERIOUS | A bad release has no rehearsed way back; the functions half takes over an hour and cannot pass one earlier change | READ |
| 9 | SERIOUS | A failed button press is never reported to anyone; crash counting is off unless switched on, and the teacher is told to read the function log | READ |
| 10 | SERIOUS | At 10 districts the weekly Path job cannot finish inside its 540 s limit | READ + arithmetic (one assumed figure) |
| 11 | MINOR | Grade monitor and push queue use platform-wide limits that 10 districts share | READ |
| 12 | MINOR | A release does not wait for new indexes to be built before shipping the code that queries them | READ |
| 13 | MINOR | `docs/authentication.md` still tells the operator to deploy rules and Hosting by the raw commands `AGENTS.md` forbids | READ |

---

## 1. Nobody is told (BLOCKER)

**Evidence.** A search of the repository (outside `node_modules`) for `alertPolic`, `notificationChannel`, `uptimeCheck`, `logging.metrics` and `monitoring.googleapis` finds no file. There is no status page or health endpoint a checker could poll (`platformBuildInfo` answers which commit is live; nothing calls it on a schedule). The only automatic "somebody hears" path is for CI: `.github/workflows/nightly-failure-issue.yml`. `scripts/check-live-site.mjs` runs after a release, never between releases. `docs/security/soc2-readiness.md:125` lists "Alerts to the owner" as still to do, and `docs/security/policies/incident-response-DRAFT.md:48` says "Does not exist: automatic alerts".

The code already expects alerting: `functions/lib/districtRequest.js:691-695` says a failed run is something "the platform's alerting sees". None is defined.

**Who and what they see.** The owner sees nothing. A dead scheduler, a job failing every minute, a trigger killed for memory and a site that does not start are each found when a teacher or student says so. This has happened: `functions/index.js` records that the section-grade checkpoint job ran out of memory on every five-minute run for a week.

**Smallest fix.** The ten alerts in `docs/plans/2026-12-22-monitoring-proposal.md`. They need the owner's console.

## 2. No rehearsed way back for lost data (SERIOUS)

**Evidence.** `docs/commercial/owner-decisions.md:394` records that point-in-time recovery is on with 7-day retention (since 2026-12-11) and that **scheduled backups are off**, although the owner accepted daily backups kept 14 days (line 207). No page under `docs/` gives steps to read one student's `grades/{id}` (with its `responseDetail` subcollection) or workspace drafts as of an earlier time and put them back, and no script does it. `docs/security/security-overview.md:114` and `docs/security/policies/incident-response-DRAFT.md:48` say no restore has been rehearsed. `applyWorkspaceDraftRecovery` (`functions/gradingFunctions.js:3642`) recovers from a draft that still exists; it is not a restore.

**Who.** A teacher says "her work is gone". Within 7 days the data exists but the owner has to work out the procedure that morning; after 7 days it is gone. The live setting itself was not looked at.

**Smallest fix.** Owner, console: switch on the daily backup schedule already decided. Then one page: clone or read at a timestamp into a scratch database, copy one student back, and do it once, dated.

## 3. A revoked Google token fails quietly (SERIOUS)

**Run.** Emulator, real `syncGradeToClassroom`, one published post, one finished student. The Classroom stub fails every call the way `googleapis` does for a revoked refresh token.

```
trigger resolved (no throw)
row {"status":"failed","error":"invalid_grant","stage":"final-complete","grade":100}
teacherIntegrations/t1.connectionState = connected
```

**Why.** `markConnectionProblem` (`functions/lib/classroom.js:240`) has one caller, `getConnectionHealth` (line 337), which runs from `getClassroomConnectionStatus` and one Drive path, both teacher-initiated. The push paths never call it. `getClassroomClient` only throws (`auth-error`) when there is no refresh token at all. The rows are listed only by `listClassroomGradeSyncs`, which only `src/ClassroomManagerV2.jsx` calls; the teacher home screens have no Classroom failure notice (no `classroom` reference in `src/platform/teacher/nextView/homeModel.js`, `waitingModel.js` or `NewTeacherHome.jsx`).

**Who.** A teacher who changed their Google password or whose district revoked the app. Every grade after that fails; Classroom shows Missing or nothing. The parent notices first.

**Smallest fix.** In the two push triggers' `catch`, when the error is `invalid_grant`, call `markConnectionProblem`; show "Reconnect Google Classroom" on the teacher home while `connectionState` is `reconnect_required`.

## 4. The failure reason is thrown away (SERIOUS)

`firebase-functions/logger` builds the entry from the last-argument object and then sets `out.message` to the text of the other arguments (`logger/index.js:139-140`). So `logger.error("…failed", { message: error.message })` logs the words "…failed" and a stack of the logger call, and **not** the error.

**Run.** `publishWeeklyPathGrades` with the same revoked token (`functions/mathPathFunctions.js:1955`):

```
{"classId":"c1","weekKey":"2026-12-14","message":"Error: Weekly Path grade publishing failed for one class\n    at entryFromArgs (…/logger/index.js:133:19)\n    …","severity":"ERROR"}
```

`invalid_grant` appears nowhere. `functions/classroomSectionEntry.js` already notes this ("Not `message`: the logger's own message field would replace it").

**Count.** 74 calls (49 `error`, 25 `warn`) in `functions/*.js` and `functions/lib/*.js` pass a `message` key after a text argument, including the response-checkpoint finalizer (`gradingFunctions.js:480`), the Live Challenge finalization sweep, the district-list failure (`districtRequest.js:682`) and the answer-key shadow copy.

**Who.** The owner, at 7 AM, reading a log that says something failed and not why.

**Smallest fix.** Rename the key to `error` at the 74 sites, with a test that reads the backend as text and fails on a new one. No patch cut: it touches `functions/` in 9 files and needs switch-ledger boxes.

## 5. The weekly grade job says it succeeded (SERIOUS)

**Run.** Same as above: the one enabled class failed, and `publishWeeklyPathGrades.run()` **resolved**. No `weeklyPathClassroomSyncs` document was written.

**Why.** `functions/mathPathFunctions.js:1952-1957` catches each class's error and goes on; nothing fails the run at the end (the Classroom checkpoint job does: `failIfAnyRefused`). The schedule is `0 7 * * 1`, with no retry. Only the week that has just closed can be published (lines 1861-1866), so after the following Monday that week can no longer be sent.

**Who.** Every student in that class has no weekly grade in Classroom. Cloud Scheduler shows green.

**Smallest fix.** Collect the failed classes and throw after the loop, as `failIfAnyRefused` does; alert on it (proposal, alert 4).

## 6. A dropped grade event stays dropped (SERIOUS)

**Evidence.** No function sets `retry` (search of `functions/*.js`), so a Firestore trigger that throws, times out or is killed loses its event. `functions/lib/classroomGradeTriggerCapacity.js` says so: "A killed instance drops every event it was holding, and neither trigger is retried." That file records it happening (6 checkpoints, 314 students, Oct 14). Neither grade trigger sets `timeoutSeconds`, so each has the 60 s default while it calls Google once per column, in sequence. The only wake-ups after the event are the due and final checkpoints, each queued once per deadline (`classroomFunctions.js`, `finalQueuedAt`), and a teacher's Retry or Reconcile. A dropped event leaves **no row**, so "Retry all failed" does not include it.

**Who.** A student whose late or regraded work never reaches Classroom, with nothing in the monitor.

**Smallest fix.** A nightly comparison of MathMaster's grade with the newest sync row for assignments past their cutoff in the last 14 days, queuing differences into `classroomPushQueue`. Meanwhile alert on the kill (proposal, alert 3).

## 7. Hosting ahead of functions (SERIOUS)

**Evidence.** `npm run deploy:hosting` (`scripts/deploy-hosting-resilient.sh`) checks that the checkout is current `main` with green CI, builds, uploads and verifies the site's own commit. It never asks `platformBuildInfo` which commit the functions are on. `AGENTS.md` tells an operator to run exactly this after a Hosting timeout; run on a later day, after `main` has moved, it ships screens that call callables the fleet does not have. The full release tool does hold Hosting back when a function fails; this route bypasses it. `npm run deploy:path-admin` also deploys rules and Hosting with no default-codebase functions.

**Who.** Teachers see "… reached Firebase, but the server failed internally" or `not-found` on the new button only.

**Smallest fix.** In the Hosting wrapper, call `platformBuildInfo`; if `functions/`, `firestore.rules` or `firestore.indexes.json` differ between that commit and HEAD, refuse with the release command (with an override for a deliberate one).

## 8. Rolling back (SERIOUS)

**Evidence.** The release report prints rollback steps (`scripts/lib/releasePlan.mjs:623-650`). No page records any of them having been run. Hosting rollback is one click in the console. Functions rollback is a checkout of an old commit and a full redeploy, which `docs/DEPLOY_FROM_CLOUD_SHELL.md` says takes "over an hour", with an override variable, and is refused as "not available" past the grades split (#561). There is no rollback step in that page's "If something goes wrong" table.

**Smallest fix.** A half-page "The release broke something" runbook (first move: Hosting rollback in the console; then decide), and one rehearsal of the Hosting rollback on a quiet evening, dated.

## 9. Failed presses reach nobody (SERIOUS)

**Evidence.** `src/classroomApi.js:12-23` turns an `internal` error into "`<name>` reached Firebase, but the server failed internally. Inspect the deployed Function log for that action." That is said to a teacher. A callable failure the screen catches and shows is not one of the reported crash kinds (`CRASH_KINDS`, `functions/shared/crashReport.mjs`). Crash counting is off unless the root administrator turns it on (`resolveCrashReportingMode` answers `off` for a missing flag), and when on it is a page someone must open (Platform health).

**Who.** The teacher gets an instruction they cannot follow; the owner hears nothing unless they write. The server does log most unhandled callable errors, so alert 1 of the proposal covers the server half.

**Smallest fix.** Alert on function errors (proposal); change the sentence to "…did not go through. Try again; if it keeps failing, tell your MathMaster contact the name `<name>` and the time."

**What a student locked out sees** is covered: 8 wrong PINs lock the ID for 10 minutes and a teacher's PIN reset clears it (`docs/authentication.md:100-111`).

## 10. Ten districts: the weekly job (SERIOUS)

`publishWeeklyPathGrades` has `timeoutSeconds: 540` and walks every enabled class in turn (`mathPathFunctions.js:1940`), and inside each class every student in turn, up to three Google calls each, none in parallel (`functions/lib/weeklyPathSync.js:118-224`). It does not use the paced push queue.

Arithmetic, with one assumption (**0.3 s per Google call, not measured**) and 30 students a class: 30 × 3 × 0.3 = 27 s a class, so 540 / 27 = **20 classes** a run. At 0.15 s, 40. Ten districts of even 20 classes each is 200. The classes not reached are not logged at all: the instance is stopped mid-loop, and the job is not retried (finding 5). The same applies to one district once it passes that many classes; how many the live district has was not looked at.

**Smallest fix.** Have the 7:00 job only queue one unit per class (the push queue already paces and retries), and log at the end "N of M classes published".

## 11. Shared limits at ten districts (MINOR)

- The queue drain releases at most 2,000 Classroom requests a minute for the whole platform (`classroomPushQueue.js`, `PROJECT_REQUESTS_PER_DRAIN`), about 667 grade columns a minute. Ten classes of 30 closing a 4-section assignment together is 1,200 columns: under 2 minutes. 100 classes is 18 minutes. It delays, it does not lose.
- `listClassroomGradeSyncs` reads the first 2,000 waiting pushes of **all** teachers and then keeps the caller's (`classroomFunctions.js:3041`), so past 2,000 a teacher is told fewer are waiting than are.
- `retryAllClassroomGradeSyncs` reads every `failed` row on the platform, with no limit (`classroomFunctions.js:3129`).
- The response finalizer takes 200 checkpoints a run, oldest first (`gradingFunctions.js:436-441`); a checkpoint that always throws stays active, so 200 such would stop all later ones. Each logs without its reason (finding 4).
- A grades document is about 300 KB and some exceed 700 KB of a 1,048,576 byte limit (`classroomGradeTriggerCapacity.js`). Records split automatically at 75% (`gradeDetailStore.js`), which holds; no alert says when a document nears the limit again for its other fields.

## 12. Indexes are requested, not waited for (MINOR)

The release deploys `firestore:indexes` and then functions at once (`releasePlan.mjs:10`). `scripts/check-persistence-indexes.mjs` explains that the deploy returns while an index is still building, and checks only the persistence indexes. The emulator does not enforce composite indexes, so CI cannot find a missing declaration either. A query that needs one fails until it is built; for a scheduled job, only the log says so (finding 1). **Smallest fix:** have the release step list composite indexes and stop while any is `CREATING`.

## 13. Stale deploy steps (MINOR)

`docs/authentication.md`, "Deploying this change", steps 4 to 6, give `firebase deploy --only functions`, `--only firestore:rules` and `--only hosting`. Delete them and point to the release tool.

---

## Every scheduled job and trigger

"Signal" is what a person receives when it fails. It is **none** for every row (finding 1). No schedule sets a retry, and no trigger sets `retry`.

| Function | When | Time limit | A failure inside it |
|---|---|---|---|
| `finalizeStudentResponseCheckpoints` | every minute | 60 s default | per item: logged ERROR without the reason, run succeeds, tried again next run |
| `drainClassroomPushQueue` | every minute | 120 s | throws; entries stay queued, next run |
| `closeOverdueLiveChallengeRounds` | every minute | 300 s | not read line by line; next run sees the same room |
| `queueClassroomGradeCheckpoints` | every 5 min | 60 s default | per assignment set aside, run fails at the end; warns at 24 s |
| `queueClassroomSectionGradeCheckpoints` | every 5 min | 300 s | same; warns at 120 s |
| `finalizeAbandonedSecureExams` | every 5 min | 300 s | cursor sweep, next run |
| `expireStaleStudentPresence` | every 5 min | 60 s default | throws; 500 a run, next run |
| `deleteExpiredStudentSpotlightFrames` | every 5 min | 60 s default | throws, next run |
| `submitDisciplineFormsOnSchedule` | every 10 min, 7-18 h | 300 s | summary logged at INFO, including `failed` counts |
| `retryLiveChallengeAchievementJobs` | every 15 min | 60 s default | caught and logged without the reason; run succeeds |
| `publishTeamsSyncTargetsOnSchedule` | every 30 min, 6-22 h | 300 s | per-class `failed` list logged at INFO |
| `publishWeeklyPathGrades` | Mon 7:00 | 540 s | finding 5 |
| `expireAskTeacherQuestions` | daily 3:17 | 300 s | throws; next night |
| `purgeExpiredLessonImports` | daily 3:17 | 300 s | throws; next night |
| `prunePlatformHealth` | daily 3:41 | 120 s | throws; next night |
| `reduceStudentAnswerHistory` | daily 4:23 | 300 s | throws; next night |
| `syncGradeToClassroom`, `syncSectionGradeToClassroom` | every `grades/{id}` write | 60 s default | finding 6 |
| `queueReleasedAssessmentGrades` | assignment write | 60 s default | event dropped: a released test's grades are not queued |
| `expediteCheckpointsOnSectionClose` | assignment write | 60 s default | event dropped; 200 per section a close |
| `absorbSharedStudentControls`, `shadowAssignmentKeys` | assignment write | 60 s default | event dropped / logged, next write tries again |
| `updateMyMathPathMasteryFromEvidence` | evidence event created | 60 s default | event dropped: mastery misses that answer |
| `archiveStudentPresenceSession`, `stampCreatedAskTeacherQuestion` | presence delete, question create | 60 s default | event dropped |

There are no task queues.

## Incidents a paying district will cause that have no written step

| Incident | Written step? |
|---|---|
| The site is down or does not load | **No** |
| Sign-in broken for one student | Partly: lockout and PIN reset (`docs/authentication.md`). Nothing for a wrong class, duplicate record or Google account mismatch at 7 AM |
| A grade did not reach Classroom | **No.** The monitor's Retry and Reconcile exist on screen; no page says when to use which |
| A teacher is locked out | **No** |
| Restore one student's deleted work | **No** (finding 2) |
| A bad release | Partly: steps printed in the release report; never rehearsed (finding 8) |
| A scheduled job has stopped | **No** |
| A student data incident | Draft policies exist under `docs/security/`; not read by this lane |

## Not checked

The live console (alerts, backups, indexes, logs, quotas); how many classes and students the live district has; Google API latency; the browser app run by hand; `closeOverdueLiveChallengeRounds` and the TEAMS extension in depth; `functions-path-admin`; the security policy drafts.

## Known gap found while fixing the weekly job

With `stampNewWrites` on and `scopeJobWalks` off, the weekly job's pass for one
district keeps another district's run record stamped with its own district. The
other pass is then refused that record. Since WEEKLY-PATH-FAILS-LOUD the job ends
as a failure there; before it, it logged the refusal and reported success. The
district jobs suite pins this as today's behaviour, not as wanted behaviour.

**Can the rollout pass through that state?** Through the switch settings, yes:
`docs/plans/2026-12-14-january-switch-order.md` turns `stampNewWrites` on in the
break (F 22) and `scopeJobWalks` on at step 4a. The wrong stamp needs a second
district's records, which that plan writes only at step 8. So it is harmless as
long as step 4a is done before step 8. The plan's table was read; nothing was run
against a project, and whether anything refuses a step 8 taken before 4a was not
checked.
