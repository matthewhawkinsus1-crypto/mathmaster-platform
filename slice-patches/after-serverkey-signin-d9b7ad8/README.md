# Goal setting after SERVER-KEY-FORM-CHECK and SIGNIN-AFTER-MARK (main d9b7ad8b)

Apply in order, each on the one before.

**Order this cut is for:** SERVER-KEY-FORM-CHECK, then SIGNIN-AFTER-MARK, then S1, S1b and S1c. For "goal setting lands
first", use `slice-patches/after-filing-68a1347/`, which is unchanged.

**Base:** `main` `d9b7ad8b57e495e079d34263f2892e063b0e1f24` (tree `675d22d01304`), then, unchanged from their own lanes:
- SERVER-KEY-FORM-CHECK (sha256 `b8c45a24…279d`): tree `f7a90280c3dd`, commit here `14be6a54`;
- SIGNIN-AFTER-MARK (sha256 `fc04058c…4292`): tree `ad95bee00cb8`, commit here `f862d7da`.
Both trees are the ones the lanes lead named.

| Slice | Base | Head | Tree (reproduced on a clean base) | sha256 |
| --- | --- | --- | --- | --- |
| S1 | `f862d7da31a9b63870ac737b6686dd611b6e5c23` | `d1c78378fc08ba90dcae153c57d637ce648ea5e4` | `ad98cfb3f55830f1bdb0d68c93031923c672d48b` | `da3c27d38bc9140b8a2c65856447516a4eeeb5113dd16417702c57e432c991cd` |
| S1b | `d1c78378fc08ba90dcae153c57d637ce648ea5e4` | `3994f173df56c6e4fc8e3912715aca8c13c25cb7` | `9b624bea4b3d368863c9e827903e6f5cceec568d` | `c870e6d21834ca531f25b8f6b3cd0acc55ffe3a6bc4da99a420301f4c120e500` |
| S1c | `3994f173df56c6e4fc8e3912715aca8c13c25cb7` | `a41cd9e3b0a669a2143a5ae4798d89fbdb8a64a0` | `2a5ea3bacca08bbdf1c3ecb98fad45da97955727` | `3ed89191346dd351b646f17e77bacb0a0cbcc587e3fa3962af48b4b964114de5` (same bytes as after the filing) |

**What differs from the after-filing cuts,** file by file (27 of S1's 29 files, 17 of S1b's 19, all 4 of S1c's are
byte-identical):
- `functions/mathPathFunctions.js` (S1): every added, removed and context line is the same. The first hunk (the import) does
  not move; the second (the three goal functions) is 31 lines lower.
- `functions/accountsFunctions.js` (S1b): every line the same. The first of its seven hunks (the import) does not move; the
  other six are 16 lines lower.
- `docs/plans/switch-ledger/functions/mathPathFunctions.js.json` (S1): the join. SERVER-KEY's 3 rows exactly as they were,
  S1's 2 added, in key order. One of S1's `at` moved: `+1473,81` to `+1504,81`.
- `docs/plans/switch-ledger/functions/accountsFunctions.js.json` (S1b): the join. SIGNIN's 5 rows exactly as they were,
  S1b's 10 added, in key order. Nine `at` moved; `+54` did not. No key, box or wording changed in either record.

**Ledger,** `node scripts/switch-ledger.mjs --base <parent>`, run on each head: **EXIT 0, EXIT 0, EXIT 0**. None gone, none
unboxed. ON THE BASE notes:

| Head | Notes | Of which |
| --- | --- | --- |
| S1 | 34 | 14 SERVER-KEY's, 5 SIGNIN's, 15 of pull requests on `main` merged since the filing was cut |
| S1b | 38 | the 34, and S1's 4 |
| S1c | 57 | the 34, S1's 4 and S1b's 19 |

**Suites, one at a time** (S1 / S1b / S1c): lint 0 on each; the goal, account-merge, ledger, gate, coverage, stamping,
deletion-coverage and answer-form platform files 117 / 122 / 122 passed, 0 failed; account-merge emulator 7 / 14 / 14;
student-deletion emulator 47 / 47 / 48. On S1c's head also SIGNIN's own emulator suite, 20 of 20, and the goals emulator
test, 8 of 8.
**Not run here:** the full gates, which are the lanes lead's.
