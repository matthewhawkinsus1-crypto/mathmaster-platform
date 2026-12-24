# Switch ledger notes: ANSWERS-AFTER-SOLUTIONS

Box (a), and it has the owner's yes (Q278). Once the server has shown a student the solutions of a closed
assignment, an answer that arrives later for that assignment is not counted. The receipt says so
(`solutions-already-opened`) and the student's page shows the sentence it already has for closed work.

The rule compares two times the server owns: the opening, and the assignment's close for that student as it
stands now (`functions/shared/solutionsOpened.mjs`). More time from a teacher after the opening reopens the work.
A Warm-Up that was held back when the solutions opened, and a teacher's own recovery of a saved draft, are as before.

Before the solutions open, the page waits for this device's own queued answers on that assignment to be sent, so
work a student finished offline is in first.
