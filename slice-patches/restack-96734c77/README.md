# The thirteen on main `96734c77e0d3` (#928, accessibility group 1; 24 December): THE CHAIN TO USE

**Superseded by `../restack-45f9341d/` (11:30 UTC, 24 December): #954 meets 5C and 5D in one ledger file each.**

Main tree `445bad634391`. Green on its own CI (run 51557320966: 102 success, 0 failed, 3 skipped, as the lead read it at 10:44).

**One new file: 4.** The other twelve, the alternative records and both letter files are the same as before (`../restack-df50a21a/`, `../letter-alone/`). Hashes and trees: `ROWS.txt`. Thirteen `644884d9e7ba`; with the alternative records `a1d4e9529b48`; letter pair on main `841e862343b7`, `fe30277d2d3f`, on the thirteen `b99f6473d210`, `caeb8de95d3e`. Ledger exit 0 at every step, the alternative form against main too; `switchLedger.test.mjs` 14 of 14 on 4, 5F, the alternative form, and the letter pair on main and on the thirteen.

## 4, `5b7220896893`: what changed, and why

#928 added records to `LessonPreflightModal.jsx.json`, the ledger file our two records go in, so the old file (`145b720223d9`) does not apply. It is main's file with our two records in key order, the same two keys and words. **No line of code, test or note changed**: the rest of the patch differs only in line numbers and file hashes.

#928 and 4 both change `LessonPreflightModal.jsx`, in different places: #928 marks the title and date boxes that have a problem, and whitens the ring of Close; ours is one import and one line that draws nothing while the district switch is off. They are the only two files that #928 shares with any of our patches. We touch neither `gradebookTabView.jsx` nor any other file of #928.

**Audit three, 10:18: this cut and the whole set CONFIRMED on these trees.**

## Near tests

Every `tests/platform` and `tests/tools` file that names a changed file, or that main changed: thirteen 4,971 tests in 428 files, letter pair 1,254 in 116, 0 fail, 0 skipped (10:09).

## What runs

Queue: `$S/ci/chain16.sh`, log `chain16.progress` (run it again to resume); near tests `$S/light18/progress`. It replaced `chain15.sh`, whose three browser jobs were under way and stayed on `df50a21a8c9c`. `$S/n9a` thirteen, `$S/la3` letter pair, `$S/n9m` main; `emu22A`, `emu22B`, `out/m22`. Browser rig `ea9fbd901`.

- Thirteen: two-view check of Pre-Flight, tool job, first load, the accessibility job that holds #928's new cases (`browser-accessibility-ratchet`), 38 emulator suites, platform suite.
- Letter pair: first load, 38 emulator suites, platform suite, click-through.

## Finished on `df50a21a8c9c`, before the move (rig `ea9fbd901`, its alarm proved 09:12)

Own page check, two-view check and the letter pair's words check: exit 0. Tool job 21 of 21 for the thirteen and for the letter pair; first load exit 0 for both. The letter pair's 38 browser jobs, on `60a4f37aa616` and the OLD rig: 38 of 38 pass.

The thirteen's three browser jobs (tree `a045feacb157`, rig `ea9fbd901`): `teacher-case-review`, `teacher-new-view`, `pass3-student-journeys`, 3 of 3 pass; alarm column 0 in all 22 commands.
