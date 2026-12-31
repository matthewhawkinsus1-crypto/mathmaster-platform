# A curve in the moving examples: a short design

**31 December 2026. Nothing is built.** For the lanes lead to post, and for the integrator's word before any code. It would stay behind the switch `MOVING_EXPLANATIONS`, off.

**In short:** it is not all in the plan files. The player's drawing of a plane knows straight lines only. But it needs the **same one line** of the player that the number line asks for (`docs/plans/2026-12-31-number-line-in-moving-examples-design.md`), and nothing more there. If that line is approved, both can be built in files of their own.

## Why

A moving example can plot points, straight lines and shading. It cannot draw a curve, so a question about a graph that bends has no moving example.

Read from the lessons, exit tickets, quizzes and tests left out: **33 questions.**

| Lesson | Questions |
| --- | --- |
| Algebra 2 Honors, Module 1, Lesson 1, day 1 | 4 |
| Algebra 2 Honors, Module 1, Lesson 1, day 2 | 6 |
| Algebra 2 Honors, Module 1, Lesson 2, day 1 | 12 |
| Algebra 2 Honors, Module 1, Lesson 2, day 2 | 4 |
| Its second review | 2 |
| Its Thanksgiving packet | 3 |
| Algebra 2, radical equations, one question in two copies | 2 |

What they show: absolute value, parabola, square root, cube, cube root, `1/x`, exponential and logarithm. 25 of them ask for a domain, a range, or where the graph rises, falls, or is above or below 0. 4 ask for a transformation.

## What it draws

One step adds one part at a time, as the plane does now:

1. the curve, solid, cut off at the edge of the plane. `1/x` is drawn as two branches, never joined across its gap;
2. a dashed line it comes near and does not reach (this can be drawn today);
3. points on it, as now, and an **open circle** where the graph has no point. One question of Algebra 1 waits for that too;
4. **a part of the curve drawn heavier,** from one x to another: "here it rises". It is told in words and by its weight, not by color alone.

A writer gives the rule, and the program works out the rest, so the picture cannot disagree with the mathematics:

`plane: { curves: ['\\left|x - 3\\right| + 2'] }`, then `plane: { part: { of: 0, from: 3 } }`, then `plane: { open: [[2, 5]] }`.

## Which files

| File | Change |
| --- | --- |
| `WorkedExamplePlayer.jsx` | **The number line's one line,** now line 549: `Figure={PlaneFigure}` becomes `Figure={slide.board.figure \|\| PlaneFigure}`. Nothing else, and nothing twice. |
| `MovingBoard.jsx`, `movingStage.js` | **None.** A curve travels in the list of lines, so it comes in as a line does. |
| `movingExamples/curveFigure.jsx` | New: a plane with curves, and what it says to a screen reader. Steps with no curve keep the player's own drawing. |
| `movingExamples/planForm.js` | `curves`, `part` and `open` beside `lines`. It takes points of the curve from its rule, and splits it where the rule has no value or jumps. |
| `tests/platform/helpers/movingExamplesCheck.mjs`, the writers' guide, the browser walk | See "The checks". |

The new drawing repeats about 35 lines of the player's (the grid, the axes, the labels). The other way is to teach the player's own drawing the curve: less repeated, but about five more places changed in the player, and its spoken name lives in `exampleSlides.js`. I recommend a file of its own.

## The checks

- A labelled point that the words put on the curve is on it. A heavier part lies inside the plane.
- A sentence with "rises", "falls", "highest", "lowest", "above" or "below" beside a heavier part is true there.
- The student's own curve is refused, also written another way. **This is new work in the guard, and must be in the same patch:** most of these questions ask about a parent function such as `x²`, so an example must use another one, and the guard must know the two apart.
- An open circle is on no filled point. Labels do not cover each other. The walk sees every part at 360 px.

## What it costs

- **First load:** nothing, with the switch off or on. To be measured by content, as always.
- **The file with the written examples:** about 3 KB more, before compression. An estimate.
- **Writing:** about 20 examples for the 33 questions, for the lane that owns the lessons.

## What a screen reader says

The step's sentence first, then the picture's name: "Coordinate plane. One curve, y = |x - 3| + 2. Point (3, 2). The part from x = 3 to the right is drawn heavier." In Spanish when the student asks for the step in Spanish.

## Not in it

- No graph the student works on: only the example's picture.
- Nothing for today's own examples.
- No curve that is not a function of x, and no shading under a curve.

## What is asked

1. The integrator's word on the one line, once for both designs.
2. The order. I recommend the number line first: it is smaller, and frees 26 questions. The curve second, for 33.
