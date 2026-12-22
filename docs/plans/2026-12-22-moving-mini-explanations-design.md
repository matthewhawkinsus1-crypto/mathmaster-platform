# Mini explanations that move, in fewer words

**Date:** 2026-12-22. **For:** the owner. **Status:** the owner accepted its recommendations on 22 December 2026. What is built is behind switches that ship off.
**Read from:** `main` at `d9b7ad8b57e4`. **Try the mock:** download `docs/plans/mocks/2026-12-22-moving-mini-explanations.html` and open it in a browser. It is a drawing, not the app.
**Its partner page:** `docs/plans/2026-12-22-guided-notes-design.md`.

You asked for mini explanations that **move**, use **simple, student-friendly words**, and are **not overwhelming lines of words**. You pictured short videos of the work being done in the tool.

## The short answer

1. **Yes, and much of it is already here.** MathMaster already works a similar problem step by step in a pop-up. For some questions the math tool itself writes every line. What is missing is the movement: the lines slide in together, already finished.
2. **Do not use video files.** Let the platform's own tools act out the steps. It looks like a tiny video, but a student can pause it, go back, and have it read aloud or translated.
3. **Let the solver write the steps.** Nobody films anything. The math cannot be wrong, because the tool's own engine makes each line.
4. **Cut the words at the same time.** Movement on top of 60 words is still 60 words. Section 5 sets limits and shows how a check would hold them.
5. **Start small, behind a switch:** solving equations first, then graphs.

## 1. What a student gets today

I looked at every place a student gets a short explanation.

| Where | What makes it appear | Does it move? | File (under `src/`) |
|---|---|---|---|
| **Hint** | Student presses Hint. Another hint needs another try. | No | `platform/supports/hints/HintPanel.jsx`, `questionHints.js` |
| **A similar problem, worked out** | Opens by itself before the first Classwork question on a new skill. In other places, when the student asks. | **A little.** Each finished step slides in. | `platform/supports/workedExample/WorkedExamplePlayer.jsx`, `examplePlayer.js` |
| **"Why this step?"** | Once in a Classwork example, if it has three different reasons | Slides in | same folder, `exampleSlides.js` |
| **"Spot the mistake"** | After a whole example, when the lesson names a common mistake | No | `spotTheMistake.js` |
| **"Let's back up"** | After a miss | No | `platform/supports/feedback/backUpStep.js` |
| **Feedback after a miss** | A wrong answer the platform recognises | No | `platform/supports/feedback/attemptFeedbackPlan.js`, `missDiagnosis.js` |
| **Practise one like this** | After the last miss on Classwork or Practice. No score. | No | `workedExample/PracticeLikeThis.jsx` |
| **Notes** (tips and formula cards) | Student presses Notes | No | `GuidedClassworkCoach.jsx`, `guidedNotes.js`, `platform/supports/referenceCards/` |
| **Worked solution** | After the question closes | No | `SolutionReviewPanel.jsx`, `platform/supports/review/closedQuestionReview.js` |
| **My Math Path** hint, feedback, solution | After tries, sent by the server | No | `components/student/PathSolutionReview.jsx`, `functions/shared/pathSolutionSupport.mjs` |
| **Step Algebra** | The student makes a move | **Yes.** The student's own move plays, and canceled terms go away. | `StepByStepAlgebraCore.jsx` |
| **Graph workspace** | The student plots | No explanation of its own. Help comes from the Hint button. | `InteractiveGraphWorkspace.jsx` |
| **Scratchpad** | Student opens it | It slides open. It explains nothing. | `ScratchpadOverlay.jsx` |
| **Calculator techniques** | A checklist and a coach line, live | No. **Switched off today.** | `tools/calculatorTechnique/CalculatorTechnique.jsx` |

**The movement already obeys "reduce motion."** If a student's device asks for less motion, steps just appear.

**DOL, quizzes and tests never show worked examples.** That stays.

### How often the tool itself does the showing

I ran the platform's own code over every lesson file in the repository: 1,729 questions.

- **880** Warm-Up, Classwork, Practice and Review questions have a worked example to show.
- **114 of those (13%)** are played by the real tool: 71 on a graph, 23 polynomial division, 12 equations, 8 radical equations.
- **766 (87%)** are words only.

So the biggest job is not the movement. It is getting more examples played by the tool.

## 2. How many words students see today

I measured about 23,000 different explanations: every lesson file, plus the nine My Math Path question banks in `drafts/`. A formula counts as one word when it is marked as math. "Grade" is a standard reading formula (Flesch-Kincaid).

