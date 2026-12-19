# Lane: rules promotion

Branch `claude/lane-rules-promotion`. The lead's lane; the owner's rules apply. Push only here: no pull request, merge, deploy or rules deploy, and nothing run against production.

## Done

**RULESPROMO** (`slice-patches/RULESPROMO.patch`, the README table). Cut on main a53a3ab0d: commit 42007076, tree c8dd0dc2. Audit two: TAKE. Audit three: CONFIRMED the page. The lead opened it as DRAFT #840, on hold (branch `claude/pr-rules-promotion`).

## In progress: the roster row's `district`, server only

The lead's order, 2026-12-19: build `docs/plans/2026-12-19-roster-district-rules-proposal.md` (on `claude/lane-first-release-readiness`) for the owner's review. Cut it on main 94ba51c2b, in both rules files, and also in a one-file form for after #840.

**State: STOPPED, waiting on the lead.** The proposal and the draft disagree on the create line:
- Under the draft with the switch on, a create must also name the caller's district. Add "district absent on a browser create" and no browser can create a roster row.
- The draft's design keeps a teacher's own-district create open, and four rules tests pin it:
  - `districtListQueries`, 2 tests;
  - the enforced matrix's `DISTRICT_A_MOVES`;
  - slice R's count, 110 becomes 108.
- The options (A, as written; B, today's file only) were sent to the lead.

Work in progress: `slice-patches/ROSTERDISTRICT-wip.diff`, against 94ba51c2b. Apply it with `git apply`. It holds:
- the rules change in both files;
- `tests/rules/rosterDistrictServerOnly.test.mjs` (16 cases);
- the two gap tests turned round;
- both tables regenerated.

The cells that change:
- today's table: grades create, 11 cells allowed→refused;
- enforced table: grades create, teacher and root administrator in district A, allowed→refused.

Still to do once the lead rules:
- the four expectations above;
- mutations;
- the one-file form on #840's tree;
- the full gate, with the ledger read on the committed head;
- audit two, then the report to the lead.

Not to regenerate: `docs/plans/2026-12-10-rules-permissions-sorted.md`. It was already stale on main (generated at 059ec8d54), and its rows are identical apart from line numbers.
