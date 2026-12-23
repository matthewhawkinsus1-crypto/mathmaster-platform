# Polish fixes: the question screen and every tool at 1366 by 768

- **HOLD, 13:05 UTC, 23 December: `COMBINED-NINETEEN` (`3a0e226db4b7`) and `ONE-SUBMIT-IN-WORK-VIEW`, row 346 (`1437731fcc47`).** CI's own Stage 4 certification job (`workViewCertification.mjs`), replayed in the closed box, exits 1 on the combined tree at `chromebook`, `laptop` and `tablet-portrait`. On four tools (function builder, equation steps, interval number line, relation mapping) the tool's own Submit, which row 346 hides in Work View, lies past the edge of the window. Row 346 alone fails on the same four; main `c9734b4b6bbe` passes all 26 tools (both at `chromebook`). The button is unseen, so nothing looks wrong, but the check is right and the fault is this lane's: this job had never been run on the patch. The mend and new cuts are being tested. No other red in the nine CI jobs finished; the rest have not run.
- **State (2026-12-23, 06:35 UTC):** `COMBINED-NINETEEN` is delivered for audit: the seven, the Powers panel's z², and eleven more (row 13, the jump after Submit, rows 285, 295, 148, 326, 88, 356, 85, 346 and 229). Every visible change waits for the owner's yes. Row 33's student half is delivered for audit. Next: the twelve checked on main `2e9ff54b9`, a design note on text at 200% with claim 7, the step solver's lost keyboard place, and row 350, a held draft on PLANES-FIT. Row 336 is dropped. Claims 7 and 9 are held.
- **Row 346, found by its own check at 04:25 UTC and mended:** on six kinds of tool the side list's button read "Check graph" or "Check this model" on a press that uses a try, and the first cut hid the tool's own button, the only one that said "Submit" and the cost. Both now say the same. Its earlier hash is void.
- **Main has moved to `e9327740c`.** The cuts on `761c10b81` apply to it as they are.
- **Waiting for the lead's answer:** [the design note on large text](polish-fixes-question-screen/large-text-design.md). Nothing is cut.
- **Main walked:** `3c11bfcef`.
- Browser runs before 01:02 UTC on 23 December had a module swap but no block and no log; from then on every page is opened inside the block-and-log box.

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

## Deliveries

| When | What | Where | State |
| --- | --- | --- | --- |
| 2026-12-22, 23:08 UTC | Seven patches and COMBINED-SEVEN, on main `870b3d781` | `slice-patches/README.md` | **Audit three: TAKE, all seven.** Land COMBINED-SEVEN, once the owner says yes. Full suite on the final tree: 22,107 pass, 0 fail, 2 skipped |
| 2026-12-23, 06:35 UTC | Eleven patches, each alone, and `COMBINED-NINETEEN`, on main `761c10b81` | `slice-patches/README.md` | For audit. **Audit two: ten TAKE, one TAKE WITH CHANGE, made.** Combined, last cut, on main `c9734b4b6`: sha256 `3a0e226db4b7b83f81976d686db31fbc4695dbe55fd9aaf4d0cd9ed63afbab59`, tree `4f392b7ffe3166d7994603def893719998677da4`; what follows ran on the cut before it. Full suite on it: 22,162 run, 22,160 pass, 0 fail, 2 skipped. First load: 0 bytes, for each and for all |
| 2026-12-22 | Row 13, the first two cuts | | Replaced by the row above. Audit three had said TAKE to the first |
| 2026-12-23 | `MODELING-LAB-TEACHER-LINE-CHECK`, a test only, on COMBINED-SEVEN | `slice-patches/README.md` | **Audit three: TAKE** |
| 2026-12-23 | `COMPLEX-PLANE-POWERS-NOTATION`, on COMBINED-SEVEN, to land after it | `slice-patches/README.md` | For audit. Full suite: 22,107 pass, 0 fail, 2 skipped. Waits for the owner's yes |
| 2026-12-23, 08:50 UTC | Row 33, student half: `STUDENT-PAGES-FILL-THE-WINDOW`, on the teacher view lane's `POLISH-33-PAGE-WIDTH` over main `2e9ff54b9` | `slice-patches/README.md` | For audit, cut again with the audit's changes. sha256 `b259d26e7eb0d02d4ff01f7d8443a6cd8ef791a1ec28c6e449e1c13e0434a365`, tree `ee097a6f5bedc820eb18c66f7af8f1a9dbbb2df3`. Full suite 22,166 pass, 0 fail, 2 skipped. First load, this half alone: 0, -27, -27 bytes |

## The parts walked second

At 1366 by 768, on main `870b3d781`. Nothing here is claimed unless the lead says so.

| Part | What was opened | Found |
| --- | --- | --- |
| Tools inside a Test | 12 questions, Test practice sandbox, by Start | In 11 of 12, Next and "Review and submit" are below the window when the question opens (Next at 816 to 1,512). So row 149, claim 9, is general. Step Algebra says "never uses a try" in a Test, which has no tries |
| My Math Path | 18 tools, each in the Path's own question screen on a test page | The same tools show the same faults as in a lesson: Complex Plane, Function Operations, Compare the Sequences. The patches change the same files |
| The real 3×3 Planes lesson | Classwork 1 to 3, Practice 1 to 6 | On a planes question the choices are below the model: when a student reads "What does the model confirm?" the model has gone up behind the task card. Submit is at about 1,235. The exit ticket was closed, so not seen |
| STAAR mode | 5 questions, at the top and at the foot | Submit can be reached on all 5. The task card is pinned about 45 pixels too low, and work shows through the gap above it |
| Live Challenge | The lobby and a multiple-choice round | At 768 the whole round fits. At 633 "Lock In Answer" is below the window. Other question types were refused by my made-up room, so no tool round was seen |

## Claims for the eleven rows

The lanes lead gave these on 2026-12-23. **All eleven were reproduced on main `870b3d781`, and nothing is cut.** Reached as a made-up student in the demo school, a lesson with one question put in place, at 1366 by 768. Rows 285 and 350 were also measured at 633 high. Each one changes what students see, so each needs the owner's yes.

**In reach now, one small patch each**

