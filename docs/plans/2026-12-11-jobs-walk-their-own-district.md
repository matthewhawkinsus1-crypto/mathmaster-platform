# The scheduled jobs walk only their own district: a design for the lead to decide

**Date:** 2026-12-11
**Status:** decided by the lead, 2026-12-11: every recommendation taken. No job is changed yet.
**Decided:**
1. A `where` on district under the switch, with no in-memory skips. The push-queue drain lease and the abandoned-exam sweep cursor go per district under the switch, the current district keeping today's ids. `prunePlatformHealth` runs once.
2. Records without a district are handled by order, not by a skip. The switch may go on only after the backfill shows zero unstamped records in the walked collections; this is a readiness line.
3. One switch, `scopeJobWalks`, off, and byte-identical when off. The readiness rule "`stampNewWrites` with two or more active districts requires `scopeJobWalks`" goes in the readiness report and in the switch's own test. The audit of 2026-12-12 added the converse: `scopeJobWalks` requires both `stampNewWrites` (off, new records have no district and no scoped pass finds them) and `requestDistrictFromAccount` (off, every pass's writes are stamped as the current district's). Readiness names whichever is missing, and `jobWalkDistrict` refuses a pass whose request district is not its own.
4. The discipline form change is made as written, by the connectors lane.
5. An empty district list is a logged error and a failed run.
6. Both guard changes (decision 6 below).
7. The order of work in decision 7.

**Who does what:**
- The rehearsal lane adds the `scopeJobWalks` key (off) and the empty-list error, in one commit.
- This lane builds the scoped walks on top of that, worst crossing first, one job per commit. Each commit turns round its own `scoped` row in `tests/integration/districtJobs/` and leaves the `shipped` and `twoDistricts` rows exactly as pinned. Each index goes into `firestore.indexes.json` with its job, and is listed for the release ledger.
- Until the key lands, this lane does the guard's `notSelected` count and the suite's `scoped` rows as expected-to-fail findings.
**Reads with:** `docs/plans/2026-12-10-scheduled-jobs-per-district-design.md` (recommendation A: one pass per district). Lane status item 31 (`docs/handoffs/lanes/export-purge.md`) has the measurement this rests on, and `tests/integration/districtJobs/` is the suite that measures it.

## The problem, measured

All fourteen jobs run once per active district (`withEachDistrict`). But every job's walk except `prunePlatformHealth` still reads the whole platform. So the first district's pass does every district's work, under its own request, and the second pass finds nothing left.

With `stampNewWrites` on, that pass also stores the other district's new records with the wrong district:
- `queueClassroomGradeCheckpoints` stamps A's checkpoint state and push entries B;
- `retryLiveChallengeAchievementJobs` stamps A's achievement job and report B, then fails in both passes.

The wrapper alone gives a second district nothing for jobs.

## Decision 1: how each pass sees only its own district

**Recommendation:** under one new switch (decision 4), every walk adds `.where("district", "==", passDistrict)`. `passDistrict` is `currentDistrictRequest().district`: the pass's own, set by `withEachDistrict`.

A filter in the query is preferred everywhere over an in-memory skip. A skip still reads the other district's records (the guard's `otherDistrict` count stays above zero). A skip also spends the walk's `limit` on records the pass then drops: with `limit(20)` and twenty due records of B, A's pass does nothing. Every walk below can take the filter, so none needs a skip.

Each job's record from that point on (the room, the link, the checkpoint) is the pass's own. So whatever the job reads through it, and whatever it creates for it, is in the same district by construction. That is what removes the wrong stamps in the first two jobs: with the walk scoped, B's pass never reaches A's link or A's match.

Composite indexes are written as they would appear in `firestore.indexes.json`. A query whose filters are all equalities (`==`, `in`) and that has no other ordering is served by merging single-field indexes and needs no composite. One that adds a range or an `orderBy` on another field does.

