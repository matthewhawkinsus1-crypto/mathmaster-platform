# Patches on this branch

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
| `EVEN-CHOICE-SHUFFLE-1.HELD.patch` | main `e9327740ce0d` | `a2a9745f56e3a6f009a1764de5fa0a60c4a42bef` | `740599b1b03dd25c02467863555e6aa781334d208f3ae7d815886e7b9caf2f66` |
| `EVEN-CHOICE-SHUFFLE-2A-BARE-PROP.HELD.patch`: one line | patch 1 | `0c2346cf0852dfc4be2a11385c9d8134b0b7d1c1` | `f2f1994ab937d35f198c190492d310ffd5bed1e922843a77ed7df37807a1157c` |
| `EVEN-CHOICE-SHUFFLE-2B-PROP-PAID-FOR.HELD.patch`: the same line, and ten fallbacks taken out | patch 1 | `4d1cc4c4de357c8a6a305bfee721acde5442e135` | `f1c0197eafac4c92a9df43a8b8445acde5a5d6aa2ce64437a366d9074683e5d6` |

**Take 1, then 2A.** 2B is kept on file as the alternative to 2A; never take both. If the worksheet lane's patch 4 is on main by then, its `WORKSHEET-4B-SCREEN-ORDER` lands in the same step.
