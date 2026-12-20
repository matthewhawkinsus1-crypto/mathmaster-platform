# Typed substitution inside the step solver, and the solver on any question

**Status: DESIGN, not built. Audited twice: TAKE WITH CHANGES on `b888c0e7`, then TAKE AS A DESIGN on `6cfe3e2c` with six specification items, all made here (section 11).** Builder lead's lane `claude/lane-solver-substitution-design`, written 2026-12-19 against `main` `fb879ab8`. Nothing under `src/`, `functions/`, `tests/` or `scripts/` changed. An audit lane reads this before the owner sees it; the integrator then answers BUILD or the changes it needs (`docs/handoffs/two-leads.md` on `origin/claude/district-platform-phase2`, "Before any build lane starts").

## For the teacher: the first screen

What you asked for, and what this design does:

| You said | What the design does |
| --- | --- |
| "click the variable and substitute out; the student has to type the parenthesis and what they are replacing the variable with" | The student clicks the x (or drags the given value onto it, as today). Each x turns into an **empty box**. The student types `(`, the value, `)` into it. Nothing is filled in for them. Pictures 02 to 08. |
| "the substitution steps are happening outside of the step algebra solver" | True today in **every** tool (table in section 1: 15 places, none inside the solver). The design makes substitution **one step of the solver itself**, written once, and moves the tools onto it one by one. |
| "dragging in to replace the variable" is fine | Kept. A drag only opens the box; the typing is still the student's. |
| A click on an operation that is let go "shakes like the student was incorrect" | **Already fixed on `main`** by pull request #827 (merged 2026-12-19): a press that does not travel 6 px is no longer a drop. It reaches students with the next release you run. This design also removes the shake from **six other** places where nothing was wrong, and keeps it wherever the student's mathematics is wrong (section 5). |
| The solving tools available on a question that does not ask for them | A **Solver** button in the tool bar, off unless you turn it on for the assignment. The student types their own equation and picks the letter to solve for. It is scratch work: **never graded, never sent**. It appears **only** on questions whose standard is on a short list you approve, where solving is a means and not the skill (for example volume and the Pythagorean theorem in grade 8), and never on a test, retest, DOL or quiz before release, in Live Challenge, in an exam simulation, or in grades 6 and 7 except for a student with the calculator accommodation (section 6). |

**For a student, what changes:** where the teacher turns it on, the student types every substitution, `(−3)` and all, instead of the tool writing it; and on a few approved geometry questions a Solver button offers scratch work. **What does not change:** how any answer is graded, every screen with the switches off, every test and quiz before release, grades 6 and 7 (no solver without the calculator accommodation), and Live Challenge. **What you are asked:** the eight questions at the end, the first being the parentheses rule.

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
| 7 | Multiple Representations "Substitute 0 and solve": `src/tools/representationBridge/process/ProcessAlgebraMethods.jsx` `SubstituteZeroMethod` :168-250 | Picks x or y | `substituteZeroInto`, a text replacement with `(0)` (`functions/shared/toolMath/representationBridge/lmrProcessVerify.mjs:439-448` ✔) | Shared device/server verifier `substituteZero` (:762), server `serverGrading/tools/representationBridge/lmr.mjs` | Outside, then an embedded solver |
| 8 | Solve for b, slope formula: `src/tools/representationBridge/process/ProcessMethods.jsx` `SolveForBMethod` :109-132, `FormulaSlots` :135-150 | **Types each value into a labelled slot** (y₁, m, x₁) | Nothing | `lmrProcessVerify.mjs:985-1003`, :898-916 (both sides) | Outside |
| 9 | Evaluate at x: `ProcessMethods.jsx:61` | Types an x and the y there | Nothing | `lmrProcessVerify.mjs:1009-1024` | Outside |
| 10 | Radical candidate check: `MultiRelationAlgebraCore.jsx:3050-3066` → `RelationRadicalTools.jsx:455-475` | Types each side's value for each candidate | Nothing | Device: readable only; server `gradeRadicalRelation` (`stepAlgebraRadicalGrading.mjs:171-197`) | Drawn inside the relation solver's screen, separate component |
| 11 | Inequality test point: `StudentBuildInequalityMode.jsx:446-478`, `InequalityBuildPanels.jsx:215-242` | Types the value of a line the tool wrote, then Yes/No | `substitutedText` writes `2(6) + 3(4)`, parentheses **only where needed** (`testPointSubstitution.js:49-67` ✔) | Server grades only the Yes/No (`graphical.mjs:247-250`); whether the typed values are checked there: **unsure** | Outside |
| 12 | Composition: `FunctionOperationsLab.jsx` :49, :131 | Types the whole composed expression | Nothing | `functionOperationsLab.mjs:73-80` | Outside |
| 13 | Polynomial value P(r): `PolynomialWorkshop.jsx:101-103` | Types the number | Nothing | `serverGrading/tools/polynomialWorkshop.mjs:144` | Outside |
| 14 | `InverseCompositionLab.jsx:67-70` | Types f(g(x)) and g(f(x)) values | Computes the key | `inverseCompositionLab.mjs:78-89` | Outside |
| 15 | Worked-example replay: `src/platform/supports/workedExample/stepAlgebraReplay.js:155-172` ✔ | Watches | Its own `substituted()` wraps the value in parentheses and simplifies | Not graded | Outside (display) |
| 16 | Radical worked example: `radicalReplay.js:414-416` ✔ | Watches | A text replacement writing `(value)`, with `*` after a digit | Not graded | Outside (display) |
| 17 | Line worked examples: `planeReplay.js` :121 (`A(x) + B(y)`), :217 (`m(x) + b`), :653 (the test line) ✔ | Watches | Writes the point's values in parentheses | Not graded | Outside (display) |
| 18 | Systems and numeric-variant worked examples: `numericVariant.js` :223 (`substitutedLeft`, "2(3) − (−1) + (5)"), :351 (`backSubstitute`) ✔ | Watches | Writes known values in parentheses | Not graded | Outside (display) |

