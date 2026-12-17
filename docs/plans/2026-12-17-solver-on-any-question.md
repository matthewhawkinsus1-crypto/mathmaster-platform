# The solver on any question ("Solve it my way"): design for the owner's review

**Design only. No code, no rules, no deploy.** Written 2026-12-17 on `claude/lane-learning-designs`. Every name in the pictures is made up.

**Revised 2026-12-17** at the lead's request, after audit two's read of the typed substitution page: every server-path claim re-checked against the code. Changes: draft recovery (`applyWorkspaceDraftRecovery`) is now covered (section 3 and 6); the draft gets its own kind so recovery never mistakes it for the answer; the draft document's entry limit is noted.

The owner's ask: let a student set up their own equation and solve it for a variable they choose, on any question, even when the question does not ask for the solver. Say how a teacher allows or forbids it, and what it means for secure tests.

## What you are deciding (one page)

1. **A "Solve it my way" button beside the Scratchpad** on a question. It opens Step Algebra with an **empty** board. The student types an equation, picks the letter to solve for, and solves it with the same moves as every Step Algebra question.
2. **MathMaster never says whether the student's equation fits the question.** Setting it up is the student's thinking. The solver only keeps the algebra honest, as it does everywhere.
3. **It never writes the answer.** At the end the student may press "Put 14 in my answer"; the answer box is still theirs to submit.
4. **The teacher allows it per activity**, next to the calculator: on for classwork and practice, off for DOL, quiz and test unless turned on. An item that measures computation never offers it.
5. **Secure tests:** off unless the test allows it; when on, it gives no verdicts, and the solver is handed nothing from the question.
6. **No new server function.** Two existing ones change (section 6).
7. **Off switch:** a build constant, off as shipped.

## 1. What exists today (read in the code)

- **Which questions reach the solver** is decided in one place, `resolveAlgebraWorkspaceRoute` (`src/platform/algebra/algebraWorkspaceRoute.js` lines 197 to 247): a composed workflow's algebra stage, a registry tool (`stepAlgebra2`, `systemsWorkspace`), `type: 'stepAlgebra'` or `'algebra'`, or a literal-equation item that asks for the workspace (`functions/shared/runtime/literalWorkspaceRoute.mjs` lines 16 to 20). **Every other question has no solver.**
- **Tools offered on every question today:** the Scratchpad, always shown (`src/QuestionEngine.jsx` line 3146; pages saved at `grades/{studentId}/scratchpads/{id}`), and the calculator, decided by `resolveCalculatorPolicy` (`src/platform/policies/calculatorPolicy.js`). There is **no general "open a tool" drawer** and **no "tools allowed" setting** besides the calculator.
- **The teacher's tool setting** is the assignment's `toolPolicy: { calculator, keyboard }` (`src/platform/contract/assignmentSchemaV5.js` lines 221 to 225), edited in "Before you assign" (`src/components/teacher/LessonPreflightModal.jsx` lines 1040 to 1043). Hints are allowed per activity role (`functions/shared/activityPolicies.mjs`): off for DOL, quiz and test.
- **Secure modes** are `secureTest` and `secureRetest` in `functions/shared/questionRuntimePolicy.mjs`. They turn off every *assistance* (hints, worked solutions, immediate feedback, checking before submit); *response tools* stay. The server strips assistance from secure payloads (`stripAssistanceForMode`). An exam's own tools (reference sheet, graphing calculator) come only from the exam's policy (`src/platform/assessment/secureExamTools.js`, `src/platform/policies/examPolicyResolver.js`).
- **The solver already has a "verdicts withheld" mode:** Show the Step uses it on DOL, quiz and test work (`src/platform/supports/showTheStep/ShowTheStep.jsx` header lines 15 to 23), and the embedded solver hides its strategic hint where hints are withheld (`AlgebraicSystemMode.jsx`, `EmbeddedStepAlgebra`).
- **Computation-construct guard:** a calculator is marked unsafe on computation tools (`src/platform/supports/toolSupportMatrix.js` lines 125 to 127), and the support resolver refuses a calculator accommodation that would do the measured computation unless it is an explicit override (`src/platform/supports/supportProfileResolver.js` lines 105 to 117). The same guard applies here.
- **Where work is kept:** the solver's own draft (`src/algebraDraftState.js`, the `workSteps` log) is saved on the device (`src/questionDraftStorage.js`) and to the server's `studentWorkspaceDrafts` (`src/platform/persistence/workspaceDraftSync.js`). The teacher reads steps in the Response Inspector (`inspectStudentResponse`, `functions/shared/responseInspectorView.mjs` `savedWorkSteps` lines 232 to 244).

## 2. The proposal

### 2.1 What the student does

![Set up your own equation, laptop](assets/2026-12-17-solver-on-any-question/1-set-up-laptop.png)

