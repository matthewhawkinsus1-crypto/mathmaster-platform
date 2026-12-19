# Lane: rules promotion

Branch `claude/lane-rules-promotion`. The lead's lane; the owner's rules apply. Push only here: no pull request, merge, deploy or rules deploy, and nothing run against production.

## Done

**RULESPROMO** (`slice-patches/RULESPROMO.patch`, the README table). Cut on main a53a3ab0d: commit 42007076, tree c8dd0dc2. Audit two: TAKE. Audit three: CONFIRMED the page. The lead opened it as DRAFT #840, on hold (branch `claude/pr-rules-promotion`).

## In progress: the roster row's `district`, server only

The lead's order, 2026-12-19: build `docs/plans/2026-12-19-roster-district-rules-proposal.md` (on `claude/lane-first-release-readiness`) for the owner's review. Cut it on main 94ba51c2b, in both rules files, and also in a one-file form for after #840.

**State: the update half built, on the lead's final ruling** (2026-12-19). That ruling withdraws "let the cells flip": cut the update half only, leave every create line as it is, and record the create half as an open question for the owner. The patches, tests, mutations and the open question are all in `slice-patches/README.md`, section ROSTERDISTRICT. The full gate on 182a3b759 passed (README).

Still to do:
- the one-file form, as a delta for audit two, once #840 merges.

Audit two: TAKE, nothing owed, on 182a3b75. The lead has the head, tree, sha256 and the two sentences.
