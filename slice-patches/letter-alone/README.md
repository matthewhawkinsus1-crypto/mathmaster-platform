# LETTER-ALONE-FINISHES (fix B)

**It changes marks, and it is wider than the owner's words.** His Q254, 23 December 2026, "Accept 253 and 254" (`docs/commercial/owner-decisions.md` at `7f2d1ef69`), says an equation is not solved until like terms are combined. This rule asks for the letter alone as written. So 1w = 5, w/1 = 5, w + 0 = 5 and −(−w) = 5 no longer finish an equation either, and his words do not cover those. The lanes lead has put them to him.

**LAND WHEN NO CLASS IS WORKING AND NOTHING IS DUE THAT NIGHT.** A page opened before the change still says "solved" and lets the student submit; the server then does not mark it right, and it spends a try. On a question that allows one try, that is the only try.

**Audit two: TAKE, both patches** (`audit-two.md` at `167f7cc93`), read on `5f52032a`. The code has not changed since; its corrections to the count, the words and two test lines are in. The full suite and the grading emulators have passed (below). Still owed before it lands: the owner's yes to the merge by number, and the integrator's go-ahead for `functions/shared/algebra/algebraAstEngine.mjs`.

## Two patches, in this order (main `44403d0d1fe9`)

| | Patch | Tree on main | Tree on the twelve solver cuts | sha256 |
| --- | --- | --- | --- | --- |
| 1 | `LETTER-ALONE-FINISHES`: the rule | `ed4e506667225061a264ed2ec3fcfd48ff25c5eb` | `98b46025435f6f7a1f4badb62b4cb27c7740a5d8` | `c78b921aa4dd3b9f6274fc8bc400dd1ee670169b1eb657af10c3881d5e8264ee` |
| 2 | `SOLVED-BOARD-WORDS-AFTER-LETTER-ALONE`: what is kept of the words patch | `7757206b5b9ac2ff5d23c5f0a83b3e5c7608ca6d` | `5e02eb10d303cfa3b85cef9ef7af58074a532c0d` | `8ca1e400c053bc4072d6b3eab0f65d0c8877575b00aff9f973c1d3fd09b80cd0` |

**On newer mains** both apply exactly as cut, ledgers exit 0: trees `76d5ed39d79f` then `b251faffe95b` on `761c10b81bf7`; `c814e0971047` then `9bdf2f051cc9` on `3a13c5140e3c`; `638b1c222635` then `19613bda6028` on `e9327740ce0d`; `ac2c118aa7ae` then `9d4616e55470` on `2e9ff54b9927`, and there on the thirteen `c7932a4a973f` then `0598d48855d3`.

**How they can land:** as one pull request or as two, in this order, on main alone or on the twelve solver cuts; the ledger exits 0 in all four. In one pull request together with the twelve, they also need that chain's `ALTERNATIVE-ONE-PULL-REQUEST-LEDGER-RECORDS.patch` (trees after it: `ba13b2351825`, then `ce0ab4e1c6ca`).

Each ledger exits 0 against its parent. Patch 1 stands alone; patch 2 is words only and needs patch 1. `../solved-board-words/` is withdrawn (the lead's word, 23 Dec 01:51 UTC): do not land it.

## It ends a live fault in Solver Race

A race is marked by its own marker, `gradeSolverRaceRelation`, which always wanted the letter alone. The board did not: it called (10x − 5x)/5 = (9 − 24)/5 solved, sent it by itself, and the race marked it wrong. Audit two found it. **Patch 1 alone cures it.**

- Over every kind of equation round, 12 of each, moving the letter to either side and clearing a minus sign either way: main calls 516 boards solved and would send them all, and the race marks 220 of them wrong. With patch 1 none of the 220 is sent; the other 296 still are, and are right. (The first count, 62 of 353, never cleared the sign with × −1.) The test holds that the board and the race agree on every one.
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
| 1w = 5, w/1 = 5, w + 0 = 5, −(−w) = 5 | finished, marked right | not finished; Submit is not offered |
| w = −9 − 16 | finished, marked right | the same |
| (w) = −25 | finished, marked right | the same |

A question that asks for simplified final form took 3w − 2w = −25 too, and no longer does.

## The words

"w is not alone yet: the left side is 3w − 2w. Use Simplify to finish that side." It shows after a move and stays under the board, with verdicts shown or withheld.

## How much changes

- **Built-in lessons: 20 of the 52** Step Algebra questions that open this board can reach a finishing board that no longer counts. All 20 are named in the tests.
  - 13 do when each step is kept as written.
  - 7 more do when the letter is moved to the other side and its minus sign cleared last by multiplying by −1: `m3l1-wu-1`, and `tg-u6-q1`, `q2` and `q3` in both Thanksgiving packets. Audit two found them; the test now walks that way too.
- **Solver Race:** no mark is lost; see above.
- Every such board has a way on: Simplify takes the letter there, and the work is then marked right. For a sum over a number, like (−3x + 5x)/2, Simplify offers no part to press; the student types the whole side, under "Or type a simpler version of".
- **To improve later, not a condition (audit two):** on (5x − 3x)/2 = (−14 + 18)/2 the words mean the left side, but Simplify highlights only the right side's fraction. It should point at the side the words name.

## Work already stored: forward only

- A finished question is never marked again: another delivery writes nothing.
- "Apply Corrected Grade" and the operator's regrade only raise a grade, so neither can lower one.
- A teacher who opens an old answer of this kind in the Response Inspector will read that the current grader disagrees with the original one. The grade stays.

## Work in progress

- Work saved but not submitted when this lands is marked by the new rule, a deadline that submits it included.
- The page opened before the change: see the top.

## Checks

- On `44403d0d`: patch 1, 5 tests pass and 12 of 12 planted faults go red, audit two's two among them. Patch 2, 4 tests pass (9 of 9 faults on the earlier cut). Lint 0.
- On the earlier cut, same code: the 289 test files nearest the rule, 3,070 of 3,070; first load by content 0 / 0 / 0; in a browser behind a network block, the two equations at 1366 and 390 and the race rounds. The race page tried `apis.google.com` four times; all refused.
- **The long suites, on `44403d0d` with both patches (tree `7757206b5b9a`), 03:21 to 04:15 UTC on 23 December: every one exit 0.** Lint, manifest (280 = 280, identical), build, first-load budget; first load by content, no file changed; platform 22,168 tests, 22,166 pass, 0 fail, 2 skipped (the two real-callable tests that skip on main too); grade authority 14 of 14; canonical persistence 35 of 35; classroom regrade 7 of 7; path release 4 of 4; challenge finish 699 of 699. Not run with patch 1 alone, nor on a newer main.
