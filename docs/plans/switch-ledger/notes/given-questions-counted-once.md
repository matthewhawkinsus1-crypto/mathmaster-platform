# "What this student was given" counts questions, not tries (lane: polish fixes)

Box **a**, a visible change with no switch. Row 647 of the polish walk. The owner chose the words (Q477, 24 December 2026).

**What was wrong.** In the Gradebook, a student's Details said "All 9 questions were delivered exactly as authored" above six questions. It counted every try: a question tried three times was three. It also said "All" when the student had answered only some of the questions.

**What changes.** Each question is counted once, and the line says which ones it means: "The 6 questions answered so far were delivered exactly as authored." The line about adapted questions, "2 of 6 questions were adapted", counts the same way. Its words are as they were.

**What does not change.** No grade, and nothing a student sees. The line still counts only questions the student has answered.

Held by `tests/platform/gradeEvidence.test.mjs` and `tests/browser/teacherWorkflow/gradebookTableJourneys.mjs`.
