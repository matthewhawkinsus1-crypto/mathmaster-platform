# Lane status: new courses (Geometry, Precalculus, Calculus)

Branch: `claude/lane-new-courses-geometry-precalc-calculus`, base main `d542afea7b2f`. Lead: the integrator. Owner's page: `docs/plans/2026-12-22-geometry-precalculus-calculus.md`.

## Where it stands

- 2026-12-22, Part 1 done: TEA's own files for Chapter 111 Subchapters C and D stored under `docs/reference/teks/`; 49 Geometry and 57 Precalculus expectations copied out by script and compared with Cornell's copy (space by space).
- 2026-12-22, Parts 2 and 3 done: a verdict for all 42 Geometry and 50 Precalculus content expectations, and eight pieces ranked A, B, C, E, F, G, D, H. Verdicts are about the screens; no question carries a Geometry or Precalculus code.
- 2026-12-22, answered through the integrator: piece A goes first, then the proof builder, then drawings. Calculus is AP Calculus AB first, with BC marked so nothing blocks it.
- **Piece A, Shapes on the plane.** Switch `NEW_COURSES`, off. Two patches:
  - **The tool, and assigning it** (`GEOMETRY-A-SHAPES-ON-THE-PLANE`). The first cut is on hold. This lane found that its questions kept the polygon in `figure`, a field every question already uses, so Pre-Flight refused them and nobody could have assigned one. The second cut renames the field, takes audit eight's three changes, and adds the import route and an example set of ten. Its full suite is running. It goes to audit eight (screen) and audit ten (grader).
  - **Standards, the answer kept on the server, and made items** (`GEOMETRY-A2-ISSUED-AND-STANDARDS`), on top of it. Written; full suite next. The 106 Geometry and Precalculus standards are known while the switch is on. My Math Path and secure tests can issue the tool without its moves where the moves are the answer. A generator makes items in three tiers with expected seconds, for the Live Challenge lane to use; the seconds are estimates, not measurements.
- **Before `NEW_COURSES` is turned on:** a student's first load would be 695.4 KB, 2.4 KB over its limit, mostly the text of the 106 standards. That text has to load later than the first page. The public page's "272 Texas math expectations, Grade 6 to Algebra II" also needs new words that day; a test fails until it has them.
- **GRADER-FUNCTION-NAME-FORMS** (a right answer marked wrong: `\sin x`, `\frac{\ln3}{\ln2}`): audit ten: TAKE, once its own full run is clean.
- **GRADER-READER-KNOWS-FUNCTIONS** (a wrong answer marked right: `2sin(x)` for `sin(2x)`): delivered on top of the one above, with audit ten. The owner's yes is asked at the merge.
- **Live Challenge:** each piece on the owner's page says how it would be a round. The game itself belongs to `claude/lane-live-challenge-game-design`.
- **Reading trig, logs and sums:** design page `docs/plans/2026-12-22-reading-trig-logs-and-sums.md`. The owner accepted all five recommendations (Q190). To be built next after the Geometry pieces that are owed.
- **AP Calculus AB:** checked against the College Board's own document on 2026-12-22, with page numbers. No number was wrong. Topic-by-topic verdicts are still to do.
- **Piece B, the proof builder.** Written on top of the two shapes patches: write a proof, put its lines in order, or say which lines a step uses. It can be assigned, and issued with the answer kept on the server. Full suite next, then audit. It has no picture yet: the platform does not draw a question's figure in a tool, and that is piece C.
- **Next:** drawings (piece C), then reading trig, logs and sums (piece E).

## Facts that differ from the brief

- The section numbers in the brief are right: §111.41 Geometry, §111.42 Precalculus.
- `docs/reference/teks/` is not on main. It is on `claude/district-platform-phase2`. This lane adds its own files and its own `README-high-school.md`, so the two folders merge without a conflict.
- Texas rules do name AP Calculus AB (§111.54) and BC (§111.55). They give no content of their own: they point to the College Board's publication.
- `texreg.sos.state.tx.us` did not answer (the proxy returned 502). TEA and Cornell were enough.
- `src/texasStandards.js` already lists Geometry and Precalculus as courses marked "planned", with the right rule numbers and no standards. `functions/shared/aiLessonImportPolicy.mjs` already accepts both as import courses.

## Polish notes (raised only, nothing changed)

- Shapes on the plane cannot be done without sight: a screen reader hears the vertex letters but not where they are (audit eight).
- Audit ten raised, still refused as on main: `\ln\frac32`, `\sin 30^\circ`, `(\sin x,\cos x)`, `x\ln x`.
- None of the 32 SAT and 56 TSIA2 geometry-area questions draws a figure; every one describes its shape in words. A commercial product would draw them. The figure drawer (`src/platform/figures/questionFigure.js`) already exists.
- The math answer box writes `\sin x`; a key typed as `sin(x)` refuses it, so a right answer is marked wrong. The opt-in `equivalentExpression` mode does not help: it refuses `\sin(x)` even against itself (it reads polynomials and simple quotients only).
- In an ordinary answer box, `(5,∞)∪(-∞,3)` is refused for `(-∞,3)∪(5,∞)`. Number Line and Intervals accepts both.
- A key of `60°` refuses `60` and `60 degrees`.
- `numericTolerance` does not apply when the key is written with π: 50.27 is refused for 16π at a tolerance of 0.05.
- **A wrong answer marked right, on main:** the polynomial reader takes plain `sin(x)` as s·i·n·x, so a typed `2sin(x)` is right for `sin(2x)`, `2log(x)` for `log(2x)`, and `six n` for `sin(x)`. Ruled a fix; see GRADER-READER-KNOWS-FUNCTIONS.
- `θ` typed as a character and the answer box's `\theta` do not match, and neither do `30°` and `30\degree`, with or without a function around them.
- `\cos x\sin x` is refused for `sin(x)cos(x)`: factors written side by side are not reordered. `\sqrt{y+x}` is refused for `sqrt(x+y)`: terms under a root are not reordered.
