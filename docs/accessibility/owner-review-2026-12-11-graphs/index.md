# Numbers on graphs: the fixes, before and after (11 December 2026)

**Update, 11 December 2026: you said yes** ("I approve all of your recommendations", 12:28 UTC, to a question naming
A with the edge, B, C and a further phone fix). A (with the edge), B and C are now made on the accessibility work branch,
exactly as shown below. The phone fix for three question types (Multiple answers, the older Graphing question, Graph
story) was built and measured next: [its before-and-after page](../owner-review-2026-12-11-phone-fix/index.md). **Graph and scenario match still needs a
person to look** (see the end). The changes reach teachers and students only when that branch is released. The rest of
this page is kept as it was when you decided.

*As written before your decision:* **Nothing on this page has changed in MathMaster.** The fixes below are built and tested on a separate copy and wait
for your yes. Each is numbered so you can answer each on its own. They follow the listing you approved on
11 December ([graphs.md](../owner-review-2026-12-11/graphs.md)).

The pictures come from the test copy of MathMaster. No real student or teacher appears in them.

| # | What | Graphs it touches | Your decision |
| --- | --- | --- | --- |
| A | The shared graph: numbers drawn over the curves, each with a thin edge | 14 question types | **Yes or no**, and **edge or no edge** (see A) |
| C | The older graph workspace: the "0" moved off the axis | 3 question types | **Yes or no** |
| B | The older graph picture: the "0" moved off the axis | 6 question types | **Yes or no** |
| — | Graph and scenario match | — | Nothing to decide yet: a person should look (see the end) |

(A planned fix D for Graph story is not needed: its numbered graph is drawn by the same part as B, so B covers it.)

---

## A. The shared graph (`CoordinatePlane`)

![Left to right: today, numbers on top without an edge, numbers on top with an edge](zoom-edge-choice.png)

Left to right: **today**; numbers on top **without an edge**; numbers on top **with an edge (built)**. Function
Investigation's square-root curve passing the "4" on the x axis, enlarged.

- **What a student sees today:** in fourteen question types, a curve or a plotted line is drawn on top of the
  numbers along the axes. Where it passes a number, the number is partly painted over (left).
- **What they would see after:** the numbers are drawn after the curves, each with a thin edge in the graph's
  background colour, so a curve stops just short of a number and the number is whole (right). Nothing else moves.
- **Your choice of edge.** With the edge, the curve has a gap about 3 pixels wide where it meets a number. A gap in a
  curve can be read as a point the function skips, so this is yours to weigh. Without the edge (middle), the curve
  is unbroken but its colour touches the digits, and the number fails the contrast standard where it does. The
  point labels on these graphs already use the same edge. **Recommendation: with the edge**, because the gap is
  narrower than the curve's own line and sits on a printed axis number, where no answer is read.
- **Question types:** Data Modeling, Inverse and Composition, Systems Workspace, Parabola Geometry, Exponential and
  Log Bridge, Transformations, Function Investigation, Polynomial Workshop, Complex Plane, Constraint Function Builder,
  Graphing (new), Regression Calculator, Representation Bridge, Sequence Explorer.
- **Measured:** before, a line was painted over the digits of a number 6 times in 4 of these graphs (laptop and
  phone: Data Modeling, Inverse and Composition, Parabola Geometry, Function Investigation); after, none. Labels that a tool places itself on its own line ("vertex", "latus rectum", "S1", "S2", "swapped") are not
  changed by this fix and still cross their lines; each needs a small move in its own tool, a later item.

## C. The older graph workspace (`InteractiveGraphWorkspace`)

![The 0 at the origin: on the axis today (left), beside it after (right)](zoom-functionGraph-legacy-light.png)

- **What a student sees today:** in Function graph builder, Function investigation and Graph analysis, the y axis is
  drawn straight through the "0" under the origin (left).
- **What they would see after:** the numbers are drawn after the axes, and the "0" sits in the corner where the axes
  cross: below the x axis, just left of the y axis (right). This is where the shared graph (A) already puts it.
- **Why the "0" cannot mislead:** it is 2.8 to 6.9 pixels from the y axis and at least 25.8 pixels from the nearest
  other number on its row, on every graph at both sizes, and touches no other number. It is always read as the
  origin's label, the usual place for it; no point, line or grid line moves.
- **Measured:** before, the y axis ran through the "0" in all three; after, through none.

## B. The older graph picture (`GraphDisplay`)

