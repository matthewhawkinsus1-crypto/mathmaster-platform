# The letter alone finishes an equation (lane `claude/lane-solver-anywhere-design`, fix B)

**CHANGES MARKS, and the rule is wider than the owner's words.** His Q254, 23 December 2026 ("Accept 253 and 254"), says an equation is not solved until like terms are combined; no stored work is regraded. This rule asks for the letter alone as written, so 1w = 5, w/1 = 5, w + 0 = 5 and −(−w) = 5 no longer finish an equation either. His words do not cover those four; the lanes lead has put them to him. The merge needs his yes by number. Box (a): live for every student on merge, behind no switch.

**LAND WHEN NO CLASS IS WORKING AND NOTHING IS DUE THAT NIGHT.** A page opened before the change still says "solved" and lets the student submit; the server then does not mark it right, and it spends a try. On a question that allows one try, that is the only try.

**20 of the 52 built-in questions that open this board can meet it,** all named in the test: 13 when each step is kept as written, and 7 more when the letter is moved to the other side and its minus sign cleared last by multiplying by −1.

**Formulas are covered too.** The letter must stand alone there as well: d/r = (rt)/r was finished and is not. On the board as it is, the cancelling comes first and leaves t alone, so that one is met only in work saved earlier. What a student does meet: clearing a one-over fraction leaves a 1 the board writes itself. A = ½bh, times 2, divided by b, ends at 2A/b = (1)(h); so does ½x = 5, times 2. Both were finished, and now need one Simplify more, which the board names. No built-in lesson or question bank solves a formula on this board (one sample file, `SAMPLE_MERGED_FUNCTION_INVESTIGATION_ALGEBRA_QA.json`, does), so formulas are met in questions teachers make.

**Three expectations on main move with the rule,** in `tests/tools`: `literalWorkspaceSharedGrading.test.mjs` (F = 9/5 C + 32 kept as written) and two in `stepAlgebraSharedGrading.test.mjs` (a padded side; d/r = (rt)/r and 0.7t/0.7). Each says why beside it. What two of them also guard, that an old saved answer the server cannot read back is never marked wrong, still runs unchanged.

`isSolvedEquation` counted a side that SIMPLIFIES to the letter, so 3w − 2w = −9 − 16 was finished and marked right, on the board and by the server, final form asked or not. Now the letter must stand alone as written, brackets aside. w = −9 − 16 is finished, as before. The board names what is left (`finalFormIssue`, kind `notAlone`), after a move and on its idle line, with verdicts shown or withheld.

**It also ends a live fault in Solver Race.** A race is marked by its own marker (`gradeSolverRaceRelation`), which always wanted the letter alone. The board called (6x − 2x)/4 = (9 + 11)/4 solved and sent it by itself, and the race marked it wrong. Now the board does not send it until the letter is alone.

Forward only: a finished question is never marked again, and "Apply Corrected Grade" and the operator's regrade only raise. Work saved but not submitted when this lands is marked by the new rule. `tests/platform/letterAloneFinishes.test.mjs`.

**The side is named as the board draws it.** A placed move is stored with brackets round each term, −(2 w) + (3 w), and drawn −2w + 3w; the sentence now reads −2w + 3w too. Brackets that mean something stay: (−3w + 5w)/2, −(−w). After −(1/4)w = 12 times −4, kept as written, it reads −4 · (−(1/4) · w). The test reads thousands of sentences back as mathematics and each equals its side.
