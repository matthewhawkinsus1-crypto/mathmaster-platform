# Numbers on graphs: which ones a line really crosses (11 December 2026)

This is the listing the owner approved on 11 December (item 2 of the student review page): for each of the 16 question
types the contrast review flagged, whether a number on its graph is really crossed by a line, which part of
MathMaster draws it, and the smallest fix. Each fix came back to the owner as a before-and-after picture
([the graph fixes page](../owner-review-2026-12-11-graphs/index.md)); A, B and C were approved on 11 December at
12:28 UTC and are made on the accessibility work branch. (Written before then: "Nothing on any graph has been changed.")

## How it was measured

The contrast review flagged 39 readings in the light theme and 90 in the dark theme on these graphs. It reads the
darkest and lightest pixel in a number's whole box, so a line that passes through the empty part of the box counts
even if it never touches the digits. To find the real cases, each number on each graph (laptop 1366×768 and phone
390×844, light theme) was photographed twice: once with only that number drawn (its ink), and once with everything
except that number (the lines). A number counts as **crossed** when at least 3 of its ink's pixels have a line under
or over them that is too dark to read the number against (under 3 to 1). Faint grid lines do not count. Bars pinned to
the screen (the work bar at the bottom) were hidden for this, because they sit over a graph only at one scroll position.

The pictures are of the laptop size: the light one marks each crossed number with an orange box; the dark one is the
same graph in the dark theme (crossings are the same, the colours differ).

## The listing

| Question type | Numbers | Crossed | Which ones | Drawn by | Smallest fix |
| --- | --- | --- | --- | --- | --- |
| Data Modeling Lab | 38 | 1 (phone only) | "-1", a plotted line drawn over it | `tools/shared/CoordinatePlane.jsx` | A |
| Inverse and Composition Lab | 48 | 2 | the word "swapped" (a label, both sizes) | `CoordinatePlane.jsx` | A |
| Systems Workspace | 24 | **0** | — | `CoordinatePlane.jsx` | none needed |
| Parabola Geometry Lab | 28 | 5 | "0" (the curve over it), "vertex" on the x-axis, "latus rectum" on the curve | `CoordinatePlane.jsx` | A, and move the two labels off their lines |
| Exponential and Log Bridge | 28 | **0** | — | `CoordinatePlane.jsx` | none needed |
| Transformations Lab | 44 | 4 | "-6" on the y-axis; the labels "S1" and "S2" on their segment | `CoordinatePlane.jsx` (labels by `TransformationsLab.jsx`) | A, and move "S1"/"S2" off the segment |
| Function Investigation (new) | 36 | 2 | "4", the curve drawn over it | `CoordinatePlane.jsx` | A |
| Polynomial Workshop | 30 | **0** | — | `CoordinatePlane.jsx` | none needed |
| Multiple answers (graph) | 26 | 5 | "0" and, on a phone, "-6", "6", "40" | `GraphDisplay.jsx` | B |
| Graphing question | 32 | 6 | "0" (the axis drawn over it); on a phone "-8", "8", "-30", "20" | `InteractiveGraphWorkspace.jsx` | C |
| Function graph builder | 20 | 2 | "0"; on a phone "8" | `InteractiveGraphWorkspace.jsx` | C |
| Function investigation | 17 | 1 | "0" | `InteractiveGraphWorkspace.jsx` | C |
| Graph analysis | 13 | 1 | "0" | `InteractiveGraphWorkspace.jsx` | C |
| Graph story | 32 | 3 | "0" (the axis drawn over it); on a phone "8" | `GraphStory.jsx` | D |
| Context interpretation | 30 | 1 | "0" | `GraphDisplay.jsx` (through `PointMeaningBuilder.jsx`) | B |
| Graph and scenario match | 48 | **not settled** | readings on the small graphs in the scrolling graph bank, mostly on a phone; see below | `GraphDisplay.jsx` | B, after a person looks |

**In short:** three graphs have no crossed number. In eight, the main case is the "0" where the axes cross, with an
axis or a curve drawn on top of it. Four carry a label (not a number) sitting on its own line. One (Graph and scenario
match) needs a person to look, because its small graphs sit in a box that scrolls by itself and the photographs of
numbers in it are not reliable: some numbers measured as wholly covered, which a look at the screen does not bear out.

