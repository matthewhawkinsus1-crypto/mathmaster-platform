# The case review's timeline waits for a lesson to open (lane: polish fixes)

Box **a**, a visible change with no switch. The owner asked for it (Q462, 24 December 2026); the merge waits for the owner's own yes.

**What was wrong.** On 16 December the timeline said a lesson was "assigned" and "Released to the student's class" on 18 December. It had not happened.

**What changes.** That line is left out until the lesson opens. The number of events at the top of the timeline goes down by one for each such lesson. Print and export follow the screen.

**What does not change.** The lesson's due date is still listed, and the lesson still counts wherever it counted before.

Held by `tests/platform/caseReviewTimeline.test.mjs` and journey C8 in `tests/browser/teacherWorkflow/caseReviewJourneys.mjs`.
