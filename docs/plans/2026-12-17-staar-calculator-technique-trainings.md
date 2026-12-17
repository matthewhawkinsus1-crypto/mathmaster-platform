# STAAR calculator technique trainings: design for the owner's review

**Design only. No code, no rules, no deploy.** Written 2026-12-17 on `claude/lane-learning-designs`. Every name in the pictures is made up.

The owner's ask: questions where **carrying out a specific technique on the MathMaster calculator is what is measured and graded**: the process, not only the final number. Which techniques, how the process is observed and graded, and how it is authored.

## What you are deciding (one page)

1. **A technique item** names one routine from a fixed catalog ("solve by graphing each side"). The student does it on the MathMaster graphing (or keypad) calculator. The item is graded **by stages**: each stage of the routine that the calculator's own state shows was done.
2. **What is observed is the calculator's state, plus a few named actions.** The lines on the list, the window, the table, and the point the student tapped. **Never keystrokes.** The server recomputes every stage from that record, the way it already regrades the regression calculator.
3. **Three modes on one item:** Learn (coached, classwork), Show (graded, no coach, practice and DOL), STAAR item (an ordinary STAAR-style question; the technique is recorded as evidence, not graded).
4. **Twelve techniques**, in three groups, are proposed (section 3). The first slice builds one.
5. **No new server function.** Grading goes through the existing tool grading path (section 7).
6. **Nothing on the first load;** the calculator is already lazy.
7. **Off switch:** a build constant, off as shipped; while off, technique items cannot be assigned.

## 1. What exists today (read in the code)

- **The graphing calculator** is `src/components/assessment/GraphingCalculatorPanel.jsx` (design notes at lines 40 to 190), with its model in `src/platform/assessment/`: `graphingCalculatorModel.js` (parsing, allowlisted, never `eval`), `graphingCalculatorPoints.js` (intercepts, minimum and maximum, crossings, solutions), `graphingCalculatorRegression.js` (linear, quadratic and exponential fits), `graphingCalculatorRegions.js` (inequality shading) and `graphingCalculatorState.js` (the line list, with undo and redo). Up to 20 lines, tables, a typed window, sliders, restrictions, trace, gray "key points". Its plan is `docs/plans/2026-12-05-desmos-like-calculator.md`.
- **The keypad calculator** is `src/components/CalculatorPanel.jsx`, with Basic, Square root and Scientific key sets (`src/platform/policies/calculatorPolicy.js` lines 19 to 29). After "=" it shows the decimal and the exact fraction. It can require an estimate first (`estimationRequired`).
- **The plan already lists techniques to teach** (`2026-12-05-desmos-like-calculator.md` lines 112 to 125: eight routines mapped to TEKS) and says technique lessons were deliberately left out of that work (decision 12, line 40). The owner's request for these trainings is logged at `docs/commercial/owner-decisions.md` line 471. The STAAR mode plan asks for them too (`docs/plans/2026-12-04-staar-mode-and-dol5-review.md`, section 5, decision 2).
- **Nothing the student does on the calculator is recorded.** The lines are kept only in the browser's session storage (`src/components/calculator/graphingLineMemory.js`). The only record is a yes/no `calculatorUsed` (`functions/shared/attemptPolicy.mjs`). The plan says the calculator "never sees the question, the answer or the grade."
- **Two guards on the gray points** (`calculatorPolicy.js` lines 136 to 200): `keyPointsAllowed` (zeros, minimum and maximum, fits) is off on DOL, quiz and test work unless the item authors a graphing calculator; `solutionHintsAllowed` (crossings, solutions) is never on for assessment work.
- **Process grading already exists in three places**, which this design reuses:
  - the **regression calculator** grades "the executed run is a linear regression on that same table": the operation the student actually ran, in four equal stages (`functions/shared/serverGrading/tools/regressionCalculator.mjs` lines 1 to 40);
  - **Process Mode** keeps a bounded, sanitized process log and recomputes correctness from it on the server every time (`functions/shared/processFacts/processFactsEngine.mjs`, header lines 1 to 40), with a Pre-Flight that proves each method can be completed (`src/platform/preflight/processModePreflight.js`);
  - **the matrix lab** limits which calculator operations an item allows (`technology.operations`, `functions/shared/toolMath/matrixLab/matrixLabModel.mjs`).
- **STAAR mode** exists: `src/components/staar/StaarShell.jsx` with its "Choose a Calculator" panel (Graphing or Keypad, lines 133 to 165), and the Algebra I reference sheet (`src/platform/assessment/staarAlgebra1ReferenceSheet.js`).
- **Which grades may use a calculator on STAAR:** grade 8 and Algebra I. Grades 6 and 7 are no-calculator (the grades 6 to 8 page designs that rule). So the techniques are for grade 8 and Algebra I students, and for an accommodated student in grade 6 or 7 only through their accommodation.

## 2. How the process is observed

### 2.1 The technique record

While a technique item is open, the calculator keeps a **technique record** for that item, and it travels with the response:

