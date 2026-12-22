# A Recovery turns saved answers in when its time ends: design

**Superseded.** The rule as built is in the ledger note inside `slice-patches/cut-1-recovery-turns-in-saved-answers.patch`. Three things differ from this page: a teacher's replacement question also turns in (Q205a), Recoveries open on release day close the old way (Q205b), and a final date moved earlier is acted on at the new date.

Design only. Written 2026-12-22 on main `4d3a1e29f`, for finding 29 and the owner's answer to Q196:
"A Recovery turns saved answers in when its time ends, as an exit ticket does, and the screen shows the closing time. Forward only; no stored Recovery is regraded."

This is a grading rule. It needs an audit that reads grading before it merges.

## What happens today (reproduced on the emulators)

A student saves one right answer of three and stays on the page. The final submission date passes. 22 seconds later the page still offers "Submit Exit ticket Recovery (1/3 saved)". Pressing it is refused: "The final submission date has passed, so this Recovery can no longer be submitted. Your original score stands." The stored record stays `inProgress` with no score, and the saved answer is still in the student's draft.

## How the exit ticket does it

1. The student's page keeps the finished answer in `studentResponseCheckpoints` (`src/app/student/studentOutbox.js`), stamped with the server's time.
2. Every minute `finalizeStudentResponseCheckpoints` (`functions/gradingFunctions.js:422`) takes the ones whose time is up.
3. `decideCheckpointFinalization` (`functions/shared/responseCheckpointFinalizer.mjs`) works the real close out again from the assignment, the schedule and the student's own extension, then grades the raw answer on the server.

## The same rule for a Recovery

When the student's own final submission date passes, the server submits the answers saved by then. It uses the code the Submit button uses today (`runSectionRecoveryAction`, action `submit`), so grading, the cap and "keep the higher score" do not change. **A turned-in Recovery can never lower a score.**

| Case | What the exit ticket does today | So a Recovery |
|---|---|---|
| Some questions not answered | An unfinished answer is not turned in (`incomplete-at-close`). A blank counts as 0 in the section. | Same. A question with no saved answer counts as 0, as it does when a student presses Submit now. |
| Nothing saved at all | No attempt is written. | Nothing is written. The original stands. |
| The original is missing ("Ben") | The answer counts. No earlier record is needed. | It counts. One of three right gives 33% where there was no score. |
| An answer that reached the server after the close | Not counted (`acknowledged-after-close`). | Not counted. |
| The date moved later before the close | Looked at again at the new time (`reschedule`). | Same. |
| Held for the teacher | No such state. **Not settled: question 1.** | Left alone in this design. |
| Closed before the change | Not applicable. | Left alone. |

**Proving an answer was saved in time.** The saved answers are one document the student's own page writes, and each answer's time comes from the device clock, which cannot be trusted. The server therefore reads that document *as it stood at the closing time*. Firestore allows this for the last hour, and it worked on the emulator. If the job runs more than an hour late, it uses the document only when its server time is not after the close. Otherwise it turns nothing in and logs it.

**Finding the ones that are due.** Recoveries sit inside each student's grades document and cannot be searched by date. So Start also writes a small row in `studentResponseCheckpoints`, with its own status, `recovery-open`, and the closing time. The same one-minute job reads those rows. The row only says when to look; everything that decides a grade is read again from the grades document.
- No new function, collection, rule or index. The index on status and time exists, with its district twin.
- The status must not be `active`. An `active` row would hold that student's Classroom grade (`readPersistencePending`, `functions/functionsCommon.js:1242`).

## Stored states it leaves alone

`practicing`, `unlocked`, `completed`, `held` (both kinds), and `inProgress` where the date passed before the release or nothing was saved. No migration and no backfill. Only an `inProgress` Recovery that has a `recovery-open` row, and whose date passes after the release, is changed: to `completed`, or to `held` if MathMaster cannot grade enough of it, exactly as Submit does.

