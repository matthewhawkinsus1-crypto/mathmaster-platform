# Patches on this branch

## PATH-BOX-OPTIONS-SHUFFLED.patch

A box's own options are shown in an order drawn from the item's seed. Grading and option ids do not change.

| | |
| --- | --- |
| sha256 | `1a34181134cf2049fb3e1b272ff07533bc2eaf5f615b28ace1d9636d5e283c20` |
| Goes on | main `32a5b9bb41f4` (tree `11bdb4bc84fe`), then `NUMBER-BOX-ACCEPTS-OWN-UNIT.patch` (sha256 `1485c3d1…1432eb`, on `claude/lane-answer-checker-survey`) |
| Tree before | `7a4fed46d97a84dc95466fa64334f195990d5d22` |
| Tree after | `9bd92f9b4418d0abee45c676a6bc434ade93a79a` |
| Replaces | `9d24ef47…` (the audit's TAKE), which was cut on the unit patch `6bca9446…` |
| Server code | `functions/lib/mathPath.js`, new `functions/shared/boxOptionOrder.mjs` |
| Go-ahead | the integrator's, in writing for `functions/lib/mathPath.js`, passed on by the lanes lead, 22 December 19:06 UTC |

**What each gate gave** is in `docs/handoffs/lanes/box-options-shuffle-build.md`. The design is `docs/plans/2026-12-22-box-options-shuffle-design.md`.

**It meets the unit patch in one place:** the ledger record `docs/plans/switch-ledger/functions/lib/mathPath.js.json` holds both patches' rows. The code lines do not overlap. Because of that record it does not apply to main alone.

**Functions to deploy:** those that load `functions/lib/mathPath.js`; the release tool picks them from the diff. No rules, no index, no bank content, no change to Hosting's files.