**Two job-wide singletons must become per-district first.** They are not walks, but with scoped passes they break.
- **The drain lease**, `classroomPushQueueState/drain` (`functions/lib/classroomPushQueue.js:27`, `:216-225`). One run's first pass takes the 55-second lease, and the second district's pass in the same run then finds it held and skips. **Recommend** `classroomPushQueueState/drain-{district}`, under the switch.
- **The abandoned-exam sweep cursor**, `platformMigrations/{SWEEP_DOC_ID}` (`functions/testCycleFunctions.js:1250-1273`). One cursor for a sweep by status: a scoped pass would move another district's cursor. **Recommend** `{SWEEP_DOC_ID}-{district}`, under the switch. The current district keeps today's id, so nothing is re-swept.

The Classroom request budget (`classroomPushQueue.js`, `projectRequests`) stays the project's, shared on purpose. Google's quota is per project, not per district.

### Per job, in the measured order (worst crossing first)

1. **`queueClassroomGradeCheckpoints`**
   - **Walk today:** `functions/classroomFunctions.js:4065` calls `classroomCheckpointScan.scanPublishedLinks` (`functions/lib/classroomCheckpointScan.js:49-58`): `classroomLinks`, `status == published`, `gradePassbackEnabled == true`, `select(...)`, ordered by document id, paged.
   - **Change:** add `["district", passDistrict]` to the `filters` at the call site. The helper already takes a list of equalities.
   - **Index:** equalities ordered by document id. Expected to be served without a composite. Confirm on a real project before the switch goes on; the emulator does not enforce indexes.
   - **What follows:** the assignment, checkpoint state and queue entries it then touches are its link's, so its own district's.

2. **`retryLiveChallengeAchievementJobs`**
   - **Walks today:**
     - `functions/liveChallengeFunctions.js:4938`: `liveChallengeMatchResults`, `effectsPending == true`, `limit(20)`;
     - `:4967`: `liveChallengeRooms`, `classPointsRecoveryPending == true`, `limit(20)`;
     - `functions/shared/liveChallengeClassPoints.mjs:541`: `liveChallengeAchievementJobs`, `status in [...]`, `limit(20)`.
   - **Change:** `.where("district", "==", passDistrict)` on each of the three.
   - **Index:** equalities only, so none.
   - **What follows:** the reports and achievement jobs it creates are then for a room of its own district.

3. **`submitDisciplineFormsOnSchedule`**
   - **Walks today:** `functions/lib/disciplineFormBatch.js:136` (`disciplineIncidents`, `form.state == sending`) and `:142` (`form.state == pending`).
   - **Change:** `.where("district", "==", passDistrict)` on both.
   - **Index:** equalities only, so none.
   - **Also:** the form itself (decision 5).

4. **`publishWeeklyPathGrades`**
   - **Walk today:** `functions/mathPathFunctions.js:1889`: `weeklyPathClassroomConfig`, `enabled == true`.
   - **Change:** `.where("district", "==", passDistrict)`.
   - **Index:** none.
   - **What follows:** the class's course link and grades are then its own district's, and so is the call to Google.

5. **`publishTeamsSyncTargetsOnSchedule`**
   - **Walk today:** `functions/lib/teamsSyncScheduledTargets.js:142`: `teamsSyncClasses`, every document.
   - **Change:** `.where("district", "==", passDistrict)`.
   - **Index:** single field (automatic).
   - **What follows:** each class's reads (`:92`, `:101-107`) are then of a class of its own.

6. **`finalizeStudentResponseCheckpoints`**
   - **Walks today:**
     - `functions/gradingFunctions.js:422`: `studentResponseCheckpoints`, `status == active`, `candidateFinalizeAt <= now`, ordered by `candidateFinalizeAt`, limited;
     - `:441`: `status == active`, `candidateFinalizeAt == null`, limited.
   - **Change:** `.where("district", "==", passDistrict)` on both.
   - **Index:** the first needs a new composite. The existing `(status, candidateFinalizeAt)` does not serve it:
     ```json
     { "collectionGroup": "studentResponseCheckpoints", "queryScope": "COLLECTION",
       "fields": [ { "fieldPath": "district", "order": "ASCENDING" }, { "fieldPath": "status", "order": "ASCENDING" }, { "fieldPath": "candidateFinalizeAt", "order": "ASCENDING" } ] }
     ```
     The second is equalities only, so it needs none.
   - **Also:** the settings it reads (`classSchedule`, `serverGrading`) become the pass's own district's with priorities item 21.

