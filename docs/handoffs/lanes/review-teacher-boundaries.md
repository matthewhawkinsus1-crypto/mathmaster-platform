# Review: what a teacher can see or change about students they do not teach

Asked by the integrator on 2026-12-22, from finding 1 of `review-it-packet.md` (nine paths read there, not run; the earlier-teacher
rule is the tenth here). Every path below was **run** on the emulators as a second teacher of the same school with no class in common.
Rules: `firestore.rules` on main `73f7c5aeb75b`, and PR #880's rules with the district switch on, for a teacher of the same district and of
another. Callables: the real functions on main, in process. Main has since moved to `dc3ce3280282`; that change touches none of the files read here.
Nothing in the product is changed; every fix is a proposal. No production data was read.

## In short

**One defect is serious: any teacher account can take over another teacher's Test.** The Test Cycle functions decide who manages a Test from
the assignment's `assignedClassIds`, and any teacher's browser may write that field. Everything else is minor or a recorded decision.
PR #880's rules stop the serious one across districts, not between two teachers of one school. No later slice of the stack is known to close it there.

| # | Harm | Path (its number in the request) | Defect or design | Across districts (PR #880, switch on) | Between teachers of one school |
| --- | --- | --- | --- | --- | --- |
| 1 | **SERIOUS** | Re-pointing an assignment opens another class's Test (2, with 4 and 5) | Defect. The open write is a known choice; this result of it is recorded nowhere found | Closed: the write is refused | **Open** |
| 2 | **SERIOUS** | Adding one's own class to a lesson, then posting it, shows the other class's grades (2, with 8) | Defect | Closed: the write is refused | **Open** |
| 3 | MODERATE | Any teacher changes a lesson's dates, questions and, until the retirement switch, one student's settings (1, 2) | Known and accepted "for now"; per-student fields being retired | Closed | Open |
| 4 | MINOR | A made-up roster row in another teacher's class (3) | Defect, already ruled | Closed | **Closed too** by PR #880 |
| 5 | MINOR | A typed student id is answered with the student's name (6) | Defect | Not run on the stack; see below | Open |
| 6 | MINOR | Any teacher reads per-student settings on any assignment (1) | Known, being retired | Closed | Open until the switch and clean-up |
| 7 | None by itself | Students who moved class keep their row on the old Test (4, 5) | Design | Not run; no cross-district move exists | Stays, as designed |
| 8 | None | The teacher who set a practice test still proctors it (7) | Design (Q43) | Not run | Stays, as designed |
| 9 | None | A designated repairer repairs any assignment (9) | Design | Not run on the stack | Stays, as designed |
| 10 | None (one oddity) | The earlier teacher keeps older records (10) | Design | Closed | Stays, as designed |

## 1. SERIOUS: re-pointing an assignment opens another class's Test

- **Where.** `firestore.rules:2136-2142` lets any teacher update any assignment; `assignedClassIds` is not in `serverOwnedAssignmentFields()`.
  `assertTeacherMayManageAssignment` (`functions/functionsCommon.js:185`) then asks only whether the caller is teacher of record of the classes
  **now** on the assignment. `loadTestCycleRoster` and `assertStudentInTestCycleAudience` accept every student who has a record on the Test.
- **Shown.** Before the write, all 12 calls tried were refused. The write was made through the checked-in rules. After it, that teacher:
  - **read** every student on the Test: name, class, review score, Test state, number answered, grade and history, and one student's correction and retest plans;
  - **released** a submitted Test's score, **set a recorded grade** by hand (12, where the Test had earned 40), **waived** a review, and **reset** a submitted Test, so its score left the record;
  - changed the passing score, and archived and restored the Test;
  - and the grade trigger, run next, **sent the 12 to Google Classroom, in the first teacher's own column, returned to the student** (Google itself is a stub in the harness).
  - The Test's real teacher was then refused their own Test. "Release answers" passed the ownership check too, then asked to confirm the students still testing.