| Explanation | How many different | Middle one | 1 in 10 is longer than | Longest | Reading grade |
|---|---|---|---|---|---|
| Hint a teacher or lesson wrote | 2,706 | 13 words | 21 | 35 | 4.9 |
| **Hint the platform builds** | 863 | **22** | **36** | **64** | 6.5 |
| "Let's back up" with its choices | 1,077 | 16 | 25 | 42 | 1.5 |
| Feedback after a miss | 549 | 13 | 22 | 40 | 5.8 |
| **Tip in Notes** | 506 | **23** | **37** | **64** | 6.2 |
| Example step, played by the tool | 448 | 9 | 19 | 29 | 2.9 |
| Example step, words only | 2,504 | 12 | 28 | 49 | 4.1 |
| "Why" line in an example | 653 | 9 | 17 | 39 | 4.8 |
| **One whole screen of an example** | 4,255 | **35** | **70** | **103** | 4.6 |
| **One whole example, start to end** | 609 | **103** | **238** | **509** | 4.7 |
| "Common mistake" line | 1,079 | 14 | 23 | 41 | 6.9 |
| Worked solution, one step | 3,137 | 11 | 21 | 51 | 4.2 |
| **Whole worked solution** | 1,167 | **49** | **89** | **312** | 5.3 |
| My Math Path hint | 1,549 | 9 | 13 | 32 | 5.3 |
| My Math Path feedback | 1,555 | 11 | 15 | 33 | 6.4 |
| My Math Path solution | 5,569 | 30 | 40 | 191 | 7.5 |

**Lines on the screen** (about 60 letters to a line): hints are usually 2 lines and tips 3. One example screen is usually 5 lines, and 1 in 10 is over 8. A whole worked solution is usually 7 lines, and the longest is 34.

**What this says:**
- Most single lines are fine. **The pile-up is the problem:** the problem, the step, the reason and a note, all on one screen.
- The platform's **own** hints are wordier than the ones people wrote.
- The reading grade looks low because sentences are short and split by math. Hard words such as "radicand" are still hard. So I would not trust the grade alone.

### The ten longest while a student is still working

| Words | What | Lesson file | Question |
|---|---|---|---|
| 64 | Built-in hint | `L1_Day2_Function_Attributes_Relations` | `q_classwork-2_2_3` |
| 64 | Built-in hint (same pattern) | `Algebra2_Honors_Thanksgiving_Packet` | `tgp-u1-6` |
| 64 | Tip in Notes | `Algebra2_Honors_Thanksgiving_Packet` | `tgp-u5-6` |
| 63 | Tip in Notes | same | `tgp-u7-7` |
| 60 | Tip in Notes | same | `tgp-u5-2` |
| 60 | Tip in Notes | same | `tgp-u5-3` |
| 60 | Tip in Notes | same | `tgp-u5-7` |
| 57 | Tip in Notes | same | `tgp-u5-5` |
| 57 | Tip in Notes | same | `tgp-u2-6` |
| 55 | Tip in Notes | same | `tgp-u5-4` |

Those tips are whole worked examples squeezed into one paragraph. They are the best candidates to become moving ones.

### The ten longest of all

All are worked solutions, shown after the question closes.

| Words | Lesson file or bank | Question |
|---|---|---|
| 312 | `L1_Operations_on_Polynomials` | `opp-pr-15` |
| 232 | `T2_L3_Solving_Systems_with_Matrices` | `l3m-cw-4` |
| 227 | `L3_Slopes_of_Perpendicular_Lines…` | `l3-wu-2` |
| 220 | `L2_Vertical_and_Horizontal_Transformations…` | `l2-cw-10` |
| 193 | same | `l2-cw-3` |
| 191 | My Math Path, Algebra I | `mm_A_3H_v2_system-error-no-overlap` |
| 181 | `District_DOL1_Technology_Graph_Analysis_Review` | `q_section-1_1_4` |
| 179 | `L1_Day2_Function_Attributes_Relations` | `q_classwork-2_2_7` |
| 178 | My Math Path, grade 7 | `mm_gen_7_7_6B_compound-simulation` |
| 173 | `L2_Vertical_and_Horizontal_Transformations…` | `l2-wu-3` |

## 3. What a moving explanation looks like

**Solving 5x + 3 = 2x − 9.** The student presses Next, and one step plays for about three seconds:

1. The equation is on the screen: `5x + 3 = 2x − 9`.
2. An orange tile, `− 2x`, drops onto **both** sides at once.
3. The `2x` on the right is crossed out.
4. The new line appears under it, shaded: `3x + 3 = −9`.

Under the picture are two short lines, and nothing else:

> **Subtract 2x from both sides.**
> Why: now only one side has x.

