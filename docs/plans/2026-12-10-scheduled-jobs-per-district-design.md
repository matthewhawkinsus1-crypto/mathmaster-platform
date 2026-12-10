# The scheduled jobs with more than one district: options and a recommendation

**Date:** 2026-12-10
**Status:** design, recommendation accepted by the lead on 2026-12-10 (see "Decided by the lead"). Nothing here is built. The current district needs none of it.
**Reads with:** priorities item 13 (the time zone from the district profile; the server half chose a request context, not threading, on 2026-12-10); the server enforcement design (`2026-12-10-district-server-enforcement-design.md`), whose request context this design reuses; the inventory, section 3.1; `functions/shared/districtFeatureGate.mjs` ("a scheduled job has no caller and asks with none: it is the current district's job until there is a second district, when it runs once per district"); the cost measurement (`docs/commercial/cost-per-district-measurement.md`, section 2.4, on the privacy lane's branch on this date).

## The question

Fourteen functions run on a timer. Each has one schedule and one time zone, fixed when the functions deploy, and each walks whole collections for the whole platform. With two districts in two time zones, which of them would still be right, and how should the rest run per district without a deploy for each new district?

## The fourteen, measured on 2026-12-10

"Zone" is the time zone written into the schedule. A job with no zone runs on a plain interval, where the zone makes no difference. "Walks" is the collection the job queries to find its work. Several of them then read and write many more records for each item they find.

| Job | Where | Runs | Zone | What it does | Walks | Switch it checks |
| --- | --- | --- | --- | --- | --- | --- |
| `finalizeStudentResponseCheckpoints` | `gradingFunctions.js:408` | every minute | Central | Finalizes a student's open response checkpoint once its class period has ended (records the attempt as the server's). | `studentResponseCheckpoints` (`status` active, `candidateFinalizeAt` due or missing); reads `settings/classSchedule` and `settings/serverGrading` | none |
| `closeOverdueLiveChallengeRounds` | `liveChallengeFunctions.js:3284` | every minute | none | Closes Live Challenge rounds whose time ran out when no browser closed them. | `liveChallengePrivate` (`serverSweepDueAt` due) | none |
| `drainClassroomPushQueue` | `classroomSectionEntry.js:1535` | every minute | none | Sends queued grade pushes to Google Classroom a minute's worth at a time. | `classroomPushQueue` (`notBefore` due); `classroomLinks` | `lmsSync` |
| `queueClassroomGradeCheckpoints` | `classroomFunctions.js:4025` | every 5 minutes | none | At an assignment's due time and its final cutoff, wakes the grade trigger so Classroom gets the authoritative grade (Classroom would otherwise mark the work Missing). | `classroomLinks` (published), `assignments`, `classroomGradeCheckpointState` | `lmsSync` |
| `queueClassroomSectionGradeCheckpoints` | `classroomSectionEntry.js:1402` | every 5 minutes | none | The same, for section posts. | `classroomLinks`, `assignments`, `classroomSectionGradeCheckpointState` | `lmsSync` |
| `expireStaleStudentPresence` | `platformFunctions.js:142` | every 5 minutes | none | Removes a student's "online" record when its heartbeat is over three minutes old (a closed Chromebook cannot remove its own). | `presence` (`updatedAt` older than the cutoff) | none |
| `deleteExpiredStudentSpotlightFrames` | `platformFunctions.js:182` | every 5 minutes | none | Deletes spotlight frames (a student's shared screen) whose time is up. | `liveSpotlightFrames` (`expiresAt` due) | none |
| `finalizeAbandonedSecureExams` | `testCycleFunctions.js:1251` | every 5 minutes | none | Submits a secure test that a student left open past its end. | `examSessions` (`autoFinalizeAt` due; a sweep by status) | none |
| `submitDisciplineFormsOnSchedule` | `disciplineFunctions.js:441` | every 10 minutes, 07:00 to 18:00 | Central | Sends each class's violations to the district's form a few minutes after the period ends (or at 4:30 pm). | `disciplineIncidents` (`form.state` pending or sending); `settings/classSchedule`, `classes` | `disciplineTracker` |
| `retryLiveChallengeAchievementJobs` | `liveChallengeFunctions.js:4923` | every 15 minutes | none | Finishes Live Challenge points and achievements that failed the first time. | `liveChallengeMatchResults` (`effectsPending`), `liveChallengeRooms` (`classPointsRecoveryPending`) | none |
| `publishTeamsSyncTargetsOnSchedule` | `gradingFunctions.js:4117` | every 30 minutes, 06:00 to 22:00 | Central | Rebuilds each linked class's gradebook grades for the TEAMS extension. | `teamsSyncClasses` (all), then each class's grades | `gradebookSync` |
| `expireAskTeacherQuestions` | `mathPathFunctions.js:1772` | daily 03:17 | Central | Deletes students' questions to teachers a school year after their last change, 400 a night. | `askTeacherQuestions` (`updatedAt` before the cutoff) | none |
| `prunePlatformHealth` | `platformFunctions.js:65` | daily 03:41 | Central | Deletes platform health counts older than 30 days and rate-limit records older than 2. | the platform health collections | none |
| `publishWeeklyPathGrades` | `mathPathFunctions.js:1805` | Mondays 07:00 | Central | Publishes the week's My Math Path grade to Classroom for classes that turned it on. | `weeklyPathClassroomConfig` (`enabled`), then each class's week | `lmsSync` |

All fourteen run about **179,000 times a month** (the cost measurement, section 2.4). The three every-minute jobs account for 129,600 of those runs, and the five every-five-minute jobs for 43,200.

## Which would be right with two districts in two zones

Take a second district on Pacific time, two hours behind Central, with no TEAMS, no Classroom and no discipline form.

**Right as they are: ten.** Each acts on a moment in time that was stored on the record when it was made: `serverSweepDueAt`, `notBefore`, `expiresAt`, `autoFinalizeAt`, a heartbeat's `updatedAt`, the age of a question or a health count. A moment in time is the same everywhere, so walking every district's records together is correct. These are `closeOverdueLiveChallengeRounds`, `expireStaleStudentPresence`, `deleteExpiredStudentSpotlightFrames`, `finalizeAbandonedSecureExams`, `retryLiveChallengeAchievementJobs`, `expireAskTeacherQuestions`, `prunePlatformHealth`, `drainClassroomPushQueue`, and the two Classroom checkpoint queues (the due times they act on are stored moments).

The two retention jobs run at 03:17 and 03:41 Central because that is quiet for the current district. For a Pacific district it is 01:17, which is just as quiet. Their cutoffs are lengths of time (a school year, 30 days), not local dates.

**Six also need the districts' switches asked per district** (three of them are among the ten above, which are right in time but not in whose switch they ask): `drainClassroomPushQueue`, the two Classroom checkpoint queues, `submitDisciplineFormsOnSchedule`, `publishTeamsSyncTargetsOnSchedule` and `publishWeeklyPathGrades` each ask `districtFeatureEnabled(feature)` with no caller, which answers for the current district. Once a second district exists, one answer for all of them is wrong either way:

- With the current district's switch **on**, the job also acts on the second district's records, which that district has not turned on. Today such a district has no such records (no Classroom links, no TEAMS classes, no form), so nothing would be sent; but the job is right by accident, not by design.
- With the current district's switch **off**, the job would skip a second district that has it on.

**Wrong in time with a second zone: four.** These depend on the district's own clock:

- `publishWeeklyPathGrades`: the week a student's work counts in (`weekKeyFor`) is built on Central's midnight. A Pacific student who finishes at 11 pm Sunday their time (1 am Monday Central) lands in the next week. The Monday 07:00 Central run is also 05:00 Pacific: after their week closes, so that part would still be correct.
- `submitDisciplineFormsOnSchedule`: the period windows and the 4:30 pm default are worked out in Central (`DISCIPLINE_TIME_ZONE`), and the 07:00 to 18:00 window is Central's school day. A Pacific period that ends at 3:00 pm their time would be read as 3:00 pm Central, two hours early.
- `publishTeamsSyncTargetsOnSchedule`: its 06:00 to 22:00 window is Central's. For a Pacific district it is 04:00 to 20:00, which still covers their school day, so it is acceptable but not exact.
- `finalizeStudentResponseCheckpoints`: it runs every minute, so its schedule is fine. But each checkpoint's `candidateFinalizeAt` (when its class period ends) is built from the class schedule on Central's clock (`SCHOOL_TIME_ZONE`, `responseCheckpointFinalizer.mjs`). A checkpoint without one is finished from `settings/classSchedule`, a single record for the whole platform.

**Not a scheduling question, but found here:** three of the jobs read single platform-wide settings records (`settings/classSchedule`, `settings/serverGrading`). Two districts have two bell schedules. Where each district's settings records live is the tenancy design's question; this design only needs each job's pass for a district to read that district's records.

## Three ways to run them per district

### A. One job, as today, that loops over the districts

Each job keeps its one schedule. Inside a run, it lists the districts (their records under `districts/`) and does one pass for each, inside that district's request context. That context is the server enforcement design's: the caller's district, its switches and its time zone. Each pass asks its own district's switch and uses its own district's zone.

- **For:** no new functions, no new schedules, and no deploy for a new district. It costs the same number of runs as today.
- **Against:** a job whose schedule is a local time (Monday 07:00, 07:00 to 18:00) can only use one zone. So A alone fixes the switch problem but not the four zone problems.

### B. A job for each district

Each district gets its own copy of every job (`publishWeeklyPathGrades_<district>`) with its own schedule and zone.

- **For:** each schedule is exactly the district's local time, and Cloud Scheduler handles daylight saving.
- **Against:** a new district needs a release of the functions. That breaks "a district is a profile, never a copy" (`docs/architecture/district-plugins.md`). It also multiplies everything by the number of districts: 14 more scheduled jobs and about 179,000 more runs a month for each district, and Cloud Scheduler charges per job. A district's name or id would sit in a function's name. Not recommended.

### C. A job that runs on a short interval in UTC and asks which districts are due

The four jobs that run on a local time run instead on an interval in UTC, as fine as the finest local time they need: the hour for the weekly and daily jobs, ten minutes for the discipline form, thirty for TEAMS. Each run works out, for each district, the local time in that district's zone. It does that district's pass only when that local time is one the old schedule named (Monday 07:00; a ten-minute mark between 07:00 and 18:00; a half hour between 06:00 and 22:00). The zone and the local time come from the district's profile, through the same request context as A.

- **For:** each district gets its own local time without a deploy. Daylight saving is handled by the time-zone rules that already convert local times in `functions/shared` (for example, `zonedParts`). Adding a district changes no function.
- **Against:** a few more runs (below). The "is this district due?" rule is new code that must match what Cloud Scheduler did, across both daylight-saving changes. If it misses one, a weekly publish could happen twice or not at all, so it needs tests over a whole calendar year.

## Recommendation

**A for all fourteen, plus C for the four that run on a district's clock. Never B.**

- **Every job** does one pass per district, inside that district's request context: the switch it checks, the zone it reads and the settings records it reads are that district's. The ten time-moment jobs need nothing more. They could also keep a single pass over every record, since a moment in time needs no district. But a per-district pass is what makes each one fit the server's district guard when that is switched on, so do it the same way for all fourteen.
- **The weekly Path publish, the discipline form and the TEAMS publish** move to C: an interval in UTC (hourly; ten minutes; thirty minutes), with a "due in this district's local time" check that reproduces today's schedules exactly for Central.
- **`finalizeStudentResponseCheckpoints`** keeps its every-minute schedule. Its period ends are worked out in the checkpoint's district's zone when the checkpoint is written, which is priorities item 13's request context, not a scheduling change.
- **The two retention jobs** stay daily and become per-district passes (A). They need no local time.

## What it costs in function runs

| | Runs a month (30 days) |
| --- | --- |
| Today, all fourteen | about 179,000 |
| A: one pass per district inside the same runs | the same number of runs; each run does a little more work per district |
| C for the weekly Path publish (hourly instead of weekly) | 720 instead of about 4 |
| C for the discipline form (every 10 minutes all day instead of 07:00 to 18:00) | 4,320 instead of about 2,000 |
| C for the TEAMS publish (every 30 minutes all day instead of 06:00 to 22:00) | 1,440 instead of about 990 |
| **Recommended total** | **about 182,500, under 2% more, whatever the number of districts** |
| B, for comparison | about 179,000 more for each district, plus 14 scheduler jobs each |

A run that finds no district due ends after reading the list of districts (one small query). At this scale the runs are well inside the free monthly allowance of function calls. The cost that does grow with districts is the database reads each pass makes, which grows with use, not with the schedule.

## What must not change for the current district

- **Every job does the same work at the same local times.** Monday 07:00 Central for Weekly Path grades. Every ten minutes from 07:00 to 18:00 Central for the discipline form. Every thirty minutes from 06:00 to 22:00 Central for TEAMS. Daily at 03:17 and 03:41 Central. The every-minute and every-five-minute jobs at the same intervals.
- **The same week keys, period windows, 4:30 pm default and cutoffs,** because the current district's zone in its profile is `America/Chicago`, the value every constant holds today.
- **Proof before release:** a test that expands each old schedule (cron in Central) and the new rule (UTC interval plus the due check) over a whole calendar year, including both daylight-saving changes. The two must give the same local run times for the current district, no more and no fewer. Each feature-switched job's pass must still do nothing for a district with the switch off.
- **What the release changes:** four schedules move to UTC intervals, which changes their definitions in `node scripts/functions-manifest.mjs --compare origin/main`. That difference is expected and is the only one the release may show; nothing else may move. The new definitions of those four functions are deployed together, in one functions release.

## Decided by the lead, 2026-12-10

1. **The recommendation is accepted:** A for all fourteen jobs, with C for the jobs that run on a district's local time; never B.
2. **The list of districts in a scheduled run** comes from the `districts` collection: the records whose status is `active`, read through one function. That function is not built: it is the first server reader of a district's record, and it comes with the step that attaches the request context. Until a record exists, the list is the one current district from the checked-in profile, which is what keeps the change invisible today.
3. **A scheduled pass runs inside the guard's request context.** The context is entered with a district and a name and needs no caller (`runWithDistrictRequest({ district, name }, fn)` in `functions/lib/districtGuard.js`). A scheduled job enters it once per district.
4. **The settings records** (`settings/classSchedule`, `settings/serverGrading` and the other platform-wide settings records) are priorities item 21: they move to a path under the district's record, with the old record as the fallback. Item 21 is the precondition for every job here that reads them (`finalizeStudentResponseCheckpoints` and `submitDisciplineFormsOnSchedule` read `settings/classSchedule`; the TEAMS pass reads `settings/gradingPeriods` through its builder, `functions/lib/teamsSyncScheduledTargets.js`). This design does not solve it.

5. **Order.** A (per-district passes) is done with server enforcement (item 11), in the change that attaches the request context to the scheduled jobs; with one district it changes nothing anyone sees. C does **not** wait for the browser to carry its district (item 10 has nothing to do with the server's clock). It is done with item 21, when the settings the local-time jobs read become per-district, and in any case before a second district in another time zone. These are two changes, not one large one.
6. **The TEAMS window stays as it is** (every 30 minutes, 06:00 to 22:00 Central) until a district on TEAMS outside Central time exists. **This is a known and accepted difference, not an oversight.** The window covers a school day in every mainland US time zone (07:00 to 23:00 Eastern, 05:00 to 21:00 Mountain, 04:00 to 20:00 Pacific), so moving it to C would change nothing a district sees. Do not "fix" it for consistency alone.

## What stays the owner's

- **When a second district's jobs start running at all:** that follows switching the second district on, which is the owner's go-ahead.
- **The local times themselves,** if a district asks for different ones (a discipline form sent at 3:30 pm rather than 4:30 pm; Weekly Path grades on Sunday night). Those would be settings in the district's profile, and offering them is a product decision.
- **The deploy** of the changed schedules, which follows AGENTS.md ("Deploy") like any functions release.
