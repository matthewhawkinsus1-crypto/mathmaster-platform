# Before a second district

A small set on top of release R7, each its own commit. None changes what the one known district sees or can do:
each compares a record's district with the request's, and a record that names no district, or the request's own,
is served as before. They matter from the day a second district's record is made active. No switch is turned.
The go-ahead for each is the owner's, asked through the integrator; none is given yet.

## a. Late answers of a student in no class (`reviewLateAnswers`)

A waiting late answer is listed and decided by the teacher of the class its student is in now; for a student in no
class, by the administrator. A class ties its students to its teacher's district. No class ties a student in no
class to the administrator, so there the receipt and the student's roster row are each compared with the request's
district (`functions/lib/lateAnswerClasses.js` `ofAnotherDistrict`, asking the request wrapper's own
`recordOfAnotherDistrict`): one that names another district is not listed, and a decision on it is answered as an
answer that is not in the list, with nothing written. The list reads one more field of each receipt (its district).

Tests: `tests/integration/callableBoundaries/lateArrivals.test.mjs`, two cases (the name on the roster row; the name
on the receipt), each ending with the label put back and the administrator deciding as before.

## b. A save for all of a teacher's classes (`teachingSettings`)

A save "for all my classes" is judged against each class the teacher is the teacher of record of, so that none is
left with no sections. A class that names another district than the request's is not among them
(`functions/shared/teachingSettingsStore.mjs` `classOfAnotherDistrict`); one that names none, or the request's, is
judged as before. No query changes and no index is needed. The lines under a settings record (`changes`) carry no
district of their own, as no record under a parent does: they are their parent's.

Test: `tests/platform/teachingSettingsStore.test.mjs`, one case (another district's class is not in the way; a
class naming the request's district, or none, is).

## c. A class's rules written onto a lesson given to it (`writeLessonRules`)

A class gives a lesson its rules only when the two are of one district. A lesson or a class that names no district
is the one known district's (`accountDistrictId`, the same answer every request uses); once a second district is
known it is no district's, and gives or gets no rules, where before a missing name on either side passed. If the
districts cannot be read just then, the event fails and is tried again. With both named, nothing changes.

Test: `tests/platform/lessonRules.test.mjs`, one case (one known district; the other side naming another; a second
district known; the districts unreadable).

## d. Two operator tools whose new records carried no district

- `scripts/restore-question-repair-copies.mjs` (`scripts/lib/questionRepairRestore.mjs`): a run is one lesson's,
  and its one `adminAuditLog` entry now carries that lesson's district; a lesson that names none gives it none.
- `scripts/migrate-integrity-override-notes.mjs`: an incident it creates (`studentSupportEvents`) carries its
  student's district, the roster row's own; a row that names none gives it none. The row's district is read with
  the fields the tool already reads.

Neither changes what either tool does to a grade. Not changed, and with the integrator as a question: the migration's
own run entry in `adminAuditLog`, which is one entry for a run over the whole project and so has no one district.

Tests: `tests/integration/repairCollapsedQuestions.test.mjs` (the entry's district is the lesson's) and
`tests/integration/integrityNoteMigration.test.mjs` (a row that names a district, and one that names none).

## Read, and left as they are

- **e. The reward grants a case review reads** (`src/platform/caseReview/caseReviewStore.js`
  `fetchStudentRewardGrants`): the query names the student and the teacher; `firestore.rules` lets a teacher list
  grants that name them, and decides a single read by district. Nothing under `src/` is changed: a district filter
  there would need a new index and would change the built app.
- `functions/authoringFunctions.js` `assignmentEvidenceSummary` reads every roster row for work on one lesson and
  returns a count for that lesson only: no change.
- `functions/lib/studentLiveChallengeErasure.js` `rowsTiedToNobody` is a count the deletion tool prints, over the
  whole program: no change; the number is the program's, not one district's.
- `scripts/scheduled-runs-report.mjs` reads only, and prints each named district's runs: no change.
