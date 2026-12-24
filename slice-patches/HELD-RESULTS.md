# Held Quiz and Test results and the skill record

The owner's Q482, accepted 24 December 2026. One patch, one commit, behind `HELD_RESULTS_WAIT`, **off as shipped**.

| | |
| --- | --- |
| Patch | `HELD-RESULTS-WAIT.patch` |
| sha256 | `654e93fe915dffa581834ab990683bb644c43c2e512855838ab36d4c465c16d6` |
| Applies to tree | `c8c7f3daa0b0b8f90c34019446260c81ce04a128` (main after #988, then #990, #991, #955, #960, #962 and polish set A) |
| Tree after | `50234eac90da1e80e1cf301198c6efe866692703` |

What it does, what is there while it is off, and the order to turn it on: `docs/plans/switch-ledger/notes/held-results.md`, inside the patch. It adds one collection, one server trigger, one rule and one index. No stored record is changed. No word on any page changes.

## Checked

- 17 emulator tests on the real server functions, 6 unit tests, 3 rules tests. All pass.
- 12 planted faults, one at a time: all caught.
- The whole rules suite: 484 pass.
- The emulator suites for district records, backfill, student deletion and purge, combined accounts, export, callable isolation and boundaries, jobs, Warm-Up reopening and the two-district rehearsal: all pass.
- The whole integration folder (`test:challenge-finish`): 770 pass, 0 fail.
- Switch ledger and lint: exit 0.
- The website built with the switch off: 803 files before and after. Two grow, by 53 and 84 bytes; the others differ only in the build's own stamp. No page names the new collection.

The first full suite run found 7 failures, on an earlier cut. Six were lists and counts that had to name the new collection, trigger or file. One was how the trigger fetched the district stamp. All seven are fixed in this cut, and the full suite is running again on it.

On the firm base `62ee00308b54` the patch applies unchanged and gives tree `cf554b3baf5b`: ledger 0, lint 0, and 657 related tests pass there.

## Not done

- The audit (with audit nine).
- No full suite on the firm base. The full suite on this patch's own base, `c8c7f3daa0b0`: 23,256 tests, 23,254 pass, 0 fail, 2 skipped. On the firm base `62ee00308b54` the patch applies unchanged (tree `cf554b3baf5b`), no file is changed by both, and 657 related tests pass.
- One test is renamed, from "the seven triggers" to "the eight triggers". None is dropped.
- No browser look with the switch on.

## Clashes to join by keeping both lines

`vite.config.js`, `functions/shared/learningDesignSwitches.mjs` and the every-switch page, with the Mastered patches and with any patch that adds a switch.
