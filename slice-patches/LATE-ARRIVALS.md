# LATE-ARRIVALS (the owner's Q276)

An answer that reaches the server after the assignment closed waits for the teacher, unless the server already held
the same answer, saved with its own clock before the close.

| | |
| --- | --- |
| Base | ANSWERS-AFTER-SOLUTIONS (tree `70171f390cc40da74b9da73254c9c4ed2e2c5b16`); lands after it |
| Tree after it | `1d36b95bb0542f0eac87368f94c674e100b54ad5` |
| Patch | `LATE-ARRIVALS.patch` |
| sha256 | `2027a61f433220786d2795c5717882fe0318df9fcd215907079430e56fe7f2fc` |
| Switch ledger | box (a), Q276 |

**It needs a Functions deploy, before Hosting.** One callable is new: `reviewLateAnswers`.

**What a student reads,** on the question and on Home:

> Your answer arrived after the assignment closed. Your teacher will decide if it counts.

**What a teacher sees:** "Answers that arrived after the close", one row for each student and assignment, with Count
and Do not count. It is on Home only when some wait, never while a class is in session or the room is projected,
and in Grading, To review. It shows which questions and when they arrived, not the answers.

**For the owner to decide:**

1. An answer counts by itself if it arrives within **10 minutes** of the close, for a slow connection. Is 10 right?
2. Until the teacher decides, the question stays unanswered in the gradebook. Is that right?

## How it works

- `functions/shared/lateArrivals.mjs` is the rule. The proof is a saved draft with the server's own time from before
  the close: same student, assignment, question and answer.
- A held answer is kept whole in its receipt. There is no new collection, rule or index.
- Counting it sends it through the ordinary marking, in the order the answers were made. A class's own teacher
  decides, and only for a student still in the class.
- An answer the teacher does not count stays in its receipt. Nothing already recorded is marked again.

## Limits

- The close is the assignment's own. A section closed earlier, a Warm-Up's window and Tests are as before.
- Only the latest saved draft is kept, so an answer changed after the close goes to the teacher.
- "Do not count" cannot be undone on the page.
- In the new teacher view it shows in Grading, To review, and not on Home.
- An answer from a student who has changed class stays uncounted.

## What to deploy

The functions of ANSWERS-AFTER-SOLUTIONS except `recordClosedPractice`, and `finalizeStudentResponseCheckpoints,
reviewLateAnswers, sweepStudentResponseCheckpoints`.

## Checks

- Its own tests: `tests/platform/lateArrivals.test.mjs`, and eight through the signed-in callables on the emulator.
  18 planted faults. 16 were red at first. One then got a test. The other removed a line that did nothing, and the
  line is gone.
- Signed-in callable suite 123 of 123. Other emulator files that go through submission 136 of 136.
- Two emulator files changed what they expect, as this rule means them to: late work with no saved draft is held, and
  counts once the teacher says so. No test was removed.
- Full platform suite, with the step-credit and late-answer patches together: 22,207 tests, 22,205 pass, 2 skipped, none failed.
- The teacher's panel in a browser at 1366 by 768 and 390 by 844, against a stand-in server: list, count, do not
  count, nothing waiting, and a failure. No sideways scroll.
- First load, gzip as the budget counts it: student home 692.6 KB, teacher home 804.2 KB. The check passes.
