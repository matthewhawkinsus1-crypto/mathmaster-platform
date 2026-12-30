# Audit of track 14's newer cuts

By the auditor for track 3, asked by the lanes lead, 30 December 2026. This page holds verdicts, sums, trees and what ran. Everything else went by message.

| Patch | sha256 | Tree after | Verdict |
| --- | --- | --- | --- |
| 01 | `6eb687277e71` | `6e849c67fbe9` | TAKE, given earlier by another auditor. Not read again |
| 01b | `53155c73c516` | `135d7059f56c` | **TAKE.** One small follow-up, by message; it changes no example in today's lesson files |
| 02 | `adb7a51f54cf` | `3d24a8067e35` | **NOT TO BE TAKEN.** Two changes asked for, by message. The lane agrees and has withdrawn this cut |
| 03 | `2bb2555ee06a` | `5c2b76a1a25d` | **NOT JUDGED.** It stands on 02 and is being cut again with it |

Base: `ad2e1ba374aa` with the trial line as on the lane's branch, tree `49ded93b210f`.

## What ran

| What | Result |
| --- | --- |
| Hashes; every tree rebuilt from the files | equal to the lane's |
| Every changed line of 01b, 02 and 03 | read |
| Built site, switches off, stamp fixed: base, 01b, 02, 03 | 745 files each, byte for byte the same; first load change 0 / 0 / 0 |
| The near tests on the end tree | 184 of 184, nothing skipped |
| Breaks by my own hand in 01b | 19: 17 caught. The two that were not are with the lane |
| Breaks by my own hand in 02 and 03 | 41: 33 caught. The eight that were not are with the lane, for the next cut |
| 01b with one of my own fixes put in, over every lesson that has such an example | 67 examples, the same with it and without |
| 01b's changed reading of points, old against new, on every text of the lesson files | 8,679 texts, no point lost |
| 02 and 03, my own matcher over all 55 lesson files | read by hand where a whole problem matched; the result went by message |
| Lint | 0 errors |
| Switch ledger from `9c9f13f819e7` in one step, for 01b and for the end tree | 0; 0 |
| Private words, model names, skipped or loosened tests | none. Two older assertions were rewritten in 02 for the new line; my breaks of what they guard are caught |

## What did not run

The whole platform suite and `tests/tools` (the lane is running them), CI's browser jobs, the emulator suites (nothing under `functions/` is changed), and the sealed rig: **nobody has looked at 02 or 03 in a browser with the switch on.** That is owed on the next cut, before the switch is turned on.