Then it stops and waits.

**Graphing y = 2x − 3.** A dot pops onto (0, −3). A dashed path goes up 2, then right 1. A second dot pops on. The line draws itself through both.

**On the calculator, solving 0.4x + 15 = 55.** The left side is typed, and its line draws. The right side is typed, and its line draws. A ring lands on the crossing point, (100, 55).

**The buttons:** Back, Play or Pause, Watch this step again, Next, and Your turn at the end. "Play" runs all the steps like a video. In the mock the whole equation takes 16 seconds.

**It never starts by itself, and it never loops.**

## 4. The think tank: ways to make it

### The ways compared

| | **A. A short written script** | **B. The solver writes the steps** | **C. Record a teacher once** | **D. A real video file** |
|---|---|---|---|---|
| **How it works** | An author lists the steps. The tool acts them out. | The tool solves a similar problem and hands over its own step list. | A teacher works a problem. The platform saves the moves, not the screen. | Someone films a screen. |
| **What a student sees in 10 seconds** | Two or three steps, tiles landing or a line drawing | The same, on numbers close to their own question | The same, in the teacher's order and with the teacher's reasons | A voice and a screen. The numbers are fixed. |
| **Who writes it, and how much** | A lesson author: the moves and one reason per step. About 50 words for five steps. | Nobody, per question. A builder teaches each kind of problem once. | The teacher works it once, then types or picks reasons. | Script, film, edit, caption. Again for every change. |
| **Can it come from data we have?** | Partly. Lessons can already hold `moves` for equations. | **Yes.** Four step-makers already exist. | Not yet. Calculator items already save named actions. | No |
| **Can the math be wrong?** | No, if the tool plays it and refuses bad scripts. It does that today. | No. Same reason. | The tool can refuse a wrong move. It cannot judge a clumsy one. | Yes. Nothing checks it. |
| **Size** | Under 1 KB each | Nothing stored. It is made on the spot. | A few KB each | Megabytes each, usually |
| **Read aloud, Spanish** | Yes, as text | Yes, and the built-in sentences already have Spanish | The teacher's words may have no Spanish | New captions and a new recording |
| **Main risk** | Someone must write each one | Covers only the problems the solver knows | Slips and pauses get recorded. Needs an editing screen. | Slow on school internet. Goes stale. |

### The parts that are the same for A, B and C

**First load: zero added.** The student Home page is 691 KB today, and the platform refuses to let it grow by more than 8 KB in all. The example player is a separate 6.8 KB piece, fetched only when an example opens. The movement goes in that piece. My estimate is 4 to 8 KB more, and still nothing on Home. The build's own check would fail if that were wrong.

**Accessibility:**
- **Reduce motion:** each step appears finished. No math is lost. There is also a "No movement" box for anyone.
- **Screen reader:** the picture is decoration. The two short lines are what gets read, and "Read it as words" lists the whole thing.
- **Captions:** the words are always on the screen, so there is nothing to turn on.
- **Control:** pause, back, replay, and a slow speed. Every button works from the keyboard and is big enough to touch.
- **Color is never the only clue.** A tile has a border, and a canceled term has a line through it.

**Chromebooks:** use only cheap movement (fade, slide, draw a line). Do not run the big solver inside the pop-up. The mock ran at a steady 60 pictures a second with the computer slowed to a sixth of its speed. That is a good sign, **not** proof: it was the mock, not the app, and not a real school Chromebook.

**How it is tested:**
- the last picture of each step equals the line the tool's engine gives;
- Back and Next always land on the same picture;
- pause holds, nothing plays by itself, nothing loops;
- with reduce motion on, nothing moves and every line is there;
- a phone, 200% text, dark mode and high contrast all work;
- no moving example appears on a DOL, quiz or test;
- the student's own answer is never shown early. The existing leak check stays in front.

### What I recommend: B, played by A

**The solver writes the script. One player acts it out.** A lesson author can still write their own script for a problem the solver does not know.

Why:
- It is the only way that costs nothing per question.
- Most of the hard part exists. The tool already returns each move as "start with," "same move on both sides," "cancel," and "simplify." Today all of them show at once.
- It is always a **similar** problem, so it teaches without giving the answer away.

**Leave C for later.** It is a good idea for your own style of teaching, but it needs a recording screen, an editing screen and a place to store recordings. **Skip D.** Teachers can still link their own videos.

**One honest limit.** Movement works for steps. It does not help "explain in words" questions. Those need shorter words, not animation.

### Where movement goes, and where it does not

