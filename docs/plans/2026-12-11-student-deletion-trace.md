# Per-student deletion: what is left behind

**Date:** 2026-12-11, on the spine's `f2d40398d`.
**For:** the lead. Gap 6 of `docs/commercial/2026-12-11-site-claims-ledger.md` (claim P9: "a student's records can be deleted when the district asks"). Measured, not fixed: no product code is changed.
**Pinned by:** `tests/integration/studentDeletion/studentDeletion.test.mjs` (`npm run test:student-deletion:emulator`, a step of `full-platform-suite.yml`).

## How it was measured

1. **Where the code writes about one student.**
   - Every collection the tenancy inventory lists for a district (147, `tests/platform/tenancy/tenancyInventory.mjs`) was read against the code that writes it.
   - For each one the survey recorded:
     - whether it holds data about one student, and how that student is referenced (document id, field, array, map key, district number, Live Challenge player key);
     - what personal data it stores;
     - its writer, by file and line.
   - **105 collections hold data about one student.**
2. **A made-up student who used everything.**
   - The student is "Quillon Vantress", id `zz-probe-7731`, with a district number, a linked Google account and a Live Challenge player key. Each value is a token that can be searched for.
   - One document per collection, 104 in all, in the shape its writer gives it (`tests/integration/studentDeletion/studentDeletionSeed.json`). The 105th, a Class Points idempotency key, is a hash the deletion finds through the student's transactions; a made-up hash would only measure the seed.
   - This covers assignments, My Math Path, a test cycle, Live Challenge, rewards and late passes, supports and accommodations, a family message, a parent contact, a TEAMS notice, a Classroom link, discipline, an account merge and the audit log.
   - Also seeded: a sign-in account (`student:ZZ-PROBE-7731`) and a linked Google sign-in.
3. **The real deletion.**
   - `permanentlyDeleteStudent` (`functions/accountsFunctions.js:2659`) was run as the root administrator, from the real functions, in the Firestore and Auth emulators.
   - Then the whole database, every Auth account and every line the functions logged during the run were searched for any of the tokens.

## What the deletion does well

- **Both sign-in accounts are gone.**
  - The `student:` account is deleted, and its refresh tokens revoked.
  - The linked Google sign-in is deleted too, unless it belongs to a teacher.
- **Of the 104 seeded documents, 66 are deleted, 6 are kept with the student taken out, and 32 are left still naming the student.** The deleted ones include:
  - the roster row with every subcollection under it (work, responses, scratchpads, supports, evidence);
  - credentials, aliases, the directory and the throttle;
  - Path, mastery, retention, CCMR, presence and help;
  - Class Points and rewards;
  - the Live Challenge invites, memberships and summaries;
  - the exam sessions with their items, checkpoints, drafts and receipts;
  - Ask my teacher, Spotlight, supports and session summaries.
- **Six shared documents are kept, with the student taken out:**
  - the assignment (overrides, excused, reopened, DOL grants);
  - its override archive;
  - the Live Challenge match result, its report and its private rounds;
  - the messaging test settings.
- **The deletion's own audit entry names nobody.** It holds a 16-character hash receipt, not the id.
- **The functions logged nothing that names the student** during the deletion.

## What is left: 32 collections, ranked by how identifying

"Name" means the student's name, with what they did. "Record" means the student id with their work, grades, conduct or plans. "Id" means the id or district number in a list, map or queue.