Searched and **not** found: Live Challenge (no "substitut" or "evaluate" in `src/components/liveChallenge/`; its step-graded tools are `stepAlgebra`, `algebra`, `literal`, `LiveChallengeStudent.jsx:110`); literal equations and formulas (`LiteralGrader.jsx`, `literalWorkspace.js`: solve for a letter only, never plug in); Show the Step checkpoints.

**What the inventory says about the design.** There are **eight separate substitution writers** (rows 1-3 the systems engine, 6 the intercept math, 7 a text replacement, 11 the test-point writer, and four worked-example replays, rows 15-18) with **three parenthesis conventions**: always (systems, the four replays), always `(0)` except a lone variable (row 7), only where needed (row 11). A student moving between tools today sees three rules. One shared step fixes that as a side effect.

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
| `(−6/2)` for x = −3 | `y = 2(−6/2) + 5` | **Accepted**: the inside is compared by value, so any equal value passes | green |
| `(−3).` or `3.` (a trailing full stop) | – | Unreadable: a reminder, checked **before** any value comparison, so never accepted by value | "Remove the full stop." No shake |
| `−2` in `x² + …`, x = −2 (the box is the **base** of an even power) | `−2² + …` | **Mistake**: −2² = −4, (−2)² = 4 | "Without parentheses only the 2 is squared." Shake, slip |
| `−2` in `x³ + …`, x = −2 (base of an **odd** power) | `−2³ + …` | Not a mistake: −2³ = (−2)³ = −8 | Reminder, no shake |
| `1/2` in `x²`, x = 1/2 | `1/2^2` | Not a mistake: no letters remain, so the line is evaluated once, and here the two readings coincide (both 1/4) | Reminder, no shake (see rule 3) |
| `−3` in `y = 2^x`, x = −3 (the box is the **exponent**) | `y = 2^{−3}` | Not a mistake (the exponent is its own group) | Reminder, no shake |
| `−3` in `y = 3/x`, x = −3 (the variable's node **is** the whole denominator) | `y = 3/(−3)` drawn as a fraction | Not a mistake | Reminder, no shake |
| `−3` in `y = 3/(2x)`, x = −3 (a **factor inside** the denominator) | `3/(2−3)` | **Mistake**: inline within the denominator | Shake, slip |
| `−2` in `f(x)`, as in `g = f(x) + 1`, x = −2 (a **function argument**) | `f(−2) + 1` | Accepted: the argument's own parentheses are the pair; the student never writes `f((−2))` | green |
| `2y + 1` in `3/x`, given `x = 2y + 1` | the fraction's denominator holds `2y + 1` | Not a mistake (the fraction bar groups it) | Reminder, no shake |
| `2y + 1` in `3x`, given `x = 2y + 1` | `3·2y + 1` | **Mistake**: only the 2y is multiplied | Shake, slip |

**Parentheses: required every time (recommended; question 1).**

- *The TEKS do not settle it.* The middle-school chapter never uses the word "substitute" (`grep -niE "substitut"` on `docs/reference/teks/tac-ch111b-middle-school-2025-07.txt` on `origin/claude/district-platform-phase2`: no match, **checked**). The expectations that need a substitution are, quoted **and checked against that file**: 6.10(B) "determine if the given value(s) make(s) one-variable, one-step equations or inequalities true" (line 194); 7.11(B) "determine if the given value(s) make(s) one-variable, two-step equations and inequalities true" (line 403); 6.7(A) "generate equivalent numerical expressions using order of operations, including whole number exponents and prime factorization" (line 155; the same words are §111.29(b)(3)(G), line 737); §111.31(b)(5)(C) "solve systems of two linear equations with two variables for mathematical and real-world problems" (line 1294); §111.31(b)(12)(C) "evaluate functions, expressed in function notation, given one or more elements in their domains" (line 1373); §111.31(b)(12)(F) "solve mathematic and scientific formulas, and other literal equations, for a specified variable" (line 1387). Algebra I's own chapter (§111.39) is **not** in `docs/reference/teks/`; anything said about it here is **unchecked**.
- *So the reason is the mathematics and the classroom.* Order of operations (the TEKS above) is exactly what an unparenthesised negative breaks: `2−3` and `−3²` are the classic errors. "Parentheses first, then the value" is one rule a student can follow every time; "parentheses when needed" asks the student to judge, which is the skill that fails. (That this is how most teachers teach it is the owner's call, not a checked fact: question 1.)
- *And MathMaster already does it.* The systems engine always writes `(…)` (`algebraicSystemsEngine.mjs:317`), the replay always does (`stepAlgebraReplay.js:156`), Multiple Representations writes `(0)` (`lmrProcessVerify.mjs:445`). Only the test-point writer leaves them off (`testPointSubstitution.js:64`).
- *Fairness kept:* a missing pair is called a **mistake only when it changes the line's meaning**. Where it changes nothing it is a reminder, never a shake, and the step cannot commit until the parentheses are there.

**The rule, exactly.** The boxes sit at the variable's positions **in the parse tree** of the board's equation (`substitutionBoxes`), never at positions found by searching the text; the position comes from the tree because the text misleads (mathjs reads `3/5x` as `(3/5)·x`). Each box's typed content `t` goes through these steps **in this order**:

1. **Readable first.** Empty, unreadable, unbalanced, or anything outside the pair (a trailing full stop, `3.`; a second term) → **reminder**, never compared by value.
2. **Has the pair?** `t` is `(u)` (optionally after `·` or `*`), **or** the variable's parent already supplies the parentheses (a function argument, `f(x)`) → judged by value: `u` equal to the given → **accepted**; equal to the value of **another** given variable → **mistake, wrong variable**; otherwise **mistake, wrong value**.
3. **No pair, delimited position.** "Delimited" means the variable's own node **is** the whole group: its parent is the delimiter (a fraction's whole numerator or denominator, a whole exponent, a whole radicand). The drawn line already groups `t`: **reminder**. (In `3/(2x)` the variable is a factor **inside** the denominator: not delimited.)
4. **No pair, inline position** (everything else: a factor, a term, the right of a minus, the base of a power, a factor inside a denominator). Splice `t` as **parser text** in the variable's place **within the innermost delimited group** that contains it (never on the display text), and compare that reading with the same group holding `(t)`, each evaluated at the engine's sample points (every other letter sampled, as `stepAlgebraEquivalence.mjs:44-53` samples). Any sample differing by more than 1e-9, or a reading that cannot be parsed → **mistake**; all agree → **reminder**. When no letters remain the line is evaluated once, and the two readings can coincide (`x²` at x = 1/2: `1/2^2` and `(1/2)^2` are both 1/4); the harm is bounded, because commit always needs the pair: a coincidence only loses a slip from the teacher's record, it never gives credit.

Rejected: "only for negatives and expressions" (a rule about when the rule applies; and in a box after a coefficient, a positive without parentheses still joins digits, `23`); "never" (it lets `2−3` through as the same keystrokes as a right answer).

### 2.4 What is a shake

One rule for the whole solver, which section 5 also applies to today's tools: **shake only when the student commits mathematics that is wrong** (a wrong value, a wrong variable, a missing pair that changes the meaning, a wrong simplification). An empty box, an unreadable entry, a stale step, a format reminder or a pick of a variable is never a shake and never a slip.

## 3. Where it lives

### 3.1 One step, in the solver's engine

- **New pure module `functions/shared/algebra/typedSubstitution.mjs`** — **built on the integrator's side** (section 3.2), because the server verifier runs it; the device imports it as the solver already imports the shared grader (`StepByStepAlgebraCore.jsx:57`). Beside `algebraAstEngine.mjs`, which both sides already share: `substitutionBoxes(equation, variable)` (where the boxes go, from the parse tree, not a regular expression); `judgeSubstitutionBox({ equation, variable, boxIndex, typed, given, otherGivens })` → `{ ok, kind: 'accepted' | 'reminder' | 'mistake', reason }`; `assembleSubstitutedLine(...)` (the committed line, with the `1(…)`/`-1(…)` grouping lifted from `algebraicSystemsEngine.mjs:314-358`; that file is imported by the systems grader `serverGrading/tools/systemsWorkspace/algebraic.mjs`, so changing it to call the new module is also the integrator's). Same file on both sides: "one function decides", as `stepAlgebraWorkspaceGrading.mjs:8-9` already says of the solve.
- **New `src/platform/algebra/substitution/SubstitutionPanel.jsx`**, the screen of 2.1, built like `src/platform/algebra/simplify/SimplifyPanel.jsx` (a panel the core opens, with `notify` and `onCommit`).
- **`src/StepByStepAlgebraCore.jsx`**: the Substitute button in the tool row (beside Simplify, :2735); a `givens` prop; the panel; committing the step through the existing `saveStep` with a new step kind `substitution`.
- **`src/AlgebraTermRow.jsx`**: variables become pickable and drop targets while Substitute is open; a box is drawn in place of each picked variable.
- **`src/algebraDraftState.js`**: an optional `substitution` field (`{ variable, source, boxes: [typed…], active }`) in `ALGEBRA_DRAFT_SHAPE`; `ALGEBRA_DRAFT_VERSION` stays 2 (:10) because a draft without the field reads as "no boxes open".
- **`src/AlgebraWorkSteps.jsx`**: the label "Substituted x = −3".
- **The tools move onto it one at a time**, each behind the switch (slices 5-8): `AlgebraicSystemMode.jsx` and `SubstitutionReductionMode.jsx` pass the isolated equation as a given to the embedded solver instead of writing the line; `LinearInterceptsOrchestrator.jsx`/`LinearIntercepts.jsx` and `src/tools/representationBridge/process/ProcessAlgebraMethods.jsx` pass `x = 0`; the four replays (`stepAlgebraReplay.js`, `radicalReplay.js`, `planeReplay.js`, `numericVariant.js`) draw with `assembleSubstitutedLine` so every worked example shows the same parentheses.

