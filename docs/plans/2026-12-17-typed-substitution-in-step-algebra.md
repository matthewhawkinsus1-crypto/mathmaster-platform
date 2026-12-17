# Typed substitution inside Step Algebra: design for the owner's review

**Design only. No code, no rules, no deploy.** Written 2026-12-17 on `claude/lane-learning-designs`, the learning designs lane. Every name in the pictures is made up.

**Revised 2026-12-17 after audit two's read** (row at `004f89bd` on `claude/lane-audit-two`, TAKE WITH CHANGES): a twelfth solver host (`EquationByEquationMode.jsx`); `applyWorkspaceDraftRecovery` named as a second changed function; the systems claim corrected (the systems grader re-checks no substituted equation, so typed substitution there is browser-checked unless D8 is taken); the intercept slice's server change named; the decision count corrected and D7 (work already assigned) and D8 added.

The owner's ask: today a value is substituted *outside* the solver, by dragging a value onto a variable, and the platform writes the substituted equation. Instead the student should click (or drag onto) the variable and then **type the parentheses and the value themselves, inside the solver, as a step**. Several tools share the solver, so this is **one design for all of them**.

## What you are deciding (one page)

1. **One new move in Step Algebra, "Substitute".** The student selects a variable on the board (click, tap, keyboard, or a dropped token) and types what replaces it, parentheses included. MathMaster checks it and never fills it in. A missing pair of parentheses is caught and named as a slip, not graded wrong.
2. **Every tool that substitutes today hands the solver the equation *before* substitution**, plus a short list of what may replace which variable. It no longer builds the substituted equation itself.
3. **No new server function.** Two existing functions change, both through the shared step checker: `ingestStudentSubmissions` and `applyWorkspaceDraftRecovery` learn one new step kind, `substitution`. The intercept's server check learns to start from the two-variable equation. **In the systems tools a typed substitution is checked in the browser only** until the systems grader gains its own check (section 3, decision D8).
4. **Off switch:** a build constant, off as shipped; while off, every tool behaves exactly as today.
5. **Your decisions** are in section 8 (eight of them). The smallest first slice is the intercept tool (section 9).

## 1. What exists today (read in the code)

### 1.1 Where substitution happens now: outside the solver

| Tool | What the student does now | Who writes the substituted equation | Code |
| --- | --- | --- | --- |
| Systems 2×2, by substitution | Picks up the isolated expression (a token) and drops or taps it onto a variable in the other equation | The platform: `substituteIntoEquation` | `src/tools/systemsWorkspace/AlgebraicSystemMode.jsx` (`SubstitutionToken`, `VariableDropEquation` at line 226, `attemptSubstitution` at line 957); `functions/shared/toolMath/systemsWorkspace/algebraicSystemsEngine.mjs` line 355 |
| Systems 2×2, back-substitution and checking | Drops the solved value onto a variable | The platform | `AlgebraicSystemMode.jsx` lines 2055 and 2122 |
| Systems 3×3, by substitution | The same token, dropped into both other equations | The platform | `src/tools/systemsWorkspace/SubstitutionReductionMode.jsx` (lines 686 and 937) |
| Systems 3×3, by elimination, back-substitution | Drops values onto variables | The platform | `src/tools/systemsWorkspace/EliminationReductionMode.jsx` line 990 |
| Checking in all three original equations | Places each value once; it goes into every equation | The platform | `src/tools/systemsWorkspace/OriginalEquationsVerification.jsx` |
| X- and y-intercepts | Chooses which variable is 0, picks up the 0 and places it | The platform builds the one-variable equation (`interceptSubEquationQuestion`) | `src/LinearInterceptsOrchestrator.jsx` (header lines 36 to 53, `commitSubstitution` line 280) |
| Multiple representations, "substitute 0 and solve" | Chooses the method | The platform (`lmrSubstitutionQuestion`) | `src/tools/representationBridge/process/ProcessAlgebraMethods.jsx` (header lines 15 to 28) |
| Inequality test point | Types the *value* of a side after substituting ("2(6) + 3(4) = [ ]") | The platform writes the substituted line; the student does the arithmetic | `src/tools/systemsWorkspace/testPointSubstitution.js` |

In each case Step Algebra then opens on a **new question**, the substituted equation, so the solver's step list starts *after* the substitution. The skill the owner wants seen (writing `2(2x − 3)`, not `2·2x − 3`) is never done by the student.

