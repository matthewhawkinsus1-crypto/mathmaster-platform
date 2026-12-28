# A student's permanent deletion is behind "More…" (lane: demo school administrator)

Box **a**, a visible change with no switch. **The owner said yes on 27 December 2026 (Q606).** From polish walk row 205.

**Where:** Administration, Accounts & sign-in, every student's row. Only the root administrator sees either button.

| Today | Proposed |
| --- | --- |
| "Permanently delete" stands beside "Edit name" and "Reset PIN" on every row | "More…" stands there. Pressing it opens a line under that row, with the button in it |
| The row does not say what else could be done | "Deleting erases the student's account and their work, and cannot be undone. To only take them out of a class or stop their sign-in, use Classes & rosters." |

**What does not change:** the deletion itself, and its dialog, which still asks for the student ID to be typed.

It edits one browser check, `tests/browser/teacherWorkflow/adminAnswerInSightJourneys.mjs`: it presses "More…" first, and now also checks that no row offers the deletion at once. What it checked before is checked as before.

Held by `tests/platform/deleteBehindMore.test.mjs`.
