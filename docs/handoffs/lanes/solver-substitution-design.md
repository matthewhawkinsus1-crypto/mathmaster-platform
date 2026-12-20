# Lane: solver typed substitution and the solver on any question (DESIGN ONLY)

Branch: `claude/lane-solver-substitution-design`. Lead: the builder lead (the session that started this lane).
This lane writes a design page with pictures. It changes nothing under `src/`, `functions/`, `tests/` or `scripts/`.

## Status

- 2026-12-20: **Slice 2 recut for the audit** (the LaTeX-board defect fixed; boards judged the same in plain and LaTeX; 195-line parity table): `9ccb2c783`, tree `da2008052`, on `0d9823305`, gates green.
- 2026-12-20: **Slice 1 FINAL cut** with the audit's change (every refusal still noted for Show the Step; only the shake gated): `6dbde0a90`, tree `b0652ab4b`, on `0d9823305`, gates green. Slice 4's routing open point is written into the design page (a `givens` question with a square keeps today's path in slice 4).
- 2026-12-20: **Both slices on main `0d9823305`, gates green.** Slice 1 recut: `c3389fcba`, tree `b245248c9`. **Slice 2 TYPED-SUBSTITUTION-ENGINE ready:** `a5a9dceb2`, tree `74731af52`. Rows in `slice-patches/README.md`. Slice 3 waits for the integrator's word.
- 2026-12-20: **BUILD** (the owner accepted every recommendation, decisions Q32 to Q39). **Slice 1 SOLVER-NO-SHAKE ready:** `slice-patches/SOLVER-NO-SHAKE.patch` on `origin/main` `870565b4e`, commit `9afc1dfd5`, tree `80176e96d`; gates green; row in `slice-patches/README.md`. Slice 2 (the engine) in progress.
- 2026-12-20: **second audit (TAKE AS A DESIGN on 6cfe3e2c): six specification items made** (section 11 of the page): odd-power base is a reminder; delimited = the variable's node is the whole group, splice on parser text; no-letters coincidence bounded; a function argument supplies the pair; unreadable checked before value; server stamps `finalWithoutSubstitution`; allow-list excludes reverse-reasoning items and the ladder family (reaches 17 / 18 / 18 items in grades 8 / 7 / 6). Next: the page goes to the owner through the integrator.
- 2026-12-20: **revised for the audit** (TAKE WITH CHANGES on b888c0e7): every point answered, table in section 11 of the page. Allow-list for the any-question solver with bank counts; grades 6 and 7 follow the calculator rule; off wherever verdicts are withheld; the engine and the systems engine moved to the integrator's side; intercept verifier rule added; slice 1 keeps the shake for a wrong factorisation; replays after WORKED-EXAMPLE-LAZY. Mock-ups 09, 10, 12 redrawn.
- 2026-12-19: **design page ready for audit**: `docs/plans/2026-12-20-solver-typed-substitution-design.md`, 24 mock-ups in `docs/design/solver-substitution-2026-12/` (12 states at 1366x768 and 390x844, 1.6 MB).
  - Inventory: 15 places a student substitutes, none inside the solver; 5 separate substitution writers with 3 parenthesis rules.
  - The click-without-drag shake is fixed on `main` by #827 (not live until the next release); 6 other non-mistake shakes remain, fixed by slice 1.
  - No new server function; `ingestStudentSubmissions` changes through the step verifier (integrator's side, section 3.2), identical with the switch off.
  - 8 questions for the owner at the end of the page, each with a recommendation.
  - Not done: no browser run of the real solver (large text in the solver is marked unsure); the audit has not read it.
- 2026-12-19: plan written (below).

## Plan (one screen)

1. **Read.** AGENTS.md; the step algebra solver (`src/StepByStepAlgebraCore.jsx`, `src/AlgebraWorkSteps.jsx`,
   `src/AlgebraTermRow.jsx`, `src/MultiRelationAlgebraCore.jsx`, `src/platform/algebra/`); every substitution step
   (systems, function evaluation, literal equations, formulas, Live Challenge step algebra mode, the worked-example
   replay); the graders under `functions/shared/serverGrading` and `functions/lib` (read only); the mount in
   `QuestionEngine.jsx`; the calculator rule by course; the accommodations; the five solver fixes #824 to #828;
   on the phase-2 branch, `docs/handoffs/two-leads.md` and the equation-box grading check.
2. **Inventory.** A table of every place a student substitutes today: what the student does, what the tool does,
   where it is graded, inside or outside the solver. Each row cited file:line, with the commands run.
3. **Design.** The typed substitution step (pick the variable, type the parentheses and the value), what counts as
   correct and what each mistake shows; one step in the solver's own engine reused by every tool; grading and
   fairness (server decides, no answer key on the device); the click-without-drag shake (cause file:line, fix);
   the solver on any question (what "available" means, what it never does, its switch, off by default).
4. **Everything two-leads.md asks:** what a teacher sees, records and their district, server functions by name,
   switch and off behaviour, first-load cost, phones/Chromebooks/accommodations, failure modes, rejected options.
5. **Pictures.** Static mock-ups rendered with Playwright at 1366x768 and 390x844, light theme, under 2 MB in all,
   in `docs/design/solver-substitution-2026-12/`.
6. **Slices** in build order, each behind the switch, each with its tests; grading-side parts split to the integrator.
7. Lint and document tests before every push; message the lead when the page is ready, with the head.

Page: `docs/plans/2026-12-20-solver-typed-substitution-design.md`.
