# What today's database rules let another district do: the isolation matrix, measured

**Date:** 2026-12-10
**Status:** measured. Nothing in `firestore.rules` changed. This is the "before" picture the rules change (priorities item 12; `docs/plans/2026-12-10-district-rules-enforcement-design.md`) will be judged against.
**Reads with:** the enforcement design, section "Options for writing the 81 permissions" (the matrix); `tests/platform/tenancy/tenancyInventory.mjs`; **the work list built from it, `docs/plans/2026-12-10-rules-change-worklist.md`**.

## What was built

A test that tries everything, generated from the tenancy inventory, and run in the Firestore emulator against today's rules.

- **For every collection path** the inventory lists or the rules have a match for (159 paths: 144 a district's, its own record included; 14 the platform's own; and the shared `settings` documents), a record is seeded as **district A's**, stamped with `district: district-a` where the server would stamp it (a district's top-level collections; not subcollections, `settings`, the platform's own or a district's own record). Each record is shaped so that today's rules let district A's own people reach it where they can: a small table says what a valid record is and who owns it (`tests/rules/helpers/districtIsolationSeeds.mjs`).
- **Five kinds of person** try **get, list, create, update and delete** on it: a student, a teacher, an administrator (`admin` without `rootAdmin`), the root administrator, and someone signed out.
- **Each person in up to three columns**:
  - **district A**: district A's own person;
  - **district B, the same sign-in**: the same person with `district: district-b` on the token instead. The only difference is the district, so this column measures exactly whether a rule looks at it (design point 4);
  - **district B, a different person** (a student, a teacher and an administrator only; added at the lead's request): another sign-in id, email and student id, with `district: district-b`, and a roster row and a class of their own in district B. This column shows what the owner-tie already refuses today, apart from what only a district check will. The root administrator is one account and a signed-out visitor no account, so they have no third column.

That is 159 × 5 × 5 = **3,975 cases**, run as **10,335 requests**. They take about 35 seconds.

What it found is written down, cell by cell, in `tests/rules/districtIsolationMatrix.expected.json`, and `tests/rules/districtIsolationMatrix.test.mjs` fails when the rules decide any cell differently, in either direction.

## The headline

| | |
| --- | ---: |
| Collection-operation-person cases | 3,975 |
| Collection paths refused to everyone today (server only) | **83** (2,075 cases) |
| Collection paths where someone may do something | 76 |
| Requests district A's own people may make today | 512 |
| **The same requests, from the same people signed in to district B, on district A's records** | **512** |
| ... of them on a district's records: **what rules enforcement must close** | **446**, on 66 collection paths |
| ... on the shared `settings` documents | 17 |
| ... on the platform's own collections (open to every district by design) | 49 |
| Collections NOT YET SEEDED | none |

**The three columns side by side**, for a student, a teacher and an administrator, on a district's records (requests the rules accept / of them that reach district A's record):

| District A's own people | The same sign-in carrying district B | A different person of district B |
| ---: | ---: | ---: |
| 277 / 243 | 277 / 243 | **116 / 34** |

So the owner-tie already keeps a different person of district B away from almost everything: of the 116 requests the rules accept from such a person, 82 are lists that name the person asking and return nothing of district A's. **The 34 that do reach a district A record are all role-wide rules**: `assignments` 8 (read, the student's class query, create, update), `examQuestionBank` 8 and `modelingLabDefinitions` 8 (any teacher, everything), `assignmentKeys` 4 (any teacher reads every answer key), `classes` 4 (every signed-in person reads), and `grades` 2 (any teacher may create a roster row for a student id that has none, `firestore.rules:871`). These are the privacy lane's "role-wide pile" (`2026-12-10-rules-permissions-sorted.md`), confirmed in the database. The other 243 - 34 = 209 that the same sign-in reaches are what only a district check can close, because an owner's own sign-in passes the owner-tie.

**Today the district on a sign-in changes nothing.** Every one of the 512 things district A's people can do, the same person signed in to district B can do to district A's record. That is the known state, not a defect: today's rules have no district check. It is exactly what the rules change has to close.

