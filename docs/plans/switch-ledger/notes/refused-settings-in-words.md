# A setting or a mark that is refused says so in words (lane: polish fixes, row 241)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge. The words are the ones the owner approved for the class controls (`refused-controls-in-words.md`).

**What was wrong:** when some changes did not save, the teacher's pop-up gave the database's own words. "Could not save the attendance record" had under it "Missing or insufficient permissions."

**What changes:** it says "Something went wrong on our side. Try again in a moment." This is for course settings, marking periods, attendance marks, support notes, attendance extensions, moving a student to another class, archiving, pausing or deleting an assignment, archiving several at once, and a Path recommendation for one student. When the delete window cannot check for student work, it says "Could not check this assignment for student work." and then the same sentence.

**With no internet:** what goes through our server (archiving, pausing, deleting and its check, moving a student to another class, a Path recommendation) says "Can't reach MathMaster right now. Check the Wi-Fi and try again." Course settings, marking periods, attendance marks and extensions, and support notes still say nothing: they wait on the device and are sent when the connection returns, as before.

**What does not:** the pop-up's title, when a change is refused, and any sentence MathMaster itself wrote about why.

**Left as it is:** creating, copying and repairing an assignment, whose messages list what to fix and can be long; Google Classroom, which has its own sentences; printed pages; and the list of students whose extra DOL attempt was refused.

Held by `tests/browser/teacherWorkflow/refusedControlsInWordsJourneys.mjs`, `tests/platform/refusedLifecycleInWords.test.mjs` and `tests/platform/refusedInWords.test.mjs`.