| Place | Recommendation |
|---|---|
| Similar problem, worked out | **Yes. First.** |
| Tips in Notes that are really worked examples | Yes, later. Turn them into real examples. |
| Hint | Keep it to words. The example is one press away. |
| Feedback after a miss | Words, then a "Show me on a similar one" button. Later. |
| Worked solution after closing | Yes, later. Now it can use the student's own problem. |
| Calculator techniques | Yes, but only once you switch calculator techniques on. |
| My Math Path | Later. The server sends those words after each try, and that must not change. |

## 5. The writing standard

### The limits

"Today" is the share that already fits that one limit.

| | Limit | Aim for | Today |
|---|---|---|---|
| **A step** | 15 words | 10 | 83% of tool-played steps, 63% of words-only steps |
| **A "why"** | 12 words, one sentence | 8 | 74% |
| **A hint** | 20 words, two sentences | 13 | 89% of written hints, **43% of built-in hints** |
| **Feedback after a miss** | 20 words | 13 | 88% |
| **A tip in Notes** | 25 words | 20 | 61% |
| **One sentence** | 15 words | 10 | 55% of built-in hints, 89% of written hints |
| **One screen** (not counting the problem) | 30 words, 4 lines | 20 | 77% of example steps |
| **One example** | 8 screens. Longer ones split into Part 1 and Part 2. | 6 | Middle is 7. Longest is 17. |
| **Movement in one step** | 4 seconds | 3 | n/a |
| **Reading grade** | 5 for grades 6 to 8. 6 for Algebra I and up. | lower | See below |

**The rules in words:**
1. One idea per step.
2. Say the action first: "Subtract 3 from both sides."
3. Use the real numbers, not "the constant."
4. A math word is fine if the lesson taught it. Never two new ones in a line.
5. No "note that," "in order to," "respectively," or "it follows that."
6. If the picture shows it, do not also write it.
7. Short must still be true.

**The reading grade is a warning, not a pass or fail.** The formula is shaky on short lines. The plain sentence "Everything inside the parentheses gets the power" scores grade 10.7. So measure it on a whole example, leave out taught math words, and let a person decide.

### Five real explanations, before and after

**1. Built-in hint, 64 words, grade 7.9** (`functionFeatures.js`, seen on `q_classwork-2_2_3`)
> Find the x-value where the graph turns around; on each side of it, decide whether the graph rises or falls as x increases. The turning x-value itself belongs to neither open interval. Solve |x + 2| − 3 = 0 to find where the graph meets the x-axis; then test one x-value in each piece to see whether the graph is above or below the axis there.

**After: two hints, 16 and 17 words.** The second waits for the next try.
> Find the turning point. Is the graph going up or down on each side of it?

> Where does the graph cross the x-axis? Is it above or below the axis on each side?

*Movement, on a similar graph:* a dot rides the V from left to right. The side going down and the side going up light up in turn.

**2. Written hint, 35 words, one 33-word sentence** (`l2-pr-1`, graphing f(x − 7))
> Inside changes act on x in the opposite way you might expect: subtracting inside the parentheses moves the graph right, adding moves it left, and multiplying x by a factor smaller than one stretches it.

**After: 14 words.** The stretch part goes, because this question has no stretch.
> Changes next to x work backwards. Subtracting inside the parentheses moves the graph right.

*Movement:* the line y = x slides right, one square at a time.

**3. "Why" line, 38 words, grade 11.1** (`reh-cw-1`)
> Raising a product or quotient to a power raises every factor, so each exponent is multiplied by the power. The denominator of a rational exponent names a root and the numerator names a power: take the root first.

**After: two steps, 6 and 12 words.**
> Each factor inside gets the power.

> The bottom number is the root. The top number is the power.

*Movement:* the outside power lands on each factor. Then the bottom number moves into the crook of a root sign.

**4. Tip in Notes, 36 words with its title, grade 11.1** (`guidedNotes.js`, seen on `srh-cw-2`)
> Choose the inverse operation. Identify the operation attached to the target variable. Apply the inverse operation to both sides so the equation stays balanced; do not simplify a side until the operation has actually been applied.

**After: 11 words.**
> What is being done to x? Undo it on both sides.

*Movement:* the tile drops onto both sides, as in section 3.

**5. Example step, 49 words** (`srh-cw-2`)
> The factor pairs of −12: 1 and −12 add to −11; −1 and 12 add to 11; 2 and −6 add to −4; −2 and 6 add to 4; 3 and −4 add to −1; −3 and 4 add to 1. The pair 3 and −4 adds to −1.

**After: 16 words.**
> Find two numbers that multiply to −12 and add to −1. They are 3 and −4.

*Movement:* the pairs appear one at a time with their sums. Each wrong sum fades. The pair 3 and −4 stays.

