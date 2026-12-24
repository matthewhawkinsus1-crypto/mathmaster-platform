# Held Quiz and Test results and the skill record

The owner's Q482, accepted 24 December 2026. One patch, one commit, behind `HELD_RESULTS_WAIT`, **off as shipped**.

| | |
| --- | --- |
| Patch | `HELD-RESULTS-WAIT.patch` |
| sha256 | `460b88334d7dca56099b5ac2241a714634a7e4ac5fc6f44b48fc27e277ca2a61` |
| Applies to tree | `c8c7f3daa0b0b8f90c34019446260c81ce04a128` (main after #988, then #990, #991, #955, #960, #962 and polish set A) |
| Tree after | `e120d628f10e56352187d334d8deb806cde93b12` |

What it does, what is there while it is off, and the order to turn it on: `docs/plans/switch-ledger/notes/held-results.md`, inside the patch. It adds one collection, one server trigger, one rule and one index. No stored record is changed. No word on any page changes.

## Checked

- 17 emulator tests on the real server functions, 6 unit tests, 3 rules tests. All pass.
- 12 planted faults, one at a time: all caught.
- Switch ledger and lint: exit 0.
- The website built with the switch off: 803 files before and after. Two grow, by 53 and 84 bytes; the others differ only in the build's own stamp. No page names the new collection.

## Not done

- The full suite, then the audit.
- No browser look with the switch on.

## Clashes to join by keeping both lines

`vite.config.js`, `functions/shared/learningDesignSwitches.mjs` and the every-switch page, with the Mastered patches and with any patch that adds a switch.
