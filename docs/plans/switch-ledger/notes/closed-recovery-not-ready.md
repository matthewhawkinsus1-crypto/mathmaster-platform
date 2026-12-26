# A closed lesson's Recovery is not "Ready" (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** on a lesson that closed days ago, Assignment details said in green "Ready: a student who needs it can recover the Warm-Up and the DOL", above a count of the students for whom it was closed.

**What changes, for a teacher:** past the lesson's final date, the box says "Closed" and "The final submission date has passed, so Recovery is closed." The product already says both, to students. Beside a student who did not recover, the list still says "The final submission date passed; the original stands."

**What does not:** an open lesson, Pre-Flight, a section that was never ready, and who can take a Recovery. If the class list shows a student who still can, one given more time, the box reads "Ready" as before.

Held by `tests/browser/teacherWorkflow/closedRecoveryNotReadyJourneys.mjs` and `tests/platform/closedRecoveryNotReady.test.mjs`.
