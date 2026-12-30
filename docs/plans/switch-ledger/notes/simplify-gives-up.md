# Simplify gives up on an expression that never settles

Box **d**, a fix: the hunks of `functions/shared/algebra/simplifyFirstMatch.mjs`, and the new `functions/shared/algebra/simplifyDidNotSettle.mjs` (the error it throws).

**What was wrong:** an answer that a grader never finishes. simplify applies its rules until the expression comes back to a form it has already had, and had no limit on how long it would go on.

**The fix:** the passes are counted, and at 200 simplify stops with an error the callers already treat as text they cannot read. It stops sooner when the text of the expression has grown past twice its first length and two hundred letters more: a form that grows on every pass makes each pass slower, so the passes alone would not bound the time. A Step Algebra move with such an operand is refused with a sentence; a saved draft that holds one reopens without it.

**What changes for anything that settles: nothing.** The most passes any expression needed, over the grader fuzz, the tests and the audit's sweep (about 150,000 expressions), was 18, and the nearest any came to the growth limit was 0.06 of its first length and the two hundred, where twice is allowed; inside both limits the answer is the one it always was. The grader fuzz gives the same findings before and after.

**Why no switch:** it is a limit on a loop that had none; there is no old behaviour to keep for an expression that never finished.

Held by `tests/platform/simplifyGivesUp.test.mjs`.
