# Lane: rules promotion

Branch `claude/lane-rules-promotion`. The lead's lane; the owner's rules apply. Push only here: no pull request, merge, deploy or rules deploy, and nothing run against production.

## Done

**RULESPROMO** (`slice-patches/RULESPROMO.patch`, the README table). Cut on main a53a3ab0d: commit 42007076, tree c8dd0dc2. Audit two: TAKE. Audit three: CONFIRMED the page. The lead opened it as DRAFT #840, on hold (branch `claude/pr-rules-promotion`).

## In progress: the roster row's `district`, server only

The lead's order, 2026-12-19: build `docs/plans/2026-12-19-roster-district-rules-proposal.md` (on `claude/lane-first-release-readiness`) for the owner's review. Cut it on main 94ba51c2b, in both rules files, and also in a one-file form for after #840.

**State: built on the lead's ruling** (2026-12-19: build as the proposal says, and let the switch-on roster creates flip). The patches, the cells that flip, the tests and the mutations are all in `slice-patches/README.md`, section ROSTERDISTRICT. The full gate on e200b6d88 is running (logs in the scratchpad, `gatelogs2`).

Still to do:
- record the gate in the README;
- run the one-file form's rules suite and its callable test;
- send the head to audit two, then report to the lead.