### 1.2 Every tool that uses the solver

The solver is `src/StepByStepAlgebraCore.jsx` (equations) with its sibling `src/MultiRelationAlgebraCore.jsx` (inequalities, absolute value, radicals). `src/StepByStepAlgebra.jsx` picks between them with `usesRelationWorkspace` (`src/platform/algebra/algebraWorkspaceRoute.js`).

| # | Tool | How it mounts the solver | File |
| --- | --- | --- | --- |
| 1 | Standalone Step Algebra questions (`type: 'stepAlgebra'`) | `StepByStepAlgebra` | `src/QuestionEngine.jsx` (around lines 2762 to 2810) |
| 2 | Inequality, absolute value and radical questions | `MultiRelationAlgebra` (via the same switch) | `src/StepByStepAlgebra.jsx` line 4 |
| 3 | X/y-intercepts | `StepByStepAlgebraCore` after the 0 is placed | `src/LinearInterceptsOrchestrator.jsx` line 503 |
| 4 | Systems 2×2 (isolate, solve, back-substitute) | `EmbeddedStepAlgebra` | `src/tools/systemsWorkspace/AlgebraicSystemMode.jsx` line 352 |
| 5 | Systems 3×3 by substitution | `EmbeddedStepAlgebra` inside the reduction round | `SubstitutionReductionMode.jsx` |
| 6 | Systems 3×3 by elimination | `EmbeddedStepAlgebra` for the back-solve | `EliminationReductionMode.jsx` |
| 6a | Systems 3×3, one variable in each equation (equation by equation) | `EmbeddedStepAlgebra`, mounted from `Algebraic3SystemMode.jsx` | `src/tools/systemsWorkspace/EquationByEquationMode.jsx` line 222 |
| 7 | Systems of inequalities, the rewrite step | `MultiRelationAlgebraCore` | `src/tools/systemsWorkspace/EmbeddedInequalityRewrite.jsx` line 144 |
| 8 | Rewrite a line into a target form | `StepByStepAlgebraCore` | `src/tools/stepAlgebra2/RewriteLinearForm.jsx` line 221 |
| 9 | Multiple representations, "solve for y" and "substitute 0 and solve" | `StepByStepAlgebraCore` | `src/tools/representationBridge/process/ProcessAlgebraMethods.jsx` line 85 |
| 10 | Show the Step (a checkpoint above an answer box) | `StepByStepAlgebraCore`, handed in by the question engine | `src/platform/supports/showTheStep/ShowTheStep.jsx` line 166 |
| 11 | Composed workflows, the algebra stage | `StepByStepAlgebra` | `src/platform/workflow/WorkflowRunner.jsx` line 608 |

The certification list that holds these wirings is `src/platform/certification/interactiveCapabilityManifest.js` (entries `xy-intercepts`, `substitution`, `three-variable-substitution`).

### 1.3 The pattern to copy: Simplify

Step Algebra already has a move where the student picks a part and **types** its replacement, and the engine only checks it: Simplify (`src/platform/algebra/simplify/simplifyEngine.js`, header lines 1 to 25: "The platform never supplies a result"). A typed side is read on its own before it is accepted (`src/platform/algebra/typedSide.js`). Each committed step is re-checked on the server from its raw work (`functions/shared/serverGrading/stepAlgebraStepVerification.mjs`, header lines 1 to 60), which `ingestStudentSubmissions` (`functions/gradingFunctions.js` line 1054) calls through `functions/shared/submissionIngestion.mjs` line 709. Typed substitution is built the same way.

## 2. The proposal

### 2.1 What the student does

1. **Select the variable.** Click or tap a variable on the board, or Tab to it and press Enter. Dragging a token onto it does the same thing: it *selects* the variable; it no longer writes the value in.
2. **Type the replacement**, parentheses included, in a box beside "Replace *y* with". A small keypad on touch screens has `(`, `)`, the problem's letters and the operations.
3. **Press Substitute.** MathMaster splices exactly what was typed into the side, as text, and checks the result.
4. If it is right, it becomes a step: "Substituted y = 2x − 3 (typed)". Undo takes it back like any step.

![Choose the variable, laptop](assets/2026-12-17-typed-substitution/1-click-variable-laptop.png)

