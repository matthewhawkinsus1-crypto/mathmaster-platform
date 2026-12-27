# Grades shows each question's text on a student's page (lane: polish fixes, teacher data)

Box **a**, a visible change with no switch. It waits for the owner's own yes, by number, to merge.

**Where:** Grades, a class, a lesson, Details for a student.

**What was wrong:** each card said "Question 1 · freeResponse" and nothing of what was asked.

**What changes:** the question is under its number. Where students were dealt different versions there is no text, because the stored text is not what that student read.

**One limit, seen by audit three:** if a teacher repairs a question after a student answered, the page shows the repaired words, not the ones that student read.

**What does not:** every word already there, every grade, and each button.

Line 246 of the gradebook is also changed by A11Y-D-GRADEBOOK and Recovery cut 2. Whichever lands second is re-cut by its own lane.

Held by `tests/platform/gradesDetailsQuestionText.test.mjs`.
