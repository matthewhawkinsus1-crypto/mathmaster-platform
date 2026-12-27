# The inspector names a teacher's result only when there is one (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** in Grades, Details, Inspect Response, a question no teacher had touched read "Teacher-assigned result: Incorrect / 0%", and "Audit History: Unavailable" (polish walk, row 462).

**What changes, for a teacher who opens Inspect Response, on a laptop or a phone:** until a teacher changes the grade, only the automatic result is shown, and there is no empty history. After a change, both results and the history show as before.

**What does not:** no grade, score, button or stored record. No word is new. If a teacher restores the automatic score, the history of what was done stays.

Held by `tests/browser/teacherWorkflow/inspectorSaysWhoGradedJourneys.mjs`.
