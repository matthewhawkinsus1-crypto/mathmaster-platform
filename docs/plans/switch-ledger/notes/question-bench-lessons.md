# The Path Simulator's Question bench opens lessons

Box **a**, a visible change with no switch. The owner's yes: Q397, 24 December 2026.

**What was wrong, for a teacher:** Path Simulator, Question bench said "No classroom assignment exists yet" in a school full of lessons. It read an assignment's flat question list; a lesson keeps its questions in its sections. And an answer typed on the bench was never counted for the simulated student, though the screen says it is.

**What changes:** the bench lists the teacher's lessons and the questions of the one chosen, and an answer typed there counts for the simulated student. The search for exam skills, further down the same screen, can be reached again.

**What it never opens:** a Test Cycle, an assignment marked secure in any of the ways the server reads, a question marked secure, a Test, Retest or Corrections section's question in another assignment, or a question the teacher took out.

**What does not change:** the other two tabs. Student experience still opens on My Math Path: handed a lesson, it would have opened on "Nothing assigned yet". Nothing is read that was not, nothing is saved, and no real student's record is touched.

Held by `tests/platform/questionBenchAssignments.test.mjs` and `tests/browser/teacherWorkflow/questionBenchJourneys.mjs` (CI: `student-teacher-journeys.yml`).
