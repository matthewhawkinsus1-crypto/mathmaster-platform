# Tools reimagined: three prototypes

Prototypes for `docs/plans/2026-12-22-tools-reimagined.md`. Plain web pages. No account, no network, made-up data. No product file is changed, and nothing here is wired into the product. A prototype is not a patch.

## Open them

```
cd prototypes/tools-reimagined
python3 -m http.server 8765
```

Then open `http://localhost:8765/`.

| Prototype | Page | Lesson it is for |
|---|---|---|
| Plane Space | `planes/index.html` | 3×3 Systems: Planes & Elimination (A2.3B) |
| Gate Rider | `gate-rider/index.html` | The Remainder and Factor Theorems (A2.7C, A2.7D) |
| The Balance That Breaks | `balance/index.html` | Solving Linear Equations (A1.5A) |

Pictures and a short screen capture of each, all at 1366×768, are in `captures/`.

In each folder, `server-mock.js` stands in for the server. The page sends it only what the student built or the moves they made. In the real tool that file's work happens in a cloud function.

## What I measured

Headless Chromium, 1366×768 window, processor slowed four times through the browser's own throttle. This is a slowed desktop, **not a real school Chromebook**. Try a real one before believing these.

| Prototype | Frames a second at 4× slowdown | Time to draw one frame | Code size (compressed) | Fits 1366×768 and 1366×657 with no scrolling |
|---|---|---|---|---|
| Plane Space | 59 (57 at 6×) | 1.4 ms | 46 KB (15 KB) | Yes |
| Gate Rider | 59 | 1.1 ms | 25 KB (9 KB) | Yes |
| The Balance That Breaks | 58 | 1.4 ms | 28 KB (9 KB) | Yes |

Each draws on a plain 2D canvas, with no library, and only when something has changed. The frame rate was taken with the picture moving the whole time.

I played each one by mouse, and again by keyboard alone, to a server-checked finish. I did not test with a screen reader. The labels, live regions and button paths are there, but nobody has listened to them.

## What felt good, and what did not

### Plane Space

Good:

- The swing. Rolling the dial and watching a plane turn on its gold hinge line while the equation rewrites is the best moment in all three prototypes. The white meeting point staying still is easy to notice.
- "÷ (−7)" flashing the plane without moving it. It makes a point teachers struggle to make with words.
- The finish: three flat walls and a labelled corner.
- "Hit the star" quietly teaches that a point is on a plane when its numbers make the equation true.

Not good:

- Three see-through planes are hard to read from some angles. You have to turn the view to understand it. A first-time student needs a ten-second "turn it and look" nudge.
- The tilt knob snaps between whole-number directions, so it jumps. It works, but it does not feel smooth. The stepper buttons are the more exact way.
- Dragging a plane only slides the chosen plane; to turn the view you must drag off it. I got this wrong twice.
- Seven moves is long for a first try. The real tool needs a two-move first level.
- The dial only reaches −6 to 6, whole numbers. Some systems need a rescale first. That is true to the mathematics, but it needs a hint.

### Gate Rider

Good:

- Dragging the track itself up and down to change the stretch feels right at once.
- The cart stopping and shaking at the first missed gate says "here is the problem" without words.
- The live "p(1) = −12" readout beside each fact is the Remainder Theorem, stated by the picture.

Not good:

- A cubic leaves the picture quickly. When the track is off the top or bottom at a gate, the cart parks at the edge. It is honest, but not pretty.
- Level 1 is nearly trivial. Level 2 is where the thinking is.
- The live readout makes it possible to solve by nudging, not reasoning. In a quiz the readout should be off.
- The ride takes four seconds every check. It should be skippable.

### The Balance That Breaks

Good:

- Putting "subtract 5" on one pan and seeing the beam start to tip, with a red ring running down, creates real urgency to do the other side.
- The break (shake, spill, step taken back) is funny, not shaming. I broke it on purpose more than once.
- Balloons for negatives read clearly: a balloon pulls up.

Not good:

- Two clicks for every step is slower than the product's step solver. For a fluent student this is a toy; it is for the first week of equations.
- The tilt is a cartoon. The page does not know x, so it cannot know which pan is truly heavier. Adding tips that pan down, subtracting tips it up, whatever x is. A sharp student could object.
- The six-second timer may be wrong for many students. After the research lane's finding ("no timer by default") it now starts off; untick "No timer" to try it. The capture and the tipping pictures were made with it on. Without it the urgency is gone, and the scale breaks only when the pans are treated differently.
- It refuses a division that does not come out even. That is a prototype limit, not mathematics. The real tool must allow fractions.

## What it takes to make each a real, server-graded tool behind a switch

The route is the same for all three. It follows `docs/architecture/adding-server-grading-to-a-tool.md` and the switch pattern in `functions/shared/learningDesignSwitches.mjs`.

**Shared steps, once per tool.**

1. **A switch.** One constant per tool in `learningDesignSwitches.mjs`, off, compiled in through `vite.config.js` so an off tool is not in the build at all. Record it in the switch ledger (`npm run ledger:switches`).
2. **The mathematics, in one place.** Move the exact arithmetic into `functions/shared/toolMath/<tool>/` so the browser's picture and the server's grader use the same file. Whole numbers and fractions only; no rounding.
3. **The grader.** `functions/shared/serverGrading/tools/<id>.mjs`, added to `toolGraders.mjs`; a declaration in `serverGrading/declarations/<id>.mjs`; a line in `gradingManifest.mjs`. The coverage gate test fails until these exist.
4. **The component.** Under `src/tools/<id>/`, registered in `toolRegistry.js` as its own lazy chunk, using `gradeToolCheck` and `useReportToolWork`. Run `npm run check:first-load` to prove nothing joined the first load.
5. **What the student's work looks like to a teacher.** View Student Work must show what was built or the list of moves, in words. This is new for "many right answers" questions.
6. **Tests.** A parity test in `tests/tools/<id>SharedGrading.test.mjs`; grader fuzzing as in `docs/architecture/GRADER_FUZZ.md`; a browser driver at 1366×768 by keyboard alone.
7. **Access.** A real screen-reader pass, forced-colours mode, and the read-aloud accommodation. Not done in the prototypes.
8. **For tests, My Math Path and Live Challenge:** a public/private contract in `pathToolContracts.mjs` and an entry in `secureToolCertification.mjs`.

**Per tool.**

| | Plane Space | Gate Rider | The Balance That Breaks |
|---|---|---|---|
| Lives in | A new mode of `systemsWorkspace`, beside `spatial` | A new mode of `polynomialWorkshop` | A new face on the step solver |
| The browser sends | Build: three planes (twelve whole numbers). Turn: the move list | Three roots and a stretch | The both-sides move list, and how many times it broke |
| The server needs | Build: only the level's rule. Turn: its own copy of the system | The facts for the level | Its own copy of the equation |
| Reuses | `threePlaneGeometry.mjs`; the lesson's equations | Polynomial arithmetic in the workshop | `StepByStepAlgebraCore` rules; Solver Race's server replay |
| Hard part | Depth order is solved (see `shared/space3d.js`); the hard part is the first-time nudge and good levels | Keeping the track in the picture; levels with one clean answer path but many right answers | Fractions; a fair timer; not being slower than the step solver |
| Is there a key to hide? | No | No | No stored answer; the equation is the question |
| My estimate | 3 weeks | 1.5 weeks | 2 weeks |

**One thing to settle first.** These tools are graded by what the student built. Today an ordinary lesson's assignment document still carries its answer keys to the browser, with the server re-grading. These three need no key in the document at all, so they are a good first case for a question that ships with none.
