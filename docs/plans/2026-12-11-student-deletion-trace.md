# Per-student deletion: what is left behind

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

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
| 33 | `districts/{id}/pilots/{pilot}/members/current` | `classes.{classId}.{studentId}` (the week the student has been in the class since) and `everIncluded` | id | **Done:** the deletion's stage `pilotMembers`, right after the mark, removes the id from every pilot's rolling record of the student's district (`forgetStudent`, `functions/lib/pilotSnapshotStore.js`), alone and in the batch. After the mark, never before (pilot report design, section 16); `tests/integration/studentDeletion` fails if it is missing or moved before the mark. The pilot weeks and the pilot record hold no student (D8). |

**One shape of fix covers most of them.** Rows 1, 2, 11 to 14, 20, 21 and 27 have a `studentId` field: each is one line in `STUDENT_QUERY_COLLECTIONS`.

Before the roster row is deleted, a second step would read the student's `sisStudentId` and Live Challenge `playerKey`s. It would then scrub the shared documents (rows 3, 4, 7 to 10, 15 to 18, 22 to 26 and 28 to 31), as `removeStudentFromAssignmentDocuments` already does for assignments.

## The 32, grouped for the owner's decision

The lead put retention to the owner on 2026-12-11. These four groups are prepared so that either answer is cheap. Sizes are measured against `functions/accountsFunctions.js` and `functions/lib/admin.js` on `f2d40398d`. No product code is changed until the owner answers.

### The owner's answer (2026-12-12, decision 60), and what is built

The owner's rule: delete (i), scrub (ii), keep (iii) unless the district asks and delete it when the contract ends, and say (iv) plainly.

| Group | State on `claude/lane-rostering-designs` | Checked by |
|---|---|---|
| (i) delete, 14 | **Built, 13 of 14.** Six names added to `STUDENT_QUERY_COLLECTIONS`; `functions/lib/studentOwnWorkErasure.js` removes the student's entries from seven shared records, in place, and leaves every classmate's entry as it was. The fourteenth, `outsideIds`, waits by the lead's decision O8 (`docs/plans/2026-12-10-outside-ids-lookup-design.md`): nothing writes it yet, only its store may name it (O4), and its lifecycle test turns red the day a writer lands, until this deletion handles it. | `tests/integration/studentDeletion`: the 13 are gone, `outsideIds` is pinned as a leftover, a classmate's entries are unchanged field for field; 8 of 8 mutations go red. |
| (ii) scrub, 12 | **Built, as the lead decided (anonymise in place where a shown number counts the student; remove elsewhere).** `functions/lib/studentSharedRecordScrub.js`. *Anonymised:* Live Challenge class rounds, host rounds and the standings snapshot keep the row's rank, position and points under "A deleted student" and a placeholder key (the snapshot's digest is recomputed); grade-export snapshots keep a placeholder row with no grade; TEAMS notice jobs keep a placeholder student, lose the student's district number from the send confirmation and any reason that names them, and a job not sent yet is cancelled as a teacher would cancel it; principal reports keep "covered N students" with a placeholder. *Removed:* the TEAMS sync class record's pass and make-up entries, send requests and exceptions; the gradebook, report-card and mirror copies are rewritten without the student's row; family-messaging test lists. The placeholder id is random per deletion, never the receipt. *Readers:* "Send again" drops a placeholder (refused when no one else is left), "Marked sent" logs no contact for one, "Download again" writes no line for one. *Class-point announcements* were already deleted by the class-points cleanup: the leftover was the seed's mismatched transaction id. | The suite: nothing in these records names the student; every list keeps its length; a classmate's entry is unchanged field for field; a placeholder holds no grade (in a standings table, only the numbers shown, unchanged); the unsent notice is cancelled. 19 emulator mutations go red (a player key dropped from every source the deletion reads it from; one source alone is covered by the others); the 20th, a table row keeping every field, cannot be seen with today's writers (they write only shown fields) and is pinned by `tests/platform/studentSharedRecordScrub.test.mjs` instead; 6 of 6 unit mutations go red. |
| (iii) keep, 6 | **Built.** Kept by default and counted in the deletion receipt (`keptRecords`), so the receipt never reads as complete. The district can ask for them to go: the same deletion with `deleteKeptRecords: true` and the typed confirmation `DELETE THE KEPT RECORDS OF <id>` deletes the five collections and turns each audit entry into a receipt with no student id. (Since 2026-12-23 the audit entries name no deleted student either way.) No new callable. At contract end, all six are `district` in the tenancy inventory, so the district purge deletes them (records with no district stamp need the backfill first). | The suite: kept by default and counted; refused with a wrong confirmation, writing nothing; gone with it. 6 of 6 mutations go red. |
| (iv) outside the database | **Written down.** The data map (`docs/commercial/data-map.md`, "When one student is deleted") lists what is deleted, what is kept and why, and what MathMaster cannot reach. | `tests/platform/districtDataMap.test.mjs` |