7. **`drainClassroomPushQueue`**
   - **Walk today:** `functions/lib/classroomPushQueue.js:231`: `classroomPushQueue`, `notBefore <= now`, ordered by `notBefore`, `limit(1000)`.
   - **Change:** `.where("district", "==", passDistrict)`, and the lease per district (above).
   - **Index:**
     ```json
     { "collectionGroup": "classroomPushQueue", "queryScope": "COLLECTION",
       "fields": [ { "fieldPath": "district", "order": "ASCENDING" }, { "fieldPath": "notBefore", "order": "ASCENDING" } ] }
     ```

8. **`finalizeAbandonedSecureExams`**
   - **Walks today:**
     - `functions/testCycleFunctions.js:1238-1241`: `examSessions`, `autoFinalizeAt <= now`, ordered by `autoFinalizeAt`, limited;
     - the legacy sweep, `:1256-1258`: `status in [...]`, ordered by document id, from the stored cursor.
   - **Change:** `.where("district", "==", passDistrict)` on both, and the cursor per district (above).
   - **Index:** the main walk needs:
     ```json
     { "collectionGroup": "examSessions", "queryScope": "COLLECTION",
       "fields": [ { "fieldPath": "district", "order": "ASCENDING" }, { "fieldPath": "autoFinalizeAt", "order": "ASCENDING" } ] }
     ```
     The sweep (equality plus `in`, ordered by id) is expected to need none. Confirm, as in 1.

9. **`closeOverdueLiveChallengeRounds`**
   - **Walk today:** `functions/liveChallengeFunctions.js:3268`: `liveChallengePrivate`, `serverSweepDueAt <= dueBy`, ordered by it, `select(...)`, limited.
   - **Change:** `.where("district", "==", passDistrict)`.
   - **Index:**
     ```json
     { "collectionGroup": "liveChallengePrivate", "queryScope": "COLLECTION",
       "fields": [ { "fieldPath": "district", "order": "ASCENDING" }, { "fieldPath": "serverSweepDueAt", "order": "ASCENDING" } ] }
     ```
   - **A correction to status item 31:** `liveChallengePrivate` IS stamped. It is a top-level district collection, and `createLiveChallenge` and its writers stamp it (`liveChallengeFunctions.js:1089`, `:1643`, `:2175`, `:3140`). The suite's records lacked the field only because the isolation fixture writes none. Its `players` subcollection carries no district, as no subcollection does.

10. **`expireStaleStudentPresence`, `deleteExpiredStudentSpotlightFrames`, `expireAskTeacherQuestions`**
    - **Walks today:**
      - `functions/platformFunctions.js:152`: `presence`, `updatedAt < cutoff`, `limit(500)`;
      - `functions/lib/liveSpotlight.js:17`: `liveSpotlightFrames`, `expiresAt <= now`, limited;
      - `functions/mathPathFunctions.js:1859`: `askTeacherQuestions`, `updatedAt < cutoff`, `limit(400)`.
    - **Change:** `.where("district", "==", passDistrict)` on each.
    - **Indexes:** `(district ASC, updatedAt ASC)` on `presence`; `(district ASC, expiresAt ASC)` on `liveSpotlightFrames`; `(district ASC, updatedAt ASC)` on `askTeacherQuestions`. Same JSON form as above.
    - These are right in time without the filter. They need it only so that no pass touches another district's records, which is what the guard will hold every request to.

11. **`queueClassroomSectionGradeCheckpoints`**
    - **Walk today:** `functions/classroomSectionEntry.js:1420`: the same scan, `publicationKind == section`.
    - **Change, index and what follows:** as 1.
    - This one found no work in the measured world, so its crossing was not measured. It walks exactly as 1 does.

12. **`prunePlatformHealth`**
    - **Walk today:** `functions/lib/platformHealth.js:161-182`: `platformHealthDaily` and `platformHealthReporters`. These are platform collections (`COLLECTIONS_NOT_STAMPED`), no district's.
    - **Change:** none to the walk. **Recommend:** it runs once, not once per district. Give it the explicit list of the current district only (`withEachDistrict(name, currentDistrictOnly, …)`), so piece 5's list does not make it repeat.

