# The review before assigning says when questions come in different versions (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** with a section set to "Different versions, same difficulty", the preview under it read "Every student would receive identical questions." The setting works: each student does get their own version. The preview compared only difficulty and depth.

**What changes:** the preview says how many questions come in different versions, and marks each of them. It says "identical" only when that is true.

**What does not:** which questions any student receives, and their difficulty.

Held by `tests/platform/adaptivePreview.test.mjs` (which compares the preview with what the student's screen generates) and `tests/browser/teacherWorkflow/dol2ReviewHonorsJourneys.mjs`.
