# Teacher Home while a class sits a Test

Box **a**, a visible change with no switch, for every teacher. The owner's yes to build it: Q456, 24 December 2026. Its merge waits for the owner's own yes.

**What was wrong:** a student in a Test sends Home no live record. So Home showed every student who was testing in red, "Not started", with "Check the device and the sign-in", and counted them under "need a look" or "need you".

**What changes, in both views:** during the Test's own class time, a student Home hears nothing from reads "Not in a lesson": plain, no advice, not counted. One line above says "<Test name> is open. Home cannot see who is testing. Open the Test to see each student." It is the same with a lesson open too.

**What does not:** a raised hand still counts, and a student in a lesson shows their lesson. Where the teacher set no class time, or "always open", or typed times that run over more than one day, and on the Test's other days (Review, Corrections, Retest), Home is as it was. Nothing stored changes and nothing new is read.

**How it knows the time:** `testOpenLine` in `liveAttendance.js`, from the Test's day and the bell schedule Home already has. `tests/platform/testInClassTiles.test.mjs` holds it equal to `functions/shared/testCycleAvailability.mjs`.

Held also by `tests/browser/teacherWorkflow/testInClassJourneys.mjs`.
