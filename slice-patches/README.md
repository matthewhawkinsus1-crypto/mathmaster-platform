# Slice patches (main-alone sets), for the lead to apply

Each patch is `git format-patch --binary` of one slice against `main` at `644199b57`. Apply it with `git am` on a checkout of that commit, then confirm that `git rev-parse HEAD^{tree}` equals the tree below. This folder is not for the spine; remove it once the slices are open.

`main` has since moved to `7309f4dc9` (C as #781, B as #782). B changed only the rules, the draft, two rules test files, the isolation tables, the draft manifest and the permissions table. F, G and E touch none of those, so they keep the base `644199b57`, and their patches apply on C's branch (`f6088189d`) as they are.

| Slice | Base | Slice head commit | Tree of the slice head | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| C | `644199b57` | `9283ab63696a69ed5a3700fe39aef1e217fd64af` | `33462f8360e0c3a10f5ac24575be3931c3b24d99` | `f935dfa4ff747535918869f9f0c36abbb3e1daa70e44aec58a03d2b4403a6a18` | C only (1 commit) |
| F | `644199b57` | `68c6edb52d3d2ed2a667552f7cdf3cb53cc728ac` | `75bb9e8fd509726eb38c1fa05408eb8883361f19` | `9503578184dad2536d4afa68cf92e08927d40d157ec6eda246a58a837c61aa14` | C's commit (9283ab636), then F's: 2 commits |
| G | `644199b57` | `633ada917c063ad22b95bb087dd47fd0599e18ba` | `68aad39bb0a6d0b6d871b0a017b67e1268f096e4` | `24ce17505484a2979a979fdb353846bd3738d729c74b9e9b5ecb913cb461a5a2` | C's commit (9283ab636), then G's: 2 commits |
| G2 | `61f050876` (the lead's G branch) | `530aebcb527f37147cc1db2fe006cbe04393eec3` | `ab0e38097ce2f5d641cd88620d579b2055669acc` | `04c9308a2c7d34e910b98463dd51614aef0e2e0f310cdef2f72b5fa6dbe10a4e` | one commit: G's ledger notes file |
| G3 | `7395b0065` (the lead's G branch, #786) | `67738564183b68aa5eefbf15fdcf07a470230101` | `2a8b14e973d1d3ad63312cdbcae8fbb8642d8343` | `79f05a8a8358ba6250e85a9f7c1013f9daf4c89b93af7a4c035f522d7f4bbc2d` | one commit: CI runs the My Math Path freeze driver |
| E | `644199b57` | `ffdaefb898d3760642d3ba924bdbadc5b47d2740` | `c36fd722e1cf6b2f459591cc1db9d5f4f9f32b3e` | `d0a38662df3324e5f03dabd92fc2a4dc570c7fa79f1d1c823d7a32933971c4f6` | C's commit (9283ab636), then E's with its notes file: 2 commits |
| E2 | `22639a638` (the lead's E branch) | `05160d4f401af70c3e83dd048a7640b0a49a4568` | `288325a576537ce2b2b7f627e89f99b6f99eadf5` | `ec7b4a15fb7421dab9615c80f7f1169292687e33395ebeee78d2ec2e562aa402` | one commit: the jobs suite's two pass-A expectations |
| W | `7309f4dc9` | `24d6dd0224b34591ab9768787b9bdd7ad25b929e` | `4031bffcba27aeb7348f1d0ac68186f3ba211af2` | `817d123eeda6c0d8c532c85b0beb1a05f9e7d1569a23113a1837dc6fd95b8baa` | one commit: the ledger check prints the answer, and counts only a branch's own entries. No `functions/` or `src/` hunk, so no records and no notes file. Needs the audit's review and the owner's yes |

## W: the ledger's answer is printed, not tracked

`npm run ledger:switches` exits as follows, before and after W:

| Case | Before W | After W |
| --- | --- | --- |
| Every hunk has a box, none is (e), none of the branch's recorded hunks is gone | 0 | 0 |
| A hunk with no entry, or with box `null` | 1 | 1 |
| A hunk boxed (e) | 1 | 1 |
| An entry the branch added or changed whose hunk is gone (not pruned) | 1 | 1 |
| `--write-pending --prune` run with gone hunks | 0 (when nothing else fails) | 0 (when nothing else fails) |
| git cannot answer (a bad ref, say) | 2 | 2 |
| The document's generated blocks differ from the records | 1 | the case no longer exists: the document has no generated block |
| An entry byte for byte at the merge base whose hunk is gone (a merged pull request's records, not yet in `on-main/`) | 1 (GONE) | **0**, listed "ON THE BASE" |
| An entry byte for byte at the merge base that matches one of the branch's hunks | 0 (it boxed the hunk) | **1** (NO BOX): stricter |

The only exit that goes from 1 to 0 is the merged pull request's records. The only exits that are new are stricter ones.

Each rule was mutation-checked against `tests/platform/switchLedger.test.mjs`. Every mutation below makes the tests fail:

| Mutation | Tests failing |
| --- | --- |
| The base's entries counted as the branch's own | 3 |
| The base's entries used to box the branch's hunks | 2 |
| The branch's own gone entry passes | 2 |
| An (e) passes | 1 |
| A hunk without a box passes | 5 |
| An entry counted as the base's by key, not byte for byte | 3 |
| The base's lines taken from any record file, not the same one | 1 |
| The answer not written to the CI summary | 1 |
| `--write-pending` drops the base's entries | 1 |

W's slice gate on `7309f4dc9` + W:
- lint 0 (warnings only, all already on `main`); `build` and `build:firebase` 0; first-load budget within baseline. The built browser files are byte for byte `main`'s; only `.vite/manifest.json` differs.
- `test:rules` 338/338.
- Platform shards 5410, 5006, 5293 and 5246 (+2 skipped); 0 fail.
- functions-manifest against `7309f4dc9`: 267 = 267 and 4 = 4, every definition identical. No function added.
- text-pinned OK; `ledger:switches` exit 0.
- No emulator suite exercises the ledger.
