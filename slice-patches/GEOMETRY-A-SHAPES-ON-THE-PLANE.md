# GEOMETRY-A-SHAPES-ON-THE-PLANE: delivery note

**Second cut. It replaces sha256 `5f031622f093`.** Piece A of the plan (`docs/plans/2026-12-22-geometry-precalculus-calculus.md`): a new Geometry tool, **Shapes on the Plane**, behind a new switch, `NEW_COURSES`, that ships **off**. A teacher can now assign it. Grade 8's 8.10C can use it too.

- **Base:** main `d542afea7b2f`.
- **Patch:** `slice-patches/GEOMETRY-A-SHAPES-ON-THE-PLANE.patch` (13 commits). `git am` on the base gives the same tree.
- **Head commit:** `2d0ced810da2a6d45a7420ee4b387e3bab1cc158`; **tree:** `e39ec778a138758b7e691be3b47eff0185391da6`.
- **sha256:** `744a37b42413c013e45d0fc3edb8cce8f6a07e91a71d1bac44189ed547221016`.

## What changed since the first cut

| Change | Found by |
|---|---|
| The polygon is in `shape` and the window in `grid`. They were in `figure` and `graph`, which every question already uses, so Pre-Flight refused the question and nobody could have assigned one. | this lane |
| `1 1/2` is one and a half. It was read as 11/2, in the move boxes and in the rule boxes. `3 4` is refused; it was read as 34. | audit eight (move boxes), this lane (rule boxes) |
| With every vertex placed and none chosen, a press on the grid moves nothing and says "Every vertex is placed. To move one, choose it first." It used to move vertex A. | audit eight |
| Pre-Flight stops the tool on a DOL, a quiz or a test. Nothing enforced that before. | audit eight |
| New: a way to import and assign the questions. | the integrator |

## What a student does

| Mode | The student | Marked |
|---|---|---|
| `placeImage` | places each vertex after the moves, or (`find: 'preimage'`) before them | one part a vertex; right point, right letter |
| `nameMoves` | lists 1 to 4 moves that take one figure onto the other | the moves are done to the figure; any list that lands every vertex is right |
| `writeRule` | writes `(x, y) → ( , )` | each coordinate as an expression: `-5 + x` is `x - 5` |

Moves: translate, reflect (axes, y = x, y = −x, any vertical or horizontal line), rotate 90°, 180°, 270° or 360° about any point, dilate from any point.

## For the grading audit: what is accepted

**A placed vertex:** within 0.000001 of the point on each axis, which covers arithmetic only. The grid places whole numbers. One thousandth off is wrong.

**A number typed in a move** (slide, center, line, scale factor):

| Typed | Read as |
|---|---|
| `3`, `+3`, `-3`, `−3`, `- 3` | whole numbers, with any minus sign |
| `1.5`, `.5` | decimals |
| `3/2`, `3 / 2` | fractions |
| `1 1/2`, `-1 1/2` | mixed numbers: 1.5 and −1.5 |
| `3 4`, `1 2 3`, `1.5 1/2`, `1,5`, `1e3`, `1/0`, `2x` | not a number: the student is told to finish the move, and it is not marked right |
| a scale factor of 0 or less | the same |

**A rule:** any equal expression in x and y, with whole numbers, decimals, fractions or mixed numbers: `1 1/2x + 2 1/2`, `3x/2 + 5/2` and `1.5x + 2.5` are the same. `x + 3 4` is wrong.

The grader is `functions/shared/serverGrading/tools/planeFigures.mjs`; its maths is `functions/shared/toolMath/planeFigures/planeFigureMath.mjs`. One row in the grading manifest, authority `shared-server-authoritative`. Browser and server run the same code, and the test checks they agree on every answer it tries. While the switch is off, `submissionIngestion.mjs` holds any submission in the tool for the teacher (`new-courses-off`). No question in use names the tool, so no mark in use can change.

## How a teacher gets one

With the switch on, a teacher's import file can use three new `studentActions`: `placeTransformedFigure`, `nameTransformations` and `writeTransformationRule`. The instructions given to the teacher's AI describe them. Pre-Flight refuses a question that cannot be marked, with the reason. An example set of ten questions is in `docs/plans/new-courses/teacher-import/`. It imports with no errors. It gives one warning a question, because G.3A, G.3B and G.3C are not in the platform's standards list yet.

## What ran

| Check | Result |
|---|---|
| Off build against main | all 782 files of `dist/` byte for byte the same (all but Vite's own manifest), so the first load is main's |
| Full platform suite, on the final commit's code | 22,099 tests, 22,097 pass, 0 fail, 2 skipped |
| Switch ledger | exit 0; every hunk box (b) |
| Lint | exit 0 |
| Planted faults in the changes since the first cut | 32, all red but one, which changed no verdict; that piece of code was removed |
| Browser, keyboard only, 1366x768 and 390x844 (`tests/browser/planeFigures.mjs`, switch on) | pass, with the stray press added; the same run fails on the old behaviour |

## Not done, not checked

- **The question's moves are in the browser's copy of it.** In two of the three kinds the moves are the answer, so a student who opens the browser's own tools could find it. That is why it is stopped on a DOL, quiz or test. A version that keeps them on the server comes next.
- A screen reader hears the vertex letters but not where they are, so the question cannot be done without sight (audit eight).
- Assigning one in the running app was not driven here; the import, Pre-Flight and marking were run in tests.
- Not in this slice: counterexamples on a figure (G.4C), moves without the grid (the second half of G.3C), matching parts and scale factor (G.6C, G.7A), and a sample in the Math Tools Lab.
- The browser run is not in CI. Touch and mouse were not driven.
- No emulator, deploy or production project. No teacher or student has tried it.
