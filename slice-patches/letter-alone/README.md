# LETTER-ALONE-FINISHES (fix B)

**LAND WHEN NO CLASS IS WORKING. A page opened before the change still says "solved" and lets the student submit; the server then does not mark it right, and it spends a try.**

**It changes marks.** The owner answered the rule, Q254, 23 December 2026: "Accept 253 and 254" (`docs/commercial/owner-decisions.md` at `7f2d1ef69`). Still owed before it lands: his yes to the merge by number, the integrator's go-ahead for `functions/shared/algebra/algebraAstEngine.mjs`, and audit two.

## Two patches, in this order (main `5f52032a5c5c`)

| | Patch | Tree on main | Tree on the twelve solver cuts | sha256 |
| --- | --- | --- | --- | --- |
| 1 | `LETTER-ALONE-FINISHES`: the rule | `aa7bf84402d3e7206f35f87480d51de305ed1143` | `4b844fbd185a08d75e0de9fa66a66ce1802c2121` | `35e275483f5c1f963a338fb9dd8e7a246113d6f5ef98387ea71090ea76ef36dd` |
| 2 | `SOLVED-BOARD-WORDS-AFTER-LETTER-ALONE`: what is kept of the words patch | `ec6e7570b77914f2093209a38cb9f8b96d605a3e` | `4cdc41705d289b016e324430eb45e47cbe054b2a` | `7764c44e21830abd58777bd74420ca5070d3e2fef19af94ec1655cd7e93b91c0` |

Each ledger exits 0 against its parent. Patch 1 stands alone; patch 2 is words only and needs patch 1. `../solved-board-words/` is withdrawn (the lead's word, 23 Dec 01:51 UTC): do not land it.

## It ends a live fault in Solver Race

A race is marked by its own marker, `gradeSolverRaceRelation`, which always wanted the letter alone. The board did not: it called (10x − 5x)/5 = (9 − 24)/5 solved, sent it by itself, and the race marked it wrong. Audit two found it. **Patch 1 alone cures it.**

- Over every kind of equation round, 12 of each, both ways through: main calls 353 boards solved, sends them all, and 62 are marked wrong. With patch 1 none of the 62 is sent; the other 291 still are, and are right. The test holds that the board and the race agree on every one, and goes red with the old rule back.
- On the race's own page, three rounds: on main each was sent and marked wrong. With patch 1 each waits, says what is left, and is sent and marked right once simplified.

**A correction:** I had written that the grader marks both race kinds right. That is the lesson's grader, not the race's.

## What is kept of the words patch, and what is dropped

Kept: the sentence for a finished board that says what the other side still holds (w = −9 − 16 can still be simplified; w = −25 cannot). Added from audit two: 2x + 3y = 6, whose target is a form, is no longer called "isolated"; the race test asks the race's own marker.

Dropped, because the owner's rule makes them untrue: "The left side simplifies to w, so the equation is solved. You can still simplify…, but it is optional", its DOL and test version, and the changed sentence after a Rewrite tool. A board with the letter not alone now says patch 1's words, in classwork and on a DOL alike. Audit two's change 2 (no "optional" where final form is asked) falls away with them.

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
- **Solver Race:** no mark is lost; see above.
- Every such board has a way on: Simplify takes the letter there, and the work is then marked right. For a sum over a number, like (−3x + 5x)/2, Simplify offers no part to press; the student types the whole side, under "Or type a simpler version of".

## Work already stored: forward only

- A finished question is never marked again: another delivery writes nothing.
- "Apply Corrected Grade" and the operator's regrade only raise a grade, so neither can lower one.
- A teacher who opens an old answer of this kind in the Response Inspector will read that the current grader disagrees with the original one. The grade stays.

## Work in progress

- Work saved but not submitted when this lands is marked by the new rule, a deadline that submits it included.
- The page opened before the change: see the top.

## Checks

- Patch 1: 5 tests, 9 of 9 planted faults caught. Patch 2: 4 tests, 9 of 9 caught. Lint 0.
- The 289 test files nearest the rule: 3,070 of 3,070, before the race test and the last wording were added. The 49 nearest with both patches: 379 of 379, before the last wording; its own four files pass after it.
- First load by content, both patches: 0 / 0 / 0.
- In a browser, behind a network block: the two equations at 1366 and 390 with verdicts shown and withheld (before the last wording); the race rounds; the repository's own race driver, exit 0. The race page tried `apis.google.com` four times; all refused.
- The full platform suite and the emulator suites for grading, on patch 1: queued.
