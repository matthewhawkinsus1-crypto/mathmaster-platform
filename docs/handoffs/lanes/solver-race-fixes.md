# Lane solver-race-fixes: status

**Branch** `claude/lane-solver-race-fixes`, cut from main `0d98233056b03db7fdeea55a601d1b518bde6fb8`. Build lane for the integrator (`session_01L3q7PSFDwqr47go616HEWT`). Source of the work: the findings page `docs/plans/2026-12-20-live-challenge-step-algebra-findings-and-design.md` on `claude/lane-challenge-step-algebra-design` at `f26e45ffe`. Slices in order, one at a time: **A1 SOLVER-RACE-LATEX**, then C1 SOLVER-RACE-DONE-AT-ISOLATION, then B1 SOLVER-RACE-VARIETY. No pull request, merge or deploy; nothing touches production data.

## State at 12:15 UTC on 2026-12-20: idle; everything delivered

**Who leads this lane, from 12:28 UTC on 2026-12-20** ("The hand-over of 20 December 2026" in `docs/handoffs/two-leads.md`, branch `claude/district-platform-phase2`):
- **`session_01L3q7PSFDwqr47go616HEWT`, the lanes lead.** It rules on this lane's day-to-day questions, by message, and looks after #857 until it is merged. B1 recut 2 is a ready row on its board (`docs/handoffs/lanes-lead.md` on `claude/lanes-lead`), waiting for the owner's answer to Q74.
- **`session_01CM3eFmViZa1oFVoRnsQaUK`, the integrator.** It alone merges and opens pull requests, and it reads this branch.
- **Deliveries and questions** go to both the lanes lead (by message) and this file.

**The lead changed at 11:16 UTC on 2026-12-20.** The owner named `session_01CM3eFmViZa1oFVoRnsQaUK` the integrator (its "lead taken" section on `docs/handoffs/district-platform-lead.md`, branch `claude/district-platform-phase2`). That session reads this branch only; it cannot message this lane. The previous integrator, `session_01L3q7PSFDwqr47go616HEWT`, handed over at that time. For rulings, read the lead page's newest sections.

| Slice | Patch | Applies on | Tree on main `e281c2f33` | sha256 | Audit | Where it stands |
| --- | --- | --- | --- | --- | --- | --- |
| A1 SOLVER-RACE-LATEX | `slice-patches/SOLVER-RACE-LATEX.patch` (3 commits; branch `ec9502d7`, `df10a9f6`, `962615dd`) | main `0d9823305` or `e281c2f33` | `9775b88d67f69a2909af43796cc2117e78a03bd8` (on `0d9823305`: `ec3cc429b147e5dcc88c5927cc85de95d22524a2`) | `2a68fe71b3be903980b784687451a3f54f5df24d8205aa3ebe591a851f04f583` | TAKE | In pull request #857 with C1 |
| C1 SOLVER-RACE-DONE-AT-ISOLATION | `slice-patches/SOLVER-RACE-DONE-AT-ISOLATION.patch` (3 commits; branch `41f4ab03`, `33921b4b`, `0d414ee1`) | A1 | `ad8b9fb8be7470adfe66675cea5bd05e3af7821b` (on `0d9823305` + A1: `190d12d3e43c503554d711e61b80620842599fd7`) | `325afe17e8149dba37ae5f899bf0fa3c074ab89467d4b149139fbdd1ebdfa352` | TAKE | In pull request #857 with A1 |
| B1 SOLVER-RACE-VARIETY, recut 2 | `slice-patches/SOLVER-RACE-VARIETY.patch` (6 commits; branch `41fc02a7`, `ee1543ef`, recut `f064ea30`, `62f179a7`, recut 2 `cec94067`, `5dfb2e43`) | C1 | `242cd9d62f76be1715e5f4b804f619e9d4ef53d9` | `34a3952c108a5c8eb1770386285b672c672daa79259d16c508fbd942e4faefaa` | TAKE (recut 2) | Not in #857: adding it is asked of the owner as Q74, not answered |

