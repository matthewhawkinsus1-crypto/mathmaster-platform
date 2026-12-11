# Numbers on the older graphs: the phone fix, before and after (11 December 2026)

On 11 December at 12:28 UTC you approved this fix for three question types ("I approve all of your recommendations",
answering a question that named it), together with fixes A, B and C
([the graph fixes page](../owner-review-2026-12-11-graphs/index.md)). As agreed, it was built and measured before going
in. This page shows the result. The fix also reaches three more question types, shown separately below, and **it is not
merged until you answer for those three**. It is on the accessibility lane only, as its own commit, and reaches
teachers and students only when that branch is released.

The pictures come from the test copy of MathMaster. No real student or teacher appears in them.

## What changes

The older graph picture draws its axis numbers after every plotted line, curve and segment, each on a thin edge of
the graph's own background colour. This is the same edge fix A gave the newer graphs. Points and arrowheads stay on
top. Nothing moves, and no number changes size or colour.

You asked for three question types: **Multiple answers**, the older **Graphing** question and **Graph story**. The
older graph picture is one shared part, so the same change also reaches the three other question types it draws:
**Context interpretation**, **Graph comparison** and **Graph and scenario match**. Those three are shown separately
below, and **they need your own yes or no** before this goes further. Making the change for three types only would
mean two drawing orders in one part, which is worse code, so the choice is the whole change or none of it.

![Enlarged, before and after: the older Graphing question on a phone, its "-8", "8", "20" and "-30"](zoom-phone-graphing.png)

Enlarged: the older Graphing question on a phone. Before (left), the grid lines and the graph's border run into
"-8", "8", "20" and "-30". After (right), each stops just short of the number.

## Numbers with a line touching their digits

This counts every number where any line (a plotted line, a grid line, an axis or the border) is on the digits, shows
through them, or touches them within one pixel. Laptop is 1366×768 and phone 390×844, in the light theme.

### The three question types you approved

| Question type | Numbers measured | Before: laptop | Before: phone | After: laptop | After: phone |
| --- | --- | --- | --- | --- | --- |
| Multiple answers | 26 | 10 | 4 | **0** | **0** |
| Graphing (older) | 32 | 13 | 6 | **0** | **0** |
| Graph story | 32 | 7 | 3 | **0** | **0** |

All three reach **none**.

### The three other question types the change reaches (your yes or no)

| Question type | Numbers measured | Before: laptop | Before: phone | After: laptop | After: phone |
| --- | --- | --- | --- | --- | --- |
| Context interpretation | 30 | 0 | 0 | 0 | 0 |
| Graph comparison | 56 | 0 | 0 | 0 | 0 |
| Graph and scenario match | 49 | 1 | 0 | 1 | 0 |

- **What changes for them:** nothing moves. Their numbers get the same thin edge in the graph's background colour,
  so a grid line or plotted line that comes close stops just short of a digit. No number in these three had a line
  touching it to begin with, so for them the change does no measurable harm or good.
- **Graph and scenario match:** the one reading is the axis letter "y" (not a number) on a laptop. It is the same
  before and after. That question still needs **a person to look**, as listed on the graph fixes page, and is not
  marked done.

A stricter count, "digits painted over by something drawn on top of them", is also 0 after, for all six question
types, apart from that same "y".

## What does not change

All 47 question types were measured, on a laptop and on a phone (45 graphs in all), before and after:

- **Every line, point, shading and arrowhead** is in the same place with the same shape and colour: 45 of 45 identical.
- **Every number and label** is in the same place: 45 of 45 identical.
- **Every place a student can click or tap** is in the same place: 45 of 45 identical.
- **The pictures with all text hidden** are identical pixel for pixel on 44 of 45. On the last, Graph story on a phone,
  the arrowhead at the end of the plotted line differs on 19 pixels of its smoothed edge. Each differs by at most 18
  of 765 in colour, which cannot be seen. The arrowhead's shape and place are identical, and the difference is the
  same on every run. It most likely comes from the browser smoothing the rotated arrowhead slightly differently once
  the numbers are drawn later.
- **Grading:** no grader reads this file.
- **First load:** the first-load content of sign-in, Student Home and Teacher Home is identical before and after,
  byte for byte, once file-name fingerprints are masked (commit id pinned). The sizes move by −1, −20 and −28 bytes,
  from file names alone. All are within the budget and the baseline is not raised.
- **Theme colours audit:** passes, with no new colour written.

## The pictures

Each question type's first graph, before and after, at laptop and phone size, light and dark theme:
`pictures/<question type>-<laptop|phone>-<light|dark>-<before|after>.png`.

**The three you approved:**

| Question type | Phone, light | Laptop, light |
| --- | --- | --- |
| Multiple answers | [before](pictures/multiAnswer-legacy-phone-light-before.png) · [after](pictures/multiAnswer-legacy-phone-light-after.png) | [before](pictures/multiAnswer-legacy-laptop-light-before.png) · [after](pictures/multiAnswer-legacy-laptop-light-after.png) |
| Graphing (older) | [before](pictures/graphing-legacy-phone-light-before.png) · [after](pictures/graphing-legacy-phone-light-after.png) | [before](pictures/graphing-legacy-laptop-light-before.png) · [after](pictures/graphing-legacy-laptop-light-after.png) |
| Graph story | [before](pictures/graphStory-legacy-phone-light-before.png) · [after](pictures/graphStory-legacy-phone-light-after.png) | [before](pictures/graphStory-legacy-laptop-light-before.png) · [after](pictures/graphStory-legacy-laptop-light-after.png) |

**The three other question types the change reaches:**

| Question type | Phone, light | Laptop, light |
| --- | --- | --- |
| Context interpretation | [before](pictures/contextInterpretation-legacy-phone-light-before.png) · [after](pictures/contextInterpretation-legacy-phone-light-after.png) | [before](pictures/contextInterpretation-legacy-laptop-light-before.png) · [after](pictures/contextInterpretation-legacy-laptop-light-after.png) |
| Graph comparison | [before](pictures/graphComparison-legacy-phone-light-before.png) · [after](pictures/graphComparison-legacy-phone-light-after.png) | [before](pictures/graphComparison-legacy-laptop-light-before.png) · [after](pictures/graphComparison-legacy-laptop-light-after.png) |
| Graph and scenario match | [before](pictures/graphScenarioMatch-legacy-phone-light-before.png) · [after](pictures/graphScenarioMatch-legacy-phone-light-after.png) | [before](pictures/graphScenarioMatch-legacy-laptop-light-before.png) · [after](pictures/graphScenarioMatch-legacy-laptop-light-after.png) |

The dark-theme pictures are beside them, with `dark` in place of `light`.

## For the engineer

One commit, `src/GraphDisplay.jsx` only. The two blocks of axis numbers move from just after the axis lines to just
after the plotted lines, curves, vertical lines and segments, and before the endpoints and points. Each `<text>` gets
`style={AXIS_NUMBER_EDGE}` (stroke `var(--mm-graph-bg)`, width 3, round joins, `paint-order: stroke`). Positions,
sizes and fills are unchanged.

How it was measured (scripts in the lane's scratch area, run against the test copy):

- Shapes, number boxes and click targets: every SVG element's attributes and box, every `<text>` box, and every
  interactive element's box, for all 94 scenes (47 question types × 2 sizes).
- "Touching": for each number, a picture of the whole graph is compared with a picture of the number alone. It
  counts pixels on the digits or within 1 pixel of them that differ by more than 40 (sum of red, green and blue
  differences); 3 or more counts.
- "Painted over": the same, on the digits only.

Gates: in the lane's status file.