**Guardian contact.** No writer of the class's shared records, or of any record seeded here, stores a guardian's email or phone: MathMaster has no such field, and families are reached through the district's own systems (TEAMS, SchoolStatus). So the suite has no guardian contact to look for.

**The deletion receipt is random (the lead's decision, 2026-12-12).** It was the first 16 hex digits of a SHA-256 of the student's id key (`functions/accountsFunctions.js`, `permanentlyDeleteStudent`), so anyone holding a student's id (for many students, their district number) could recompute it and tie `deleted-student:<receipt>` back to the child. It is now 8 random bytes, made once per deletion, and nothing derived from the id is kept. The suite checks it: the same student deleted in two fresh worlds gets two receipts, and no SHA-256, SHA-1 or MD5 digest of the id (in any of its forms) is anywhere in the database (a hashed receipt: 3 tests red; a fixed one: 1 red).

*Receipts written before this change can be recomputed from a student id.* Where they can already exist in production, if a permanent deletion was ever run there (nothing is run to fix them; for the owner):

| Where | What holds the old receipt |
|---|---|
| `adminAuditLog`, entries with action `student_permanently_deleted` | `target`: `deleted-student:<receipt>` |
| `assignments/{id}`, `dol.recoveryAudit[]` | an entry's `studentIds`, the keys of its per-student maps, and the student part of its `id` (`planStudentRemovalFromAssignment`, `functions/shared/assignmentPrivacy.mjs`) |
| `assignmentOverrideArchives/{id}` | `recoveryAuditStudentEntries[]`: ids, the student part of an entry's `id`, and the keys of `previous`/`next` `extraAttemptsByStudent` (`scrubStudentFromArchive`, `functions/shared/studentAssignmentOverrides.mjs`) |

The group-2 placeholders and the group-3 audit redaction were never in production: they were built with the random receipt (group 2 uses its own random id).

A new store of student ids (the pilot snapshot store, a new log) cannot slip past the suite: `tests/platform/studentDeletionCoverage.test.mjs` makes every district collection of the tenancy inventory either seeded in the suite or listed with why it holds nothing about one student. 4 of 4 mutations go red.

**The sentence for the district** (group iv), as the data map gives it: "MathMaster has deleted this student's account and records. Copies held in your other systems (Google Classroom, your gradebook, your messaging system, your conduct form) are deleted there; MathMaster's backups and logs expire on their own schedule."

### (i) The student's own work, and what it produced: delete (14)

Nothing here is a record about the student for anyone else. It is their work, or state derived from it. The only question is mechanism.

| Collection | Change | Size |
|---|---|---|
| `testCycleRecords`, `testCycleCorrectionPlans`, `testCycleRetestPlans`, `weeklyPathGoalSnapshots`, `latePassUses`, `classroomPushQueue` | Each has a `studentId` field: add the six names to `STUDENT_QUERY_COLLECTIONS` (`functions/lib/admin.js:5`). | 6 lines |
| `outsideIds` | Query `record.kind == 'student' && record.id == studentId`, and recursive delete. Nothing writes it yet: land this before it ships. | about 6 lines |
| `classroomGradeCheckpointState`, `classroomSectionGradeCheckpointState` | Remove the entries keyed by the student: `where(new FieldPath('pendingStudentDueAt', id), '!=', null)` and the same for `pendingStudentFinalAt`, then `FieldValue.delete()` on both. | about 15 lines |
| `weeklyPathClassroomSyncs` | The same, on `publishedByStudentId.{id}`. | about 8 lines |
| `testCycleOperations` | `where('targetStudentIds', 'array-contains', id)`, then `arrayRemove(id)` and `FieldValue.delete()` on `results.{id}`. | about 10 lines |
| `testCycleAnswerReleases` | For each assignment of the student's test-cycle records (read before they are deleted), remove the `coveredKeys` that start with `id#`. | about 15 lines |
| `teamsSyncTargets`, `teamsSyncLedger` | For each of the student's classes (read from the roster row first), remove the rows carrying the student id or district number, and the ledger cells keyed by the district number. | about 30 lines |

**Group total:** 6 list lines, and one helper of about 85 lines that runs before the roster row is deleted, with an emulator case each in `tests/integration/studentDeletion` (LEFTOVERS shrinks by 14).

### (ii) Shared documents where the student is one entry among others: scrub, do not delete (12)

Each document belongs to a class, a room or a teacher, and stays. Only the student's entry goes.

| Collection | Change | Size |
|---|---|---|
| `liveChallengeRooms/{room}/standings`, `/rounds`, `/hostRounds` | In `deleteStudentLiveChallengeFootprint`, collect the student's `playerKey`s from `liveChallengePrivate/{room}/players/{id}` before they are deleted. Drop the rows carrying those keys, as the private rounds are scrubbed today. | about 30 lines |
| `classes/{class}/classPointAnnouncements` | In `deleteStudentClassPointsFootprint`, collect the student's transaction ids before they are deleted, then delete the announcements whose `awardTransactionId` is one of them (`classPointAnnouncementsGroup`, in batches of 30). | about 15 lines |
| `teamsSyncClasses/{class}`, and its `gradebook`, `reportCard` and `mirror` | For each of the student's classes: delete `passRaised.*.{id}` and `makeupRaised.*.{id}`, and the `sendRequests` and `lastStep.exceptions` entries. Rewrite each JSON `copy`/`mirror` without the rows for the student's district number or id. | about 50 lines |
| `gradeTransferSnapshots` | For the student's classes: remove `rows[]` and `withheld[]` entries with the student id. | about 15 lines |
| `teamsNoticeJobs` | `where('recipients', 'array-contains', id)`, plus the jobs of the student's sections: drop the `students[]` entry, and delete a job left with no student. | about 20 lines |
| `disciplineSettings/{teacher}` | Read the teacher from the roster row; remove the student from `principalReports[].studentIds` and `students[]`. | about 10 lines |
| `districts/{id}/status/familyMessaging` | Remove the student's district number from `testDistrictIds`. | about 5 lines |

**Group total:** about 145 lines in the two existing footprint helpers and one new scrub helper, with an emulator case each (LEFTOVERS shrinks by 12).

### (iii) Records about the student that a district may be required to keep (6)

The owner's decision, per district, written into the agreement. Either answer is one small change.

| Collection | If the district wants them deleted | If the district must keep them |
|---|---|---|
| `parentContactLogs`, `familyMessages`, `disciplineIncidents` | Add the three to `STUDENT_QUERY_COLLECTIONS` (3 lines). | Leave them. The deletion's result and receipt then list them as kept, by count (about 10 lines), so the receipt never reads as complete. |
| `studentAccountMerges`, and its `parts` | Two queries, `keepStudentId ==` and `retireStudentId ==`, with recursive delete (about 8 lines). | The same as above. |
| `adminAuditLog` | Keep each event; replace `target` with the deletion receipt and remove names and district numbers from `details`, for entries whose target is the student or `<id>__<assignment>` (about 20 lines). | Keep them whole, and list them as kept. |

A possible middle answer, also the owner's: keep the record but redact it. Names out, id replaced by the receipt. That is about 20 lines per collection, and it keeps "what happened" without "to whom".

### (iv) Outside the database: what MathMaster can reach at all

| Where | Reachable by MathMaster? | What can be done |
|---|---|---|
| Cloud Logging: the 14 lines that print a student id (listed below) | **Only going forward.** Single log entries cannot be deleted; they expire with the log bucket's retention (30 days by default). | Print a short hash instead of the id: 14 one-line changes. After that, deletion leaves nothing new in the logs, and old lines age out. |
| Google Classroom | **No.** The roster and grades belong to the district's Google Workspace. MathMaster only patches grades through a teacher's permission. | The district deletes in Classroom. Say so. |
| Frontline TEAMS, SchoolStatus | **No.** Values were typed into the teacher's own signed-in tab by the extension; the server never holds a session there. | The district deletes there. Say so. |
| The district's Google Form | **No.** The server only posts responses (`functions/lib/disciplineFormBatch.js:205-214`). | The form's owner deletes the responses. Say so. |
| Firestore backups and point-in-time recovery | **No, not selectively.** A backup is restored whole or not at all. | State the backup and recovery retention. A restore after a deletion would bring the student back: the runbook must re-run the deletion after any restore. |
| School devices (the Firestore IndexedDB cache, downloaded files) | **Only when that browser opens MathMaster again.** | Clear the local cache on sign-out (`terminate` plus `clearIndexedDbPersistence`, about 10 lines in the client). Downloaded files cannot be reached. |
| An operator's disk (exports, journals) | **Only by the operator.** | Covered by the operator tools' 0600 files and the runbook. |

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

## Run again after a failure (retry safety), 2026-12-12

The owner expects to run this deletion for every current student over the break, so a run that fails part-way must be finishable by running it again. Read step by step at `dd3b1179d` (`permanentlyDeleteStudent`, `functions/accountsFunctions.js`), asking for each step: does it depend on something an earlier step deletes, and is it safe to run twice?

| # | Finding | Evidence | Smallest fix |
|---|---|---|---|
| D1 | **HIGH. A retry is refused once the identity records are gone.** The gate at the top answers `not-found` when the roster row, the directory entries and the aliases are all missing. Those are deleted in the middle, before the per-student collections, the kept records and the audit entry. A failure in that late stretch leaves the rest undeletable from the callable, with no audit entry. | `docs/plans/2026-12-11-student-deletion-trace/retry-after-identity-deleted.scratch.test.mjs.txt`, in the emulators: the student seeded without those three records (what such a failure leaves); the retry answered `REFUSED: not-found`; `testCycleRecords`, `latePassUses` and `studentResponseCheckpoints` still named the student; 0 deletion audit entries. | Write the deletion's own progress record first (the targets, the steps done, the first receipt), and let the gate pass while it exists; or delete the identity records last, just before the audit entry. |
| D2 | **Same class as the fault the lead fixed on the spine.** The group-2 Live Challenge anonymisation gets its rooms and player keys from what the footprint step deletes (the invite, the match results). A retry after that step would skip the class's rounds and standings. | Reading. | The lead's fix (targets written on the roster row and read back) covers it if it keeps the rooms and the player keys; a suite case once it lands. |
| D3 | Groups 1 and 2 read the district number and the names from the roster row: safe only because both run before the row is deleted. | Reading. | Keep them in the progress record of D1. |
| D4 | The receipt and the placeholder id are random per run: a retry writes a new receipt, and placeholders of the failed run keep the old one, with no audit entry naming it. No privacy cost. | Reading. | Keep the first run's receipt in the progress record. |

Every other step is safe twice: query-driven deletes, transactions, a missing sign-in account ignored, scrubs that skip rows already anonymised.

**Cost per student.** Some steps read whole collections for each student: `teamsSyncTargets` and `teamsSyncLedger` (group 1); `gradeTransferSnapshots`, `teamsNoticeJobs`, `disciplineSettings`, `teamsSyncClasses` with its `gradebook`, `reportCard` and `mirror` copies, and `districts/*/status` (group 2). Reads per student are about the sum of those collections' sizes plus the per-student queries, so deleting N students reads them N times. For a purge of every student: narrow the scans to the student's classes (kept in the progress record), or a batch mode that scans each collection once for a set of students.

**A dry run.** There is none. `dryRun: true` could run every finder and return the counts per collection (deleted, anonymised, kept) and write nothing; the three modules already have their finders.

### Built, as the lead decided (2026-12-12)

| | What | Proven by |
|---|---|---|
| D1 | **The identity records go last** (the roster row the very last), after the per-student collections, the kept records and the audit entry, so the gate still finds the student and a stopped deletion is finished by running it again. Presence is now deleted while the roster row stands, so the presence archive also refuses a row marked for deletion. | The suite's case that fails a first run at the per-student collections (red on the old order); `tests/platform/deletedStudentResidue.test.mjs` (red without the archive guard). |
| D2 | The lead's fix (`515a4b949`): the Live Challenge rooms and player keys are written on the roster row first and read back. | The lead's suite case. |
| D3, D4 | **One receipt per deletion,** made once and kept on the roster row with the mark: a second run reads it back, the shared-record placeholders use it, and the audit entry is written once (a second run finds it by its receipt). | The case that fails a first run after its audit entry (red before); every run is checked for one receipt. |
| (c) | **Every stage, generated.** The deletion names its sixteen stages (`pilotMembers`, right after the mark, since 2026-12-13) (`functions/lib/studentDeletionStages.js`); the suite fails a first run just before each in turn, runs it again and holds it to every check a single run is held to, and proves a run passes through exactly those stages in order. | 16 generated cases; mutations caught: no receipt read-back (6 red), no Live Challenge targets read-back (5), the roster row deleted early (4), two stages out of order (1). |
| Dry run | `dryRun: true` on the same callable (root only): every finder runs, every database write is recorded instead of made (`functions/lib/dryRunWrites.js`), no sign-in account is deleted, and the answer is what would be deleted and rewritten, by collection, and what would be kept. | The database and the accounts are unchanged, and a real deletion then does exactly what the dry run said; mutations caught: writes let through, accounts deleted, recursive deletes not counted. |
| Batch | `permanentlyDeleteStudents` (`functions/lib/studentDeletionBatch.js`), the callable's own runner for a set of students: the collections that can only be read whole are read once. Nothing calls it yet; the operator tool that runs it for a fresh start comes after, with the owner's yes at the time. | Three students made from the seed (one teacher, one district) deleted one at a time and then as a batch: the same database, the same result for each, their own receipts; each whole collection read three times against once. Mutations caught: scans per student, only the first student counted, one receipt for all. |

**Reads per student.** With S students in one batch, Q a student's own queries (a few dozen, each answered from an index) and W the sum of the collections that can only be read whole (`teamsSyncTargets`, `teamsSyncLedger`, `gradeTransferSnapshots`, `teamsNoticeJobs`, `disciplineSettings`, `teamsSyncClasses` with its `gradebook`, `reportCard` and `mirror` copies, and `districts` with their `status` documents): one at a time, Q + W per student; in a batch, Q + W / S per student.

### What the scratch rehearsal found (2026-12-23)

The deletion left some Live Challenge and sync records behind: it cleaned the game a student was last in, and found some records by a list that not every one of them carries. It now goes through every game once for the students being deleted, and through the sync records and the reconcile and audit records that name a student inside a list. An audit entry is kept, always without the student, in the app and in the purge alike: one that lists several students loses only the ones deleted, and one about the student alone also loses their name, address and district number. The public copies of a game keep a placeholder row, so the class's numbers still add up. A row that no record ties to a student is left as it is, and the purge counts it. One student deleted from the app and a purge run the same code. `--verify` matches whole ids, and also looks for addresses, district numbers and game player keys; a document with only a student's name is listed for a person to look at. Why each part: `docs/plans/switch-ledger/notes/student-deletion-leftovers.md`.

### A real run counts as its dry run does (2026-12-13)

**Asked for by** the lead, for the audit's P3: the purge's "the receipt equals the dry run" could not be literal. A dry run counted by collection (`wouldDelete`, `wouldRewrite`), and a real run by the deletion's own labels (`gradesWithSubcollections`, the `…Scrubbed` and `…Anonymised` counts).

**What changed.**
- **A real run is counted too.** `functions/lib/dryRunWrites.js` gains a count mode, `recordWhileWriting`, used only by a real deletion:
  - every write is made as before, and recorded once it is made;
  - a delete is recorded only when its document was there;
  - a transaction is counted from its last attempt, once it has committed;
  - the library's own work under a wrapped method (a document's write is a batch, a recursive delete is a bulk writer) runs outside the count.
