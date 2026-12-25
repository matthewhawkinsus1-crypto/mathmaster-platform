# A question's dialog, answered after the student has left it, clears nothing (lane `claude/lane-solver-anywhere-design`)

Box **d**, a fix: lost work on main. No word and no picture changes.

**What was wrong:** "Start this question over?" is asked in the app's own dialog, which stands above every screen. If the student went Back or Forward while it asked, the dialog stayed, and "Start over" pressed then cleared the saved work of the question they had left. Seen on main `bbd2fce5a9fd`, new student view, laptop and phone. "Start this question fresh?" and "Start a new problem?" are written the same way (read, not seen).

**Now:** each asks again, after the answer, whether this question's work is the one on the page. My Math Path keeps one question screen and puts the next question in it, so it is the work that is compared, not only the screen. Starting over also asks whether the question is still open: it may have closed while the dialog stood.

**As before:** answered on the question, each does what it did. A question that cannot open its saved work can still be started fresh when it is closed.

Held by `tests/platform/questionDialogAfterLeaving.test.mjs` and `tests/browser/teacherWorkflow/stepAlgebraOperandDraftJourneys.mjs` (`leftasking`).
