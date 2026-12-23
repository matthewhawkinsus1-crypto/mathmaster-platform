# ROW-405: an exit ticket with its timing off stays open

Polish walk row 405. Waits for the owner's yes, and needs a functions deploy.

**For the owner:** when a teacher turns an exit ticket's timing off, it now stays open until the lesson itself closes, instead of being handed in and graded five minutes before the bell.

| | |
| --- | --- |
| Patch | `ROW-405-timing-off-stays-open.patch` |
| sha256 | `c26a28e85a7391bc7a9d966d788bb83dee31fdfcd59bc6db77a8101795fe4b0f` |
| Base | `main` `c9734b4b6bbe` |
| Resulting tree | `7c23ac12197abd07ddaa54e5f181de0dd28e0497` |
| Change | One condition in `resolveAuthoritativeClose`, `functions/shared/sectionDeadline.mjs` |

## Reproduced on main

The real scheduled job (`finalizeStudentResponseCheckpoints`) on the Firestore emulator; a two-question exit ticket; one wrong answer chosen and not sent.

| Timing | main | with the patch |
| --- | --- | --- |
| On | Handed in at the exit ticket's close; question 1 used up after one try; grade 0, final | The same |
| Off | The same as on | Question untouched, no grade, the saved answer waits for the lesson's final deadline |

## Checks

- New tests (`tests/platform/exitTicketTimingOffClose.test.mjs`): 4 pass. With the fix taken out, 3 of 4 fail.
- Ledger exit 0; lint 0.
- First load, compressed / written: student Home +16 / +22 bytes (7,092 left), teacher Home +19, sign-in -2 compressed.
- Full platform suite: 22,221 tests, 22,219 pass, 0 fail, 2 skipped (the two always skipped).

## To know

- **"Off" is not always a teacher's choice.** Assignment Review has saved it on lessons where nobody had set it. `EXIT-TICKET-TIMING-NEVER-SET.patch` stops that and lands with this patch or before it. Lessons already saved that way stay off, so with this patch they stay open until the lesson's deadline.
- To be cut again on `REOPENED-WARM-UP` (#948) once it merges: both add the same new ledger record.
- **The lesson's own final deadline still counts.** An answer chosen and never sent is handed in then, as in Classwork. The lead's words were "nothing is handed in or finalized by the clock"; asked whether that includes the lesson's deadline.
- Recovery for an untimed exit ticket now waits for the end of the lesson's day.
- Grades already made final this way are not repaired.
- No Firestore read added (by reading the code). The assignments lane counted 72 functions that load this file; a release has to name them.

**Departure** from the assignments lane's suggested change, which kept `teacherClosed` and `teacherRecovery` as exceptions: every teacher action that sets those also turns the timing on, so "off" is always the later choice, and the student's page already reads it that way.

**Not checked:** the page walked in a browser; the rules and other emulator suites; a real server.
