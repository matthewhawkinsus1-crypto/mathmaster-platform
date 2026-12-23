# A turned-in Recovery opens again when a teacher gives more time: design

**CONFIRMED by audit one on 2026-12-23** (third version, `2f439e1d9`: "The rule is ready to build from"), with four small corrections, which are in below. G1 to G8 are the gaps its reads found. Design only: nothing under `functions/` or `src/` is started. The owner said yes to the rule (question 2.3): "saved answers kept, and the score never lower". It is a grading rule, so it needs its own audit and the integrator's go-ahead for the grading files.

## Two questions for the owner

1. **A support plan is corrected later, and its extra days would have moved this student's final date. Does that alone open a turned-in Recovery?** I recommend no. A plan covers every lesson at once, so one correction could open old Recoveries all over the class. The plan is also saved by the teacher's browser, not by a server function, so nothing would wake the Recovery without a new trigger. The teacher can give that student time on that lesson instead. When a teacher does give time, the plan's days still count on top.
2. **A teacher removes the final date. Does that open it?** I recommend no. There is then no close at which to turn anything in. Removing only the late date is something else: the due date is then the end, which is earlier, so that does not open it either.

One effect to know, not a question: **if a teacher gave a replacement question and time ran out on it, more time later does not open that Recovery.** The teacher settles it, as today.

## The rule

A Recovery that the server turned in because time ended (`turnedInAtClose` on its record) opens again when a teacher moves that student's final date past the close it was turned in at.

- **Only the blanks are open.** Answers already turned in keep their answers and marks, byte for byte.
- **The score already earned stays** in the gradebook and in Classroom. The record stays `completed`, and nothing is written when the date moves. "Open again" is worked out from the dates each time, so a date moved back closes it with nothing to undo.
- **At the new close** new saved answers are turned in. With none, nothing is written.
- **Not opened:** one the student submitted; one with every question answered; one held for the teacher; one a teacher has settled or given a replacement question for, even after it was finished; one a Late Pass alone extended.
- **Forward only.** `turnedInAtClose` exists only once cut 1 is live.

### Marking the second time (G1, G3, G4)

| A question that the first turn-in left | The second time |
|---|---|
| marked right or wrong | kept, not asked |
| out of the score, because MathMaster could not mark it | kept out, not asked, even if it could be marked now |
| with its tries used up, and so with no answer | not asked, and not a reason to open. It is not a blank, though today it is stored like one (G7) |
| blank | asked. Its weight is the one the first turn-in stored, not the lesson's weight today |
| blank, and the new answer cannot be marked | stays a blank worth 0. The answer is kept for the teacher, with the reason. The other answers count, and nothing is held |

**Tries used up (G7).** Cut 1C stores that fact (`triesUsedUp`) when the answers are turned in. It is a patch of its own, on top of cut 1, and must be on main before the release that first carries cut 1. So there is no older record to guess about.

So the questions that count, and their weights, are the same both times, and a new answer can only add.

The recorded score, and the history line, use the cap the record started under, as the gradebook does. Today's `applyRecoveryCompletion` works them out from the lesson's cap today.

**The guard (G1, G2).** The new raw score is compared with the old raw score, never the recorded one. If it is lower, the old score is kept. With the rules above only a damaged record can reach this.

**It always closes (G2).** The student's Submit clears `turnedInAtClose`. A turn-in sets it to the new close. The guard does the same, whichever of the two it was, and adds a history line. So one gift of time is one more set of answers. A Submit with blanks left closes it too, as Submit does today.

### Which date (G5, and question 1)

The turn-in stores a second date beside the close: `turnedInAtClose: { closedAt, givenUntil }`.

- **`givenUntil`** is the date the teacher gave: the later of the class's date and the student's own, with no Late Pass and no plan days.
- **The end** is the same with the plan's days added, still with no Late Pass.

It is open when all of these hold: `givenUntil` today is later than the stored one; the end is later than `closedAt`; and the end has not passed. The end is what the student reads, what the server refuses after, and when the answers are turned in.

- **Why two dates.** With one, a plan correction would look like a teacher's time. With the plan left out altogether, a student with a plan could stay closed when the class is given more time.
- **A Late Pass** is taken off by reading the class's date as it is now, and the student's own date from before any pass. `cutoffWithoutLatePass` cannot be used: it keeps the class's old date (run today: 0 hours, where the class was given 6). Nor can the pass's own mark: its `cutoffBefore` is the latest of all the dates before the pass, so after a second pass it holds the end of the first (G8).
- **So the pass stores one more fact (G8):** `ownBeforePass`, the student's own date before any pass, or none. It is a field beside the mark, not in it, because the Warm-Up and exit ticket read the mark. A second pass and an early finish carry it on, and so does any change that is not about the date (more exit ticket tries, excused, reopened). A teacher's change of the student's date drops it.
- **How the helper reads it:** if the field is there, even as none, it is used and `lateDueAt` never is. That one rule covers a running pass, a second pass and an early finish.
- **Not in this cut:** a teacher's extra time that ends before a running pass ends. The app refuses it today and tells the teacher so, for extra time and for an absence.
- **A pass from before this cut has no `ownBeforePass`.** Then no date of the student's own is counted, which opens it a little less often, never more.
- **The lesson's own copy** of a student's dates may still hold the end of a pass, with no mark. Where the private record has a pass, its `ownBeforePass` is used instead.
- **A record turned in before this cut has no `givenUntil`.** Its `closedAt` is used, which opens it a little less often, never more.