## What people see

| Who, when | Before | After (proposed words) |
|---|---|---|
| Student, working | No closing time | "Closes Tue, Dec 22, 4:01 PM. When time ends, your saved answers are turned in. A question with no saved answer counts as incorrect." |
| Student, at the close | Nothing changes; Submit is still offered | The answer box and Submit go away: "Time is up. Your saved answers are being turned in." Then the usual result page. |
| Student, result | "The final submission date passed before this Recovery was submitted, so your original score stands." | The usual Original, Recovery and Final, with "Time ended, so your saved answers were turned in." The old sentence stays when nothing was saved. |
| Teacher, Details | "Closed — not submitted by the final submission date (original stands)" | "Completed — saved answers turned in when time ended", with the usual scores. The old line stays when nothing was saved. |

The words are visible changes and need the owner's yes.

## Files

**Grading code and functions (needs the integrator's word, by file)**
- `functions/gradingFunctions.js`: `advanceSectionRecovery` (callable; Start also writes the row) and `finalizeStudentResponseCheckpoints` (the minute job; turns in what is due)
- `functions/shared/sectionRecoveryActions.mjs`: lets the server run Submit at the close, which it refuses today
- `functions/shared/sectionRecoveryRecord.mjs`: keeps "turned in by the deadline" on the record
- NEW `functions/shared/sectionRecoveryTurnIn.mjs`: the decision (turn in, look again later, nothing saved, leave alone)
- NEW `functions/shared/recoveryAnswerDraft.mjs`: reads saved answers; moved from the browser file below so both sides share it

**Screens**
- `src/platform/recovery/recoveryAnswerDrafts.js` (imports the moved part)
- `src/components/student/SectionRecoveryRunner.jsx`
- `src/platform/recovery/studentRecoveryModel.js`
- `src/platform/recovery/teacherRecoveryAudit.js`

**Tests and records:** two new test files (below), and switch-ledger rows and notes.

**Not touched:** `sectionRecoveryGrade.mjs`, `sectionRecoveryEligibility.mjs`, `sectionRecoveryProjection.mjs`, `responseCheckpointFinalizer.mjs`, both Classroom grade triggers, rules, indexes, district files.

**Release order:** functions before Hosting. `finalizeStudentResponseCheckpoints` goes before `advanceSectionRecovery`, so no row waits for a job that does not know it.

## How it is tested

- `tests/platform/sectionRecoveryTurnIn.test.mjs`: every row of the first table, and each state left alone compared byte for byte.
- `tests/integration/sectionRecoveryTurnIn.test.mjs`, on the Firestore emulator with the real callable and the real job: one of three saved; missing original; nothing saved; an answer written after the close; the date moved later; the job run twice (one result); a Recovery already closed (unchanged); a student changing their own row (no gain); Classroom told once and not held while the row waits.
- The student's and teacher's screens driven on the emulators, with pictures at 1366 by 768.
- Every new test is seen red with its behaviour broken.

## Known limits

- The grade changes up to about a minute after the date. An export made in that minute has the old score, as with an exit ticket.
- If a question would not display on the student's device but the server can rebuild it, it counts as not answered at the close. When a student presses Submit, the same question goes to the teacher. The device's note about it is not saved on the server.
- If a teacher moves the date *earlier*, the turn-in still happens at the time first written on the row. The new, earlier close decides which answers count; if that was more than an hour before, the second check above applies.

## Questions for the owner

1. **A held Recovery where the teacher issued a replacement question.** The student saves an answer to it but does not press Submit before the date. Turn it in too? *Recommendation: yes, the same rule.* It adds one callable to the list, `resolveHeldSectionRecovery`. Until answered, these are left alone.
2. **A Recovery already started, and still open, on the day this is released.** It has no row yet. Should it get one when the student next opens it? *Recommendation: yes.* No finished Recovery changes. One the student never reopens ends as today.
