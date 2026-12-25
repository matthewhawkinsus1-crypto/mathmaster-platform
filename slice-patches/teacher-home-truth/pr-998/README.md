# Pull request 998 (Home 01 to 04): Home asks for a class only when there is one to choose

`no-class-to-choose.patch`, sha256 (first 16) `d2bfc3522c90e3fd`, on the pull request's head `f2bbfc0f01d0`. Tree after it: `e12a8e9d95f5`.

**The failing check:** `noClassToChooseJourneys.mjs`, in the job polish-screens. Patch 01 is the cause. Two things were wrong:

1. **The journey, one line.** It looked for the old sentence. 01 replaces it with the one the owner approved (Q349, Q491): "This week's learning path is checked once you choose a class."
2. **The product.** 01 also said that to a teacher with no class, which is what the journey exists to stop. Its other two checks passed only because they looked for "Choose a class" with a capital C.

**The fix.** A teacher with no class to choose gets no such line, in both views. The journey reads the approved sentence and looks for the question in any letter case; without the product fix it now fails four times. A unit test holds the same rule.

First load against main, as written / as downloaded: sign-in 0 / 0, student Home -406 / -81, teacher Home -2,585 / -640. The fix itself is 43 / 24 of that. Ledger from main, in one step: 0. Lint 0. No test removed.

**Home 05 to 08 on top:** the same four files apply unchanged. Trees: `8587fa5747d3`, `d216e19907eb`, `f51aa2a67a18`, `b2094b5a4e67`. In one step from the fixed 01 to 04: ledger 0. `09-one-ledger-record.patch` is not needed this way.

**The whole CI job polish-screens, run here on 25 December:** 54 of 54 journeys pass on the fixed 01 to 04, and 54 of 54 on 01 to 08. 1,454 related tests passed, 0 failed. **Audit eleven: take.**
