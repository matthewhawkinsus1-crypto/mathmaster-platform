# Polish fixes: the question screen and every tool at 1366 by 768

- **State (2026-12-22):** step 1 is done: the walk, and the claim below. No product file is changed and no patch is cut. Waiting for the lanes lead's answer.
- **Main walked:** `3c11bfcef`.

## The main result

**On all 51 scenes the end of the work can be scrolled clear of the tool bar.** Submit can be reached in 47. The other four show no Submit when they open: a step-by-step equation, two algebraic systems, and the three planes.

What still goes wrong is narrower than row 5 says: some graphs do not fit in a Chromebook window, one tool's Submit is off the screen while the student works, and on staged questions the pinned cards leave no room for the work.

## The claim

"Free" means no patch or branch changed since 21 December touches the file. That check read every `lane-*` and `pr-*` branch, and leaves out lanes that only sit on an older main.

| No. | List 1 row | What a student sees | Size | Fix would touch | Who else is in it | Picture |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | added by the walk | A graph cannot be seen whole at any scroll position. Best case: 71% of it in Interpret a Point, 85% in Graphing Lines, Graph Story and Complete Each Part. | 633 only; whole at 768 | `src/GraphDisplay.jsx` | free | [picture](polish-fixes-question-screen/shots/01-graph-cut-633.jpg) |
| 2 | 24 | An empty pale square under "Literal Equations", when the question has no formula of its own. | both | `src/LiteralGrader.jsx` | free | [picture](polish-fixes-question-screen/shots/02-empty-square.jpg) |
| 3 | 39 | Complex Plane: "Multiply by i^1", "3 + 1i", axes named x and y. | both | `src/tools/complexPlane/ComplexPlaneLab.jsx` | free | [picture](polish-fixes-question-screen/shots/03-complex-plane.jpg) |
| 4 | 84 (noticeable) | Function Operations: "Enter an express" cut off in the boxes, and the fourth card alone beside a wide blank. | both | `src/tools/functionOperations/FunctionOperationsLab.jsx` | free | [picture](polish-fixes-question-screen/shots/04-function-operations.jpg) |
| 5 | added by the walk | Compare the Sequences: Submit is at the top right. At the foot of the plotting work it is behind the pinned bars, with an empty card where a student would look for it. | 768 | `src/tools/sequenceExplorer/SequenceExplorer.jsx` | free | [picture](polish-fixes-question-screen/shots/05-sequence-submit-gone.jpg) |
| 6 | added by the walk | Modeling Lab: Submit is about 500 pixels below the window, and Work View has no Submit in its side list, as most tools do. The student is also told "No TEKS alignment". | both | `src/components/labs/InteractiveModelingLabPlayer.jsx` | free | [picture](polish-fixes-question-screen/shots/06-modeling-lab.jpg) |
| 7 | 5, what is left of it | A staged question opens with none of the work showing: the lesson card, question bar, task and "Current question" fill the window down to the tool bar. Scrolled, about 190 to 280 pixels are left. | 633 | `src/App.css` | accessibility fixes (J, M, O, T); polish fixes (WARMUP-BAND, PINNED-BARS) | [picture](polish-fixes-question-screen/shots/07-no-room-for-work-633.jpg) |
| 8 | 23 | A large CORRECT and tick drawn across the student's own answer, with "Correct" and "Correct! This question is complete." as well. | 768 | `src/QuestionEngine.jsx`, near line 4211 | solver, blank-submit, accessibility fixes, moving explanations, polish fixes and others | [picture](polish-fixes-question-screen/shots/08-correct-stamp.jpg) |
| 9 | 149 | A Test question with a tool: Previous, Next and "Review and submit" start at 946 pixels, below the window. | both | `src/components/assessment/SecureExamContainer.jsx` | Chromebook day (late answers, Next saves), accessibility fixes | [picture](polish-fixes-question-screen/shots/09-secure-test-no-next.jpg) |

**Recommendation:** give this lane 1 to 6 now. Hold 7, 8 and 9 until you say whose patch goes first.

