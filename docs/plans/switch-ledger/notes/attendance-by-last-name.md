# Attendance goes by last name (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** the live room's attendance and Attendance History listed students by first name. Students and the Discipline Tracker go by last name.

**What changes, for a teacher:** both attendance lists go by last name, the order Students uses.

**What does not:** how a name is written there ("Oakley Garza"), the marks, and what is saved. A student with no name on file is still last.

Held by `tests/browser/teacherWorkflow/attendanceByLastNameJourneys.mjs`.
