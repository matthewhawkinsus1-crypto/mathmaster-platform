# A turned-in Recovery opens again when a teacher gives more time: design

Design only, nothing is cut. The owner said yes on 2026-12-23 (question 2.3): "saved answers kept, and the score never lower". It is a grading rule: it needs its own audit, and the integrator's go-ahead for the grading files.

## The rule

A Recovery the server turned in because time ended (`turnedInAtClose` on its record) opens again when a teacher moves that student's final date past the close it was turned in at.

- **Only the questions with no saved answer are open.** The ones already turned in keep their answers and their marks, exactly as when a teacher replaces a question today (`carried: true`, `functions/shared/sectionRecoveryActions.mjs`).
- **So a new answer can only add.** A blank counted as 0.
- **And one guard, because that alone is not enough.** When a new answer cannot be graded (the teacher changed the question meanwhile, say), today's code can hold the whole Recovery for the teacher and take its score off. A lower cap set by the teacher in between could also lower it. So a second completion that would hold the Recovery, or record less than it already has, keeps the record it had.
- **The score already earned stays in the gradebook and in Classroom** until the student submits again or the new time ends. The record stays `completed`, and nothing is written when the date moves. "Open again" is worked out from the dates each time, so a date moved back closes it again with nothing to undo.
- At the new close, new saved answers are turned in. With none, nothing is written.
- A Recovery the student submitted, one with every question answered, and one held for the teacher do not open again.
- **Forward only.** `turnedInAtClose` exists only once cut 1 is live.

## Two points, confirmed by the lanes lead (2026-12-23, 04:02 UTC)

1. **Answers already turned in cannot be changed.** The result page has shown the score by then, so changing one would be a second try at a marked question. I take "saved answers kept" to mean this.
2. **A Late Pass does not open one.** The owner's words are "when a teacher gives more time", and a student spends a Late Pass alone. `cutoffWithoutLatePass` in `sectionDeadline.mjs` already tells the two apart.

## Files, for the integrator's word

| File | Change |
|---|---|
| `functions/shared/sectionRecoveryEligibility.mjs` | a turned-in Recovery with unanswered questions and a later teacher's date reads as in progress |
| `functions/shared/sectionRecoveryActions.mjs` | Submit accepts it, and carries the answered questions |
| `functions/shared/sectionRecoveryRecord.mjs` | completing it a second time: the kept marks, the new score, the history line |
| `functions/shared/sectionRecoveryTurnIn.mjs` | it waits for its new close; `recovery-turned-in` rows can be woken |
| `functions/gradingFunctions.js` | `turnInOneSectionRecovery`, `expediteRecoveryTurnIns`, `advanceSectionRecovery`, and `applyStudentAttendanceExtension` wakes the student's row |
| `functions/shared/studentAssignmentOverrideStore.mjs` | `applyStudentControlsChange` wakes the student's row when it gives extra time |
| `src/platform/recovery/studentRecoveryModel.js`, `studentRecoveryDiscovery.js`, `teacherRecoveryAudit.js`, `teacherRecoveryRoster.js` | the student and the teacher read that it is open again, with the score so far |
| `src/components/student/SectionRecoveryRunner.jsx` | only the open questions are asked |

New tests: one platform, written ahead (`tests/platform/sectionRecoveryOpensAgain.test.mjs`), and one emulator. `sectionDeadline.mjs` is read, not changed. No rule, index, collection or new function.

**Server functions whose behavior changes:** `advanceSectionRecovery`, `finalizeStudentResponseCheckpoints`, `expediteCheckpointsOnSectionClose`, `applyStudentAttendanceExtension`, `setStudentAssignmentControls`.

Waking the row where one student's time is given is the slice in `docs/plans/2026-12-23-extension-wakes-recovery-design.md`, without its Late Pass part. It belongs in this cut: a turned-in row is not looked at again, so nothing else would find that student's new time. It also closes cut 1's 30-day limit for a teacher's extension.

## Order

1. The marking fix lands.
2. Cut 1, wording B, is applied again on that main and merges. This cut stands on it and cannot come first.
3. This cut, on the main that holds both.

Cuts 2 to 4 share no file with it.

## Words

The student's and the teacher's new sentences go to the owner with pictures before any merge.

## The test written ahead

On this branch only, red on purpose, not offered. Against main `761c10b81bf7` with cut 1 (wording B) applied: 8 tests, 6 red because the rule does not exist, 2 green that guard what must stay as it is. On this branch by itself it cannot load, because cut 1 is not in it.

## Tests it owes

- One of three saved, turned in, class date extended, a second answered, closed: the score rises, the first mark is byte for byte the same, Classroom hears the higher score once.
- The same for one student's extra time and for an absence extension, each to the minute.
- Wrong answers in the new time: the score does not go down.
- A Submit in the new time that names an answered question: its new answer is ignored.
- Nothing new saved: the record is byte for byte the same.
- A new answer that cannot be graded, and a cap lowered in between: the earned score stays.
- A Late Pass, a date moved earlier, a submitted Recovery, a held one, every question answered: not opened.
- The date moved back before the student submits: closed again, nothing changed.
- `finalizeStudentResponseCheckpoints`' queries unchanged, so the pinned list stays as it is.
