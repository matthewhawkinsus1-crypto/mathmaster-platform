# Switch ledger notes: LATE-ARRIVALS

Box (a): the owner's yes to Q276. An answer that reaches the server more than 10 minutes after the assignment
closed for that student waits for the teacher, unless the server already held the same answer, saved with its own
clock before the close. The rule is in `functions/shared/lateArrivals.mjs`.

The answer is kept whole in its receipt (`studentSubmissionReceipts`, disposition `held-for-teacher`): no new
collection, rule or index. `reviewLateAnswers` lists what waits in the caller's classes, without the answers, and
counts the ones the teacher chooses through the ordinary path. An answer the teacher does not count stays in its
receipt. Nothing already recorded is marked again.

The close is the assignment's own. A section closed earlier, a Warm-Up's window and Tests are as before.

**The student reads:** "Your answer arrived after the assignment closed. Your teacher will decide if it counts."

**The teacher sees** "Answers that arrived after the close" on Home, only when some wait and never while the room
is projected or a class is in session, and in Grading, To review.
