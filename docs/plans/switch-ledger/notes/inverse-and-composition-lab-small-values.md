# Inverse and composition lab: small values

A small value is right only within a twentieth of it, so 0 is no longer right for 0.008.

**Before:** 0 and 0.02 were right for f(g(1)) = 0.008 (0.02 either way).

**Now:** A typed decimal is right within the old allowance or a twentieth of the value, whichever is less. Exactly a twentieth off is right. Nothing changes from 0.4 up. A value that is zero still takes 0. The screen printed f(1) = 0.00137 as 0.001, which a student may copy: where the rounded number would be marked wrong it now prints four significant figures.

**Not changed:** the derivation, which is exact. The worked solution rounds to three places as before; where that would be marked wrong (3^-9 is 0 to three places) there is no worked solution.

**Tests:** `tests/tools/inverseCompositionLabSmallValues.test.mjs`. One old expectation changed: the frozen copy of the old Check in `inverseCompositionLabSharedGrading` takes the new allowance.

Nothing stored is marked again. Marking changes in the browser and on the server: this needs a Functions deploy, with or before Hosting.