| Phone | A slip is named (phone) |
| --- | --- |
| ![Choose the variable, phone](assets/2026-12-17-typed-substitution/1-click-variable-phone.png) | ![Slip, phone](assets/2026-12-17-typed-substitution/2-slip-phone.png) |

![A slip, and the step after the fix, laptop](assets/2026-12-17-typed-substitution/2-slip-laptop.png)

![The intercept tool, and what the teacher sees, laptop](assets/2026-12-17-typed-substitution/3-intercept-laptop.png)

### 2.2 What is checked

The host tool gives the solver a short **list of allowed substitutions** for this equation: for example `[{ variable: 'y', value: '2x - 3', from: 'equation 1, isolated' }]`, or `[{ variable: 'y', value: '0', from: 'x-intercept' }]`. Then for a typed replacement *r* on variable *v*:

| Check | Result |
| --- | --- |
| *r* cannot be read | "MathMaster could not read what you typed" (the words `typedSide.js` already uses). Nothing recorded. |
| *v* has no allowed substitution here | "There is no value for *v* yet." Nothing recorded. |
| *r* is not equal to the allowed value | "That is not what *v* equals here. Look at …" (names the source line). Recorded as a slip, never a spent try. |
| *r* is equal, and the spliced side equals the side with *v* replaced as a group | **Accepted.** A step. |
| *r* is equal, but the spliced side does not (the parentheses are missing) | **The grouping slip**, named: "Without parentheses this reads 3x + 2·2x − 3: the 2 multiplies only the 2x." Never a spent try. |

"Equal" means mathematically equivalent, by the engine's `expressionsEquivalent` (`src/algebraAstEngine.js`). Whether the student may type an equivalent but different form (`-3 + 2x` for `2x - 3`) is decision D2.

Parentheses that are not needed (`x + (3)`) are always accepted. The splice test catches the cases students miss most: in `3x + 2y`, typing `2x − 3` for `y` reads `3x + 2·2x − 3`; and in `4x − 5y`, typing `0` for `y` reads `4x − 50`, because the 5 and the 0 run together. Both are named slips, so the student learns to write `2(2x − 3)` and `5(0)`.

### 2.3 One occurrence or all

A variable can appear more than once (`2(3 − y − z) + 2y + 2z = 6` in a 3×3). The student substitutes **one occurrence at a time**, each a step; a "Replace every *y*" tick box does them all in one step once the first is right. Decision D3.

### 2.4 How each tool changes

