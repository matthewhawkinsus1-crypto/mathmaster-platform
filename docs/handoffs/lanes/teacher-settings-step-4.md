# Lane: Teacher settings, step 4: points off for late days

Branch `claude/lane-teacher-settings-step-1`, on top of step 2. The design: `docs/plans/teacher-settings-design.md` on `claude/lane-teacher-settings-design`, "Points off for late days, exactly". The owner's yes to build it: Q577 to Q580 (T5 to T8), 26 December 2026. **It ships switched off. Turning it on is its own question, and it changes grades on lessons given after it.**

## What it does

A teacher can choose how much credit a late answer loses for each day, the lowest it can go, and which days count, in "How new lessons start". New lessons only: step 2 copies the choice onto the lesson when it is given.

| Part | File |
| --- | --- |
| The switch, `LATE_POINTS`, off; it needs `LESSON_RULES` | `functions/shared/teachingSettingsSwitch.mjs` |
| What an answer loses | `functions/shared/latePoints.mjs` |
| Marking, by hand and at the close | `submissionIngestion.mjs`, `responseCheckpointFinalizer.mjs` |
| The one line every grade reads | `creditAfterLate` in `attemptPolicy.mjs`, the same rule in `functions/lib/lateCredit.js` |
| Time given afterwards, by the server | `returnLatePoints` in `studentAssignmentOverrideStore.mjs` |
| Time given afterwards, by a teacher's page | `latePointsReturn.mjs`, run by `writeLessonRules` and a new function, `returnLatePointsForPlan` |
| When an answer counts as given | `answerCountsFrom` in `lateArrivals.mjs` |
| The words, loaded only while the switch is on | `latePointsWords.mjs`, `src/components/student/LateWords.jsx` |
| The open page takes the server's late points | `src/platform/persistence/serverLatePoints.js` |

The record: `latePoints: { days, keeps, floor, answeredAt, classId, role }` on the question, written when the answer is marked. Only time given afterwards changes it, and only to give credit back.

## What it decides

- **Only the late answer loses points** (T5), never below what the question had already earned.
- **School days** unless the teacher picks calendar days (T6). A holiday, a break or a staff day never counts, in either.
- **A day is a date.** Work handed in later on the due date itself loses nothing. Due at 11:59 pm, an answer at 12:05 am is one day late.
- **Never a student who was given time** (T7): extra time in their plan, an absence extension, a teacher's extension or a Late Pass moves the day the count starts. **Given after the answer was marked, by any of them, or by a due date moved later, the days are counted again** from the new date: part or all of the points come back. Never more is taken than before.
- **An answer the teacher let in after the close** loses nothing.
- **Left out:** Warm-Ups, exit tickets and any lesson with a Test. Classwork, Practice and Quiz count.
- **A teacher's own score is the score.** Replaying a grade keeps the late points.
- **Skills read the answer at full credit.** Late is not a gap in what a student knows.
- **When an answer counts as given** follows main's own rule for answers that arrive after the close, with the end of each day as the close: near the time it arrived, or by when the server already held the same answer; else when it arrived. The server trusts a time the device sends only that far. An answer held after the close, which a teacher then counts, goes by the time it was done: the teacher has decided it.
- **Work sent in by itself at the close** is late by when the student last worked on it.
- **The server decides.** For the moment before it answers, the page shows a late answer at full credit, then the points.
- **Words** (T8): "Each school day late, an answer keeps 10% less of the credit it earned. It always keeps at least 50% of that credit." An answer worth 60%, one day late, says "54% credit, from the 60% it earned." They stand in a strip above the work (on a phone, in the status panel), on the question after it is marked, and on the lesson's grade page, where a family reads with the student. A lesson with today's rules shows nothing.

## Order of release, and one way only

The server first, then the site. `returnLatePointsForPlan` is a new function; it runs once each time a student's plan is saved and, switched off, ends before it reads anything. Once an answer has been marked with late points, **do not turn it off**: the server goes on reading them, so stored grades do not move, but a site built with it off would show those answers in full. To stop, a teacher sets the points to 0, for new lessons.

## Not built

Changing the rule on a lesson already given (the design allows it only where no grade can fall). A lesson keeps the rules it was given with.
