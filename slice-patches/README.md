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
| `EVEN-CHOICE-SHUFFLE-1.HELD.patch` | main `44403d0d1fe9` | `a8f4edfbad2415663e25732232a10fb397169365` | `30970f4f41c4e5b1d257acbace14089a6f1c0b866527e3b84d3b9f4e0ff09d48` |
| `EVEN-CHOICE-SHUFFLE-2A-BARE-PROP.HELD.patch`: one line | patch 1 | `4cec2c4f4cf7ea0f67848e7b489e3daefd173d47` | `7836e0334e5aabcbfed6b19e65d61573c96eaced6b3a6503a75eac5ca8f0f19a` |
| `EVEN-CHOICE-SHUFFLE-2B-PROP-PAID-FOR.HELD.patch`: the same line, and ten fallbacks taken out | patch 1 | `546b2afc02a92ea808b4aa57fe6ff74be62d0209` | `985852c0379b3e1abd344c97c937e1c955c4c88f1b8f03ddc3d6fbb4c1fcad14` |

**Take 1, then 2A or 2B, never both.** The integrator chooses.
