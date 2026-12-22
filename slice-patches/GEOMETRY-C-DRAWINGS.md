# GEOMETRY-C-DRAWINGS: delivery note

Piece C of the plan, first part: a **diagram** any Geometry question can carry, behind `NEW_COURSES`, which ships **off**. On top of `GEOMETRY-B-PROOF-BUILDER`.

- **Base:** `6b607d0aada33b03425c29a4fd30b695c51efa7f` (the head of GEOMETRY-B), tree `43408d81afadf88a378dbe7f48675dc9f9860613`.
- **Patch:** `slice-patches/GEOMETRY-C-DRAWINGS.patch` (5 commits). `git am` on the base gives the same tree.
- **Head commit:** `1f445336ba861bbd77d6eeaf532c6883f2b25be6`; **tree:** `d3e06851cab72c8c21b31fa7329ebcacb88ca6a1`.
- **sha256:** `0d6834dfb957af28b725e7f3364ae01c1b7876ad7bc14c6e850b11028a8e5e80`.

## What it draws

One more type for the `figure` field questions already have: `"type": "diagram"`. The author names points and says what joins them.

- Segments, lines, rays and circles.
- Lengths, angle sizes, angle names (∠1), right angles, matching marks, parallel marks.
- So: two triangles that share a side, a midsegment, parallel lines and a transversal, chords, a tangent, an altitude.

MathMaster places every letter and label off the lines and off each other. Pre-Flight refuses a diagram when:

- a label has no room;
- a mark names something that is not drawn;
- the drawing contradicts its marks, such as matching marks on unequal sides, unless it says it is not to scale.

**Where it shows:** questions with typed answers or choices, as today's figures do, and the Proof Builder. On a laptop the picture stays beside the lines while a long proof scrolls; on a phone it comes first. The six example proofs now each have one.

It is a picture only. No grading code changed. When the server issues a proof, the browser gets the picture's own named fields and nothing else an author left in it.

## What ran

| Check | Result |
|---|---|
| Off build against main | all 782 files of `dist/` byte for byte the same (all but Vite's own manifest) |
| Full platform suite, on the final commit's code | 22,154 tests, 22,152 pass, 0 fail, 2 skipped |
| Switch ledger | exit 0; every hunk box (b) |
| Lint | exit 0 |
| Planted faults | 30, all red, after tests were added for the two that first came back green |
| Browser, keyboard only, 1366x768 and 390x844, authored and issued | pass. It now fails if anything covers the picture or the picture covers the lines. Screenshots showed both faults first, and both are fixed |

## Not done, not checked

- Shapes on the Plane does not show a diagram; it draws its own grid.
- The game "Mark the Parts", where the student marks the drawing, is not built.
- A worksheet print of a diagram was not looked at, and neither was the dark theme.
- Read aloud in Spanish reads the author's English description.
- No emulator, deploy or production project. No teacher or student has tried it.