| Row | What a student sees | Proposed | File | Who else is in it |
| --- | --- | --- | --- | --- |
| 285 | STAAR view: the task card is pinned 99 pixels below the toolbar, and work shows through the gap | Pin it at the top of the scrolling area, which already starts under the toolbar | `src/components/staar/StaarShell.css` | Accessibility review (STAAR-COLOUR-CHOICES), polish fixes (STAAR-QUESTION-MENU), in other rules |
| 336, **dropped: ONLY-THE-CHOSEN-OPTION in another lane does this** | After a wrong choice, the three answers not chosen are outlined in red and the chosen one in blue. [picture](polish-fixes-question-screen/shots/20-red-outlines-and-regression.jpg) | Only the chosen answer is outlined, red or green | `src/MultiAnswerGrader.jsx`, how it is drawn, not how it is marked | This lane's row 13; two answer lanes, in other lines |
| 295 | Mapping diagram: the circles sit half a row too high, so the top one is on the rim and the bottom has a blank. [picture](polish-fixes-question-screen/shots/21-mapping-circles.jpg) | Move them down half a row, with their arrows | `src/tools/relationMapping/RelationMapping.jsx` | BLANK-SUBMIT, in other lines |
| 148 | The regression table: bare browser boxes and a grey button. [picture](polish-fixes-question-screen/shots/20-red-outlines-and-regression.jpg) | The same boxes and button as the rest of the page | `src/components/assessment/LinearRegressionPanel.jsx` | nobody |
| 326 | "Tap a gray point on line 1" when the points are yellow. [picture](polish-fixes-question-screen/shots/24-gray-point.jpg) | "Tap a point on line 1". Two tests hold the old words | `src/platform/assessment/graphingCalculatorPoints.js` | nobody |
| 88 | "Plot the point where x = 2: x = 2". [picture](polish-fixes-question-screen/shots/22-builder-and-point-cards.jpg) | Say "x = 2" once. The help about "Clear Sketch" names a button that comes only after a curve is drawn: read in the code, not seen | `src/InteractiveGraphWorkspace.jsx` | nobody waiting |
| 356 | "Opening Work View…" while any tool loads. [picture](polish-fixes-question-screen/shots/23-opening-and-dark-sample.jpg) | "Loading the tool…". Three browser drivers wait for the old words | `src/QuestionEngine.jsx` | Many lanes, in other lines |

**These need a word from you first**

| Row | What a student sees | What is in the way | Recommendation |
| --- | --- | --- | --- |
| 350 | Three planes: "What does the model confirm?" is 140 pixels below the model. With the choices on the screen at 768, 45 of the model's 384 pixels are left; at 633, none. [picture](polish-fixes-question-screen/shots/19-planes-question-below.jpg) | `src/tools/systemsWorkspace/ThreePlaneWorkspace.jsx` has the integrator's PLANES-FIT waiting | On a laptop, keep the model in view beside the choices. Cut on top of PLANES-FIT, or give it to that lane |
| 346 | Work View: Submit is in the side list and in the work, on 23 of 51 kinds of question; both on the screen together on 16 at 768 and 12 at 633. **MODELING-LAB-SUBMIT-IN-WORK-VIEW makes it 24** | Which one stays is a choice. `src/components/common/WorkViewShell.css`; BLANK-SUBMIT is in `EnlargeableFigure.jsx` beside it | Keep the one in the side list, which is always in view, and hide the tool's own while Work View is open |
| 85 | The "quadratic" builder opens on a flat line, a = 0. [picture](polish-fixes-question-screen/shots/22-builder-and-point-cards.jpg) | On purpose: it must not open on a finished answer. The starting values are in `functions/shared/toolMath/constraintFunctionBuilder/constraintFunctionMath.mjs`, beside grading code, so I stop there | Leave the values. In `src/tools/constraintFunctionBuilder/ConstraintFunctionBuilder.jsx`, draw no line until the student gives a value |
| 229 | Dark mode: the sample in a math box, such as "(x, y)", is as white as a typed answer. Plain text boxes are right. [picture](polish-fixes-question-screen/shots/23-opening-and-dark-sample.jpg) | The rule that causes it is in `src/index.css`, which is in the first load | One declaration for the sample's own paint. I measure it first; if it adds bytes, I bring you the number before cutting |

## Claims for the two graph-match findings

Raised by together-tester two, passed on by the lead. Reproduced on main `870b3d781`, at 1366 by 768 and 633, as a made-up student: Classwork question 1, Transformations Lab, match y = |x| to a = 1, h = 2, k = −1. **Nothing is cut.**

**Neither one stacks on or changes the `GraphDisplay` patch.** This graph is drawn by `CoordinatePlane.jsx`, inside `TransformationsLab.jsx`.

### A. After Submit the page jumps, and the graph leaves the screen

[Before and after Submit](polish-fixes-question-screen/shots/15-graph-match-after-submit.jpg)

| | At 768 | At 633 |
| --- | --- | --- |
| Graph before Submit | 497 to 877, 206 px of it above the tool bar | 497 to 877, 71 px of it |
| Graph after Submit | **−248 to 132, nothing seen** | −383 to −3, nothing seen |

- **Why it jumps:** `src/platform/student/attemptResultsReveal.js` scrolls until the platform's verdict ("Correct! This question is complete.") is in view. That verdict is under the whole tool.
- **The "Transformation bridge" panel is not the cause here.** After Submit the graph's own column is the longer of the two.
- **What fits:** the tool shows its own "Correct" just under the graph. If the page stopped there, about 310 of the graph's 380 pixels would still be in view at 768. This is worked out from the measurements, not tried.

| | |
| --- | --- |
| File | `src/platform/student/attemptResultsReveal.js`, and possibly a mark in the tool. No other lane is in that file |
| Who it changes | Every tool that shows its own verdict, so it needs a check on each |
| To decide first | Phones: this scroll was written because the verdict was off the screen on a phone |

### B. The graph is squashed

[Today, and with equal units](polish-fixes-question-screen/shots/16-graph-match-equal-units.jpg)

| At 768 | Across, for one unit | Up, for one unit | Up as a share of across |
| --- | --- | --- | --- |
| Today | 30.8 px | 20.0 px | **65%** (the tester had 62%) |
| Tried, with equal units on | 29.1 px | 29.5 px | 101% |

- **Why:** the shared plane draws every window in one fixed shape, 560 by 380. It has a setting, `equalUnits`, that this lab does not turn on.
- **The cost:** at 768 the graph grows from 380 to 528 pixels tall, more than the 496 there is between the bars, so its last few pixels are always cut. At 633 it is 393 tall. So this needs a limit from the measured bars, as in the `GraphDisplay` patch.

| | |
| --- | --- |
| File | `src/tools/transformations/TransformationsLab.jsx`, in two places |
| Who else is in it | The Grab the Graph lane, with a patch waiting |

**Recommendation:** B goes to the Grab the Graph lane, since it is one setting in the file they are already changing. A comes to this lane after the new student view's version is settled, because both move the same scroll.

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

**Corrected on 23 December: two rows about the secure Test are gone from this table, with their picture.** They said that at 1366, with a tool open beside the question, row 33 made it wider, and with both tools open turned one word a line into a normal card. That is not what a student sees. My script had added a style to a live page and taken it away again, and the page had not measured itself afresh. The secure Test lane found this: at 1366 the card is 410 pixels wide with both tools open.

What is true: **row 33 cures the Test's squeeze at 1400 px and wider, after a question with a wide tool; at 1366 there is no squeeze.** The cause is fixed by `claude/lane-secure-test-squeeze`, in the Test's own layout.

**The other rows were measured again on 23 December, on the real patch beside main, with no style touched, and they stand.** Home, Assignments, Grades, My Math Path, My Rewards, Tests & Exams, a lesson question and STAAR mode, each at 1366 by 768, 633 high, 1920 by 1080, and in dark mode: 32 before-and-after pairs. No page is taller or shorter, and none scrolls sideways. A question is 36 pixels wider at every size. On the other pages nothing inside the old column moves but the top bar and My Math Path's own header row. [My Math Path at 1920](polish-fixes-question-screen/shots/25-row33-path-1920-real-patch.jpg)

| | |
| --- | --- |
| File | `src/index.css`, the `#root` rule |
| Who else is in it | The accessibility fixes lane (I, L, M, Q, T, U), in other rules. The teacher view lane has the teacher and sign-in half of the same rule |
| First load, student half alone | **+97 bytes as written, +46 downloaded**, on every page |
| First load, both halves in one change | **80 bytes fewer as written, 19 fewer downloaded** |
| To mind | The student preview a teacher opens uses the same marker as the student's pages, so it would change too unless left out |

