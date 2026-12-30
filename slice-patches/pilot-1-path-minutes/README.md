# Pilots, first patch: minutes on My Math Path are recorded

**The owner said yes to Q783 on 30 December 2026. The merge and the release each still wait for the owner's yes by number.** One patch, on main `23f5bdcca7c9688419a0d0801bdf166149317472` (tree `c367b14effcb`). It needs neither of the other two pilot patches.

| Patch | Tree after it | sha256 |
|---|---|---|
| `0001-Minutes-on-My-Math-Path-are-recorded-for-the-pilots.patch` | `e1cf49027e8158fc20ccd6b81ae7860f553c7667` | `3648ee8b78370208ab0626a62bf5f324cb46850832f206382f17daad05a5dc6d` |

**What a student and a teacher see:** nothing new. The number does travel to the browser, where no screen shows it: to the student with each answer, their week and their history, and to their teacher in the weekly rows.

**What changes:** one word in `functions/lib/pathActiveTime.js`. Each My Math Path answer now adds the student's active seconds to that Path session (`pathSessions`), and to the copy of the session kept with the answer's stored reply (`pathSubmissions`). The rest of the patch is the data map's wording, comments, tests, the switch ledger and its notes page (`docs/plans/switch-ledger/notes/pilot-records-path-minutes.md`). 18 files, 61 lines added and 32 removed.

**Release:** functions only. No rule, index, new callable, schedule or screen, and nothing to run on stored records. Minutes from before the release cannot be recovered.

**Back out:** set the word back to `false` and release the functions again. Seconds already recorded stay.

## Checks

- My Math Path against the database emulator: 54 of 54. With the switch stood in as off, nothing new is written.
- The tests round it: 289 of 289. Lint: no errors. The switch ledger: every hunk has a box (one *a*, the rest *c*).
- First load: 0 bytes on sign-in, student Home and teacher Home.
- Full platform suite: 25,052 of 25,054 pass, none fails; the other two are skipped on main as well.

**Audit seven, first cut:** the code change is right; recut for words only. One list still said the switch ships off, which turned a test red, and the second place the seconds are kept was not named. Both are mended here.

No test was skipped or loosened. The tests that said "ships off" now say "ships on".
