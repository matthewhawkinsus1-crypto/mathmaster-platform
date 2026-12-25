# The live view shows maths as maths (lane: polish fixes)

Box **a**, a visible change with no switch. The owner said yes (Q347).

**What was wrong:** a student's tile on Home showed a formula as code, such as "Isaiah says $\sqrt{20} = 10$", sometimes cut in half, after an odd "¶". One corner of the tile called the question "Q2" and the next line called it "Q1". "Inspect answer" showed the same code.

**What changes, for a teacher:**
- The tile reads "Isaiah says √20 = 10". A formula that would be cut in half is left out and the line ends in "…". The walkthrough's "Teacher is on Classwork Q…" line reads the same way.
- An amount of money stays: "each have $40 left".
- The "¶" is gone.
- The corner uses the same number as the line under it: the question's place in its section ("Working · Q1" over "CLASSWORK Q1").
- "Inspect answer" typesets the question.

**What does not:** when a student counts as stuck, behind or working, what a student's device sends, and every grade.

Held by `tests/platform/promptWords.test.mjs`, `tests/platform/livePresence.test.mjs` and `tests/browser/teacherWorkflow/liveTileMathJourneys.mjs`. The "stuck" test's sample student now sends both numbers, as a real device does.
