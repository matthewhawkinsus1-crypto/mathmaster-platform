# Lane: solver typed substitution and the solver on any question

Branch: `claude/lane-solver-substitution-design`. Session `session_01L3q7PPVe2zC7HoRq8wGCJU`.
It began as a design-only lane. Since the owner accepted the design (decisions Q32 to Q39), it **builds slices** as patches for `main`. Each slice is cut alone on a named `main`, saved under `slice-patches/` with a row (`slice-patches/README.md`), audited, then rebuilt and opened by the integrator on the owner's yes. This branch itself changes nothing under `src/`, `functions/`, `tests/` or `scripts/`: the code is only in the patches.

## Status

**Updated 2026-12-20T12:36Z (UTC, from the clock). Who leads this lane, per "The hand-over of 20 December 2026" in `docs/handoffs/two-leads.md` on `claude/district-platform-phase2` (in force from 12:28 UTC):**
- **The integrator** is `session_01CM3eFmViZa1oFVoRnsQaUK`, named by the owner at 11:16 UTC. It alone merges and opens pull requests, asks the owner, and reads this branch. It cannot message this lane.
- **The lanes lead** is `session_01L3q7PSFDwqr47go616HEWT`, the session that started this lane. It rules on this lane's day-to-day questions **by message** and looks after #850 until it is merged. Its board is `docs/handoffs/lanes-lead.md` on `claude/lanes-lead`.
- **Deliveries and questions go to both:** a message to the lanes lead, and this file and `slice-patches/README.md` on this branch, which the integrator reads.

(This corrects the 12:12Z note, which said rulings would be read from the lead page.)

### Where every slice stands

| Slice | What | State | Where |
| --- | --- | --- | --- |
| Design | `docs/plans/2026-12-20-solver-typed-substitution-design.md` and 24 mock-ups | Audited twice: TAKE AS A DESIGN on `6cfe3e2c`, six items made in `77a16fa2`. The owner accepted every recommendation (decisions Q32 to Q39). | this branch |
| 1 SOLVER-NO-SHAKE | No shake for a step that is not a mistake; every refusal is still noted for Show the Step | Final cut `6dbde0a90`, tree `b0652ab4b`, on `0d9823305`, sha256 `f727a26a…5f40`. Audit TAKE. **Pull request #850** (`claude/pr-solver-no-shake` at `eaa98027d24d`, on `e281c2f33`): green, **not merged**. Merge is asked of the owner in Q61, after the release (Q12). | `slice-patches/SOLVER-NO-SHAKE.patch`, row 1 |
| 2 TYPED-SUBSTITUTION-ENGINE | The pure engine, imported by nothing (grading-side code) | Recut `9ccb2c783`, tree `da2008052`, on `0d9823305`, sha256 `2ca824d6…f95e`. Audit TAKE. The previous integrator rebuilt it on `e281c2f33` (tree `b3191d269cac`): ledger 0, first-load within baseline, suite 21,579 passed, 0 failed. **Open as pull request #859**, opened by the integrator on the owner's yes to Q71 (tree `b3191d269cac` on `e281c2f33`). It is the integrator's to look after; nobody on this side pushes to its branch, and a fix would come as a ready row. Not approved to merge. | `slice-patches/TYPED-SUBSTITUTION-ENGINE.patch`, row 2 |
| 3 The server (integrator's side) | Step-work field, verifier rule, `gradeEquationWorkspace` with `givens`, the intercept first-state rule, `finalWithoutSubstitution` | **Not started. It waits for the word to start** (it changes what the server accepts). | design, section 3.2 and slice 3 |
| 4 to 8 | The solver step, teacher setting, systems, intercepts, replays | Not started; each in build order after slice 3 | design, section 8 |
| 9 The solver on any question | | **Not built.** Q77 is answered: the owner's yes to Q65 chose the "solver as a support" design (`claude/lane-solver-anywhere-design`) for the solver on other questions. The integrator is telling him so in plain words; it is his to overturn. | design, section 6 (superseded for building) |

### Open points, in full

1. **Slice 4: a `givens` question with a square goes to the other workspace.** The router `needsMultiRelationWorkspace` (`functions/shared/serverGrading/stepAlgebraRouting.mjs:72-77`) sends any `^2`, `<`, `>`, `|` or `abs(` to `MultiRelationAlgebraCore`. The design's own example `f(x) = x² + 3x − 4`, x = −2, is one of these, and the design puts Substitute only in `StepByStepAlgebraCore`. **Recommended:** in slice 4, such a question keeps today's path, with no Substitute and no boxes, pinned by a test. A later integrator-side slice would route a `givens` question by its substituted original; that changes `stepAlgebraRouting.mjs`, which is grading-side. Do not touch `algebraRelationFoundation.mjs`: another lane is fixing its reading of LaTeX `^{2}`. Written in the design page, section 8, slice 4.
2. **A wrong factorisation does not shake**, today or after slice 1. The Factor tool refuses it in its own check (`StepAlgebraStructureTools.jsx`, `check`, at "Check factoring") through `notify={setMessage}`, and never reaches `commitStructureToolStep`. Making it shake would be a new visible change. It is the owner's to ask for; the previous integrator said it goes to him as a question.
3. **The Factor tool folds non-mistakes into `quotients`.** `commitFactoring` (`src/algebraFactoringModel.js`) treats an empty or unreadable quotient box, and the phase before the quotients, as the one reason `quotients`. Those therefore still shake when they reach `commitStructureToolStep`. A later slice could read `check.results`. Not changed; for the owner.
4. **Settled: the solver on any question (Q77, via Q65).** The "solver as a support" design is followed, so this lane's slice 9 is not built. Was: This design's slice 9 is "the solver on any question". The lead page lists a separate lane, "Solver as a support" (`session_01L3q7PRTjz8iYnwYJzSFWut`, `claude/lane-solver-anywhere-design`, design done, Q65 and Q66). Slice 9 waits for the owner: which design is followed is on the lanes lead's board, for the integrator to ask him.
5. **Not verified in a browser:** whether the solver grows with the large-text accommodation (design, section 7). To check in slice 4.

### What this lane will do next

Nothing until the word comes that slice 3 may start. The worktrees used for the cuts (`/home/user/s1c`, `/home/user/s2c`) are in this container only; the patches and rows on this branch are the record.

### History (newest first)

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