## Decision 2: records with no district (the lead's starting position)

**The position:** the current district's pass owns unstamped records until the backfill is complete; a kind that never carries a district is reached only through its parent, which does.

**The second half holds.** Every kind that never carries a district is a subcollection: `players`, `gradebook`, `responseDetail` and the rest. Each is reached through its parent. No job walks a subcollection directly (the fourteen walks above are all top-level).

**The first half breaks at the query.** `where("district", "==", X)` never matches a document that has no `district` field. `where("district", "==", null)` matches only an explicit `null`, not a missing field. No Firestore query selects "the field is missing". So a scoped current-district pass cannot find unstamped records by its query. To own them it would have to walk unfiltered and skip in memory, with both costs from decision 1: it reads B's records, and B's due records can fill its `limit`.

**Recommend:** keep the position, enforced by order, not by a skip.
- The switch is turned on only after the backfill reports **zero unstamped records in each collection a job walks**. That list is in decision 8; the readiness report (`scripts/lib/districtReadiness.mjs`) is the place to check it.
- Until then, the switch stays off, the walks are as today, and the current district's pass does everything (its records and the unstamped ones), as it does now.
- With one district, nothing is lost either way.
- After the switch, a record written without a district would be found by no pass. `stampNewWrites` is on by then, so no writer makes one. A later sweep that counts unstamped records in these collections, logged, is the safety net.

## Decision 3: the switch, and whether stamping must refuse

**Recommend one switch**, `scopeJobWalks` in `DISTRICT_TENANCY`, off. Off means each walk, lease and cursor is today's, byte for byte. The suite holds this: its `shipped` and `twoDistricts` rows stay exactly as pinned.

**Is one switch enough, given the wrong stamps in 1 and 2?** Yes, if turning it on is ordered. The wrong stamps happen only when a pass reaches another district's source record and creates something for it.
- Piece 4's stored-record check already refuses a write over a stored record of another district.
- It cannot refuse a create, because there is no stored record. That is exactly the 1 and 2 case.
- With the walks scoped, a pass never reaches another district's source, so no such create happens.

**Recommend a readiness rule rather than a new refusal:** `stampNewWrites` may be on with two or more active districts only if `scopeJobWalks` is on. Put it in the readiness report and in the switch's own test, as `claimRequired` is held to the wrapper coverage.

A refusal in the stamp for creates would need to know whose source record the create came from. No stamp call carries that, so it would be a wider change than the problem.

## Decision 4: the discipline form takes the pass's district

**Today:** `functions/lib/disciplineFormBatch.js:55-58`:
```js
async function districtDisciplineForm() {
  if (!profileModule) profileModule = await import("../shared/districtProfile.mjs");
  return profileModule.districtSetting("disciplineForm") || null;
}
```
`districtSetting(name, profile = resolveDistrictProfile())` (`functions/shared/districtProfile.mjs:358`) answers for the current district whatever the request. So B's pass, with its walk scoped, would still post B's students to A's form.

**The exact change, not made** (the file belongs to its owning lane):
```js
async function districtDisciplineForm() {
  if (!profileModule) profileModule = await import("../shared/districtProfile.mjs");
  if (!tenancyModule) tenancyModule = await import("../shared/districtTenancy.mjs");
  // The request's district (requestDistrict(): the pass's own in a scheduled job, the caller's in a
  // callable), its profile's form. With requestDistrictFromAccount off, requestDistrict() is the
  // current district, exactly as before.
  const district = tenancyModule.requestDistrict();
  return profileModule.districtSetting("disciplineForm", tenancyModule.districtProfileOf(district)) || null;
}
```
It also needs `let tenancyModule = null;` beside `profileModule`.

This changes nothing with the switches as shipped. It needs no new switch, because it follows `requestDistrictFromAccount` as the feature switches do. It should land with or before `scopeJobWalks`.

## Decision 5: an empty district list is a logged error and a failed run

