# Nothing is stamped over a right answer (lane: polish fixes)

Box **a**, a visible change with no switch. The owner approved it: row 23 (Q347), and "Correct" on coming back (Q384).

**What was wrong:** when a student answered correctly, a large tilted "✓ CORRECT" was drawn across their own answer. The answer was hard to read, and the screen had already said "Correct" beside it and again in the green box below.

**What changes:**

- The large tilted word and its tick are gone.
- When the student comes back to the question later, a small green "Correct" stands at the top of the work, in the place where a missed question says "Incorrect". Without it only "Question complete" would be left.

**What does not:** right after answering, "Correct" beside each answer, "Correct! This question is complete.", "See why it works", the section's own card and the way on. Where results are held (a quiz, a Test, an exit ticket), nothing is told, as before.

Held by `tests/platform/submitAndFinish.test.mjs`, `tests/platform/closedVerdictChipPlacement.test.mjs`, `tests/platform/planePointLabels.test.mjs` and `tests/browser/teacherWorkflow/submitAndFinishJourneys.mjs`.
