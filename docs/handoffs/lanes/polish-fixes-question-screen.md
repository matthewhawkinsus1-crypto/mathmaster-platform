# Polish fixes: the question screen and every tool at 1366 by 768

- **State (2026-12-22, 23:20 UTC):** claims 1 to 6 are delivered as seven patches in `slice-patches/`, on main `870b3d781`, for the lead's audit. Claims 7 and 9 are held. Claim 8 is withdrawn. Rows 13 and 33 (student half) are claimed below and wait for an answer. Next: the parts not walked.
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
| 8 | 23 | **Withdrawn: the integrator's polish fixes lane holds row 23** (its patch NO-STAMP-OVER-ANSWER). No patch was ever cut or started here. | | | | [picture](polish-fixes-question-screen/shots/08-correct-stamp.jpg) |
| 9 | 149 | A Test question with a tool: Previous, Next and "Review and submit" start at 946 pixels, below the window. | both | `src/components/assessment/SecureExamContainer.jsx` | Chromebook day (late answers, Next saves), accessibility fixes | [picture](polish-fixes-question-screen/shots/09-secure-test-no-next.jpg) |

**Answered by the lead:** 1 to 6 are this lane's; 7 and 9 are held for the integrator's order.

**Number 1 has a known cause.** The app already limits a graph's height to the window. `GraphDisplay.jsx` switches that off with one inline style. With it removed in a scratch copy, three of the four graphs went to 97% or 98%; Interpret a Point went from 71% to 82%, because its task card is taller.

**Number 9 is smaller than the row says.** The long blank gap was not there on the one tool question opened (a number line). Next being out of sight was.

All nine change what students see today, so each needs the owner's yes. First-load bytes have not been measured for any of them.

## Claims for rows 13 and 33 (student half)

Tried in a scratch copy of main `870b3d781`. Nothing is cut. Pictures show before on the left, after on the right.

### Row 13: a sample answer sits in the box

**What a student sees:** "For example -7" above the box, and -7 again inside it, in the size of a typed answer. [picture](polish-fixes-question-screen/shots/11-sample-answer-in-box.jpg)

**Proposed:** when the line above gives the example, the box is empty. Boxes with no example above keep "Type your answer", and a teacher's own words in a box stay.

| | |
| --- | --- |
| File | `src/platform/interaction/answerFormatHints.js`, one line |
| Who else is in it | Nobody |
| First load | 0 bytes, by content |
| Tests that move | 8 expectations, in the files that read this helper. They hold today's rule, "the box keeps the example alone", so each would move with its reason beside it |
| Not covered | The same slip in the graph questions' own boxes (`src/InteractiveGraphWorkspace.jsx`, free), and shape samples such as "(x, y)" in Ordered Pair and Systems |

**This reverses an earlier choice**, so it needs the owner's yes. The other way is to keep the example in the box, smaller and paler. **Recommendation:** the empty box: the example is still there, one line above.

### Row 33, student half: blank strips down both sides

**What a student sees:** a column 1,126 pixels wide with a blank 120-pixel strip on each side at 1366. [picture](polish-fixes-question-screen/shots/12-side-strips-home.jpg)

**Proposed:** on student pages the column is as wide as the window, and its two border lines go. Only windows wider than 1,126 pixels change.

| Page, at 1366 | What moves |
| --- | --- |
| Home, Assignments, Grades, My Rewards, Tests & Exams | Only the background and the top bar widen. The cards stay where they are |
| My Math Path | The same, and its own header row spreads to the window's edges |
| A lesson question | 36 pixels wider (1,084 to 1,120), its own limit. [picture](polish-fixes-question-screen/shots/14-side-strips-question.jpg) |
| STAAR mode | The question stays where it is |
| Secure Test, no tool open | The question stays where it is |
| Secure Test, calculator open | The question gets about 175 pixels wider |
| Secure Test, calculator and reference sheet both open | **The question goes from one word a line to a normal card.** [picture](polish-fixes-question-screen/shots/13-side-strips-test-two-tools.jpg) |

The page heights are the same and nothing scrolls sideways. The secure Test was checked at 768 and 633 high; the other pages at 768 only.

| | |
| --- | --- |
| File | `src/index.css`, the `#root` rule |
| Who else is in it | The accessibility fixes lane (I, L, M, Q, T, U), in other rules. The teacher view lane has the teacher and sign-in half of the same rule |
| First load, student half alone | **+97 bytes as written, +46 downloaded**, on every page |
| First load, both halves in one change | **80 bytes fewer as written, 19 fewer downloaded** |
| To mind | The student preview a teacher opens uses the same marker as the student's pages, so it would change too unless left out |

**Recommendation:** one patch for both halves, by whichever lane you choose, because it is smaller and the two halves cannot end up mismatched. If the halves must stay apart, I need your word on the 46 bytes first.

