# The solver on any question ("Solve it my way"): design for the owner's review

**Design only. No code, no rules, no deploy.** Written 2026-12-17 on `claude/lane-learning-designs`. Every name in the pictures is made up.

**Revised 2026-12-17** at the lead's request, after audit two's read of the typed substitution page: every server-path claim re-checked against the code. Changes: draft recovery (`applyWorkspaceDraftRecovery`) is now covered (section 3 and 6); the draft gets its own kind so recovery never mistakes it for the answer; the draft document's entry limit is noted.

**Revised a third time 2026-12-17 after the third audit's read** (row at `629104b7` on `claude/lane-audit-three`): the computation guard replaced by named standard lists (2.3); the teacher's "off" said to be browser-only today, with a named server resolver as the alternative (6, D13); the draft key keeps the index third from the end, recovery already skips it, and nothing is attached for number answers (3); the bell path does not reach ingestion, so it carries no panel work (3, 6); the recovery report and merge named (7); "Put … in my answer" carries the letter and unit (3); D12 and D13 added.

**Revised again 2026-12-17 after audit two's second read** (row at `02a8afa5` on `claude/lane-audit-two`, TAKE WITH CHANGES): secure mode is taken out of the first build, with what it would need named (2.5); every server path that reaches ingestion or draft recovery is named (6); the first-load section is rewritten to say exactly which shared module changes and how it folds out (4); the off switch now has a server side (8); the teacher's setting is one value per assignment, like the calculator (2.4); five decisions added (9).

The owner's ask: let a student set up their own equation and solve it for a variable they choose, on any question, even when the question does not ask for the solver. Say how a teacher allows or forbids it, and what it means for secure tests.

## What you are deciding (one page)

1. **A "Solve it my way" button beside the Scratchpad** on a question. It opens Step Algebra with an **empty** board. The student types an equation, picks the letter to solve for, and solves it with the same moves as every Step Algebra question.
2. **MathMaster never says whether the student's equation fits the question.** Setting it up is the student's thinking. The solver only keeps the algebra honest, as it does everywhere.
3. **It never writes the answer.** At the end the student may press "Put 14 in my answer"; the answer box is still theirs to submit.
4. **The teacher allows it per activity**, next to the calculator: on for classwork and practice, off for DOL, quiz and test unless turned on. An item that measures computation never offers it.
5. **Secure tests: not in the first build.** Secure work is saved and submitted through other functions than ordinary work, and none of them would carry the panel's work; section 2.5 names what it would take (decision D4).
6. **No new server function.** Existing ones change only through shared modules (section 6 names every one).
7. **Off switch:** one constant read by both the build and the server, off as shipped (section 8).

## 1. What exists today (read in the code)

- **Which questions reach the solver** is decided in one place, `resolveAlgebraWorkspaceRoute` (`src/platform/algebra/algebraWorkspaceRoute.js` lines 197 to 247): a composed workflow's algebra stage, a registry tool (`stepAlgebra2`, `systemsWorkspace`), `type: 'stepAlgebra'` or `'algebra'`, or a literal-equation item that asks for the workspace (`functions/shared/runtime/literalWorkspaceRoute.mjs` lines 16 to 20). **Every other question has no solver.**
- **Tools offered on every question today:** the Scratchpad, always shown (`src/QuestionEngine.jsx` line 3146; pages saved at `grades/{studentId}/scratchpads/{id}`), and the calculator, decided by `resolveCalculatorPolicy` (`src/platform/policies/calculatorPolicy.js`). There is **no general "open a tool" drawer** and **no "tools allowed" setting** besides the calculator.
- **The teacher's tool setting** is the assignment's `toolPolicy: { calculator, keyboard }` (`src/platform/contract/assignmentSchemaV5.js` lines 221 to 225), edited in the assignment's Pre-Flight (`src/components/teacher/LessonPreflightModal.jsx` lines 1040 to 1043). Hints are allowed per activity role (`functions/shared/activityPolicies.mjs`): off for DOL, quiz and test.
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
3. The item does not measure the computation itself, or the solving itself. **A named list, not a tag:** the first version relied on "the computation construct tag", but no item carries one (`assessedConstruct` holds the TEKS code; the tool-id guard in `toolSupportMatrix.js` lines 125 to 127 reaches only five rich tools, never a typed answer). So the panel is kept off by the same named list the grades 6 to 8 page uses, `COMPUTATION_FLUENCY_STANDARDS` (6.3D, 6.3E, 7.3A), **plus a second list, `EQUATION_SOLVING_STANDARDS`**; also any item whose own `calculatorPolicy` is `"none"` (its author has said the computation is the skill), the standards whose skill *is* solving an equation (for example 6.10A, 7.11A, 8.8C, A.5A), and an author's `ownSolver: false`. Which standards go on the second list is decision D12.
4. The activity allows it (2.4).

