# FRACTION-SUMS-KEEP-THEIR-ORDER: why the boxes

Box d (always on, a real change): in an answer box graded as an expression, `2/x+1` was read as 2/(x+1). With the key `2/x+1`, the answer `2/(x+1)` was right and the stacked fraction 2 over x, plus 1, was wrong. A fraction in a sum or a product is now read in the usual order of operations, on the device, the server and My Math Path (`equivalentExpression` and `rationalExpression` boxes).

Such an answer is compared only with a key written the same way, term by term. A sum of fractions is never right for a single-fraction key: it is often the question itself.

An answer that leaves out its brackets, `x+1/x-2` for (x+1)/(x-2), was right and is now wrong.

It applies to answers marked from now on: no stored work is marked again, and no switch is behind it. None of the 91 such keys in the committed question files is read differently.

Proof: `tests/platform/fractionSumsKeepTheirOrder.test.mjs`.
