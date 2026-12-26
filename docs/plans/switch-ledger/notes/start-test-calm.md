# Start Test is the normal blue button, and "Secure" is a plain label with a lock (lane: polish fixes)

Box **a**, a visible change with no switch. The owner said yes to building it on 2026-12-22 (Q179); it waits for the owner's yes again to merge.

**What was wrong:** on a Test's card, "Start Test" and "Secure · monitored" were red. Red reads as an error, or as a button that deletes something.

**What changes:** "Start Test" and "Start Retest" use the same blue as every other next step. "Secure · monitored" is grey, with a small lock.

**What does not:** the words, when a Test can be started, the start screen after it, and the red button that asks a student to confirm turning the Test in.

Held by `tests/browser/testCycleDevice.mjs`.
