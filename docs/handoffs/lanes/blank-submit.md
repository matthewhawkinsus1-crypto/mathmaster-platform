# Lane: blank submit

Branch `claude/lane-blank-submit`, base `53cb8403cfd7`.

## Part (a): what happens today when Submit is pressed with nothing entered

How it was checked: 151 question scenes in the real question frame at 1366 x 768 as an exit
ticket (Submit read, pressed, and Enter pressed in the first empty box); the captured work of
every scene that sent something was then run through the server's own ingestion and Path grading
code; and one tool (inverse and composition) was driven through the whole app with the harness's
server ingestion on.

### Both faults are real

- **Fault 1, whole app:** the button reads "Submit — your only try" and is live. One press on the
  untouched exit ticket: receipt `accepted`, record `expired`, 1 try, 0%, marked by the server.
  The question closes with "Incorrect" and "That was your only try."
- **Fault 2, whole app:** a restriction question with the number box left empty and the wrong side
  chosen says "The arithmetic is right, but the domain restriction is not." The mark (0%) is right.

### Where it differs from the report

- **17 tools, not 14.** Also live when untouched: Transformations (match view, whose graph opens on
  a default), Representation Bridge (the linear board; the multiple representations board asks
  "parts are still empty" first, then offers "Submit anyway"), and the Systems Workspace
  inequality builder.
- **One blank earns marks.** Step Algebra's "rewrite this line" screen, submitted untouched, is
  recorded as **75% credit** and the try is spent.
- **Enter in an empty box sends nothing** in any scene that has a box. The stray press that costs a
  try is Enter, Space or a click on the Submit button itself.

### The 27 tools

"Live" means pressing it sent an attempt; the server then marked it wrong and counted the try.

| Tool | Submit when untouched | What is sent |
| --- | --- | --- |
| complexPlaneLab | live | empty boxes |
| exponentialLogBridge | live | empty boxes |
| functionInvestigation2 | live | empty boxes or choices |
| functionOperationsLab | live | empty boxes |
| intervalNumberLine | live | no intervals, empty boxes |
| inverseCompositionLab | live | empty boxes and the given `x`; the derivation view sends the opening equation, 0 steps |
| parabolaGeometryLab | live | empty boxes |
| polynomialWorkshop | live | empty boxes; two views add a `choicesOpenUnanswered` flag |
| regressionCalculator | live | empty table, no run, no choices |
| relationMapping | live | no points, arrows or text |
| representationBridge | live (linear); asks first (multiple representations) | empty boxes |
| representationMatch | live (context view); grey (graph view) | empty choices |
| sequenceExplorer | live | empty boxes, no points |
| signSolutionAnalyzer | live | nothing selected |
| stepAlgebra2 | live | 0 steps; the rewrite view sends the opening equation and scores 75% |
| systemsWorkspace | live (inequality builder); grey or no button in the other views | empty build with counters at 0 |
| transformationsLab | live (match); grey (identify) | the default graph, a = 1, h = 0, k = 0 |
| constraintFunctionBuilder, dataModelingLab, expressionMeaning, graphing2, linearTableWorkbench, matrixLab, openSortBoard, radicalWorkshop, responseFormats | grey | nothing |
| solutionReview2 | no Submit | nothing |

Not run, read only: other views of these tools that have no scene (Transformations point map,
describe and anchor, for example) also have no check on their button.

### Other answer types

Typed answers, tables, several-part answers, choices, ordered pairs, fractions, number lines, graph
questions, multi-step questions and the STAAR formats all keep Submit grey until complete. One
exception: a graph analysis question whose authored parts the screen cannot read opens as already
complete and can be sent blank. It was seen in a test scene, not in a lesson.

### The server, by activity

| Activity | Blank tool work | Blank typed answer |
| --- | --- | --- |
| Assignment, Practice, Warm-Up, exit ticket | accepted, marked wrong, try counted, grade written | not sent by today's app; from another client the device's own record is accepted, so a try can be counted |
| Deadline | never turned in: only complete work is | same |
| My Math Path | counted and wrong for number line, mapping, regression, data modeling, function graph, several-part and the ordered-pair system; refused with no try for algebra, step algebra, systems workspace, graphing | counted and wrong |
| Corrections | same grader as the Path, so the same tools spend one of the three tries | counted and wrong |
| Live Challenge | same grader as the Path: the round is locked as answered wrong. The end-of-round send skips empty work | the lock button is grey until answered |
| Recovery Practice | recorded incorrect and the item is used up | refused, not recorded |

My Math Path, Corrections, Live Challenge and Recovery were read and run at the grading function,
not yet through their callables.

### What a secure Test does today (nothing here is changed)

- The student moves freely. "Save answer" and the automatic save keep a draft; no try is spent.
- At the end, or when time runs out, each item is graded once from its draft. No work is recorded
  as `unanswered`, score 0, and is not mastery evidence.
- "No work" is a general reading, not a per-tool one. A number or yes/no setting that a tool opens
  with counts as work, so an untouched data modeling lab is recorded as **answered and wrong**
  instead of unanswered. The score is 0 either way; the answered count and the mastery evidence differ.

The ordered-pair system grader also reads two blank boxes as (0, 0), so a blank sent to it would be
**correct** on a question whose answer is the origin. Today's screen keeps Submit grey there.

**Question for the lead:** should a Test use the same per-tool rule for "unanswered"? This lane
leaves it alone until answered.

## Polish notes

Raised only.

- Exit ticket: after a miss the page says "Exit ticket (DOL) complete ✓ section milestone" directly
  under "That was your only try."
- After a miss in class, a closed tool's button changes from "Submit" to the tool's own words
  ("Check function reasoning"), greyed.
- After a miss the inverse lab shows "Not yet" with the same sentence twice (the second copy may be
  for screen readers; not checked).
