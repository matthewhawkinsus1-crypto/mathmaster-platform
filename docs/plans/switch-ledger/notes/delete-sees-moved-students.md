# A lesson a moved student has worked in cannot be deleted

**Box d.** A fix. No new words, no switch. It goes on top of the setup guard.

**Before.** Delete counted work in the lesson's own classes only. If the one student who had worked in an ordinary lesson had since moved to another class, Delete said nobody had worked on it, and removed the lesson.

**After.** The server looks at every student's entry for this lesson, whoever teaches them now. The dialog and the server's refusal use the sentences they already had, which offer Archive.

**How.** `assignmentEvidenceSummary` reads the students once, as the setup guard already did, so the class-by-class read and the second lookup for students who hold a Test record both go.

**What does not change.** Who may delete, the typed title, the Google Classroom question, Archive, and which work counts.

**The teacher may see a higher count than before,** because students who moved are now in it. No student is named.

**Reads.** One per student record in the district, for this lesson's entry only, when the delete dialog opens or a Test's student work is checked, and again on Delete. Before, one per student in the lesson's classes.

**Deploy.** Functions only. The page does not change, so first load does not either.

**Tests.** `singleClassGuard` pins how many queries of the students go by a single class: one fewer now, so its count is lowered by one. `tests/platform/studentWorkAnywhere.test.mjs` runs the real callables on a database in memory: the count, the refusal with nothing deleted, and a lesson with no work still deleted. `testCycleSecureWorkflowWiring` held the old read by class to one masked field; it now holds the new read to the same rule and allows no other.
