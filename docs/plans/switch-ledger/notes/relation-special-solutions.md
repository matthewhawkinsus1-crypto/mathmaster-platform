# Lane relation-special-solutions: why each box

Built on main 48dc73cc with the LATEX-EXPONENT pair (lane relation-square-root) applied first; its entries (box d) and notes are that lane's.

## A. Sides that differ by a constant (step algebra grading)

Box d (a fix to live grading, on the integrator's written go-ahead for `relationMatchesOriginal`, this job only). `functions/shared/serverGrading/stepAlgebraEquivalence.mjs`: for "All real numbers" or "No solution", one relation (=, <, <=, >, >=) between two polynomials (`isPolynomialIn`) whose difference is identically a constant k is judged as "k op 0", exactly: a degree bound from the expression, then exact rationals (`exactRationalFromNode`) at one point more than the bound. Anything else (a non-polynomial side, a degree over 12, a literal the exact arithmetic cannot hold) goes to the region scan as before. Before, the scan's widest window (±1e12) read the sides' rounding difference as crossings: every true "All real numbers" for such an inequality and every right "No solution" for such a relation was refused, ASCII and LaTeX alike. No switch is possible (one grader for every district), no new server function, nothing in the first load.

Proof: `tests/platform/relationConstantDifference.test.mjs` (306 relations x 2 forms x 2 answers; red on main and on the pair; mutations "no constant check", "< as <=", "one point fewer", "No solution judged like All real numbers", "product degree as max" each red). Every changed verdict is listed (`docs/handoffs/lanes/relation-special-solutions/commitA-changed-verdicts.txt`): 586, each a wrongly refused right answer now accepted. Finite answers, intervals and specials whose difference is not constant: identical before and after (`scripts/lane-probes/relationFiniteFamilies.mjs`).
