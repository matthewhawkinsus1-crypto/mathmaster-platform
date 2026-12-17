# STAAR calculator technique trainings: design for the owner's review

**Design only. No code, no rules, no deploy.** Written 2026-12-17 on `claude/lane-learning-designs`. Every name in the pictures is made up.

**Revised again 2026-12-17 after the third audit's read** (row at `7e4beebd` on `claude/lane-audit-three`): draft recovery corrected (no technique item is recovered today) (7); the bell path through `responseCheckpointFinalizer.mjs` named (7); no record kept on secure tests (2.3); the teacher's class view gets a named read, `listClassTechniqueStages` (7); the server checks consistency, not observation, said plainly (2.2); a keyboard route for every tap stage (2.2); G9 joins slice 1; line references fixed.

**Revised 2026-12-17 after audit two's second read** (row at `02a8afa5` on `claude/lane-audit-two`, TAKE WITH CHANGES): the item is a registry tool and its record rides inside the tool's own response, so no first-load module changes (2.5, 6); every server path that grades it is named (7); draft recovery gets a new draft kind (7); Show mode on DOL and quizzes is now an owner decision, since it reverses the gray-point rule (2.3, 2.4, D7); G8's adapter is named (3); the switch has a server side (8); line references fixed; two decisions added.

The owner's ask: questions where **carrying out a specific technique on the MathMaster calculator is what is measured and graded**: the process, not only the final number. Which techniques, how the process is observed and graded, and how it is authored.

## What you are deciding (one page)

1. **A technique item** names one routine from a fixed catalog ("solve by graphing each side"). The student does it on the MathMaster graphing (or keypad) calculator. The item is graded **by stages**: each stage of the routine that the calculator's own state shows was done.
2. **What is graded is the calculator's state, plus a few named actions, as the browser reports them.** The server checks that the record is *consistent with the routine*; it cannot know the student did it (section 2.2). The lines on the list, the window, the table, and the point the student tapped. **Never keystrokes.** The server recomputes every stage from that record, the way it already regrades the regression calculator.
3. **Three modes on one item:** Learn (coached, classwork), Show (graded, no coach, practice and DOL), STAAR item (an ordinary STAAR-style question; the technique is recorded as evidence, not graded).
4. **Twelve techniques**, in three groups, are proposed (section 3). The first slice builds one.
5. **One new server function,** `listClassTechniqueStages`, for the teacher's class view (section 7). Grading goes through the existing tool grading path.
6. **Nothing on the first load:** the calculator is already lazy, the record rides inside the tool's own response, and the one shared browser module that changes folds out while off (section 6).
7. **Off switch:** one constant read by both the build and the server, off as shipped; while off, technique items cannot be assigned or graded.

## 1. What exists today (read in the code)

- **The graphing calculator** is `src/components/assessment/GraphingCalculatorPanel.jsx` (design notes at lines 40 to 190), with its model in `src/platform/assessment/`: `graphingCalculatorModel.js` (parsing, allowlisted, never `eval`), `graphingCalculatorPoints.js` (intercepts, minimum and maximum, crossings, solutions), `graphingCalculatorRegression.js` (linear, quadratic and exponential fits), `graphingCalculatorRegions.js` (inequality shading) and `graphingCalculatorState.js` (the line list, with undo and redo). Up to 20 lines, tables, a typed window, sliders, restrictions, trace, gray "key points". Its plan is `docs/plans/2026-12-05-desmos-like-calculator.md`.
- **The keypad calculator** is `src/components/CalculatorPanel.jsx`, with Basic, Square root and Scientific key sets (`src/platform/policies/calculatorPolicy.js` lines 19 to 29). After "=" it shows the decimal and the exact fraction. It can require an estimate first (`estimationRequired`).
- **The plan already lists techniques to teach** (`2026-12-05-desmos-like-calculator.md` lines 112 to 125: eight routines mapped to TEKS) and says technique lessons were deliberately left out of that work (decision 12, line 40). The owner's request for these trainings is logged at `docs/commercial/owner-decisions.md` around line 473. The STAAR mode plan asks for them too (`docs/plans/2026-12-04-staar-mode-and-dol5-review.md`, section 5, decision 2).
- **Nothing the student does on the calculator is recorded.** The lines are kept only in the browser's session storage (`src/components/calculator/graphingLineMemory.js`). The only record is a yes/no `calculatorUsed` (`functions/shared/attemptPolicy.mjs`). The plan says the calculator "never sees the question, the answer or the grade."
- **Two guards on the gray points** (`calculatorPolicy.js` lines 180 to 262): `keyPointsAllowed` (zeros, minimum and maximum, fits) is off on DOL, quiz and test work unless the item authors a graphing calculator; `solutionHintsAllowed` (crossings, solutions) is never on for assessment work.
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