### The page and the server must see the same date (G6, new)

The page has no private record, only its own view of the lesson, and the Late Pass mark is lost there twice: `overrideEntryFor` does not send it, and `legacyStudentOverride` drops it again when the page reads it back. The page would say "open" and the server would refuse. So the student's view and the teacher's view each carry the Late Pass mark and `ownBeforePass`, and the list in `legacyStudentOverride` lets both through. After an early finish there is no mark, only that field. They are dates and nothing else, in the student's own record, which they can already read. `overrideEntryFor` itself stays as it is, since the parent contact page uses it too. The test goes the page's own way, not to the view alone.

## One helper, and everyone who reads a finished Recovery (audit point 2)

One function takes the record and the dates. It answers: not open; open, with which questions and until when; or its new time has ended and it waits to be turned in. No reader works it out for itself.

| Reader | Today | With this cut |
|---|---|---|
| `evaluateSectionRecoveryEligibility` | finished | in progress, with the end above |
| `runSectionRecoveryAction`, `submitRecoveryAnswers`, `applyRecoveryCompletion` | refuse it, or keep blanks as marked | only the open blanks are marked, as in the table |
| `decideRecoveryTurnIn` | retires the row as "not waiting" | waits for the end, then turns in. A row woken for one that is not open goes back to "turned in", which a later date can wake again |
| `awaitsRecoveryTurnIn`, in `turnInOneSectionRecovery` | sees only the record, so it would give up while a student is briefly out of the class | takes the dates too, and looks again |
| `studentRecoveryModel.js` | finished; blanks count as submitted | in progress; only the open blanks are asked |
| `studentRecoveryDiscovery.js` (`sectionMayBeActionable`), `studentRecoveryNotices.js` | skip it | on Home, and announced once for each new date. In progress is never announced today, so this is an announcement of its own, with the date in its key |
| `SectionRecoveryRunner.jsx`, `SectionRecoveryPanel.jsx` | the result page | the open questions, with the score so far |
| `teacherRecoveryAudit.js`, `teacherRecoveryRoster.js` | finished | open again, with the date and the score so far |
| Case Review: `completionAnalysis.js`, `attentionSummary.js`, its completion table and printed page | "completed", silent about the open questions | still completed, and says it is open again and until when. `attentionSummary.js` shows the lesson's final date today, which during a pass is the end of the pass; it must show this one |

**These stay as they are, because what they say is still true:** `gradebookRecoveryMarks.js` (the grade does include the Recovery), `sectionRecoveryProjection.mjs`, Case Review's list of Recoveries that count and its timeline, and the Classroom signature (`sectionRecoveryGrades.js`), which moves only when the score does.

