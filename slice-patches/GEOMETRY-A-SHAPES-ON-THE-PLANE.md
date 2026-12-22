# GEOMETRY-A-SHAPES-ON-THE-PLANE: delivery note

Piece A of the plan (`docs/plans/2026-12-22-geometry-precalculus-calculus.md`): a new Geometry tool, **Shapes on the Plane**, behind a new switch, `NEW_COURSES`, that ships **off**. The owner approved it as the first piece, through the integrator. Grade 8's 8.10C can use it too.

- **Base:** main `d542afea7b2f`.
- **Patch:** `slice-patches/GEOMETRY-A-SHAPES-ON-THE-PLANE.patch` (`git format-patch --base=d542afea7b2f`, 5 commits).
- **Head commit:** `ead4c6f16b6236e3b5beff564218f134dc6a3aba`; **tree:** `42c78690335054e8032d0b87e10ffbb0410d1071` (`git am` on the base gives the same tree).
- **sha256 of the patch:** `5f031622f093b6fae5fad97b271aab87610f061c1509737506f8b58036af8daa`.

## What a student does

| Mode | The student | Marked |
|---|---|---|
| `placeImage` | places each vertex after the moves, or (`find: 'preimage'`) before them | one part a vertex; exact point, right letter |
| `nameMoves` | lists 1 to 4 moves that take one figure onto the other | the moves are done to the figure; any list that lands every vertex is right |
| `writeRule` | writes `(x, y) → ( , )` | each coordinate as an expression: `-5 + x` is `x - 5` |

Moves: translate, reflect (axes, y = x, y = −x, any vertical or horizontal line), rotate 90°, 180°, 270° or 360° about any point, dilate from any point. A question that cannot be asked (a vertex off the grid, a figure on one line, moves that change nothing) is refused with the reason and never marked.

## Which standards it reaches

G.3A, G.3B, G.3C (first half), and the moves half of G.6C and G.7A. In grade 8, 8.10C. The menus always offer every kind of move, so a grade 8 student also sees y = x and resizing. **Not yet** the whole of the six the plan gives piece A. Left out of this slice:

- counterexamples on a figure (G.4C);
- G.3C's second half, moves without the grid;
- questions on matching parts and scale factor (G.6C, G.7A);
- a way for a teacher to write or import one of these questions, and codes such as `G.3B` in the standards list;
- assessment mode. The question carries its moves, which are the answer in two of the three modes, so the tool is marked as not for assessments;
- a sample in the Math Tools Lab.

So **turning the switch on today shows a teacher the tool's name but gives no question to assign**. The next slice needs the authoring route first.

## Server

- Grader `functions/shared/serverGrading/tools/planeFigures.mjs`, one row in the grading manifest, authority `shared-server-authoritative`. The browser and the server run the same code; the test checks both give the same mark for every answer it tries.
- Functions source changed: `submissionIngestion.mjs` holds a submission in the tool for the teacher (`new-courses-off`) while the switch is off. No question in use names the tool.

## What ran, on the final head

- **Off build against main:** all 782 files of `dist/` byte for byte the same (all but Vite's own manifest, which names a local path). A first try was not: the new code left two small files behind and one import. Fixed, then compared again.
- **First load:** within baseline; the same three figures as main (sign-in 133.7, student home 691.0, teacher home 802.0 KB gzip).
- **Switch ledger:** exit 0; every hunk box (b).
- **Lint:** exit 0; one style warning in the new browser driver.
- **`npm run test:platform`,** in two halves: 22,094 tests, 22,092 pass, 0 fail, 2 skipped.
- **Planted faults:** 20, all red on the final code, with the unplanted control green. Two of the first 18 were green; cases were added that catch them.
- **Browser** (`tests/browser/planeFigures.mjs`, switch on), keyboard only, at 1366x768 and 390x844: all four sample questions answered and marked right (the fifth sample, the 270° rule, is covered by the tests, not the browser); on the laptop size the whole grid fits between the task bar and the work bar; no sideways scroll; no page errors. The pictures were looked at.

## What did not run

- No emulator, no deploy, no production project.
- The browser run is not in CI (the calculator technique's, which this copies, is not either). To run it: `npx vite --config tests/browser/newCoursesOn.vite.config.mjs`, then `node tests/browser/planeFigures.mjs`.
- Touch and mouse: not driven by the browser run. The grid is the platform's own `CoordinatePlane`.
- Dark theme and a screen reader: not checked.
- No teacher or student has tried it.