By operation, the 446: get 165, list 172, create 46, update 40, delete 23. By person: the root administrator 169, a teacher 151, a student 77, an administrator 49.

## What a district B person can do to a district A record today, worst first

Each cell names who, signed in to district B, is allowed that operation on district A's record ("admin" is an administrator without `rootAdmin`, to today's rules an ordinary teacher; "root admin" the root administrator). The day the district check lands, every name in this table must become a refusal.

| Collection | Cases | get | list | create | update | delete |
| --- | ---: | --- | --- | --- | --- | --- |
| `assignments` | 15 | student, teacher, admin, root admin | student, teacher, admin, root admin | teacher, admin, root admin | teacher, admin, root admin | root admin |
| `examQuestionBank` | 15 | teacher, admin, root admin | teacher, admin, root admin | teacher, admin, root admin | teacher, admin, root admin | teacher, admin, root admin |
| `modelingLabDefinitions` | 15 | teacher, admin, root admin | teacher, admin, root admin | teacher, admin, root admin | teacher, admin, root admin | teacher, admin, root admin |
| `grades/scratchpads` | 14 | student, teacher, root admin | student, teacher, admin, root admin | student, root admin | student, teacher, root admin | teacher, root admin |
| `grades` | 12 | student, teacher, root admin | teacher, admin, root admin | teacher, admin, root admin | student, teacher, root admin |  |
| `pathHistory` | 12 | student, teacher, root admin | root admin | student, teacher, root admin | student, teacher, root admin | teacher, root admin |
| `assignmentAuthoringDrafts` | 11 | teacher, root admin | teacher, admin, root admin | teacher, root admin | teacher, root admin | teacher, root admin |
| `assignmentQuestionReviews` | 11 | teacher, root admin | teacher, admin, root admin | teacher, root admin | teacher, root admin | teacher, root admin |
| `assignmentReviewScreenshots` | 11 | teacher, root admin | teacher, admin, root admin | teacher, root admin | teacher, root admin | teacher, root admin |
| `liveSpotlightRequests` | 11 | student, teacher, root admin | student, teacher, root admin | teacher, root admin | student, teacher, root admin |  |
| `walkthroughSessions` | 11 | teacher, root admin | teacher, admin, root admin | teacher, root admin | teacher, root admin | teacher, root admin |
| `grades/responseDetail` | 10 | student, teacher, root admin | student, teacher, root admin | teacher, root admin | teacher, root admin |  |
| `askTeacherQuestions` | 9 | student, teacher, root admin | student, teacher, admin, root admin |  | student, teacher |  |
| `grades/supportEvidence` | 9 | teacher, root admin | teacher, admin, root admin | student, teacher, root admin | teacher |  |
| `classes` | 8 | student, teacher, admin, root admin | student, teacher, admin, root admin |  |  |  |
| `classPointAccounts` | 7 | student, teacher, root admin | student, teacher, admin, root admin |  |  |  |
| `classPointTransactions` | 7 | student, teacher, root admin | student, teacher, admin, root admin |  |  |  |
| `classRewardRequests` | 7 | student, teacher, root admin | student, teacher, admin, root admin |  |  |  |
| `grades/attemptSignals` | 7 | teacher, root admin | teacher, root admin | student | teacher, root admin |  |
| `grades/evidenceEvents` | 7 | student, teacher, root admin | student, teacher, admin, root admin |  |  |  |
| `grades/sisGradebookSnapshots` | 7 | teacher, root admin | teacher, admin, root admin | teacher, root admin |  |  |
| `grades/supportProfileRevisions` | 7 | teacher, root admin | teacher, admin, root admin | teacher, root admin |  |  |
| `grades/supportServiceLog` | 7 | teacher, root admin | teacher, admin, root admin | teacher, root admin |  |  |
| `latePassUses` | 7 | student, teacher, root admin | student, teacher, admin, root admin |  |  |  |
| `rewardGrants` | 7 | student, teacher, root admin | student, teacher, admin, root admin |  |  |  |
| `studentAssignmentOverrides` | 7 | student, teacher, root admin | student, teacher, admin, root admin |  |  |  |
| `studentSupportEvents` | 7 | teacher, root admin | teacher, admin, root admin | teacher, root admin |  |  |
| `assignmentKeys` | 6 | teacher, admin, root admin | teacher, admin, root admin |  |  |  |
| `classes/classPointAnnouncements` | 6 | student, teacher, root admin | student, teacher, root admin |  |  |  |
| `classPointRewardRedemptions` | 6 | student, teacher, root admin | student, teacher, root admin |  |  |  |
| `grades/engagementMinutes` | 6 | teacher, root admin | teacher, root admin | student | student |  |
| `gradeTransferSnapshots` | 6 | teacher, root admin | teacher, root admin | teacher | teacher |  |
| `liveChallengeRooms` | 6 | student, teacher, root admin | teacher, admin, root admin |  |  |  |
| `liveChallengeRooms/rounds` | 6 | student, teacher, root admin | student, teacher, root admin |  |  |  |
| `liveChallengeRooms/solutions` | 6 | student, teacher, root admin | student, teacher, root admin |  |  |  |
| `liveChallengeRooms/standings` | 6 | student, teacher, root admin | student, teacher, root admin |  |  |  |
| `liveSpotlightFrames` | 6 | teacher, root admin | root admin |  |  | student, teacher, root admin |
| `parentContactLogs` | 6 | teacher, root admin | teacher, admin, root admin | root admin |  |  |
| `studentCcmrPlans` | 6 | student, teacher, root admin | teacher, admin, root admin |  |  |  |
| `studentMasteryHistory` | 6 | student, teacher, root admin | teacher, admin, root admin |  |  |  |
| `studentMasteryProfiles` | 6 | student, teacher, root admin | teacher, admin, root admin |  |  |  |
| `studentResponseCheckpoints` | 6 | student, root admin | student, root admin | student | student |  |
| `studentRetentionSchedules` | 6 | student, teacher, root admin | teacher, admin, root admin |  |  |  |
| `studentWorkspaceDrafts` | 6 | student, root admin | student, root admin | student | student |  |
| `grades/assignmentOverrideEvents` | 5 | teacher, root admin | teacher, admin, root admin |  |  |  |
| `grades/attendanceExtensionGrants` | 5 | teacher, root admin | teacher, admin, root admin |  |  |  |
| `liveChallengeClassMemory` | 5 | teacher, root admin | teacher, admin, root admin |  |  |  |
| `liveChallengeReports` | 5 | teacher, root admin | teacher, admin, root admin |  |  |  |
| `liveChallengeRooms/players` | 5 | student, teacher, root admin | teacher, root admin |  |  |  |
| `liveChallengeRooms/playerSummaries` | 5 | student, teacher, root admin | teacher, root admin |  |  |  |
| `studentSessionSummaries` | 5 | teacher, root admin | teacher, admin, root admin |  |  |  |
| `classRewardCatalogs` | 4 | student, teacher, root admin | root admin |  |  |  |
| `grades/accommodationAdjustments` | 4 | teacher, root admin | teacher, root admin |  |  |  |
| `helpAcknowledgements` | 4 | student, teacher, root admin | root admin |  |  |  |
| `latePassClassPolicies` | 4 | student, teacher, root admin | root admin |  |  |  |
| `liveChallengeRooms/diagnostics` | 4 | teacher, root admin | teacher, root admin |  |  |  |
| `liveChallengeRooms/hostRounds` | 4 | teacher, root admin | teacher, root admin |  |  |  |
| `presence` | 4 | teacher, root admin | root admin |  |  | student |
| `studentDevicePersistenceReports` | 4 | student, root admin | student, root admin |  |  |  |
| `studentPathInterventions` | 4 | student, teacher, root admin | root admin |  |  |  |
| `studentPersistenceResolutions` | 4 | student, root admin | student, root admin |  |  |  |
| `studentSubmissionReceipts` | 4 | student, root admin | student, root admin |  |  |  |
| `liveChallengeTeacherActive` | 3 | teacher, root admin | root admin |  |  |  |
| `assignmentOverrideArchives` | 2 | root admin | root admin |  |  |  |
| `liveChallengeInvites` | 1 | student |  |  |  |  |
| `teacherPreferences` | 1 | teacher |  |  |  |  |