- **Both runs give one shape.** `permanentlyDeleteStudent` gives `byCollection: { deleted, rewritten }`, each document once, in a real run and a dry run alike. The old labels (`deletedRecords`) and `wouldDelete`/`wouldRewrite` are kept.
- **The batch gives it as `byCollection`, beside `totals`** (whose shape the purge adds up group by group, so it is left as it was), each document once across the batch: a shared document rewritten for three students is one rewrite.
  - It is not split per student, because the shared phase is one run for every student.
  - A caller's own `onStudentDone` work is not counted.
- **The cost:** a real run reads each document it deletes once more, and a recursive delete lists what it deletes first, as a dry run does.
- **Nothing visible changes.** The admin screen does not read the answer's counts (`src/SignInAccess.jsx`).

**Proven by** four suite cases: one student and a batch of three, each with kept records kept and deleted. In each:
- the real run's `byCollection` equals its dry run's;
- both equal what is gone, changed or new in the database afterwards, by collection.

**Mutations** (`student-deletion-trace/counts-by-collection/mutate.out.txt`, run by `mutate.mjs.txt`). Ten were caught:
- **all four new cases red:**
  - the change taken out (red first);
  - a delete counted whether or not its document was there;
  - a recursive delete not counted;
  - a transaction's writes not counted;
  - a document's own write not counted;
  - a write batch not counted at commit;
