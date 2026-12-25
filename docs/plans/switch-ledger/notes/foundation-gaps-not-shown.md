# "Foundation gaps 0" is taken off two screens (lane: polish fixes)

Box **a**, a visible change with no switch. The owner asked for it (Q460, 24 December 2026); the merge waits for the owner's own yes.

**What was wrong.** The student's Learning Profile showed "Foundation gaps 0, none blocking current work", and the Path Simulator showed the same 0. The app does not work that number out, so it read 0 for every student, even one with no work yet.

**What changes.** The tile is gone from both screens. The figures beside it stay as they are.

**What does not change.** Nothing else reads differently, and no work is chosen differently. Working the number out is a separate job and is not approved.

Held by `tests/platform/foundationGapsNotShown.test.mjs` and `tests/browser/teacherWorkflow/reviewClaimsNoRecentWorkJourneys.mjs`.
