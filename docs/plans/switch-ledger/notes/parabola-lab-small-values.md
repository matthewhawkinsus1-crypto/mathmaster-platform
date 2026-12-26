# Parabola lab: small values

A small value is right only within a twentieth of it, so 0 is no longer right for 0.008.

**Before:** 0 was right for a focus at y = 0.008 (0.01 either way; 0.02 for a distance).

**Now:** A typed decimal is right within the old allowance or a twentieth of the value, whichever is less. Exactly a twentieth off is right. Nothing changes from 0.2 up (0.4 for a distance). A value that is zero still takes 0. The point P is printed the same way: two places, or four significant figures where two would be more than a twentieth off.

**Not changed:** the choices. The worked solution still states two places wherever two places are marked right.

**Tests:** `tests/tools/parabolaGeometryLabSmallValues.test.mjs`.

Nothing stored is marked again. Marking changes in the browser and on the server: this needs a Functions deploy, with or before Hosting.
