# ODD-ROOT-POWERS: why the boxes

Box d (always on, a real fix): in the step solver, a root written as a power, x^(1/3) = -2, was marked wrong for its answer, -8, and right for "No solution". The marking read a negative number to the power 1/3 as not real. A power p/q with q odd is a real root now, as the lessons teach it: x^(2/3) = 25 has 125 and -125, and 125 alone is not the whole answer.

A power with an even root, x^(1/2) = -3, still has no solution. A formula keeps every answer it had.

It applies to answers marked from now on, and no switch is behind it. No step-solver question in the repository has such a power in its equation.

Proof: `tests/platform/stepAlgebraOddRootPowers.test.mjs`.