1. On a question with a typed answer (a number, an expression, an ordered pair), the student presses **Solve it my way**.
2. A panel opens under the question, with an empty board. They type an equation, with the keypad on a touch screen. The letters are their choice (`m` for months).
3. **Solve for:** the letters in their equation are offered as chips; they pick one. An equation with one letter picks it for them.
4. They solve, with the full solver: balanced moves, Distribute, Simplify, Rewrite, Undo.
5. When the chosen letter is alone on one side, the panel says "You solved your equation: m = 14. Does it answer the question? You decide what goes in the answer box," with **Put 14 in my answer** and **Start a new equation**.

![Solving, laptop](assets/2026-12-17-solver-on-any-question/2-solving-laptop.png)

| Set up (phone) | Solving (phone) |
| --- | --- |
| ![Set up, phone](assets/2026-12-17-solver-on-any-question/1-set-up-phone.png) | ![Solving, phone](assets/2026-12-17-solver-on-any-question/2-solving-phone.png) |

Several equations are allowed (one at a time; the earlier ones stay in the student's list). A student who wants two equations (a system) uses them one after the other; a full systems tool on any question is not part of this design.

Inequalities work too: the solver already routes an inequality to the relation workspace (`usesRelationWorkspace`).

### 2.2 What the solver checks, and what it never checks

| Checked | Never checked |
| --- | --- |
| The equation can be read, has an equals sign, and has the letter chosen | Whether the equation fits the question |
| Each move is valid (both sides, the right operation), as everywhere | Whether the solution is the answer |
| Each Simplify is equal and simpler (classwork and practice only) | Anything from the question's answer key |

The panel is handed **nothing from the question**: no equation, no answer, no variable. So it cannot leak an answer, even by accident, and it works the same on any item.

### 2.3 Where it is offered

All of these must be true:

1. The build constant is on (section 8).
2. The question has a typed answer box. Not on multiple choice (a student could solve, but "Put in my answer" has nowhere to go; decision D3), not on graphing or drag tools, not on an item that already *is* Step Algebra.
3. The item does not measure the computation itself: an item tagged as computation construct (the same tag the calculator guard reads), or an author's `ownSolver: false`, never offers it. For grades 6 to 8 this keeps it off fluency items such as 6.3D, 6.3E and 7.3A (see the grades 6 to 8 page).
4. The activity allows it (2.4).

### 2.4 How a teacher allows or forbids it

A new key in the assignment's existing tool settings: `toolPolicy.ownSolver`, one of `inherit`, `on`, `off`, per activity role, shown in "Before you assign" beside the calculator. `inherit` means the platform default:

| Activity | Default | Why |
| --- | --- | --- |
| Classwork, practice, warm-up, My Math Path | On | Setting up an equation is the skill we want them to try |
| Exit ticket / DOL | Off | It measures the standard as assessed |
| Quiz, test | Off | Same |
| Live Challenge, Rush | Off | Speed rounds; the solver is slow on purpose |
| Secure exams (SAT, ACT, TSIA2, ASVAB, STAAR practice) | Off, and the teacher cannot turn it on | The real test offers nothing like it (STAAR: paper only) |

The stricter setting wins, as for the calculator on an exit ticket, quiz or test: an item marked `ownSolver: false` cannot be turned on by the assignment.

![Teacher setting and what the teacher sees, laptop](assets/2026-12-17-solver-on-any-question/3-teacher-setting-laptop.png)

### 2.5 Secure tests: the implications

- **Off unless the teacher turns it on** for a teacher-made quiz or test; never for an exam preset.
- **When on in a secure mode:** it is a response tool, not an assistance, but its step checks are verdicts. So it runs in the solver's verdicts-withheld mode: moves are applied (as on paper, the student writes the result), Simplify is accepted without saying whether it is right, and the panel never says "solved". It becomes structured scratch paper.
- **Nothing to strip:** the panel receives nothing from the question, so `stripAssistanceForMode` has nothing to remove and a secure payload is unchanged.
- **Integrity:** it opens inside the page (no new window), so the exam's integrity logger (`src/platform/assessment/examIntegrityLogger.js`) sees no blur or focus loss from it.
- **A real risk:** on an item that measures solving (an item that asks "solve 25 + 18m = 277" with only an answer box), the panel helps less than it seems (the student still does every move) but it does organize the work. Authors mark such items `ownSolver: false`; the authoring check warns when an item's construct is "solve an equation" and the field is missing.

## 3. What is recorded, and what the teacher sees

- The panel's work is saved as the solver's work always is (device draft and `studentWorkspaceDrafts`), under the question's draft key plus `:own`, **as its own draft kind, `ownSolver`**. That matters for draft recovery: `applyWorkspaceDraftRecovery` turns a proven draft into an attempt only when the draft was written by the surface that renders the question (`draftWrittenBySurface`, `functions/shared/workspaceDraftRecovery.mjs`). An `ownSolver` draft is never the question's answer, so recovery must skip it as an answer and never propose it as an attempt; it may attach it, bounded, as `ownSolverWork` to an attempt it recovers from the answer box's own draft. A test holds both.
- **The draft document has a limit** of 120 entries per student per assignment (`MAX_WORKSPACE_DRAFT_ENTRIES`, `functions/shared/workspaceDraftSchema.mjs`). Each question where the panel is used adds one entry. Only a very long assignment could reach the limit; when it is reached the panel's draft is kept on the device only, and the answer's draft is never displaced by it.
- At submit, a **bounded copy** (proposed: at most 3 equations of 40 steps each, each step bounded the way `normalizeStepWork` in `functions/shared/submissionEnvelope.mjs` bounds one) travels with the response as `ownSolverWork`. It earns **no credit** and is not graded. It is evidence for the teacher.
- The Response Inspector shows it under the answer: "Her own equation", the steps, and how many slips (picture above).
- Whether the student used it is recorded like `calculatorUsed` (`functions/shared/attemptPolicy.mjs`), so the teacher can filter "used Solve it my way" in item analysis.

Whether setting up a correct equation should *earn* anything is decision D2; this design records it and grades nothing.

## 4. What it costs the first load: nothing

The button is drawn by the question engine, which is its own lazy chunk (`src/app/lazyScreens.js`). The panel is a new lazy chunk that imports the Step Algebra the engine already holds (as Show the Step does: it is handed `StepByStepAlgebraCore` so it carries no second copy). It is fetched only when a student presses the button. `npm run check:first-load` must show the same first-load files and sizes before and after.

## 5. Authoring

One optional field on any item: `"ownSolver": false`. The authoring contract (`src/platform/contract/authoringIntentV5Core.js`) gains it, and the check in 2.5. No item needs to change for the default to work.

## 6. New server functions (named list)

**None.**

Changed, not new:
1. `ingestStudentSubmissions` (`functions/gradingFunctions.js` line 1054): accepts and bounds `ownSolverWork` and the `ownSolverUsed` flag on a response, through `functions/shared/submissionIngestion.mjs`. It refuses `ownSolverWork` on an item or activity where the tool is not allowed (a forged envelope), and credits nothing from it.
2. `applyWorkspaceDraftRecovery` (`functions/gradingFunctions.js` line 3506; it calls `ingestOneSubmission`, the same path as item 1, at line 3661): through `functions/shared/workspaceDraftRecovery.mjs`, skips `ownSolver` drafts as answers and may carry them as `ownSolverWork` (section 3).
3. `inspectStudentResponse` (`functions/gradingFunctions.js` line 1595): returns the bounded copy to the teacher, through `functions/shared/responseInspectorView.mjs`. Today that view reads the saved workspace's steps (`savedWorkSteps`, lines 232 to 244), which it must not confuse with the panel's: it reads the panel's copy from `ownSolverWork` only.

No new collection and no rule change: the work lives in the existing attempt record and draft, which already carry their district.

## 7. Who sees what

- The student: their own work only.
- Their teacher: the copy, in the Response Inspector.
- Nobody else: it is not in any report, and not sent to any gradebook or connector.

## 8. The off switch

1. A build constant, `OWN_SOLVER`, off as shipped and folded at build time (like `__BROWSER_CARRIES_DISTRICT__`, `vite.config.js` lines 47 to 50). While off there is no button and the server ignores `ownSolverWork`.
2. Per assignment: `toolPolicy.ownSolver: 'off'`.
3. Per item: `ownSolver: false`.

Decision D5 asks whether a district needs its own switch (`DISTRICT_FEATURES` in `functions/shared/districtFeatures.mjs`).

## 9. What the owner must decide

- **D1. Default for classwork and practice:** on or off? *Recommended: on.*
- **D2. Credit:** should a correct own-equation setup ever earn anything? *Recommended: no; it is evidence for the teacher. A teacher can already give credit by hand.*
- **D3. Multiple choice:** offer it there too, without "Put in my answer"? *Recommended: yes, in a later slice; many STAAR items are multiple choice, and the setup is the same skill.*
- **D4. Teacher-made quizzes and tests:** may the teacher turn it on? *Recommended: yes, with verdicts withheld.*
- **D5. A district switch?** *Recommended: no; it is core teaching, not an outside service.*
- **D6. The name.** "Solve it my way" is a working name.

## 10. Smallest first slice

1. The button and the panel, on classwork and practice only, on items with a number answer, behind the build constant.
2. Solve-for chips and "Put … in my answer".
3. Its work saved as a draft. Not yet sent with the response.

Slice 2: `ownSolverWork` on the response and the Response Inspector. Slice 3: the teacher's setting, the item field and the secure-mode behaviour. Slice 4: multiple choice (if D3 is yes).
