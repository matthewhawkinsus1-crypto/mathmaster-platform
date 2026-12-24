# The demo school's patches, in order

**NOT WITHOUT `DEMO-OWN-LESSONS` AND `HELD-DEMO-OWN-LESSONS-PLACES`.** Every patch below, and every tree before the last, is marked so: until those two are on, the made-up school shows lessons that rest on other people's material, and the owner has said it must not (24 December 2026, Q359). The set's own test `demoOwnLessons.test.mjs` is red until both are on.

Base: `claude/preview-new-student-view` at `00ad99a0daa2b63ee0a6382955db4c435bc83c85`, which holds `main` up to `53bbd182c` (#966). They land together, in this order. `HELD-` needs the integrator's word by file.

| # | Patch | sha256 (start) | Tree after it |
| --- | --- | --- | --- |
| 1 | `DEMO-TRUE-SCREENS-2` | `fad337501ef821d2` | `102b279d4ccd` |
| 2 | `DEMO-WORK` | `d3ad1cbdef0c474c` | `41b26a7ce4fd` |
| 3 | `DEMO-GOALS` | `da5f1bc7cb5797db` | `8f4cf5d78c27` |
| 4 | `DEMO-CLASSROOM` | `052b5a1bee4bec22` | `5b6caf1b655b` |
| 5 | `DEMO-FULL-CLASS` | `d959bfb9f6b03734` | `e3cc66eba6b1` |
| 6 | `HELD-DEMO-WORDS-ON-f799e4274` | `3187e9049eb97d4e` | `d498c4cb2dc9` |
| 7 | `HELD-DEMO-CI-LIST` | `c631f302f942f69b` | `fbe99da77fd5` |
| 8 | `HELD-DEMO-RESULTS` | `87cb3c6c06996618` | `cb155d316d28` |
| 9 | `HELD-DEMO-LAST-TWO` | `b1c80469451d13c7` | `3d58309c9fc6` |
| 10 | `DEMO-KEEP-ON-RELOAD` | `3d585217b815671e` | `651611bfee12` |
| 11 | `DEMO-TWO-CHECKS` | `284f5044b04076a3` | `f19ef3c8c762` |
| 12 | `DEMO-PATH` | `f944660402862dd9` | `2c29a4625b52` |
| 13 | `DEMO-COUNT-STUDENTS` | `db9029354be789f7` | `8f5c67d8838e` |
| 14 | `DEMO-TWO-TARDIES` | `208c7c8cdbf6ae78` | `d58c130374c6` |
| 15 | `DEMO-REAL-MIX` | `da4b916796e7884e` | `1cf6e1161c44` |
| 16 | `DEMO-WRITTEN-WEEK` | `fdb9aaf068fba1be` | `1535e03e0328` |
| 17 | `DEMO-ONE-SKIP` | `a585d3c108029192` | `e4d6d4b4d225` |
| 18 | `DEMO-PRACTICE-TESTS` | `9d0e492417f0ce1f` | `5ed23e3636ca` |
| 19 | `DEMO-BUILD-KEEPS-OUT-TEST` | `4580b721a413d2dd` | `bf0976efedaf` |
| 20 | `DEMO-ONE-PLACE` | `963eedc7f70dfbd3` | `35956cac1a56` |
| 21 | `DEMO-ONE-AT-A-TIME` | `578154d810e51194` | `90fd11f14f55` |
| 22 | `DEMO-PEOPLE` | `390c7b9e71342ef6` | `2a48f8140371` |
| 23 | `DEMO-SCRATCHPADS` | `2c5eeaf9c1cd20e0` | `361157e1dddf` |
| 24 | `DEMO-OWN-LESSONS` | `3e21ead39bfa6ed1` | `3e88327311f8` |
| 25 | `HELD-DEMO-OWN-LESSONS-PLACES` | `039f18bef01ee1b4` | `564db06320fa` |

**In no landing order:** `HELD-DEMO-TEST-CYCLE` (`da3c2cda7663ab3a`), cut on the last tree; with it, `e5a68f675ed1`. It waits for the integrator's word on its design.

**Not to be landed:** `DEMO-VIDEO-SCHOOL-STEP-CREDIT`. Its number is folded into `DEMO-OWN-LESSONS` (the lanes lead, 24 December 2026). Patches in this folder that are not in the table are earlier cuts.

**On the preview's earlier heads** `770b4fa5a3aa` and `f799e427476d` other cuts of 6, 24 and 25 stood, and the trees were others; the other 22 have the same bytes on all three.