1. **The state at submit:** the lines (their text, visible or hidden), the window, which tables are open with their start and step, the angle mode, and a regression run if there was one.
2. **A short list of named actions**, in order, each with its time: `line-added`, `line-edited`, `line-split` (Make each side its own line), `window-set`, `zoom-fit`, `table-opened`, `point-tapped` (with the point's kind: crossing, intercept, minimum, maximum, solution, traced point, and its coordinates), `regression-run`, `keypad-evaluated` (the expression and its result). At most 60 actions, bounded like any tool work.

**Not recorded:** keystrokes, cursor moves, pans, timings between keys. A teacher and a district can be told exactly what is kept, and it is small.

The calculator still never sees the question's answer. The record is graded on the server against the item.

### 2.2 Grading by stages

Each technique in the catalog defines its stages and one pure check per stage, run on the device for feedback (Learn mode) and on the server as the authority, the regression grader's pattern. The score is the weighted share of stages passed.

Example, **solve by graphing each side**, item equation `0.4x + 15 = 55`:

| Stage | Passes when (recomputed on the server) |
| --- | --- |
| Left side graphed | A visible line is `y = ` an expression equivalent to `0.4x + 15` (or the whole equation split with "Make each side its own line") |
| Right side graphed | A visible line is `y = ` an expression equivalent to `55` |
| Window shows the crossing | The window at submit, or at the moment of the tap, contains the crossing the server computes (100, 55) |
| Crossing point read | A `point-tapped` action of kind crossing, on those two lines, at that point |
| Answer from the point | The answer box holds the point's x, with the units if the item asks |

A right number with no technique earns only the last stage. That is the point: the item measures the routine.

A student who solves the routine a different valid way (a table showing where the sides are equal, instead of the crossing) is decision D3: the catalog can list **accepted alternatives** for a stage.

![Learn mode, laptop](assets/2026-12-17-calculator-techniques/1-learn-laptop.png)

![What the teacher sees, laptop](assets/2026-12-17-calculator-techniques/2-teacher-review-laptop.png)

| Learn (phone) | Teacher review (phone) |
| --- | --- |
| ![Learn, phone](assets/2026-12-17-calculator-techniques/1-learn-phone.png) | ![Teacher, phone](assets/2026-12-17-calculator-techniques/2-teacher-review-phone.png) |

### 2.3 The three modes

| Mode | Where | Coach | Graded |
| --- | --- | --- | --- |
| **Learn** | Classwork, warm-up | The routine's checklist ticks as each stage is done; a coach line names the next step, or what is off ("the crossing is off the screen") | Yes, by stages; a stage done with the coach counts |
| **Show** | Practice, DOL, quiz | The checklist names the routine but does not tick | Yes, by stages |
| **STAAR item** | STAAR review, tests | None; the item looks like any STAAR item and the student chooses whether to use the calculator | The answer only; the record is kept as evidence ("solved it by graphing each side") |

### 2.4 The gray-point guards

A technique that *is* tapping a crossing cannot run while `solutionHintsAllowed` is off. For a technique item in Learn or Show mode the item authors the graphing calculator and the technique, so the guard is opened **for the points the technique names only** (a crossing technique gets crossings, not minima). On a STAAR item the guards stay as they are today. Decision D2 asks whether STAAR items should show crossings the way the test-day calculator does.

## 3. Which techniques

Grouped by what STAAR (grade 8 and Algebra I) rewards. TEKS codes are from memory and should be checked against the current TEA wording (decision D6).

**Graphing calculator (Algebra I, grade 8):**

| # | Technique | Stages (short) | TEKS |
| --- | --- | --- | --- |
| G1 | Solve an equation by graphing each side | left, right, window, crossing, answer | A.5A |
| G2 | Solve a system by the crossing | both lines, window, crossing, (x, y) answer; or parallel → no solution | A.5C, A.3F, 8.9 |
| G3 | Intercepts and zeros by tapping | function, the right gray point, answer as a point or value | A.3C, A.7A |
| G4 | Check with a table | table opened on the right line, start and step that reach the value, the matching row | A.3A, A.5A |
| G5 | Fit the window to a story | a window inside the context's limits that shows the answer | A.3G |
| G6 | Minimum or maximum | function, the turning point, answer | A.7A |
| G7 | Domain and range by restriction | a restriction `{a ≤ x ≤ b}`, the ends read | A.2A |
| G8 | Line of best fit | data in a table, `y1 ~ mx1 + b`, m and b read, a prediction | A.4C, 8.5D |
| G9 | Test the answer choices | each choice graphed or tabled, the one that matches chosen | (any multiple-choice item) |

**Keypad calculator (grade 8, Algebra I):**

| # | Technique | Stages (short) | TEKS |
| --- | --- | --- | --- |
| K1 | Approximate a square root and place it | `√` evaluated, the decimal read, placed between two whole numbers | 8.2B |
| K2 | Scientific notation in and out | the number entered in scientific notation, the result rewritten | 8.2C |
| K3 | Exact fraction from a decimal | the evaluation, the exact fraction read | 8.2A, A.10 work |

G9 is the most STAAR-useful and the least taught: many multiple-choice items fall to it.

G8 is already graded as a process by the regression calculator tool; G8 here reuses that grader rather than duplicating it.

## 4. How it is authored

![Authoring, laptop](assets/2026-12-17-calculator-techniques/3-authoring-laptop.png)

- **A catalog, not free-form.** Techniques live in one shared module (proposed `functions/shared/calculatorTechniques/`), one file per technique: its stages, the check for each, its accepted alternatives, the gray points it opens, and a **reference routine** (the actions a model student would take).
- **An item names one:** `"calculatorTechnique": { "id": "solveByGraphingEachSide", "mode": "learn", "equation": "0.4x + 15 = 55", "units": "GB" }`. The author never writes a stage check; they may change the weights.
- **Question families work:** the technique reads the item's generated equation, so a family gives every student their own numbers.
- **Pre-Flight proves every item can be done:** it runs the reference routine through the grader on sampled versions (as `processModePreflight.js` does) and refuses an item whose crossing falls outside any window a student could reasonably set, or whose numbers make a stage impossible.
- **The AI authoring path** gains one action, `useCalculatorTechnique`, beside the existing aliases (`src/platform/contract/authoringIntentV5Core.js` lines 2587 to 2600), and the contract gains the field.
- **Registered like the regression tool:** a capability fixture and browser journey in `src/platform/certification/interactiveCapabilityManifest.js`, a grader declaration under `functions/shared/serverGrading/`, and an entry in `src/platform/supports/toolSupportMatrix.js`.

## 5. Who sees what

- The student sees their own stages (in Learn and Show) after submitting.
- The teacher sees, per response, each stage and what the calculator showed, and a class view per technique (picture above): which stage the class falls down on.
- The technique record is part of the attempt record and is kept and deleted with it. It is not sent to any gradebook or outside service.

## 6. What it costs the first load: nothing

Both calculators are lazy chunks today (`src/components/calculator/AssignmentGraphingCalculator.jsx` loads the graphing panel). The technique checklist and the record are a new chunk loaded only on an item that names a technique. The catalog's checks run on the server, and in the browser only inside that chunk. `npm run check:first-load` must show the same first-load files and sizes before and after.

## 7. New server functions (named list)

**None.**

Changed, not new:
1. `ingestStudentSubmissions` (`functions/gradingFunctions.js` line 1054): accepts and bounds the technique record on a response, and grades a technique item through the tool grading path with the new technique grader (registered in the existing grader list).
2. `applyWorkspaceDraftRecovery` (`functions/gradingFunctions.js` line 3506): runs the same `ingestOneSubmission` path (line 3661), so a technique item recovered from a draft is graded the same way. The technique record must therefore be kept in the item's workspace draft, not only in session storage as the calculator's lines are today; a recovered item with no record earns only the answer stage.
3. `inspectStudentResponse` (`functions/gradingFunctions.js` line 1595): shows the stages and the record to the teacher.

My Math Path and Live Challenge reach graders through their own functions; technique items are **not** offered in either at first (a timed round and a coached routine do not mix).

## 8. The off switch

1. A build constant, `CALCULATOR_TECHNIQUES`, off as shipped and folded at build time.
2. While off: an item with `calculatorTechnique` fails Pre-Flight ("technique items are not available yet") and cannot be assigned. Nothing else changes; the calculator records nothing.
3. Per assignment: the teacher's existing calculator setting still applies. An assignment set to "no calculator" cannot hold a technique item (Pre-Flight says so).

## 9. What the owner must decide

- **D1. The first technique.** *Recommended: G1, solve by graphing each side, then G2 and G9.*
- **D2. Crossings on STAAR items.** Should a STAAR-presentation item show crossing points as the test-day calculator does? Today `solutionHintsAllowed` is never on for assessment work. *Recommended: yes on STAAR review practice, no on tests the teacher marks secure.*
- **D3. Accepted alternatives.** May a stage be passed by a different valid route (a table instead of the crossing)? *Recommended: yes, listed per technique, so the item measures the skill and not one button.*
- **D4. Weighting.** Should the final answer weigh more than one stage? *Recommended: equal stages, as the regression tool does; the author may change the weights.*
- **D5. The record's size and what it holds.** *Recommended: as in 2.1, and say so in the privacy documents.*
- **D6. TEKS wording.** The codes in section 3 are from memory; the owner (or a curriculum lead) checks them against TEA's current text.

## 10. Smallest first slice

1. G1 only, Learn and Show modes, Algebra I, behind the build constant.
2. The technique record in the graphing calculator (state at submit, and the named actions G1 uses: lines added or split, window set, crossing tapped).
3. The G1 grader in the shared module, with tests: the full routine, the right number with no routine, a crossing tapped on the wrong lines, a window that never showed the crossing, a forged record whose tapped point is not on the lines (refused by the server's recomputation).
4. Pre-Flight's reference routine for G1.
5. One teacher-import set of ten G1 items, written as a question family.
