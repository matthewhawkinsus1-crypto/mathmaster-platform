# The distribution question always has two terms: not applied

**OWNER-GATED, and outside track 15.** Asked for by the lanes lead. A student sees nothing until the question bank is published.

`mm_A_5A_v2_distribution` (A.5A) asks about "the second term inside the parentheses", or says a student "distributes to BOTH terms". When the drawn constant was 0 it printed `6(x) = 36`, with no second term: 31 of 400 draws in one version and 39 of 400 in the other. The constant can no longer be 0. No prompt, key or grader changes; `familyVersion` goes up by one.

| | |
| --- | --- |
| Base | `ad2e1ba374aa` with track 15's two Algebra I patches, tree `a03d0ee31f2b` |
| Tree after | `918bd690bed3` |
| sha256 | `543a0ade933d925880cda2e4b255ea5376ad9fec8341e18c7f8f50a4559d42f1` |

**It carries no built files,** and track 15's `rebuild.mjs` refuses it on purpose, because it changes a number range. Whoever joins it runs `npm run release:path:build` and writes the ledger boxes by hand, box (d).

The test was red on both versions first, and is green after.

**Not changed, and worth a decision:** the number in front can still be 1 in the first version (25 of 400 draws). It then says the student "forgets to multiply the second term inside the parentheses by 1", which is no mistake at all.