**Must not change on the builder's side** (the integrator's, per the territory list, or grading-side by what imports them): `functions/shared/algebra/typedSubstitution.mjs` (new), `functions/shared/toolMath/systemsWorkspace/algebraicSystemsEngine.mjs`, `functions/gradingFunctions.js`, anything under `functions/shared/serverGrading/`, `src/platform/grading/`, the grader components (`EquationGrader`, `FractionGrader`, `LiteralGrader`…), `firestore.rules`, `functions/shared/districtTenancy.mjs`, `.github/`. Also untouched: `functions/shared/courseCalculatorRule.mjs` and `functions/shared/questionRuntimePolicy.mjs` (read, never changed).

### 3.2 The integrator's side (split out, built and audited there)

| File | Change | Off behaviour |
| --- | --- | --- |
| `functions/shared/algebra/typedSubstitution.mjs` (new) | The engine of 3.1 and the rule of 2.3 | Imported by nothing until a switch is on |
| `functions/shared/toolMath/systemsWorkspace/algebraicSystemsEngine.mjs` | `substituteVariable` calls `assembleSubstitutedLine` (same output: pinned by today's systems fixtures) | Byte-identical lines |
| `functions/shared/submissionEnvelope.mjs` `normalizeStepWork` (:259) | Carry a bounded `substitution: { variable, given, boxes[] }` on an equation step, as `zeroVariable` is carried today (:298-299) | A step without it normalises exactly as today |
| `functions/shared/serverGrading/stepAlgebraStepVerification.mjs` | `'substitution'` in `EQUATION_REWRITE_KINDS` (:153); in `verifyStepAlgebraStep` (:926) a validity rule: `after` is `assembleSubstitutedLine(before, variable, given)` up to equivalence **and** every box passes `judgeSubstitutionBox`; the given must be one the question states (`givens`) or the isolated equation of a state already accepted for this variant (the continuity rule it already applies to `before`) | A step of any other kind verified exactly as today; a `substitution` step reaching a server without the rule is recorded `unverified-step`, earns nothing, costs nothing (:190) — so the server ships **before** the device turns it on |
| `functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs` `gradeEquationWorkspace` (:248) | For a question with `givens`, check (b) "same solutions as the original" against the **substituted** original | No `givens` on any question today: identical verdicts |
| `functions/shared/serverGrading/stepAlgebraEquivalence.mjs` | The complexity budget (`studentExpressionBudget`) sized to allow a substituted line | unchanged for questions without `givens` |
| `functions/shared/serverGrading/declarations/` and `gradingManifest.mjs` | A manifest row only if `STEP_ALGEBRA_CONTRACT_VERSION` (:101) changes; this design keeps it at 1 (the field is optional) | – |
| Grade record on a `givens` question (written through `ingestStudentSubmissions`) | When the final arrives with **no verified substitution step** for that variant, stamp `finalWithoutSubstitution: true` on the grade record; the teacher's view shows "answer without the substitution step" beside the score. The score is unchanged | No `givens` question exists today: the field is never written |
| Systems graders `serverGrading/tools/systemsWorkspace/algebraic.mjs` | None: they grade final values, which do not change | – |
| Intercepts: `verifyStepAlgebraStep`'s sub-solve check against `interceptSubEquationQuestion` (`stepAlgebraStepVerification.mjs:941-942`; the start is `By = C`, zero term already removed, `linearInterceptsMath.mjs:122-153`) | Accept as a first state the typed `A(0) + By = C` (a `substitution` step whose given is `x = 0` or `y = 0` and whose `before` is the question's own standard-form line), then continue the sub-solve's continuity from it. **Slice 7 cannot ship without this.** | Untyped intercepts start at `By = C` exactly as today |

