# My Math Path says when it could not check which practice is ready (lane: polish fixes)

Box **a**, a visible change with no switch. The owner approved the sentence (Q532). The merge, and the two-word label below, wait for the owner's own yes.

**What was wrong:** My Math Path first checks which practice is published. When that check failed, as with no internet, every skill said "Practice for this skill is being prepared" and "Coming soon". The practice was there; only the check had failed.

**What changes, for a student, only when the check fails:** the weekly cards, the map and the list of all topics say "We could not check which practice is ready. Open this page again." The CCMR tab says the same instead of "None of the skills you are ready for are matched to these assessments yet." So does starting a skill from Home. A teacher looking at the student's Path reads the same sentence.

**The label, not yet approved:** a skill on the map has a short label, "Coming soon". For a failed check that is untrue, so it now says "Not checked".

**What does not:** nothing can be started until the check works, as before. Opening the page again checks again. When the check works, every sentence is as it was.

Held by `tests/platform/pathMap.test.mjs`, `tests/platform/sessionPathCoverage.test.mjs`, `tests/platform/teacherReadsTheStudentsPath.test.mjs` and `tests/browser/teacherWorkflow/weeklyPathReadySkills.mjs`.