- **Pull request #857:** A1 + C1, opened on the owner's yes. Branch `claude/pr-solver-race-fixes` at `86f89e6f3a021050155688610de6d3dde05cf744`, tree `ad8b9fb8be7470adfe66675cea5bd05e3af7821b` (the same as A1 + C1 on `e281c2f33` above). The state is "open".
- **B1 recut 2 checks.** The previous integrator's own checks passed: suite 21,601 tests with 0 failed, `test:challenge-finish` 665/665, `test:live-challenge-launch:emulator` 10/10. This lane's run on the same tree: suite 21,603 with 0 failed and 3 skipped; challenge-finish 665/665; launch 10/10; lint, both builds, first load and ledger all pass (`slice-patches/README.md`).
- **The audit's wording to carry with B1:** no other structure's generator changes, but a race's later rounds can change through the distinct-answer draw.
- **For the owner, from B1.**
  - **L7: thin bands.** The band-leaving fallback on main, with three options (notes, B1 section).
  - **Range of x.** Foundation divide's x now reaches ±81. The ±12 alternative, d in 2..6 with 24 equations, was measured but not built.
  - **A teaching message.** The split-refusal message (C1 notes, condition e) says what to reconsider but not why, and at 1366 × 768 the floating tool bar covers its start.

## Done
- A1, C1 and B1 (recut 2) are delivered as above. What ran, with counts: `slice-patches/README.md`. Why each box: `docs/plans/switch-ledger/notes/solver-race-fixes.md`.

## Next
- **SOLVER-RACE-DEPTH: planned, waiting for the lanes lead's go** (asked 16:20 UTC on 2026-12-20). The slice comes from the owner's Q63, recorded on the decisions page at 16:03 UTC: Solver Race's borrowing from a neighbouring level stays; the thin levels get more equations. Q64 is also settled: Foundation right sides are whole numbers.
  - **Base:** #857's head `9c0d950c4ab49e98e983332ec319d1ab2000d934`, tree `242cd9d62`, which now holds A1, C1 and B1.
  - **Baseline** (400 seeds, a single focus at a fixed level):
    - literal equations borrow in 100% of races at every level (4, 2, 3 and 1 equations by key; first borrow at round 5, 3, 4 and 2);
    - absolute-value equation and inequality Challenge borrow in 100% of races, from round 2;
    - linear inequality Challenge borrows in 3.8% of 20-round races;
    - mixed races borrow in 100% at 20 rounds for Developing, Advanced and Challenge;
    - everything else borrows 0%.
  - **Plan:**
    - literal: numbered forms of every structure, one parameter a whole number 2..9;
    - absolute-value equation Challenge: `a|bx − c| + d = e` and `−a|x − c| + d = e`;
    - absolute-value inequality Challenge: `a|bx − c| + d ≤ e` and `−a|x − c| + d < e`;
    - linear inequality Challenge: `a(x − h) + b ≥ cx + d` with c > a.
    - The B1 rules are kept, and a level that cannot reach 20 distinct equations is reported, not padded.
  - **On delivery:** it goes to the lanes lead's audit. It is not pushed to #857 without the owner's yes through the integrator.

## Out of scope, recorded (the integrator's ruling of 20 Dec)
- **toTex runs digits together.** The equation workspace's LaTeX writes a product of three bare numbers by juxtaposition, so `2 * 3 * 4` is drawn `24\left(3\right)` and `5 * 1 * 4` as `54\left(1\right)` (`algebraAstEngine.mjs`, the traditional-multiplication rewrite). No board reached by moves carries it: every balanced move brackets its operand (`(3) * (4)` is drawn `\left(3\right)\left(4\right)`), and the 13,248-board differential, the engine's own roads included, met none. A typed simplification might. Not in scope.

## How to resume
- `npm ci` at the root AND in `functions/` (the suite needs `functions/node_modules`).
- A1's proofs: `node --test tests/platform/solverRaceLatexArithmeticCounts.test.mjs tests/platform/solverRace.test.mjs`; the differential procedure is in `docs/plans/switch-ledger/notes/solver-race-fixes.md`.
- A later slice's patch is `git format-patch` of its own commits only (not the lane's status or slice-patches commits), applied with `git am` on A1's head.
