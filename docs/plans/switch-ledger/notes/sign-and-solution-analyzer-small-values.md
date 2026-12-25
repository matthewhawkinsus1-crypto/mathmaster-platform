# Sign and solution analyzer: small values

A small value is right only within a twentieth of it, so 0 is no longer right for 0.008.

**Before:** in the radical solve view 0 was right for a side of 0.008, a coefficient and a candidate (0.01 either way).

**Now:** A typed decimal is right within the old allowance or a twentieth of the value, whichever is less. Exactly a twentieth off is right. Nothing changes from 0.2 up. A value that is zero still takes 0. Beside a rounded candidate (0.667 for 2/3), the 0 that the exact candidate gives is still right. The equation printed 0.00064 as 0.0006, which a student may copy: it now prints 0.00064.

**Not changed:** the sign charts and the radical check, where the student picks.

**Tests:** `tests/tools/signSolutionAnalyzerSmallValues.test.mjs`.

Nothing stored is marked again. Marking changes in the browser and on the server: this needs a Functions deploy, with or before Hosting.
