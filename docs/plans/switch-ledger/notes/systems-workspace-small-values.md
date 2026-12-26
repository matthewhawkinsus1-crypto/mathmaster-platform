# Systems workspace: small values

0 is right for a coordinate only where the coordinate is 0; the 0.05 allowance stays

**Before:** 0 was right for x = 0.04 (0.05 either way).

**Now:** 0 is right only where the coordinate is 0, or under 0.00005, where the reduced matrix on screen prints 0. Every other answer is marked as before: 0.3 and 0.37 are still right for 1/3.

**Not changed:** the 0.05 allowance; the step-by-step systems of three equations and questions marked exactly, which already refuse a near number; the typed sides of a verification; the points on a graph.

**Tests:** `tests/tools/systemsWorkspaceSmallValues.test.mjs`.

Nothing stored is marked again. Marking changes in the browser and on the server: this needs a Functions deploy, with or before Hosting.