- **the two batch cases red:**
  - the batch's dry totals summed per student;
  - the caller's `onStudentDone` counted;
- **the dry-run case red:** a count taken for a dry run, so no sign-in account is deleted;
- **the two single-student cases red:** the dry run's `byCollection` left out.

**Two survive, with why:**
- **The library's own work counted too.** It gives the same counts, because each document is counted once; only the reads double.
- **A transaction counted from every attempt.** Only a retried transaction would show it, and the suite has none: the emulator gives one attempt without contention.

### The status scrub as a collection group: a review (2026-12-13)

**What was reviewed.** The connectors lane's `1466a313d` (at `5c00c1ecc`). `removeFromDistrictStatus` now reads `collectionGroup("status")` instead of listing `districts/`, which closes the break rehearsal's KG3 case: a district with status copies but no record document.

**Verdict: not as it is.** It closes KG3, but it widens a cross-district fault. The probe is `status-scrub-5c00c1ecc/zzkg3.test.mjs.txt`, its output `kg3probe.out.txt`.

| | Finding | Measured |
|---|---|---|
| K1 | **A status copy that does not name the student is changed.** The scrub matches `{ studentId, districtNumber }`. `testDistrictIds` holds district student numbers, which are unique only within a district. The old code did the same to every district with a record document; the collection group extends it to every district. | District A's student 1001 deleted: A's list `["1001","2002"]` became `["2002"]`, as it should. District B's list `["1001","3003"]` became `["3003"]`, but that 1001 is B's own student. B's family-messaging test list changed silently (it fails closed). |
| K2 | **"status" matches more than a district's copies.** Nothing writes another `status` subcollection today (code, both rules files and the plans, searched), so this is latent. The count overstates. | `pilots/p1/status/current` was scrubbed too; `districtStatusScrubbed` counted 3 for one real scrub. |