The host stops building the substituted equation. It opens the solver on the equation **before** substitution, passes the allowed list, and asks the solver to report the substituted equation when it is done. Everything downstream (the systems lineage, the intercept's ordered pair, the 3×3 round) receives the equation the *student* made.

| Tool | Before substitution, the solver opens on | Allowed list |
| --- | --- | --- |
| Intercepts | The original two-variable equation | `{ the variable chosen: 0 }` |
| Systems 2×2 and 3×3, substitution | The other equation | `{ isolated variable: its isolated expression }` |
| Back-substitution | The isolated equation | `{ solved variable: its solved value }` |
| Checking in the original equations | Each original equation | Every solved value |
| Multiple representations, substitute 0 | The line's equation | `{ x or y: 0 }` |
| Show the Step, workflows, standalone | The authored equation | What the item authors (section 6) |
| Inequality test point | Unchanged for now: the student already does the arithmetic. Typed substitution there is a later step (decision D5). | |

The old drag-and-place stays where the switch is off, and for any item whose author says `substitution: 'placed'` (decision D4).

### 2.5 Where the solver is not given an allowed list

A standalone equation with no list has no Substitute button. Nothing changes for the thousands of existing Step Algebra items.

## 3. How it is recorded and graded

- **A new step kind, `substitution`,** added to `EQUATION_REWRITE_KINDS` and `RELATION_STEP_KINDS` (`stepAlgebraStepVerification.mjs` lines 153 to 166). Its raw work: the state before, the variable, the occurrence, the typed replacement, the state after, and which allowed substitution it used.
- **The server re-checks it** the way it re-checks every step: *continuity* (the before state is one this item has been in) and *validity* (the after state is the before state with that occurrence replaced by the typed text, read as a group, and the typed text is equivalent to an allowed value). **The allowed values come from the server's own copy of the item,** never from the browser: for intercepts, 0; for a standalone item, the authored list; for a systems step, the systems grader's own lineage (`functions/shared/toolMath/systemsWorkspace/substitutionReduction.mjs`).
- **Credit:** the same step credit as any rewrite (`attemptPolicy.mjs` `recordQuestionStep`). A slip earns nothing and costs no try (decision D1 of `docs/qa/student-experience-pass-3.md`, quoted at `stepAlgebraStepVerification.mjs` line 143).
- **The systems tools: browser-checked only, today.** They grade the whole system, not each embedded step: the embedded solver sends no steps (`onStepGrade={null}`, `AlgebraicSystemMode.jsx` line 431). Their server grader (`functions/shared/serverGrading/tools/systemsWorkspace/algebraic.mjs`) grades a one-solution system by its final values and the student's typed check sides, and a reached statement only for no solution or infinitely many; **it re-checks no substituted equation.** (The first version of this page said it did; that was wrong.) So in the systems tools a typed substitution is checked by the browser's engine only, exactly as the platform-built substitution is unchecked on the server today. Nothing is lost against today; nothing is gained on the server either.
- **The systems server check, designed (decision D8).** The systems record already carries the substitution (`substitution: { targetVariable, targetEquationIndex, equationText }`, `AlgebraicSystemMode.jsx` line 131) and the isolation. One new stage in `algebraic.mjs`: rebuild, with the shared `substituteIntoEquation` (`algebraicSystemsEngine.mjs` line 355), the substitution of the student's isolated expression into the target equation, and require the recorded `equationText` to be equivalent to it, side by side. A record whose substituted equation is not a correct substitution then fails that stage on the server. This is a change to the grader's stages, so it changes the score of a forged record only; an honest record passes it. It is its own slice (section 9), after the intercept.
- **The teacher** sees the step in the Response Inspector's "Steps the student took" (`src/components/teacher/ResponseInspectorFieldView.jsx` line 224), labelled "(typed)", and the grouping slips are counted in the work view like other slips (`src/platform/algebra/simplificationSlipMessage.js`).
- **Secure work (DOL, quiz, test):** the substitution is still checked for readability, but whether it is right is not said (the solver's existing "verdicts withheld" mode). The grouping slip is a verdict, so it is withheld too. Decision D1 asks whether the grouping slip should be the one exception.

## 4. What it costs the first load: nothing

Step Algebra is not in the first load: the question engine is its own chunk (`src/app/lazyScreens.js`), and every rich tool is lazy (`src/tools/toolRegistry.js`). The Substitute box is a new module imported only by `StepByStepAlgebraCore.jsx` and `MultiRelationAlgebraCore.jsx`, so its bytes land in chunks already outside the first load. `npm run check:first-load` (`scripts/check-first-load-budget.mjs`) must report the same first-load files and sizes before and after; a test holds that `src/app/` and the Home screens do not import the new module.

## 5. New server functions (named list)

**None.**

Changed, not new (each through the shared modules only; no change to any function's name, inputs or callers):
1. `ingestStudentSubmissions` (`functions/gradingFunctions.js` line 1054): through `submissionIngestion.mjs` → `stepAlgebraStepVerification.mjs`, it credits the `substitution` step kind.
2. `applyWorkspaceDraftRecovery` (`functions/gradingFunctions.js` line 3506; it calls `ingestOneSubmission` at line 3661): runs the same `ingestOneSubmission` → `buildIngestedAttempt` → `verifyStepAlgebraStep` path, so a recovered draft's substitution steps are credited the same way.
3. **The intercept's server context** (`verifyStepAlgebraStep`, `stepAlgebraStepVerification.mjs` lines 939 to 949): today a step on the intercept surface is checked against the one-variable equation the server builds itself (`interceptSubEquationQuestion`), so a substitution step starting from the two-variable equation would be refused as `step-surface-mismatch` or fail continuity. It must accept, as the pristine state for a `substitution` step, the item's own two-variable equation, and then accept the substituted equation (`interceptSubEquationQuestion`'s equation, before simplifying) as a state this item has been in. Named here because slice 1 depends on it.
4. *(Only if D8 is taken)* the systems grader `functions/shared/serverGrading/tools/systemsWorkspace/algebraic.mjs`, which every path that grades a systems response reaches: one new stage, described in section 3.

No new collection, no rule change, nothing stamped (steps live inside the existing attempt record, which already carries its district).

## 6. Authoring

One optional field on a Step Algebra item or a workflow's algebra stage:

```json
"substitutions": [ { "variable": "h", "value": "12", "from": "the height is 12 cm" } ]
```

This is how a formula question ("the area of a trapezoid is A = ½h(b₁ + b₂); find A when h = 12, b₁ = 5, b₂ = 9") gets typed substitution of givens. The authoring contract (`src/platform/contract/authoringIntentV5Core.js`) gains the field and a check that each variable appears in the equation. The tools in 2.4 build their lists themselves; no author writes them.

## 7. The off switch

A build constant, `TYPED_SUBSTITUTION`, off as shipped, folded at build time like `__BROWSER_CARRIES_DISTRICT__` (`vite.config.js` lines 47 to 50), so while off the box's code is not even in the build. While off, every tool in 1.2 behaves as today, byte for byte, and the server still accepts the new step kind (so turning it off later never strands a student's saved work). It is a teaching change, not a district feature, so it is not a `DISTRICT_FEATURES` switch; decision D6 asks whether a district or teacher should be able to turn it off per class.

The switch ledger (`npm run ledger:switches`) boxes every hunk under this constant.

## 8. What the owner must decide

- **D1. Secure work.** On a DOL, quiz or test, may the grouping slip be named? It is a hint about the answer. *Recommended: no; withhold it like every verdict.*
- **D2. Form of the replacement.** Must the student type the value as it was written (`2x − 3`), or any equal form (`−3 + 2x`)? *Recommended: any equal form; the skill is the grouping.*
- **D3. One occurrence at a time, or all at once?** *Recommended: one at a time, with a "replace every y" tick box after the first is right.*
- **D4. Keep drag-and-place anywhere?** For example for students with a motor accommodation, or for younger grades. *Recommended: keep it as a student support (the support profile), not a teacher choice per item.*
- **D5. The inequality test point:** add typed substitution there too, later? *Recommended: yes, as a later slice.*
- **D6. A per-class off switch for teachers?** *Recommended: no; one platform behaviour, with D4's support for the students who need it.*
- **D7. Work already assigned, and saved drafts, when the switch is turned on.** The intercept tool keeps drafts shaped for a solver that opened on the substituted equation (its `draftShape`), and typing the parentheses is a harder task than placing a token on an assignment already handed out. *Recommended: the new behaviour applies only to assignments created after the switch is turned on: an assignment created then carries a new field, `typedSubstitution: true`, written at creation; one without it (every assignment that exists today) keeps drag-and-place to the end. A saved draft is never reinterpreted. (I did not find an existing assignment creation-time field to rely on, so the design adds its own marker.)* **Who writes the marker:** the browser's assignment create writes it when the build constant is on, the way Pre-Flight's bindings ride the create for `recoveryContent`. The field joins `serverOwnedAssignmentFields()` (`firestore.rules`, line 1965), so no browser update can add it to, or remove it from, an existing assignment (the update rule at line 2061 refuses any change to those keys). Rules tests: a create may carry it; an update that adds or removes it is refused; the root administrator's repair path is unchanged. (Added after audit two's second read, row at `02a8afa5` on `claude/lane-audit-two`.)
- **D8. Server-check substitutions in the systems tools?** Today the systems grader re-checks no substituted equation (section 3). *Recommended: yes, as slice 2, with the one new grader stage in section 3.*

## 9. Smallest first slice

**The intercept tool only** (tool 3), behind the off switch:

1. The Substitute box inside `StepByStepAlgebraCore`, shown only when an allowed list is passed.
2. `LinearInterceptsOrchestrator` opens the solver on the original equation with `{ chosen variable: 0 }`, and keeps its choice step ("which variable is 0?").
3. The intercept's server context change (section 5, item 3), so the server accepts the two-variable equation as the substitution step's start.
4. The `substitution` step kind in the shared step checker, with tests: a correct substitution, a missing-parentheses slip (`0` typed for `y` in `4x − 5y`, which reads `4x − 50`), an unequal value, a forged allowed value the server refuses.
5. The certification entry `xy-intercepts` gains a browser journey that types `(0)`.
6. D7's rule: only assignments carrying `typedSubstitution: true` use typed substitution; a saved intercept draft from before keeps the old flow.

The intercept is the simplest case (the value is 0, the server knows it without any lineage) and it exercises every part: the box, the slip, the step kind and the server's check. Slice 2 is the systems tools with the server stage of D8 (without D8, the systems tools are browser-checked only). Then multiple representations, then the authored list.
