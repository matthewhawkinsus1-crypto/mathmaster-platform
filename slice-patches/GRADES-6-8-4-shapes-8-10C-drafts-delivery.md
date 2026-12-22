# GRADES-6-8-4-shapes-8-10C-drafts: delivery note

Ten grade 8 questions for 8.10C on Shapes on the Plane. **They are drafts, in neither bank. No student can get one.** The integrator ruled that they be written now; the owner may overrule it.

- **Base:** main `d542afea7b2f`, then `GEOMETRY-A-SHAPES-ON-THE-PLANE.patch` (sha256 `744a37b42413`), then `GEOMETRY-A2-ISSUED-AND-STANDARDS.patch` (sha256 `ec2dcc41375c`), both from `claude/lane-new-courses-geometry-precalc-calculus`. Base tree `711c126702313ad684289279f73bd0b4c9c7423c`.
- **Lands after:** those two patches. Its test needs their tool.
- **Tree with this patch:** `79ebf83806500b8e4603d81a7236773633eb2253`.
- **sha256:** `1dc6761a518fd4fdc0c408c135597e167d46dcab253f8921f6987078ca034fb5`.
- **Files:** two new ones, `drafts/shapes-on-the-plane/grade8.json` and `tests/platform/shapesOnThePlaneGrade8.test.mjs`. No code, no bank and no release file changes, so no build changes.

## The questions

Turns are about the origin only. The numbers and the quadrant change on each draw.

| Question | The student | Band |
|---|---|---|
| `place-translation` | reads a rule such as (x, y) → (x − 3, y + 6) and places the image | 1 |
| `place-reflection` | reflects over the x-axis or the y-axis | 2 |
| `place-rotation` | turns 90° or 270° counterclockwise | 3 |
| `undo-translation` | is given the image and the rule, and places the first triangle | 3 |
| `undo-rotation` | is given the image and the turn, and places the first triangle | 4 |
| `rule-translation` | sees both triangles and writes the rule | 2 |
| `rule-reflection` | sees both triangles and writes the rule; must see which axis | 2 |
| `rule-rotation` | sees both triangles and writes the rule; must see which turn | 4 |
| `rule-half-or-full-turn` | writes the rule for 180° or 360° | 3 |
| `name-the-move` | names a move, or a list of moves, that does it | 4 |

## What ran

- **40 draws of each question.** The test works out the answer from what the student is sent, never from the stored moves. My Math Path's grader and the classroom's both mark it, and they agree. For a question that places corners, corner A is tried on all 289 squares; one is right.
- **Usual mistakes are wrong:** letters exchanged, a corner left out, the figure left where it was, the wrong axis, the wrong way around, x and y traded.
- **The browser is never sent** the moves, the solution or the corners to place.
- **The words are held to the figures too:** every point, change, turn and axis named in the prompt, the hints and the explanation.
- **Planted faults:** 17, all caught. Five are ones audit ten found that the first cut missed.
- **Seen in a browser** at 1366x768: six of the ten, clear, with no page errors. Phone width and a screen reader were not checked.
- **Lint:** exit 0. **Switch ledger:** exit 0.
- **Full platform suite:** 22,137 pass, 0 fail, 2 skipped. That was the first cut (sha256 `f555d59b421e`). Since then only the drafts file and its own test changed; that test passes (14 of 14). The full suite was not run again.

## Audit

Audit ten took the first cut and asked for three changes before the questions go in a bank. They are in this cut: the `place-reflection` hint always has an answer; a slide never moves x and y by the same number, so trading them is always wrong; and the test reads the words.

## Before students can get them

1. **The quality check blocks this tool.** `functions/shared/pathQuestionQuality.mjs` does not know that this tool's shape and moves are its answer key. It says "missing-grading" on all ten, so the bank build refuses them, and My Math Path would pick them last, even with the switch on. The fix belongs in the tool's own patch; the new courses lane has been told.
2. The tool gets its own switch, off (that lane).
3. Then: turn the switch on, move the ten into the grade 8 bank, rebuild the release files, deploy Functions and Hosting together, and publish.

One limit: the tool always lists the moves in words beside the grid. So on `place-translation` the student sees both the rule and "Translate 3 left and 6 up." A question that shows only the rule would need a small change to the tool.
