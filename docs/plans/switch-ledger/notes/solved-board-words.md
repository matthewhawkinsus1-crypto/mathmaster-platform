# Step Algebra's words over a finished board (lane `claude/lane-solver-anywhere-design`)

Polish walk row 354, on top of the letter-alone rule (`letter-alone-finishes.md`). **Words only, box (a): live for every student on merge, behind no switch.**

The sentence for a finished board now says what the other side still holds: w = −9 − 16 can still be simplified, and w = −25 cannot. 2x + 3y = 6, whose target is a form, is no longer called "isolated". A board that stops short of the letter alone has the engine's own words (`finalFormIssueMessage`).

`src/StepByStepAlgebraCore.jsx` changes in five places: one import, the two lines for a closed question (below), and the sentence after a balanced move with verdicts withheld, and with verdicts shown. The tests ask each marker for itself: a lesson's, and a race's own.

**A closed question is not told that its letter is "not alone yet".** Work finished before the rule may stand at 3w − 2w = −25; opened again, its board says what it says today (`unlessClosed`, `StepByStepAlgebraCore.jsx`). Held by a test that draws the real board.