### How a check would hold the line

1. **One small checker** counts words, sentence length and screens. It uses no AI.
2. **A test in the platform's checks** runs it over every lesson file and every hint the platform builds. My measuring run did the same job in under a minute.
3. **Too long means the test fails** and names the file, the question and the count. For example: `l2-pr-1, hint 2: 35 words, limit 20`.
4. **Old ones do not block work.** Today's long ones go on a list. The list may get shorter, never longer. The platform already guards its page size this way.
5. **Teachers get a friendly note, never a wall.** Pre-Flight would say "This hint is 35 words. Students read short ones best (20 or fewer)." They can still publish.
6. **The lesson-writing guide gets the same numbers,** so new lessons start short.

**Shortening is not free.** Built-in sentences have matching Spanish, and some tests hold their wording. Each rewrite updates both.

## 6. The first slice, and the plan

Everything sits behind one switch, off as shipped, in the same place as the calculator techniques switch. With it off, students see exactly what they see today.

| Slice | What | Size | Done when |
|---|---|---|---|
| **0** | The checker, in report-only mode. No student sees a change. | Small | The numbers in section 2 come out of one command |
| **1. First to ship** | **Equations move.** Tile lands, terms cancel, new line appears. Play, Pause, Replay, reduce motion. Shorter "why" lines for those. | Small | All tests in section 4 pass. You try it on a school Chromebook. |
| **2** | **Graphs move.** Dots, rise and run, the line, the shading. | Medium | The 71 graph examples in today's lessons play |
| **3** | **More equations are played by the tool:** parentheses, fractions, decimals. | Medium to large | Most of the 84 Step Algebra examples that are words only today play as moves |
| **4** | Shorten the platform's own hints and tips. Turn on the failing test. | Medium | Built-in hints fit in 20 words, English and Spanish |
| **5** | Division, radicals and systems. Then worked solutions after closing. | Medium | Each kind has its own tests |
| **6** | Calculator, if techniques are on. Then maybe teacher recordings. | Large | A new design page first |

**Slice 1 is a trial, not the finish.** Only 12 questions in today's lessons play equations by the tool, so students would not see it often yet. Slices 2 and 3 are where it becomes normal. I would build 1 and 2 before turning the switch on for a class.

**Other plans this touches.** Two other design drafts are open: one on solving systems by substitution, and one on using the solver in more places. Both would change the same example boards. Whoever builds first should agree on one way to draw them. Calculator techniques stay with their own plan.

**What to watch in the trial,** using what is already recorded: after the example, did the next question on that skill go right more often? The platform already shows teachers that count.

**Dates.** Nothing starts before your yes. Nothing goes to `main` during the freeze, 5 to 8 January 2027.

## 7. Questions for you

1. **Is "the tool acts it out" what you pictured, instead of a video file?** I recommend yes.
2. **Should a step play when the student presses Next, and stop after each one?** I recommend yes, with a "Play" button to run them all.
3. **Do you want a voice?** I recommend no recorded voice. Read aloud already reads each step. We can revisit after the trial.
4. **Are the limits right: 15 words a step, 12 for a why, 20 for a hint?** I recommend starting there.
5. **Should teachers be warned or stopped when their hint is too long?** I recommend warned.
6. **May we shorten explanations inside lessons that already exist?** Your rule so far is to leave them alone. I recommend shortening the platform's own words first, and asking you again lesson by lesson.
7. **Which class tries it first?** I recommend one of your own Algebra I classes.
8. **Should there be a "record my own" tool for teachers one day?** I recommend yes, later, with its own page.

No question here needs AI while students work, and no student information leaves the platform.

## 8. What I did not check

- **Real classrooms.** I read nothing from production. Lessons edited in the live app may differ from the repository files.
- **A real school Chromebook.** I only slowed down a cloud computer, and only for the mock.
- **Students' own opinions.** The word limits come from the sample and good sense, not from a study.
- **Some small texts were not counted:** hints that live inside a tool's own stages, answer-format hints, Live Challenge, Recovery and Test Corrections. Reference cards were not counted either; one lesson uses them.
- **Double counting.** Whole examples and solutions are also counted step by step, so do not add the rows together. A question with changing numbers was measured with one set of numbers.
- **On a screen played by the tool,** I counted the board's lines and labels, but not the buttons.
- **Unmarked math.** Many lessons write math as plain text, such as 3x + 5. Each piece then counts as a word, so some counts run high.
- **The extra size (4 to 8 KB)** is an estimate, and so are the slice sizes.
- **Spanish.** I did not write or check Spanish for the five rewrites.
