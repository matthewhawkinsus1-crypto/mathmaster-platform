# The award button says what it does (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** in "+ Points", pressing "Award +1" with no reason chosen turned the button into "Retry", though nothing had been sent.

**What changes, for a teacher giving Class Points:** the button still says "Award +1" beside the message that asks for a reason.

**What does not:** after a send that did fail, the button says "Retry", as before. How points are sent and counted is the same.

Held by `tests/browser/teacherWorkflow/awardButtonSaysAwardJourneys.mjs`.
