# The solver on any question: the student sets up the equation and solves it

**Status: DESIGN, not built.** Builder-side design lane `claude/lane-solver-anywhere-design`, written 2026-12-20 against `main` `0d98233056b0`. Nothing under `src/`, `functions/`, `tests/` or `scripts/` changed. It **builds on** the accepted design `docs/plans/2026-12-20-solver-typed-substitution-design.md` (branch `claude/lane-solver-substitution-design`, decisions Q32 to Q39), whose section 6 already settled the main rules for this tool. This page does not reopen those rules. It finishes the parts section 6 left open, and it corrects one thing that design assumed (section 3, "One correction").

Mock-ups (static HTML, laptop and phone side by side): `docs/plans/2026-12-20-solver-on-any-question-design/index.html`.

| | |
| --- | --- |
| 01 The closed tool | 05 Readable, but the solver can't carry it |
| 02 Set-up, empty | 06 Solving (the relation workspace, because of the square) |
| 03 Set-up, ready | 07 Carrying the result back to the answer box |
| 04 Can't read it yet (not a mistake) | 08 What a teacher sets and sees |

---

## For the teacher: the first screen

**You said:** "Not sure if we have it but the solving tools should be accessible or an option to allow the solving to a question that is not even asking the student to use the solver. The student could set it up themselves and then use the tools to solve the equation themselves for a particular variable."

**Do we have it? No.** Today the step solver opens in only two ways. A question can be a solver question itself (step algebra, an "algebra" question, or a literal equation shown on the balance). Or a tool can open it as one step of its own work: systems, intercepts, Multiple Representations, and an authored "show the step" part. The question's type or its author decides; a student never does. No button opens the solver on any other question. Section 1 has the evidence.

**What was already decided (you accepted it on 20 December):** a **Solver** button in the question's tool bar. It is scratch work. The student types their own equation and picks the letter to solve for. It is **never graded and never sent**, and it is off unless the teacher turns it on for the assignment. It appears only on a short list of standards you approved (grade 8: volume, surface area, the Pythagorean theorem, distance). It never appears on a DOL, quiz or test before release, in Live Challenge or in an exam simulation. In grades 6 and 7 it appears only for a student with the calculator accommodation.

**What this page adds:**

| Question | Recommendation |
| --- | --- |
| Can the solver hand in the answer? | **No.** When the student's equation is solved, the result stays on screen next to the answer box ("Your result: h = 6"). The student types the answer. Nothing goes from the solver into the answer box, so **no grading code changes**. |
| What can a student still get wrong? | **The set-up** (the wrong formula, a wrong number, the wrong letter), the form of the answer (rounding, units, π), answering a different quantity (radius when the question asks for diameter), a negative length kept, and copying the result. The solver checks the student's algebra. It **never** checks the set-up against the question; doing that would give the set-up away. |
| What equations can it take? | One equation with one "=". It can solve for a letter that appears **to the first power** (other letters are fine: `A = ½bh` for h). It can also solve for a **squared letter when everything else is a number** (`6² + b² = 10²`). Anything else is refused **before** the student starts, with a plain reason. A refusal is never a silent failure and never a dead end halfway through. |
| Grade 8 with the calculator turned off | **No solver either** (S1). The solver checks every simplification the student types, so a student can use it to check arithmetic. It should never offer more than the calculator would. |
| What does the teacher see? | First, "used the solver" on the attempt, shown where "used the calculator" is shown today. Second, behind its own switch: the student's set-up equation and the moves they made, kept with that attempt's answer, so a wrong answer can be traced to a wrong set-up (S3). |
| Phones, keyboards, screen readers | On a phone the panel opens below the question, not on top of it, so the answer box stays in reach. Every control works from the keyboard. Status is read aloud. Nothing moves when reduced motion is on. |
| Speed | Nothing is added to the first load. The panel loads when the button is pressed. Nothing is parsed until the student presses Start. |

**One thing you should know:** with the approved list, the solver reaches **17 grade 8 items**, plus 18 grade 7 and 18 grade 6 items for students with the calculator accommodation. It reaches **no Algebra I item**. That is much narrower than "a question that is not even asking the student to use the solver". It is narrow on purpose, because a deny-list leaks: solving is hidden inside many items. Widening it is question **S8**, and I do not recommend widening it yet. Section 4(d) gives the reasons.

---

## 1. What exists today, from the code

### 1.1 The solver

