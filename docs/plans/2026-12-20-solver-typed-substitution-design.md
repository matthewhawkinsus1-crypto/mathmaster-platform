# Typed substitution inside the step solver, and the solver on any question

**Status: DESIGN, not built, not yet audited.** Builder lead's lane `claude/lane-solver-substitution-design`, written 2026-12-19 against `main` `fb879ab8`. Nothing under `src/`, `functions/`, `tests/` or `scripts/` changed. An audit lane reads this before the owner sees it; the integrator then answers BUILD or the changes it needs (`docs/handoffs/two-leads.md` on `origin/claude/district-platform-phase2`, "Before any build lane starts").

## For the teacher: the first screen

What you asked for, and what this design does:

| You said | What the design does |
| --- | --- |
| "click the variable and substitute out; the student has to type the parenthesis and what they are replacing the variable with" | The student clicks the x (or drags the given value onto it, as today). Each x turns into an **empty box**. The student types `(`, the value, `)` into it. Nothing is filled in for them. Pictures 02 to 08. |
| "the substitution steps are happening outside of the step algebra solver" | True today in **every** tool (table in section 1: 15 places, none inside the solver). The design makes substitution **one step of the solver itself**, written once, and moves the tools onto it one by one. |
| "dragging in to replace the variable" is fine | Kept. A drag only opens the box; the typing is still the student's. |
| A click on an operation that is let go "shakes like the student was incorrect" | **Already fixed on `main`** by pull request #827 (merged 2026-12-19): a press that does not travel 6 px is no longer a drop. It reaches students with the next release you run. This design also removes the shake from **five other** places where nothing was wrong (section 5). |
| The solving tools available on a question that does not ask for them | A **Solver** button in the tool bar, off unless you turn it on for the assignment. The student types their own equation and picks the letter to solve for. It is scratch work: **never graded, never sent**, and never offered on a secure test, in Live Challenge, or on a question that is itself assessing solving or computation (section 6). |

**Two switches, both off.** With both off every screen is exactly today's (pictures 01 and 12). A teacher turns each on per assignment in Pre-Flight's Tools (picture 10).

**One rule to decide (question 1 at the end):** the design requires parentheses **every time** (`2(3) + 5`, not `2·3 + 5`). A missing pair that changes the meaning (`2−3` for x = −3, `23` for x = 3) is a mistake and shakes. A missing pair that changes nothing (`3 + 5` for `x + 5`) is a reminder, not a mistake: no shake.

Pictures (each at 1366×768 and 390×844, `docs/design/solver-substitution-2026-12/`):

| | |
| --- | --- |
| 01 Off: today's systems step, the tool writes it | 07 An expression (systems), and the wrong variable |
| 02 Pick the variable | 08 The committed step in the work |
| 03 Type the parentheses and the value | 09 The solver on a question that does not ask for it |
| 04 A negative without parentheses: a mistake | 10 What a teacher sees |
| 05 Reminders that are not mistakes | 11 The click-without-drag fix |
| 06 Several places: one box per x | 12 Off: the tool bar exactly as today |

![Pick the variable](../design/solver-substitution-2026-12/02-pick-variable-desktop.png)
![Type the replacement](../design/solver-substitution-2026-12/03-type-replacement-desktop.png)

---

## 1. Inventory: every place a student substitutes today

**How it was made.** One read-only search (an agent of this lane) and then my own reading of every row's key lines. Commands: `grep -rli "substitut" src/ functions/shared functions/lib`; `grep -rlE "plugIn|plug_in|evaluateAt|evaluate_function|function_evaluation|SystemsSubstitution" src/ functions/shared`; `grep -ni "substitut"` on each solver file; `grep -rn "<VariableDropEquation|<SubstitutionToken|<MathDragToken" src`; `grep -rn -i "substitut|evaluate" src/components/liveChallenge/`; `grep -n -i "substitut|plug|evaluat|literal"` on the Show the Step, `LiteralGrader.jsx` and `literalWorkspace.js` files. I re-read the lines marked ✔.