**Today:** `withEachDistrict` (`functions/lib/districtRequest.js:236-262`) runs no pass for an empty list and returns, so the platform sees success. With piece 5 reading records, "no active district" (a mis-set status, or a read that finds none) would silently stop every job.

**Recommend:** in `withEachDistrict`, right after the list is checked (after the `districts.some(...)` test), add:
```js
    if (!districts.length) {
      logger.error(`${name}: no district to run for; nothing was done.`, { name });
      throw new Error(`${name}: no district to run for.`);
    }
```
That file belongs to the rehearsal lane, with piece 5 in flight, so it should land with piece 5's list. A failed run is what the platform's alerting sees.

## Decision 6: the guard's two counting limits

**Limit 1: a read whose field mask or `select()` leaves out `district` counts as unstamped.**
- **Where:**
  - the discipline batch's student read (`disciplineFormBatch.js:80-87`, `STUDENT_FIELDS`);
  - the live-game sweep (`liveChallengeFunctions.js:3271`);
  - the checkpoint scans (`classroomCheckpointScan.js:51`);
  - `queueClassroomGradeSignalForAudience` (`classroomFunctions.js` `grades … select()`);
  - the TEAMS publisher's student read (`teamsSyncScheduledTargets.js:92`).
- **Is it enough to count "district not selected" as unknown?** It is enough to stop the false "unstamped". It is not enough to see a crossing, because unknown is neither this district nor another.
- **Recommend both:**
  - (a) The guard counts such a read as `notSelected`, apart from `unstamped`. It can tell from the query's projection (`Query._queryOptions.projection`) and `getAll`'s `fieldMask` option. That is reading the library's options, as it already reads `parentPath`.
  - (b) Under `scopeJobWalks`, each of those selections adds `"district"`. It is one field, and it changes no result. With the switch off, the selections stay as today, so the reads are byte-identical.
  - After (b), every masked read in a job is counted as same or other district again.

**Limit 2: records that never carry a district** are, after the correction in job 9, only subcollection records. The guard already counts those as `parentChecked` or `parentUnchecked`, by whether their parent was read in the request. **Nothing more is needed.** With the walks scoped, the parent read is the pass's own district's.

## Decision 7: order of work, and what turns round in the suite

1. **The switch, with nothing under it yet:** `scopeJobWalks: false` in `DISTRICT_TENANCY`. Its test holds the readiness rule from decision 3.
2. **The two singletons per district:** the drain lease and the exam sweep cursor, under the switch.
3. **The jobs, one change each, in the order of decision 1:**
   - each adds its filter under the switch;
   - its index goes into `firestore.indexes.json` in the same change;
   - its masked selections add `district` under the switch (decision 6b).
4. **The discipline form's district** (decision 4), by its owning lane.
5. **The empty list** (decision 5), with piece 5, by the rehearsal lane.
6. **The guard's `notSelected` count** (decision 6a), by the guard's owner.
7. **Before the switch goes on:**
   - the backfill shows zero unstamped records in every walked collection: `classroomLinks`, `liveChallengeMatchResults`, `liveChallengeRooms`, `liveChallengeAchievementJobs`, `disciplineIncidents`, `weeklyPathClassroomConfig`, `teamsSyncClasses`, `studentResponseCheckpoints`, `classroomPushQueue`, `examSessions`, `liveChallengePrivate`, `presence`, `liveSpotlightFrames`, `askTeacherQuestions`;
   - the indexes are built.

**In `tests/integration/districtJobs/`**, each job change adds a third run, `scoped`: `requestDistrictFromAccount`, `stampNewWrites` and `scopeJobWalks` on. For that job:
- each pass's `readOther`, `wroteOther` and `stampedWrong` are empty;
- A's pass does A's work: its own writes appear in A's pass, not in B's;
- its `shipped` and `twoDistricts` rows do not move. That is the byte-identical-when-off check.

The once-per-district, failure and network tests stay as they are. A job is done when its `scoped` row shows no crossing. The table's comment that "every job walks the whole platform" is removed once all thirteen are scoped.

## What stays the owner's

When a second district's jobs start running at all follows switching that district on (the owner's go-ahead, as in the earlier design).
