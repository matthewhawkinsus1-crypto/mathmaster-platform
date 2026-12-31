# A number line in the moving examples: a short design

**31 December 2026. Nothing is built.** For the lanes lead to post, and for the integrator's word before any code. It would stay behind the switch `MOVING_EXPLANATIONS`, off.

## Why

The board of a moving example can show lines of mathematics and a coordinate plane. It cannot show a number line. A question that is answered on one has no moving example, or one that only talks about the picture.

Counted in the lessons: **21 questions are answered on the number line tool** (exit tickets, quizzes and tests left out), copies in Honors lessons counted. 6 in Module 3, Topic 1, Lesson 3; 2 in Module 3, Topic 2, Lesson 4; 8 in Algebra 2 Honors, Module 1, Lesson 1; 5 in the three Thanksgiving packets. One more question speaks of a number line in words.

What the writers' lanes say it would free, 31 December: **26 questions** that have no moving example, and 10 that would be better with a picture.

| Lane | No example now | Better with one |
| --- | --- | --- |
| Algebra 1 (13b) | 13 | 3 |
| Algebra 2, polynomials (13c) | 0 | 0 |
| Algebra 2, functions (13d) | 11 | 7 |
| Module 3, Topic 2 (this lane) | 2 | 0 |

Most of 13b's need only one circle and one shaded side.

## What it draws

One step adds one part at a time, as the plane does:

1. the line, with a small mark at each whole number and a number under some of them;
2. a circle at an end: **filled** where the number counts, **open** where it does not;
3. the shaded part: between two circles, or from a circle to the edge with an arrowhead. A second part for "or".

The shading is a thick bar on the line, so it is not told by color alone. At most 40 marks, as on a plane.

A writer gives the inequality, and the program works out the rest, so the picture cannot disagree with the mathematics:

`numberLine: { shade: 'x < 8' }`, `numberLine: { shade: ['x \\le -4', 'x > 2'] }`, `numberLine: { circles: 'x < 8' }` for the circle first.

What the counted questions need, by that count: one ray; a stretch with two filled circles; a stretch with one filled and one open; two rays outward; a ray and a stretch, with three ends. The circles come first, then the shading, then the interval in symbols under it.

Two needs change the numbers under the line: some scales go in tens or hundreds, so the writer may give the step between marks. One question shows separate dots and no shading.

## Which files

| File | Change |
| --- | --- |
| `MovingBoard.jsx` | **None.** A step with `stage.kind === 'plane'` already draws whatever `Figure` it is given, and asks it for its parts by name (`points`, `regions`). The number line uses those names. |
| `WorkedExamplePlayer.jsx` | **One line,** the one that hands over the figure (now line 549): `Figure={PlaneFigure}` becomes `Figure={slide.board.figure \|\| PlaneFigure}`. It is already inside the switch, so with the switch off nothing of it is left. |
| `movingExamples/numberLineFigure.jsx` | New: the drawing, and what it says to a screen reader. |
| `movingExamples/planForm.js` | The new kind of step, beside `plane`. It puts the figure on the board of that step. |
| `tests/platform/helpers/movingExamplesCheck.mjs`, the writers' guide, the browser walk | The checks: circle and side agree with the inequality, labels do not cover each other, every part is seen on a phone. |

`movingStage.js` is not changed: the form says itself which parts are new.

## What it costs

- **First load:** nothing, with the switch off or on. The drawing comes with the written examples, which are fetched when a question asks for them. To be measured by content, as always.
- **That later file:** about 2 KB more, before compression. An estimate.

## What a screen reader says

The step's own sentence comes first, as now. Then the picture's name, for example: "Number line. Open circle at 8. Shaded to the left." For two parts: "Number line. Filled circle at -4, shaded to the left. Open circle at 2, shaded to the right." In Spanish: "Recta numérica. Círculo abierto en 8. Sombreado a la izquierda." The Spanish name shows when the student asks for the step in Spanish. Today the plane's name is in English only; that would stay as it is.

## Not in it

- No number line the student works on: only the example's picture.
- Nothing for today's own examples.
- No fractions as marks. A circle may stand between two marks, with its number written.

## What is asked

The integrator's word on the one line in `WorkedExamplePlayer.jsx`, and on the kind of step being called `plane` inside while it draws a number line. If a kind of its own is preferred, four lines more change: `MovingBoard.jsx` line 138, `movingPlan.js` lines 23 and 44, and `WorkedExamplePlayer.jsx` line 554. I recommend the first way.