The worst are the collections open to a whole role: `assignments` (every signed-in person reads, every teacher writes), the two question banks a district's teachers write (`examQuestionBank`, `modelingLabDefinitions`: any teacher, everything), `classes` (every signed-in person reads) and `assignmentKeys` (every teacher reads). These are the design's "second pile": a browser query that asks by role alone. Every other row is tied to an owner (a student, their teacher of record, the teacher who made the record), and is open to district B here only because the district B person is the same sign-in as the owner.

### The shared `settings` documents

| Collection | Cases | get | list | create | update | delete |
| --- | ---: | --- | --- | --- | --- | --- |
| `settings` | 17 | student, teacher, admin, root admin | student, teacher, admin, root admin | teacher, admin, root admin | teacher, admin, root admin | teacher, admin, root admin |

One document per name for the whole deployment today, readable by every signed-in person and writable by every teacher. A field cannot make one document mean two districts: these are closed by moving them to a district's own path (priorities item 21), not by a check on this one.

### The platform's own collections

| Collection | Cases | get | list | create | update | delete |
| --- | ---: | --- | --- | --- | --- | --- |
| `pathQuestionBank` | 15 | teacher, admin, root admin | teacher, admin, root admin | teacher, admin, root admin | teacher, admin, root admin | teacher, admin, root admin |
| `pathCoverage` | 8 | student, teacher, admin, root admin | student, teacher, admin, root admin |  |  |  |
| `pathReleaseState` | 8 | student, teacher, admin, root admin | student, teacher, admin, root admin |  |  |  |
| `platformFlags` | 8 | student, teacher, admin, root admin | student, teacher, admin, root admin |  |  |  |
| `pathReleaseJobs` | 2 | root admin | root admin |  |  |  |
| `pathReleaseJobs/chunks` | 2 | root admin | root admin |  |  |  |
| `pathReleaseState/documentIndex` | 2 | root admin | root admin |  |  |  |
| `platformHealthDaily` | 2 | root admin | root admin |  |  |  |
| `platformMigrations` | 2 | root admin | root admin |  |  |  |


