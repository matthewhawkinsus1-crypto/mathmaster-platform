# The demo school's patches, in order

**NOT WITHOUT `DEMO-OWN-LESSONS` AND `HELD-DEMO-OWN-LESSONS-PLACES`.** Every patch below, and every tree before the last, is marked so: until those two are on, the made-up school shows lessons that rest on other people's material, and the owner has said it must not (24 December 2026, Q359). The set's own test `demoOwnLessons.test.mjs` is red until both are on.

Base: `claude/preview-new-student-view` at `770b4fa5a3aa`, which holds `main` `5083a3cd6aac`. They land together, in this order. `HELD-` needs the integrator's word by file.

| # | Patch | sha256 (start) | Tree after it |
| --- | --- | --- | --- |
| 1 | `DEMO-TRUE-SCREENS-2` | `fad337501ef821d2` |  |
| 2 | `DEMO-WORK` | `d3ad1cbdef0c474c` |  |
| 3 | `DEMO-GOALS` | `da5f1bc7cb5797db` |  |
| 4 | `DEMO-CLASSROOM` | `052b5a1bee4bec22` |  |
| 5 | `DEMO-FULL-CLASS` | `d959bfb9f6b03734` |  |
| 6 | `HELD-DEMO-WORDS-ON-58fc4d254` | `dd0e6835e8026045` |  |
| 7 | `HELD-DEMO-CI-LIST` | `c631f302f942f69b` |  |
| 8 | `HELD-DEMO-RESULTS` | `87cb3c6c06996618` |  |
| 9 | `HELD-DEMO-LAST-TWO` | `b1c80469451d13c7` |  |
| 10 | `DEMO-KEEP-ON-RELOAD` | `3d585217b815671e` |  |
| 11 | `DEMO-TWO-CHECKS` | `284f5044b04076a3` |  |
| 12 | `DEMO-PATH` | `f944660402862dd9` |  |
| 13 | `DEMO-COUNT-STUDENTS` | `db9029354be789f7` |  |
| 14 | `DEMO-TWO-TARDIES` | `208c7c8cdbf6ae78` |  |
| 15 | `DEMO-REAL-MIX` | `da4b916796e7884e` |  |
| 16 | `DEMO-WRITTEN-WEEK` | `fdb9aaf068fba1be` |  |
| 17 | `DEMO-ONE-SKIP` | `a585d3c108029192` |  |
| 18 | `DEMO-PRACTICE-TESTS` | `9d0e492417f0ce1f` | `b052847c8e1c` |
| 19 | `DEMO-BUILD-KEEPS-OUT-TEST` | `4580b721a413d2dd` | `3ab6e8428e54` |
| 20 | `DEMO-ONE-PLACE` | `963eedc7f70dfbd3` | `485fb67755a1` |
| 21 | `DEMO-ONE-AT-A-TIME` | `578154d810e51194` | `1313798cb374` |
| 22 | `DEMO-PEOPLE` | `390c7b9e71342ef6` | `db298e2a70bc` |
| 23 | `DEMO-SCRATCHPADS` | `2c5eeaf9c1cd20e0` | `99e61bb3dd53` |
| 24 | `DEMO-OWN-LESSONS` | `e39d98faf1c19be8` | `1f00d9d12f5d` |
| 25 | `HELD-DEMO-OWN-LESSONS-PLACES` | `a41675770bfe1a5c` | `5e16cba5cead` |

**In no landing order:** `HELD-DEMO-TEST-CYCLE` (`d26d652fad34d793`), cut on the last tree; with it, `d84b23924b10`. It waits for the integrator's word on its design.

**Not to be landed:** `DEMO-VIDEO-SCHOOL-STEP-CREDIT`. Its number is folded into `DEMO-OWN-LESSONS` (the lanes lead, 24 December 2026). Patches in this folder that are not in the table are earlier cuts.
