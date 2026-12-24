# A notice never covers a dialog's buttons (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** in the question editor the notice that says to save lay over "Save Assignment Questions". In Assignment Review on a small laptop it lay over "Create & Assign".

**What changes:** in both dialogs the notice stands above the row of buttons.

**What does not:** every notice's words and how long it stays, and where notices stand everywhere else.

**With #944:** when Review / Edit Setup says above its buttons why nothing was saved, a notice sits above that reason too. The words of the reason are #944's and do not change.

Held by `tests/browser/teacherWorkflow/noticesAboveFooterJourneys.mjs`.