- **Trace left.** The grade change names who made it. The change of classes leaves none: a browser write has no audit row, and the teacher can put the class back.
- **Not reached.** The student's grade record itself stays refused. Item analysis starts from the caller's own classes (read, not run).
- **Design or defect.** `docs/handoffs/ASSESSMENT_LIFECYCLE_AUDIT_2026-10-05.md` ("Other assignment fields stay teacher-writable"),
  `docs/plans/2026-12-13-district-queries-plan.md` (row 8: the lead decided not to restrict `assignedClassIds` in the rules) and
  `docs/handoffs/ANSWER_KEY_SERVER_SIDE_DESIGN.md` (O5, "tighten later") accept the open **write**. None of them says it carries the server's
  permission to read and grade. `owner-decisions.md` was searched: no question covers it. The rule's own comment says it exists so that no teacher changes another class's Test.
- **Smallest fix (proposal, tried).** One condition on the assignment update: when `assignedClassIds` changes and the assignment already has a
  class, the caller must be teacher of record of its first class, or an administrator. It costs one extra read, only when the classes change.

  ```
  function assignedClassesChangeAllowed() {
    let before = resource.data.get('assignedClassIds', []);
    return adminHere()
      || !request.resource.data.diff(resource.data).affectedKeys().hasAny(['assignedClassIds'])
      || !(before is list)
      || before.size() == 0
      || get(/databases/$(database)/documents/classes/$(before[0])).data.get('teacherOfRecord', null) == verifiedEmail();
  }
  ```

  With it, both writes are refused, a teacher still changes their own lesson's classes, and any teacher still assigns a library copy. The rules suite
  passed 419 of 420; the one failure was the check that addresses go through `verifiedEmail()`, corrected above, and that file then passed.
  The whole suite was not run again after the correction. PR #880's rules need the same condition.
  **What it changes for teachers:** on a lesson shared by two teachers, only the first class's teacher changes its classes; if the first class
  was deleted, only an administrator can. It needs the owner's yes and a rules deploy.
- **Second layer (proposal, not tried).** A Test record stores the class it was made for (`classId`, written by the server). The functions could
  refuse a Test whose records name a class the caller does not teach. That needs no rules change and also covers a lesson re-pointed before the rule is live.

## 2. SERIOUS: posting a lesson one has added one's class to shows the other class's grades

- **Where.** The same open write; then `publishAssignmentToClassrooms`, which checks only that the course's class is on the assignment. The grade
  trigger (`functions/classroomFunctions.js`, about 3545-3794) writes a monitor row for **every** post of the lesson, including one whose course the
  student is not in: status `skipped-unlinked`, with the grade. `listClassroomGradeSyncs` (3018-3050) returns every row of the caller's own posts.
- **Shown.** The second teacher's post was refused before the write ("This assignment is not assigned to B."). After adding their class it was
  published, and when a student of the first class next saved work, the second teacher's monitor listed that student's id, grade (100) and progress.
  It holds for each later save, and the student's name is not in the row.
- **Without any tampering** the same happens on a lesson two teachers really share: the write only makes the lesson shared.
- **Design or defect.** Issue #545 decided that each teacher's monitor shows the rows of their own posts. It did not consider rows of students outside the post's class.
- **Smallest fix (proposal, not tried).** For a post whose recorded `classId` is not the student's class, when the student is not linked to that
  course, write no row; or leave those rows out in `listClassroomGradeSyncs`. Functions only. Finding 1's rule closes the tampered route, not the shared lesson.

## 3. MODERATE: any teacher changes any lesson's dates, questions and shared student settings

- **Shown.** Allowed: due date, questions, and clearing another class's `excusedStudentIds`. With the retirement switch
  (`platformFlags/assignmentOverrideStorage.sharedRetired`) on, the per-student fields are refused; dates and questions are not. A Test's policy is refused in every case.
- **Recorded.** The three pages under finding 1. The pilot report review (`docs/plans/2026-12-12-pilot-report-adversarial-read.md`, finding 6)
  showed that this moves a report's numbers, and also proposed limiting class writes to classes the caller teaches.
- **Smallest fix.** Ask finding 1's condition for every field of an assignment that has a class, not only for its classes. That is a wider change
  to shared lessons, so it is a separate question for the owner. Not tried.

## 4. MINOR: a made-up roster row in another teacher's class

- **Shown.** On main any teacher can create `grades/{new id}` naming another teacher's class and address, with made-up work in it. An **existing** student's row cannot be replaced or read.
- **Recorded.** `docs/handoffs/district-platform-lead.md` (13:08 UTC, 2026-12-20): a known gap; the fix rides with the rules promotion.
- **PR #880 closes it within one school as well:** the row must name the creator's own class. A row with no class is still allowed, which that entry leaves to the owner.

