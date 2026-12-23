# PRECALCULUS-F3-CIRCLE-ON-PAPER: delivery note

A printed Unit Circle question has its circle, and the key has its answer. Before, both printed the prompt alone. Behind `NEW_COURSES`, which ships **off**.

- **Base:** `5d537ebc6b1bb3bc9aedb65f45e083a15372115b` (the head of PRECALCULUS-F2-UNIT-CIRCLE-FIXES), tree `5627e75442f4ffaf0d2489eb3f5576c4ff063aaa`.
- **Patch:** `slice-patches/PRECALCULUS-F3-CIRCLE-ON-PAPER.patch` (4 commits). `git am` on the base gives the same tree.
- **Head commit:** `810158ec519c3a364a6de018bbc5c5d579ff69cf`; **tree:** `6ca81088ff08b7027494c0ccf35f6221002b6872`.
- **sha256:** `ef18be474a7c02d6e740d9388dc10e483d94edbceb37b562eacb3f79895f49a7`.

- **A student's copy:** the same circle as the screen, in black, with the same marks and labels, and what to draw: the terminal side and an arrow, or the marks to fill in. It holds nothing of the answer.
- **The key and the teacher's copy:** the turn drawn, or the right marks filled in, and the answer in words: "−405°: 1 whole turn and 3 marks clockwise", "7π/6, 11π/6". Where any coterminal angle is right, it gives the angle and one other.
- The screen and the paper take the circle's geometry from one file, `src/tools/unitCircle/circleDrawing.js`.

| Check | Result |
|---|---|
| `tests/browser/newCourseWorksheet.mjs` | student, key and teacher copies made with seven circles: no label over another or off the drawing, a student's circles empty, the key's marks counted |
| `tests/browser/unitCircle.mjs` | passes: the screen is drawn as before |
| Planted faults | 9 of 9 red (the switch taken off the circle was green at first; its test now runs with Shapes on the Plane alone) |
| Off build | all 783 files the same but Vite's own manifest |
| First load, courses on | a student's Home unchanged by this patch, 695.2 KB on this base; the note on COURSES-FIRST-LOAD says why it needs a main with #937 |
| Full platform suite | 22,318 tests, 22,316 pass, 0 fail, 2 skipped |
| Switch ledger; lint | exit 0; exit 0 |

It changes no verdict. **New words on paper, which the owner has not seen:** "The marks are equally spaced.", "Draw the terminal side, and an arrow that shows the direction and every whole turn.", "Draw the terminal side, and an arrow that shows your turn.", "Fill in the mark at every angle that fits."
