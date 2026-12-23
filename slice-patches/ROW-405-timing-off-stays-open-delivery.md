# ROW-405: an exit ticket with its timing off stays open

Polish walk row 405. Waits for the owner's yes, and needs a functions deploy.

**For the owner:** when a teacher turns an exit ticket's timing off, it now stays open until the lesson itself closes, instead of being handed in and graded five minutes before the bell.

| | |
| --- | --- |
| Patch | `ROW-405-timing-off-stays-open.patch` |
| sha256 | `aeb621c6f0823df9b265569fe65dcf51a1b505c068a44f37828934f03166b34f` |
| Base | `main` `c31cb695c453`, which has `REOPENED-WARM-UP` (#948) |
| Resulting tree | `cfb86917340660d90250f5953be82aed712734b5` |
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
- First load, compressed / written: student Home +11 / +22 bytes (3,930 left), teacher Home +13 / +22, sign-in +3 / 0.
- 264 related tests pass on this cut.
- Full platform suite, this cut with row 494, the CI check and the timing patch, tree `0aa998792886`: 22,459 tests, 22,457 pass, 0 fail, 2 skipped. Audit four ran the emulator files: 159 of 159.
- Full platform suite, on the earlier cut: 22,221 tests, 22,219 pass, 0 fail, 2 skipped (the two always skipped).

## To know

- **"Off" is not always a teacher's choice.** Assignment Review has saved it on lessons where nobody had set it. `EXIT-TICKET-TIMING-NEVER-SET.patch` stops that and lands with this patch or before it. Lessons already saved that way stay off, so with this patch they stay open until the lesson's deadline.
- Cut again from `c26a28e8` on `REOPENED-WARM-UP` (#948): the condition is the same; the ledger file now holds both records; one test also turns the timing off after a reopening, which audit four asked for. That test goes red if a reopening is made to outrank "off".
- **The lesson's own final deadline still counts.** An answer chosen and never sent is handed in then, as in Classwork. The lead's words were "nothing is handed in or finalized by the clock"; asked whether that includes the lesson's deadline.
- Recovery for an untimed exit ticket now waits for the end of the lesson's day.
- Grades already made final this way are not repaired.
- No Firestore read added (by reading the code). The assignments lane counted 72 functions that load this file; a release has to name them.

**Departure** from the assignments lane's suggested change, which kept `teacherClosed` and `teacherRecovery` as exceptions: every teacher action that sets those also turns the timing on, so "off" is always the later choice, and the student's page already reads it that way.

**Not checked:** the page walked in a browser; the rules and other emulator suites; a real server.