**Index.** None is needed: an unfiltered collection-group read orders by the document name. A later filter on the group (`array-contains-any` on `testDistrictIds`) would need a collection-group field index, which the emulator would not flag.

**Reads.** Every status copy of every district, about three per district, once per batch. Trivial, and fewer than before.

**Recommended instead:**
- **Read each student's own district's copies directly:** `districts/{district}/status`, where the district is the roster row's, or the default one when the row is unstamped.
- **What that buys:**
  - a direct path read lists nothing, so it still finds a district with no record document (KG3);
  - it never reads another district's copies;
  - it needs no index;
  - it costs three reads per distinct district in the batch.
- **Tests:**
  - A's student deleted, and B's list keeps its own 1001;
  - a status document outside `districts/` untouched;
  - the KG3 case still scrubbed.

### The status copies by the student's own district: the fix (2026-12-13)

**Asked for by** the lead, after the review above. The fix is three commits: `2bc4e07c9`, `4ef222fce` and `e3a447f44`.

**What changed.**
- **The district copies, read by path.** `districts/{district}/status` is read for each student's own district: the roster row's, or the default district when the row carries none. It replaces the collection group of `5c00c1ecc`.
  - Another district's list is never read, and its own student's number stays.
  - A district with no record document is still found (KG3).
  - Nothing else called "status" is read.
