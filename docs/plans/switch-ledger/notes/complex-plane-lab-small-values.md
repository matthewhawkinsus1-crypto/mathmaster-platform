# Complex plane lab: small values

A small value is right only within a twentieth of it, so 0 is no longer right for 0.008.

**Before:** 0 was right for a quotient of 1/125 (0.01 either way; 0.02 for the magnitude of a power). The worked solution stated 0.04 for 1/27.

**Now:** A typed decimal is right within the old allowance or a twentieth of the value, whichever is less. Exactly a twentieth off is right. Nothing changes from 0.2 up (0.4 for that magnitude). A value that is zero still takes 0.

**Not changed:** fractions and roots, which are exact. The worked solution still states two places wherever two places are marked right; its note now says to keep more under 0.1.

**Tests:** `tests/tools/complexPlaneLabSmallValues.test.mjs`. One old expectation changed: `kAudit_complexPlaneLab` expected two places always.

Nothing stored is marked again. Marking changes in the browser and on the server: this needs a Functions deploy, with or before Hosting.