![The 0 at the origin in the Graphing question: on the axis today (left), beside it after (right)](zoom-graphing-legacy-light.png)

- **What a student sees today:** in Graphing (older), Multiple answers, Graph story, Context interpretation, Graph
  comparison and Graph and scenario match, the same: the y axis runs through the "0".
- **What they would see after:** the same change as C, the "0" in the origin's corner. Same distances as in C.
- **Measured:** before, the axis ran through the "0" in four of these on a laptop and three on a phone; after, in
  none. **Not fixed by B:** on a phone, the question's plotted line still crosses a few numbers in Multiple answers
  ("-6", "6", "40"), the Graphing question ("-8", "8", "-30", "20") and Graph story ("8"). B moves the numbers after
  the axes only; drawing them after the plotted line too, with the edge of A, would fix those, and would be a
  separate yes.

---

## Proof that nothing else moved

On all 47 question types, laptop (1366×768) and phone (390×844), 45 graphs, before and after all three fixes:

- **Every line, curve, point, shading and grid line** is in exactly the same place with exactly the same attributes
  (45 of 45 graphs). The tick marks lost only an invisible wrapper.
- **A picture of each graph with all its writing hidden** is identical to the pixel, before and after (45 of 45).
- **Every place a student can click, tap or tab to** on the question is in the same place to a hundredth of a pixel
  (45 of 45).
- **Every number and label** is in the same place, except the "0" of B and C, which moves 4 to 11 pixels to the left.
- **Grading:** the three changed files draw the graph and nothing else; no grader reads them (the graders live in
  `functions/shared/serverGrading` and mention these files only in comments). The graders of every touched question
  type are exercised by their own tests (9 to 107 test files each), and all platform tests pass on the fixes (below).

## Cost

- **First load:** these three parts are not in any page's first load. Measured exactly with a fixed build stamp,
  the first-load content of sign-in, Student Home and Teacher Home is identical before and after, byte for byte,
  once file-name fingerprints are masked. The measured sizes move by −4 (sign-in), +5 (Student Home) and +14
  (Teacher Home) bytes, from file names alone (a changed file gets a new name, and the first load lists some names).
  These are the bytes to say yes or no to; they are within the budget and the baseline is not raised.
- **What looks different at a glance:** the "0" at the origin moves a few pixels left in nine older question types,
  and with the edge, curves stop just short of axis numbers in fourteen. Nothing else.

Pictures of every touched graph, before and after, light and dark (laptop size): `pictures/<question type>-<light|dark>-<before|after>.png`,
23 question types.

## Graph and scenario match: what a person should look at

The automatic check cannot settle this one: its graphs are small cards in a "graph bank" that scrolls by itself, and
the photographs of numbers inside it were not reliable. A person should open **Graph and scenario match** on a
**phone** (or a narrow window), scroll the **graph bank** on the left, and on each graph card look at:

1. the numbers along the axes ("0.5", "1", "2.5" and so on): does the plotted line run through any of them?
2. the axis letters "x" and "y" next to the arrowheads: does the arrow or line cover either?

Then the same on a laptop for the "4" and "7" on the first graph's axis. Fix B already moves this question's "0".

## For the engineer: what was applied

Two commits on `claude/lane-accessibility`, after merging the spine at `6abb336d`: A and C together
(`CoordinatePlane.jsx`, `InteractiveGraphWorkspace.jsx`), then B (`GraphDisplay.jsx`). Their patches are in
`prepared-fixes/`, exported from the applied commits. The code is the same as the version tested before the owner's
answer (`52cc89aa`); only the commit messages changed.

Gates before the answer, on `f5510c51` (`52cc89aa`): every `run:` step of `.github/workflows/full-platform-suite.yml`, 45 steps,
in a checkout installed as CI's jobs install it. 44 exit 0: the four platform shards (20,709 tests, 20,706 pass, 0 fail,
3 skipped), all 19 emulator suites, rules, release and seed checks, every audit (theme colours included), authoring
validation, build, first-load budget ("within baseline"), build:firebase and lint.
1 fails, and not from these patches: `test:challenge-finish`, 7 of 643 in `liveChallengeServerSweep.test.mjs`. The spine's
own CI (`e8a51b19`, run 48714136782) fails the same six, and the seventh ("a Next Round that lands after…") failed once on the spine
too; `functions/` and `tests/integration/` are untouched here. The cause is the test's clock fake. The lead
reports it fixed in the export lane, coming in a later merge.

The gates on the applied head are in the lane's status file.