| Part | Where | What it does |
| --- | --- | --- |
| The step solver | `src/StepByStepAlgebraCore.jsx` (3,332 lines) | The board for one equation. The student drags or taps + − × ÷ onto both sides (`OPERATIONS`, :105-110). It also offers cancellation, distribution, the structure tools and Simplify. It reads its equation from the question with `getInitialEquation` (:140-157) → `parseEquationInput` (`functions/shared/algebra/algebraAstEngine.mjs:119-147`), and the letter to solve for from `solveFor` / `objective.variable` (:121-123). |
| Simplify | `src/platform/algebra/simplify/SimplifyPanel.jsx`, `simplifyEngine.js` | The student types the simpler form of a side. The engine accepts only an equal side (`expressionsEquivalent`, `algebraAstEngine.mjs:1463`). |
| The structure tools | `src/algebraStructureTools.js`, `src/StepAlgebraStructureTools.jsx`, `algebraFactoringModel.js`, `algebraFractionSplitModel.js`, `algebraFractionReductionModel.js`, `algebraArrangeTermsModel.js` | Factor, split or reduce a fraction, rearrange terms. Each result is checked for equality. |
| The relation workspace | `src/MultiRelationAlgebraCore.jsx` (3,252 lines) on `functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs` | Inequalities, compound inequalities (at most three parts, :116), absolute value, squares (Take square root, :1278-1313, refused when it cannot prove the step keeps the solutions, :1300), radicals, factoring, the zero-product property, and claims of "No solution" or "All real numbers" (:1831-1837). |
| Which one opens | `src/platform/algebra/algebraWorkspaceRoute.js`, deciding through `functions/shared/serverGrading/stepAlgebraRouting.mjs:61-71` | **Any equation whose text contains `^2`, `|`, `abs(`, `<` or `>` goes to the relation workspace** (`needsMultiRelationWorkspace`, :61-66). Everything else goes to the step solver. |
| Support levels | `functions/shared/algebra/algebraSupportLevels.mjs` | Levels 1 to 5. **Level 1 (Guided) simplifies the other side for the student** (`autoSimplifyOppositeSide: true`). Level 3 (Standard) simplifies nothing. |
| The strategic hint | `getSuggestedMove`, `algebraAstEngine.mjs:1454-1461`; shown at `StepByStepAlgebraCore.jsx:2310-2331` and :3292 | **Names the next move** ("subtract 5"). Off where `hintsAllowed` is false (:459, :492). |
| The worked example and its replay | `src/platform/supports/workedExample/` (`examplePlayer.js`, `stepAlgebraReplay.js`), opened from `QuestionEngine.jsx:34-49` | Replays a solution of **the question's** equation. Today it is built eagerly when a step-algebra question opens: 302 parses against a budget of 100. The fix is being built (`WORKED-EXAMPLE-LAZY`, and the parse memory `SOLVER-PARSE-MEMO`, Q41). |
| Unreadable equation | `UnreadableEquationPanel`, `StepByStepAlgebraCore.jsx:401-420` | Tells the student "This question could not be loaded … Let your teacher know". **Wrong words for a student's own equation**: the scratch panel must never show it (section 4(b)). |
| Embedded use | The core's props `embedded`, `onStepGrade`, `questionRecord`, `hintsAllowed`, `onWorkStepsChange`, `onEquationChange` (:423-470) | With `embedded` and no `onStepGrade`, a host can mount the solver so that it grades nothing and spends no tries. Systems already does this (`AlgebraicSystemMode.jsx:423-431`). `MultiRelationAlgebraCore` takes `onStepGrade` and `questionRecord = null` in the same way (:651-653), and the tool layer has `NoTryCostScope` (`src/tools/shared/ToolRuntimeContext`). |

### 1.2 Where the solver mounts today

All of these are chosen by the question's type, its tool or its author. **None is chosen by the student.**

- `QuestionEngine.jsx`: `case 'stepAlgebra'` (:2762) → relation (:2767), intercepts (:2787) or the step solver (:2805); `case 'algebra'` (:2815-2820); `case 'literal'` with the balance workspace (:2834-2853); composed questions through `WorkflowRunner` (:2659; `WorkflowRunner.jsx:607-608`); "show the step" parts (`ShowTheStep.jsx:166`, through `MultiAnswerGrader`, `RichQuestionRuntime.jsx:95`, `PathResponseFields.jsx:21`).
- Tools: `RewriteLinearForm.jsx:221`, `AlgebraicSystemMode.jsx:423`, `EquationByEquationMode.jsx:32`, `EmbeddedInequalityRewrite.jsx:144`, `ProcessAlgebraMethods.jsx:85`.
- **My Math Path** uses the same QuestionEngine (`PathSessionPlayer.jsx:559`), so a Path solver question gets the solver. Path has no tool policy.
- **Assignments, DOLs, quizzes and tests** use the same QuestionEngine: through `assignmentWorkspaceView.jsx` and `SectionRecoveryRunner.jsx`, and secure items through `SecureExamQuestionPlayer.jsx` and `RichQuestionRuntime.jsx`.
- **Live Challenge** mounts QuestionEngine (`LiveChallengeStudent.jsx:173-191`, :701-736). A step-graded round can be a solver question (`stepAlgebra`, `algebra`, `literal`, :110). There is no free solver.
- **Searched for and not found:** `scratchSolver`, `SOLVER_ON_ANY_QUESTION`, `solverSwitches`, a work-bar Solver button.

### 1.3 The tools a question can offer today, and who allows each one

The work bar is drawn at `QuestionEngine.jsx:3181-3330`. Its buttons, in order: **Undo**, **Scratchpad** (drawing), **Calculator** (a keypad, or a graphing calculator loaded lazily at :197), **Reference sheet**, **Notes** (reference cards and guided notes), **Hint / Ask my teacher**, **Read** (read aloud), and **More** ("Start question over").