**What the server really verifies.** The lines, the window and the tapped point are **reported by the browser**. The server recomputes that the reported lines match the item, that the reported crossing lies on them and is the true crossing, and that the window contains it. It cannot know the student did those things: a scripted record would pass every stage. So the page says the record is checked for being *consistent with the routine*, not that the routine was *observed*. The regression tool has the same limit today. For a training item that is acceptable; it is why technique items are not offered on secure tests (2.3).

**A keyboard route for every "tap" stage, as a rule.** A student who uses the keyboard or a screen reader traces with the arrow keys or reads the table instead of tapping. Every stage that says "tap a point" accepts, in every technique, the trace landing on that point (the calculator's keyboard trace, `GraphingCalculatorPanel.jsx`) or the table row that holds it. Otherwise the item would measure pointer use, not the technique.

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
| **Show** | Practice; DOL and quiz **only if D7 says yes** | The checklist names the routine but does not tick | Yes, by stages; on a DOL or quiz the stages are shown only when feedback is released, as every verdict there is (D8) |
| **STAAR item** | STAAR review; on a secure test **no record is kept** (2.3) | None; the item looks like any STAAR item and the student chooses whether to use the calculator | The answer only; the record is kept as evidence ("solved it by graphing each side") |

**STAAR item mode on secure tests.** Secure work is drafted and graded by its own functions (`saveSecureExamDraft` and `submitSecureExamResponse`, `functions/testCycleFunctions.js` lines 844 and 933, and the secure graders in `functions/lib/secureItems.js`). Since in STAAR item mode the record is evidence only, **this design keeps no record on secure tests**: the calculator behaves as today and those functions do not change. A later version could keep it as evidence there; it would name those functions.

### 2.4a Which question type carries it

A technique item is a **registry tool item**, toolId `calculatorTechnique` (registered in `src/tools/toolRegistry.js`, `toolCatalog.js`, `toolSchemas.js`, and a grader in `functions/shared/serverGrading/`, as the regression tool is). Its screen is the item's prompt, the answer box, the routine's checklist and the graphing calculator. Its response is an ordinary tool response, `{ answer, techniqueRecord }`, so the tool graders' registry (keyed by tool) grades it like any other tool.

### 2.4 The gray-point guards

A technique that *is* tapping a crossing cannot run while `solutionHintsAllowed` is off. For a technique item in Learn or Show mode the item authors the graphing calculator and the technique, so the guard is opened **for the points the technique names only** (a crossing technique gets crossings, not minima). That opening is a change to `src/platform/policies/calculatorPolicy.js` (the guards at lines 180 to 262): a third input, "the technique's own points", read only from a technique item.

**On practice and classwork this is new but consistent** with today's rule. **On DOL and quizzes it reverses today's rule** (#705: crossings and solutions are never computed for assessment work). So Show mode on a DOL or quiz is the owner's decision (D7), not this design's; without a yes, Show mode is offered on practice only. On a STAAR item the guards stay as they are today (D2).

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

G8 reuses the regression calculator's mathematics, but **not its grader as it stands**: that grader reads the separate regression tool's work shape (its table and its executed run, `functions/shared/serverGrading/tools/regressionCalculator.mjs`), while G8's work is a graphing-calculator line `y1 ~ mx1 + b` on a table. G8 needs a small adapter that turns the technique record's table and fit into the shape `regressionCalculatorStats` reads (`functions/shared/toolMath/regressionCalculator/regressionCalculatorMath.mjs`). It is not in the first slice.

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

## 6. What it costs the first load

**Nothing, by the route the record takes.** The first version said the record "travels with the response" without saying how, and the audit rightly noted that the envelope modules (`submissionEnvelope.mjs` through `gradingControls.js`, `workspaceDraftSchema.mjs`, the checkpoint schema) are static from `src/App.jsx`. The record does not need any of them to change:

- It is part of the **tool's own work**. A tool response already carries the tool's whole work as one JSON value, up to 24,000 characters, depth 8 and 300 array items (`TOOL_RESPONSE_LIMITS`, `functions/shared/serverGrading/toolResponseContract.mjs` line 38; `normalizeToolResponse` line 185). The record (20 lines, the window, tables, at most 60 actions) fits within that; slice 1 measures the largest G1 record and a test holds it under the limit.
- The tool's draft is the tool's own state, kept by the existing tool-state persistence (`src/tools/toolStatePersistence.js`), which stores any tool's state as data.
- The calculators are lazy chunks today (`src/components/calculator/AssignmentGraphingCalculator.jsx`). The technique tool and its checklist are a new lazy registry chunk; the catalog's checks run on the server, and in the browser only inside that chunk.
- The one shared browser module that changes is `calculatorPolicy.js` (2.4), loaded with the question screens; its new input is written inside the switch's fold (section 8), so off it is byte for byte today's.

`npm run check:first-load` must show the same first-load files and sizes before and after.

## 7. New server functions (named list)

**One new function** (item 11, the teacher's class view). Everything else is a changed function: the grader is registered in the existing graders' registry (`toolGraders.mjs`, `gradingManifest.mjs`), so every function that grades a tool response reaches it. Each is named here, because each must be tested with a technique item:

**Grading at submit and after:**
1. `ingestStudentSubmissions` (`functions/gradingFunctions.js` line 1054).
2. **The bell path:** the checkpoint finalizers `finalizeStudentResponseCheckpoints` (line 411), `sweepStudentResponseCheckpoints` (line 3023) and `expediteCheckpointsOnSectionClose` (line 508). They turn `studentResponseCheckpoints` into attempts through `functions/shared/responseCheckpointFinalizer.mjs`, which calls `gradeServerResponse` itself (line 300), not `ingestOneSubmission`. The record reaches them because it is inside the tool response's value, which the checkpoint keeps (`responseCheckpointSchema.mjs` line 147 calls `normalizeToolResponse`). A test holds that a technique item submitted at the bell is graded on its stages, not on the answer alone.
3. Section recovery: `advanceSectionRecovery` (line 1213) and `resolveHeldSectionRecovery` (line 1391).
4. `overrideStudentResponseGrade` (line 1870): a teacher's override shows the stages it overrides.

**Draft recovery: a technique item is not recovered today, and the first build keeps it so.** `assessWorkspaceDraftEntry` (`functions/shared/workspaceDraftRecovery.mjs`) turns a draft into a response only when its key's suffix is `literal`, `ordered-pair`, `system`, `multi-answer` or `table` (`RESPONSE_SUFFIX_TYPES`, lines 108 to 112); a tool or calculator draft, and a plain number answer, is `not-a-response-draft`. (The first version of this page said a recovered technique item "earns only the answer stage"; that never arises.) Making it recoverable would add a suffix, `calculator-technique`, and its shape there; that is slice 2, if wanted, and until then the teacher's recovery report lists it as not recoverable, as it lists any tool draft today. Slice 2 would reach:
5. `applyWorkspaceDraftRecovery` (line 3506), 6. `getStudentPersistenceRecoveryReport` (line 3405), and the count of recoverable drafts used by 7. `resolveStudentPersistenceHold` (line 2829) and 8. `syncGradeToClassroom` (`functions/classroomFunctions.js` line 3117).

**Views:**
9. `inspectStudentResponse` (line 1595): the stages and the record, for the teacher.
10. `loadMyReviewWork` (line 1727): how "the student sees their own stages" reaches them.

**New:**
11. `listClassTechniqueStages`: for the class's teacher and one assignment, each technique item's stages passed and failed across the class's graded attempts, as counts (picture 2's class view). It reads the attempt records the teacher may already read, wrapped in `withCallerDistrict`, refusing a teacher who is not the class's. It refuses while `CALCULATOR_TECHNIQUES` is off, like every other part of the feature. Nothing is stored; no new collection.

**Left as today:** My Math Path (`submitPathResponse`), Live Challenge and secure exams. Graded technique items (Learn and Show) are **not** offered there at first; in STAAR item mode on a secure test the item is an ordinary STAAR item and keeps no record (2.3), so those functions do not change either. A timed round and a coached routine do not mix, and a secure exam is not a training.

## 8. The off switch

1. **One constant, read by both sides:** `CALCULATOR_TECHNIQUES = false` in the shared switch module (proposed `functions/shared/learningDesignSwitches.mjs`), imported by the server; `vite.config.js`'s `define` reads the same module at build time for the browser (the `__BROWSER_CARRIES_DISTRICT__` pattern). A Vite `define` alone does not exist on the server. A test holds the two equal.
2. **Server while off:** the `calculatorTechnique` grader refuses to grade and the response is kept ungraded for the teacher (what the registry does today for a tool it cannot grade is to be confirmed in slice 1; if it does otherwise, the grader returns an explicit "not gradable" result), and Pre-Flight refuses an item with `calculatorTechnique` ("technique items are not available yet"), so none can be assigned.
3. **Browser while off:** the tool is not in the registry's build, and `calculatorPolicy.js`'s new input folds out.
4. Per assignment: the teacher's existing calculator setting still applies. An assignment set to "no calculator" cannot hold a technique item (Pre-Flight says so).

## 9. What the owner must decide

- **D1. The first techniques.** *Recommended: G1 (solve by graphing each side) and G9 (test the answer choices, as evidence) together, then G2.*
- **D2. Crossings on STAAR items.** Should a STAAR-presentation item show crossing points as the test-day calculator does? Today `solutionHintsAllowed` is never on for assessment work. *Recommended: yes on STAAR review practice, no on tests the teacher marks secure.*
- **D3. Accepted alternatives.** May a stage be passed by a different valid route (a table instead of the crossing)? *Recommended: yes, listed per technique, so the item measures the skill and not one button.*
- **D4. Weighting.** Should the final answer weigh more than one stage? *Recommended: equal stages, as the regression tool does; the author may change the weights.*
- **D5. The record's size and what it holds.** *Recommended: as in 2.1, and say so in the privacy documents.*
- **D6. TEKS wording.** The codes in section 3 are from memory; the owner (or a curriculum lead) checks them against TEA's current text.
- **D7. Show mode on DOL and quizzes.** It opens the technique's own gray points on assessment work, which today's rule (#705) keeps off on all assessment work. *Recommended: practice only at first; decide DOL and quizzes after a grading period of use.*
- **D8. When the stages are shown on a DOL or quiz,** if D7 is yes. Feedback there waits for the teacher's release today. *Recommended: the same: stages with the released verdict, never at once.*
- **D9. Do coached stages earn credit in Learn mode?** *Recommended: yes, full credit; Learn is practice, and the coach only names the next step.*

## 10. Smallest first slice

1. The shared switch module, and **G1 and G9** (test the answer choices): G1 in Learn mode and Show mode on practice, Algebra I; G9 in STAAR item mode as evidence only, so it works on any multiple-choice STAAR review item with no new graded item type. Behind the switch.
2. The `calculatorTechnique` registry tool, and the technique record inside its tool response (state at submit, and the named actions G1 uses: lines added or split, window set, crossing tapped), with a test that the largest G1 record is under the tool response limit.
2a. The technique's own crossing points in `calculatorPolicy.js`, inside the switch's fold.
3. The G1 grader in the shared module, with tests: the full routine, the right number with no routine, a crossing tapped on the wrong lines, a window that never showed the crossing, a forged record whose tapped point is not on the lines (refused by the server's recomputation).
4. Pre-Flight's reference routine for G1.
5. The graders' registry entry, with a test per grading path of section 7 (items 1 to 4, 9, 10).
6. One teacher-import set of ten G1 items, written as a question family.

Slice 2 (if wanted): the `calculator-technique` draft suffix in recovery (items 5 to 8). Until then a technique item is not recovered from a draft, and the page says so to the teacher.
