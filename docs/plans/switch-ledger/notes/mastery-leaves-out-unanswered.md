# TEKS & Mastery says that unanswered questions are left out (lane: polish fixes, row 586)

Box **a**, a visible change with no switch. The owner approved the words (Q463); the merge waits for the owner's own yes.

**What was wrong:** for one student, TEKS & Mastery said "Meets", 77%, and the Gradebook said 26% on the same lesson. The student had answered 9 of 29 questions. Nothing said why the two numbers differ.

**What changes, for a teacher:** one gray line above the Student Matrix: "Questions a student has not answered are left out."

**What does not:** every percentage, every level, the Gradebook, and what a student sees.

Held by `tests/platform/masteryLeavesOutUnanswered.test.mjs`, which holds the sentence to what the program does, and `tests/browser/teacherWorkflow/standardsPageJourneys.mjs`.
