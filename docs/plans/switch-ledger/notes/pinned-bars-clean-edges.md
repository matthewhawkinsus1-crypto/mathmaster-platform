# The pinned task card and work bar no longer cut the work into pieces (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** on a laptop the task card stays at the top of a question and the bar with Undo, Calculator and Submit stays at the bottom. Both were narrower than the work and partly see-through, so half-cut words and lines showed beside and behind them.

**What changes:** each is now a plain strip as wide as the question. The work slides under one clean edge. The grey blocks beside the task card are gone.

**What does not:** every button in both, where it sits and what it does; phones; Work View; what stays pinned.

Held by `cleanEdges` in `tests/browser/teacherWorkflow/assignmentChromeJourneys.mjs`.
