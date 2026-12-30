# The distribution question always has two terms: not applied

**OWNER-GATED, and outside track 15.** Asked for by the lanes lead. A student sees nothing until the question bank is published.

`mm_A_5A_v2_distribution` (A.5A) asks about "the second term inside the parentheses", or says a student "distributes to BOTH terms". When the drawn constant was 0 it printed `6(x) = 36`, with no second term: 31 of 400 draws in one version and 39 of 400 in the other. The constant can no longer be 0. No prompt, key or grader changes; `familyVersion` goes up by one.

| | |
| --- | --- |
| Base | `ad2e1ba374aa` with track 15's two Algebra I patches, tree `a03d0ee31f2b` |
| Tree after | `dc46d0947a52` |
| sha256 | `e5579611d9c7241851e770359578b5dd87773b88847387d3fbada2d66cdfeced` |

**It carries no built files,** and track 15's `rebuild.mjs` refuses it on purpose, because it changes a number range. Whoever joins it runs `npm run release:path:build` and writes the ledger boxes by hand, box (d).

It also printed `1(x + 6) = 2` in 25 of 400 draws of the first version, and said the student "forgets to multiply by 1", which is no mistake. The number in front can no longer be 1. The second version draws 2 to 5 there, so it never had this fault.

The tests were red first: for the 0 on both versions, for the 1 on the first version, the only one that could draw it.

Run: the platform test files that read the Algebra I bank or drafts, with the release identity rebuilt: 723 tests, all pass.

Then, on the fully built tree:

- Whole test suite: 25,576 tests, 25,574 pass, none fail, two skipped (they need a Firestore emulator). It ran in four parts. A time limit stopped part 2 partway, so that part was run again in full.
- The `audits-and-builds` job: pass.
- First load (sign-in, student Home, teacher Home): 138,273 / 663,035 / 789,200 bytes. Change from the tree with the two Algebra I patches: 0 / 0 / -2.
- Algebra I certification, run by the auditor on this tree, not by this lane: all steps pass, 61 of 61 tests, 0 findings.

The auditor says TAKE, with nothing owed.

**Not run:** any browser job and any emulator suite, on this patch. Reason: it changes only the numbers one question draws. The two Algebra I patches under it did have six browser jobs, six emulator suites and the certification.

**Withdrawn:** the first cut, sha256 `543a0ade933d`, which left the 1 in.
