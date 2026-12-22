# The three marking patches as one

**What reaches students:** nothing when this is merged. My Math Path questions change only when the owner says yes to two steps: `npm run deploy:path-admin`, then "Publish certified course Path release" in the admin screen. A teacher re-imports a corrected lesson, or uses "Apply Corrected Question"; a published assignment keeps its own copy until then. Work already marked keeps its mark.

- **Patch:** `slice-patches/CONTENT-FIXES-1-MARKING-COMBINED.patch`, on `main` `3c11bfcef`.
- **What is in it:** CONTENT-FIXES-1-LESSON-MARKING, CONTENT-FIXES-1-PATH-MARKING and CONTENT-FIXES-1B-GRAPH-ESTIMATES, applied in that order. Audit six passed the three together.
- **The code is the same.** Against the three applied in order, only two files differ. Both are switch ledger records: `algebra1_pathQuestionBank_seed.json.json` and `pathReleaseManifest.generated.js.json`. 1B rewrites lines that PATH-MARKING changed, so their records are written once for the pair.
- **Ledger:** `node scripts/switch-ledger.mjs --base 3c11bfcef --head HEAD` exits 0.
- **Release identity:** rebuilt on this tree, it comes out the same as the one committed.
- **Tests:** audit six ran the full suite with all three on `main` `32a5b9bb4`: 22,218 tests, 0 fail, 2 skipped. On this tree, the 238 tests of the content fixes, the release identity and the ledger pass. The full suite has not been run on this tree.
