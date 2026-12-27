# The Google Classroom page counts its steps in order (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** a teacher who had not connected Google Classroom yet saw step 1 and then step 8. Steps 2 to 7 wait for the connection. The page also spoke of "grade passback", "Classroom V2" and "grade-sync events".

**What changes:** the steps count 1, 2, 3. The list of grades sent, which is always there, is not a step and has no number. Those words are now plain ones, on the page and in its messages.

**What does not:** every button and what it does, what is posted to Google Classroom, and when grades are sent.

Held by `tests/browser/teacherWorkflow/classroomStepsJourneys.mjs`.
