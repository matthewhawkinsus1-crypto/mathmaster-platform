# A question saved collapsed is repaired by the server, in one step

Box **d** (a fix), no switch. The owner's answers: Q369 (the repair is the
server's), Q387 (who it reaches and the sentence), Q415 (either teacher of a
shared lesson may run it), Q419 (told that the server's check is of the
question's shape only), Q448 (the sentence when no student had work).

## What was wrong

"Repair Corrupted Question from Original" was two writes made by the browser:
the lesson's question restored, and each student's record on it emptied. The
students were the ones the page could read, which are the caller's own. On a
lesson two teachers share, the colleague's students kept an attempt record made
against the collapsed question, carried into the restored one, where it can
leave the question impossible to answer. And nothing checked on the server
which questions were being replaced or with what.

## What it is now

One callable, `repairCollapsedQuestions`, told only the lesson and the source.
In one transaction the server:

1. reads both, and refuses a Library record (no class), a course Test (its
   answers are kept with the Test), a source that is gone, and a source of
   another district;
2. decides who: a teacher of record of at least one class of the lesson that is
   not archived, or the root administrator. A lesson that names only periods
   keeps the older rule (the one active class of each period is the caller's).
   A district administrator or a designated repairer gets nothing more than a
   teacher;
3. finds the collapsed questions itself, by the one test the browser's
   preflight also reads (`functions/shared/collapsedQuestionRepair.mjs`). None
   found is a refusal, so a second run empties nothing;
4. puts the source's question in each one's place, keeping the lesson's own
   question id, role, section and exclusion; raises the lesson's revision, so
   an editor opened earlier is refused instead of saving over the repair;
5. for every record of the lesson's classes that holds work on the lesson:
   empties the repaired questions' records (through the split-record storage),
   drops the derived Classwork summary, and asks for the grade reconciliation
   the other repairs ask for. More than 450 such records and the whole repair
   is refused;
6. keeps a copy of what it emptied, under each student, where no browser can
   read or write it (`grades/{student}/questionRepairCopies/{event}`);
7. writes the record of the run on the lesson (`questionRepairs`: when, the
   sign-in id of who, the source, the questions, how many students; no
   address and no student) and the server's own row in
   `assignmentVersionEvents`.

Any refusal writes nothing. The screen keeps its own check of the repaired
lesson, asks once, writes nothing itself, and says the server's count:
"3 students in this lesson's classes had work on this assignment and have
fresh attempts on the repaired question. Their other work is kept." With no
student: "No student in this lesson's classes had work on this assignment, so
no student record was changed."

## The record is the server's in the rules too (the owner's Q439)

A separate commit on top of the repair. `questionRepairs` joins the lesson
fields no teacher's browser may change (`serverOwnedAssignmentFields`, in
`firestore.rules` and the district draft): add to it, alter it or drop it, and
the save is refused, for the lesson's own teachers too. A save that carries
the record unchanged is an ordinary save. The root administrator's browser
may change it, as it may every other field on that list. The rules are
released by the owner's yes, as every rules change is; until then the callable
works as it does without the line, and the record could be altered by a
teacher who can edit the lesson. `tests/rules/questionRepairRecordRules.test.mjs`
holds both files: with the line taken out of either, it fails.

## What the check is worth

It is a check of shape, not of history. A teacher who may edit the lesson can
give a healthy question the collapsed shape and then run the repair. What
stands beside that: only one type of question has that shape, the record on
the lesson names who ran it, and the copy holds what was emptied.

## The way back

`scripts/restore-question-repair-copies.mjs` (its work is
`scripts/lib/questionRepairRestore.mjs`) is the operator's step for a repair
that should not have been run. With no `--execute` it is a dry run: it reads
the lesson, the records of the lesson's classes and each one's copy for the
repair's event, prints counts, and writes nothing. Told to write, for each
student in one transaction it puts the kept records back on the repaired
questions, puts back the Classwork summary the repair dropped unless one has
been earned since, asks for the grade reconciliation, and marks the copy; then
it writes one audit entry naming the operator.

It never overwrites work: a student who has answered a repaired question since
is left exactly as they are, and counted. It does not change the lesson: the
repaired question stays as the repair left it, so it is the right step when the
question the students answered and the question now stored are the same one
(a healthy question that was given the collapsed shape and "repaired"). A copy
is never removed, and one put back is marked, so a second run does nothing.
It opens the project through the one opener, like every operator tool, and
has been run only in the emulator.

## Known limits

- A student moved out of the lesson's classes is not reached: records are
  found by class, not by lesson.
- A student's record stored as a list is written back as a map by the same
  numbers, every answer in it; a stored value that is no record at all is
  left as it is and not counted.
- The record on the lesson can be read by anyone who can read the lesson. It
  holds a sign-in id, not a name or address.
- The in-place question keeps every other field of the lesson exactly as
  stored. The browser's older path rewrote the whole lesson in its normal
  form; this one changes only the repaired questions.

## The new collection, everywhere a student's data is handled

`grades/questionRepairCopies` is in the tenancy inventory and the data map; a
district export walks it; student deletion removes it with the student's
record (it is under it); an account merge moves it with the lesson's other
work; the rules name no such path, and `tests/rules/questionRepairCopyRules.test.mjs`
proves every kind of person is refused every operation, under today's rules
and the district draft.

## Tests

- `tests/platform/collapsedQuestionRepair.test.mjs`: the shared test, the
  repairs, the lesson in place, a student's emptied records and their copy.
- `tests/integration/repairCollapsedQuestions.test.mjs` (emulator): the shared
  lesson, both teachers and the root administrator, every refusal with nothing
  written, the period-only lesson, a record stored split, a record stored as
  a list, the limit; and the way back: its dry run, the write, a student who
  worked since, a split record, its refusals.
- `tests/platform/questionRepairRestore.test.mjs`: what the way back decides
  for one student.
- `tests/rules/questionRepairCopyRules.test.mjs` (emulator): the copy is closed.
- `tests/platform/repairedLessonStudents.test.mjs` and the browser journey
  `tests/browser/teacherWorkflow/repairFromOriginalJourneys.mjs` (P1 to P5):
  the screen checks, asks once with the two ids, writes nothing, says the count.