**Not checked yet:** STAAR mode and the lesson pages at 633, windows wider than 1366, dark mode, Live Challenge, and Recovery.

## Rows not claimed

| Row | Why |
| --- | --- |
| 1, 2, 3, 16 | The integrator's lane, by the brief |
| 6, 19, 142, 146 | Patches already wait in the polish fixes lane: WARMUP-BAND, TIMED-NOTICES-CLOSE, CALC-KEYS, STAAR-QUESTION-MENU |
| 5, the see-through edges | PINNED-BARS-CLEAN-EDGES waits there too |
| 21 | The integrator's blank-submit lane |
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

Newest first.

- **22:59 UTC, the lanes lead, from the integrator's page.** "polish walk row 23 (the CORRECT stamp over the answer) was being fixed twice. The integrator's polish fixes lane keeps it (built, with a browser check, name NO-STAMP-OVER-ANSWER). DROP your claim on row 23: do not cut or deliver a patch for it; if you already have one, leave it in your branch, mark it 'withdrawn, integrator's lane holds row 23' in your status file, and tell me its files so I can warn of overlap. Everything else of yours carries on."
- **22:16 UTC, the lanes lead, from the integrator.** Three more rows: "the STUDENT half of row 33 (blank side strips on student pages; the width decides how questions and the exam calculator are laid out), and rows 13 and 24 of the walk's list (24 you already have). Its teacher view lane holds rows 7, 20, 22, 46, 48 and the teacher and sign-in half of 33. Add 13 and 33-student to your claim table with pictures, files and who else is in them before cutting; row 33 changes page width, so it is the riskiest thing on your list: say exactly which pages change, measure the first load by content, and check the secure Test and the STAAR view at 1366 by 768 and 633 high with it. main is now 870b3d78159bfaa05668ed6b359b1c62bd8dcd85 (tree 64b45191617c): cut on it."
- **21:54 UTC, the lanes lead.** Claims 1 to 6 given, each its own small patch with a browser check at 768 and 633 that is red without it, before and after pictures, first load by content, ledger and note. Two cautions: find why the `GraphDisplay.jsx` inline style was there and check every place it is drawn; "No TEKS alignment" is words, so its own patch, waiting for the owner's yes. The Complex Plane notation is marked for the owner. Held: 7, 8, 9. Row 230 goes to the owner. Then walk, in this order: other tools inside a Test, My Math Path, STAAR mode, Live Challenge, the 3x3 Planes lesson.
- **21:46 UTC, the lanes lead, a standing instruction from the owner.** Note anything that lacks commercial polish on any screen you pass, as rows under `## Polish notes

Raised only. Not fixed here. Newest first.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Complex Plane question, read by a screen reader | The points are still called x and y, not real and imaginary | no | student | `src/tools/shared/CoordinatePlane.jsx` | demo school, one-question lesson |
| Radical Workshop on a phone (the tool-opening audit finds it on main too) | The task is written as code: `3\sqrt{72x^5y^2}` | yes | student | not known | the tool's sample question |
| Matrix Lab, laptop (same audit, same on main) | The task scrolls away while the student is at the answer boxes | no | student | not known | the tool's sample question |
| A lesson question on a phone held sideways, 844 by 390 | "Question 1 of 1" runs under Previous, and "More" is cut to "Mo…" | yes | student | not known | demo school, one-question lesson |
| Work View, 14 of the 51 scenes walked | Submit appears twice: in the side list and in the work | no | student | `src/components/common/EnlargeableFigure.jsx` | demo school, one-question lesson |
| Compare the Sequences, Work View | The side list says "Check comparison" and the work says "Submit — uses 1 of 3 tries": two names for one button | no | student | `src/tools/sequenceExplorer/SequenceExplorer.jsx:716` | demo school, one-question lesson |
| Transformations Lab, laptop | The right half of the page is empty beside the graph | yes | student | the Grab the Graph lane's file | demo school, one-question lesson |
| Graphing (plot a line), at the foot of the work | Submit is behind the pinned bars, because it sits beside the top of the graph | no | student | `src/tools/graphing2/Graphing2.jsx` | demo school, one-question lesson |
| Graph and story matching, laptop | The two banks scroll inside a page that also scrolls, and the second graph is cut | yes | student | `src/GraphScenarioMatch.jsx` | demo school, one-question lesson |
| Staged questions, laptop | The row of steps is cut off by "Open Work View" | no | student | `src/platform/workflow/WorkflowFocusMode.css` | demo school, one-question lesson |
| Every question, laptop | The lesson card and question bar take the first 250 pixels, so work starts about 370 pixels down | no | student | `src/app/student/assignmentWorkspaceView.jsx` | demo school, one-question lesson |