**Number 1 has a known cause.** The app already limits a graph's height to the window. `GraphDisplay.jsx` switches that off with one inline style. With it removed in a scratch copy, three of the four graphs went to 97% or 98%; Interpret a Point went from 71% to 82%, because its task card is taller.

**Number 9 is smaller than the row says.** The long blank gap was not there on the one tool question opened (a number line). Next being out of sight was.

All nine change what students see today, so each needs the owner's yes. First-load bytes have not been measured for any of them.

## Rows not claimed

| Row | Why |
| --- | --- |
| 1, 2, 3, 16 | The integrator's lane, by the brief |
| 6, 19, 142, 146 | Patches already wait in the polish fixes lane: WARMUP-BAND, TIMED-NOTICES-CLOSE, CALC-KEYS, STAAR-QUESTION-MENU |
| 5, the see-through edges | PINNED-BARS-CLEAN-EDGES waits there too |
| 21 | The integrator's blank-submit lane |
| 13 | The sample answer in the box is still there on several kinds of question, such as ordered pairs. It is in the shared answer box and in question data, and the solver lane has raised it. Not claimed without your word |
| 40, 242 | Marking, not the screen |
| 166, 231, 232, 233 | Pop-ups, Spotlight, closed Warm-Up words and offline words: under `src/app/student`, or already with the Chromebook day lane. Not re-checked |
| 226 | The accessibility lane's STAAR colours |
| 230 | Seen: the graph is white in dark mode. The code marks it as deliberate, so it is a question below |

## Question for the owner

**In dark mode the Function Investigation graph stays white, on purpose, like graph paper. Keep it, or darken it like the other graphs?** Recommendation: darken it, so the tools match. Its drawing colours would need checking too. [picture](polish-fixes-question-screen/shots/10-dark-graph.jpg)

## How it was walked

- **The page:** the real app on a made-up school held in the browser's memory. Signed in as a made-up student, Home, then the lesson's button, then Classwork question 1. Nothing live was read or changed.
- **The questions:** each tool's own sample question, put into the lesson by a change in a scratch copy only. Real lessons can have longer directions, which leaves less room.
- **The scenes:** 26 tools, 20 older question types, and five more Systems Workspace modes: 51.
- **The sizes:** 1366 by 768, and an inner height of 633, which is about what Chrome's and ChromeOS's bars leave. No touch.
- **What was looked at:** every scene at the top at both sizes, at the foot at 768, and in Work View at both sizes. Graph heights were measured again on 13 scenes by scrolling to the best place.
- **With the waiting patches:** the ordinary walk was run again with COMBINED-FOURTEEN applied. The layout was the same, with 6 pixels less room for the work.
- **Also opened:** a secure Test with one tool question, the planes with a Warm-Up open, a correct answer, and Function Investigation in dark mode.
- **No page errors** in any of the 51 scenes, in either walk.

**Not done:** STAAR mode; the real "3×3 Systems: Planes & Elimination" lesson; Live Challenge; My Math Path; other tools inside a secure Test; tools part-way through or after a miss; phones; the new student view. No test suite, lint or build was run, because nothing in the product changed.

The scripts and the measurements are beside the pictures, in `polish-fixes-question-screen/`.

## Verdicts and rulings

None yet.

## Polish notes

Raised only. Not fixed here.

| Where | What |
| --- | --- |
| Work View, 14 of the 51 scenes | Submit appears twice: in the side list and in the work |
| Transformations Lab, laptop | The right half of the page is empty beside the graph (the Grab the Graph lane's file) |
| Graphing (plot a line) | Submit is beside the top of the graph, so it is behind the pinned bars at the foot of the work (the grades 6 to 8 tools lane has a patch in this file) |
| Graph and story matching | The two banks scroll inside a page that also scrolls, and the second graph is cut |
| Staged questions | The row of steps is cut off by "Open Work View" |
| Every question | The lesson card and question bar take the first 250 pixels, so work starts about 370 pixels down |
