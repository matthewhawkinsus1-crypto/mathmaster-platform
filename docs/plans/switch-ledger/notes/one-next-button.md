# One Next button on a closed question (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** a question that was closed had two blue buttons for one thing. A big "Next Question" card stood at the end of the work, and "Next question →" stood in the bar under it (polish walk, row 415). In a quiz whose results are held, the card was also the one place that had once told a right answer from a wrong one.

**What changes, for a student who has finished a question that is not the section's last:** the big card is gone. "Next question →" in the bar is the one button, in the same place as Submit, on a phone ("Next →"), a tablet and a desktop, light and dark. The end of the worked solution now sits just above the bar. Three things the card said go with it: "You got it — keep going" or "This question is closed — keep going", which question is next ("Classwork · Question 2 of 2"), and "Shortcut: press Enter again to continue." The result itself is still said above, and the top bar still says which question this is.

**What does not:** Enter still goes on. The card at the end of a section, the way back to a skipped question, and every grade and try are as they were. If a student opens Work View again on a closed question, they close it to reach the button (or press Enter).

Held by `tests/browser/teacherWorkflow/oneNextButtonJourneys.mjs` and the tests below.

**Tests that change, and why.** The design changes, so the tests that held the card now require exactly one way on. None was changed only to pass.

| Test | Before | Now |
| --- | --- | --- |
| `questionNavigationHierarchy` | the large card is there | one button goes on, and no card or style for one is left |
| `workViewTerminalLifecycle` | the card is there after every outcome | the bar's button is there after every outcome, and it is the only one |
| `heldFeedbackNextBar` | the card's words are the same for right and wrong while results are held | the whole screen is rendered: the way on is the same for right and wrong, and nothing says "You got it" |
| `attemptResultsInWorkArea` | the card comes last in the results | nothing in the results goes on; the way back comes last |
| `submitAndFinish` | the card's own Enter is listed | the card is off the list, and Next is counted as one button |
| `studentLiveLibraryConsistency` | finds the end of a style rule by the card's style | finds it by the comment that follows |
