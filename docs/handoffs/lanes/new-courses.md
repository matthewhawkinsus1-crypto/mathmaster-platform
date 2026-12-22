# Lane status: new courses (Geometry, Precalculus, Calculus)

Branch: `claude/lane-new-courses-geometry-precalc-calculus`, base main `d542afea7b2f`. Lead: the integrator. Owner's page: `docs/plans/2026-12-22-geometry-precalculus-calculus.md`.

## Where it stands

- 2026-12-22, Part 1 done: TEA's own files for Chapter 111 Subchapters C and D stored under `docs/reference/teks/`; 49 Geometry and 57 Precalculus expectations copied out by script and compared with Cornell's copy (space by space).
- 2026-12-22, Parts 2 and 3 done: a verdict for all 42 Geometry and 50 Precalculus content expectations, and eight pieces ranked A, B, C, E, F, G, D, H. Verdicts are about the screens; no question carries a Geometry or Precalculus code.
- **Waiting on the owner:** whether piece A (shapes on the plane) goes first. It is being prepared, not released.
- **Waiting on the owner:** which calculus (AP Calculus AB, AP Calculus BC, or a college-credit course). No calculus standard is written until then.

## Facts that differ from the brief

- The section numbers in the brief are right: §111.41 Geometry, §111.42 Precalculus.
- `docs/reference/teks/` is not on main. It is on `claude/district-platform-phase2`. This lane adds its own files and its own `README-high-school.md`, so the two folders merge without a conflict.
- Texas rules do name AP Calculus AB (§111.54) and BC (§111.55). They give no content of their own: they point to the College Board's publication.
- `texreg.sos.state.tx.us` did not answer (the proxy returned 502). TEA and Cornell were enough.
- `src/texasStandards.js` already lists Geometry and Precalculus as courses marked "planned", with the right rule numbers and no standards. `functions/shared/aiLessonImportPolicy.mjs` already accepts both as import courses.

## Polish notes (raised only, nothing changed)

- None of the 32 SAT and 56 TSIA2 geometry-area questions draws a figure; every one describes its shape in words. A commercial product would draw them. The figure drawer (`src/platform/figures/questionFigure.js`) already exists.
- The math answer box writes `\sin x`; a key typed as `sin(x)` refuses it, so a right answer is marked wrong. The opt-in `equivalentExpression` mode does not help: it refuses `\sin(x)` even against itself (it reads polynomials and simple quotients only).
- In an ordinary answer box, `(5,∞)∪(-∞,3)` is refused for `(-∞,3)∪(5,∞)`. Number Line and Intervals accepts both.
- A key of `60°` refuses `60` and `60 degrees`.
- `numericTolerance` does not apply when the key is written with π: 50.27 is refused for 16π at a tolerance of 0.05.
