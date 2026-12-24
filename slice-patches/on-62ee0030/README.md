# PR-8, PR-9 and PR-13 on the firm base

**What reaches students:** corrected questions and answer keys, only when a lesson or the question bank is next published. The merge and the publish each need the owner's yes.

**Base:** tree `62ee00308b54`, main after polish set A with #993 in. It is commit `0ebb7031917e` (on `claude/lane-blank-submit`). The one-file patch applies there and gives the tree below.

**To merge as one pull request, use `PR-8-9-13-TOGETHER.patch`.** The other three are the same change in reading order. The last one ends on a tree that differs from it only in three switch-ledger records: each small patch is recorded against the one before it, and the pull request against main.

| File | Tree after it | sha256 |
|---|---|---|
| `PR-8-9-13-TOGETHER.patch`, on the base | `49c62cde3` | `bc418f835de5ab7dc1b6a5be224d14ee3a890f6ed46b956b3756944d28cb1222` |
| `1-PR-8-NUMBERS-AND-BOXES.patch`, on the base | `5b23ca862` | `9e3157ab3827439ff37d7935d64ca324dbed21ed01e51441e891f3cf3aed2496` |
| `2-PR-9-FRACTION-FACTORS.patch`, on 1 | `6fb03a2bd` | `8c61af536bbbb577c391e29034f2ba0f76e0100f2f1f3e6503d72190bc414189` |
| `3-PR-13-FACTORED-AND-ZERO.patch`, on 2 | `3445e5aad` | `d32d4fa235cd9f55c4e284d207fb455749b13ba97e51999b2e63cefb56cb0a92` |

**What changed since the last cuts**

- PR-8: nothing. It is the same file, byte for byte.
- PR-9: the same content lines. It no longer carries switch-ledger records of 13 files that it does not change, and the release identity is rebuilt.
- PR-13: the same fix as the cut that audit ten read (`8b3f10e598ad`), without PR-10 to PR-12 under it.

PR-10 to PR-12 stay parked and are not in here.

**Checks so far:** the switch ledger passes for each file on its own base, and for the one pull request from the base. The question typed back is marked right in 200 of 200 draws before PR-13 and in 0 of 200 after it, in both families.

**Gates on tree `49c62cde3`, 24 December: clean.**

| Check | Result |
|---|---|
| Full platform suite | 23,278 tests: 23,276 pass, **0 fail**, 2 skipped, as on main |
| Tool tests | 2,051 of 2,051 |
| Emulators | 38 of 38 commands pass (the last one ran by itself: the run reached its time limit after 37) |
| Lint, build, first load, audits, release identity, switch ledger | pass |

**Audit ten, 24 December: take, all three, final. Nothing owed.** It raised one thing, not fixed here: a second pair of brackets round the factor, `422((6/5))^t`, is marked wrong.