- **The shared `disciplineStatus/*` copies.** Nothing scrubbed them before; the seed's copy named no student, so the suite did not see it. They are singletons with no district, read for the default district while `readDistrictSettings` is off. So they are scrubbed for the default district's students only, counted as `disciplineStatusScrubbed`. With today's one district, every student is the default district's.
- **The batch answer.** `byCollection` now sits beside the batch's `totals`, not inside them. The purge adds `totals` up group by group, and the new key had broken its receipt check: the purge suite's case 6 and the break rehearsal's KG5 check, both red once the spine's purge was merged.

**Proven by** three suite cases, each red first:
- a row with no district;
- a row stamped for another district;
- a batch of one student from each district.

In each: the student's own copies lose their number and id, the other district's list keeps its own, the shared copies change only for the default district, a status document outside `districts/` is untouched, and the counts are the real scrubs. The whole deletion suite, the purge suite (6) and the break rehearsal (21, its KG3 pin included) pass.

**Mutations** (`status-by-district/`, the first run and the re-run after the batch case was added). All ten are caught:
- **the old reads:** back to the collection group; back to listing `districts/`;
- **the wrong students:** every student taken as the default district's; each district's copies scrubbed for every student; the shared copies scrubbed for every student;
- **missing work:** the shared copies not scrubbed (the first commit alone); the student's id left in;
- **the wrong counts:** a count per copy read;
- **the batch answer:** `byCollection` put back inside `totals`.

