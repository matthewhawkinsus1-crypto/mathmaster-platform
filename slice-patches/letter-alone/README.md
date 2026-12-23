# LETTER-ALONE-FINISHES (fix B)

**LAND WHEN NO CLASS IS WORKING. A page opened before the change still says "solved" and lets the student submit; the server then does not mark it right, and it spends a try.**

**It changes marks.** The owner answered the rule, Q254, 23 December 2026: "Accept 253 and 254" (`docs/commercial/owner-decisions.md` at `7f2d1ef69`). Still owed before it lands: his yes to the merge by number, the integrator's go-ahead for `functions/shared/algebra/algebraAstEngine.mjs`, and audit one.

## Which patch, in which order (main `5f52032a5c5c`)

The words patch is `../solved-board-words/SOLVED-BOARD-WORDS.patch`. Each patch's ledger exits 0 against its parent. Both orders end on the same code, tests and notes; only the ledger records differ.

| Order | Patch | Tree after it | sha256 |
| --- | --- | --- | --- |
| Words first | `SOLVED-BOARD-WORDS` | `3eaabce1e3efa1aa755f1afa525e6fc584bbbee0` | `f6b79031b3126e20662d7458dfdcb3cc02d727721d0552d138373849db5a2915` |
| | `LETTER-ALONE-FINISHES-AFTER-WORDS` | `d8a19a8274771e9f50c40b9fba7d63050e2e4f6a` | `f24367465138827ae06cd4f8d9b66cf2953627e410845e28a3e69c979fdcfc3b` |
| Rule first | `LETTER-ALONE-FINISHES` | `9a18c6ac29952fa328b5ad7e39017d3be06402b2` | `25da31164f6bf292eebb4630b8c93e511824914f2526c84b6224c7e6b7c6ff59` |
| | `SOLVED-BOARD-WORDS-AFTER-LETTER-ALONE` | `6b9e626f99cbd8b7d030207e79782251715e763e` | `936c24698b90fa8eaaf3826c24b907d94555b89c2a751476cbc3aff634dfd068` |

Do not land `LETTER-ALONE-FINISHES` straight on top of `SOLVED-BOARD-WORDS`: use the joined patch. The words-first order also applies on top of the twelve solver cuts.

## The two tests that change in the join

Both are in `tests/platform/solvedBoardWords.test.mjs`:
1. "every built-in lesson question kept as written…"
2. "Solver Race, the variable on both sides…"

They held that the 13 questions and the two kinds are still marked right with like terms left. The owner's Q254 says that is not solved. So the same 13 boards, still named, and the same two kinds are now held to be unfinished, not marked right, and told what is left. **That is the owner's rule changing, not a test loosened:** put the old rule back and they go red. The file's other two tests lose only the lines about sentences that can no longer show.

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

## Work in progress

- Work saved but not submitted when this lands is marked by the new rule, a deadline that submits it included.
- The page opened before the change: see the top.

## Checks

- Rule: 5 tests, 8 of 8 planted faults caught. Joined words: 4 tests, 8 of 8 caught. The 289 test files nearest the rule: 3,070 of 3,070.
- Lint 0. First load by content 0 / 0 / 0, measured on the rule alone.
- In a browser at 1366 and 390, verdicts shown and withheld, on the joined tree, behind a network block: no outside host was attempted.
- The full platform suite and the emulator suites for grading, on `LETTER-ALONE-FINISHES` alone: queued.