**Recommendation:** one patch for both halves, by whichever lane you choose, because it is smaller and the two halves cannot end up mismatched. If the halves must stay apart, I need your word on the 46 bytes first.

**The first check, with a style added by script.** The first three rows are proven by the new run above. **The Live Challenge and Recovery rows are not: they have not been measured on the real patch.**

| Page | Sizes | Result |
| --- | --- | --- |
| Home, Grades, My Math Path | 633 high; 1920 by 1080; dark mode | Only the background and header bars widen |
| A lesson question | The same three | 36 pixels wider, never past its 1,120 limit, even at 1920. [picture](polish-fixes-question-screen/shots/17-side-strips-1920.jpg) |
| STAAR mode | 633 high; 1920 by 1080 | The question does not move |
| Live Challenge lobby and a multiple-choice round | Lobby at 768; round at 768 and 633 | The card does not move; the game's background fills the window |
| Recovery question, on a test page | 768 and 633 | The question does not move |

In dark mode the black strips go. [picture](polish-fixes-question-screen/shots/18-side-strips-dark.jpg) At 1920 My Math Path's header row spreads to the window's edges, far from the cards under it. No page grew taller and none scrolls sideways.

**Not checked:** the student preview a teacher opens, Live Challenge rounds with a graph or an algebra tool, and the teacher and sign-in half.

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

## Questions for the owner

**1. Do you say yes to how these nineteen changes look?** Each has a before and an after picture in `slice-patches/README.md`. Recommendation: yes to all. Row 13 needs the most thought, because it reverses an earlier choice: the answer box is now empty where the line above it already gives the example.

**2. In STAAR view, when a student has chosen their own colours, may right and wrong be told by words and marks alone, no longer by green and red?** "✓ Correct" against "× Check this". Recommendation: yes. Today those students cannot read many of the words at all. [picture](../../../slice-patches/pictures/staar-colours-wrong-and-right.jpg)

**3. In dark mode the Function Investigation graph stays white, on purpose, like graph paper. Keep it, or darken it like the other graphs?** Recommendation: darken it, so the tools match. Its drawing colours would need checking too. [picture](polish-fixes-question-screen/shots/10-dark-graph.jpg)

## How it was walked

- **The page:** the real app on a made-up school held in the browser's memory. Signed in as a made-up student, Home, then the lesson's button, then Classwork question 1. Nothing live was read or changed.
- **The questions:** each tool's own sample question, put into the lesson by a change in a scratch copy only. Real lessons can have longer directions, which leaves less room.
- **The scenes:** 26 tools, 20 older question types, and five more Systems Workspace modes: 51.
- **The sizes:** 1366 by 768, and an inner height of 633, which is about what Chrome's and ChromeOS's bars leave. No touch.
- **What was looked at:** every scene at the top at both sizes, at the foot at 768, and in Work View at both sizes. Graph heights were measured again on 13 scenes by scrolling to the best place.
- **With the waiting patches:** the ordinary walk was run again with COMBINED-FOURTEEN applied. The layout was the same, with 6 pixels less room for the work.
- **Also opened:** a secure Test with one tool question, the planes with a Warm-Up open, a correct answer, and Function Investigation in dark mode.
- **No page errors** in any of the 51 scenes, in either walk.

**Not done in this first walk** (the second walk is above): tools part-way through or after a miss; phones; the new student view. No test suite, lint or build was run, because nothing in the product changed.

The scripts and the measurements are beside the pictures, in `polish-fixes-question-screen/`.

## Verdicts and rulings

- **11:46 UTC, the lanes lead, in full:** "Ledger results logged. For the STAAR pair, cut the records-only join now (changes ledger records only; with it ledger:switches and switchLedger.test.mjs exit 0 on both as one, without it exit 1) so the integrator has both routes; it goes to audit with the pair."
  - **Done:** `STAAR-COLOURS-AS-ONE-LEDGER-RECORDS`, sha256 `782fa35d987d79ea676a83cb94dec31fc949536f91e86667b6cd3555223c5570`, tree `0870cd2967b2f799ba66d4cbb15d5285aee1d804`. With it both exit 0. Without it `ledger:switches` exits 1 and `switchLedger.test.mjs` still exits 0.
- **11:40 UTC, the lanes lead, in full:** "(1) "Q253" is not yours: it is the goal-setting lane's; ignore it. (2) Order of work: agreed as you recommend (CI jobs to about 12:50, then the STAAR pair's full list, then the rest). (3) Main's CI: NOT green. Main moved again at 11:21 to 5e709c6d28ac (run 51319766208, pending); the run on c9734b4b6bbe never finished. Cite neither; see my 11:36 note to every lane for what to run on the new base. (4) New from the assignments lane: `npm run ledger:switches` can exit 1 when two stacked patches go into ONE pull request though each passes on its parent. Run ledger:switches on your whole combined tree against main and tell me the exit code."
  - **COMBINED-NINETEEN:** exit 0 against `5e709c6d28ac` and against `c9734b4b6bbe`. **The two STAAR colour patches in one pull request:** exit 1; one after the other, exit 0 each. Written in the patches' README.
