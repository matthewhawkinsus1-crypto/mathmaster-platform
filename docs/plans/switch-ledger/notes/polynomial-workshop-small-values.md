# Polynomial workshop: small values

A small value is right only within a twentieth of it, so 0 is no longer right for 0.008.

**Before:** 0 was right for P(0.2) = 0.008, in every number box, coefficient list and typed quotient (0.01 either way).

**Now:** A typed decimal is right within the old allowance or a twentieth of the value, whichever is less. Exactly a twentieth off is right. Nothing changes from 0.2 up. A value that is zero still takes 0.

**Not changed:** the factor pair of a quadratic, whose answers are whole numbers; the views written as text, which are exact.

**Tests:** `tests/tools/polynomialWorkshopSmallValues.test.mjs`. One old expectation changed: 0 was stated as right for 0.005.

Nothing stored is marked again. Marking changes in the browser and on the server: this needs a Functions deploy, with or before Hosting.
