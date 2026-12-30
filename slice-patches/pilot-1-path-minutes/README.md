# Pilots, first patch: minutes on My Math Path are recorded

**Not to be placed or turned on before the owner's yes to Q783.** One patch, on main `23f5bdcca7c9688419a0d0801bdf166149317472` (tree `c367b14effcb`). It needs neither of the other two pilot patches.

| Patch | Tree after it | sha256 |
|---|---|---|
| `0001-Minutes-on-My-Math-Path-are-recorded-for-the-pilots.patch` | `679052a1d7f06eee3dd1456129bc80395aa5a7f3` | `a8f612f6ca216f16dc3dae0df714858e4c3de4c4e11a194ef033807d30fc84b4` |

**What a student and a teacher see:** nothing new.

**What changes:** one word in `functions/lib/pathActiveTime.js`. Each My Math Path answer now adds the student's active seconds to that Path session. The rest of the patch is the data map's wording, comments, tests, the switch ledger and its notes page (`docs/plans/switch-ledger/notes/pilot-records-path-minutes.md`). 10 files, 44 lines added and 24 removed.

**Release:** functions only. No rule, index, new callable, schedule or screen, and nothing to run on stored records. Minutes from before the release cannot be recovered.

**Back out:** set the word back to `false` and release the functions again. Seconds already recorded stay.

## Checks

- My Math Path against the database emulator: 54 of 54. With the switch stood in as off, nothing new is written.
- The tests round it: 289 of 289. Lint: no errors. The switch ledger: 3 hunks, each has a box (one *a*, two *c*).
- Full platform suite and first-load bytes: running; added here when done.

No test was skipped or loosened. The tests that said "ships off" now say "ships on".