### 2.4 How a teacher allows or forbids it

A new key in the assignment's existing tool settings: `toolPolicy.ownSolver`, one of `inherit`, `on`, `off`: **one value per assignment, the same shape as `toolPolicy.calculator`** (`src/platform/contract/assignmentSchemaV5.js` lines 221 to 225). It is shown in the assignment's Pre-Flight beside the calculator row (`src/components/teacher/LessonPreflightModal.jsx` lines 1040 to 1043). `inherit` means the platform default for the activity's role:

| Activity | Default | Why |
| --- | --- | --- |
| Classwork, practice, warm-up, My Math Path | On | Setting up an equation is the skill we want them to try |
| Exit ticket / DOL | Off | It measures the standard as assessed |
| Quiz, test | Off | Same |
| Live Challenge, Rush | Off | Speed rounds; the solver is slow on purpose |
| Secure exams (SAT, ACT, TSIA2, ASVAB, STAAR practice) | Off, and the teacher cannot turn it on | The real test offers nothing like it (STAAR: paper only) |

The stricter setting wins, as for the calculator on an exit ticket, quiz or test: an item marked `ownSolver: false` cannot be turned on by the assignment.

![Teacher setting and what the teacher sees, laptop](assets/2026-12-17-solver-on-any-question/3-teacher-setting-laptop.png)

### 2.5 Secure tests: not in the first build

The first version of this page said the panel could run on a secure test in a "verdicts withheld" mode. **That has no route in the code today**, so the first build leaves the panel off on all secure work, whatever the assignment says:

- Ordinary ingestion turns secure work away (`excludedAsSecureWork`, `functions/shared/submissionIngestion.mjs` line 164).
- The rules allow a browser workspace draft only when it is not secure.
- Secure exams save and submit through their own functions, `saveSecureExamDraft` and `submitSecureExamResponse` (`functions/testCycleFunctions.js` lines 844 and 933), and corrections through `submitTestCycleCorrectionResponse` (line 2993). None of them carries anything like `ownSolverWork`.

**What a later secure version would need** (decision D4): those three functions to accept and bound the panel's work, a secure draft for it inside the exam's own draft, the solver's verdicts-withheld mode, and no "Put … in my answer" (decision D10). The rest of the reasoning stands: the panel is handed nothing from the question, so `stripAssistanceForMode` has nothing to remove; it opens inside the page, so the exam's integrity logger sees no focus loss; and an item that measures solving is marked `ownSolver: false`.

## 3. What is recorded, and what the teacher sees

