# A Warm-Up that opens 0 minutes before class stays at 0

Box **d**, a fix. No switch: it takes effect when it is deployed.

"Open before class (minutes)" in Assignment Review allows 0. A new lesson stored 0. But saving Review / Edit Setup, for any reason, stored 7: 0 was read as an empty box. Now 0 stays 0. An empty box, or one that is not a number, is still 7, and a negative is still 0.

**Only what a save writes changes.** No stored lesson is changed or repaired. A lesson already turned from 0 to 7 stays at 7 until its teacher changes it.

**Every other place that reads the stored number already keeps 0:** the review's own box, Duplicate, the student's timer (`src/assignmentLifecycle.js`), Close and Reopen in class, and the server's deadlines (both `functions/shared/sectionDeadline.mjs`). A new lesson stores a 0 as 0. Question repair does not touch it.

**Left as they are, for a decision:** a NEW lesson saved with the box empty stores 0, not 7. And giving a lesson to a class through a fresh review (a Library lesson, or a class that needs its own copy) opens that review at 7, whatever the lesson holds; the teacher sees that box before they create it.

Held by `tests/platform/warmupZeroLeadKept.test.mjs`, which runs the review's own Save.
