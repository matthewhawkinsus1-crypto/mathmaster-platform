# Answer history (captures C1 and C2): why each hunk has its box

Lane `claude/lane-answer-history`. The design is
`docs/plans/2026-12-17-student-data-capture-inventory.md`, part 3 (approved by
the owner with the design on 2026-12-19). Two new functions, both named to the
owner: `setStudentDataCaptureSwitch` and `reduceStudentAnswerHistory`.

## The two switches, and why "off" changes nothing

Every write to `studentAnswerHistory` goes through
`functions/lib/studentAnswerHistoryStore.js`. It checks two things, in this
order:

1. **District stamping** (`DISTRICT_TENANCY.stampNewWrites`, a code constant,
   false as shipped). While it is false the writer returns at once. It reads
   nothing, not even the switch document, and writes nothing.
2. **The capture's own switch** (`platformFlags/studentDataCapture`, field
   `assignmentAnswerHistory` or `pathAnswerHistory`, off unless exactly
   true). It is read at most once a minute per server instance. A read that
   fails counts as off.

Tests: `tests/platform/studentAnswerHistory.test.mjs` ("stamping off (as
shipped): the writer reads nothing and writes nothing, not even the switch";
"stamping on, switch off: one read of the switch and no write"; "a switch that
cannot be read is OFF").

Turning a capture on is refused while stamping is off
(`decideCaptureSwitchChange`, tested). So no record can ever be written
without its district.

## Patch A: the collection and its registrations; nothing writes it

- **(b)** `functions/shared/studentAnswerHistory.mjs` and
  `functions/lib/studentAnswerHistoryStore.js`: in patch A, nothing calls the
  writer to record an attempt.
- **(b)** `setStudentDataCaptureSwitch`: root administrator only, and nothing
  in the app calls it. While stamping is off it can only write "off".
- **(c)** Per-student deletion and the pre-production reset each name one more
  collection. No record exists while the captures are off, so deletion costs
  one empty query and the reset clears nothing.
- **(c)** Combining two accounts copies the retired account's history. With
  no records (every account while the captures are off) this is one empty
  query, and the answer is unchanged: `answerHistory` appears only when a
  record was copied.
- **(c)** `rolePolicy.mjs` names the new callable as administrative, which
  `requireRootAdmin` already makes it.
- **(c)** Comments.

## Patch B: every attempt's answer on assignments (C1)

- **(b)** `functions/gradingFunctions.js`. Each path that grades an answer
  on an assignment calls the answer history writer after its own transaction
  has committed:
  - submissions and draft recovery (`ingestOneSubmission`);
  - deadline auto-submits (`finalizeOneResponseCheckpoint`);
  - Recovery Practice and the Recovery itself (`advanceSectionRecovery`);
  - a teacher's grade decisions (`overrideStudentResponseGrade`,
    `overrideStudentAssignmentGrade`, `resolveHeldSectionRecovery`), which
    are kept beside the attempts.

  Inside the transaction the only change is that a plain value is noted for
  later; nothing is written there. The transaction's result is returned
  unchanged. The writer never throws: a failure is logged as "answer history
  missed" and the student's answer stands. With stamping off (as shipped) or
  the switch off, it reads and writes nothing.
- **(b)** `functions/shared/studentAnswerHistory.mjs`: what each path
  records. This is pure code.
- **(b)** `functions/lib/studentAnswerHistoryStore.js`: the three C1 writers.

Unchanged on purpose:
- `expediteCheckpointsOnSectionClose` only marks checkpoints as due; the
  finalizer grades them.
- `recordClosedPractice` grades nothing on the server.
- `reauthorizeStudentRecords`: the history has no browser reader.

Proof that off is byte for byte today's:
`tests/integration/studentAnswerHistoryCapture.test.mjs` "as shipped". It
runs the same work (a wrong answer, a right answer, a teacher's grade
decision) twice from the same start:
- once with this code;
- once with the writer replaced by functions that do nothing, which is the
  code before the capture.

Every document of the student and every answer the callables gave are
identical, apart from clock values and ids Firestore makes up. The switch is
ON in the database throughout that test.

## Patch C: every attempt's answer on My Math Path (C2)

- **(b)** `functions/mathPathFunctions.js` (`submitPathResponse`). Inside the
  transaction, a plain value is noted; nothing is written there. After the
  transaction commits, the writer is called, except for a resent submission,
  which is answered from what was stored and adds nothing. Its own switch is
  `pathAnswerHistory`. The answer the student gets is returned unchanged.
- **(b)** `functions/shared/studentAnswerHistory.mjs`
  (`pathAttemptForHistory`) and `functions/lib/studentAnswerHistoryStore.js`
  (`recordPathAttempt`).

Proof that off is byte for byte today's:
`tests/integration/myPathJourney/pathAnswerHistory.test.mjs` "as shipped".
The same session (one wrong answer, then right ones) is worked twice from an
empty project:
- once with this code;
- once with the writer replaced by a function that does nothing.

Every document in the project and every answer are identical, apart from
clock values and ids the server makes up. The switch is ON in the database
throughout that test.

## Patch D: the yearly reduction (`reduceStudentAnswerHistory`)

- **(b)** `functions/platformFunctions.js`: `reduceStudentAnswerHistory`,
  the second of the two functions the owner approved by name. It runs
  nightly, once per district (`withEachDistrict`), and its walk is scoped by
  `jobWalkDistrict`.
  - Before the first school year has ended (2027-05-21), it reads nothing.
  - With the captures off, there is no record to reduce.
- **(b)** `functions/lib/studentAnswerHistoryStore.js`
  (`reduceEndedAnswerHistory`). Every write goes through the district writer.
- **(b)** `functions/shared/studentAnswerHistory.mjs`. `schoolYearEndDate` is
  the one place a year's end is read, and `schoolYearOf` now asks it too.

There is no per-district year end. Every district uses the same date until
one is added (`schoolYearEndDate` takes the district and ignores it today).

A record made after 2027-05-21 is written with no school year, because no
year in the table covers its date. Each night the reduction asks again, from
the date of the record's first attempt (`schoolYearForRecord`):
- while no year covers it, the record is left whole;
- once that year is added, the year is written onto the record;
- once that year has ended, the record is reduced, the same night if the
  year has already ended when it is found.

Tested with a stand-in table, with a clock and in the emulator.

Tests:
- `tests/platform/studentAnswerHistory.test.mjs` "the reduction never
  touches a year that has not ended" (with a clock: nothing up to and
  including the last day);
- `tests/integration/studentAnswerHistoryReduction.test.mjs` (the real query
  in the emulator).
