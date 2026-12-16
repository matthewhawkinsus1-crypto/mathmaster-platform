# Switch-on outage hunt: slices J, P (server) and Q, before they open

The lead's order of 2026-12-16: an adversary's read of the slices that have not opened yet, before the bot review. It covers what happens with the switches on, for real record shapes, and where a refusal would stall a teacher. Read only: no fix is written here, and none will be until the lead answers.

The code read is the spine's head, `claude/district-platform-phase2` at `92b450059`. Every reproduction ran against the Firestore emulator on a `demo-` project, in a scratch worktree that was then removed; nothing was committed to the code. The reproductions are kept beside this page:
- `2026-12-16-switch-on-outage-hunt/huntJ.test.mjs.txt`: findings J1, J2 and P1, 6 tests, all passing, which means each finding was reproduced.
- `2026-12-16-switch-on-outage-hunt/huntQ.diff.txt`: the pilot suite with the switches on, 10/10.

## Summary

| # | Where | What happens | Severity |
|---|---|---|---|
| J1 | Slice J: the stamps on `presence`, `studentResponseCheckpoints` and `liveSpotlightFrames` | The browser's next write of the same record replaces the whole document, so the stamp is gone: within 20 seconds for presence, at the next draft of the same question for a checkpoint, at the next frame for spotlight. Nothing stamps it again, because the trigger fires only on create. Once `scopeJobWalks` is on, these records are never finalized, expired or deleted. | **High** (an outage once `scopeJobWalks` is on, see below) |
| J2 | `archiveStudentPresenceSession` | With J1, a second district's student's presence is archived as the current district: its archive record gets the wrong district's stamp. | Medium (two districts only) |
| P1 | `recordWeeklyPathClassWeekGoals` | Each class-week goal record takes the current district's stamp, whatever the class's district. | Medium (two districts only) |
| J3 | `stampCreatedRecord` with no anchor | A record whose student has no class yet is logged and left unstamped for good, with no retry. The empty answer is also kept for a minute. | Low |
| — | `publishWeeklyPathGrades`; the pilot callables `createPilot`, `storePilotWeeks`, `getPilotReport` | Nothing found that stalls a teacher. | — |

## J1. The creation stamp does not survive the browser's next write (High)

**What a real browser-created record carries.** With `BROWSER_CARRIES_DISTRICT` off (as shipped), none of the four collections gets a `district` from the browser. The trigger stamps one on create. Then:

| Collection | The browser's later write | Effect on the stamp |
|---|---|---|
| `presence/{studentId}` | `setDoc(presenceRef, {...payload, updatedAt})` every 20 s (`src/App.jsx`, `publishLatest`; `HEARTBEAT_INTERVAL_MS = 20000`), with no merge | gone within 20 s |
| `studentResponseCheckpoints/{student, assignment, question}` | `transaction.set(...)` with the whole checkpoint, for every new draft of the same question (`src/app/student/studentOutbox.js`); the id is one per student, assignment and question (`checkpointDocumentId`) | gone at the second draft |
| `liveSpotlightFrames/{requestId}` | `setDoc(frameRef, {...frame})` for every frame (`src/app/student/useStudentSpotlight.js`) | gone at the second frame |
| `askTeacherQuestions/{id}` | `updateDoc` after the create (`src/platform/supports/askTeacherStore.js`) | kept (the control) |

Each later write is an update, so `onDocumentCreated` does not fire again, and nothing restamps the record.

**Why it becomes an outage.** The stamps exist so that `scopeJobWalks` can go on. With it on, these job walks find only stamped records:
- `finalizeStudentResponseCheckpoints`: `where("district", "==", walkDistrict)`, `functions/gradingFunctions.js:425`;
- `expireStaleStudentPresence`: `functions/platformFunctions.js:163`;
- the spotlight frame cleanup.

So every checkpoint saved twice is never finalized at its close; that is, a student's unsubmitted work is not auto-submitted at the deadline. Every presence stays "live". Every frame shown twice stays.

**What guards it today, and the gap.** The readiness report's line 11 counts records with no district past their job's period, and refuses `scopeJobWalks` while any exist. Overwritten checkpoints are kept after finalizing (their status changes, they are not deleted), so line 11 stays red. That holds the switch off, but it also means the switch can never go on.

The gap is the runbook's own order: backfill, then readiness, then the switch. A backfill run outside school hours stamps everything that exists: closed checkpoints are not rewritten, presence has expired, frames are deleted. Line 11 then reads zero, and `scopeJobWalks` can go on. The next morning, each student's second draft unstamps its checkpoint again, and the finalizer for that district never sees it.

**What the slice's tests miss.** `tests/integration/districtJobs/districtJobs.test.mjs` calls `stampCreatedRecord` on a record as created and checks the stamp. It never makes the browser's second write. The readiness rule in `districtTenancy.mjs` (`scopeJobWalks`: "until the creation stamps … are deployed, … and readiness line 11 says no record is overdue") does not name `BROWSER_CARRIES_DISTRICT` as a precondition.