| # | Collection | What is left (field) | Rank | Smallest fix |
|---|---|---|---|---|
| 1 | `parentContactLogs` | `studentName`, `studentId`, and `notes` that can hold the whole message sent to the family | **name** | Add `parentContactLogs` to `STUDENT_QUERY_COLLECTIONS` (`functions/lib/admin.js:5`); it has a `studentId` field. *District records rule may require keeping it: the district's call, written into its agreement.* |
| 2 | `familyMessages` | `studentName`, `sisStudentId`, `studentId`, and the message body | **name** | Add `familyMessages` to `STUDENT_QUERY_COLLECTIONS`. |
| 3 | `teamsNoticeJobs` | `students[]` with `name`, `sis`, `average`, and the notice body | **name** | A scrub, as `removeStudentFromAssignmentDocuments` does: drop the student's entry from `students[]` and `recipients[]`, and delete the job if it was the only one. |
| 4 | `gradeTransferSnapshots` | `rows[].studentId`, `rows[].sisStudentId`, `withheld[].name` | **name** | Scrub the student's rows and withheld entries. |
| 5 | `studentAccountMerges` | `nameCarried` (first, last and display name), `keepStudentId`, `retireStudentId`, `previousKeepSisStudentId` | **name** | Recursively delete merges where `keepStudentId` or `retireStudentId` is the student. |
| 6 | `adminAuditLog` | `target` = the student id; `details.previous` and `details.next` names (`student_name_set`); `details.sisStudentId` | **name** | Keep each event, but replace `target` with the deletion receipt and drop names and district numbers from `details`, for entries whose target is the student (or `<id>__<assignment>`). |
| 7 | `liveChallengeRooms/{room}/standings` | `top[]` rows with `alias` and `playerKey` | **name** (when the room showed first names or full names) | Read the student's `playerKey` from `liveChallengePrivate/{room}/players/{id}` before deleting it, and scrub the rows with that key, as the private rounds are scrubbed already. |
| 8 | `liveChallengeRooms/{room}/rounds` | `standings[]` and `standingsAfterRound[]` with `alias` and `playerKey` | **name** (same) | The same scrub. |
| 9 | `liveChallengeRooms/{room}/hostRounds` | the same, plus per-player round results | **name** (same) | The same scrub. |
| 10 | `classes/{class}/classPointAnnouncements` | `publicStudentLabel` ("Quillon V.") | **name** | Delete the announcements whose `awardTransactionId` is one of the student's transactions, read before they are deleted. |
| 11 | `disciplineIncidents` | `studentId`, the violation and its detail | **record** | Add to `STUDENT_QUERY_COLLECTIONS`. *Possibly a record the district must keep: its call.* |
| 12 | `testCycleRecords` | `studentId`, grades, history | **record** | Add to `STUDENT_QUERY_COLLECTIONS`. |
| 13 | `testCycleCorrectionPlans` | `studentId`, and reflections the student wrote | **record** | Add to `STUDENT_QUERY_COLLECTIONS`. |
| 14 | `testCycleRetestPlans` | `studentId`, the plan | **record** | Add to `STUDENT_QUERY_COLLECTIONS`. |
| 15 | `teamsSyncClasses/{class}/gradebook` | the district number with grades (in `copy`) | **record** | Scrub by the student's `sisStudentId`, read from the roster row before it is deleted. |
| 16 | `teamsSyncClasses/{class}/reportCard` | the district number with report card grades | **record** | The same. |
| 17 | `teamsSyncClasses/{class}/mirror` | `studentId` and the district number with grades | **record** | The same. |
| 18 | `teamsSyncLedger` | `entry.cells` keyed by the district number, with grades | **record** | The same. |
| 19 | `studentAccountMerges/{merge}/parts` | a JSON copy of the overwritten roster fields | **record** | Goes with 5 (deleted recursively). |
| 20 | `weeklyPathGoalSnapshots` | `studentId` (and in the document id), the week's goal | **record** | Add to `STUDENT_QUERY_COLLECTIONS`. |
| 21 | `latePassUses` | `studentId`, the assignment and the credit | **record** | Add to `STUDENT_QUERY_COLLECTIONS`. |
| 22 | `testCycleOperations` | `targetStudentIds[]`, `results.{id}` | id | Scrub the id from the array and the map. |
| 23 | `testCycleAnswerReleases` | `coveredKeys[]` entries `id#attempt` | id | Scrub the entries. |
| 24 | `teamsSyncClasses/{class}` | `passRaised.*.{id}`, `makeupRaised.*.{id}`, `sendRequests[]`, `lastStep.exceptions[]` | id | Scrub. |
| 25 | `teamsSyncTargets` | `rows[]`, `withheld[]`, `excused[]`, `unresolved[]` with `studentId`, `sisStudentId` and the grade | id | Scrub. |
| 26 | `weeklyPathClassroomSyncs` | `publishedByStudentId.{id}` with points | id | Scrub the map entry. |
| 27 | `classroomPushQueue` | `studentId` (and in the document id) | id | Add to `STUDENT_QUERY_COLLECTIONS`. |
| 28 | `classroomGradeCheckpointState` | `pendingStudentDueAt.{id}`, `pendingStudentFinalAt.{id}` | id | Scrub the map entries. |
| 29 | `classroomSectionGradeCheckpointState` | the same | id | The same. |
| 30 | `disciplineSettings` | `principalReports[].studentIds[]` and `students[]` | id | Scrub. |
| 31 | `districts/{id}/status/familyMessaging` | `testDistrictIds[]` (the district number, in test mode) | id | Scrub the district number. |
| 32 | `outsideIds` | `record.id` = the student, `outsideId` = the district's number | id | Delete where `record.id` is the student. Nothing writes this yet (`functions/lib/outsideIdStore.js:188` is loaded by nothing and switched off). Fix it before it ships. |

