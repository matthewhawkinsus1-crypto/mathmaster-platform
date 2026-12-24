# The STAAR question menu opens over the question (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** on a laptop, in STAAR practice, the menu by the question number opened behind the question's task card. "Strikethrough" and "Notepad" could not be seen or pressed there. On a phone it was right.

**What changes:** the question's header is drawn over the task card and the work bar, so its menu is too. One number in `src/components/staar/StaarShell.css`.

**What does not:** where anything sits, the menu's own lines, and every other screen.

Held by `tests/browser/teacherWorkflow/staarModeJourneys.mjs`.
