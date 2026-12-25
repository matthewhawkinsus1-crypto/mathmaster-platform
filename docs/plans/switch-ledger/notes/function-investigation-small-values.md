# Function investigation: small values

A small value is right only within a twentieth of it, so 0 is no longer right for 0.008.

**Before:** 0 was right for a vertex at x = 0.008, for an asymptote and for an intercept (0.01 either way).

**Now:** A typed decimal is right within the old allowance or a twentieth of the value, whichever is less. Exactly a twentieth off is right. Nothing changes from 0.2 up. A value that is zero still takes 0.

**Not changed:** the choices.

**Tests:** `tests/tools/functionInvestigation2SmallValues.test.mjs`.

Nothing stored is marked again. Marking changes in the browser and on the server: this needs a Functions deploy, with or before Hosting.
