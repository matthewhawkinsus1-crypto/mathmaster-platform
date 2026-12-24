# The demo school's patches, in order

**NOT WITHOUT `DEMO-OWN-LESSONS` AND `HELD-DEMO-OWN-LESSONS-PLACES`.** Every patch below, and every tree before the last, is marked so: until those two are on, the made-up school shows lessons that rest on other people's material, and the owner has said it must not (24 December 2026, Q359). The set's own test `demoOwnLessons.test.mjs` is red until both are on.

Base: `claude/preview-new-student-view` at `4a1b7f517170280ec648bb0bf926f632fc659fec`, which holds `main` up to `53bbd182c` (#966). They land together, in this order. `HELD-` needs the integrator's word by file.

| # | Patch | sha256 (start) | Tree after it |
| --- | --- | --- | --- |
| 1 | `DEMO-TRUE-SCREENS-2` | `fad337501ef821d2` | `123f94e08d2a` |
| 2 | `DEMO-WORK` | `d3ad1cbdef0c474c` | `7f47ffbe60ce` |
| 3 | `DEMO-GOALS` | `da5f1bc7cb5797db` | `9d8bc28156e6` |
| 4 | `DEMO-CLASSROOM` | `052b5a1bee4bec22` | `5c6aa4dd6d19` |
| 5 | `DEMO-FULL-CLASS` | `d959bfb9f6b03734` | `63b6f5c05ee7` |
| 6 | `HELD-DEMO-WORDS-ON-f799e4274` | `3187e9049eb97d4e` | `81da77c2d71a` |
| 7 | `HELD-DEMO-CI-LIST` | `c631f302f942f69b` | `f85b857c9813` |
| 8 | `HELD-DEMO-RESULTS` | `87cb3c6c06996618` | `61fe2a8c79ff` |
| 9 | `HELD-DEMO-LAST-TWO` | `b1c80469451d13c7` | `6363e701a215` |
| 10 | `DEMO-KEEP-ON-RELOAD` | `3d585217b815671e` | `517e677a6aef` |
| 11 | `DEMO-TWO-CHECKS` | `284f5044b04076a3` | `362c9ede5e2b` |
| 12 | `DEMO-PATH` | `f944660402862dd9` | `f4839e31b857` |
| 13 | `DEMO-COUNT-STUDENTS` | `db9029354be789f7` | `f0021fd9fde3` |
| 14 | `DEMO-TWO-TARDIES` | `208c7c8cdbf6ae78` | `63296acea1fd` |
| 15 | `DEMO-REAL-MIX` | `da4b916796e7884e` | `84bc6ed3f55e` |
| 16 | `DEMO-WRITTEN-WEEK` | `fdb9aaf068fba1be` | `c79210da902d` |
| 17 | `DEMO-ONE-SKIP` | `a585d3c108029192` | `f169b5e90248` |
| 18 | `DEMO-PRACTICE-TESTS` | `9d0e492417f0ce1f` | `7639b5516f09` |
| 19 | `DEMO-BUILD-KEEPS-OUT-TEST` | `4580b721a413d2dd` | `9670f479a375` |
| 20 | `DEMO-ONE-PLACE` | `963eedc7f70dfbd3` | `345ba7cf5751` |
| 21 | `DEMO-ONE-AT-A-TIME` | `578154d810e51194` | `d7c6b37e90b1` |
| 22 | `DEMO-PEOPLE` | `390c7b9e71342ef6` | `56233fa36548` |
| 23 | `DEMO-SCRATCHPADS` | `2c5eeaf9c1cd20e0` | `3d6090336628` |
| 24 | `DEMO-OWN-LESSONS` | `1532b4cb04476c12` | `d7f8983b1ea0` |
| 25 | `HELD-DEMO-OWN-LESSONS-PLACES` | `039f18bef01ee1b4` | `e14fb6a2ce51` |

**In no landing order:** `HELD-DEMO-TEST-CYCLE` (`da3c2cda7663ab3a`), cut on the last tree; with it, `37fe0618dd9b`. It waits for the integrator's word on its design.

**Not to be landed:** `DEMO-VIDEO-SCHOOL-STEP-CREDIT`. Its number is folded into `DEMO-OWN-LESSONS` (the lanes lead, 24 December 2026). Patches in this folder that are not in the table are earlier cuts.

**On the preview's earlier heads** `770b4fa5a3aa` and `f799e427476d` other cuts of 6, 24 and 25 stood, and the trees were others; the other 22 have the same bytes on all three.
