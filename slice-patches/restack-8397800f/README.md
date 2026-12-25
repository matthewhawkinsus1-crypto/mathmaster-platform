# The thirteen on main `8397800f19fe` (#988; 24 December): SUPERSEDED by `../restack-bbd2fce5/`

Main tree `e27e20318380`. When this was written its own CI (run 51591620183) had only started.

**One new file: 3B, `4aad1eedc309`** (was `b83b483a3edc`). **Audit three CONFIRMED it and the whole set, every tree the same, 13:19.** The other twelve, the alternative records and both files of the letter pair are the same as in `../restack-45f9341d/` and `../letter-alone/`. Hashes and trees: `ROWS.txt`. Thirteen `ce0ba8716d6a`; with the alternative records `e4183b493b93`; letter pair on main `8ce66cb1f13c`, `56400cbdfecd`, on the thirteen `4d3cf1593b42`, `17073ab3cfff`. Ledger exit 0 at every step, the alternative form against main too.

## What changed, and why

#988 and 3B both add a record to `docs/plans/switch-ledger/functions/gradingFunctions.js.json`. The new cut is main's file with our same record in key order. **No added or removed line of 3B changed**; only places and file hashes differ.

## What #988 shares with us

Of its 168 files, one source file: `functions/gradingFunctions.js`. #988 decides there which teacher may see a student's records (the list of late answers, grade transfers, the TEAMS copy, who reads a zero). 3B reads the district switch and passes it to the marking of an answer. In `reviewLateAnswers` #988 changes the `list` half and 3B the `decide` half. No line is shared.

## Near tests

Every `tests/platform` and `tests/tools` file that names a changed file, or that main changed: thirteen 5,394 tests in 464 files, letter pair 1,770 in 157, 0 fail, 0 skipped (13:43).

## What was to run: STOPPED, 14:45, by the lead's word

Done here: tool job 21 of 21 and first load exit 0 for both; 21 of the thirteen's 38 emulator suites, all exit 0. Not run: the other 17, the letter pair's 38, both platform suites, the click-through.

Queue: `$S/ci/chain18.sh`, log `chain18.progress` (run it again to resume). `$S/n9a` thirteen, `$S/n9b` letter pair, `$S/n9m` main; `emu24A`, `emu24B`, `out/click8`.

- Thirteen: tool job, first load, 38 emulator suites (3B's file changed on main, so they run again), platform suite.
- Letter pair: tool job, first load, 38 emulator suites, platform suite, click-through.
- No browser job runs again: #988 touches no page of ours.

## Finished on `45f9341d7e24`, before the move (rig `ea9fbd901`)

- Thirteen (tree `fd582116cbdd`): own page check, two-view check of Pre-Flight, tool job 21 of 21, first load, `pass3-student-journeys`: all exit 0.
- Letter pair (tree `c91e8d8ea06b`): words check, tool job 21 of 21, first load, `step-algebra-operand`: all exit 0.
- The thirteen's platform suite there ended 13:23: 23,140 tests, 23,138 pass, 0 fail, 2 skipped (main's own). Its wrapper was stopped by mistake, so its exit code is lost and it is not a verdict; the suite runs once more on this main.