Server functions: **no new function.** One existing function changes what it does: **`ingestStudentSubmissions`** (`functions/gradingFunctions.js:1081`), through the step verifier above. With the switch off no device sends a `substitution` step and no question carries `givens`, so it answers exactly as today; the build pins that with a test that runs today's step fixtures through the changed verifier and compares field for field.

### 3.3 Old work and stored steps

- **Drafts** in `localStorage` (`questionDraftStorage.js`, key ending `:step-algebra`) and their copy in `studentWorkspaceDrafts/{studentId}__{assignmentId}`: no `substitution` field reads as none. A draft with open boxes restores them with what was typed; nothing is sent until Check.
- **Systems drafts** keep the line the tool wrote (`1(2x + 1)`); a student mid-question when the switch turns on finishes on the old path, because the tool reads the switch only when a round **starts** (`reduction` draft present → old path). No stored round is rewritten.
- **Recorded steps** in `grades/{studentId}`: unchanged. A recorded `substitution` step shows in the teacher's step list by its stored label, as every rewrite kind does.
- **Worked examples** replay from their own data; slice 8 changes only how the CHECK board is drawn.

## 4. Grading and fairness

- **The device judges each box at once** (formative), with `judgeSubstitutionBox`. That is not an answer key on the device: the given is printed on the student's screen; the function knows only the board's equation and the given.
- **The server is the authority only for a step-algebra question with `givens`** (and for intercepts, once the rule in 3.2 is in): it re-runs the same function on the raw step. A forged step earns nothing.
- **Systems are not server-graded steps.** The embedded solver there runs with `onStepGrade={null}` (`AlgebraicSystemMode.jsx:431`), so a typed substitution in a system is judged **on the device only**, and the server grades the final values and the check exactly as today (`algebraic.mjs:184-192`). The typed step changes what the student does, not what the server grades.
- **A final with no substitution step** (proposed: graded on its own, as today). On a `givens` question the server does **not** require a verified substitution step before it accepts a correct final. Reason: steps travel separately and can be queued, held or lost offline (`holdUnsavedStep`); a rule that a missing step voids a right final would make a network fault cost a grade. The solver cannot reach `y = …` without the step (below), so an honest final always has it; its absence is not left to a missing row in the step list: the server stamps `finalWithoutSubstitution: true` on the grade record and the teacher sees "answer without the substitution step" (3.2). A forged final with no steps earns what any forged final earns today.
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
| A structure tool not finished, stale, or with nothing chosen | `commitStructureToolStep` (`StepByStepAlgebraCore.jsx:1533`, shake at :1540): `closed`, `stale`, `unknown` (`algebraStructureTools.js:63-69`); `incomplete` (`algebraFractionSplitModel.js:149`); `noPairs` (`algebraFractionReductionModel.js:196`); `unchanged` (`algebraArrangeTermsModel.js:61`) | No |
| **The same branch, a wrong result** | `notEquivalent` (factor `algebraFactoringModel.js:441`, reduce, split, arrange) and `quotients` (wrong factoring quotients, :398) | **Yes: keeps its shake** |
| A pending move's simplification that cannot be read | `typedSideReadable` (:1895, shake at :1897) | No |