| Level | What it can say | Where |
| --- | --- | --- |
| **Question** | `calculatorPolicy` (`none`, `basic`, `squareRoot`, `scientific`, `graphing`, `teacherChoice`, `inherit`, `questionSpecific`); `calculatorMode`; `referenceSheet`; `assessedConstruct` (a computation item gets no calculator); `estimationRequired`. **No `toolPolicy` exists on a question.** `allowCalculator` exists nowhere. | `src/platform/policies/calculatorPolicy.js:3-11, :258-261`; `functions/shared/courseCalculatorRule.mjs:31-36`; `referenceSheets.js:104-110` |
| **Assignment** | `toolPolicy: { calculator: 'inherit', keyboard: 'auto' }`, and only those two keys. Nothing reads `keyboard`. Pre-Flight offers inherit, none, basic, square root, scientific, graphing. On ordinary work the question's own setting wins. On a DOL, quiz or test the stricter of the two wins. | `src/platform/contract/assignmentSchemaV5.js:221-225`; `preflightV5Review.js:11-26`; `LessonPreflightModal.jsx:1041-1044, :1853-1864`; `calculatorPolicy.js:318-350` |
| **DOL, quiz, test** | No hints (`functions/shared/activityPolicies.mjs:66, :92, :135`), so no Hint button, no reference cards and no guided notes. The calculator can only be made stricter. Verdicts are withheld until release (`verdictsWithheld={!showOutcomeFeedback}`, `QuestionEngine.jsx:2421, :2656, :2701, :2874`). **The scratchpad and read aloud stay.** | as listed |
| **Secure test and retest** | `questionRuntimePolicy.mjs` turns off every assistance capability: hints, worked solution, solution reveal, AI tutor, answer check before submit, immediate feedback, question replacement, practice escape, outside resources (:137-160, :187-208). An unknown mode is treated as a secure test (:217-218). The **server** strips hint material from secure items (`functions/lib/secureItems.js:101-103`). **The calculator is enforced in the browser only** ("the server never grades by calculator", `courseCalculatorSwitch.js:13-14`). | as listed |
| **Exam simulations** | Each preset fixes its own tools: SAT and ACT graphing, TSIA2 per item, ASVAB none, a course test by blueprint. | `src/platform/policies/examPolicyResolver.js:6-96, :179-195`; `secureExamTools.js:76-101` |
| **Grade (course)** | **Grades 6 and 7: no calculator from any teacher, assignment, question or exam setting.** The only exception is the calculator accommodation, and on a computation item that also needs `calculator-override-computation`. The switch is **on** on `main`. | `courseCalculatorRule.mjs:23-36`; `calculatorPolicy.js:273-285`; `examPolicyResolver.js:140-147`; `courseCalculatorSwitch.js:17` |
| **Accommodation** | The calculator accommodation (`calculator`, `calculator-basic`, `-scientific`, `-graphing`, and the computation override). Read aloud and graph paper come from `getStudentSupportPresentation`. Secure items keep every accommodation except `algebra-auto-apply` and drop every modification. | `calculatorPolicy.js:103-133, :355-361`; `src/studentSupport.js:63-73, :99-126`; `supportCatalog.mjs:93-100` |
| **District** | **No student tool is controlled by a district feature.** `DISTRICT_FEATURES` covers gradebook, attendance, notices, messaging, discipline, LMS, AI assist and recommendations. | `functions/shared/districtFeatures.mjs:24-45` |
| **Live Challenge** | The keypad calculator is offered; the graphing calculator is turned off (`graphingCalculatorAllowed={false}`, `LiveChallengeStudent.jsx:185`). The scratchpad is offered. No Hint button. Field rounds have no tools. | `LiveChallengeStudent.jsx:173-191`; `liveChallengeContract.js:52` |
| **My Math Path** | No tool policy. The calculator is decided by question, activity, support profile and course (`PathSessionPlayer.jsx:366-371`). | as listed |

**What the teacher sees today:** a "used the calculator" flag (`calculatorUsed`) travels with each attempt (`functions/shared/attemptPolicy.mjs:226, :388, :494, :634`; `attemptEvidenceEvent.mjs:62`). It is marked as **not** reducing mathematical independence (`false` in that row), and it shows in case review and the evidence timeline (`src/platform/caseReview/attemptAnalysis.js`, `studentCaseReview.js`, `src/platform/history/evidenceTimelineService.js`). The solver's "used" flag copies this exactly (section 4(f)).

---

## 2. What was already decided (accepted design, section 6), kept as it is

1. A **Solver** button after Calculator, under the build switch `SOLVER_ON_ANY_QUESTION` (off) and the assignment setting `toolPolicy.solver: 'off' | 'scratch'` (default `'off'`).
2. Shown **only if all of these hold**: the teacher turned it on; the question's `assessedConstruct` is on `SCRATCH_SOLVER_STANDARDS`; its `taskType` is not `reverseReasoning`; its family is not on the exclusion list (first entry: the ladder item); it is not itself a solver question; verdicts are shown; the runtime mode is not secure; it is not Live Challenge or an exam simulation; and in grades 6 and 7 the student has the calculator accommodation, read by **calling** the calculator's own rule.
3. It is scratch work: `onStepGrade={null}` and `questionRecord={null}`, a device-only draft (key suffix `:scratch-solver`), never synced, never submitted.
4. My Math Path: not now (Q39).
5. The teacher sees that it was opened, as a support use, in a later slice (Q37). **This page designs that slice: 4(f), slices E and F.**

---

## 3. One correction to the accepted design

The accepted design says that Start "opens the ordinary step solver". For the approved standards, **it usually would not**. Volume and the Pythagorean theorem are written with squares, and the router sends any equation containing `^2` to the **relation workspace** (`stepAlgebraRouting.mjs:61-66`). I checked this in node against `main`: `150π = π(5)²h`, `V = πr²h` and `6² + b² = 10²` all route to the relation workspace. The accepted mock-up 09 uses exactly `150π = π(5)²h`.

That is fine, and it is the right tool: the relation workspace divides both sides (I checked: dividing by `25π` and by `π(5)²` gives `(150π)/(25π) = (π(5)²h)/(25π)`), and it takes square roots safely (`b² = 64` → `|b| = √64`, then the two branches). But the panel must **open whichever workspace the router chooses**, through the existing route module, never by calling one core directly. Slice C's tests must include a squared set-up. Everything else in section 6 holds.

---

## 4. The design questions

### (a) Scratch tool or answer-submitter? **Scratch. The student types the answer.**