- **11:36 UTC, the lanes lead, to every lane:** main moved to `5e709c6d28ac` (#940). Four files differ from `c9734b4b6bbe`. "RULING: do not restart a run that is in progress on c9734b4b6bbe. Finish it and label every result with that base." Then re-apply on the new main, record the tree, and run there the tools tests, CI's plain checks, `switchLedger.test.mjs`, and anything that `functionOperationsMath.mjs` touches. Neither main's CI run is to be cited as green yet.
  - **Applied on `5e709c6d28ac`, with no re-cut needed; the short list there is still to run.** Trees:

    - `ANSWER-BOX-EMPTY-UNDER-EXAMPLE`: `207d772cc05346122041d4d370d76917f77197c2`
    - `BUILDER-OPENS-EMPTY`: `65d9013ad8834ff19838172710a2b57f4f9cbd12`
    - `CALCULATOR-POINT-HINT`: `15a0e7c61c75baef2af4ee292dabbaf5598213b5`
    - `COMBINED-NINETEEN`: `19483697d5606e76b083bd270a5b5f9d2cb19402`
    - `CORRECT-KEEPS-THE-WORK`: `26f0fea2faae76c132474d24c7bd391259f82bd8`
    - `LOADING-THE-TOOL`: `8fa86b3e961d98dd198fbce01a5ebd6df1935fe6`
    - `MAPPING-CIRCLES-IN-THE-OVAL`: `0f52ca0f368ab25dfae39ca4d910eef0974999fe`
    - `MATH-SAMPLE-PALE-IN-DARK`: `187ce70c814db8779916e7d92f6a73756e061a43`
    - `ONE-SUBMIT-IN-WORK-VIEW`: `911ff2845c52562bf1bd7ed6da80eb6384ef599d`
    - `POINT-CARD-SAYS-X-ONCE`: `a96af797a74032a99e33f249120d2c24ee9b50bc`
    - `REGRESSION-TABLE-DRAWN`: `cacc3b5ff507c82cae4fd83f19706414629d373c`
    - `STAAR-TASK-CARD-PINNED`: `7fadc69f938354e9cf1060b8a6e727fd61961103`
    - `STAAR-ANSWER-BOX-COLOURS`: `7107a3b6424fa6087baf082ba885dc38196d5625`
    - `STAAR-EVERY-WORD-COLOURS`: `59cdd32dd75b647038198956dbe00b3b73da77e0`
    - `STAAR-EVERY-WORD-COLOURS` is on top of the answer box one.
- **10:59 UTC, the lanes lead, to every lane cutting on the new main:** keep a switch-ledger record's rows in key order, and run `tests/platform/switchLedger.test.mjs` on each patch alone and combined. **Done:** exit 0 on all twelve.
- **10:19 UTC, the lanes lead, to every lane:** main moved to `c9734b4b6bbe`; cut there, and run `tests/platform`, `tests/tools`, CI's plain checks and CI's browser jobs there. **Done** for COMBINED-NINETEEN and the eleven, except the browser jobs, which run next. The two STAAR colour patches, the step solver patch and the task band patch are cut there too, in scratch, their suites still to run. Row 33 waits: the teacher half, `POLISH-33-PAGE-WIDTH`, no longer applies there, because of a ledger record.
- **10:18 UTC, audit two** (full text on `claude/lane-audit-two` at `ab269d95f`): two of this lane's edited checks were weaker than what they replaced, `studentAccessibleNames` and `comparisonInView`, with the exact change for each. **Done,** as written.
- **10:00 UTC, the lanes lead, on CI's red `figureDescriptions`:** the check's expectation is exactly what row 13 was asked to change, so it may move, on four conditions: named up front with main's own copy's result, at least as strict, broken by the audit itself, and the look covered by the owner's yes. It also asked to tighten `algebra1Module3InequalityLessons`, and called row 85's red a real fault to mend. **Done;** the numbers are in the patches' README. This lane's first try at breaking the new check with a covered line failed for another reason, because the line had also moved; it was done again with something drawn over the line.
- **09:58 UTC, the lanes lead:** "the full suite is more than tests/platform": `tests/tools` and CI's plain checks run on every stack, each exit code named. **Done** on the combined tree.
- **09:57 UTC, audit two** (full text on `claude/lane-audit-two` at `9c29bdaf5`): "All trees match. CONFIRMED, TAKE once the owner says yes: STAAR-TASK-CARD-PINNED 3cbf63317788 and POINT-CARD-SAYS-X-ONCE 2ae343eab437. Your extra line in POINT-CARD is right. COMBINED-NINETEEN a5dd4c57e5d8 and ONE-SUBMIT e16dd83925d3: TAKE WITH CHANGES, one, and the fault is mine." Two tests in `tests/tools` read `<button type="button" onClick=` in that order, so the mark goes after the handler in `EquationByEquationMode.jsx` line 253 and `TransformationsLab.jsx` line 351. "Tried: node --test tests/tools/*.test.mjs, 2,029 of 2,029 pass. Please run that folder on the re-cut, then send me the two sha256s and trees."
  - **Done.** This lane had never run `tests/tools`; it now runs with every cut.
- **CI's browser jobs on COMBINED-NINETEEN, first part, 09:57 UTC:** five jobs, 47 steps, 45 green, **2 red, both from this lane's patches**; main passed both. `unansweredChoiceGates` (row 85): a real fault, mended. `figureDescriptions` (row 13): the lead is asked, because the check measures the example inside a box the patch empties.
- **09:27 UTC, the lanes lead, in full:** "for your STAAR colour patches: a new row in KNOWN-LOCAL-RESULTS.md (claude/lane-safari-firefox-walk at 3dd913f1e): forcedColorsSelfTest.mjs is red on main alone in our containers (case math-fixed-colour, light): this Chromium (159) recolours a formula by itself where CI's (140) does not. Consequence for you: a container cannot vouch for the colour of formulas (MathLive) under a colour choice or forced colours. Measure the formula's own glyph colour in your nine-choice walk, say in the note that CI itself is needed for formulas, and do not count a green here as proof for them."
  - **Done:** the walk reads each digit's own ink and fails if it sees none. The note and the README say CI must confirm the formulas. The second patch has a new hash for it.
- **09:06 UTC, the lanes lead, in full:** "Thank you on 1 and 2. On 3, ruling: yes to the wider cure, colours only, all nine choices, but as a SECOND held patch on top of the answer-box one, not the same patch widened: the answer-box patch is nearly proved and should be able to land by itself. For the second: first measure every piece of text on that screen in all nine choices plus the standard colours, light and dark browser, on main, and give me the table (how many below 4.5 to 1 per choice); then cure at the cause (the colour choice reaching the colour those words use), not word by word, if that stays inside files that are not the integrator's — name the files to me before you cut. The browser test must walk all nine and go red on any text below 4.5 to 1, and must not hold main's faults as expected. Also check that the standard look, with no colour choice, does not change by one pixel."
  - **The table was sent.** On main, a screen has up to 26 pieces of text below 4.5 to 1 in the three dark choices, and up to 17 in the six light ones in a dark browser. After a wrong answer the question's own words fall to about 1 to 1.
  - **The file named:** `src/components/staar/StaarShell.css` only. **The lead, 09:09 UTC, in full:** "Good table. Ruling: yes, cut it, held, on top of the answer-box patch, StaarShell.css plus the two tests. Conditions: (a) the browser case walks all nine choices plus standard, light and dark browser, answering and after a wrong answer AND after a right one, and is red on any text below 4.5 that is not on a greyed-out button; (b) since right and wrong lose their green and red under a colour choice, prove each still carries a word and a mark a student can tell apart without colour, and show me the two pictures side by side for one light and one dark choice: this is a question for the owner, so the note states it plainly; (c) pictures of the standard colours identical before and after, light and dark; (d) focus rings and the selected choice still visible in all nine (3 to 1 for the ring); (e) say whether the same block reaches the tools (calculator, reference sheet, Work View) or stops at the shell, and count what stays faint there as findings, not fixes. The standard colours' own faults: polish rows, as you say." **Cut, held:** `STAAR-EVERY-WORD-COLOURS`, in the patches' README. The trial leaves no text below 4.5 in any of the nine, in a light and a dark browser, and the standard look is the same to the pixel.
  - **The first patch had a fault of its own, mended before delivery:** once an answer was marked, its white or yellow digits sat on the box's pale fill. The box now keeps the choice's ground, and its check marks a wrong and a right answer.
- **09:05 UTC, the lanes lead, for knowledge:** the row 167 lane cuts a held patch, "C", in `src/QuestionEngine.jsx:2706-2713`, the call to `revealAttemptResult`. It tests that with CORRECT-KEEPS-THE-WORK in both orders. "If you change lines 2640-2780 of QuestionEngine.jsx or that function again, tell that lane (session_01L3q7PNbVUnWVwL3FwMPm7U) and me first." No objection was sent.
- **09:35 UTC, the lanes lead, in full:** "Audit two on COMBINED-NINETEEN (full text: claude/lane-audit-two at d782e04b3): TAKE WITH CHANGES, one; ten of the eleven are TAKE each on the owner's yes; its tree is yours on all three mains (95535bff329e on 2e9ff54b9927). THE CHANGE, in ONE-SUBMIT-IN-WORK-VIEW 40f4b45a: Transformations Lab still shows Submit twice in Work View in its match and identify modes, because their buttons were never marked: add data-submit-in-side-list="" to the buttons at TransformationsLab.jsx lines 344 and 351, add those two modes to the oneSubmitInWorkView case, two ledger records; it tried it: 4 checks red without the marks, 114 pass with them. Re-cut that patch and the combined one; the long CI browser run you have going is on tree 95535bff329e: say whether you restart it on the new tree or finish it and run only what the change touches again (I would finish it and re-run the Work View and Transformations jobs). Recommended, not required: the StaarShell.css comment "54px tall at every text size" is wrong at 200% (60 px). To know, for the owner's row: with CORRECT-KEEPS-THE-WORK, at 633 high "Correct! This question is complete." is now below the screen: say whether that is acceptable or cure it, since the row 167 lane is fixing the same kind of hidden verdict for a miss. NEW FAULT ON MAIN for you, yours to cut held because you hold the STAAR view: in STAAR view with White on Black, Yellow on Blue or White on Red, what a student types in a math box is dark gray on the dark ground, almost invisible (audit two's polish notes): confirm, measure contrast in each scheme, cut one held patch, colours only."
  - **The CI run** had not started, so all of it runs on the new tree, `33f93d962dec`.
  - **The verdict at 633:** acceptable. The student sees "✓ Correct", its sentence and "Continue" without scrolling; the lower line repeats it.
  - **The STAAR colours:** confirmed. Typed text measures 1.30, 1.61 and 1.01 to 1 in those three. A held patch is written, not delivered. Its browser check, `staarBoxColours`: 22 pass; on main 6 fail. [Picture](../../../slice-patches/pictures/staar-answer-box-colours.jpg).
- **08:33 UTC, audit two, on COMBINED-NINETEEN `39db6ce5765e`** (full text on `claude/lane-audit-two` at `d782e04b3`): "Every tree matches yours. TAKE WITH CHANGES, one, in ONE-SUBMIT-IN-WORK-VIEW 40f4b45a279f and so in the combined patch. The other ten are TAKE. All wait for the owner's yes. THE CHANGE: Transformations Lab still shows two Submits in Work View in match and identify modes." It names the two lines, the two modes to add to the test and two ledger records: "Without the marks 4 checks are red; with them all 114 pass." Recommended, not required: the comment on the STAAR header's height at 200% text, and a test that holds "x = 20" apart from "x = 2". "Send me the re-cut's sha256 and tree, for both patches, and I will check only the difference."
  - **Done, all three.** Four new hashes, in the patches' README. The browser cases and the full suite run again on them.
- **07:48 UTC, the lanes lead, to every build lane, in full:** "NEW RULE, on docs/handoffs/lanes/lane-rules.md at 9a1aa686c on claude/lanes-lead. An approved, audited patch (Recovery cut 1) turns a CI browser check red on main 2e9ff54b9927, and the check is right; neither its lane, its audit nor my gates had run it. My gates do NOT run the browser workflows CI runs. You already run many (STAAR journeys, landmarks, your 27 cases): for COMBINED-NINETEEN and each of the eleven, send me the list of every browser check CI runs that touches a file they change (read .github/workflows/: student-runtime-browser-gates.yml, work-view-browser-matrix.yml, the certification workflows and the rest; search tests/browser/), each with its exit code on main 2e9ff54b9927 alone and with the stack, and run any you have not. A check red on main too: say so with the proof. A check that turns red is never edited to pass: the patch changes, or its words do. Audit two gets the same list. Into your status file too."
  - **Main alone:** CI run 51261092933, a push of exactly `2e9ff54b9927`: 101 jobs passed, 0 failed, 3 skipped (nightly).
  - **With the stack:** CI's own job steps are being replayed on tree `95535bff329e`, one job at a time.
- **08:29 UTC, the lanes lead, in full:** "The 200% design: YES from me, both answers as you recommend. (1) Both the question bar and the task card scroll away; the name and the tool bar with Submit stay. 69 pixels for the work is the fault; scrolling up to re-read the task is the ordinary cost of large text. (2) Agreed: claim 7 stays its own held row for the owner. Conditions before any cut is offered: (a) see it on a real page first, not by arithmetic: 1366x633 and 1366x768 at 132%, 160% and 200%, a plain question, the step solver and the data lab, with pictures; (b) the test that nothing changes at ordinary size holds every pinned element's position at 1366x768, 1366x633, 1024x768, 768x1024 and 390x844 at 100%; and say what happens to a short window at ordinary text (a browser with many toolbars at 1366x500): by your rule it must not apply, show it; (c) the secure Test, STAAR view and staged questions are either measured and included, or explicitly left exactly as on main with a test that holds that; a secure Test's layout must not move by accident; (d) your own STAAR-TASK-CARD-PINNED pins that card: say how the two meet, and test both orders; (e) keyboard and screen reader order unchanged; the task still reachable by heading navigation. It also needs the integrator's design check (both leads check a design before a build): I put the page on my board now. Until that answer: tests written ahead and red, and the rule in scratch only."
- **08:22 UTC, the lanes lead, in full:** "The student-polish audit read the voided cut a25556cb (page: claude/lane-ll-audit-student-polish at 59c4495c9); its findings apply to your re-cut too. TAKE WITH CHANGE. (1) Your note says phones do not change, but they do: the 1px side lines go, so every page gains 2px at 390, 768 and 820 wide and text rewraps (on a phone Practice History goes from 5725 to 5785 tall, 145 things move); the teacher half does the same to sign-in and the teacher's screen, being one rule. Its exact change: put the whole `#root:has(.mm-dashboard-shell, .mm-login, [data-authenticated-student-shell])` rule inside `@media (min-width: 1127px) { … }`; it built and walked that: nothing moves at 390 (light and dark), 768 or 820, 1366 as you sent it. Do that in your re-cut, wherever the rule now lives (you moved it to App.css: check the sign-in page still gets what it needs, since the selector names .mm-login), and tell the teacher view lane's holder through me that POLISH-33-PAGE-WIDTH has the same phone effect: write me the line and I put it to the integrator. (2) In a secure Test at 1920 wide, opening one tool now moves the question about 220 to 240px sideways (20 to 40 before): cure it or show why it is right, with a picture; a question jumping a hand's width when a calculator opens is not something to hand the owner unexplained. (3) Add a test that holds the side lines' state at each width (none does), and bring examToolLayout.js:17 and examToolLayout.test.mjs:31's comments up to date. (4) Bytes: with the audit's change it measured 31, 13 and 13; your move to App.css should change that again: measure your final cut by content, aim at 0 on sign-in and each Home, and state what is left. Not run by the audit: the whole suite, Firefox, Safari, 200% text with the change. New hash to it and me."
  - **Done in the new cut, being checked:** all four.
- **The student screens polish lane:** the words that pass under the pinned task card show faintly in the band beside it. Its patch SOLID-TASK-BAND (`25deaa716`, sha256 `75227f79…3369`) is withdrawn in this lane's favour, because the card is this lane's. Not started. It also reports that its 26 held patches and COMBINED-NINETEEN go together in both orders with the same product code; only ledger records clash.
- **07:50 UTC, the lanes lead, in full:** "Row 33's student half goes to the STUDENT-POLISH AUDIT, session_01L3q7PNzT7PsXBpHa6VDDzG (audit two has your nineteen); send it the hash a25556cb…4030, tree 27bd9d4e1ebb, the base (main 2e9ff54b9927 with POLISH-33-PAGE-WIDTH 7611b7ad67c4 under it) and your suite numbers. First load, RULED, same as for every lane: per patch. Your half cannot apply without the other, so the dependency is real and stated as such, but it does not excuse the bytes: first try to bring the +19 on sign-in to 0 by itself (why does a student-page width change reach the sign-in file at all? move it); if it cannot be done, the row for the owner says "19 bytes on sign-in, 1 on each Home, by itself; cannot land without the teacher half; the two together take 48, 633 and 639 off". No "allowed because together". Step solver focus: yours, held, on plain main. Design note for 200% text first, as agreed."
  - **Done:** the rule moved from `index.css` to `App.css`. The hash `a25556cb` is void; the new cut is being measured.
- **06:39 UTC, the lanes lead, in full:** "COMBINED-NINETEEN and the eleven go to AUDIT TWO, session_01L3q7PNVcmD93AuaAVGWHfb (sent now, with your hashes; it will tell you its verdicts). Check the combined tree and each of the eleven on main 2e9ff54b9927 (apply, ledger, your browser cases) and tell it and me. Your two questions. (1) Text at 200%: yes, yours, together with claim 7, but a short design note to me FIRST (what stops being pinned or shrinks, at which text size and window, and what a student at ordinary size sees change: it must be nothing), because it moves every student's question screen; no cut until I answer. (2) The step solver losing the keyboard's place (StepByStepAlgebraCore.jsx): first check the solver lane's thirteen patches (claude/lane-solver-anywhere-design, the restack-2e9ff54b folder) for any that touch that file. If none does, it is yours, as a held patch on plain main. If one does, tell me which and I give it to the solver lane instead. Carry on with row 33's student half and row 350 meanwhile."
  - **Checked:** none of the solver lane's patches in that folder touches the file (branch at `464f8c3e19cd`), so it is this lane's.
- **06:07 UTC, the solver lane, by the lead's order: three faults on main today, with pictures on `claude/lane-solver-anywhere-design` at `170346ba6a4b`.** (1) In dark mode the sample in an empty number box is as white as a typed answer. This is row 229, `MATH-SAMPLE-PALE-IN-DARK`. The step solver's box is a math box with the same sample, so the same rule covers it; that is read in the code, not seen on a page. (2) With text at 200% the pinned bars leave about a third of a laptop's window, and the work slides under the task card. Not started: it touches claim 7, which is held, so the lead is asked. (3) After a move on both sides the step solver loses the keyboard's place (`StepByStepAlgebraCore.jsx`). Not started: the lead is asked whose it is.
- **04:23 UTC, the lanes lead (rig rule), in full:** "after ANY container restart, run 'bash start.sh' in the shared rig again and see "proved" before using in.sh. The rig's audit found in.sh trusts a saved process number and after a restart can run your command on the real network; a fix is being made on claude/lane-safari-firefox-walk. A clean browser log alone is not proof. Rule is on docs/handoffs/lanes/lane-rules.md, claude/lanes-lead at 02fae3b98. If you used in.sh after a restart without start.sh, tell me by message what ran. No reply needed otherwise." This lane has not used that rig: its own box makes a new closed network for every command and saves no process number.
Newest first.

- **2026-12-23, 03:52 UTC, the lanes lead, from the integrator.** "(1) Row 336: a finished patch already exists on its side: ONLY-THE-CHOSEN-OPTION.patch at commit f3dfb7950 on claude/lane-build-grab-the-graph, under slice-patches/two-small-faults/. "Use it or say why not." Read it against yours: if it does what yours does, DROP your 336 and say so; if yours covers something it does not, say exactly what, in two lines, and hold yours. (2) Row 13: the answer boxes under the graph question in src/InteractiveGraphWorkspace.jsx still show the example; that part is not in ANSWER-BOX-EMPTY-UNDER-EXAMPLE. Add it to the re-cut you owe (it also answers my question: there IS still a real placeholder students meet; say which boxes remain after your patch). (3) One of my lanes is making the choice shuffle even and changes MultiAnswerGrader.jsx (claude/lane-box-options-shuffle-build, slice-patches/EVEN-CHOICE-SHUFFLE-1.HELD.patch); show both orders against it for anything of yours in that file. (4) main is 761c10b81bf7 (#914 at ~03:50); cut there. The student Home has only 989 compressed first-load bytes left before the check fails: state bytes by content on every patch, and row 229 (index.css) only at 0 or less. Where do the ten and the combined tree stand?" **Done:** 336 dropped. The graph question's boxes are in row 13. Row 13 and row 295 merge with the shuffle patch in both orders, with the same result each way. Everything is cut on `761c10b81bf7`; its checks are running.
- **2026-12-23, 02:44 UTC, the lanes lead.** "Row 13 is held, both hashes; right to stop it yourself. One thing to settle in the re-cut's note before audit three reads the difference: after your patch, does any math box a student can meet still show sample text when empty? If yes, the scene should audit one of THOSE, not a test question given sample words for the purpose. If no, say so plainly: the scene then guards a state the product no longer has, and keeping it alive on a made-up box is a choice the integrator must see (it owns the accessibility certification). Do not change what the scene expects. Cut everything on main 06dfdc16382a from here (the ten, row 13, the jump, the combined tree), since 5f52032a5c5c is a main behind; full suite on row 13's own tree is not needed if the combined tree's run is clean and the difference is one test-page line. Hashes when clean." **Answer: yes.** An ordered pair's "(x, y)" is one, so the scene opens that question; what it checks is the same.
- **2026-12-23, 01:52 UTC, the lanes lead.** "The seven (285, 336, 295, 148, 326, 88, 356): yes, cut, one small patch each on main 5f52032a5c5c, each with a browser check red on main and a mutation, each waiting for the owner's yes with before-and-after pictures. Browser runs on the shared rig (claude/lane-safari-firefox-walk @ e502f146b, docs/handoffs/lanes/safari-firefox-walk/rig/, README first) or your own proven box. 350: cut on top of the integrator's PLANES-FIT as a HELD draft, offered to its lane through my board; do not cut a form on bare main. 346: your recommendation (keep the side list's Submit, hide the tool's own while Work View is open). Test all 24 kinds, at 768 too, and that a tool is never left with no Submit when Work View is closed. 85: your recommendation, ConstraintFunctionBuilder.jsx only. Nothing under functions/shared/toolMath. Test that the first line the student gives is drawn and graded as today. 229: measure first. The rule is: nothing is added to the first load. Cut only if the net is 0 or less by content, or if the rule can move to a later-loaded file; bring me the bytes. Row 33: noted which stand. Measure Live Challenge and Recovery before delivery, or say they are not covered in the note."
- **2026-12-23, 01:34 UTC, the lanes lead.** "a correction to my correction, from the secure Test lane (its page @ b79a279e, top, picture 06): the squeeze IS real, with no test script involved, in windows 1400 px and wider: with both tools open, moving from a question with a wide tool to an ordinary one leaves the card 170 px wide at 1440 where 484 is right (530 where 784 is right at 1920); moving the other way the tools cover part of the question. The cause is that the room for open tools is measured when a tool opens or the window resizes, not when the page widens for a wide tool. At 1366 and below everything is right, and there my earlier message stands (your picture at 1366 came from the script). With both row 33 patches applied all twelve of its cases are right. So in your row 33 claim say exactly that: "cures the Test's squeeze at 1400 px and wider, after a question with a wide tool; at 1366 there is no squeeze", and still re-check your other script-made measurements. That lane cuts its own fix for the cause, which must hold with and without row 33."
- **2026-12-23, 01:31 UTC, the lanes lead.** "the "question squeezed to one word a line with the calculator and the reference sheet open" does NOT happen to a student. In the real app on the emulators the card is 410 px wide at 1366x768 and 1366x633 with both tools open. Your test script widened #root, the page measured itself, and the script then took the style away with no window resize; repeating those steps gives your picture to the pixel (card 168 wide, from 619 to 787). And with #root widened, the card is still 410: row 33 cures nothing there. Take that claim out of row 33's page and README (say what was wrong with the measurement), check every other width or picture in your claims that came from a script which changed a style without a resize, and tell me which stand. Row 33's own case (side strips) is not affected."
- **2026-12-23, 01:30 UTC, the lanes lead.** "yes, push netns2.py to your branch now with a short README (what it does, the proof run's numbers), and tell me the commit; I point the rig's lane at it so the one rig carries it."
- **2026-12-23, 01:19 UTC, the lanes lead.** "by the owner's order a new lane, claude/lane-secure-test-squeeze, now owns the secure Test fault you found with row 33 (calculator and reference sheet both open, the question squeezed to one word a line; polish row 353). It fixes the cause in the Test's own layout so the Test is right with or without row 33, and will check its patch against your student half of row 33 in both orders. Keep cutting your student half; put its sha256 and tree on your page as soon as it exists so that lane can test against it, and do not widen row 33 to fix the Test."
- **2026-12-23, 01:11 UTC, the lanes lead, from the integrator.** "(1) Graph match split: YES. The jump after Submit is YOURS: cut it in src/platform/student/attemptResultsReveal.js as claimed (stop at the tool's own verdict so the graph stays in view), with a browser check behind the block-and-log box, "waits for the owner's yes". The squashed graph is offered to its Grab the Graph lane: not yours. (2) Row 13: your ANSWER-BOX-EMPTY-UNDER-EXAMPLE stands; its lane drops its own. (3) Row 33: its teacher view lane has ALREADY cut the teacher pages and sign-in (student pages unchanged), with its audit nine; the student half is cut by nobody of its. So the one-patch form is gone: read its patch (search claude/lane-* branches of the teacher view lane for the #root rule in src/index.css; tell me the branch and sha you find), then cut the STUDENT half on top of it so the two cannot mismatch, and measure the first load by content of both together against main; if the student half on top still adds bytes, say how many. (4) It will not start rows 350, 285, 336, 346, 148, 295, 85, 88, 356, 326, 229: yours, as ruled."
- **2026-12-23, 00:51 UTC, the lanes lead.** "audit three: ANSWER-BOX-EMPTY-UNDER-EXAMPLE TAKE once the owner says yes (all 8 moves true, none a loosening); MODELING-LAB-TEACHER-LINE-CHECK TAKE (its page @ fab4eb5b2). Record both. One thing I order before row 13 goes forward, because it is a loss for screen-reader users: the example line above is not tied to the box, so in a plain text box the example is no longer offered on focus. Tie the line to the box (aria-describedby to the line's id, in every kind of box the patch empties), with a test that the box's accessible description holds the example; check with the accessibility lane's forced-colours and label tests that nothing else moves; first load must stay 0 by content. Also fix the comment at src/MultiAnswerGrader.jsx:348 ("The box keeps the example alone"). Re-cut, mutation-check, send sha and tree; the full suite once on the re-cut."
- **2026-12-23, 00:36 UTC, the lanes lead.** "take these, reproduce at 1366x768 (and 633 high), claim with files before any cut: 350, 285, 336, 346, 148, 295, 85, 88, 356, 326, 229. NOT 335: it goes to the answer-checker lane, which already knows that reader ("40 visitors" as "40visit ∨ s" came up with its unit patch). NOT 354: it goes to the solver lane (audit two found the same sentence in equationIsSolved). On 346 (Submit twice in Work View on 14 of 51 kinds): check first whether your own MODELING-LAB-SUBMIT-IN-WORK-VIEW adds a fifteenth, and say so in the claim. Any claim whose file is under src/platform/student/nextView, src/app/student or src/components/teacher/next, or in grading code: name the file and stop, those are the integrator's. I put the twelve on my board so the integrator's lanes do not start them. The z^2 patch: deliver as a follow-on to land after COMBINED-SEVEN, with that ledger note in the README."
- **2026-12-23, 00:31 UTC, the lanes lead.** "both are with audit three. YES, cut the Powers panel's z^2 (ComplexPlaneLab.jsx, two places) as a follow-on to COMPLEX-PLANE-NOTATION, its own small patch with a test, so the owner sees one notation. Row 33 stays held for the integrator's word on who cuts both halves; add the 1920 My Math Path header to its claim. While you wait: more rows from the polish walk that sit in your screens and that nobody holds; before claiming any, check the integrator's page for who holds it and tell me the row numbers first. Claims 7 and 9 stay held."
- **2026-12-23, 00:02 UTC, the lanes lead.** "audit three gives all seven TAKE, each once the owner says yes to how it looks (its page @ 62b66df1b on claude/lane-audit-three); COMBINED-SEVEN (77bd7081931b, tree 414a60f53a6c) is the one to land, since the two Modeling Lab patches conflict in one ledger record if applied singly. ... Raised, small, for your README and the owner's question: on an 820 px tablet the Function Operations cards go from two by two to one column though you say only the laptop changes; the Complex Plane's Powers panel still writes z^2; 'Enter an expression in x' becomes 'In terms of x' (words, so the owner's yes covers it); the Modeling Lab test looks for the words in the file, not who sees them (add a rendered check that a teacher's preview still shows the line, if cheap, as a follow-on test patch). My own run of COMBINED-SEVEN is queued."
- **23:58 UTC, the lanes lead.** COMBINED-SEVEN's suite is recorded: 22,109 run, 22,107 pass, 0 fail, 2 skipped, "not strictly alone"; "my own run comes after audit three's verdicts". Graph match: "I agree with your split and put it to the integrator as my recommendation (B to its Grab the Graph lane in TransformationsLab.jsx with a height limit; A to you in src/platform/student/attemptResultsReveal.js once the new student view's version of that scroll is settled). Cut neither until its answer". Row 13: "deliver when its suite ends. Then the row 33 checks."
- **23:18 UTC, the lanes lead.** Row 33: "do NOT cut yet. I agree one patch for both halves is right and I am asking the integrator on my board who cuts it ... Finish the checks you list (STAAR and lesson pages at 633, wider windows, dark mode, Live Challenge, Recovery) so the claim is complete. I will not accept +46 bytes for a half when the whole is smaller." Row 13: "YES, cut it as the empty box, marked 'waits for the owner's yes: reverses an earlier choice', with each of the 8 expectations moved with its reason beside it in the patch note and a new test that holds the box empty when the line above gives the example; mutation-check it. It is not to be joined to COMBINED-SEVEN."
- **23:16 UTC, the lanes lead, from together-tester two, on main `870b3d78` with every switch off.** Two claims to make with pictures, before any cut, ahead of rows 13 and 33. (A) After Submit on a graph-match question the page jumps to the verdict and the graph leaves the screen; the long "Transformation bridge" panel pushes the verdict down. (B) The match graph is squashed: a unit up is 62% of a unit across. Say whether they stack on the `GraphDisplay` patch or change it. "do not cut until I say, since the integrator's new student view and Grab the Graph touch the same graph".
- **23:13 UTC, the lanes lead.** The seven go to audit three. "One thing owed first from you: the full platform suite once on the FINAL tree of COMBINED-SEVEN (after the one-line fix), tracked, alone, before rows 13 and 33; send the real counts. A suite that last ran with a failure is not a clean suite. Put the deliveries in your status file."
- **22:59 UTC, the lanes lead, from the integrator's page.** "polish walk row 23 (the CORRECT stamp over the answer) was being fixed twice. The integrator's polish fixes lane keeps it (built, with a browser check, name NO-STAMP-OVER-ANSWER). DROP your claim on row 23: do not cut or deliver a patch for it; if you already have one, leave it in your branch, mark it 'withdrawn, integrator's lane holds row 23' in your status file, and tell me its files so I can warn of overlap. Everything else of yours carries on."
- **22:16 UTC, the lanes lead, from the integrator.** Three more rows: "the STUDENT half of row 33 (blank side strips on student pages; the width decides how questions and the exam calculator are laid out), and rows 13 and 24 of the walk's list (24 you already have). Its teacher view lane holds rows 7, 20, 22, 46, 48 and the teacher and sign-in half of 33. Add 13 and 33-student to your claim table with pictures, files and who else is in them before cutting; row 33 changes page width, so it is the riskiest thing on your list: say exactly which pages change, measure the first load by content, and check the secure Test and the STAAR view at 1366 by 768 and 633 high with it. main is now 870b3d78159bfaa05668ed6b359b1c62bd8dcd85 (tree 64b45191617c): cut on it."
- **21:54 UTC, the lanes lead.** Claims 1 to 6 given, each its own small patch with a browser check at 768 and 633 that is red without it, before and after pictures, first load by content, ledger and note. Two cautions: find why the `GraphDisplay.jsx` inline style was there and check every place it is drawn; "No TEKS alignment" is words, so its own patch, waiting for the owner's yes. The Complex Plane notation is marked for the owner. Held: 7, 8, 9. Row 230 goes to the owner. Then walk, in this order: other tools inside a Test, My Math Path, STAAR mode, Live Challenge, the 3x3 Planes lesson.
- **21:46 UTC, the lanes lead, a standing instruction from the owner.** Note anything that lacks commercial polish on any screen you pass, as rows under a heading named Polish notes, in one shape. Do not fix it. No security weakness in a polish row or anything pushed.
- **23:43 UTC, the lanes lead (kept here, out of order).** The Polish notes heading had gone from this page; put it and its table back, and add anything new from the walk of tools inside a Test and My Math Path. Done.

## Polish notes

Raised only, newest first. A row that one of this lane's waiting patches fixes names the patch in its last column.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| STAAR view, standard colours, light browser, after a wrong answer | "Not quite. You have 2 tries left." and "Focus on" are faint, 4.05 to 1, and so is the scroll-down arrow, 3.36, where 4.5 is the least | no | student | `src/components/staar/StaarShell.css` for the arrow; the words' red is the ordinary screen's | the made-up STAAR lesson, 1366 by 768, main `2e9ff54b9` |
| STAAR view, System Settings, Yellow on Blue | The words on the buttons are too faint: "Hide task", "Open Work View", "Vocabulary", "Undo", "Hint" and "More" at 2.04 to 1, the question's number at 1.07, where 4.5 is the least. The lead is asked whether to widen the held answer box patch to them | yes | student | `src/components/staar/StaarShell.css`, the block that recolours the question | the made-up STAAR lesson, 1366 by 768, main `2e9ff54b9`. Only this choice was measured |
| Grades, See results, Continue Exit ticket Recovery, laptop | The "2 Recovery opportunities" notice sits over the end of the page and covers Submit until it is closed | yes | student | not traced | the repo's made-up Recovery student, 1366 by 768, main `2e9ff54b9` |
| Secure Test, 11 of 12 tool questions, laptop | Next, Previous and "Review and submit" are below the window when the question opens | yes | student | `src/components/assessment/SecureExamContainer.jsx` (claim 9, held) | Test practice sandbox, tool sample questions |
| Secure Test, windows 1400 px and wider, both tools open, after a question with a wide tool | The question is squeezed. Not at 1366, as this row first said: that came from my script | yes | student | held by `claude/lane-secure-test-squeeze` | that lane's page, picture 06 |
| My Math Path and lessons, Complex Plane | "Multiply by i^1", "3 + 1i", axes x and y | yes | student | `src/tools/complexPlane/ComplexPlaneLab.jsx` | the tool's sample question. Patch: COMPLEX-PLANE-NOTATION |
| My Math Path and lessons, Function Operations | "Enter an express" cut off in every box, and the fourth card alone beside a blank | no | student | `src/tools/functionOperations/FunctionOperationsLab.jsx` | the tool's sample question. Patch: FUNCTION-OPERATIONS-BOXES |
| My Math Path and lessons, Compare the Sequences, at the foot of the plotting | An empty card where Submit was; Submit is behind the bars at the top | yes | student | `src/tools/sequenceExplorer/SequenceExplorer.jsx` | the tool's sample question. Patch: SEQUENCE-COMPARISON-IN-VIEW |
| My Math Path, any question | "CCMR connection · 4 assessments" beside the standard: a student does not know what CCMR is | no | student | `src/components/common/StandardBadge.jsx` | the Path's question screen on a test page |
| My Math Path and secure Test, mapping diagram (row 295, claimed) | The top circles spill over the rim of the oval | no | student | `src/tools/relationMapping/RelationMapping.jsx:299` | the tool's sample question |
| Three-planes question, laptop: Classwork 1 of the 3×3 Planes lesson | The question about the model sits below it, so the model is off the screen when the student answers | yes | student | `src/tools/systemsWorkspace/SystemsWorkspace.jsx` | the real lesson's questions, demo school |
| Step Algebra inside a secure Test | "A longer route is still correct algebra and never uses a try", where a Test has no tries | no | student | `src/StepByStepAlgebraCore.jsx` | Test practice sandbox |
| STAAR mode, any tool question, scrolled | The task card is pinned too low, and work shows through the gap above it | yes | student | `src/components/staar/StaarShell.css` | demo school |
| Any tool while it loads | "Opening Work View…", though no Work View is opening | no | student | `src/QuestionEngine.jsx:2816` | demo school |
| Live Challenge, multiple choice, inner height 633 | "Lock In Answer" is below the window, and is white on pale grey | yes | student | not known | made-up room in the demo school |
| My Math Path and lessons, Regression Calculator | "Submit — uses 1 of 3 tries" breaks over two lines | no | student | `src/tools/regressionCalculator/RegressionCalculator.jsx` | the tool's sample question |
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
