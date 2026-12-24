# The demo school's patches, in order

**NOT WITHOUT `DEMO-OWN-LESSONS` AND `HELD-DEMO-OWN-LESSONS-PLACES`.** Every patch below, and every tree before the last, is marked so: until those two are on, the made-up school shows lessons that rest on other people's material, and the owner has said it must not (24 December 2026, Q359). The set's own test `demoOwnLessons.test.mjs` is red until both are on.

Base: `claude/preview-new-student-view` at `f799e427476d`, which holds `main` `498674247c56`. They land together, in this order. `HELD-` needs the integrator's word by file.

| # | Patch | sha256 (start) | Tree after it |
| --- | --- | --- | --- |
| 1 | `DEMO-TRUE-SCREENS-2` | `fad337501ef821d2` | `62a86702d7bb` |
| 2 | `DEMO-WORK` | `d3ad1cbdef0c474c` | `eb5f7226a027` |
| 3 | `DEMO-GOALS` | `da5f1bc7cb5797db` | `066d473a1438` |
| 4 | `DEMO-CLASSROOM` | `052b5a1bee4bec22` | `5dde6d9af08c` |
| 5 | `DEMO-FULL-CLASS` | `d959bfb9f6b03734` | `6d3963bda0d6` |
| 6 | `HELD-DEMO-WORDS-ON-f799e4274` | `3187e9049eb97d4e` | `0e04a2c55720` |
| 7 | `HELD-DEMO-CI-LIST` | `c631f302f942f69b` | `37bedd46e5ca` |
| 8 | `HELD-DEMO-RESULTS` | `87cb3c6c06996618` | `813f84352226` |
| 9 | `HELD-DEMO-LAST-TWO` | `b1c80469451d13c7` | `eb747927bb9c` |
| 10 | `DEMO-KEEP-ON-RELOAD` | `3d585217b815671e` | `89fcd30d5cf6` |
| 11 | `DEMO-TWO-CHECKS` | `284f5044b04076a3` | `bb92b1e83249` |
| 12 | `DEMO-PATH` | `f944660402862dd9` | `73f2d8019b69` |
| 13 | `DEMO-COUNT-STUDENTS` | `db9029354be789f7` | `002ec8c144d9` |
| 14 | `DEMO-TWO-TARDIES` | `208c7c8cdbf6ae78` | `42543a0f61cb` |
| 15 | `DEMO-REAL-MIX` | `da4b916796e7884e` | `c6c7e6fc794c` |
| 16 | `DEMO-WRITTEN-WEEK` | `fdb9aaf068fba1be` | `c350fdfd240f` |
| 17 | `DEMO-ONE-SKIP` | `a585d3c108029192` | `85bdd5bb0123` |
| 18 | `DEMO-PRACTICE-TESTS` | `9d0e492417f0ce1f` | `2e2edc45f4bc` |
| 19 | `DEMO-BUILD-KEEPS-OUT-TEST` | `4580b721a413d2dd` | `b43115bb1612` |
| 20 | `DEMO-ONE-PLACE` | `963eedc7f70dfbd3` | `0f4250a91061` |
| 21 | `DEMO-ONE-AT-A-TIME` | `578154d810e51194` | `9001b9f94c06` |
| 22 | `DEMO-PEOPLE` | `390c7b9e71342ef6` | `aeba71c13646` |
| 23 | `DEMO-SCRATCHPADS` | `2c5eeaf9c1cd20e0` | `a00da18db448` |
| 24 | `DEMO-OWN-LESSONS` | `e39d98faf1c19be8` | `0ead5bba0520` |
| 25 | `HELD-DEMO-OWN-LESSONS-PLACES` | `039f18bef01ee1b4` | `a641c956945a` |

**In no landing order:** `HELD-DEMO-TEST-CYCLE` (`ee402bd52e97a071`), cut on the last tree; with it, `2069c39f9f0c`. It waits for the integrator's word on its design.

**Not to be landed:** `DEMO-VIDEO-SCHOOL-STEP-CREDIT`. Its number is folded into `DEMO-OWN-LESSONS` (the lanes lead, 24 December 2026). Patches in this folder that are not in the table are earlier cuts.

**On the preview's earlier head `770b4fa5a3aa`** 23 of these have the same bytes; `HELD-DEMO-WORDS-ON-58fc4d254` and an earlier cut of `HELD-DEMO-OWN-LESSONS-PLACES` (`a41675770bfe1a5c`) stood there, and the trees were others.