The re-run caught the three the first run missed (each district for every student, the shared copies for every student, a count per copy read) once the batch case and a second copy were added.

### An expected scope for the batch, and a search for traces (2026-12-13)

**Asked for by** the connectors lane, approved by the lead. Both are for the purge.

- **`expectedScope`** (`1b71d93ba`). `permanentlyDeleteStudents({ ..., expectedScope: { district, noDistrictIsThisDistrict, classId } })` reads each roster row before anything is written.
  - **Refused:** a student whose row now names another district, or none while `noDistrictIsThisDistrict` is false, or another class. They come back `{ status: "outOfScope", reason }`, with nothing written for them, in a dry run and a real one.
  - **Not refused:** a student with no row, because the row is deleted last.
  - **Absent:** nothing more is read.
  - **It backs up** the purge's own resume check, the audit's P1′.
- **`findStudentTraces`** (`b74521fa0`, `functions/lib/studentTraces.js`, loaded by nothing). It is this suite's own search, as a library for the purge's `--verify` step:
  - it walks every document, subcollections and documents under a missing parent included;
  - it leaves out the kept records unless asked;
  - it refuses a trace shorter than 4 characters;
  - it reads every document once and writes nothing.

**Proven by** four suite cases:
- the scope in a real run and a dry run: district, class and "no district" refusals, and a student with no row;
- a malformed scope;
- the search, against the suite's own search before and after a deletion that deletes the kept records too;
- the search's refusals.

**Mutations** (`scope-and-traces/`). All 11 are caught:
- **the scope:** ignored; "no district" never refused; the class not checked; a refused student still sent; a student with no row refused; a malformed scope let through;
- **the search:** the kept records reported though not asked; subcollections not walked; a missing parent missed; matched with case; short traces allowed.

## Who can run it

Only the single root administrator account (`requireRootAdmin`, `functions/accountsFunctions.js:2660`). The district cannot run it, and no teacher can.

## What the site may say today

"When the district asks, MathMaster deletes a student's account, sign-in, learning records and the work they produced, and takes them out of the class's shared records (where a class total counts them, it stays as "A deleted student"). Parent contact and family message logs, conduct records and audit entries are kept unless the district asks for them to go too, and are deleted when the district's agreement ends. Records in your other systems (Google Classroom, your gradebook, your messaging system, your Google Form) are deleted there."

One leftover stays pinned: the outside-ids lookup, which nothing writes yet (O8 of the outside-ids design).
