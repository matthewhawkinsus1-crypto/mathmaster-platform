# A paused test does not offer Resume (polish walk row 520)

Box **a**, visible words with no switch. It waits for the owner's own yes to merge.

**What was wrong:** a practice test the teacher had paused still offered "Resume" in Tests & Exams. Its start screen said "Your timer started when you first pressed Start and has kept running", but the server stops the clock for a teacher's pause.

**What changes, in Tests & Exams:** the row says "Your teacher paused this test. Your answers are saved. You can go on when your teacher continues it." Its button, now plain, says "Open paused test". For a test paused for leaving the window the row says "This test is paused. Your answers are saved. Raise your hand — your teacher can let you continue." A Test paused with its whole assignment is marked "Paused by your teacher", not "In progress".

**What changes, on the start screen:** the same line comes first. For a teacher's pause the timer line says "Your timer is stopped: about 9 minutes are left. It starts again when your teacher continues the test." The button says "Open paused test".

**What does not:** the open test still shows the pause and goes on by itself when the teacher continues it. The clock keeps running through a pause for leaving the window, and the words still say so. Nothing on the server changes.

Held by `tests/platform/secureExamNavigationModel.test.mjs` and the `dashboard` journey of `tests/browser/secureExamNavigation.mjs`.
