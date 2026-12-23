# FUNCTION-QUOTIENT-KEEPS-ITS-ORDER: why the boxes

Box d (always on, a real change): the function operations tool read a quotient typed without its brackets, `x-1/x`, as (x-1)/x, and marked it right when that is the quotient. It is now read in the usual order of operations, x - (1/x), and is wrong. A quotient over a number typed as a sum, `x/2+1` for (x+2)/2, was wrong and is now right.

This was left on purpose on 10 October 2026, when answers in lowest terms were first accepted: the code refused such spellings only for the newly accepted shapes, and said "Shapes it allowed keep their old verdict."

It applies to answers marked from now on. No stored work is marked again and no switch is behind it.

Proof: `tests/tools/functionOperationsQuotientOrder.test.mjs`.
