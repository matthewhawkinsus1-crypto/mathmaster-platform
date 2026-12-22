# My Math Path: a graph estimate exactly 0.2 away

**What reaches students:** nothing until My Math Path is released again; that step is the owner's yes. From then on, a new question marks an estimate exactly 0.2 away right on every graph. No stored answer or mastery is marked again.

- **Patch:** `slice-patches/CONTENT-FIXES-1B-GRAPH-ESTIMATES.patch`, on top of `CONTENT-FIXES-1-PATH-MARKING` (`3a3e79b3e`). Take the two together.
- **Found by:** audit six, reading PATH-MARKING.

**Before:** four Algebra 1 questions accept an estimate within 0.2. A computer reads 2.7 − 2.5 as a hair more than 0.2, so 2.7 for 2.5 was wrong, while 1.7 for 1.5 was right.

**After:** the four questions accept within 0.2001. 0.2 away is always right. 0.21 away is always wrong.

| Question | Tolerance before | After |
|---|---|---|
| `mm_A_3G_v2_savings-estimate` | 0.2 | 0.2001 |
| `mm_A_3G_v2_pricing-estimate` | 0.2 | 0.2001 |
| `mm_A_3G_v2_transport-estimate` | 0.2 | 0.2001 |
| `mm_A_3G_v2_error-read-intersection` | 0.2 | 0.2001 |

No key, wording or question version changes. PATH-MARKING already raised these four versions, and it has not been released.

**Proof:** `tests/platform/contentFixesPathMarking.test.mjs` now tries 12 draws of every version, through the server's grader. Each is tried 0.2 away in x and in y, both ways (right), and 0.21 away (wrong).

## Gates

The switch ledger passes, and so do the three test files that read these questions. The full run was done together with CONTENT-FIXES-2-COURSE, which sits on top of this patch (tree `9a4e568d9`): 22,269 tests, 22,267 pass, 0 fail, 2 skipped (emulator only). Lint and build exit 0, and first load is within the baseline.

## Second version, 22 December

The first version broke a test: `algebra1FidelityV2Staged.test.mjs` allowed a tolerance of at most 0.2, and these families now store 0.2001. That test now pins each family's exact tolerance, which is stricter than the range it replaced. No question, key or bank changed between the two versions.
