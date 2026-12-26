# Teacher Home says who is behind on the week's path (lane: teacher view)

Box **a**, visible changes with no switch, in Classic and in the new view. The words are Q349's table.

**What was wrong:** Home asked the server for a class's week and dropped the answer, so nobody was ever named as behind. It told a teacher who had chosen a class to choose one. It wrote "Establishing Baseline" on every student in the live room, and "No repeated academic pattern is large enough" about grades it had not read.

**What changes:** once a class is chosen and half its week has gone, Home names who is behind. Its box says what was not checked and why. A student whose profile was not read has no badge. Small groups say "Not checked here".

**Two faults of the old, unused code, fixed before it could show:** work finished today was not counted, and a class whose week starts on Sunday was treated as finished on its first day.

**One change nobody should see:** what Release Feedback asks first now loads on the press. That is what keeps a teacher's first load smaller than before. If it cannot load, nothing is released and the teacher is told.

Held by `tests/platform/teacherHomePathLine.test.mjs` and `tests/platform/feedbackReleaseHold.test.mjs`.
