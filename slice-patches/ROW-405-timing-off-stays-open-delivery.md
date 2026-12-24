# ROW-405: an exit ticket with its timing off stays open

> **Cut again, 24 December, on main `df50a21a8`** with #955, #960 and #962 joined (`joins-df50a21a/`). Sha256 `ecfbc0f61a608c4d33311fc7ac95e33917ffc2b87ca39335b39e5418d6ba34ee`. Base tree `9383d3fe02d7bdd01a8165237dfa9fd1cb2d3117`, result tree `f8966028a450947a6a21986af10878441374a8f6`. Against the cut before, what differs is its ledger record; every program and test line is the same. Trees and full-suite results named below are the earlier cut's; the full suite on this one is still to run.

Polish walk row 405. The owner said yes (Q327, 23 December). It needs a functions deploy.

**For the owner:** when a teacher turns an exit ticket's timing off, it now stays open until the lesson itself closes, instead of being handed in and graded five minutes before the bell.

| | |
| --- | --- |
| Patch | `ROW-405-timing-off-stays-open.patch` |
| sha256 | `ecfbc0f61a608c4d33311fc7ac95e33917ffc2b87ca39335b39e5418d6ba34ee` |
| Base | The main that #934, #960 and #962 leave, joined as in `joins-29a1c4f6/`: tree `0a61547b01f9`. It lands after #962 |
| Resulting tree | `312020a396937cf6b595bf54a5d6b4323d8a962c` |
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
- First load, compressed / written: student Home +7 / +22 bytes (2,085 left), teacher Home +8 / +22, sign-in +7 / 0.
- 684 related tests pass on this cut.
- Against the cut before (`aeb621c6`) only the ledger record and its note differ, to say the owner's yes. No code or test line changed.
- The patch file is unchanged since it was cut on tree `6ef1fced69ab` (result `f787b9ade55b`), where the checks above were made. #954 has since repaired three test files, in two steps, which gives the trees in the table.
- Full platform suite on this cut, tree `94cf1346fc16` (after the first of those steps): 22,697 tests, 22,695 pass, 0 fail, 2 skipped.
- Audits four and eleven: take on this cut, on the clean full suite above. Audit four ran the emulator files again on this code: 21 files, 159 tests, 0 fail.
- Full platform suite, the cut before with row 494, the CI check and the timing patch, tree `0aa998792886`: 22,459 tests, 22,457 pass, 0 fail, 2 skipped. Audit four ran the emulator files: 159 of 159.
- Full platform suite, on the earlier cut: 22,221 tests, 22,219 pass, 0 fail, 2 skipped (the two always skipped).

## To know

- **"Off" is not always a teacher's choice.** Assignment Review has saved it on lessons where nobody had set it. `EXIT-TICKET-TIMING-NEVER-SET.patch` stops that and lands with this patch or before it. Lessons already saved that way stay off, so with this patch they stay open until the lesson's deadline.
- Cut again from `c26a28e8` on `REOPENED-WARM-UP` (#948): the condition is the same; the ledger file now holds both records; one test also turns the timing off after a reopening, which audit four asked for. That test goes red if a reopening is made to outrank "off".
- **The lesson's own final deadline still counts.** An answer chosen and never sent is handed in then, as in Classwork. The owner's yes says it: open until the lesson closes.
- Recovery for an untimed exit ticket now waits for the end of the lesson's day.
- Grades already made final this way are not repaired.
- No Firestore read added (by reading the code). The assignments lane counted 72 functions that load this file; a release has to name them.

**Departure** from the assignments lane's suggested change, which kept `teacherClosed` and `teacherRecovery` as exceptions: every teacher action that sets those also turns the timing on, so "off" is always the later choice, and the student's page already reads it that way.

**Not checked:** the page walked in a browser; the rules and other emulator suites; a real server.