- The panel's work is saved as the solver's work always is (device draft and `studentWorkspaceDrafts`). **Its key replaces the tool suffix with `own`**: `…:{questionIndex}:{variant}:own`, so the question index stays third from the end, where recovery reads it (`questionIndexFromDraftKey`, `functions/shared/workspaceDraftRecovery.mjs` line 78). (The first version appended `:own` after the suffix, which would have moved the index.)
- **Draft recovery already skips it:** `assessWorkspaceDraftEntry` turns a draft into a response only for the suffixes `literal`, `ordered-pair`, `system`, `multi-answer` and `table` (`RESPONSE_SUFFIX_TYPES`, line 107), and calls any other `not-a-response-draft` before any type check. So an `own` draft is never proposed as an attempt, with no change. (The first version gave a different reason, `draftWrittenBySurface`; the third audit's reason is the right one.) **And it is never attached to a recovered attempt for a number-answer item,** because a plain number answer has no recoverable suffix either: such an item is not recovered from a draft today, so there is nothing to attach to. The first version's "it may ride on a recovered attempt" is dropped.
- **The draft document has a limit** of 120 entries per student per assignment (`MAX_WORKSPACE_DRAFT_ENTRIES`, `functions/shared/workspaceDraftSchema.mjs`). Each question where the panel is used adds one entry. Only a very long assignment could reach the limit; when it is reached the panel's draft is kept on the device only, and the answer's draft is never displaced by it.
- At submit, a **bounded copy** travels with the response as `ownSolverWork`: **one string** (the panel's work as JSON, at most 16 KB), built by the panel's own lazy chunk. The browser's envelope only passes it on if it is a string under the cap; the server, in a server-only module, parses it and bounds it (proposed: at most 3 equations of 40 steps each, each step bounded the way `normalizeStepWork` in `functions/shared/submissionEnvelope.mjs` bounds one), and drops it if it does not parse. It earns **no credit** and is not graded. It is evidence for the teacher.
- The Response Inspector shows it under the answer: "Her own equation", the steps, and how many slips (picture above).
- Whether the student used it is **derived on the server** from the presence of `ownSolverWork` and stored on the attempt as `ownSolverUsed` (as `calculatorUsed` is stored, `functions/shared/attemptPolicy.mjs`), so the teacher can filter "used Solve it my way" in item analysis. The browser's copy of `attemptPolicy.mjs` does not change.
- **The student's own review** ("review my work", `loadMyReviewWork`) shows the panel's work back to them under their answer (decision D9).
- **At the bell, the panel's work is not carried.** Work turned into attempts at a section's close goes through the checkpoint finalizers (`functions/shared/responseCheckpointFinalizer.mjs`, which grades the checkpoint itself, line 300) and not through ingestion; the checkpoint holds the answer, not the panel. So an attempt finalized at the bell has no `ownSolverWork`; the panel's work stays in the draft, where the teacher's recovery report lists it as not a response.
- **"Put … in my answer" carries the meaning.** The button reads "Put m = 14 in my answer" and the answer box shows the unit the item asks for beside it, so a student who solved for the wrong quantity (months when the question asks dollars) sees the mismatch before submitting.

Whether setting up a correct equation should *earn* anything is decision D2; this design records it and grades nothing.

## 4. What it costs the first load

The first version said "nothing". That was not right as written: three shared modules the page touched are static from `src/App.jsx` (`submissionEnvelope.mjs` through `gradingControls.js`, `workspaceDraftSchema.mjs`, and `attemptPolicy.mjs` through `src/attemptPolicy.js`). The design is changed so that only one of them changes, and it folds out while off:

| Module | Static on the first load? | Change |
| --- | --- | --- |
| The panel and its chunk | No: a new lazy chunk, fetched when a student presses the button; it is handed the `StepByStepAlgebraCore` the question engine already holds (as Show the Step is), so it carries no second copy | All of the panel |
| The question engine (the button) | No: its own lazy chunk (`src/app/lazyScreens.js`) | A button and a lazy import |
| `functions/shared/submissionEnvelope.mjs` | **Yes** | One pass-through: keep `ownSolverWork` if it is a string under 16 KB. Written inside `if (globalThis.__OWN_SOLVER__)`, which the build folds: **off, the built file is byte for byte today's**; on, a few dozen bytes before compression. `npm run check:first-load` reports the exact number, and a test holds the off build identical |
| `functions/shared/workspaceDraftSchema.mjs` | Yes | **None.** The panel's draft is an ordinary entry whose key ends in `:own`; the schema stores any key |
| `functions/shared/attemptPolicy.mjs` | Yes | **None.** `ownSolverUsed` is set on the server only (section 3) |
| Parsing and bounding `ownSolverWork`; draft recovery's handling | No: server-only modules (`submissionIngestion.mjs`, `workspaceDraftRecovery.mjs`) | All of it |

## 5. Authoring

One optional field on any item: `"ownSolver": false`. The authoring contract (`src/platform/contract/authoringIntentV5Core.js`) gains it, and the check in 2.5. No item needs to change for the default to work.

## 6. New server functions (named list)

**None.**

Changed, not new. Each changes only through the shared modules named; none changes its name, inputs or callers.

**Through ingestion** (`functions/shared/submissionIngestion.mjs`, reached through `ingestOneSubmission`, `functions/gradingFunctions.js` line 576): parse and bound `ownSolverWork`, credit nothing from it, set `ownSolverUsed`.
1. `ingestStudentSubmissions` (`functions/gradingFunctions.js` line 1054).
2. `applyWorkspaceDraftRecovery` (line 3506; calls `ingestOneSubmission` at line 3661).

**Is the teacher's "off" enforced on the server? Not today, for anything.** No server code reads `toolPolicy` (the only server mention is a schema line, `functions/lib/assignmentAi.js` line 52): the calculator's "off" is a browser-only control today. This design offers two choices (decision D13):
- **Browser-only, like the calculator** (the default of this design): the server keeps `ownSolverWork` wherever it arrives, since it earns nothing.
- **Server-enforced:** a new shared resolver, `resolveOwnSolverAllowed({ assignment, question, activityRole })` (proposed in `functions/shared/`), reading the assignment's `toolPolicy.ownSolver`, the item's `ownSolver` and the lists in 2.3, called by ingestion to drop `ownSolverWork` where the panel was not allowed.

**Not changed: the bell path.** `finalizeStudentResponseCheckpoints` (line 411), `sweepStudentResponseCheckpoints` (line 3023) and `expediteCheckpointsOnSectionClose` (line 508) grade checkpoints through `responseCheckpointFinalizer.mjs` (`buildCheckpointFinalization`), not ingestion, and the checkpoint (`functions/shared/responseCheckpointSchema.mjs`) carries no panel work (section 3), so neither changes: the bell keeps no panel work. (The second audit's read said the finalizers reach ingestion; the code shows the finalizer grades by itself, as the third audit said.)

**Draft recovery: no change needed** (section 3): an `own` draft is already `not-a-response-draft`. It is still read by the four functions that use that module, which is why the key form matters: `applyWorkspaceDraftRecovery` (3506), `getStudentPersistenceRecoveryReport` (3405), `resolveStudentPersistenceHold` (2829) and `syncGradeToClassroom` (`functions/classroomFunctions.js` line 3117). These four are no-ops for the panel; the slice adds tests, not changes: an `own` entry is never counted as recoverable, never proposed, and never holds a grade.

**Through the views:**
8. `inspectStudentResponse` (line 1595), through `functions/shared/responseInspectorView.mjs`: shows `ownSolverWork`, and never confuses it with the saved workspace's steps (`savedWorkSteps`, lines 232 to 244).
9. `loadMyReviewWork` (line 1727): shows it back to the student (if D9 says so).

**Not changed in the first build** (secure work, section 2.5): `saveSecureExamDraft`, `submitSecureExamResponse`, `submitTestCycleCorrectionResponse`.

No new collection and no rule change: the work lives in the existing attempt record and draft, which already carry their district.

## 7. Who sees what

- The student: their own work only.
- Their teacher: the copy, in the Response Inspector.
- The teacher's persistence recovery report (`getStudentPersistenceRecoveryReport`) lists the panel's draft among the student's drafts, as not a response, like any other non-answer draft.
- On an account merge, drafts stay with the retired account (`studentAccountMerge.mjs` line 204), and so does the panel's.
- Nobody else: it is not in any other report, and not sent to any gradebook or connector.

## 8. The off switch

1. **One constant, read by both sides.** `OWN_SOLVER = false` in a small shared module, proposed `functions/shared/learningDesignSwitches.mjs`. The **server** imports it: while it is false, ingestion drops `ownSolverWork` unread, and recovery treats `:own` entries as it treats any unknown entry today. The **browser** gets the same value as `globalThis.__OWN_SOLVER__` through `vite.config.js`'s `define`, read from that module at build time, the way `__BROWSER_CARRIES_DISTRICT__` gets its value from `src/platform/district/browserCarriesDistrict.js`. A Vite `define` alone does not exist on the server, which is why the module is the source. A test holds the two equal.
2. Per assignment: `toolPolicy.ownSolver: 'off'`.
3. Per item: `ownSolver: false`.

Turning it on is a release, and it changes every district at once; a district switch is decision D5.

## 9. What the owner must decide

- **D1. Default for classwork and practice:** on or off? *Recommended: on.*
- **D2. Credit:** should a correct own-equation setup ever earn anything? *Recommended: no; it is evidence for the teacher. A teacher can already give credit by hand.*
- **D3. Multiple choice:** offer it there too, without "Put in my answer"? *Recommended: yes, in a later slice; many STAAR items are multiple choice, and the setup is the same skill.*
- **D4. Secure work (teacher-made quizzes and tests on the secure path, exams):** build the secure version later (section 2.5)? *Recommended: not until the ordinary version has been used for a grading period.*
- **D5. Every district at once, or a district switch?** A constant changes every district on the next release; a `DISTRICT_FEATURES` entry would let a district wait. *Recommended: the constant; it is core teaching, not an outside service.*
- **D6. The name.** "Solve it my way" is a working name.
- **D7. Work already assigned** when the switch turns on: show the button on existing assignments (their `toolPolicy.ownSolver` is absent, so `inherit`), or only on assignments created after? *Recommended: existing ones too, in classwork and practice only; nothing in a student's saved work changes.*
- **D8. Defaults for Live Challenge, rushes and warm-ups.** *Recommended: off in Live Challenge and every rush; on in warm-ups.*
- **D9. What the student sees in "review my work"** (`loadMyReviewWork`): their own panel work beside their answer? *Recommended: yes.*
- **D10. "Put … in my answer" on secure work**, if D4 ever says yes. *Recommended: no; the student copies the number themselves.*
- **D12. Items whose standard is solving an equation** (the `EQUATION_SOLVING_STANDARDS` list in 2.3): keep the panel off there? It is a choice about a large part of the Algebra I bank. *Recommended: off on those standards on DOL, quiz and test; on in practice, where organizing the work is the help we want.*
- **D13. The teacher's "off": browser-only like the calculator's, or enforced on the server** with `resolveOwnSolverAllowed`? *Recommended: browser-only at first; the work earns nothing, so a forged envelope gains nothing.*
- **D11. Who sees the kept work, and for how long.** *Recommended: the student and their teacher only; kept and deleted with the attempt record it rides on.*

## 10. Smallest first slice

1. The shared switch module, and the button and the panel, on classwork and practice only, on items with a number answer, behind the switch.
2. Solve-for chips and "Put … in my answer".
3. Its work saved as a draft under the `own` suffix (section 3), with a test that recovery reads it as `not-a-response-draft` and that it never counts toward a hold. Not yet sent with the response.

Slice 2: `ownSolverWork` on the response, the changed functions above and the Response Inspector. A teacher-visible item-analysis flag, "set up a different equation from the model one", is a later idea that gives the teacher a signal without telling the student anything. Slice 3: the teacher's setting and the item field. Slice 4: multiple choice (if D3 is yes). Secure work only if D4 says so, as its own slice.