**Reproduction.** `huntJ.test.mjs.txt`, tests J1 (three collections, plus the control). Each test:
1. creates the record in the browser's shape;
2. runs `stampCreatedRecord` with `requestDistrictFromAccount` and `stampNewWrites` on, which answers "stamped" with district B;
3. writes the browser's next whole-document shape;
4. checks that `district` is gone and that `where('district', '==', B)` finds nothing.

All pass, meaning the finding reproduces.

**Directions, for the lead to choose from (none written):**
- (a) make `BROWSER_CARRIES_DISTRICT` a stated precondition of `scopeJobWalks`, in the readiness rule and the runbook, so every whole-document write carries the district;
- (b) stamp on every write that lacks the district, not only on create;
- (c) have these three browser writes merge.

(a) needs no new trigger cost. (b) costs one invocation per heartbeat (see the cost note).

## J2. A heartbeat-unstamped presence is archived as the current district (Medium)

`archiveStudentPresenceSession` is wrapped in `withRecordDistrict`. A `presence/{id}` path has no anchor in `anchorsOf` (it answers only for `grades` and `assignments`), so the request's district is the record's own `district`, else the current district. After J1, a district-B student's presence carries none when the browser deletes it, so the archive runs as district A and stamps what it writes as A's.

**Reproduction.** `huntJ.test.mjs.txt`, J2: the wrapped handler, given the presence snapshot in the heartbeat's shape for a district-B student, runs as the current district. It passes, meaning the finding reproduces.

## P1. A goal change for a second district's class is kept as the current district's (Medium)

`recordWeeklyPathClassWeekGoals` fires on `settings/weeklyPathGoals`, which carries no district, so it runs as the current district. `recordClassWeekGoals` stamps every record it writes with `districtStampFor()`, the request's district. A district-B class's opening goal is therefore stored with district A.

Today the reader, `loadClassGoalForWeek`, queries by `classKey` without a district filter, so B's freeze still finds it: no stall. But a district's export, purge or count would count it as A's. Separately from the switches, `classKey` falls back to a period key ("3"), which every teacher's period 3 shares; with two districts, that is two districts' period 3. That predates this slice.

**Reproduction.** `huntJ.test.mjs.txt`, P1: `recordClassWeekGoals` with a change to `cls-b`'s goal (class in B) keeps a record stamped A. It passes, meaning the finding reproduces.

## J3. No anchor: logged, never retried (Low)

A student whose roster row has no `classId` gets `no-anchor`: an error log, and the record stays unstamped for good. `keptRead` also keeps the empty answer for 60 s, so the first records after a student is given a class stay unstamped too. Each such record then counts on readiness line 11 until a backfill. Presence and checkpoints need an assignment, which needs a class, so this is rare; it was found by reading only, with no test.

## Asked, and found sound

- **Can the stamp pick the wrong district?** Only from the anchor (`grades/{id}.classId`, then `classes/{classId}.district`), which a student cannot write. A district the browser wrote is overwritten and logged. The anchor is cached for a minute, so a class moved between districts is seen within a minute.
- **Can it loop on its own write?** No. The stamp is a `transaction.update`, and the triggers are `onDocumentCreated`. The only other trigger on these collections is the presence delete trigger.
- **The indexes the scoped walks need** are in `firestore.indexes.json`: `(district, updatedAt)` for presence and questions, `(district, status, candidateFinalizeAt)` for checkpoints, `(district, expiresAt)` for frames. `publishWeeklyPathGrades` uses equality filters only.
- **`publishWeeklyPathGrades`**: its config records are written by the server with the caller's stamp, so the scoped walk finds them.
- **The pilot callables with `requestDistrictFromAccount` and `stampNewWrites` on.** The whole pilot suite passes 10/10 with both switches stood in on (`huntQ.diff.txt`).
  - A teacher's district comes from `teacherDirectory/{email}`. A caller with no record gets the current district (`accountDistrictId`), unless `claimRequired` is on.
  - `teacherOfRecord` is a field the app really writes (`ClassesAdmin.jsx`).
  - Every evidence writer stores `occurredAt` as milliseconds, as the gatherer's range query expects: ingestion, the finalizer, Live Challenge and secure exams.
  - One limit, by design and not an outage: the root administrator acts only in their own account's district, so another district's pilot cannot be made until "staff acting for another district" (decision 40) exists.

## Cost per create (slice J, switches on)

Each stamp costs:
- one function invocation;
- one transaction: 1 read and 1 write, retried on contention with the student's own write;
- up to 2 anchor reads, cached for a minute per instance (5,000 entries).

Creates come:
- for presence, once per assignment opened (the browser deletes and recreates it);
- for a checkpoint, once per student per question first drafted;
- for a question or a frame, once per question asked or spotlight.

As an illustration, 3,000 students × 20 questions a day ≈ 60,000 checkpoint stamps: about 60,000 invocations, 60,000 to 180,000 reads and 60,000 writes. That is well under a dollar a day at list prices, plus an error log line per no-anchor record.

Direction (b) of J1 would instead cost one invocation per presence heartbeat: 3 a minute per active student.