**Fix (slice 1, independent of the switches because it is a fix to live behaviour, so shown to the owner before it is built):** `notify(message, { mistake })`; `SimplifyPanel` passes `mistake: true` only for `notEqual`, `sign`, `signsWrong`, `notEquivalentSide`, `notSingleTerm`, `notLowestTerms`, `moreToSimplify`; the core shakes only then; the structure-tool branch shakes only for `notEquivalent` and `quotients` (the same reason map, one file for both); the unreadable branch loses its `triggerShake()`. The message text is unchanged, so a student still reads why nothing happened. Test: a source contract that each reason maps to shake or not (and goes red when a non-mistake shakes), plus a browser driver extending `stepSolverClickNotDrag.mjs`: an empty Check, a stale step, an unfinished split and an unreadable side do not add `algebra-shake`; a wrong simplification **and a wrong factorisation (`notEquivalent`) still do** — the contract has a notEquivalent-still-shakes case, and goes red if it is mapped to "no".

## 6. The solver on any question

**What "available" means.** A **Solver** button in the question's tool bar (`questionWorkBar`, `QuestionEngine.jsx:3181`), after Calculator. It opens a panel beside the question (below it on a phone) with **a blank setup**: "Your equation" (one `MathInput`, profile `equation`) and "Solve for" (the letters of that equation). Start opens the ordinary step solver on it, Substitute included, with the student's own equation as the original. Nothing from the question is copied in: the student sets it up (picture 09).

**Where it may appear: an allow-list, not a deny-list.** A deny-list of "questions that assess solving" leaks: solving is assessed inside modelling items, systems, quadratics, "which value makes it true" multiple choice, and lesson items whose construct is missing or free text. So the solver appears **only** when **all** of these hold, and a question that cannot show it meets them does not get it:

1. The teacher turned it on for the assignment (`toolPolicy.solver: 'scratch'`), and `SOLVER_ON_ANY_QUESTION` is on.
2. The question's `assessedConstruct` is on **`SCRATCH_SOLVER_STANDARDS`**, a short list the owner approves (question 4), of standards where solving an equation is a means and not the skill being assessed, **and** its `taskType` is not `reverseReasoning` (there, solving the formula for the unknown **is** the item), **and** its family is not on a short exclusion list of the same kind (first entry: `mathmaster:8.7C:gen-ladder-context`, "how high does it reach?", which solves for a leg). A missing, empty or free-text construct is **not** on the list.
3. The question is not one of the solver's own (`stepAlgebra`, `algebra`, the `literal` workspace).
4. Verdicts are shown: never where `verdictsWithheld` is true (`QuestionEngine.jsx:2421`, `:2656`, `:2701`: a DOL, quiz or test before release), and never in a secure runtime mode (`isSecureRuntimeMode`, `questionRuntimePolicy.mjs:221`; the solver checks each step, an assistance of the kind `SECURE_TEST` turns off, :64-75).
5. Not Live Challenge (a race; its rounds already choose their tools) and not an exam simulation (`src/platform/policies/examPolicyResolver.js` presets: a simulation keeps the exam's own tools).
6. **Grades 6 and 7: the course rule decides, as for the calculator.** The owner's rule is no calculator in grades 6 and 7, and no teacher, assignment or question setting turns one on (`functions/shared/courseCalculatorRule.mjs:1-30`, `NO_CALCULATOR_COURSES` :23). A solver that checks arithmetic falls under it. So in a grade 6 or 7 class the solver is **off**, except for a student whose support profile carries the calculator accommodation, read exactly as the calculator reads it (`resolveCalculatorPolicy`, `src/platform/policies/calculatorPolicy.js:273-284`: `supportSettings(studentSupportProfile).calculator`, and on a computation item only with `overrideComputation`). The resolver **calls** that rule rather than copying it.

**What the proposed list reaches** (path banks `seed/pathQuestionBank/*_pathQuestionBank_seed.json`, counted with a node one-liner over `assessedConstruct`; TEKS wording **checked** against `docs/reference/teks/tac-ch111b-middle-school-2025-07.txt`):

| Course | Proposed standards | Items on those standards | Left out (solving is the item) | Items it would reach | Kinds reached | Who sees it |
| --- | --- | --- | --- | --- | --- | --- |
| Grade 8 | 8.7A "solve problems involving the volume of cylinders, cones, and spheres"; 8.7B surface area; 8.7C "use the Pythagorean Theorem and its converse to solve problems"; 8.7D distance on the coordinate plane (lines 561-570) | 22 of 227 (15 typed number, 7 choice) | 4 reverse-reasoning (reverse-cylinder-height, reverse-missing-face, reverse-leg, reverse-coordinate) and 1 family (ladder-context) | **17** (8.7A 4, 8.7B 4, 8.7C 4, 8.7D 5) | 10 typed number, 7 choice | Every student, under the switch |
| Grade 7 | 7.9A volume; 7.9B "determine the circumference and area of circles"; 7.9C composite area; 7.9D surface area (§111.27(b)(9)) | 21 of 212 (16 typed number, 5 choice) | 3 reverse-reasoning (diameter-from-circumference, missing-composite-piece, missing-face) | **18** (5, 5, 4, 4) | 13 typed number, 5 choice | Only a student with the calculator accommodation |
| Grade 6 | 6.8A triangles; 6.8B, 6.8C, 6.8D area and volume (§111.26(b)(8)) | 21 of 237 (11 typed number, 2 typed equation, 8 choice) | 3 reverse-reasoning (missing-height-model, triangle-equation, triangle-area) | **18** (5, 4, 4, 5) | 11 typed number, 7 choice | Only a student with the calculator accommodation |
| Algebra I | none proposed: nearly every Algebra I standard assesses solving or its parts | 0 of 245 | – | 0 | – | – |
| ACT, SAT, TSIA, ASVAB banks | none: they serve exam practice and simulations | – | – | 0 | – | – |
| Teacher-made lesson items | only if the item carries one of the codes above and a task type other than reverse reasoning | not counted (constructs are often free text) | – | – | – | – |

Counted with a node one-liner over `seed/pathQuestionBank/grade{6,7,8}_pathQuestionBank_seed.json`: "choice" is a multiple-choice question or a response whose field is a choice; "typed" is a response field with `inputProfile` `number` or `equation`.

Note for the owner: 6.8C asks students to "write equations", which the solver does not write; it is flagged in question 4.

**My Math Path.** Not in this design: Path has no assignment, so no Pre-Flight switch to hold the teacher's choice. A later decision (question 8).

**What it never does.** It never gives the answer: it has no solve button, shows only the student's balanced moves, and its "solved" is about the student's own equation, which may not be the question's.

**Saved? Graded?** Not graded and never part of the submission. The setup and steps are a device draft only (`localStorage`, key suffix `:scratch-solver`), so a reload keeps them; not synced to `studentWorkspaceDrafts`. The solver inside it is mounted with `onStepGrade={null}` and `questionRecord={null}`, as the systems embed already is (`AlgebraicSystemMode.jsx:428-431`), so no step reaches the server.

**Accommodations.** The panel takes the student's support presentation exactly as the calculator does: the same support profile, through `getStudentSupportPresentation` (`src/studentSupport.js:99-125`): large text, high contrast, declutter, read aloud and translation, as listed in section 7.

**Off (the default): today's screens exactly.** No Solver button; the tool bar is Undo, Scratchpad, Calculator (or "Calculator unavailable" with its reason), Reference sheet, Notes, Hint, Read (`QuestionEngine.jsx:3181-3280`); picture 12.

## 7. What two-leads.md asks for

**What a teacher sees.** Pre-Flight → Tools (`LessonPreflightModal.jsx:1041-1044`, where `toolPolicy.calculator` is set today) gains two switches, both off: "Type the substitution" and "Solver on any question". The second says where it will and will not appear ("only on the approved standards; never on a DOL, quiz or test before release; grades 6 and 7 only with the calculator accommodation") and is locked off on a secure test (picture 10). In the step list a teacher sees "Substituted x = −3" steps and, where slips are recorded, a substitution slip.

**Records read or written, and their district.**

| Record | Read / write | District |
| --- | --- | --- |
| Assignment: `toolPolicy.substitution` (`'tool'` default, `'typed'`), `toolPolicy.solver` (`'off'` default, `'scratch'`) in `assignmentSchemaV5.js:221-225` | Written by the teacher in Pre-Flight; read by the device. No server code reads `toolPolicy` except `functions/lib/assignmentAi.js` (`grep -rln toolPolicy functions/`), so both are enforced on the device, as the course calculator rule is (`courseCalculatorSwitch.js:14-15`) | The assignment's own, as stamped by the existing path (stamping off as shipped); no new field carries a district |
| Question: optional `givens: [{ variable, value }]` | Authored; read by device and server | The question's assignment |
| `grades/{studentId}` step records (`substitution` kind) | Written by `ingestStudentSubmissions` | The caller's, through `withCallerDistrict` (`gradingFunctions.js:1081`) |
| `studentWorkspaceDrafts/{studentId}__{assignmentId}` (open boxes) | Existing sync | Carries `district` only when `BROWSER_CARRIES_DISTRICT` is on (`src/platform/district/browserCarriesDistrict.js:43`, false), from the token's claim |
| Student support profile (calculator accommodation, presentation) | Read only, as the calculator reads it | Existing |
| Scratch solver draft | `localStorage` only | None: never leaves the device |

No new collection, so no rules change.

**Server functions.** None new. Changed: `ingestStudentSubmissions` (3.2), identical with the switch off.

**The switches.** Two build constants, `TYPED_SUBSTITUTION = false` and `SOLVER_ON_ANY_QUESTION = false`, in a new `src/platform/policies/solverSwitches.js` (the `COURSE_CALCULATOR_RULE` pattern, `courseCalculatorSwitch.js:17`), each with a row in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` (`tests/platform/switchLedger.test.mjs` requires it), and under them the per-assignment settings above. Off: no button, no panel, no prop, no draft field written; the systems and intercept tools write their lines as today.

**First load.** Nothing. The solver is inside the lazily loaded QuestionEngine chunk (`src/app/lazyScreens.js:25`; `QuestionEngine.jsx:14` imports it there). `SubstitutionPanel` loads with the solver; the scratch solver panel is a `lazy()` import from the tool bar button. `scripts/check-first-load-budget.mjs` must show zero change.

**Phones, Chromebooks, accommodations.**

- Phone: the boxes wrap inside the board; the field and keypad sit below it; tapping a box moves to it; the scratch solver opens below the question.
- Chromebook: every key on the physical keyboard (2.2); the Substitute button is reachable by Tab; Enter checks.
- Large text: the panel uses the solver's `calc(N * var(--mm-px))` sizes. **Unsure today:** `--mm-px` follows the root font size, while large text sets `font-size: 120%` on a container (`src/App.css:353-375`), so the solver may not grow with it now. The build checks this in a browser before claiming it, and fixes it for the new panels at least.
- High contrast: boxes use borders, not colour alone (dashed for "open", solid for "accepted", heavier plus the message for "mistake").
- Declutter: the "Given" chip and the box count stay; the explanation line under the board is hidden.
- Read aloud: variables and boxes have spoken names ("box 1 of 2, replacing x, contains the quantity negative 3"), using `spokenMathValue`.
- Translation: new text goes through the solver's message path; the mathematics is not translated.

**How it fails.**

- Offline: boxes are judged on the device, so the student goes on; the step is queued by the existing durable submission path, or held with the solver's "not saved" message (`holdUnsavedStep`, `StepByStepAlgebraCore.jsx:1105-1111`). A missing step never voids a right final (section 4).
- A refused call: the step stays on screen, the existing retry message shows; nothing is lost.
- A half-typed substitution when the page reloads: the draft holds the open boxes and their text; they come back exactly; nothing was sent.
- A server not yet updated receiving a `substitution` step: recorded `unverified-step`, earns nothing, costs nothing. That is why the integrator's slices ship first.

## 8. Slices, in build order

Each slice is cut alone on current `main`, behind its switch, with its switch-ledger records and tests. **I** marks the integrator's side.

1. **No shake for a non-mistake** (section 5). `SimplifyPanel.jsx`, `StepByStepAlgebraCore.jsx`, one reason map. A fix to live behaviour: shown to the owner before it is built. Tests: the map contract with a `notEquivalent`-still-shakes and a `notEqual`-still-shakes case (mutation red), browser driver.
2. **I — the engine** `functions/shared/algebra/typedSubstitution.mjs`. Pure, nothing imports it yet. Tests: every row of 2.3 and every step of "the rule, exactly", in order; several occurrences; `−x`; `x²` at x = −2 (mistake) and `x³` at x = −2 (reminder); `x²` at x = 1/2 (the coincidence: reminder, and commit still refused without the pair); `2^x`; `3/x` (reminder) and `3/(2x)` (mistake); `3/5x` read as `(3/5)·x` (the `testPointSubstitution.js` cases); `f(x)` at x = −2 accepted without a second pair; expressions; `(−6/2)`; `(−3).` and `3.` (reminder before any value check); the parse budget.
3. **I — the server**: step-work field, verifier rule, `gradeEquationWorkspace` with `givens`, **and the intercept first-state rule** (3.2). Tests: today's step fixtures byte-identical; forged substitution steps earn nothing; a right one earns rewrite credit; a typed `A(0) + By = C` start is accepted and an untyped `By = C` start still is.
4. **The solver step** behind `TYPED_SUBSTITUTION`: Substitute button, `SubstitutionPanel`, `AlgebraTermRow` picking, draft field, work-step label, `givens` prop. Tests: off renders today (contract on the gate), draft restore with open boxes, keyboard route, browser driver for pictures 02-08.
   **Open point for slice 4 (raised by the integrator's audit, 2026-12-20).** A `givens` question whose equation has a square (2.3's own row: `f(x) = x² + 3x − 4`, x = −2) is routed to the relation workspace, `MultiRelationAlgebraCore`. The rule is `needsMultiRelationWorkspace` (`functions/shared/serverGrading/stepAlgebraRouting.mjs:72-77`): any `^2`, `<`, `>`, `|` or `abs(` in the source. This design puts Substitute only in `StepByStepAlgebraCore`. **Recommended:** in slice 4, a `givens` question that the router sends to the relation workspace keeps today's path. It gets no Substitute button and no typed boxes, and the switch reads as off for it; a test pins that. Reasons: the relation workspace is a different engine with its own step kinds. Another lane is fixing how it reads a LaTeX `^{2}` (`algebraRelationFoundation.mjs`, not to be touched here). Putting Substitute there doubles slice 4. **Later, on the integrator's side:** route a `givens` question by its **substituted** original. Once x is replaced, `(−2)² + 3(−2) − 4` has no square of a variable, so it can open in the equation workspace with Substitute. That changes `stepAlgebraRouting.mjs`, which is grading-side; it would be its own slice after slice 4, with the owner told that evaluate-a-quadratic questions then gain typed substitution.
5. **Teacher setting** `toolPolicy.substitution` in the schema and Pre-Flight. Tests: default `'tool'`, round-trip, old assignments read as `'tool'`.
6. **Systems** (2×2 then 3×3) pass the given to the solver when the assignment says `'typed'`; **I** first moves `substituteVariable` onto the engine (byte-identical lines). Tests: an in-progress round keeps the old path; final values graded as today; browser driver.
7. **Intercepts and Multiple Representations** pass `x = 0`. Needs slice 3's intercept rule. Tests: the server's sub-solve check passes from a typed start.
8. **The four replays** draw with the engine. **Hard order: only after the worked example is built lazily** (WORKED-EXAMPLE-LAZY, in work on `main`: today opening a Step Algebra question builds the replay eagerly, 302 parses against a budget of 100), so this slice adds no parse to opening a question. Tests: replay snapshots show one parentheses rule; the parse-count budget unchanged.
9. **Solver on any question** behind `SOLVER_ON_ANY_QUESTION`: `solverSwitches.js`; a `scratchSolverPolicy.js` resolver (switch, allow-list, solver's own types, `verdictsWithheld`, secure mode, Live Challenge, exam simulation, and the course rule by calling `resolveCalculatorPolicy`'s rule); the lazy panel with the support presentation; the button; `toolPolicy.solver` and its Pre-Flight switch. Tests: the resolver's table, one case per condition, each red when its condition is removed (including a grade 7 student without and with the accommodation, a computation item with and without the override, an item with a free-text construct, a `reverseReasoning` item on an allowed standard, the excluded ladder family); first-load budget unchanged; no submission or draft sync made (spy); off = today's tool bar.

## 9. Considered and rejected

- **A patch per tool** (each tool adds its own typed box): eight writers would become eight typed checkers; the inventory's three parenthesis rules show where that leads.
- **Typing the whole line**, and **MathLive prompts**: section 2.1.
- **Grading the substitution in the answer box**: the box accepts an evaluated number for an expression key (grading-check page, section 1), so `−1` would pass for `2(−3)+5`.
- **Parentheses only when needed** and **never**: section 2.3.
- **Judging a missing pair by text position alone**: inside a fraction or an exponent the drawn line already groups the value; a text-only reading would call a right line wrong. Hence the parse-tree positions and rule 1.
- **Requiring a verified substitution step before a final counts**: section 4 (a network fault would cost a grade).
- **Keeping the substitution outside and only adding typing there**: Undo, the work list and step credit would each need a bridge per tool.
- **A deny-list for the any-question solver**: it leaks (section 6). **Practice mode only, any standard**: still offers solving on items that assess it.
- **Letting a teacher turn the any-question solver on in grades 6 and 7**: the owner's calculator rule forbids any setting doing that.
- **Saving the scratch solver to the server or grading it**: graded work the teacher did not ask for, and a new collection with rules.
- **The any-question solver as a district feature**: the decision is per assignment, like the calculator.

## 10. Questions for the owner (each with my recommendation)

1. **Parentheses every time?** Recommended: yes, every time; a missing pair is a mistake only when it changes the meaning (section 2.3, "the rule, exactly"), otherwise a reminder with no shake. One exception by design: inside a function's own parentheses the student types `f(−2)`, never `f((−2))`.
2. **Several x's: type each box, or type once and fill the rest?** Recommended: type each (your "more work").
3. **The "Given" chip, per question.** Where finding the value is the skill (reading it from a table, a graph or a word problem), the chip gives it away. Recommended: the chip shows by default, and a question can turn it off (`givens[].shown: false`), so the student must find the value and type it.
4. **The allow-list for the any-question solver: these standards, minus the reverse-reasoning items.** Grade 8 8.7A to 8.7D (17 items); grade 7 7.9A to 7.9D and grade 6 6.8A to 6.8D (18 each, for students with the calculator accommodation only); minus every reverse-reasoning item and the ladder item, where solving for the unknown is the question; Algebra I none for now. Recommended: yes, except 6.8C ("write equations"), which I would leave out. One file, changed only with your yes.
5. **Confirm:** the any-question solver never appears on a DOL, quiz or test before release (already so in the design).
6. **Should the teacher see that a student opened the any-question solver?** Recommended: yes, as a support use with no mathematics in it, in a later slice.
7. **Slice 1 (no shake for an empty box, an unreadable entry, a stale or unfinished step; a wrong factorisation still shakes) changes live behaviour.** Recommended: build it now, alone, ahead of the rest.
8. **My Math Path.** Recommended: not now; decide after the assignment version has been used for a grading period.

Not asked here, decided later on its own: whether "Type the substitution" becomes the default for new assignments after a grading period.

## 11. The audit (TAKE WITH CHANGES on `b888c0e7`), answered

| # | Audit point | Where answered |
| --- | --- | --- |
| 1 | Paths: `src/tools/representationBridge/process/`; `zeroVariable` at `submissionEnvelope.mjs:298-299` | Section 1 rows 7-8; 3.2 |
| 2 | Eight writers, not five; slice 8 covers all four replays | Section 1 rows 16-18 and the paragraph after; 3.1; slice 8 |
| 3 | Structure-tool branch: map by reason; a wrong factorisation still shakes | Section 5 table and fix; slice 1 tests |
| 4 | The missing-pair rule exactly; parse-tree positions; exponent and denominator cases | Section 2.3 "the rule, exactly" and the new rows; slice 2 |
| 6 | Systems are device-judged; the server is the authority only for a `givens` question | Section 4 |
| 7 | Intercept first-state rule on the integrator's side | 3.2 table; slices 3 and 7 |
| 9 | Replays only after WORKED-EXAMPLE-LAZY | Slice 8, hard order |
| 10 | `(−6/2)` passes; `(−3).` is a reminder; a final without the step | Section 2.3 rows; section 4 (proposed: graded on its own, with the reason) |
| 11 | Grades 6 and 7 follow the calculator rule; Q6 removed | Section 6 condition 6; questions |
| 12 | Off wherever verdicts are withheld | Section 6 condition 4 |
| 13 | Allow-list, with bank counts | Section 6 table |
| 14 | Exam simulations and My Math Path | Section 6 (simulations never; Path not now, question 8) |
| 15 | The panel follows the support profile | Section 6 "Accommodations" |
| 16 | `typedSubstitution.mjs` and `algebraicSystemsEngine.mjs` are grading-side | 3.1, 3.2, slices 2, 3 and 6 marked **I** |
| 17 | Owner questions revised | Section 10 |

**Second audit (TAKE AS A DESIGN on `6cfe3e2c`), the six items:**

| # | Item | Where made |
| --- | --- | --- |
| 1 | Base of an odd power is a reminder; `x³`, x = −2 test | 2.3 rows; slice 2 |
| 2 | "Delimited" = the variable's node is the whole group; splice on parser text within the innermost delimited group; `3/(2x)` test; `3/5x` position from the tree | 2.3 "the rule, exactly", steps 3-4; rows; slice 2 |
| 3 | No letters left: one evaluation, may coincide; harm bounded by the pair at commit; `x²` at 1/2 test | Step 4; row; slice 2 |
| 4 | A function argument supplies the pair; no `f((−2))`; in Q1 | Step 2; row; question 1 |
| 5 | Unreadable and outside-the-pair before the value comparison (`3.`) | Step 1; row |
| 6 | `finalWithoutSubstitution: true` stamped by the server, shown to the teacher | 3.2 table; section 4 |
| 7 | Allow-list keyed on standard and task type, reverse reasoning out; counts corrected per grade | Section 6 condition 2 and table |
| 8 | Q4 as "these standards, minus reverse-reasoning items"; Q5 a confirmation; first screen a teacher's read | Section 10; first screen |
