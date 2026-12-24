# Patches on this branch

**`PATH-BOX-OPTIONS-SHUFFLED.patch` is on main** since #930 (`c0cc3548`), byte for byte. Nothing of it is left to land.

## PATH-BOX-OPTIONS-SHUFFLED.patch

A box's own options are shown in an order drawn from the item's seed. Grading and option ids do not change.

| | |
| --- | --- |
| sha256 | `1a34181134cf2049fb3e1b272ff07533bc2eaf5f615b28ace1d9636d5e283c20` |
| Goes on | main `32a5b9bb41f4` (tree `11bdb4bc84fe`), then `NUMBER-BOX-ACCEPTS-OWN-UNIT.patch` (sha256 `e0b90910…bc4868`, on `claude/lane-answer-checker-survey`) |
| Tree before | `2790a7351d1d40a1bd7f9c0113cf60093fe8bad2` |
| Tree after | `85804a1b2c729aa599b4aaf22b9a6d1fd9e9ba8f` |
| Replaces | `9d24ef47…` (the audit's TAKE), which was cut on the unit patch `6bca9446…` |
| Server code | `functions/lib/mathPath.js`, new `functions/shared/boxOptionOrder.mjs` |
| Go-ahead | the integrator's, in writing for `functions/lib/mathPath.js`, passed on by the lanes lead, 22 December 19:06 UTC |

**What each gate gave** is in `docs/handoffs/lanes/box-options-shuffle-build.md`. The design is `docs/plans/2026-12-22-box-options-shuffle-design.md`.

**It meets the unit patch in one place:** the ledger record `docs/plans/switch-ledger/functions/lib/mathPath.js.json` holds both patches' rows. The code lines do not overlap. Because of that record it does not apply to main alone.

**Functions to deploy:** those that load `functions/lib/mathPath.js`; the release tool picks them from the diff. No rules, no index, no bank content, no change to Hosting's files.

## EVEN-CHOICE-SHUFFLE: HELD

The choice shuffle is made even. **Held for the owner's yes; do not apply.**

**Cut again on main `498674247c56`, 24 December.** The added and removed lines are the same as in the cut audit one read; only positions and file hashes differ.

| Patch | Base | Tree after | sha256 |
| --- | --- | --- | --- |
| `EVEN-CHOICE-SHUFFLE-1.HELD.patch` | main `498674247c56` | `867aca867534d6c0c9b27c6599046ed2dcac09b1` | `aeeedf96e9db78f208407370912159b7e101f76103a7ccc00207f67b7d5a72ed` |
| `EVEN-CHOICE-SHUFFLE-2C-NOTHING-ADDED.HELD.patch`, **recommended**: one line, and two guards that cannot fire taken out | patch 1 | `c787cf9f67aaab911234dfdf310f379e293a04c6` | `05b4de48d6f44b368c9a7f3957d802df8a9f99361442f47051eaa748130ed3a4` |
| `EVEN-CHOICE-SHUFFLE-2C-MIN-ONE-LINE.HELD.patch`: 2C's one line, the two guards left alone; it adds a byte or two to each Home | patch 1 | `2f8d7aeacaab07bfe679f2a41986c9a31eb21f0e` | `255da690e49ccfca75d5210073b74adc7c0953cd75957d0fc4cf237becb5fe7b` |
| `EVEN-CHOICE-SHUFFLE-2A-BARE-PROP.HELD.patch`, `EVEN-CHOICE-SHUFFLE-2B-PROP-PAID-FOR.HELD.patch` | **not cut again: they do not apply on this main** | | unchanged |

**Take 1, then one of the 2s, never two.** Both patches go in one pull request: the ledger is exit 0 for the pair, and exit 1 for the second alone on the first. **2C** is the form recommended to land, since the first load stays under main's; it waits for the integrator, whose file it is, to agree to the two guards going. If the worksheet lane's patch 4 is on main by then, its `WORKSHEET-4B-SCREEN-ORDER` lands in the same step.