## 5. MINOR: a typed student id is answered with a name

- **Where.** `updateTestCycleAudience`, `functions/testCycleFunctions.js:5027-5040`.
- **Shown.** On the caller's own Test, the id of a student of another class is refused, but the answer carries the student's name; an unknown id says so.
  Up to 100 ids a call. The caller must already have the ids, and nothing is written. With finding 1 or 2 the ids are available.
- **Across districts.** Not run on the stack. The enforcement work list names only this function's assignment and classes, not `addStudentIds`,
  so whoever holds R4 should check that input.
- **Smallest fix (proposal, not tried).** Put the name in the result only when the student is added or already on the Test. Functions only. The screen would show the typed id for a refused student.

## 6. MINOR: any teacher reads per-student settings on any assignment

- **Shown.** A get and a list both return `excusedStudentIds`, `reopenedStudentIds` and `dol.attemptGrantsByStudentId`. These are student ids, not names or reasons.
- **The switch alone does not remove them:** it refuses writes, and ids already stored are still returned. The stored copies must be cleaned as well.
- **Recorded** as being retired (`docs/architecture/student-assignment-overrides.md`). No new fix is proposed.

## 7 to 10. Recorded design

- **7. Students who moved class (paths 4 and 5).** Shown: the Test's teacher still lists a student who has moved, and can still set their grade on it. The code
  comments give the reason ("their evidence still exists"). The student's **new** teacher is refused, so without this only the administrator could finish the Test. Keep it. It is harmful only through finding 1.
- **8. The teacher who set a practice test (path 7).** Setting one for a student one does not teach is now refused, as the owner decided (Q43). What is left
  is a student who moves afterwards: the earlier teacher still sees the session, without extended time, and can add time, submit it and release it. The code comments say so. No change proposed.
- **9. Designated repairer (path 9).** An ordinary teacher is refused; a repairer previewed and applied a wording repair on another class's lesson. It left an audit
  row naming them and their role. The mark is given by the administrator, and it does not open Test records. No change proposed.
- **10. The earlier teacher (`functions/shared/authorizationContext.mjs`).** Shown on six collections: the earlier teacher reads records made in their time and none made after the move,
  and not the student's grade record. The file's own policy says this is deliberate. **The oddity:** the rule also lets them **delete** a scratchpad page
  that names them (`firestore.rules:1147-1149`), where the policy speaks only of reading. The app writes no page with that field today
  (`review-rules-reads.md`, finding 1), so it reaches nothing now. If that finding's fix starts writing the field, it should not carry the delete.
  These older records include support plan revisions and family contact logs. The owner may want to know that; no question about it was found.

## Tests-only patch

**Void, and its file is removed.** The fixes ([review-teacher-boundaries-fixes.md](review-teacher-boundaries-fixes.md)) carry its tests turned around; this is the record of what it showed.

`slice-patches/OTHER-TEACHER-ASSIGNMENT-BOUNDARY.patch` adds two files and changes nothing else:
`tests/rules/assignmentClassBoundary.test.mjs` (findings 1, 2 and 4) and `tests/integration/testCycleOtherTeacher.test.mjs` (finding 1, end to end).
- sha256 `d44783dda4fffa57b6dd4d5224b82acb17fc0d97b6e0984f54ce916d3fa6ff95`; tree `5e040abd7b5e61b17db4ce2d4e03a81e9ac0c420` on main `dc3ce3280282`.
- Four tests named KNOWN GAP pin the faults as they are today, so the suites stay green; the other three hold what must not change.
- On main: 5 of 5 and 2 of 2. All of `npm run test:challenge-finish` with the new file: 668 of 668.
- With finding 1's rule: exactly the three KNOWN GAP tests about re-pointing fail. The roster one needs PR #880's condition.
- Lint and the switch ledger are clean. `npm run test:platform` was not run.

## Not checked

- The callables were not run on the R1 to R7 stack. "Closed across districts" for findings 1 and 2 rests on the refused write under PR #880's rules, and it holds only with the switch on.
- Whether any live assignment has been re-pointed, or how many lessons are shared by two teachers: nothing was read from production.
- The split-section grade trigger (`functions/classroomSectionEntry.js:1088`) writes the same kind of row; read, not run.
- No screen was opened in a browser.
