# Scoped scheduled jobs: an adversarial read

**Date:** 2026-12-12. **For:** the lead (findings sent first), and the export lane.
**Target:** `origin/claude/lane-district-export-purge` at `ba5e0d031`, read in a scratch worktree, not merged. No product code changed. The top three were re-read in the code by this lane before they were sent.
**Evidence:** the scratch tests are kept beside this page, `docs/plans/2026-12-12-scoped-jobs-adversarial-read/*.txt` (`.txt` because they need the export lane's code; drop them into `tests/integration/` there to run them).
Merge-base with the local `origin/main` ref: `f1d410d13` (2026-12-10). The fetch was refused in this sandbox, so `origin/main` may be stale.
The scoped-walk work since then is `dad0dc0d4` (the switch and the readiness rule), `f50c4d1a0` (job 1) and `c81b81a5e` (job 2).

I changed no product code. Mutations were applied one at a time, tested, and reverted with `git checkout -- functions`. The tree is clean apart from the untracked scratch directory `tests/integration/jobsAttack/`.

Scratch files (uncommitted):
- `tests/integration/jobsAttack/firebase.json`: firestore 18401 / ws 19461, auth 19401, hub 14611, logging 14711, ui off.
- `tests/integration/jobsAttack/scopedAttack.test.mjs`: lines 1-350 of the suite's own harness, plus tests F1, F1b, F2, F3, F4 and F5. The only seam added is the suite's own one: withEachDistrict's `listDistricts`, plus `standInDistrictTenancyForTest`.
- `tests/integration/jobsAttack/drainRace.test.mjs`: Q3.

Command, run from the worktree root (all runs passed, and every emulator was shut down):
```
npx firebase emulators:exec --only firestore --project demo-jobs-attack --config tests/integration/jobsAttack/firebase.json \
  "node --import ./tests/integration/support/emulatorTransactions.mjs --test --test-concurrency=1 tests/integration/jobsAttack/<file>"
```

---

## Q1. Every scheduled job and how it scopes its walk with scopeJobWalks ON

All 14 jobs use `withEachDistrict(name, undefined, …)`. As shipped, the list is `currentDistrictOnly`, which is one district. More districts come only through the list seam.

| # | Job | Walk (file:line) | Scoped under the switch? |
|---|---|---|---|
| 1 | queueClassroomGradeCheckpoints | classroomCheckpointScan via classroomFunctions.js:4068-4072 | **Yes.** `district ==` filter. Masks name `district`. The follow-on `grades where classId` (4024) is not filtered: it selects `district` only so the read is counted. |
| 2 | retryLiveChallengeAchievementJobs | liveChallengeFunctions.js:4941-4946, 4972-4977; liveChallengeClassPoints.mjs:539-545 | **Yes.** Three filters. |
| 3 | queueClassroomSectionGradeCheckpoints | classroomSectionEntry.js:1420-1423 | **No.** It walks every district. The suite nevertheless counts it as scoped (finding 1). |
| 4 | drainClassroomPushQueue | classroomPushQueue.js:231-235; lease :217-227 | No (NOT_YET_SCOPED). The lease is still the single `classroomPushQueueState/drain`. |
| 5 | submitDisciplineFormsOnSchedule | disciplineFormBatch.js:136, :142 | No (NOT_YET_SCOPED). The form is still the current district's (:55-58; decision 4 is not done). |
| 6 | publishWeeklyPathGrades | mathPathFunctions.js:1889 | No (NOT_YET_SCOPED). Both passes push both districts' grades. |
| 7 | publishTeamsSyncTargetsOnSchedule | teamsSyncScheduledTargets.js:142 | No (NOT_YET_SCOPED). |
| 8 | finalizeStudentResponseCheckpoints | gradingFunctions.js:422-445 | No (NOT_YET_SCOPED). |
| 9 | finalizeAbandonedSecureExams | testCycleFunctions.js:1238-1262; cursor :1250 | No (NOT_YET_SCOPED). The single cursor is in `platformMigrations`. |
| 10 | closeOverdueLiveChallengeRounds | liveChallengeFunctions.js:3270 | No (NOT_YET_SCOPED). |
| 11 | expireStaleStudentPresence | platformFunctions.js:152 | No (NOT_YET_SCOPED). |
| 12 | deleteExpiredStudentSpotlightFrames | liveSpotlight.js:18 | No (NOT_YET_SCOPED). |
| 13 | expireAskTeacherQuestions | mathPathFunctions.js:1859 | No (NOT_YET_SCOPED). |
| 14 | prunePlatformHealth | platformHealth.js:161-182 | Not needed: platform collections. It still runs once per district (decision 1 asks for once). |

Two of 13 are scoped. Turning the switch on today would leave 11 jobs crossing districts. Ten of those are pinned by the suite; the eleventh is finding 1.

---

## Findings, ranked

### 1. HIGH: queueClassroomSectionGradeCheckpoints is not scoped, but the suite passes it as scoped. With every switch on, B's pass creates A's records stamped B.
- **Where:**
  - `functions/classroomSectionEntry.js:1420-1423`: no `jobWalkDistrict`; filters `[status, publicationKind]` only.
  - `tests/integration/districtJobs/districtJobs.test.mjs:547-581`: "A job on neither list is scoped". `NOTHING_TO_CROSS` lists it as "no work in this world: not measured", so its scoped row is an empty no-crossing that passes trivially.
  - The guard does not see the cross-read either. The link read selects fields without `district`, so it counts as `notSelected`; that is why `readOther` is `[]`.
- **Demonstration:**
  - Test: `scopedAttack.test.mjs` F5, switches `requestDistrictFromAccount + stampNewWrites + scopeJobWalks`. The only world change is giving each section assignment a `releaseAt` one minute ago.
  - Output:
```
{"pass":"rehearsal-b","readOther":[],"wroteOther":["created classroomPushQueue/{p}-classroom-assignment__{p}-student__initial-reconcile","created classroomSectionGradeCheckpointState/{p}-classroom-assignment"],
 "stampedWrong":["classroomPushQueue/... (of A, stamped B)","classroomSectionGradeCheckpointState/... (of A, stamped B)"],
 "changed":["created classroomPushQueue/iso-a-…initial-reconcile district=rehearsal-b", "created classroomPushQueue/iso-bb-… district=rehearsal-b",
            "created classroomSectionGradeCheckpointState/iso-a-classroom-assignment district=rehearsal-b", …]}
{"pass":"tx-desoto","readOther":["classroomSectionGradeCheckpointState"],"changedThis":0,…}
```
  - This is a push entry for A's student, stamped B. Once the drain is scoped, B's pass would release A's student's grade push.
- **Smallest fix:** in the section job, scope the walk exactly as job 1 does:
  - `const walkDistrict = await jobWalkDistrict();`
  - add `...(walkDistrict ? [["district", walkDistrict]] : [])` to `filters`;
  - use `withDistrictField(fields, walkDistrict)` for the scan fields and the assignment `fieldMask`;
  - add `.where("district","==",walkDistrict)` / `select("district")` inside `queueGradeSignalForAssignmentAudience`'s grades read.
  - In the suite: give the world section work (the F5 transform), move the job out of `NOTHING_TO_CROSS`, and do not let "on neither list" mean "scoped" without a `changedThisDistrict > 0` check.

### 2. HIGH (depends on switch order): scopeJobWalks + stampNewWrites with requestDistrictFromAccount OFF puts A's stamp on B's new records, and the readiness rule says "ready"
- **Where:**
  - `functions/lib/jobWalkScope.js:24-31` takes the walk's district from `currentDistrictRequest().district`.
  - The stamp (`districtTenancy.mjs` `districtStamper` → `requestDistrict`, ~:371) still answers `callerDistrictId()`, which is the current district, while `requestDistrictFromAccount` is off.
  - The feature gates (`districtFeatureEnabled`) and settings follow the same answer.
  - `jobWalksReadiness` (`districtTenancy.mjs:133-144`) never asks for `requestDistrictFromAccount`.
- **Demonstration** (`scopedAttack.test.mjs` F1 and F1b, switches `{stampNewWrites, scopeJobWalks}`):
```
readiness for these switches, 2 districts, all walked collections counted 0: {"ready":true,"problems":[]}
queueClassroomGradeCheckpoints  B pass: stampedWrong ["classroomGradeCheckpointState/{p}-classroom-assignment (of B, stamped A)",
                                                     "classroomPushQueue/{p}-…initial-reconcile (of B, stamped A)"]
retryLiveChallengeAchievementJobs B pass: stampedWrong ["liveChallengeAchievementJobs/{p}-room-finished (of B, stamped A)","liveChallengeReports/{p}-room-finished (of B, stamped A)"],
                                          error "That record belongs to another district."
F1b, second run on the same database: B pass again errors "That record belongs to another district."; B's achievement job stays district=tx-desoto
```
- **Effects:**
  - B's records are left stamped A.
  - Its push-queue entries are then A's, and A's scoped drain will release them once scoped.
  - B's pass fails on every run. `effectsPending` never clears, so B's match effects are retried every 15 minutes indefinitely.
- **Smallest fix:** in `jobWalkDistrict`, refuse when the stamp's district differs from the pass's:
  ```js
  if (tenancy.requestDistrict() !== district) throw new Error("scopeJobWalks needs requestDistrictFromAccount: the stamp would name another district.");
  ```
  Also add the matching problem to `jobWalksReadiness`: `scopeJobWalks` on and `requestDistrictFromAccount` off.

### 3. MEDIUM-HIGH (repeats or drops an outward action, as shipped): overlapping drainClassroomPushQueue runs send a grade push twice and delete the quota retry queued in between
- **Where:**
  - `functions/lib/classroomPushQueue.js:231-237`: the queue is read before the lease is taken.
  - `:217-227`: the lease lasts 55 s, but the function has `timeoutSeconds: 120` on an "every 1 minutes" schedule (`classroomSectionEntry.js:1536-1539`). A run longer than about 55 s overlaps the next.
  - `:266`: `batch.delete(entry.ref)` has no precondition, so a stale run deletes whatever is at that id now.
  - `requeueClassroomPushAfterQuota` (`:129`) re-creates the same id.
- **Demonstration** (`drainRace.test.mjs`):
  - Two drains run with gated commits. Run 2 starts at T+56 s, after the lease has lapsed.
  - Run 1 commits. A quota retry is then queued, as the grade trigger does after a 429. Run 2 commits last.
```
{"run1":{"released":1},"run2":{"released":1},"signal1":"…07:50.175Z","signal2":"…08:46.175Z",
 "requeue":{"requeued":true},"retryQueuedBeforeRun2":true,"retryQuotaBeforeRun2":1,"retryExistsAfterRun2":false}
```
  - The grade triggers fire twice, which is a second Classroom push.
  - The quota retry is deleted. That grade never reaches Classroom and is not marked failed, so the teacher sees nothing.
- **Smallest fix:**
  - Take the lease first, then read the queue.
  - Make the lease outlast a run (`leaseMs` > 120 s, e.g. 130 s).
  - Optionally delete each entry with `{ lastUpdateTime: doc.updateTime }`.

### 4. MEDIUM: the readiness rule calls scopeJobWalks on with stampNewWrites off "ready"; every record written afterwards is invisible to every pass
- **Where:**
  - `districtTenancy.mjs:136-142` checks only `unstamped` at the moment of the check.
  - `tests/platform/districtJobWalksSwitch.test.mjs` (last assertion) asserts that `{scopeJobWalks:true}` with 1 district is ready.
  - With stamping off, every writer writes no `district` (`stampDistrict` returns the record untouched).
- **Demonstration** (`scopedAttack.test.mjs` F2, one district, A's link without a district as a writer with stamping off leaves it):
```
readiness, scope on, stamping off, one district, counted 0 at switch time: {"ready":true,"problems":[]}
shipped:  {"pass":"tx-desoto","changedThis":2, … created classroomGradeCheckpointState/iso-a-…}
scoped:   {"pass":"tx-desoto","changedThis":0,"changed":[]}
```
  - A's own grade checkpoint is never queued.
  - Once the other jobs are scoped, the same applies to presence and spotlight frames (never expired), exams (never auto-finalized) and the push queue (never drained).
- **Smallest fix:** add a `jobWalksReadiness` problem when `scopeJobWalks` is on and `stampNewWrites` is not. Combine it with finding 2's `requestDistrictFromAccount` line.

### 5. MEDIUM: records stamped with a district no pass runs for are never walked, and nothing counts them
This covers suspended, ended and unknown districts, and stamps that differ only in case.
- **Where:**
  - Every scoped walk is `district == pass` (exact).
  - `jobWalksReadiness` counts only records with no district.
- **Demonstration** (`scopedAttack.test.mjs` F3, retry job with all three switches; A's live-challenge records stamped `TX-DESOTO`, B's stamped the ended district D):
```
{"pass":"rehearsal-b","changedThis":0,"changed":[]}
{"pass":"tx-desoto","changedThis":0,"changed":[]}
still pending after the run: [ liveChallengeMatchResults/iso-a-room-finished district=TX-DESOTO, …iso-bb… district=rehearsal-d ]
```
- **Consequences:**
  - A suspended district's queues and achievement jobs pile up, then replay stale when it is resumed.
  - Once the expiry jobs are scoped, an ended district's `presence`, `liveSpotlightFrames` and `askTeacherQuestions` are never expired. Student data would outlive its retention unless the purge lane removes them.
- **Smallest fix:**
  - The readiness count per walked collection should be "district not in the active list" (total minus per-district counts), not only "no district".
  - Decide explicitly which pass (if any) expires an inactive district's expirable records.

### 6. MEDIUM: the readiness rule is not wired to anything
- **Where:** `jobWalksReadiness` is called only by its own test. `scripts/lib/districtReadiness.mjs` (section 5) never calls it, and no code produces the per-collection unstamped counts it needs.
- **Also:** `Number.isInteger(-1)` passes, so a negative or garbage count reads as "ready".
- **Demonstration:** `grep -rn jobWalksReadiness` finds only `districtTenancy.mjs` and `tests/platform/districtJobWalksSwitch.test.mjs`.
- **Smallest fix:**
  - Call it from the readiness report, with counts from the backfill (a count aggregation per walked collection).
  - Require `>= 0`.

### 7. MEDIUM (test strength, Q2): the emulator suite's `shipped` rows do not hold "byte for byte when OFF"
The rows measure only crossings (other-district reads and writes, wrong stamps, network count). They do not measure the pass's own-district work or the shape of its queries. Three mutations, each reverted:

| Mutation (OFF path only) | Emulator suite (`districtJobs`) | Platform tests |
|---|---|---|
| M1: job 1's OFF walk adds `["district","tx-desoto"]`. In production nothing is stamped yet, so the job would do nothing at all. | **5/5 pass (not caught)** | Caught: 10 failures in `classroomCheckpointScans`, `classroomProgressGradePassback`, `districtWrappedClassroom` ("behaves exactly as before"). |
| M2: job 2's three OFF walks filter to the current district | Caught only incidentally, by the `twoDistricts` row (error text changes); the `shipped` row did not move | Caught: `districtWrappedLiveChallenge` (2), `liveChallengeRewards` "selects jobs by exactly the retryable statuses". |
| M3: drop `.limit(20)` on the OFF match-results walk | **5/5 pass (not caught)** | **Not caught** by the 4 live-challenge platform files (40/40). The full `tests/platform` run (2,265 files) did not finish in 10 minutes; its only failure by then was the CI-wiring test objecting to my untracked scratch directory. |

- **Smallest fix:**
  - The suite's `shipped` row should also pin `changedThisDistrict` and the guard's total reads per collection.
  - `districtWrappedLiveChallenge`'s recorded queries should include `limit`.

### 8. LOW: a district listed twice runs twice
- **Where:** `districtRequest.js:347` validates the type of each id but not uniqueness.
- **Demonstration:** F4 with list `[B, B]` gives two passes, `rehearsal-b`, `rehearsal-b`. The second found nothing because the first's state existed. A non-idempotent job (the drain, the weekly publisher) would act twice.
- **Fix:** add `new Set(districts).size !== districts.length` to the same refusal.

### 9. LOW: an unknown district id in the list is accepted
- **Where:** `withEachDistrict` does not check ids against `districtProfileOf`, and `requestDistrict()` returns `current.district` as given. A mis-typed id becomes a pass and stamps that id on everything it creates.
- **Fix:** run `districtProfileOf(id)` on each listed id before any pass.

### 10. LOW: one refused record stops the rest of a district's pass
- **Where:** job 1's loop (`classroomFunctions.js:4160-4235`). The `stateRef.set(stamp(…,{stored}))` refusal is not caught per assignment, so a single state record stamped with another district aborts every later assignment in that pass, on every run. F1b shows the same effect in job 2.
- **Also:** the stored snapshot comes from a `getAll`, not a transaction. A record re-stamped between the read and the set is overwritten with the pass's district.
- **Fix:** add a per-assignment try/catch with logging, as `publishWeeklyPathGrades` has.

### 11. LOW (pre-existing; Q3): a crash between enqueue and the checkpoint state write re-queues the whole class
- **Where:** `classroomFunctions.js:4160-4176` enqueues (batch committed) and only then writes `stateRef`. A crash between the two means the next run (5 minutes later) enqueues the same ids again. The drain runs every minute and will have released the first set, so every student of that class gets a second Classroom push.
- **Fix:** write the state with the enqueue (same batch) or before it. The checkpoint-state set would then be the claim.

---

## Q2: is each job identical with the switch OFF?

**Lane commits `f50c4d1a0` and `c81b81a5e`, by diff and by reading:**
- Job 1:
  - filters are `[status, gradePassbackEnabled]` as before (`f50c4d1a0^`:4066);
  - `withDistrictField(F, null)` returns the very same array;
  - `.select(...[])` is `.select()`;
  - `walkDistrict = null` is passed through.
- Job 2: the same three queries; `{ walkDistrict: null }` adds nothing.
- `jobWalkDistrict()` off: one cached dynamic import, then `return null` before any read or district check. It cannot throw when off.

**Since the merge-base `f1d410d13`, the jobs also gained:**
- the `withEachDistrict` wrapper;
- stamps (no-ops while `stampNewWrites` is off);
- settings read and written through `getSharedSetting` / `setSharedSetting` (the shared document while `readDistrictSettings` / `dualWriteDistrictSettings` are off).

The platform's wrapped-function proofs ("…the scheduled jobs, wrapped, behave exactly as before") cover these, and they caught M1 and M2. I did not re-derive each of those other lanes' off paths line by line.

**Weak spot:** M3 shows that a change to a query's limit on the OFF path is not held by the emulator suite or by the targeted platform tests (finding 7).

---

## Q3: lease and cursor under a crash mid-pass, and concurrent runs

**drainClassroomPushQueue:**
- Each 200-entry batch writes the release signal and the delete together, atomically. A crash mid-run loses nothing; the remaining entries go on the next run. (HELD)
- Two runs that overlap after the 55 s lease lapses: double push and a dropped quota retry. Demonstrated; finding 3.

**finalizeAbandonedSecureExams, main walk:**
- Each finalize is a transaction, and the hint stays until `settleAutoFinalizedSecureSession`'s follow-ups have run. Those follow-ups are transactional and check `feedbackReleased` and the exact session id.
- A crash before settling is finished as "settled" on the next run.
- Two instances: the transaction serialises them; the second sees a terminal state and re-runs only the idempotent follow-ups. (HELD)

**finalizeAbandonedSecureExams, legacy sweep cursor** (`platformMigrations/secureExamAutoFinalizeDeadlines`, written by an unconditional set+merge):
- A crash before the cursor is saved repeats the page; `legacyOnly` skips anything already hinted.
- A slow instance writing an older cursor moves it backwards, which only repeats pages.
- HELD, with no outward effect.
- Under scope it must become per district (decision 1, not built). One `completedAt` would otherwise end every district's sweep.

**submitDisciplineFormsOnSchedule:**
- The claim `pending → sending` is a transaction before the POST, so there is never a double post.
- A crash after the POST leaves `sending`, which becomes `unknown` after 10 minutes (`disciplineFormBatch.js:136-140`) and is never re-posted.
- A crash before the POST is dropped as `unknown`, for the teacher to decide (by design). (HELD)

**retryLiveChallengeAchievementJobs:**
- Awards are delivered through `classPointTransactions/{award.id}` and `rewardGrants/{award.id}`, each checked inside its own transaction. A crash between delivering and marking the job only re-checks. (HELD)

**publishWeeklyPathGrades:**
- There is no resume ledger. A crash mid-loop leaves the remaining classes unpublished until next Monday (pre-existing).
- With two districts and no scoping, both passes publish both districts' grades (pinned in the suite).

**queueClassroomGradeCheckpoints:** finding 11.

---

## What I tried that HELD
- The two scoped jobs' walks: with all three switches on, the suite's scoped row is clean. F1 and F4 show each pass's creates stamped with its own district once `requestDistrictFromAccount` is on.
- `jobWalkDistrict` refuses a walk outside a pass (unit test) instead of walking every district.
- **Subcollection with stamped parent and unstamped child:** no job walks a subcollection directly. `players`, `rounds` and the rest are reached by the parent's id, and the stamp never stamps a subcollection path. HELD.
- **Unstamped records:** skipped by design, and gated by the backfill count (but see findings 4-6).
- **Double processing between two correctly stamped districts in the scoped jobs:** none found. The only double processing was the duplicate list (finding 8).
- An empty district list fails the run with a logged error.
- The OFF paths of jobs 1 and 2 are identical in their queries, and the platform proofs catch filter changes (M1, M2).
- **Crash and concurrency safety** of the exam finalizer, the discipline form claim, award delivery and the drain batch atomicity (Q3).
