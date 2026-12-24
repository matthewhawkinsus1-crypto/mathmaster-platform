# The secure Test's time warning, after the teacher adds time

Box d: a fault, mended. No switch.

**What was wrong.** At 2 minutes and at 30 seconds a secure Test says how long is left. A teacher can press "+5 min". The clock then showed the new time, and the old warning stayed beside it: "Less than 2 minutes left on this test", with 6:27 on the clock. A screen reader read it aloud a second time. The new end then came with no 2-minute warning, because the first look at the new deadline still held the old seconds and used that warning up.

**The same fault with no teacher.** A timed practice test with two modules shows module 1's own time first. When it ran out, the screen said "30 seconds left on this test. When time ends, your test is turned in", with 3:26 left.

**What happens now.** When time is added, the warning goes. The new end has its own warnings at 2 minutes and at 30 seconds. When module 1's time runs out, its warning goes too. Nothing about the time itself, saving, turning in or grading changes. The words do not change.

**Where.** `src/components/assessment/ExamPrepHeader.jsx`, three lines. It is not in any file the sign-in screen or either Home loads: 0 bytes there. The file that holds it grows by 15 bytes, compressed.

**The proof.** `tests/browser/secureTimeWarningAddedTime.mjs`: the real Test screen in its sandbox, time added twice, and a module that runs out: 13 checks. Before the change five fail. Each of the two halves taken out again fails some. `tests/platform/assignmentChromeWiring.test.mjs` holds the same lines, and nothing it asked before was changed.
