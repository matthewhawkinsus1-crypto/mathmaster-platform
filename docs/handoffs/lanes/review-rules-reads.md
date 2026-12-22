# Review: every browser read against the Firestore rules

Main at `73f7c5a`. Rules: `firestore.rules`. Draft district rules: `firestore.rules` on
`claude/pr-rules-promotion-final` (PR #880), read only. Emulator and repository only. Every rules
or product change below is a **proposal**: it needs the owner's yes, and a rules change needs a rules deploy.

| # | Severity | Finding | How sure |
|---|---|---|---|
| 1 | SERIOUS | "View Student Work" is refused to the student's own teacher, and the dialog says no scratchpad was saved when one was | Refusal SHOWN; wording READ |
| 2 | SERIOUS | One assignment answer removes the teacher from the student's mastery record, so the TEKS dashboard drops that student's MathMaster record without a word | SHOWN |
| 3 | SERIOUS | The teacher's read-only My Math Path fails for a student with no retention schedule, and for one whose schedule the server wrote | Refusal SHOWN; screen READ |
| 4 | SERIOUS | A teacher can never list a student's evidence history: delivery history shows an error and "Check delivered rigor" finds nothing | Refusal SHOWN; screens READ |
| 5 | MINOR | One student moved since sign-in fails the whole class's grade read in the Assignment Hub | Refusal SHOWN; screen READ |
| 6 | MINOR | One student moved, or on the roster by period only, stops Spotlight updates for their group of eight | Refusal SHOWN; screen READ |
| 7 | MINOR | Removing a review screenshot that is already gone reports an error after the note was saved | Refusal SHOWN; screen READ |
| 8 | MINOR | The host's "that Live Challenge is no longer available" recovery cannot run: a missing room is refused, not missing | Refusal SHOWN; screen READ |
| 9 | MINOR | A scratchpad page a student removes is never deleted (their delete is refused and ignored) | Refusal SHOWN; screen READ |

No finding is ranked BLOCKER: no lesson, submission or grade is stopped or lost by these. Finding 1 is the
nearest to one, because it tells a teacher something false about a student's work.

**Findings 1 to 9 also hold under PR #880's rules.** 1, 3 to 7 and 9 were run with the district switch off and
on; 8 with it on; for 2, the dashboard query was run both ways and the cause is server code, outside the rules.

**Why these went unseen.** The root administrator is allowed every refused read in 1, 3, 4, 5, 7 and 8, so
an administrator's account shows none of them. The existing rules tests seed scratchpads and evidence *with*
`authorizedTeacherEmails` (`tests/rules/securityRules.test.mjs`, about lines 290-349), a field the app's own
writes do not carry.

"The teacher" below is an ordinary teacher of record, never the root administrator.

## 1. "View Student Work" is refused, and says nothing was saved

**Evidence.**
- Read: `src/app/teacher/controls/teacherScratchpadControls.js:25`, `getDoc(grades/{id}/scratchpads/{assignment}__question_{n})`.
- Rule: `firestore.rules:1147` allows the student, the root administrator, or a teacher in the document's `authorizedTeacherEmails`.
- The student's save (`src/app/student/scratchpadControls.js`, about line 150) writes no such field, and replaces
  the whole document, so a list stamped later by a class move or the administrator's backfill is lost at the next save.
- Run (scratchpad saved by the student, through the rules, with the app's own `buildScratchpadWrites`):

  ```
  student save scratchpad                             ALLOWED
  teacher View Student Work: student HAS saved work   DENIED permission-denied
  teacher View Student Work: nothing saved            DENIED permission-denied
  root    View Student Work: student HAS saved work   ALLOWED (exists)
  ```
- The refusal is caught as `missing: true` with an `error` that is never shown. The dialog reads "No saved
  scratchpad is available for this question." (`src/app/teacher/controls/teacherDialogViews.jsx:474`).

**Who.** Every ordinary teacher, on every question, unless a class move or the backfill has stamped that
scratchpad since the student last saved it.

**Smallest fix (proposal).** Add `|| teachesPresenceStudent(studentId)` to the scratchpads `read` rule, as
`responseDetail` beside it already has. Separately, the dialog should say the work could not be opened when the read fails.

## 2. An assignment answer removes the teacher from the mastery record

**Evidence.**
- The mastery trigger copies the access list of the evidence event it is handling onto the profile and the weekly
  history, whole (`functions/mathPathFunctions.js`, about line 3608; `derivedMasteryAuthorization`,
  `functions/shared/masteryHistory.mjs:195`). An event with no list gives an empty one.
- My Math Path events carry the list (`mathPathFunctions.js:3228`). Assignment events do not
  (`functions/shared/attemptEvidenceEvent.mjs`, written at `functions/gradingFunctions.js:396` and `:964`).
- Run with the real `ingestStudentSubmissions` and the real mastery trigger on the emulator:

  ```
  after a My Math Path answer:  profile=[<teacher>] history=[<teacher>] dashboardQueryFinds=1
  assignment event access list: undefined
  after an assignment answer:   profile=[] history=[] classId=null      dashboardQueryFinds=0
  ```
- The TEKS dashboard asks for profiles by that list (`src/platform/mastery/teacherServerMasteryReads.js:14`).
  The query succeeds and returns fewer students, so the screen cannot tell and says nothing.
- READ only: released exam answers (`functions/testCycleFunctions.js`, `releasedExamEvidence`), modeling labs
  (`mathPathFunctions.js`, about line 3508) and Live Challenge evidence carry no list either.

**Who.** Any student whose latest mastery evidence is not a My Math Path answer: their teacher's TEKS dashboard
and its export lose the "MathMaster record" for them. The assignment evidence column beside it is not affected.
The student's own view is not affected.

**Smallest fix (proposal, server).** Have the trigger keep the stored access fields when the event carries none.
That alone does not help a student who has only assignment work; for them the trigger, or the assignment event
writer, must build the list from the student's class (`buildAuthorizationContext` does this). Documents already
emptied need the existing backfill, which covers profiles but **not** `studentMasteryHistory`
(`functions/accountsFunctions.js:1401`). A rules change does not fix this one: the query filters on the field.

## 3. The teacher's read-only My Math Path fails

**Evidence.**
- Students, a student, the My Math Path tab (`src/components/teacher/StudentsRoster.jsx`) loads the grade record, the
  retention schedule and the mastery profile together (`src/platform/mastery/studentMasteryState.js`, `Promise.all`).
  One refusal fails all three.
- Rules `firestore.rules:2660-2677` test the document's own list, so a missing document is a refusal.
- The server writes a retention schedule only when a retention check completes, as `{ schedules, updatedAt }`, with
  no access list (`functions/mathPathFunctions.js:3286`).
- Run:

  ```
  teacher retention schedule: none yet                              DENIED permission-denied
  teacher retention schedule: as the server writes it               DENIED permission-denied
  teacher mastery profile: none yet                                 DENIED permission-denied
  teacher mastery profile: last evidence was a Path answer          ALLOWED (exists)
  teacher mastery profile: last evidence was an assignment answer   DENIED permission-denied
  ```
- The screen shows the raw error in an alert (`src/components/student/MyMathPathApp.jsx`, about line 822). The same file
  already works around this exact refusal for the weekly history (about line 534), but not for these two reads.

**Who.** Every teacher, for every student without a stamped retention schedule, which is every student until an
administrator's backfill or a class move has stamped one. New districts start with none.

**Smallest fix (proposal).** Add `|| teachesPresenceStudent(studentId)` to the read rule of
`studentMasteryProfiles`, `studentMasteryHistory` and `studentRetentionSchedules`. `studentCcmrPlans` already reads this way.

## 4. A teacher can never list a student's evidence history

**Evidence.**
- Read: `src/platform/history/evidencePersistence.js`, `grades/{id}/evidenceEvents` ordered by `occurredAt`, limit 300, no
  access filter. The rule (`firestore.rules:1162`) tests each document's list, so it can never be proved for a list query.
- Run: refused with mixed events, with **only** stamped events, and with no events at all. The root administrator is allowed all three.
- Three screens use it:
  - Students, a student, Assignments: the error text replaces the adaptation report (`StudentsRoster.jsx`, about line 146).
  - Gradebook and class overview, "Check delivered rigor": every refusal is turned into an empty list
    (`src/app/teacher/controls/gradebookNavigation.js`, `handleLoadDeliveredRigor`), so the class reads as having no evidence.
  - The read-only My Math Path: practice history shows the error.

**Who.** Every ordinary teacher, every student.

**Smallest fix (proposal).** Add `|| teachesPresenceStudent(studentId)` to the `evidenceEvents` read rule.
**This one needs a decision, not only a yes:** two tests (`tests/rules/caseReviewRules.test.mjs:130`,
`tests/rules/securityRules.test.mjs:329`) pin that an event without a list is *not* readable by a teacher, and the case review goes through a callable instead. The
alternative that leaves the rule alone is a callable for these three screens. Filtering the query by the
teacher's address is not enough: it would drop every assignment event (finding 2).

## 5. One moved student fails the whole class's grade read

**Evidence.** `loadClassGradeRecords` (`src/app/teacher/controls/gradebookNavigation.js:59`) reads every roster student
with `Promise.all`. Run: three current students ALLOWED; the same read with one since moved to another teacher DENIED.
The hub shows the error for "Show progress" and for Recovery (`src/components/teacher/AssignmentHub.jsx`). The live question
correction (`src/app/teacher/workspaceAssignmentActions.js:1090`) reads its students the same way inside a transaction.

**Who.** A teacher whose student was moved to another teacher after the roster loaded. Signing in again should clear it (READ).

**Smallest fix (proposal, client).** In `loadClassGradeRecords`, skip a student whose read is `permission-denied`, and
say how many were skipped. Leave the correction all-or-nothing: a partial grade change would be worse than a refusal.

## 6. One student stops Spotlight updates for their group

**Evidence.** `src/platform/liveSpotlightQueries.js` asks for eight students at a time; the rule checks each one's
roster `classId`. Run: eight current students ALLOWED; a group with one moved student DENIED; a group with a student on
the roster by period with no `classId` DENIED (the app's own `studentsInClass` includes such a student). The screen shows
"Spotlight connection is unavailable. Student work is unaffected." (`src/components/teacher/LiveClassMonitor.jsx`, about line 684).

**Who.** As finding 5, and any class with a student who still has a period but no class id. How many such records
exist is not known here.

**Smallest fix (proposal, client).** Ask only for students whose own `classId` is this class.

## 7. Removing a screenshot that is already gone

**Evidence.** `firestore.rules:2472` reads `resource.data.ownerUid`. Run: a teacher's get and delete of a missing
`assignmentReviewScreenshots` document are both DENIED. The get is caught by its caller. The delete is not:
`removeSavedScreenshot` and `replaceSavedScreenshot` (`src/components/teacher/TeacherQuestionReviewPanel.jsx`, about
lines 376-405) save the note first, then show the refusal as the outcome.

**Who.** A teacher removing or replacing a screenshot already deleted elsewhere, such as in another tab. Rare.

**Smallest fix (proposal).** `resource == null ||` before the owner check. Any teacher could then learn that an id
does not exist, which `liveChallengeReports` already allows.

## 8. A missing Live Challenge room is refused to its host

**Evidence.** `firestore.rules:1773` reads `resource.data.teacherEmail`. Run: a teacher's get of a missing room DENIED.
`src/components/liveChallenge/LiveChallengeTeacher.jsx:507` and `:1010` expect "no document" so they can forget the room and
say "That Live Challenge is no longer available". They get an error instead, and the screen stays on "Opening your Live Challenge…".

**Who.** A host whose browser remembers a room that no longer exists. I found no code that deletes a room in normal
use, so this should need a data reset or a manual deletion.

**Smallest fix (proposal).** `resource == null ||` in the teacher branch, as `liveChallengeReports` has.

## 9. A removed scratchpad page is never deleted

**Evidence.** The student's delete of a removed page (`src/app/student/scratchpadControls.js`, about line 156) is DENIED: only a
listed teacher or the administrator may delete. The refusal is ignored on purpose. The page does not come back
on screen, because the loader reads only as many pages as page one declares.

**Who.** Any student who removes a page: the image stays stored after they chose to drop it. A data-retention point, not a visible fault.

**Smallest fix (proposal).** Let the student delete their own scratchpad pages, if the owner wants removed work gone.

## For the FIRST-REVIEW-READ lane (not fixed here)

The known fault reaches three callers, not one. `loadAssignmentTeacherReviewContext` is also called on opening:
- `src/components/teacher/TeacherQuestionReviewPanel.jsx:176`, in a `Promise.all` with the assignment read, so a refusal also leaves the assignment unloaded;
- `src/AssignmentQuestionEditor.jsx`, about line 143, which shows the refusal as a message.

A fix inside `saveAssignmentTeacherReviewContext` alone would miss both. The refusal also holds under PR #880.

## The proposed rule changes, tried

I ran a scratch copy of main's rules with the changes proposed in 1, 3, 4, 7 and 8. Every refused read in those
findings became ALLOWED for the teacher of record. A teacher from another class stayed DENIED on every read of the
student's records. This was not run on top of PR #880, whose lines also carry the district check.

The full rules suite against that scratch copy: 418 of 420 pass. The two that fail pin the present behavior on purpose, so
the owner's yes must cover them:
- `tests/rules/caseReviewRules.test.mjs`, "unchanged: an assignment evidence event without an access list is not teacher-readable" (finding 4's change);
- `tests/rules/securityRules.test.mjs`, "a record with no access list is readable by no teacher at all" (also an evidence event, so also finding 4's change).

No existing test stands against the changes for findings 1, 3, 7 and 8.

**Fixes: [review-rules-reads-fixes.md](review-rules-reads-fixes.md).** The patch below is superseded by them.

## Tests-only patch

**Void, and its file is removed.** The fixes carry its test turned around; this is the record of what it showed.

`slice-patches/TEACHER-OWN-STUDENT-READS.patch` adds one file, `tests/rules/teacherOwnStudentReads.test.mjs`, for findings 1, 3 and 4.
- sha256 `481d4ed388a7e26964a962d47217f32cb8df9a6df2e277465499bd708c5946c6`; tree `9c6e3ed9766e20badeb693e4e242b30d5e689f6c` on main `73f7c5aeb75b`.
- Three tests named KNOWN GAP pin the refusals; three more hold the grade record read, the other teacher's refusal and the student's own reads.
- On main: 6 of 6 pass, and the full rules suite with it 426 of 426. With the proposed rules, exactly the three KNOWN GAP tests fail, and
  the other teacher is still refused. The rules slice then turns those three around.
- Lint and the switch ledger are clean. `npm run test:platform` was not run: the patch touches no file outside `tests/rules`.

## Checked and found sound

Run as a teacher of record (a new student, an archived class, a deleted class), a teacher with no class, and a
student (new, no class, archived class, deleted class, class with no teacher), on main and on PR #880 with the switch on:

- **Teacher, missing or empty:** response detail, presence, help acknowledgements, Path history and interventions, CCMR
  plan, teacher preferences, walkthrough sessions, Live Challenge reports, class memory and active game, class
  reward catalog, Late Pass settings, assignments; lists of support revisions, support evidence, service log,
  engagement minutes, gradebook snapshots, attendance grants and attempt signals.
- **Student, missing or empty:** own grade record, response detail, scratchpads, class points account, workspace drafts,
  mastery documents, Path history, CCMR plan, game invite, checkpoints and Late Pass uses.
- **Deleted class:** the class reward catalog and Late Pass settings are refused to its former teacher, and so is Spotlight.
  The server refuses to delete a class that still has students, so this should not arise in use.
- **Missing game room, as a student:** refused, but a student opens only the room their invite names, which the rule allows.
- **A running game, before anything is written in it:** the host and an invited student are allowed every read their
  screens make (room, rounds, standings, solutions, own row and summary, the final standings query; the host also players
  and diagnostics), on main and on PR #880. A student invited to a newer game is refused the older room, because the
  rule follows the current invite.
- **PR #880, switch on:** a student's class assignment list is refused unless the query names the district. This is
  already known: row 8 of `tests/rules/helpers/districtListQueries.mjs`.
- **The 43 list queries on top-level collections** are covered by `tests/rules/districtListQueries.test.mjs`, which passed in the full rules run.
- **Co-teachers:** a class has one teacher of record and no co-teacher field, so a second teacher is refused everywhere. That is the design, not a rule fault.
- **`storage.rules`:** denies everything, and nothing in `src/` uses Firebase Storage. No missing-object pattern.

## Not checked

- No screen was opened in a browser. What each screen says is read from the code; the refusals were run.
- How many live records are affected: nothing was read from production.
- The Path editors and the read-only simulation, and the administrator-only screens, beyond the root administrator's
  contrast runs above. The root administrator is allowed almost everything by rule, so these came last.
- Indexes: the emulator does not enforce them, so a query allowed here could still fail for a missing index.
