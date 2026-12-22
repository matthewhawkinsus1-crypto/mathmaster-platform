# Goal setting after the ledger filing (main 68a1347a + LEDGER-FILING-68A1347)

Apply in order, each on the one before.

| Slice | Patch (`slice-patches/after-filing-68a1347/`) | Base | Head | Tree (reproduced on a clean base) | sha256 |
| --- | --- | --- | --- | --- | --- |
| S1 | `S1.patch` | filing `5ec10f9dae008a8092398353bff9f6f38e7226d2` | `a16acdc0be138a4a66cae812cf9a42f687cbb7f0` | `29ced357ef7e7b8c8f0e204bf78f3d225f05b952` | `d2023951188642d64a27dfe4b4fcc79859bd413b4ff960ae8b5dd15261e12072` |
| S1b | `S1b.patch` | S1 `a16acdc0be138a4a66cae812cf9a42f687cbb7f0` | `de4fe6abc3243c5f36dc1fa430a302e960c3fd46` | `efa310853e4fd25f9ca15df09be43c707e3d5ed5` | `e7bfa837e658ed72f414cc3e8a288da57c80945793a5a230240e6a1963957dc8` |
| S1c | `S1c.patch` | S1b `de4fe6abc3243c5f36dc1fa430a302e960c3fd46` | `ac93e6dd5f328a35fb94a8ecf8b2b49105af4e00` | `41666d84052c2c3fa962d1711f3d8ec95568c663` | `3ed89191346dd351b646f17e77bacb0a0cbcc587e3fa3962af48b4b964114de5` (same bytes as taken) |

- **Base:** `main` `68a1347a1684cb63ea0524acb934d4ac2c59e113` plus LEDGER-FILING-68A1347 (sha256 `0585c96e…a969`, checked).
  Rebuilt here to the same commit, `5ec10f9d`, and tree, `34a8fc62346e`.
- **What differs from the taken cut** (the patches at `bc642e1c`), compared file by file:
  - S1: ONE file, `docs/plans/switch-ledger/functions/shared/districtFeatureGate.mjs.json`. The filing deleted it, so S1 now
    adds it with S1's one row only.
  - S1b: ONE file, `docs/plans/switch-ledger/functions/accountsFunctions.js.json`. Deleted by the filing too; added with
    S1b's ten rows only, in key order.
  - S1c: nothing. The patch is byte-identical.
  - Every other file's part of each patch, every code and test hunk included, is byte-identical. The rows themselves are the
    taken ones, unchanged.
- **Ledger:** `node scripts/switch-ledger.mjs --base <parent>` exits 0 on each, none gone, none unboxed. ON THE BASE notes:
  S1 0, S1b 4, S1c 23. All are the accepted parent rows; none is a row of a pull request on `main`.
- **Focused suites only:** lint 0 on each; the goal, account-merge, ledger, gate, request-coverage, stamping and
  deletion-coverage platform files 105, 110 and 110 passed, 0 failed; account-merge emulator 7, 14 and 14; the goals
  emulator test 8 of 8 on S1c's head.
- **Not run here:** the full platform suite, rules, builds and first load, and the other emulator suites. The lanes lead
  runs the full gates.
- **S1b's switch-on condition stands:** `studentGoals` goes on only once old browser tabs are gone and the admin page is
  reloaded before the first combine.
