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

| Patch | Base | Tree after | sha256 |
| --- | --- | --- | --- |
| `EVEN-CHOICE-SHUFFLE-1.HELD.patch` | main `c9734b4b6bbe` | `ed091c2a435c204139c346699e2d4c94b7e4f430` | `070c01df9e9f6675fd5d19496991b4148e0b59caa614f66ec903d20b4f09dfe1` |
| `EVEN-CHOICE-SHUFFLE-2C-NOTHING-ADDED.HELD.patch`: one line, and two guards that cannot fire taken out | patch 1 | `9cd4e24a495ef235fa3765c25f27175e30f4b37a` | `3a71548a68957a3033c394f90082cff0e81b2f97b6bf6f5a591a5968b4e5c4a9` |
| `EVEN-CHOICE-SHUFFLE-2C-MIN-ONE-LINE.HELD.patch`: 2C's one line, the two guards left alone | patch 1 on main `474dd9eef5ed` | `8e9b6efb4e8e634d7852e4fb47de5047b1a4b68b` | `39ca8017d699997b865433052ea957bc5b3ca110e4376e02fbb5c644f88caecd` |
| `EVEN-CHOICE-SHUFFLE-2A-BARE-PROP.HELD.patch`: one line | patch 1 | `f37464853f077ec3426ec1dd8d6d9206c63b671b` | `c1ea450af31088cbd61922f94f55fe40d5ff8d199fa0b46dcec6067dcc13231f` |
| `EVEN-CHOICE-SHUFFLE-2B-PROP-PAID-FOR.HELD.patch`: the same line, and ten fallbacks taken out | patch 1 | `be6184bbce6c4b5cef358fb37595eefea9607cb7` | `e6a089234e8c73610d562d2ee6fdcc1c054723f40e457b8f92a6691d06ab679e` |

**Take 1, then one of the 2s, never two.** **With 2C or 2C-MIN, both patches go in one pull request:** the ledger is exit 0 for the pair, and exit 1 for the second alone on the first. The lanes lead's ruling, 23 December: **2C** takes 2A's place as the lane's proposal, once audit one has read it and the integrator, whose file it is, agrees to the two guards going. Until then **2C-MIN** is the one that could land. On main `474dd9eef5ed`, each Home changes by −5 bytes with 2C, +1 with 2C-MIN and +12 with 2A; the tree after 1 + 2C there is `e1ff3101b203f1e9d80a26ad7fc5f789e43cb2e2`. If the worksheet lane's patch 4 is on main by then, its `WORKSHEET-4B-SCREEN-ORDER` lands in the same step.