**These follow from the state they are given:** `recoverySummaries.js`, `recoveryStates.js`, `waysToRaiseModel.js`, `sectionRecoveryDoor.js`, `RecoveryOpportunities.jsx`, `SectionDoorNote.js` and `assignmentWorkspaceView.jsx` (the closed section's tab), `SectionRecoveryAuditTrail.jsx`. Each needs a check on screen, not a change that I know of.

### Sentences that would be untrue while it is open again

My wording, for the owner with pictures before any merge.

| Who | Where | Today's sentence | Instead |
|---|---|---|---|
| Student | result card | "Your Recovery is finished. Your result is below." | "Your teacher gave you more time. Answer the questions you left blank. Your score cannot go down." |
| Student | the note under it | "Time ended, so your saved answers were turned in." | "Your score so far is 40%." |
| Teacher | roster | "Finished. The higher of the original and the Recovery is recorded." | "Open again until Oct 4, 11:59 PM. 2 questions were left blank. The score so far stays." |
| Teacher | Details | "Completed — saved answers turned in when time ended" | "Open again until Oct 4, 11:59 PM. Saved answers were turned in when time first ended." |
| Staff | Case Review | "DOL Recovery (completed)" | "DOL Recovery (completed, open again until Oct 4)" |

New sentences where there are none today:

- An answer that could not be marked, to the student: "MathMaster could not grade 1 of your new answers, so it did not add to your score."
- The guard, in the teacher's history: "More time was given and used. The new answers did not raise the score, so the earlier score was kept."

## What wakes a turned-in row (G5)

| How time was given | What wakes the row |
|---|---|
| The class's date, or a student's date kept on the lesson | `expediteRecoveryTurnIns`, once turned-in rows are in `RECOVERY_TURN_IN_WAKES` |
| One student's extra time | `applyStudentControlsChange`, in the same transaction |
| An absence extension | `applyStudentAttendanceExtension`, in the same transaction |
| A support plan alone | nothing, if the owner agrees with question 1 |

The second and third rows are the slice in `docs/plans/2026-12-23-extension-wakes-recovery-design.md`, without its Late Pass part. It also closes cut 1's 30-day limit for a teacher's extension.

**Cost:** a class date moved wakes every turned-in row of that lesson, about one look for each such student. Two reads for each student given time.

## Files, for the integrator's word

| File | Change |
|---|---|
| `functions/shared/sectionRecoveryEligibility.mjs` | the helper and its dates |
| `functions/shared/sectionRecoveryActions.mjs` | which questions are marked, and with which weight |
| `functions/shared/sectionRecoveryRecord.mjs` | the second completion, the guard, `givenUntil` |
| `functions/shared/sectionRecoveryTurnIn.mjs` | waiting, waking, and going back to "turned in" |
| `functions/gradingFunctions.js` | `turnInOneSectionRecovery`, `expediteRecoveryTurnIns`, `advanceSectionRecovery`, `applyStudentAttendanceExtension` |
| `functions/shared/studentAssignmentOverrideStore.mjs` | `applyStudentControlsChange` wakes the row |
| **new to this list:** `functions/shared/studentAssignmentOverrides.mjs` | G6: the mark and `ownBeforePass` in the two views and in the page's reader. G8: `ownBeforePass`, written by `planStudentOverrideChange`, which both pass writes already go through, so `latePassStore.mjs` needs no change; and by `planStudentAbsorption`, the other writer of the record |
| `src/platform/recovery/` | `studentRecoveryModel.js`, `studentRecoveryDiscovery.js`, `teacherRecoveryAudit.js`, `teacherRecoveryRoster.js`; **new:** `studentRecoveryNotices.js` |
| `src/components/student/SectionRecoveryRunner.jsx`; **new:** `SectionRecoveryPanel.jsx` | only the open questions; the score so far |
| **new:** `src/platform/caseReview/completionAnalysis.js`, `attentionSummary.js`, `src/components/teacher/caseReview/CaseCompletionTab.jsx`, `CasePrintView.jsx` | open again, and until when |

`sectionDeadline.mjs` is read, not changed. No rule, index, collection or new function.

**Server functions whose behavior changes:** `advanceSectionRecovery`, `finalizeStudentResponseCheckpoints`, `expediteCheckpointsOnSectionClose`, `applyStudentAttendanceExtension`, `setStudentAssignmentControls`.

**First load:** `sectionRecoveryRecord.mjs` is in it, so the helper stays out of that file, and the guard must be weighed by the byte check.

## Order

1. The marking fix lands.
2. Cut 1, wording B, is applied again on that main and merges.
3. Cut 1C, before the release that first carries cut 1.
4. This cut, on the main that holds all three.

## Tests

**Written ahead:** `tests/platform/sectionRecoveryOpensAgain.test.mjs`, on this branch only, red on purpose, not offered. On main `e9327740c` with the four approved cuts and cut 1C: 29 tests, 25 red because the rule does not exist, 4 green that guard what must stay. On this branch by itself it cannot load, because cut 1 is not in it. Each fixture is checked inside its test before the rule is asked for. No code has made them green yet, so a fault in a test itself could still show up when the rule is built.

| Audit one's test | In the file |
|---|---|
| closed after a second Submit, and after the guard | G2; G1, G2 |
| raw score with the original above it | G1, "under a higher original" |
| lowered cap with a gain | G1, "a cap lowered" |
| raised weight with a wrong answer | G1, "a blank's weight raised" |
| one right and one not gradable | G3 |
| a question left out of the first score | G4 |
| a class date inside a Late Pass | G5 |
| the date removed | yes: every date, and the late date alone |
| a student briefly out of the class | yes, for the rule; the server's own path is owed below |

From the second and third reads: G6 by the page's own way, also for the student's own time and for a pass finished early; G7; G8 for two passes, a student's own time under a pass, a pass from before this cut, and what each pass writes; `givenUntil` stored, and a record without it. I added a teacher's settled Recovery, a woken row that can be woken again, and the support plan, with a class date moved to before the plan's end.

**Owed with the code:**

- **Emulator.** One of three saved, turned in, date extended, a second answered, closed: the score rises, the first mark is byte for byte the same, and Classroom hears the higher score once. For the class date, one student's extra time and an absence, each to the minute.
- **Emulator.** A student out of the class at the new close and back a day later; a Late Pass spent before the first close; nothing new saved leaves the record byte for byte the same; the date moved back before the student submits.
- **Late Pass.** The existing Late Pass suites pass unchanged.
- **Readers.** Each row of the reader table, and each sentence, with the state open, ended and closed.
- **Pins.** `finalizeStudentResponseCheckpoints`' queries unchanged, so the pinned list stays as it is.
