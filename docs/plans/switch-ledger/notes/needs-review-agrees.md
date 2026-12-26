# Grade Export does not contradict itself (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** on a lesson where one student's grade waits for the teacher, the row said "112 finalized grades" and then "No finalized grade could be produced yet".

**What changes, for a teacher:** when the lesson has finalized grades, the row says "Needs review" and "Open the grades to check." The false half of the sentence is gone.

**What does not:** a lesson with no finalized grade says what it said before. Every grade, what can be exported, and every button are the same.

Held by `tests/browser/teacherWorkflow/needsReviewAgreesJourneys.mjs` and `tests/platform/needsReviewAgreesWithItsCount.test.mjs`.