## The fixes, by what draws the graph

- **A. `src/tools/shared/CoordinatePlane.jsx`** (eight tools). The axes are drawn first, but curves and points are drawn
  after the numbers, so a curve passes over a number. Draw the tick numbers after the curves, with a thin edge in the
  board's colour around each, so a curve stops just short of a number instead of crossing it. One change covers all
  eight tools; labels that sit on their own line ("vertex", "latus rectum", "S1", "S2", "swapped") are moved a few
  pixels in the tool that places them.
- **B. `src/GraphDisplay.jsx`** (Multiple answers, Context interpretation, Graph and scenario match). Axes first, then
  numbers; the "0" sits on the axis and a plotted line is drawn over it. Move the "0" off the axis (as
  `InteractiveGraphWorkspace` already does for the y-axis "0") and draw the numbers after the plotted lines.
- **C. `src/InteractiveGraphWorkspace.jsx`** (four legacy question types). The tick numbers are drawn, then both axes
  on top of them; the y-axis already leaves out its "0", the x-axis does not. Draw the axes before the numbers and
  leave out, or move, the x-axis "0".
- **D. `src/GraphStory.jsx`.** The tick numbers are drawn before the axes. Same as C.

What it would cost: in each graph touched, the "0" moves a few pixels off the axis and curves stop just short of
numbers. The graphs load only with a question, so nothing is added to the first load of any page.

## The pictures

| Question type | Light, crossed numbers boxed | Dark |
| --- | --- | --- |
| Data Modeling Lab | ![](graphs/dataModelingLab-light.png) | ![](graphs/dataModelingLab-dark.png) |
| Inverse and Composition Lab | ![](graphs/inverseCompositionLab-light.png) | ![](graphs/inverseCompositionLab-dark.png) |
| Systems Workspace | ![](graphs/systemsWorkspace-light.png) | ![](graphs/systemsWorkspace-dark.png) |
| Parabola Geometry Lab | ![](graphs/parabolaGeometryLab-light.png) | ![](graphs/parabolaGeometryLab-dark.png) |
| Exponential and Log Bridge | ![](graphs/exponentialLogBridge-light.png) | ![](graphs/exponentialLogBridge-dark.png) |
| Transformations Lab | ![](graphs/transformationsLab-light.png) | ![](graphs/transformationsLab-dark.png) |
| Function Investigation (new) | ![](graphs/functionInvestigation2-light.png) | ![](graphs/functionInvestigation2-dark.png) |
| Polynomial Workshop | ![](graphs/polynomialWorkshop-light.png) | ![](graphs/polynomialWorkshop-dark.png) |
| Multiple answers (graph) | ![](graphs/multiAnswer-legacy-light.png) | ![](graphs/multiAnswer-legacy-dark.png) |
| Graphing question | ![](graphs/graphing-legacy-light.png) | ![](graphs/graphing-legacy-dark.png) |
| Function graph builder | ![](graphs/functionGraph-legacy-light.png) | ![](graphs/functionGraph-legacy-dark.png) |
| Function investigation | ![](graphs/functionInvestigation-legacy-light.png) | ![](graphs/functionInvestigation-legacy-dark.png) |
| Graph analysis | ![](graphs/graphAnalysis-legacy-light.png) | ![](graphs/graphAnalysis-legacy-dark.png) |
| Graph story | ![](graphs/graphStory-legacy-light.png) | ![](graphs/graphStory-legacy-dark.png) |
| Context interpretation | ![](graphs/contextInterpretation-legacy-light.png) | ![](graphs/contextInterpretation-legacy-dark.png) |
| Graph and scenario match (the whole question) | ![](graphs/graphScenarioMatch-legacy-light.png) | ![](graphs/graphScenarioMatch-legacy-dark.png) |

Phone-only crossings are listed in the table and not boxed in the pictures.

## Recommendation

Bring fixes A and C first: between them they cover nine of the thirteen question types with a crossing, each with one
change in one shared file. Then B and D. Graph and scenario match after a person has looked at it on a phone.
