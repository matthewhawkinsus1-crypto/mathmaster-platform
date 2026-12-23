**Superseded** by `../../letter-alone/`: the owner answered the rule (Q254).

# LETTER-ALONE-FINISHES (fix B)

# This changes marks. It waits for the owner's yes.

**The question for the owner: should 3w − 2w = −25 count as solved?** Today it does. With this patch it does not, until the student writes w.

`LETTER-ALONE-FINISHES.patch`, sha256 `d160260a994c0d8d5282fb63a2a0546c2dea10d8d662bb2aaff74727c2157c8b`, on main `5f52032a5c5c`: tree `7344db596a69b2027d76196910e65167da5285be`, ledger exit 0. Behind no switch: live for every student on merge.

## The rule

| The board | Today | With this patch |
| --- | --- | --- |
| 3w − 2w = −25 | finished, marked right | not finished; Submit is not offered |
| (−3x + 5x)/2 = (−14 + 18)/2 | finished, marked right | not finished; Submit is not offered |
| w = −9 − 16 | finished, marked right | the same |
| (w) = −25 | finished, marked right | the same |

A question that asks for simplified final form took 3w − 2w = −25 too, and no longer does.

## The words

"w is not alone yet: the left side is 3w − 2w. Use Simplify to finish that side." It shows after a move and stays under the board, with verdicts shown or withheld.

## How much changes

- **Built-in lessons: 13 of the 52** Step Algebra questions that open this board, in 4 lessons, have a finishing board that no longer counts. They are named in the test. One route was tried (terms to one side, numbers off it, divide, each step kept as written), so it is a lower bound.
- **Solver Race:** both "variable on both sides" kinds. The round no longer ends by itself on such a board.
- Every such board has a way on: Simplify takes the letter there, and the work is then marked right. For a sum over a number, like (−3x + 5x)/2, Simplify offers no part to press; the student types the whole side, under "Or type a simpler version of".

## Work already stored: forward only

- A finished question is never marked again: another delivery writes nothing.
- "Apply Corrected Grade" and the operator's regrade only raise a grade, so neither can lower one.
- A teacher who opens an old answer of this kind in the Response Inspector will read that the current grader disagrees with the original one. The grade stays.

## What it does to work in progress

- Work saved but not submitted when this lands is marked by the new rule, a deadline that submits it included.
- **A page opened before the change still says "solved" and lets the student submit; the server then does not mark it right, and it spends a try.** So it should land when no class is working.

## With the words patch (`solved-board-words/`)

Both apply. If this lands after it, two of that patch's four tests go red, because they hold that these 13 are still marked right, and its sentences for a letter not alone can never show. Whichever lands second needs a small join, not cut yet.

## Checks

Five tests; 8 of 8 planted faults caught; lint 0; first load by content 0 / 0 / 0. Pressed in a browser at 1366 and 390, verdicts shown and withheld: Submit is absent, then the student simplifies, then submits, and is marked right. The full platform suite and the emulator suites for grading are queued.
