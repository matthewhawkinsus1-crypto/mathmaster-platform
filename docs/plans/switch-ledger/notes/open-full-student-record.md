# "Open full student record" opens the record (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** the button on a student's panel closed the panel and went to Students, and stopped there. It wrote the student into the Gradebook's filter, which the student list does not read, so nobody told the list whose record to open. In the usual view and in the new one, from every page that opens the panel.

**What changes:** the student list is told, and opens that student's record: the same screen as "Open" on the student's row, on Overview, with the name in view. If another class is chosen in the class bar, the student's own class is chosen. If the panel was opened from an assignment's window, that window closes too.

**What does not:** nothing new is read or written, and the record screen itself is as it was. It is behind no switch. The Gradebook's filter is no longer touched by this button. Which record to open is held in a teacher-only file (`src/platform/teacher/recordToOpen.js`), so what a student downloads is unchanged.

Held by `tests/browser/teacherWorkflow/fullStudentRecordJourneys.mjs`.