**One shape of fix covers most of them.** Rows 1, 2, 11 to 14, 20, 21 and 27 have a `studentId` field: each is one line in `STUDENT_QUERY_COLLECTIONS`.

Before the roster row is deleted, a second step would read the student's `sisStudentId` and Live Challenge `playerKey`s. It would then scrub the shared documents (rows 3, 4, 7 to 10, 15 to 18, 22 to 26 and 28 to 31), as `removeStudentFromAssignmentDocuments` already does for assignments.

## Left outside Firestore, which this deletion cannot reach

| Where | What | Ranked | What to say or do |
|---|---|---|---|
| Google Cloud Logging | Log lines written before the deletion that print the student id. Retained for the project's log retention (30 days by default). | id | Print a hash instead. The lines that print one: `functions/gradingFunctions.js:1138`, `:1140`, `:1361`, `:1572`; `functions/mathPathFunctions.js:3558`; `functions/classroomFunctions.js:3837`, `:3846`; `functions/testCycleFunctions.js:137`, `:5048`, `:5661`, `:5677`; `functions/accountsFunctions.js:986`, `:3648`, `:3658`. |
| Google Classroom | Grades passed back, and the roster | name | Deleted in Classroom by the district. |
| Frontline TEAMS and SchoolStatus | Grades, report cards, notices and family messages entered through the extension | name | Deleted there by the district. |
| The district's Google Form | District number, first and last name, period and violation, posted by the server (`functions/lib/disciplineFormBatch.js:205-214`) | name | The district's form; deleted there. |
| Firestore backups and point-in-time recovery | Everything, until the backup expires | name | Say how long backups are kept. |
| School devices | Records the browser read (the Firestore IndexedDB cache, `src/firebase.js:11-16`); downloaded grade files and reports | name | Not reachable. Clear on sign-out, or say so. |
| An operator's disk | District exports, journals and certificates | name | Covered by the operator tools audit (findings 10 and 11). |
| Firebase Storage | Nothing per student. The only path written is `classroomResources/{teacherUid}/{assignmentId}/…` (`functions/classroomFunctions.js:1115`). | — | Nothing to do. |

## Who can run it

Only the single root administrator account (`requireRootAdmin`, `functions/accountsFunctions.js:2660`). The district cannot run it, and no teacher can.

## What the site may say today

"When the district asks, MathMaster deletes a student's account, sign-in and learning records (work, grades, Path, supports, Live Challenge, rewards). Some records are kept until we finish removing them: parent contact and family message logs, conduct records, test cycle records, gradebook-sync copies and audit entries. Records in your other systems (Google Classroom, your gradebook, your messaging system, your Google Form) are deleted there."

Or fix rows 1 to 32 first, and say only the first sentence.
