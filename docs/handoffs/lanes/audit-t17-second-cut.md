# Audit of track 17's second cut: "The server keeps a device's verdict"

By the auditor for track 3, asked by the lanes lead. 30 December 2026.

**Verdict: TAKE WITH CHANGES. One change, in patch 01: detail with the owner.** Patch 02 (with 12w) is a TAKE as it is. 03 to 12 are a TAKE once 01 is changed and they are cut again on it.

**With everything as shipped, no verdict changes for any answer.** The cut adds files and changes no line of the app or the server. Nothing under `src/` or `functions/` loads the new module, and the built website is the base's byte for byte.

**What was audited:** `claude/lane-t17-shared-graders` at `4b1e0ceba`, `slice-patches/lane-t17-shared-graders/second-cut`, on base `ad2e1ba374aa`.

| What | Result |
| --- | --- |
| Hashes; all thirteen trees rebuilt | equal to the lane's; `e79a23505720` after 12, `87bb2af13c11` after 12w |
| Every changed line | read |
| Audit one's seven findings on the first cut | each is met |
| Breaks by my own hand | 26 in the module or the code it is held to, 9 in the count: all caught |
| My own comparison | one difference found, which is the change asked for; with a trial of that change, none left |
| The count's emulator suite | 4 of 4 |
| The patch's own tests with `switchLedger`, `integrationSuiteCoverage`, `ciFirestoreSplit` and `operatorToolDefaults` | 58 of 58 |
| Switch ledger in one step from `9c9f13f819e7` | 0 |
| Built website, base against patch, stamp fixed | byte for byte the same; first load change 0 / 0 / 0 |
| Lint | 0 |

**Not run by me:** the whole platform suite and `tests/tools` on this tree (the lane reports both), CI's browser jobs, and the count against anything but the emulator.