| Option | What it means for grading | Verdict |
| --- | --- | --- |
| **A. Scratch only; the student types the answer** (recommended) | None. The answer box and its grader are exactly today's. No new path into an answer. | **Recommended** |
| B. A "Use this result" button that copies the value into the answer box (not submitted) | The grader is unchanged, but a data path now runs from the solver into the answer. It must then be proven never to submit, never to fill a test, and never to reach a field of another type. It saves typing one number. | Rejected: little gain, a new thing to audit forever |
| C. The solver submits its final line as the answer | A second way to mark an answer right. The solver's "solved" is about the **student's** equation, not the question's. A correct solve of a wrong set-up would arrive as an answer, and the grader would need its own proof for it. | Rejected: forbidden by the brief and wrong in principle |

**Carrying the result back (option A):** when the student's equation is solved, a strip under the answer box reads "Your result from the solver: h = 6. Type your answer in the box." That strip is the same text the solver shows; it is drawn by the panel, outside the answer field, and goes nowhere (mock-up 04). On a phone this matters: the panel sits below the question, and without the strip the student would scroll back and forth to copy one number.

**What the solver guarantees, and what it cannot.** Each balanced move keeps the solutions. That holds except for multiplying both sides by an expression containing the letter, which is why the scratch panel offers only number and other-letter operands (4(c)). Each typed simplification is checked equal. So **the result is right for the student's own equation**. The student can still be wrong in:

1. **The set-up**: the wrong formula (`V = πr²` with no h), a wrong number (diameter 10 typed as the radius), the wrong unknown, or a number from a different part of the question.
2. **The letter chosen**: solving for r when the question asks for h.
3. **The answer's form**: π left in when the item wants a decimal, rounding to the tenth, units, a fraction when a mixed number is asked.
4. **What is asked**: the solver gives the radius, the question asks for the diameter; or it gives a side, the question asks for the perimeter.
5. **The sign**: `b = ±8` from a square root, and a length is not negative.
6. **Copying**: typing 8 when the result says 6.

The solver never says whether the set-up is the right one for the question. A "check my set-up" button would grade the set-up and give away the measured part of every item on the list. That is rejected in section 7.

### (b) How the student sets it up

**The entry.** One box, "Your equation", using the existing `MathInput` with the `equation` keypad profile (`src/MathInput.jsx:220`: the = key and the basic keys). Physical keyboard on a Chromebook; on-screen keypad on a phone. Below it, **"Solve for"** shows the letters of the typed equation as buttons (a radio group). It is empty until the student types. **No letter is pre-chosen**, because choosing the question's unknown would be a hint. The one exception is an equation with exactly one letter, where there is nothing to give away. Then **Start**.

**Nothing from the question is copied in.** The box starts empty. The question's own unknown is never suggested.

