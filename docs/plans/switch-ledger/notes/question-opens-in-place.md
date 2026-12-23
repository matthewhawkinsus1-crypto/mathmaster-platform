# A question opens on its work, on a slow computer too (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** opening a question scrolls the page so its work is in sight. The page stopped doing that after a second and a half. On a slow computer the tool arrived later, and it then opened too far down or above the screen: the turning planes opened with their top 133 to 167 pixels above a 1366 by 768 screen.

**What changes:** the page keeps aiming until the question's tool has arrived and settled. The question opens in the same place on every computer.

**What does not:** a student who scrolls, taps or types while it loads is left where they are. The questions, the answers and the scores are untouched, and so is the scroll after Submit.

**Lines another lane also edits:** in `src/app/student/assignmentWorkspaceView.jsx` only the "Loading this question…" line changes: it gains a class name.

Held by `tests/browser/teacherWorkflow/questionOpensInPlace.mjs`.
