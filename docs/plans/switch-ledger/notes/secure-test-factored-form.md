# Secure unit test: the boxes of SECURE-TEST-FACTORED-FORM-ACCEPTED

Data only: no grader or other product code changes. Every hunk is in `functions/seeds/secureAssessments/algebra2_honors_polynomials_radicals_test.json`, written by `scripts/content/build-algebra2-honors-polynomials-radicals-test.mjs`, and is box **(d), a fix**.

**What was wrong.** "Rationalize the denominator and simplify 9/(√3 − 1)." The conjugate gives 9(√3 + 1)/(3 − 1) = 9(1 + √3)/2. That has no radical below and nothing left to cancel, but the Test took only (9 + 9√3)/2 and marked it wrong.

**What changes.** `a2h_pr_rationalize_binomial`, only where the answer has a denominator: 57 of its 96 versions list the factored spellings beside the key. In 52 of them at least one was marked wrong before; in the other 5 only a minus comes out, which was right already. No prompt, key, hint or solution changes.

**What does not change.** 27 versions whose answer has no denominator, such as 2(1 + √3), are still refused: 21 in this family and 6 in `a2h_pr_rationalize_ratio`. A test pins it. `a2h_pr_rationalize_ratio` needs no list: its 8 versions with a denominator only have a minus to take out, and that is already right.

**The owner's ruling, word for word** (19 November 2026; `functions/shared/simplestRadicalFormEquivalence.mjs`, lines 49 to 52): "a unit fraction in front of a bracket is the bracket over its denominator: ½(√3 − 1) is (√3 − 1)/2 (Radicals L2 CW 11), and so are −½(1 − √3) and −(1 − √3)/2. A whole number in front of a bracket is a product still to multiply out: −4(2 + √3) is the question retyped".

**The lone minus.** The ruling's own sentences do not name −1 with no denominator. The code written from it does: lines 725 to 726 say "without a fraction (−(2 + √3)) the bracket is still to be multiplied out", and `tests/platform/simplestRadicalFormEquivalence.test.mjs`, line 227, pins −(1 − √3) as refused. So −(3 + 2√2) falls under the ruling, while −(3 + √5)/2 does not and is already marked right.

An item already issued keeps the grading it was issued with. Held by `tests/platform/secureTestFactoredQuotient.test.mjs`, through the server's own issue and grading path.