**When it is read.** When the student pauses typing (the solver's existing idle scheduler, `src/platform/math/idleMathSteps.js`) and when Start is pressed. Never on every key press (4(h)).

**Three outcomes, told apart in words, none a shake.** This is consistent with the no-shake slice now in audit (`SOLVER-NO-SHAKE`), whose rule is to shake only when the student commits mathematics that is wrong. A set-up is never judged right or wrong, so the set-up box **never shakes**:

| Outcome | Example | What the student reads | Start |
| --- | --- | --- | --- |
| **Can't read it yet** | `2x + = 7`, `(3x`, `x =` (an empty side), a trailing `\` | "I can't read this yet: the right side is empty." Uses the same reader as the step solver's typed sides (`typedSideReadable`, `src/platform/algebra/typedSide.js:30`), so the #841 trailing-backslash guard applies. | off |
| **Readable, but the solver can't carry it** | `sin(x) = 1`, `2^x = 8`, `3x + 2` (no =), `150π = π(5)²(6)` (no letter) | A named reason from the table in (c), with what the student can do instead. | off |
| **Ready** | `150π = π(5)²h`, solve for h | "Ready: solve for h." | on |

**There is no "wrong" outcome.** That is the honest difference between an unreadable entry and a wrong one: the panel can tell that something is unreadable, but it cannot know that a set-up is wrong without knowing the question's answer, and it is not given it.

**Choosing the letter.** Any letter of the equation. Literal equations and formulas are fine: `A = ½bh` for h, `P = 2l + 2w` for w, `C = 2πr` for r. `π` and `e` are constants, never letters to solve for. **Systems are not in the first version**: one equation only, because the systems workspace has its own screens and graders, and none of the approved standards needs a system (S5).

**Refused inputs, before Start:** no "=", more than one "=", inequalities (S5), no letter, the chosen letter missing, more than 4,000 characters (`MAX_EXPRESSION_LENGTH`, `functions/shared/algebra/safeMath.mjs:135`), and anything the hardened parser refuses (`REFUSED_EXPRESSION_FUNCTIONS`, :107).

### (c) Which equations the present engine can carry

Checked in node against `main` `0d98233` with the engine's own functions (`parseEquationInput`, `getEquationAnalysis`, `usesRelationWorkspace`, `parseRelationSource`, `applyBalancedOperationToRelation`, `takeSquareRootOfRelation`):

| Family | Example | Engine today | Scratch panel (recommended) |
| --- | --- | --- | --- |
| Linear in the chosen letter, numbers only | `2x + 5 = 11`, `3(x−2) = 2x + 4`, `x/3 + x/4 = 7`, `0.5x = 3.25` | Step solver; linear, one solution | **Carried** |
| Linear in the chosen letter, other letters as constants | `A = ½bh` for h, `P = 2l + 2w` for w, `C = 2πr` for r, `y = mx + b` for x | Step solver; parses (the linear check reads "not linear" only because it cannot sample other letters) | **Carried** |
| A squared letter, the rest numbers | `6² + b² = 10²`, `c² = 6² + 8²`, `150π = π(5)²h` (h is not squared) | Relation workspace; the square root is allowed when the other side is a non-negative number (`algebraRelationFoundation.mjs:1290-1296`) | **Carried** |
| A squared letter with other letters | `V = πr²h` for r | Relation workspace; **the square root is refused** ("cannot prove this step preserves the real solution set", :1300), so the student would get stuck after dividing | **Refused before Start:** "The solver can't take the square root when the other side has letters. Put in the numbers first." (S6) |
| No solution / every number | `x = x + 1`, `2(x+1) = 2x + 2` | Step solver; parses; it is "solved" only when the letter is isolated, so these never are | **Carried**, with one sentence when both sides lose the letter: "The letter is gone from both sides. Is what is left true or false?" It does not judge that answer; the student does. |
| The letter in a denominator | `1/x = 3`, `12/h = 4` | Step solver; parses; would need multiplying by the letter, which can add a false solution | **Refused:** "The solver can't solve when h is in a denominator yet." |
| The letter under a root, in an exponent or in a function; the letter multiplied by itself | `√x = 4`, `2^x = 8`, `sin(x) = 1`, `log(x) = 2`, `x·x = 9` | Parses; no tool can undo them, and `x·x` slips past the router's `^2` test | **Refused**, each with its own sentence |
| Inequalities, absolute value | `2x + 1 < 7`, `|x−3| = 5` | Relation workspace | **Refused in the first version** (S5) |
| Not an equation | `3x + 2`, `2x = 4 = 2x`, `h` | `parseEquationInput` throws "…require one equation with one equals sign" (:146) | **Refused:** "Write an equation with one = sign." Never the solver's own message, which is written for a teacher. |
| No letter at all | `150π = π(5)²(6)` | Would parse | **Refused:** "Your equation needs a letter to solve for." **It is never evaluated as true or false**, or the panel would become a calculator (section 5). |

**How the check is made.** A new pure module, `src/platform/algebra/scratch/scratchSetup.js`. It **reads** the engine's functions and changes none of them. It walks the parse tree and finds where the chosen letter appears: to the first power, squared, under a root, in an exponent, in a denominator, or in a function. It then tests linearity by sampling every **other** letter at fixed values, as `stepAlgebraEquivalence.mjs:44-53` samples. Its answer is one of `{ ready, workspace: 'step' | 'relation' }` or `{ refused, reason }`. One reason sentence is written per row above. The route module still makes the final choice of workspace, so the panel and the router cannot disagree.

**After Start, a dead end is still possible in principle.** A student can make the equation harder: for example, multiplying by the letter. So in the scratch panel the **operand of × and ÷ may not contain the solve-for letter**: "Multiply or divide by a number or another letter here." The relation workspace already refuses this for radicals (`RADICAL_VARIABLE_FACTOR_REASON`, :445). And **Start over** is always on the panel: it puts back the student's own set-up.

### (d) Where it is offered, and where it must not be

The rules of section 2 stand. Here is the reasoning case by case, including the cases the owner's words invite:

| Context | Offered? | Why |
| --- | --- | --- |
| A question whose skill **is** solving (`3x + 5 = 20`, "which value makes it true", a modelling item that ends in a solve) | **No** | "The student still does every step" is true, but it is not enough. The solver keeps both sides balanced for them and refuses every wrong simplification as soon as it is typed. It also says when they are done. What such an item measures is whether the student can solve **accurately without that checking**. With the solver, every student who finishes is right, so the item measures nothing. |
| A question that measures **set-up** ("write an equation for…") | **No** | The set-up is the answer. The solver adds nothing honest, and solving the equation could let a student check a guessed equation against a known answer choice. |
| A question where solving is the means (volume, surface area, the Pythagorean theorem, distance) | **Yes**, on the approved list | This is the owner's case: the student sets up a formula and then needs the algebra. The set-up and the geometry are what is measured. |
| Reverse-reasoning items on those standards ("the volume is 150π; find the height") | **No** (already excluded) | There, solving the formula for the unknown **is** the item. |
| DOL, quiz, test before release; secure test and retest | **No**, and Pre-Flight shows it locked off on a secure test | Verdicts are withheld, and a solver that checks every step is an assistance that a secure mode turns off. **Enforcement is in the browser**, like the calculator's. Nothing is sent, so a server check would have nothing to refuse. Section 5 says what that leaves. |
| STAAR-style items, exam simulations | **No** | Each simulation keeps the exam's own tools. STAAR's own tools do not include a solver. |
| Grades 6 and 7 | Only with the calculator accommodation, read by the calculator's own rule | The owner's rule: "6 and 7 STAAR are no calculator so the calculator should never be available to those students unless they have an accommodation." A solver that checks arithmetic falls under it. |
| **Grade 8 where the calculator is off for that question** (teacher set none, or a computation item) | **No** (new, S1) | Same reason as grades 6 and 7: the solver is an arithmetic checker. It should never offer more than the calculator would to that student on that question. The resolver asks `resolveCalculatorPolicy` and requires `available`. |
| Live Challenge | **No** | A race. A tool some players open and others do not changes who wins, and the rounds already choose their tools. |
| My Math Path | Not now (Q39) | No assignment to hold the teacher's choice. |

**Who decides.** The owner decides the list of standards: one file, changed only with his yes. The question's author decides nothing new; the item's standard and task type decide. The teacher decides per assignment in Pre-Flight, default off. A district decides nothing in the first version (S7). The platform build switch is off.

**The default: off unless turned on.** Recommended, for three reasons. With it off, every screen is exactly today's. A teacher who has not seen the tool cannot be surprised by it in a graded assignment. And the first grading period of use is the evidence needed for S8. The case for on-by-default is real: students who would benefit never see it unless the teacher knows. But it does not outweigh a tool appearing in a graded assignment the teacher did not choose.

### (e) Does it give away what is being assessed? Case by case

| Case | Does the solver give it away? | What the design does |
| --- | --- | --- |
| Find the height of a cylinder from its volume | **Yes, if this is a reverse-reasoning item**: the solve is the item | Excluded by task type |
| Find the volume of a cylinder | No solving needed. A student could type `V = π(5)²(6)` and use Simplify to check the arithmetic | Calculator-equivalent; offered only where the calculator is available (S1) |
| Pythagorean theorem, find the hypotenuse | Gives the algebra: `c² = 6² + 8²` → `|c| = 10`. Leaves the theorem, which sides are legs, and the sign | Allowed: the theorem is what 8.7C measures |
| Ladder against a wall ("how high?") | Solving for a leg is the item | Excluded family |
| Distance between two points (8.7D) | Gives the algebra after the student writes `d² = 3² + 4²` | Allowed: the set-up is measured |
| A "which value makes it true" choice item | The student could type each choice's equation and solve | Not on the list (the standard assesses solving) |
| A systems word problem | Not reachable: one equation only | – |
| Surface area | Usually no solving at all; possible arithmetic checking | S1 |
| Grade 6/7 area items, accommodated student | Arithmetic checking, which the accommodation already permits | Follows the accommodation |
| Equation-type answers (6.8 "triangle-equation") | Already excluded (reverse reasoning) | – |

**What the solver's own tools would give away if left on, and so are turned off in the scratch panel:** the strategic hint names the next move (`getSuggestedMove`), so `hintsAllowed={false}`. Support level 1 simplifies for the student, so the level is pinned to **3, Standard**, whatever the question's own level says. The worked example replays a solution, so it is not mounted: the panel has no worked example. The relation workspace's "No solution" and "All real numbers" claims say whether a claim is true; they are kept, because they judge the student's own equation, which the student wrote.

### (f) What is recorded, and what the teacher sees

| Record | What | When | Who builds it |
| --- | --- | --- | --- |
| **The draft** | The set-up, the chosen letter and the board, in `localStorage` under the question's draft key plus `:scratch-solver` | Always (accepted design) | Builder, slice C |
| **"Used the solver"** (`scratchSolverUsed`) | A support flag on the attempt, exactly like `calculatorUsed`: set when the student presses Start (not merely opens the panel); `reducesMathematicalIndependence: false` (S4) | Slice E, behind its switch | **Integrator**: `functions/shared/attemptPolicy.mjs`, `functions/shared/attemptEvidenceEvent.mjs`. The device side is the builder's. |
| **The set-up and moves as evidence** | The last set-up equation (parsed and re-printed, never raw text), the letter, at most 12 move descriptions as the solver's work list names them ("Divided both sides by 25π"), and the result line. At most 1 KB. Stored with **that attempt** in the answer-history record from #843 (`studentAnswerHistory`, first attempt plus the latest nine). The teacher can then see that attempt 1 used the diameter as the radius and attempt 2 fixed it. | Slice F, behind its switch **and** only while capture C1 is on (stamping on, C1 on: `functions/shared/studentAnswerHistory.mjs` switches) | **Integrator**: `functions/shared/studentAnswerHistory.mjs`, `functions/lib/studentAnswerHistoryStore.js`, `functions/shared/submissionEnvelope.mjs` (normalising the bounded field), and the server function `ingestStudentSubmissions` (`functions/gradingFunctions.js:1081`) through them |

**What the teacher sees:** "Used the solver" beside "Used the calculator" in case review and the evidence timeline, the same places that flag is shown today. Once slice F is in and a teacher view of the answer history exists, the set-up and moves under that attempt's answer. **No teacher view of the answer history exists yet** (only the server reads it; `firestore.rules` lets no browser read it). So the evidence is collected first and shown when that view is built. That is stated plainly, not hidden (S3).

**Never recorded:** keystrokes, every set-up the student tried before the last one, time spent, and anything about a student who opened the panel but never pressed Start.

**Grading is untouched by both records.** The flag and the evidence are fields a grader never reads. Slice E's and F's tests run today's grading fixtures with and without the fields and compare the verdicts field for field.

### (g) Phone, keyboard, screen reader, reduced motion

- **Laptop and Chromebook** (1366 wide): the panel opens **beside** the question, as in accepted mock-up 09. The answer box stays visible. The result strip sits under it.
- **Phone** (390 wide): the panel opens **below** the work bar in the page flow. It is not an overlay, so the answer box can always be scrolled to. Tapping "Your equation" opens the keypad. The board wraps as the solver already does on phones (`fitEquationSide`, `phoneSideColumnWeight`). A "Back to the answer" link sits at the bottom of the panel.
- **Keyboard:** the Solver button is in the work bar's tab order. Opening the panel moves focus to "Your equation". The letters are a radio group (arrow keys); Start is a button (Enter). Inside, the solver's own keyboard routes stand (`KEYBOARD_PLACEMENT_ROUTE`). **Escape** closes the panel and returns focus to the Solver button. Closing keeps the draft.
- **Screen reader:** the panel is a labelled region, "Solver, scratch work, not graded". The three set-up outcomes go to a polite live region. The result is announced: "Solved for h: h equals 6. This is scratch work. Type your answer in the answer box." Mathematics is spoken through `spokenMathValue`.
- **Reduced motion:** the panel opens with no animation, and the solver's own motion follows `prefersReducedMotion` (`src/motionPreference`), as it does today.
- **Large text, high contrast, declutter, translation:** the same support presentation as the calculator panel (`getStudentSupportPresentation`), as the accepted design says. The accepted design left the solver's growth with large text unchecked, and this page carries that over: slice C checks it in a browser.

### (h) Performance

- **First load: nothing.** The Solver button is a few lines in QuestionEngine, which is already a lazy chunk (`src/app/lazyScreens.js:25`). The panel, the set-up check and the route call are `lazy(() => import('…/ScratchSolverPanel.jsx'))`, fetched on the first press. Both solver cores are already in the QuestionEngine chunk (`QuestionEngine.jsx:14-17`), so the panel adds only its own code. `scripts/check-first-load-budget.mjs` must show zero change.
- **Opening the panel parses nothing.** The set-up is read when the student pauses typing, and at Start. The board mounts only at Start.
- **The panel never appears on a step-algebra question** (condition 3), so it can never add to the 302 parses measured there.
- **Built after `SOLVER-PARSE-MEMO`** (Q41) is on `main`, so the board inside the panel opens with the parse memory. Slice C measures parses from Start to the first drawn board with the housekeeping lane's method (`docs/plans/2026-12-19-step-algebra-parse-count.md`) and pins a budget.

---

## 5. How a student could misuse this, and what the design does about it

| Misuse | What stops it, or what is left |
| --- | --- |
| Use it as a calculator: type `x = 150π/(25π)` and use Simplify to check 6 | Possible, by design. It is calculator-equivalent, so it is offered only where the calculator is available to that student on that question (S1), and in grades 6 and 7 only with the accommodation. A set-up with no letter is refused, never judged true or false. |
| Guess-and-check: type guesses into Simplify until one is accepted | The same answer: it is never better than the calculator already on screen. Slips are not recorded in scratch, and no tries are spent (`NoTryCostScope`). |
| Use it on a solving item | Not offered there: the allow-list, plus the reverse-reasoning and family exclusions. |
| Test a guessed set-up against a choice item | Solving four candidate equations is possible on an allowed choice item. It is what the student could do with a calculator, and the set-up is still theirs. |
| Open it on a test with a tampered browser | Enforcement is in the browser, like the calculator. A student who can tamper with the page can also use any solving app; the protection on a test is the proctor and the lockdown, not this tool. Nothing from the panel reaches the server in either case, so it cannot change a grade. |
| Get the answer from the panel into the answer box without typing | There is no path. A source-contract test holds that the panel imports nothing from the answer or grading modules, and a spy test that no answer setter is called. |
| Forge "used the solver" off, or forge evidence | The flag only records; it changes no score. The evidence is bounded, re-parsed on the server, and drawn as mathematics, never as page markup. |
| Put words in the equation box for a teacher to read | The box takes mathematics. The evidence is the parsed expression re-printed, so words come out as products of letters. Bounded to 1 KB. |
| Leave scratch work on a shared Chromebook | The draft lives under the question's draft key. **Unchecked:** whether every host's draft key names the student. Slice C checks it, and the panel adds the student's id to its own key if it does not. |
| Slow the device with a huge equation | Capped at 4,000 characters by the hardened parser, and read only when typing pauses. |
| Use it in Live Challenge to win | Not offered. |
| A grade 7 student in a class whose course is set wrongly to grade 8 | The same exposure the calculator has today. The fix is the class's course, not this tool. |

---

## 6. How it is built: slices, each alone, each behind a switch that is off

Each slice is cut alone on current `main`, with its switch-ledger records and tests. **I** marks the integrator's side, under the territory list in `two-leads.md`. These replace the accepted design's single slice 9 with smaller pieces. Slices 1 to 8 of that design are unchanged.

| Slice | What | Files (new or changed) | Grading code? | Tests would prove |
| --- | --- | --- | --- | --- |
| **A** | Switch and resolver | `src/platform/policies/solverSwitches.js` (`SOLVER_ON_ANY_QUESTION = false`), `src/platform/policies/scratchSolverPolicy.js` (pure), `SCRATCH_SOLVER_STANDARDS` | No | One row per condition of section 2, plus S1's calculator condition. Each goes red when its condition is removed. The grade 7 student without and with the accommodation; a computation item with and without the override; a free-text construct; reverse reasoning; the ladder family; a secure mode; withheld verdicts; Live Challenge; a simulation. Off → nothing is offered. |
| **B** | The set-up check | `src/platform/algebra/scratch/scratchSetup.js` (pure; reads the engine, changes none of it) | No (reads `functions/shared/algebra/*` and `stepAlgebraRouting.mjs`, unchanged) | Every row of 4(b) and 4(c), including the router agreement (`150π = π(5)²h` → relation), `x·x = 9` refused, no letter refused and never evaluated, `π` never a letter. The unreadable cases use the same reader as `typedSideReadable` (the #841 case). |
| **C** | The panel and the button | `src/platform/algebra/scratch/ScratchSolverPanel.jsx` (lazy); `QuestionEngine.jsx` (the button, the result strip); the route module call | No | Off → today's work bar, byte for byte. A source contract that the panel imports no answer, grading or submission module. A spy: no submission, no draft sync, no `onStepGrade`. The board mounts with `embedded`, hints off, level 3, no worked example. × and ÷ refuse the solve-for letter. Escape returns focus. First-load budget: zero change. A parse budget from Start. Browser drivers at 1366 and 390 for mock-ups 01 to 05, including a squared set-up. Large text checked in a browser. |
| **D** | Teacher setting | `assignmentSchemaV5.js` (`toolPolicy.solver`, default `'off'`), `preflightV5Review.js`, `LessonPreflightModal.jsx` | No | The default is `'off'`. Old assignments read as `'off'`. Round-trip. Locked off on a secure test. The words of mock-up 06. |
| **E (I)** | "Used the solver" | `functions/shared/attemptPolicy.mjs`, `functions/shared/attemptEvidenceEvent.mjs` (one row each, beside `calculatorUsed`); device: `supportUseMemory.js`, `QuestionEngine.jsx`'s `attemptSupportUsageFrom`; teacher: `attemptAnalysis.js` label | **Yes: the attempt record** | Today's attempt fixtures produce identical records with the flag absent. The flag never changes `isMathematicallyIndependent` (S4) or any score. Case review shows the label. |
| **F (I)** | Set-up and moves as evidence | `functions/shared/submissionEnvelope.mjs` (bounded `scratchWork`), `functions/shared/studentAnswerHistory.mjs`, `functions/lib/studentAnswerHistoryStore.js`; changes what `ingestStudentSubmissions` stores (and the recovery path that records attempts, `gradingFunctions.js:1297`) | **Yes** | Without the field, every record is byte-identical to today. Over 1 KB is cut. Raw text is never stored, only the re-printed parse. Written only while C1 and stamping are on. No grader reads it: verdicts are identical with and without it. Emulator: a record carries its district. |

**New server functions: none.** One existing function changes what it **stores**, not what it decides: `ingestStudentSubmissions` (slice F, through the shared modules above). With the switch off, or C1 off, it answers and stores exactly as today. The proof is a test that runs today's submissions through it with and without the field and compares field for field.

**Order:** A, B, then C (after `SOLVER-PARSE-MEMO` is on `main`), then D. E can go in parallel on the integrator's side. F goes last, after S3. Nothing is turned on before the owner's yes for the switch.

**Switch-ledger:** every `src/` hunk of A to D and every `functions/` hunk of E and F gets its box, with notes in `docs/plans/switch-ledger/notes/solver-anywhere.md`.

---

## 7. Considered and left out, and why

- **"Check my set-up"**, a button that says whether the equation fits the question. It grades the measured part of every allowed item and puts an answer key on the device.
- **"Use this result"**, which copies into the answer box: section 4(a), option B.
- **Systems, inequalities, absolute value** in the first version: none of the approved standards needs them, and each brings its own workspace (S5).
- **Solving for a squared letter among other letters** (`V = πr²h` for r): the engine refuses the square root. Building that root safely is a grading-side change of its own (S6).
- **A standalone solver page** outside any question (homework help from paper). It is useful, but it is a new screen with its own rules for grades 6 and 7. Asked separately if wanted.
- **"Solver unlocked after the set-up part is answered"**: on a two-part item, the student submits the equation (graded) and then gets the solver for the solve. This is a clean way to widen the tool to Algebra I set-up items without giving away the set-up. It needs composed-question authoring work, so it is noted for later (it belongs with S8).
- **A district feature for the solver**: section 2 kept the decision per assignment. Adding a feature now would read as off for the current district until its record is rewritten (`AGENTS.md`, "District records"), and nobody has asked for one (S7).
- **Recording every set-up tried, or keystrokes**: more than a teacher needs, and more student data than the purpose justifies.
- **Showing the solver on a step-algebra question**: it already *is* the solver.
- **Server-side enforcement on tests**: the panel sends nothing for a server to refuse. The calculator has the same browser-only rule.

---

## 8. Questions for the owner

Each has a recommendation and says what waits on it.

- **S1. In grade 8, should the solver be offered only where the calculator is available to that student on that question?** (A teacher who sets the calculator to none, or a computation item, also gets no solver.) *Recommended: yes.* The solver checks arithmetic, so it should never offer more than the calculator. *Waits:* slice A.
- **S2. Should the student type the answer, with the solver's result shown beside the answer box but never copied into it?** *Recommended: yes.* *Waits:* slice C.
- **S3. Should the student's set-up and moves be kept with each attempt as evidence for the teacher?** At most 1 KB, kept in the answer-history record, only while that capture is on. There is no teacher screen for it yet; it is collected first. *Recommended: yes, as slice F, after the "used the solver" flag (slice E).* *Waits:* slices E and F.
- **S4. Should using the solver count against "worked independently", as a hint does, or not, as the calculator does not?** *Recommended: not, like the calculator.* The student still does the set-up and every move. *Waits:* slice E.
- **S5. First version: one equation only, with no inequalities, absolute value or systems?** *Recommended: yes.* *Waits:* slice B.
- **S6. First version: refuse "solve V = πr²h for r" (a squared letter with other letters) before the student starts?** The engine cannot take that square root safely. *Recommended: yes.* *Waits:* slice B.
- **S7. No district on/off switch for the solver in the first version?** It stays per assignment, as you decided, until a second district asks for one. *Recommended: yes.* *Waits:* nothing.

**Put apart: I cannot recommend on this yet.**

- **S8. Widen the solver beyond the approved standards toward "any question"?** Your words reach further than the list does: 17 grade 8 items, none in Algebra I. Every widening I can see either puts the solver on items that measure solving, or needs work first: the "solver after the set-up part" idea in section 7, or a per-question approval by the author, which a deny-list's leaks show is unreliable. I would decide after one grading period of use on the approved list, when teachers can say where they wanted it and the evidence of slice F shows what students did with it. *Waits:* nothing is built for it now.
