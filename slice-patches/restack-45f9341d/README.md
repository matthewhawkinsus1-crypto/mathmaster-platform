# The thirteen on main `45f9341d7e24` (#954; 24 December): SUPERSEDED by `../restack-8397800f/` (only 3B is a new file there)

Main tree `91a552ff0ea1`. Green on its own CI (run 51573339698: 102 success, 0 failed, 3 skipped, as the lead read it at 12:00).

**Two new files: 5C and 5D.** The other eleven and the alternative records are the same as in `../restack-96734c77/`. Of the letter pair, the first file is the same and **the words file is cut again** (`../letter-alone/`). Hashes and trees: `ROWS.txt`. Thirteen `fd582116cbdd`; with the alternative records `e77dabc30a7a`; letter pair on main `b6f50354927a`, `c91e8d8ea06b`, on the thirteen `18bb93b3faf9`, `6fd1187bf8a2`. Ledger exit 0 at every step, the alternative form against main too; `switchLedger.test.mjs` 14 of 14 on 5C, 5D, 5F, the alternative form, and the letter pair on main and on the thirteen.

**Audit three, 11:57: 5C, 5D and the whole set CONFIRMED on these trees. Audit two, 11:46: the words file CONFIRMED.**

## What changed, and why

#954 added a record to three ledger files that ours also change: `QuestionEngine.jsx.json` (5C, `214bb89110b6`, was `1917594013c6`), `assignmentWorkspaceView.jsx.json` (5D, `422182334d22`, was `88fc633ec708`), `StepByStepAlgebraCore.jsx.json` (the words file, `7dd52be29e40`, was `6cda862d4f9a`). Each new cut is main's file with our same records in key order. **No line of code, test or note of ours changed**: the rest differs only in line numbers and file hashes.

## What #954 shares with us

Four source files, each in another place:

- `QuestionEngine.jsx`: #954 marks the work area of a closed section (`data-work-closed`).
- `assignmentWorkspaceView.jsx`: #954 names the closed section once and changes the save line; what it passes as `assignmentLocked` is the same condition as before.
- `StepByStepAlgebraCore.jsx`: #954 changes one sentence about crossing out, shown when hints are off; the words file changes other sentences.
- `LessonPreflightModal.jsx`: #954 changes the repair check and the footer on a phone; patch 4 applies as the same file.

## Near tests

Every `tests/platform` and `tests/tools` file that names a changed file, or that main changed: thirteen 5,309 tests in 470 files, letter pair 1,703 in 165, 0 fail, 0 skipped (11:43).

## What runs

Queue: `$S/ci/chain17.sh`, log `chain17.progress` (run it again to resume); near tests `$S/light19/progress`. It replaced `chain16.sh`, whose emulator suites for the thirteen were under way and stayed on `96734c77e0d3` (`$S/n9a`, `emu22A`). `$S/n8a` thirteen, `$S/n8b` letter pair, `$S/n8m` main; `emu23B`, `out/m23`. Browser rig `ea9fbd901`.

- Thirteen: own page check (5C, 5D), two-view check of Pre-Flight, tool job, first load, `pass3-student-journeys`, platform suite.
- Letter pair: words check, tool job, first load, `step-algebra-operand`, 38 emulator suites, platform suite, click-through.

## Finished on `96734c77e0d3`, before the move (thirteen, tree `644884d9e7ba`; rig `ea9fbd901`)

Two-view check exit 0; tool job 21 of 21; first load exit 0, for the letter pair too; `browser-accessibility-ratchet`, which holds #928's new cases, 1 of 1. All 38 emulator suites pass (11:28).
