# ROW-232: a Warm-Up or exit ticket that closed unanswered

Polish walk row 232. Waits for the owner's yes. No server change.

**For the owner:** when a Warm-Up or exit ticket closes and a student answered nothing, the student now reads "No answer can be turned in now" and "0 of 1 done", instead of "Your saved response is available for review" and "All submitted".

| | |
| --- | --- |
| Patch | `ROW-232-closed-unanswered.patch` |
| sha256 | `b827124008e5956ac2eb0ffcf18601168d0872f3a91a7bcc4debb2eb52341f10` |
| Base | `main` `5e709c6d28ac` |
| On main `dc8f618d28a3` | applies cleanly, tree `ca66a1e6009fae74a7dca95fc1cbf1c4dc7f926d`; 2,581 related tests pass, browser check clean; the full suite was not run there |
| Resulting tree | `c4c5aab39705fc45c96c6d368241dc2700f1673c` |
| Changed | `assignmentWorkspaceView.jsx`, `assignmentNavigator.js`, `dolCloseCopy.js` |

## What the student sees (made-up school, nothing answered, both closed)

| | main | with the patch |
| --- | --- | --- |
| Overview, Warm-Up | "1 of 1 done", "0/1 answered", "Closed · not started" | "0 of 1 done", "0/1 answered", "Closed · not started" |
| Overview, exit ticket | "All submitted", "Closed · not started" | "0 of 1 done", "Closed · not started" |
| The exit ticket | "Time is up for this exit ticket. Your saved response is available for review, but no new submission is allowed." | "Time is up for this exit ticket. No answer can be turned in now." |
| The Warm-Up | "Your teacher closed the Warm-Up for this class. Your saved work is available for review, ..." | "The Warm-Up is closed for this class. No answer can be turned in now." |

A phone has no overview; there the two sentences change. A question with an answer in it reads as before. Pictures: `ROW-232-shots/`.

The words do not say "you did not answer", because just after the bell the server may still be turning in the student's latest completed answer. When it does, the count and the sentence follow.

## Checks

- `tests/platform/closedUnanswered.test.mjs`: 3 pass; with main's code put back, 3 fail.
- `tests/browser/teacherWorkflow/closedUnansweredJourneys.mjs`: 20 checks, no findings, 1366 and 390. On main's code: 10 findings. It now runs in the CI workflow.
- Audit eleven took the earlier cut (`fc844bfe`) and asked for one more test: a student who answered the Warm-Up and missed is still told that their work is there. It is in, and fails at both sizes when that rule is taken out. Only the browser check and its CI step changed.
- Ledger exit 0, its test 14 of 14, lint 0.
- First load, compressed / written: student Home +150 / +376 bytes (6,969 left under the limit), teacher Home +143 / +376, sign-in -5 / 0.
- Full platform suite, on the earlier cut: 22,220 tests, 22,218 pass, 0 fail, 2 skipped (the two always skipped).
- Firestore reads added: none.

## Meets other patches

The blank-submit lane's `REOPENED-WARM-UP` (#948), `ANSWERS-AFTER-SOLUTIONS` and `LATE-ARRIVALS`: no shared file, and either order gives the same tree.

`WARMUP-CLOSED-WORDS` and `BELL-OFFLINE-ANSWER-WORDS`: source applies cleanly, one ledger record each conflicts. `VERDICT-IN-THE-STRIP`: applies cleanly. Pull requests #925 and #934 were not tried. `QuestionEngine.jsx` is not touched: its own fallback sentence is never reached from an assignment.

## Not checked, or not covered

- Dark mode, a real server, a screen reader; the moment the server turns in an answer after the bell.
- The words when the teacher closes the exit ticket by hand: unit test only.

## Seen on main, not changed

After the close, the question still shows an answer box and "Draft saved on this device. You may keep working."