The same for every district (the shared question bank, release state, switches, health counts). They stay open to every district's people; the table records them so that a change to them is seen too.

## District A cells the rules change must OPEN, not close

On six collections a district A person's own save of a **stamped** record is refused today, and the same save of the same record without the stamp goes through. The refusal is the stamp's alone: these rules list exactly the keys a record may have, and `district` is not one of them.

| Collection | Refused only because of the stamp |
| --- | --- |
| `askTeacherQuestions` | the student's create |
| `helpAcknowledgements` | the teacher's create and update |
| `liveSpotlightFrames` | the student's create and update |
| `parentContactLogs` | the teacher's create |
| `presence` | the student's create and update |
| `teacherPreferences` | the teacher's create and update |

Four of them (`presence`, `helpAcknowledgements`, `liveSpotlightFrames`, `teacherPreferences`) are the key-list rules the priorities (section 9) already found on updates: the browser writes them whole, so today's browser, which does not send the district, is not refused. **Two are new: `askTeacherQuestions` and `parentContactLogs` list their keys on create.** They do not break anything today (the browser does not stamp its creates), but the day the browser sends its district on a create (item 10), these two creates are refused until their key lists gain `district`, exactly as design point 6 does for the other four. The design's "four key-list rules" should be six.

The table holds these cells apart (`refusedOnlyForTheStamp`) so the measurement after the change is exact: **every district B "allowed" on a district's collection becomes "refused"; no district A cell changes, except these eleven, which become "allowed".**

## NOT YET SEEDED

None. Every collection path has a record a district A person can reach where the rules let them. 83 paths are refused to everyone; for those any record is valid, and the generator refuses to accept such a "generic" record on any path whose rules grant something.

## How to read a cell, and what the matrix does not say

