# A content upgrade says it saved once (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** the dialog said "Upgrade complete." twice, and a notice said it again over the Done button.

**What changes:** the dialog says it once and Done is in the clear. If a panel did not refresh, the dialog says so, in the words it already had.

**What does not:** what an upgrade does, what it saves, and every other word.

Held by `tests/browser/teacherWorkflow/contentUpgradeSaidOnceJourneys.mjs`.
