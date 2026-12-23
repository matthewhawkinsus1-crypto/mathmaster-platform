# LATE-ARRIVALS (the owner's Q276)

An answer that reaches the server after the assignment closed waits for the teacher, unless the server already held
the same answer, saved with its own clock before the close.

| | |
| --- | --- |
| Base | ANSWERS-AFTER-SOLUTIONS (tree `1f53043593653feb6066ead95c85b29bd9884bed`); lands after it |
| Tree after it | `375b95f5f36c8e6f3fd9347bf29c2c09f3a087e1` |
| Patch | `LATE-ARRIVALS.patch` |
| sha256 | `8a0af53dc972729203d759e5eb9ecd04031a8e0ea043a02792f245d05533fe19` |
| Switch ledger | box (a), Q276 and Q278 |

To land in one pull request with ANSWERS-AFTER-SOLUTIONS, apply `LATE-ARRIVALS-LEDGER-WITH-ANSWERS.patch` (sha256
`177a3b3a8c838451aa34a0908a543b617b24c38d860c6bb518d3357566f8610b`) straight after this one, in the same commit. It
changes ledger records only, one file. Leave it out when each lands in its own pull request.

**It needs a Functions deploy, before Hosting.** One callable is new: `reviewLateAnswers`.

**What a student reads,** on the question and on Home:

> Your answer arrived after the assignment closed. Your teacher will decide if it counts.

**What a teacher sees:** "Answers that arrived after the close", one row for each student and assignment, with Count
and Do not count. It is on Home only when some wait, never while a class is in session or the room is projected,
and in Grading, To review. It shows which questions and when they arrived, not the answers.

**The owner's yes (Q278):**

1. An answer counts by itself if it arrives within **10 minutes** of the close, for a slow connection.
2. Until the teacher decides, the question stays unanswered in the gradebook.

## How it works

- `functions/shared/lateArrivals.mjs` is the rule. The proof is a saved draft with the server's own time from before
  the close: same student, assignment, question and answer.
- A held answer is kept whole in its receipt. There is no new collection, rule or index.
- Counting it sends it through the ordinary marking, in the order the answers were made. A class's own teacher
  decides, and only for a student still in the class.
- An answer the teacher does not count stays in its receipt. Nothing already recorded is marked again.
- **An answer the teacher does not count uses up none of the student's tries.** The next try at that question can be
  recorded once every earlier one is recorded or decided, whether it came late too or in time that a teacher added.
  This is the lane's proposal; it follows from "not counted" and the owner has not been asked about it by itself.

## Limits

- The close is the assignment's own. A section closed earlier, a Warm-Up's window and Tests are as before.
- One step of a step-by-step question always goes to the teacher: no saved draft holds it.
- Only the latest saved draft is kept, so an answer changed after the close goes to the teacher.
- "Do not count" cannot be undone on the page.
- After "Do not count", a page that is still open shows that try as used until it is loaded again.
- If the teacher does not count a late request for a new version of a question, late answers to that new version
  cannot be counted, and the teacher is told so.
- In the new teacher view it shows in Grading, To review, and not on Home.
- An answer from a student who has changed class stays uncounted.

## What to deploy

The functions of ANSWERS-AFTER-SOLUTIONS except `recordClosedPractice`, and `finalizeStudentResponseCheckpoints,
reviewLateAnswers, sweepStudentResponseCheckpoints`.

## Checks

- Its own tests: `tests/platform/lateArrivals.test.mjs`, and eleven through the signed-in callables on the emulator.
  33 planted faults, each red. That a checkpoint saved in time counts is shown at unit speed: the emulator's own
  time cannot be set back.
- Signed-in callable suite, with this lane's patches together: 142 of 142. Other emulator files that go through submission 136 of 136.
- Two emulator files changed what they expect, as this rule means them to: late work with no saved draft is held, and
  counts once the teacher says so. No test was removed.
- Full platform suite on this patch's own tree, run by an auditor: 22,312 tests, 22,310 pass, 2 skipped, none failed.
- Full platform suite with this lane's patches together: 22,343 tests on main `0d0883f23`, 22,340 pass,
  2 skipped. One failed: the combined test tree had one ledger file's rows out of order. No patch has that fault, and
  the test passes on each patch and on the combined tree once sorted.
- The teacher's panel in a browser at 1366 by 768 and 390 by 844, against a stand-in server: list, count, do not
  count, nothing waiting, and a failure. No sideways scroll.
- First load, gzip as the budget counts it: student home 686.6 KB, teacher home 798.3 KB. The check passes.