- **A list cell** says `allowed` when the rules accept the query that person would make (their own owner fields, as the app asks; the root administrator and a signed-out visitor ask for everything) **and** district A's record comes back; `allowedWithoutTheRecord` when the query is accepted but returns none of it (150 cells, mostly the administrator's and the different person's queries, which name themselves). Both are open requests; the totals above count both, and "reach" counts only the first.
- **The administrator** is `role: teacher, admin: true` with a different email from the record's teacher. To today's rules that is an ordinary teacher who owns nothing here: they appear where a rule opens a collection to every teacher, and nowhere else. No rule gives `admin` without `rootAdmin` anything.
- **Signed out** has no token and so no district: its two columns are the same request, and every one is refused.
- **Who writes a field.** Fields that say whose record it is (the student, the teacher of record, the owner's sign-in id) name the owner whoever asks. Fields that say who is writing (the author of a note, the reviewer of a fact, the person confirming an upload) name the person asking, as their browser would. So "the root administrator creates a Grade Transfer snapshot: refused" is the rule's own (a snapshot must be in the asker's own name), not the seed's.
- **What it is not:** a check that each rule is the right rule. It records what today's rules decide. Whether a teacher should be able to answer a question, or a student to delete their own presence, is the existing rules tests' job.

## How it is held

| File | What it does |
| --- | --- |
| `tests/rules/helpers/districtIsolationMatrix.mjs` | The generator: reads the inventory and the rules (every collection path, and whether its rules grant anything), builds the records and the cases, compares and summarises tables. Pure. |
| `tests/rules/helpers/districtIsolationSeeds.mjs` | The per-collection table: a valid district A record and its owner, or "generic" (the rules grant nothing), or NOT YET SEEDED with a reason. |
| `tests/rules/helpers/districtIsolationRunner.mjs` | Runs every case in the emulator. Refuses to run without `FIRESTORE_EMULATOR_HOST`. |
| `tests/rules/districtIsolationMatrix.expected.json` | The table: every cell, allowed or refused, for district A and district B. |
| `tests/rules/districtIsolationMatrix.test.mjs` | Part of `npm run test:rules`. Fails when the rules and the table differ, in either direction; prints the summary above. |
| `tests/rules/districtIsolationHandChecks.test.mjs` | The second, independent check: 64 hand-written cases (54 each run for district A and the same sign-in in district B, 10 for a different person of district B) on five collections of five kinds (`walkthroughSessions`, `presence`, `grades/scratchpads`, `assignments`, `teamsSyncLedger`), not using the generator, each also compared with the table. |
| `tests/platform/districtIsolationMatrixCoverage.test.mjs` | No emulator. Fails when the inventory or the rules gain a collection path the table does not hold, when a seed would prove nothing, or when the table has gone stale. |
| `scripts/generate-district-isolation-matrix.mjs` | Regenerates the table, in the emulator. Dry by default (prints the differences, exit 1 if any); `--write` updates the file. |

Regenerate, after a deliberate rules change:

```
npx firebase emulators:exec --only firestore --project demo-isolation-matrix \
  "node scripts/generate-district-isolation-matrix.mjs"            # the differences
npx firebase emulators:exec --only firestore --project demo-isolation-matrix \
  "node scripts/generate-district-isolation-matrix.mjs --write"    # update the table
```

**Proof that it can fail.** Two deliberate rules changes, each made, run and undone (`firestore.rules` is unchanged in the commit):

1. A server-only rule loosened (`teamsSyncLedger`: read for any signed-in person). Red, in the expected direction only: exactly 16 cells went from refused to allowed (get and list, by each of the four signed-in kinds, in both districts); the seed check reported that a generic record no longer proves anything there; the hand-written case went red.
2. A district check added to one rule (`walkthroughSessions` get must match the record's district). Red, in the expected direction only: exactly 2 cells went from allowed to refused, both district B (the teacher's and the root administrator's get); no district A cell moved; the "district changes nothing today" test and the hand-written case went red.

3. Added with the third column: a rule loosened so any teacher reads any walkthrough session. Red, in the expected direction only: exactly 4 cells went from refused to allowed (the administrator in all three columns, the different teacher of district B), and the hand-written case for a different person went red.

Cost in CI: the matrix adds about 35 seconds to `npm run test:rules`, which runs its files in parallel (measured below, in the lane's status file).
