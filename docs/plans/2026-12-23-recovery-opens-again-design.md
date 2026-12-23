# A turned-in Recovery opens again when a teacher gives more time: design

Design only, nothing is cut. The owner said yes on 2026-12-23 (question 2.3): "saved answers kept, and the score never lower". It is a grading rule: it needs its own audit, and the integrator's go-ahead for the grading files.

## The rule

A Recovery the server turned in because time ended (`turnedInAtClose` on its record) opens again when a teacher moves that student's final date past the close it was turned in at.

- **Only the questions with no saved answer are open.** The ones already turned in keep their answers and their marks, exactly as when a teacher replaces a question today (`carried: true`, `functions/shared/sectionRecoveryActions.mjs`).
- **So the score cannot go down.** A blank counted as 0; answering it can only add. No second rule is needed to protect the score.
- **The score already earned stays in the gradebook and in Classroom** until the student submits again or the new time ends. The record stays `completed`, and nothing is written when the date moves. "Open again" is worked out from the dates each time, so a date moved back closes it again with nothing to undo.
- At the new close, new saved answers are turned in. With none, nothing is written.
- A Recovery the student submitted, one with every question answered, and one held for the teacher do not open again.
- **Forward only.** `turnedInAtClose` exists only once cut 1 is live.

## Two points to confirm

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

New tests: one platform, one emulator. `sectionDeadline.mjs` is read, not changed. No rule, index, collection or new function.

**Server functions whose behavior changes:** `advanceSectionRecovery`, `finalizeStudentResponseCheckpoints`, `expediteCheckpointsOnSectionClose`, `applyStudentAttendanceExtension`, `setStudentAssignmentControls`.

Waking the row where one student's time is given is the slice in `docs/plans/2026-12-23-extension-wakes-recovery-design.md`, without its Late Pass part. It belongs in this cut: a turned-in row is not looked at again, so nothing else would find that student's new time. It also closes cut 1's 30-day limit for a teacher's extension.

## Order

1. The marking fix lands.
2. Cut 1, wording B, is applied again on that main and merges. This cut stands on it and cannot come first.
3. This cut, on the main that holds both.

Cuts 2 to 4 share no file with it.

## Words

The student's and the teacher's new sentences go to the owner with pictures before any merge.

## Tests it owes

- One of three saved, turned in, class date extended, a second answered, closed: the score rises, the first mark is byte for byte the same, Classroom hears the higher score once.
- The same for one student's extra time and for an absence extension, each to the minute.
- Wrong answers in the new time: the score does not go down.
- A Submit in the new time that names an answered question: its new answer is ignored.
- Nothing new saved: the record is byte for byte the same.
- A Late Pass, a date moved earlier, a submitted Recovery, a held one, every question answered: not opened.
- The date moved back before the student submits: closed again, nothing changed.
- `finalizeStudentResponseCheckpoints`' queries unchanged, so the pinned list stays as it is.
