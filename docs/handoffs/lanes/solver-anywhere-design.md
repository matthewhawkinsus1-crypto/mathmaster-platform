# Lane: the solver on any question (DESIGN ONLY)

Branch: `claude/lane-solver-anywhere-design`, cut from `main` `0d98233056b03db7fdeea55a601d1b518bde6fb8`.
Reports to the integrator lead (`session_01L3q7PSFDwqr47go616HEWT`). Changes nothing under `src/`, `functions/`, `tests/`, `scripts/`, rules.

Deliverable: `docs/plans/2026-12-20-solver-on-any-question-design.md` and static HTML mock-ups in
`docs/plans/2026-12-20-solver-on-any-question-design/`. Must fit the accepted substitution design
(`docs/plans/2026-12-20-solver-typed-substitution-design.md` on `claude/lane-solver-substitution-design`, section 6).

## Status

- 2026-12-20: **second audit round answered**: W offered only when the field is final (15 form-demanding items pinned as a fixture in slice G); the Algebra I sentence narrowed to single-number items, A.6A projectile item named as first S8 candidate; W's value said plainly; S9 = G only with S10's first parts or not at all; an honest view on A to D alone. Mock-ups 08 and 10 updated. Next: the integrator takes it to the owner.
- 2026-12-20: **revised for the integrator's audit (TAKE AS A DESIGN WITH CHANGES)**, all six points answered (page section 9). Reproduced the square-root fault (LaTeX `b^{2}=64` refused, `b^2=64` taken) and the cube routing in node; grade 6 recounted to 14; Algebra I bank read (245 items): no item where solving is only a means; the wider option W (solver after the student's own equation is checked) reaches 34 items, 22 carried, 1 scored part; recommendation: slices A to D first (switch off), then G (W). E/F and S3 deferred with S8. New S9 to S11. Mock-ups 09 (Pythagorean with Simplify) and 10 (option W) added, 08 updated; all 11 pages at 390 px have no sideways scroll. Next: the integrator's answer.
- 2026-12-20: **design page and mock-ups pushed** (head: see the commit that carries this line; the integrator is told the sha). Page `docs/plans/2026-12-20-solver-on-any-question-design.md`; 8 static HTML mock-ups plus `index.html` and `mock.css` in `docs/plans/2026-12-20-solver-on-any-question-design/`, checked in a browser at 1600 and 390 wide (no sideways scroll on the phone). Findings: no free solver exists today; squared set-ups (the accepted mock-up's own `150π = π(5)²h`) route to the relation workspace, so the panel must open what the router picks; `V = πr²h` for r is refused by the engine's square root; level 1 auto-simplifies and the strategic hint names the next move, so both are off in scratch. Questions S1 to S7 with recommendations, S8 put apart. Engine claims checked in node against main with the engine's own functions; nothing run in a browser against the real solver. Checks: `ciPlan` + `switchLedger` tests give the same 30 pass / 7 fail with and without this lane's files (the 7 are this container's shallow history and build flags, not the lane). Next: wait for the audit session's read; answer its findings on the page.
- 2026-12-20: started. Read AGENTS.md, two-leads.md, the lead page's latest State sections, the substitution design. Next: read the code (solver, mounts, tool policy, engine families), write the page and mock-ups.

## How to resume

Fetch this branch; read this file and the page; continue from "Next".