**The finding: nowhere does a student write a substituted line.** The student picks a token and a target (or which variable is 0), and the tool writes the line, parentheses included. The solver files never substitute: they only receive a line a tool already wrote (`AlgebraTermRow.jsx:4-7` draws the tool's `1(…)` group as `(…)`; `StepByStepAlgebraCore.jsx:1411` is the only solver sentence that mentions substitution, "The substitution created a distributive step"). No server grader marks the substitution itself; they grade what comes after it.

| # | Place | What the student does | What the tool does for them | Where it is checked | In the solver? |
| --- | --- | --- | --- | --- | --- |
| 1 | Systems 2×2 by substitution: `src/tools/systemsWorkspace/AlgebraicSystemMode.jsx` `SubstitutionToken` :213, `VariableDropEquation` :226, `attemptSubstitution` :957 ✔ | Drags the isolated expression onto a variable of the other equation, or clicks it and then the variable (:249 ✔) | `substituteVariable` writes the whole line with `(…)`, `1(…)` or `-1(…)` (`functions/shared/toolMath/systemsWorkspace/algebraicSystemsEngine.mjs:314-358` ✔), then opens the solver on it with `autoOpenDistribution` (:1925) | Device: which equation, which variable, does it parse (:959, :969). Server: `functions/shared/serverGrading/tools/systemsWorkspace/algebraic.mjs` grades only the final values and the check. The embedded solver sends no steps (`onStepGrade={null}`, :431 ✔) | Outside; the solve after it is inside |
| 2 | Systems 3×3: `SubstitutionReductionMode.jsx` :668-690; `substitutionReduction.mjs` `attemptTargetSubstitution` :233-280 | The same drag or click, into each other equation | Same engine (:255) | Device: source, already done, wrong variable (:236-245). Server: `algebraic.mjs` via `gradeReduction` (:671) | Outside |
| 3 | Back-substitution, 2×2 (`AlgebraicSystemMode.jsx` :1290-1298) and 3×3 (`substitutionReduction.mjs` :507, :532-538) | Drags the solved value onto a variable | Writes the line, opens the solver | Device: variable and destination. Server: final values | Outside, then inside |
| 4 | Check in the original equations, 2×2 (:2098-2135) and 3×3 (`OriginalEquationsVerification.jsx` :55-92) | Drags each value onto its variable, then **types each side's value** | Writes the substituted line (`substituteIntoEquation`) | Device `checkVerification` (:598); server `twoByTwoVerificationValid` (`algebraic.mjs:192`), `verificationEntryValid` (:622) | Outside |
| 5 | A substitution that cancels every variable: `SubstitutedStatementEntry.jsx` | Types both sides of the statement, says what it means | Nothing | `degenerateSubstitution.mjs:72`; server `algebraic.mjs:203-208` | Outside |
| 6 | Linear intercepts: `LinearInterceptsOrchestrator.jsx` :280-310, :452-493; `tools/stepAlgebra2/LinearIntercepts.jsx` :161-170 | Picks which variable is 0, drags the 0 onto it, presses "Substitute and solve" | Shows `A(0) + By = C`, then opens the solver on `By = C` with the zero term **already removed** (`linearInterceptsMath.mjs:122-153` ✔) | Server checks the sub-solve's steps against `interceptSubEquationQuestion` (`stepAlgebraStepVerification.mjs:941-942`) | Outside, then inside |
| 7 | Multiple Representations "Substitute 0 and solve": `ProcessAlgebraMethods.jsx` `SubstituteZeroMethod` :168-250 | Picks x or y | `substituteZeroInto`, a text replacement with `(0)` (`functions/shared/toolMath/representationBridge/lmrProcessVerify.mjs:439-448` ✔) | Shared device/server verifier `substituteZero` (:762), server `serverGrading/tools/representationBridge/lmr.mjs` | Outside, then an embedded solver |
| 8 | Solve for b, slope formula: `ProcessMethods.jsx` `SolveForBMethod` :109-132, `FormulaSlots` :135-150 | **Types each value into a labelled slot** (y₁, m, x₁) | Nothing | `lmrProcessVerify.mjs:985-1003`, :898-916 (both sides) | Outside |
| 9 | Evaluate at x: `ProcessMethods.jsx:61` | Types an x and the y there | Nothing | `lmrProcessVerify.mjs:1009-1024` | Outside |
| 10 | Radical candidate check: `MultiRelationAlgebraCore.jsx:3050-3066` → `RelationRadicalTools.jsx:455-475` | Types each side's value for each candidate | Nothing | Device: readable only; server `gradeRadicalRelation` (`stepAlgebraRadicalGrading.mjs:171-197`) | Drawn inside the relation solver's screen, separate component |
| 11 | Inequality test point: `StudentBuildInequalityMode.jsx:446-478`, `InequalityBuildPanels.jsx:215-242` | Types the value of a line the tool wrote, then Yes/No | `substitutedText` writes `2(6) + 3(4)`, parentheses **only where needed** (`testPointSubstitution.js:49-67` ✔) | Server grades only the Yes/No (`graphical.mjs:247-250`); whether the typed values are checked there: **unsure** | Outside |
| 12 | Composition: `FunctionOperationsLab.jsx` :49, :131 | Types the whole composed expression | Nothing | `functionOperationsLab.mjs:73-80` | Outside |
| 13 | Polynomial value P(r): `PolynomialWorkshop.jsx:101-103` | Types the number | Nothing | `serverGrading/tools/polynomialWorkshop.mjs:144` | Outside |
| 14 | `InverseCompositionLab.jsx:67-70` | Types f(g(x)) and g(f(x)) values | Computes the key | `inverseCompositionLab.mjs:78-89` | Outside |
| 15 | Worked-example replay: `src/platform/supports/workedExample/stepAlgebraReplay.js:155-172` ✔ | Watches | Its own `substituted()` wraps the value in parentheses and simplifies | Not graded | Outside (display) |

Searched and **not** found: Live Challenge (no "substitut" or "evaluate" in `src/components/liveChallenge/`; its step-graded tools are `stepAlgebra`, `algebra`, `literal`, `LiveChallengeStudent.jsx:110`); literal equations and formulas (`LiteralGrader.jsx`, `literalWorkspace.js`: solve for a letter only, never plug in); Show the Step checkpoints.

**What the inventory says about the design.** There are **five separate substitution writers** (rows 1-3 the systems engine, 6 the intercept math, 7 a text replacement, 11 the test-point writer, 15 the replay) with **three parenthesis conventions**: always (systems, replay), always `(0)` except a lone variable (row 7), only where needed (row 11). A student moving between tools today sees three rules. One shared step fixes that as a side effect.

## 2. The interaction

### 2.1 What the student does

1. **The given is on screen.** A "Given" chip shows `x = −3` (from the question) or, in a multi-step tool, "From your step 1: `y = 2x + 1`" (picture 07). The chip is draggable, as today's `SubstitutionToken` is.
2. **Pick the variable.** Click (tap) any `x` on the board, or drag the chip onto one. The **Substitute** button in the solver's tool row is the keyboard route: it moves focus to the first variable, arrows move between variables, Enter picks. A click on a variable that has no given says which variables have values. No shake: picking is not an answer (picture 02).
3. **Every `x` becomes an empty box** at once, in the board's own equation (picture 06). Substitution replaces every occurrence, so a partly substituted line is never a state the solver holds.
4. **Type into each box,** in one math box under the board labelled "Replace x with", which edits the box that is active ("Box 2 of 2"). Tab, Shift+Tab or a tap on a box moves between boxes. The box on the board mirrors the typing live.
5. **Check.** Each box is judged (2.3). When all are accepted the line is committed as one step: "Substituted x = −3: y = 2x + 5 → y = 2(−3) + 5" (picture 08). Undo removes it like any step. Cancel closes the boxes and changes nothing.

Rejected: (a) typing the **whole new line** in one box: it tests copying the rest of the equation, makes a typo anywhere look like a substitution error, and the owner asked for "the parenthesis and what they are replacing the variable with", not the line; (b) a fill-in box **inside** a read-only MathLive formula (MathLive 0.110's prompts, `getPromptValue` in `node_modules/mathlive/types/mathfield.d.ts`): no MathMaster field uses it today (`grep -rn "placeholder\[" src` found nothing), and it would bypass `MathInput.jsx`'s keypad, focus hand-off, accessible name and phone viewport work; one ordinary `MathInput` below the board keeps all of that; (c) typing once and filling every box: the owner asked for more work, not less (question 2).

### 2.2 What is typed, where, on each device

The box is the existing `MathInput` with bracket matching on (`mathField.smartFence`, `src/MathInput.jsx:542`): typing `(` draws a grey `)` that becomes real when typed or when the student moves past it.

| Device | Keys for `(−3)` |
| --- | --- |
| Chromebook keyboard | `(` is Shift+9, `−` is the minus key, `3`, `)` is Shift+0. Enter = Check. |
| On-screen keypad (desktop or touch) | The keypad of the "algebra-operation" profile, with `(` and `)` first in its row (picture 03), the minus key, digits, the variable letters the given uses, and "move out →" (`MathInput.jsx:171-175`, shown because `(` opens a group, :190-192). |
| Phone (390 px) | The same keypad, opened when the box is tapped (`MathInput.jsx:341-345`); the board's boxes wrap with the equation; "Box 1 of 2" stays beside the field (picture 06, phone). |

### 2.3 What counts as correct

Each box is judged on its own, by one pure function (section 3) on the **line the boxes make**, so the student sees exactly what they wrote.

| Typed in the box (given x = −3 in `y = 2x + 5` unless said) | Line it makes | Verdict | Student sees |
| --- | --- | --- | --- |
| `(−3)` | `y = 2(−3) + 5` | **Accepted** | Box goes green |
| `( -3 )`, `(−3.0)`, `(-3/1)` | same value | Accepted (the inside is compared by value, exactly as `expressionsEquivalent` compares) | green |
| `·(−3)` or `*(−3)` | `y = 2·(−3) + 5` | Accepted: the sign is redundant, not wrong | green |
| `−3` | `y = 2 − 3 + 5` | **Mistake**: the line now subtracts 3 | "Without parentheses this says 2 − 3: subtract 3. The value of x is −3, and it multiplies the 2. Put it in parentheses." **Shake, slip recorded, never a try** (picture 04) |
| `3` for x = 3 | `y = 23 + 5` | **Mistake**: the digits join | "Without parentheses 2 and 3 make 23." Shake, slip |
| `*3` for x = 3 | `y = 2·3 + 5` | **Not a mistake** (same value) | "Right value. Write it in parentheses, (3)." No shake, no slip |
| `3` in `y = x + 5`, x = 3 | `y = 3 + 5` | Not a mistake | Same reminder, no shake (picture 05) |
| empty, or unreadable (`(−`) | – | Not a mistake | "Type what replaces x, starting with (." No shake |
| `(3)` for x = −3 | `y = 2(3) + 5` | **Mistake**: wrong value | "That is not the value of x. Look at the given." Shake, slip. The given is already on screen, so naming it gives nothing away. |
| `(2x + 1)` typed at **x** in `3x + y = 11`, where the given is `y = 2x + 1` (the value of another variable) | `3(2x + 1) + y = 11` | **Mistake**: right value, wrong variable | "That is what y equals. You opened the boxes at x." Shake, slip (picture 07) |
| `(2x + 1)` for `y = 2x + 1` in `3x + y = 11` | `3x + (2x + 1) = 11` | Accepted. Committed as `3x + 1(2x + 1) = 11` so the group stays one term, exactly as `algebraicSystemsEngine.mjs:331-337` stores it today | green |
| `(1 + 2x)` | equal expression | Accepted (any equivalent inside) | green |
| `(2x + 1` (no closing) | – | Unreadable: not a mistake | "Close the parentheses." No shake |

**Parentheses: required every time (recommended; question 1).**

- *The TEKS do not settle it.* The middle-school chapter never uses the word "substitute" (`grep -niE "substitut"` on `docs/reference/teks/tac-ch111b-middle-school-2025-07.txt` on `origin/claude/district-platform-phase2`: no match, **checked**). The expectations that need a substitution are, quoted **and checked against that file**: 6.10(B) "determine if the given value(s) make(s) one-variable, one-step equations or inequalities true" (line 194); 7.11(B) "determine if the given value(s) make(s) one-variable, two-step equations and inequalities true" (line 403); 6.7(A) "generate equivalent numerical expressions using order of operations, including whole number exponents and prime factorization" (line 155; the same words are §111.29(b)(3)(G), line 737); §111.31(b)(5)(C) "solve systems of two linear equations with two variables for mathematical and real-world problems" (line 1294); §111.31(b)(12)(C) "evaluate functions, expressed in function notation, given one or more elements in their domains" (line 1373); §111.31(b)(12)(F) "solve mathematic and scientific formulas, and other literal equations, for a specified variable" (line 1387). Algebra I's own chapter (§111.39) is **not** in `docs/reference/teks/`; anything said about it here is **unchecked**.
- *So the reason is the mathematics and the classroom.* Order of operations (the TEKS above) is exactly what an unparenthesised negative breaks: `2−3` and `−3²` are the classic errors. "Parentheses first, then the value" is one rule a student can follow every time; "parentheses when needed" asks the student to judge, which is the skill that fails. (That this is how most teachers teach it is the owner's call, not a checked fact: question 1.)
- *And MathMaster already does it.* The systems engine always writes `(…)` (`algebraicSystemsEngine.mjs:317`), the replay always does (`stepAlgebraReplay.js:156`), Multiple Representations writes `(0)` (`lmrProcessVerify.mjs:445`). Only the test-point writer leaves them off (`testPointSubstitution.js:64`).
- *Fairness kept:* a missing pair is called a **mistake only when it changes the line's meaning**, judged by value (`2−3` ≠ `2(−3)`). Where it changes nothing it is a reminder, never a shake, and the step cannot commit until the parentheses are there.

Rejected: "only for negatives and expressions" (a rule about when the rule applies; and in a box after a coefficient, a positive without parentheses still joins digits, `23`); "never" (it lets `2−3` through as the same keystrokes as a right answer).

### 2.4 What is a shake

One rule for the whole solver, which section 5 also applies to today's tools: **shake only when the student commits mathematics that is wrong** (a wrong value, a wrong variable, a missing pair that changes the meaning, a wrong simplification). An empty box, an unreadable entry, a stale step, a format reminder or a pick of a variable is never a shake and never a slip.

## 3. Where it lives

### 3.1 One step, in the solver's engine

- **New pure module `functions/shared/algebra/typedSubstitution.mjs`** (beside `algebraAstEngine.mjs`, which the server and the device already share): `substitutionBoxes(equation, variable)` (where the boxes go, from the parse tree, not a regular expression); `judgeSubstitutionBox({ equation, variable, boxIndex, typed, given, otherGivens })` → `{ ok, kind: 'accepted' | 'reminder' | 'mistake', reason }`; `assembleSubstitutedLine(...)` (the committed line, with the `1(…)`/`-1(…)` grouping lifted from `algebraicSystemsEngine.mjs:314-358`, which then calls it). Same file on both sides: "one function decides", as `stepAlgebraWorkspaceGrading.mjs:8-9` already says of the solve.
- **New `src/platform/algebra/substitution/SubstitutionPanel.jsx`**, the screen of 2.1, built like `src/platform/algebra/simplify/SimplifyPanel.jsx` (a panel the core opens, with `notify` and `onCommit`).
- **`src/StepByStepAlgebraCore.jsx`**: the Substitute button in the tool row (beside Simplify, :2735); a `givens` prop; the panel; committing the step through the existing `saveStep` with a new step kind `substitution`.
- **`src/AlgebraTermRow.jsx`**: variables become pickable and drop targets while Substitute is open; a box is drawn in place of each picked variable.
- **`src/algebraDraftState.js`**: an optional `substitution` field (`{ variable, source, boxes: [typed…], active }`) in `ALGEBRA_DRAFT_SHAPE`; `ALGEBRA_DRAFT_VERSION` stays 2 (:10) because a draft without the field reads as "no boxes open".
- **`src/AlgebraWorkSteps.jsx`**: the label "Substituted x = −3".
- **The tools move onto it one at a time**, each behind the switch (slices 5-8): `AlgebraicSystemMode.jsx` and `SubstitutionReductionMode.jsx` pass the isolated equation as a given to the embedded solver instead of writing the line; `LinearInterceptsOrchestrator.jsx`/`LinearIntercepts.jsx` and `ProcessAlgebraMethods.jsx` pass `x = 0`; `stepAlgebraReplay.js` draws its CHECK board with `assembleSubstitutedLine` so the replay shows the same parentheses.

**Must not change** (the integrator's, per the territory list): `functions/gradingFunctions.js`, anything under `functions/shared/serverGrading/`, `src/platform/grading/`, the grader components (`EquationGrader`, `FractionGrader`, `LiteralGrader`…), `firestore.rules`, `functions/shared/districtTenancy.mjs`, `.github/`. Also untouched: `functions/shared/courseCalculatorRule.mjs` and `functions/shared/questionRuntimePolicy.mjs` (read, never changed).

### 3.2 The integrator's side (split out, built and audited there)

| File | Change | Off behaviour |
| --- | --- | --- |
| `functions/shared/submissionEnvelope.mjs` `normalizeStepWork` (:259) | Carry a bounded `substitution: { variable, given, boxes[] }` on an equation step, as `zeroVariable` is carried today (:296) | A step without it normalises exactly as today |
| `functions/shared/serverGrading/stepAlgebraStepVerification.mjs` | `'substitution'` in `EQUATION_REWRITE_KINDS` (:153); in `verifyStepAlgebraStep` (:926) a validity rule: `after` is `assembleSubstitutedLine(before, variable, given)` up to equivalence **and** every box passes `judgeSubstitutionBox`; the given must be one the question states (`givens`) or the isolated equation of a state already accepted for this variant (the continuity rule it already applies to `before`) | A step of any other kind verified exactly as today; a `substitution` step reaching a server without the rule is recorded `unverified-step`, earns nothing, costs nothing (:190) — so the server ships **before** the device turns it on |
| `functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs` `gradeEquationWorkspace` (:248) | For a question with `givens`, check (b) "same solutions as the original" against the **substituted** original | No `givens` on any question today: identical verdicts |
| `functions/shared/serverGrading/stepAlgebraEquivalence.mjs` | The complexity budget (`studentExpressionBudget`) sized to allow a substituted line | unchanged for questions without `givens` |
| `functions/shared/serverGrading/declarations/` and `gradingManifest.mjs` | A manifest row only if `STEP_ALGEBRA_CONTRACT_VERSION` (:101) changes; this design keeps it at 1 (the field is optional) | – |
| Systems graders `serverGrading/tools/systemsWorkspace/algebraic.mjs` | None in this design: they grade final values, which do not change | – |

Server functions: **no new function.** One existing function changes what it does: **`ingestStudentSubmissions`** (`functions/gradingFunctions.js:1081`), through the step verifier above. With the switch off no device sends a `substitution` step and no question carries `givens`, so it answers exactly as today; the build pins that with a test that runs today's step fixtures through the changed verifier and compares field for field.

### 3.3 Old work and stored steps

- **Drafts** in `localStorage` (`questionDraftStorage.js`, key ending `:step-algebra`) and their copy in `studentWorkspaceDrafts/{studentId}__{assignmentId}`: no `substitution` field reads as none. A draft with open boxes restores them with what was typed; nothing is sent until Check.
- **Systems drafts** keep the line the tool wrote (`1(2x + 1)`); a student mid-question when the switch turns on finishes on the old path, because the tool reads the switch only when a round **starts** (`reduction` draft present → old path). No stored round is rewritten.
- **Recorded steps** in `grades/{studentId}`: unchanged. A recorded `substitution` step shows in the teacher's step list by its stored label, as every rewrite kind does.
- **Worked examples** replay from their own data; slice 8 changes only how the CHECK board is drawn.

## 4. Grading and fairness

- **The device judges each box at once** (formative), with `judgeSubstitutionBox`. That is not an answer key on the device: the given is printed on the student's screen; the function knows only the board's equation and the given.
- **The server is the authority** for what the step earns and for the final answer: it re-runs the same function on the raw step (3.2). A forged step earns nothing.
- **Equivalence.** The inside of a box is compared by value with the engine's `expressionsEquivalent`, the same check the solver already applies to a typed simplification (`StepByStepAlgebraCore.jsx:1901`). The server's final-answer check samples at fixed points with tolerance 1e-9 (`stepAlgebraEquivalence.mjs:44-53`). The **parentheses rule is structural**, not by value, because by value `2·3+5` and `2(3)+5` are equal: the function checks that the box's text starts with `(` (after an optional `·`/`*`) and ends with its matching `)`.
- **How this sits with today's answer checker** (`docs/plans/2026-12-19-equation-box-and-plotted-answers-grading-check.md` on the phase-2 branch): that checker accepts an **evaluated number** for an expression key and refuses a solved equation for an equation key. Neither rule is used here. A typed substitution is never graded by the answer box: it is a step judged by the step verifier, and the final answer of an evaluate question (`y = −1`) is graded by `gradeEquationWorkspace` against the substituted original. So a student cannot skip the typed step by typing `−1` into a box: on a question with `givens` the step must be in the work for the solver to reach `y = …` (the Rewrite and Simplify tools refuse to turn `2x + 5` into `−1`, because they accept only an equivalent side, `simplifyEngine.js:661`).
- **Credit.** A substitution step earns step credit like a rewrite (at most 90% before the end, `stepAlgebraStepVerification.mjs:3-6`). A mistake is a slip: never a try (`stepActionCountsAttempt` is always false, :150), recorded for the teacher only where the support level records slips, as today's wrong simplification is (`StepByStepAlgebraCore.jsx:1913`).
- **Withheld verdicts** (a DOL, quiz or test before release): the solver already refuses a wrong simplification there but does not name the slip (`simplifyReasonShown` turns `sign` into `notEqual`, `simplifyEngine.js:949-951`; used at `SimplifyPanel.jsx:192`). A box does the same: a wrong value or a wrong variable is refused with one neutral sentence ("That box is not accepted. Check the value and the parentheses."), never "wrong variable" or "the value of x is −3". Readable-and-in-parentheses reminders are unchanged.

## 5. The click without a drag

**Cause (before #827).** `endPointerDrag` (`StepByStepAlgebraCore.jsx:2157` on `fe53d8aa^1`) treated every pointer release as a drop. A press and release on the same tile found no drop zone, so for × and ÷ it called `triggerShake()` (:2174 there) with "Division applies to the whole side…", and for + and − it said "Place the operation on one side of the equation." (:2186). `triggerShake` also calls `onSlip` (`StepByStepAlgebraCore.jsx:1115` today), which Show the Step counts as a refusal (`ShowTheStep.jsx:254`). So a click was both a shake and, inside Show the Step, a counted refusal.

**Did #824-#828 touch it?** Only **#827** ("Step solver: a click without a drag is not a wrong answer", `fe53d8aa`). It records the press position (`StepByStepAlgebraCore.jsx:2110`), marks the press as a drag once it travels `TAP_TRAVEL_PX = 6` (`src/platform/interaction/dragIntent.js:10`, used at :2118), and returns early on release when it never travelled (`:2176`); the click then arms tap-to-place (`activateTapPlacement`, :2239) and the student reads "÷ 3 is ready…" (picture 11). Tests: `tests/platform/stepSolverClickIsNotDrag.test.mjs`, `tests/browser/stepSolverClickNotDrag.mjs`. #824, #825 and #828 are Solver Race and Systems Rush server changes; #826 is Live Challenge auto-submit. **On `main`, not live until the owner's next release.**

**What is still wrong: shakes for things that are not mistakes.** Every `notify` from Simplify shakes (`StepByStepAlgebraCore.jsx:2941`), including:

| Where | Reason | Mistake? |
| --- | --- | --- |
| Simplify, a part's Check with an empty box | `empty` (`simplifyEngine.js:401`, message :920) | No |
| Simplify, unreadable | `unreadable`, `unreadableSide` (:407, :650) | No |
| Simplify, the equation changed underneath | `stale` (:488, :626) | No |
| Simplify, typed what is already there | `unchanged` (:662) | No |
| A structure tool (Factor, Split…) not finished or stale | `commitStructureToolStep` (`StepByStepAlgebraCore.jsx:1533`, shake at :1540; reasons `closed`/`stale`, `algebraStructureTools.js:63-64`) | No |
| A pending move's simplification that cannot be read | `typedSideReadable` (:1895, shake at :1897) | No |

**Fix (slice 1, independent of the switches because it is a fix to live behaviour, so shown to the owner before it is built):** `notify(message, { mistake })`; `SimplifyPanel` passes `mistake: true` only for `notEqual`, `sign`, `signsWrong`, `notEquivalentSide`, `notSingleTerm`, `notLowestTerms`, `moreToSimplify`; the core shakes only then; the structure-tool and unreadable branches lose their `triggerShake()`. The message text is unchanged, so a student still reads why nothing happened. Test: a source contract that each reason maps to shake or not (and goes red when a non-mistake shakes), plus a browser driver extending `stepSolverClickNotDrag.mjs`: an empty Check, a stale step and an unreadable side do not add `algebra-shake`; a wrong simplification still does.

## 6. The solver on any question

**What "available" means.** A **Solver** button in the question's tool bar (`questionWorkBar`, `QuestionEngine.jsx:3181`), after Calculator. It opens a panel beside the question (below it on a phone) with **a blank setup**: "Your equation" (one `MathInput`, profile `equation`) and "Solve for" (the letters of that equation). Start opens the ordinary step solver on it, Substitute included, with the student's own equation as the original. Nothing from the question is copied in: the student sets it up (picture 09).

**Where it is offered.** Every question type except the solver's own (`stepAlgebra`, `algebra`, `literal` workspace): there it is already on screen.

**What it never does, and where it never appears:**

- It never gives the answer: it has no solve button, it shows only the student's balanced moves, and its verdict ("solved") is about the student's own equation, which may not be the question's.
- **Never on a secure test or retest**: `isSecureRuntimeMode` (`functions/shared/questionRuntimePolicy.mjs:221`); the solver checks each step, which is an assistance capability of the kind `SECURE_TEST` turns off (`answerCheckBeforeSubmit`, `immediateFeedback`, :64-75).
- **Never in Live Challenge** (a race; its rounds already choose their tools).
- **Never on a question that is assessing solving**: an item whose `assessedConstruct` is on a list `SOLVING_STANDARDS` (proposed: 6.10A, 7.11A, 8.8C and the Algebra I solving expectations; the list is the owner's, question 5).
- **Grades 6 and 7:** never on a computation-fluency item (`isComputationItem`, `courseCalculatorRule.mjs:32-35`: 6.3D, 6.3E, 7.3A), because the solver checks arithmetic the way a calculator would; otherwise allowed under the switch (question 6).
- Where the teacher has not turned it on: everywhere, by default.

**Saved? Graded?** Not graded and never part of the submission. The setup and the steps are a device draft only (`localStorage`, key suffix `:scratch-solver`), so a reload keeps them; they are **not** synced to `studentWorkspaceDrafts` (no new server data). The step solver inside it is mounted with `onStepGrade={null}` and `questionRecord={null}`, as the systems embed already is (`AlgebraicSystemMode.jsx:428-431`), so no step reaches the server. Whether the teacher should see "opened the solver" is question 7 (recommended: yes, as a support use, in a later slice, integrator's side).

**Off (the default): today's screens exactly.** No Solver button; the tool bar is Undo, Scratchpad, Calculator (or "Calculator unavailable" with its reason), Reference sheet, Notes, Hint, Read (`QuestionEngine.jsx:3181-3280`); picture 12.

## 7. What two-leads.md asks for

**What a teacher sees.** Pre-Flight → Tools (`LessonPreflightModal.jsx:1041-1044`, where `toolPolicy.calculator` is set today) gains two switches, both off: "Type the substitution" and "Solver on any question". The second shows "locked off" with the reason on a secure test (picture 10). In the step list a teacher sees "Substituted x = −3" steps and, where slips are recorded, a substitution slip.

**Records read or written, and their district.**

| Record | Read / write | District |
| --- | --- | --- |
| Assignment: `toolPolicy.substitution` (`'tool'` default, `'typed'`), `toolPolicy.solver` (`'off'` default, `'scratch'`) in `assignmentSchemaV5.js:221-225` | Written by the teacher in Pre-Flight; read by the device | The assignment's own, as stamped by the existing path (stamping off as shipped); no new field carries a district |
| Question: optional `givens: [{ variable, value }]` | Authored; read by device and server | The question's assignment |
| `grades/{studentId}` step records (`substitution` kind) | Written by `ingestStudentSubmissions` | The caller's, through `withCallerDistrict` (`gradingFunctions.js:1081`) |
| `studentWorkspaceDrafts/{studentId}__{assignmentId}` (open boxes) | Existing sync | Carries `district` only when `BROWSER_CARRIES_DISTRICT` is on (`src/platform/district/browserCarriesDistrict.js:43`, false), from the token's claim |
| Scratch solver draft | `localStorage` only | None: never leaves the device |

No new collection, so no rules change.

**Server functions.** None new. Changed: `ingestStudentSubmissions` (3.2), identical with the switch off.

**The switches.** Two build constants, `TYPED_SUBSTITUTION = false` and `SOLVER_ON_ANY_QUESTION = false`, in a new `src/platform/policies/solverSwitches.js` (the `COURSE_CALCULATOR_RULE` pattern, `courseCalculatorSwitch.js:17`), each with a row in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` (`tests/platform/switchLedger.test.mjs` requires it), and under them the per-assignment settings above. Off: no button, no panel, no prop, no draft field written; the systems and intercept tools write their lines as today.

**First load.** Nothing. The solver is inside the lazily loaded QuestionEngine chunk (`src/app/lazyScreens.js:25`; `QuestionEngine.jsx:14` imports it there). `SubstitutionPanel` loads with the solver; the scratch solver panel is a `lazy()` import from the tool bar button. `scripts/check-first-load-budget.mjs` must show zero change.

**Phones, Chromebooks, accommodations.**

- Phone: the boxes wrap inside the board; the field and keypad sit below it; Tab-free movement by tapping a box; the scratch solver opens below the question, not beside it.
- Chromebook: every key on the physical keyboard (2.2); the Substitute button is reachable by Tab; Enter checks.
- Large text: the panel uses the solver's `calc(N * var(--mm-px))` sizes. **Unsure today:** `--mm-px` follows the root font size, while large text sets `font-size: 120%` on a container (`src/App.css:353-375`), so the solver may not grow with it now. The build checks this in a browser before claiming it, and fixes it for the panel at least.
- High contrast: boxes use borders, not colour alone (a dashed border for "open", solid for "accepted", a heavier border plus the message for "mistake").
- Declutter: the "Given" chip and the box count stay; the explanation line under the board is hidden.
- Read aloud: the board's variables and boxes have spoken names ("box 1 of 2, replacing x, contains the quantity negative 3"), using `spokenMathValue`.
- Translation: all new text goes through the same string path as the solver's messages; the mathematics is not translated.

**How it fails.**

- Offline: boxes are judged on the device, so the student can go on; the step is queued by the existing durable submission path and, if it could not be queued, held with the solver's existing "not saved" message (`holdUnsavedStep`, `StepByStepAlgebraCore.jsx:1105-1111`).
- A refused call: the step stays on screen as committed locally, the existing retry message shows; nothing is lost.
- A half-typed substitution when the page reloads: the draft holds the open boxes and their text; they come back exactly; nothing was sent.
- A server not yet updated receiving a `substitution` step: recorded `unverified-step`, earns nothing, costs nothing. That is why the server slice ships first.

## 8. Slices, in build order

Each slice is cut alone on current `main`, behind its switch, with its switch-ledger records and tests.

1. **No shake for a non-mistake** (section 5). `SimplifyPanel.jsx`, `StepByStepAlgebraCore.jsx`. A fix to live behaviour: shown to the owner before it is built. Tests: the reason map contract (mutation red), browser driver.
2. **The engine** `functions/shared/algebra/typedSubstitution.mjs`. Pure, nothing imports it yet. Tests: the whole table of 2.3 as cases; several occurrences; `−x`, `x²`, `3/5x` (the `testPointSubstitution.js` cases); expressions; the parse budget.
3. **Integrator's side**: step work field, verifier rule, `gradeEquationWorkspace` with `givens` (3.2). Tests: today's step fixtures byte-identical; forged substitution steps earn nothing; a right one earns rewrite credit.
4. **The solver step** behind `TYPED_SUBSTITUTION`: Substitute button, `SubstitutionPanel`, `AlgebraTermRow` picking, draft field, work-step label, `givens` prop. Tests: switch off renders today (source contract on the gate), draft restore with open boxes, keyboard route, browser driver for pictures 02-08.
5. **Teacher setting** `toolPolicy.substitution` in the schema and Pre-Flight. Tests: default `'tool'`, schema round-trip, old assignments read as `'tool'`.
6. **Systems** (2×2 then 3×3) pass the given to the solver when the assignment says `'typed'`. Tests: an in-progress round keeps the old path; final values graded as today; browser driver.
7. **Intercepts and Multiple Representations** pass `x = 0`. Tests: the server's sub-solve check still passes; `A(0) + By = C` is now typed.
8. **Replay** draws CHECK with the shared engine. Tests: replay snapshots show the same parentheses rule.
9. **Solver on any question** behind `SOLVER_ON_ANY_QUESTION`: `solverSwitches.js`, a `scratchSolverPolicy.js` resolver (secure, Live Challenge, solving and computation items), the lazy panel, the button, `toolPolicy.solver` and its Pre-Flight switch. Tests: the resolver's table (each refusal reason red when removed), first-load budget unchanged, no submission or draft sync made (spy), off = today's tool bar.

## 9. Considered and rejected

- **A patch per tool** (each tool adds its own typed box): five writers would become five typed checkers; the inventory's three parenthesis rules show where that leads.
- **Typing the whole line**, and **MathLive prompts**: section 2.1.
- **Grading the substitution in the answer box**: the box accepts an evaluated number for an expression key (grading-check page, section 1), so `−1` would pass for `2(−3)+5`.
- **Parentheses only when needed** and **never**: section 2.3.
- **Keeping the substitution outside and only adding typing there**: it would leave the solver unaware of the step, so Undo, the work list and step credit would each need a bridge per tool.
- **Saving the scratch solver to the server or grading it**: it would be graded work the teacher did not ask for, and a new collection with rules; device-only draft is enough for a reload.
- **The solver on any question as a district feature**: the decision is per assignment (a quiz may forbid it, practice may allow it), like the calculator.

## 10. Questions for the owner (each with my recommendation)

1. **Parentheses every time?** Recommended: yes, every time; a missing pair is a mistake only when it changes the meaning, otherwise a reminder with no shake.
2. **Several x's: type each box, or type once and fill the rest?** Recommended: type each (your "more work").
3. **Does "Type the substitution" default to on for new assignments once built?** Recommended: off by default for one grading period, then on.
4. **Show the "Given" chip, or make the student find the value in the question?** Recommended: show it; the skill is the substitution, not finding the number.
5. **Which standards count as "assessing solving"** (where the any-question solver never appears)? Recommended: 6.10A, 7.11A, 8.8C and the Algebra I solving expectations, the list kept in one file you approve.
6. **Grades 6 and 7: allow the any-question solver except on the computation items?** Recommended: yes, under the teacher's switch.
7. **Should the teacher see that a student opened the any-question solver?** Recommended: yes, as a support use with no mathematics in it, in a later slice.
8. **Slice 1 (no shake for an empty box, an unreadable entry or a stale step) changes live behaviour.** Recommended: build it now, alone, ahead of the rest.
