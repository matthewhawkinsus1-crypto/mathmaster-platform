# The solver as a support on solving questions

**Status: DESIGN, not built.** Builder-side design lane `claude/lane-solver-anywhere-design`, written 2026-12-20 against `main` `0d98233`. Nothing under `src/`, `functions/`, `tests/` or `scripts/` changed. An audit reads it before anything is built.

It follows the owner's answers, recorded on the decisions page at spine `725748988`:

- **Accepted:** the seven rules of the first page (`docs/plans/2026-12-20-solver-on-any-question-design.md`): S1, S2, S4 to S7 and S11.
- **Not to be built yet:** the narrow first version (slices A to D as a feature of their own).
- **Q44 (that page's S8) is answered YES:** "a teacher may turn the solver on for questions that MEASURE solving, per assignment, as a support, for practice and classwork only, never on tests; the student still makes every move and the solver refuses a wrong one."

This page designs that feature. It reuses the first page's set-up check, panel and refusals (its sections 4(b), 4(c) and 4(g)), and does not repeat them.

Mock-ups (static HTML, laptop and phone side by side): `docs/plans/2026-12-20-solver-as-a-support-on-solving-questions/index.html`.

| | |
| --- | --- |
| 11 A solving question with the solver turned on | 13 Solved: the answer is still typed; the attempt says "with the solver" |
| 12 The student set it up and is solving | 14 What the teacher turns on, and sees |

---

## For the teacher: the first screen

**What it is.** On a question that asks a student to solve, a teacher can turn on "Solve it step by step" for an assignment. The student writes the equation themselves, then solves it on the balance: they choose every move, and the solver refuses a move or a simplification that is wrong. It never shows the next move. The student then types the answer in the answer box, as today.

**Where.** Only in the assignment's **Classwork** and **Independent Practice** sections. Never on a DOL, quiz or test, test review or corrections, Recovery, My Math Path, Live Challenge or any secure exam or simulation.

**What it costs the student.** Nothing on the score, exactly like a hint today: "a hint never changes a score" (`src/platform/supports/hints/hintCopy.js:6-9`). But the attempt is recorded as a **supported attempt**, as a hint or a worked example is. So it does not count as independent for mastery, for Recovery unlocking or for the student goal-setting design's "independent successes" (T3).

**What it reaches today, counted.** Of the 35 Algebra I items whose standard is solving:

- 18 now;
- 2 more once the square-root fix (`LATEX-EXPONENT`) is in;
- 5 inequality items after a later slice (T6);
- 6 refused: zero-product and quadratic methods the solver does not have, or not a solve;
- 4 already are solver questions.

Grade 8, grade 7 and grade 6 solving items are counted in section 5.

**What it needs from you:** questions T1 to T8 at the end, each with a recommendation.

---

## 1. Which assignment kinds may carry it

The code names an assignment section's kind as its **activity role** (`functions/shared/activityPolicies.mjs:13`, policies :32-142). The tries, the feedback timing and the mastery weight all come from the role.

| Role (code name) | Shown as | Feedback | Mastery evidence | Solver as a support? | Why |
| --- | --- | --- | --- | --- | --- |
| `classwork` | Classwork | immediate | 0.9, instructional | **Yes, if the teacher turns it on** | The owner's words. Learning time, and hints are already allowed |
| `practice` | Independent Practice | immediate | 1, independent | **Yes, if the teacher turns it on** | The owner's words. Its name says "independent", so every attempt made with the solver is recorded as **supported**, never as independent (section 3) |
| `warmup` | Warm-Up | immediate | 0.8, diagnostic | No | A diagnostic should show what the student can do alone |
| `review` | Test Review | immediate | 0.9 | No | It rehearses the secure test, which has no solver |
| `corrections` | Test Corrections | immediate | 0.9 | No | Corrections show the student can now do it; they unlock a retest |
| `dol` | Exit Ticket / DOL | after submit | 1.25, independent | **Never** | Verdicts withheld; hints off (:66) |
| `quiz` | Quiz | teacher release | 1.35, summative | **Never** | Verdicts withheld; hints off |
| `test` | Unit Test | teacher release | 1.4, summative | **Never** | The owner: "never on tests" |

**Never in other runtimes:**

- **Secure modes:** `secureTest` and `secureRetest` turn off every assistance (`functions/shared/questionRuntimePolicy.mjs:137-160`). An unknown mode counts as secure (:217-218).
- **Exam simulations:** `examPolicyResolver.js`.
- **Live Challenge:** a race.
- **Recovery** (`SectionRecoveryRunner.jsx`): it counts only independent items toward unlocking (`practiceMastery.mjs`, `hintCopy.js:12-14`). A supported item there would be work that cannot count.
- **My Math Path,** including its graded weekly work. It has no assignment, so a teacher has nowhere to choose it. And Path is the main stream of independent evidence that mastery and goal-setting read.

**Where the teacher turns it on.** In Pre-Flight's Tools, per assignment: **"Solve it step by step on solving questions"**, stored as `toolPolicy.solverSupport` (`false` by default) beside `toolPolicy.calculator` (`src/platform/contract/assignmentSchemaV5.js:221-225`). It takes effect only in the assignment's Classwork and Independent Practice sections. On an assignment with no such section the switch is shown locked off ("only Classwork and Independent Practice"). **Default: off.** The build switch `SOLVER_AS_SUPPORT` is also off.

**Rules accepted earlier that still hold:**

- Grades 6 and 7 get the solver only with the calculator accommodation (`courseCalculatorRule.mjs:23-36`).
- In grade 8 it is offered only where the calculator is available to that student on that question (S1).
- One equation, no systems, no inequalities in the first version (S5; T6 asks to lift the inequality part later).
- A squared letter among letters, and cubes, are refused before Start (S6).
- Squared set-ups are refused until the square-root fix is on `main` (S11).

## 2. What the student sees

### 2.1 The button and the panel

On a solving question (section 5 says which), in a Classwork or Independent Practice section with the setting on, the answer box gains a button: **"Solve it step by step"** (mock-up 11).

It opens the first page's panel, and the panel says, before anything else:

> **Solving with the solver is noted with your attempt. It doesn't change your score.**

That is the same honesty the hint sentence gives (`HINT_COST`, `hintCopy.js:16`).

### 2.2 Who writes the equation: compared

| | A. The question's equation is put in for the student | **B. The student sets it up** (recommended) |
| --- | --- | --- |
| "Solve `3x + 5 = 20`" | Saves typing an equation that is on the screen | The student copies it: a few keys |
| A story ("a bill of $63 for a $15 fee plus $4 a unit") | Impossible: the bank's items hold the story as text and no equation field (`seed/pathQuestionBank/algebra1_pathQuestionBank_seed.json`, `responseFields` hold only the answer). A seeded equation would also give away the set-up, which is part of what A.5A context items measure | The student writes `15 + 4u = 63`. The set-up stays theirs and is still measured |
| Engineering | Each item needs a machine-readable equation, or the prompt is parsed (`withPromptRelationSource` reads relations from prompts for step-algebra questions; templated LaTeX prompts are not reliable) | Nothing new: the first page's set-up box and check |
| One rule everywhere | No: some items would be seeded, some not | Yes |
| The owner's words | – | "The student could set it up themselves" |

**Recommendation: B, the student always sets it up (T2).**

### 2.3 What carries back to the answer box

**The result is shown, never copied** (accepted S2). The panel and the strip under the answer box read "Your result: x = 12". The student types the answer.

**Does that still make sense when the solver's last line *is* the answer? Yes, for three reasons:**

1. **One path to grading.** Nothing from the panel enters an answer, so no grading code changes and the audit has one thing to check, not two.
2. **The answer box often wants another form.** A.12E wants an expression (`l = (P − 2w)/2`). A.5C and A.3F want an ordered pair (the solver gives x; the student still finds y). A.8A wants a set. A.7B's context item wants only the positive time.
3. **Typing `12` is not the work being measured.** Copying it saves nothing that matters, and adds a path that could someday fill a field the student never looked at.

### 2.4 What it never does (the owner's "refuses a wrong one", and nothing more)

| Solver feature | In this mode | Why |
| --- | --- | --- |
| Strategic hint (`getSuggestedMove`, `algebraAstEngine.mjs:1454`; shown at `StepByStepAlgebraCore.jsx:2310-2331`) | **Off** (`hintsAllowed={false}`) | It names the next move |
| Support level (`algebraSupportLevels.mjs`) | **Pinned to 5, Open**, whatever the question's own level | Level 1 simplifies the other side for the student. Levels 1 to 3 show cancellation cues, which point at the next move. Level 4 coaches about shorter routes on request. Level 5 has no cues and minimal coaching. **At every level a move that breaks the balance is refused** (`evaluateMove`: "only a move that breaks equivalence is refused") |
| Simplify check (`simplifyEngine.js`) | **On** | It refuses a wrong simplification. That is the owner's "refuses a wrong one". Its messages say *that* something is wrong ("not equal", "more to simplify"), never the right value |
| Worked example and replay (`workedExample/`) | **Not mounted** | It shows a solution |
| Auto-simplify, auto-distribution (`autoOpenDistribution`, `simplifyDistributedProducts`) | **Off** | It would do a move for the student |
| "Use this result" or copy into the answer | **None** | Section 2.3 |
| Step credit (`onStepGrade`) | **None** (`null`) | The steps are support, not graded work. Only the flag of section 3 is recorded |
| Tries | **None spent** (`NoTryCostScope`) | A refused move is a refusal, not a wrong answer |

A test in slice 3 holds each row: the board mounts with hints off, level 5, no worked example and no step grading.

## 3. What is recorded, and how it reads

**The record.** A new support flag, **`solverSupportUsed`**, set on the attempt when the student pressed **Start** in the panel during that attempt. Opening the panel and closing it without Start sets nothing. It sits beside `calculatorUsed` (`functions/shared/attemptPolicy.mjs:226, :388, :494, :634`). But unlike the calculator it **reduces mathematical independence** (`attemptEvidenceEvent.mjs` row `['solverSupportUsed', 'solverSupport', true]`, beside `:59` worked example).

**Is S4 still right here? No, and the page says why.** S4 (accepted) says the solver does not count against independence **when solving is only a means** (volume, the Pythagorean theorem): there the student's own work is the set-up and the geometry. On a question that **measures solving**, the solver's checking is help with the measured skill.

The platform already draws this line. "What counts as help with the mathematics: a hint, a worked example, a back-up step written for this problem… What does not: … the calculator" (`src/platform/supports/supportUseMemory.js:27-33`). `classifyAttemptEvidence` calls such an attempt a **"Supported attempt"** with `isIndependent: false` (`src/platform/mastery/evidenceClassification.js:18-31`).

So, consistently with the worked example: **an attempt solved with the solver is a supported attempt.** S4 stays true for the narrow tool if that is ever built. The two flags are different flags.

**How it reads, place by place:**

| Place | What changes |
| --- | --- |
| **Score and gradebook** | **Nothing.** The grade is the attempt's status and best partial credit (`hintCopy.js:6-8`). The student's response cell gains the same "supported" mark a hinted attempt has, with the words "Solved with the solver" (mock-up 14) |
| **Mastery** (`evidenceClassification.js`, `unifiedMastery.js:122` counts only independent correct rows) | The attempt is "Supported attempt", not independent, as a hint's or a worked example's is |
| **Recovery unlocking** (`functions/shared/practiceMastery.mjs:57`) | Not reached: the solver is never offered in Recovery. Were it ever, the attempt would not count, as a hint's does not |
| **Student goal setting** (independent successes) | A solver attempt is **not** an independent success. This is what keeps goals honest: a student cannot meet an "independent" goal with the solver on |
| **Teacher case review and the evidence timeline** (`attemptAnalysis.js`, `studentCaseReview.js`, `evidenceTimelineService.js`) | "Solved with the solver" listed among the supports used on that attempt |

**Not recorded:** the steps, the set-up and keystrokes (the first page's S3 is deferred). Only the flag.

**Honest limit:** the flag is reported by the device, as `hintUsed` and `workedExampleUsed` are. A student who tampers with the browser can hide it, as they can hide a hint. Nothing new is opened by that.

## 4. What it must not do (summary for the audit)

- Show the next move: no strategic hint, no cancellation cues (level 5), no worked example.
- Do a move: no auto-simplify, no auto-distribute, no seeded equation.
- Put anything into an answer, or spend a try.
- Appear outside Classwork and Independent Practice, or anywhere verdicts are withheld or a mode is secure.
- Let a supported attempt count as independent anywhere.
- **Be turned on before the record exists.** The flag (slice 5) ships and is live **before** the button (slice 3) can be switched on. Otherwise supported attempts would be stored as independent, and mastery and goals could not be corrected afterwards.

## 5. What the engine can carry on the solving items

Read from `seed/pathQuestionBank/*_pathQuestionBank_seed.json` on `main`. Each item is judged on the equation a student would write for it, using the first page's families (its section 4(c)). "Already a solver question" means the item's type is `stepAlgebra` or `systemsWorkspace`: it has the solver already, and the button is not added.

**Algebra I: the 35 items on standards that measure solving.**

| Standard | Items | Carried today | After `LATEX-EXPONENT` | Refused, and why | Already a solver question |
| --- | --- | --- | --- | --- | --- |
| A.5A (linear equations) | 5 | 4: two-step, context-equation, distribution, reverse-constant (solve for b) | – | – | balance-workspace |
| A.5B (linear inequalities) | 5 | – | – | 5: inequalities (S5); later slice T6 (the relation workspace already handles them, sign flip included) | – |
| A.5C (systems) | 5 | 3: substitution-system and context-system, written as **one** equation (`m₁x + b₁ = m₂x + b₂`; `a·t + b(n − t) = total`), and recover-second-intercept (solve for b) | – | – | systems-workspace, classify-identical |
| A.3F (systems) | 5 | 4: substitution, context-system, classify-parallel (the letter leaves both sides: the "is what is left true?" sentence), recover-intercept | – | – | workspace-solve |
| A.7B (zeros and factors) | 5 | 2: check-factor (`x − r = 0`), missing-root-from-sum (`r₁ + r₂ = s`) | – | 3: zeros-from-factors and context-roots need the zero-product property, which the panel does not offer (a product of letters: refused, first page 4(c)); factor-from-zeros is multiplication, not a solve | – |
| A.8A (quadratic equations) | 5 | – | 2: square-root-property and error-missing-plus-minus (`(x − h)² = k`: square root, then ±) | 3: by factoring, by completing the square, by the formula. Each names a **method** the panel does not offer, and `x²` with other x terms is refused (S6) | – |
| A.12E (literal equations) | 5 | 5: `P = al + aw` for l, `d = art` for t, `C = (F − b)/a` for F, `A = kvh` for h, `Y = aX + bX` for X (Factor is a structure tool of the solver) | – | – | – |
| **Total** | **35** | **18** | **2** | **11** (5 wait on T6) | **4** |

**Grade 8** (S1: only where the calculator is available):

- 8.8C has 6 items. One is a solver question (balance-workspace).
- Carried: break-even (`a₀ + aᵣx = b₀ + bᵣx`), reverse-constant (solve for c), and special-case (the letter leaves both sides).
- The table-check and find-the-flawed-step items are reading and error items. The solver does not help them, and they are left off the list (T5).
- 8.8A and 8.8B are writing and matching equations, not solving: not on the list.

**Grade 7** (calculator accommodation only):

- 7.11A: 3 items are solver questions already; 2 are inequalities (T6).
- 7.11C (equations from angles): 4 typed items, all carried (`a + b + x = 180`, `x + a = 180`, `2x + c = 180`); one choice item left off.

**Grade 6** (calculator accommodation only):

- 6.10A: 4 carried (`x + a = b`, `x − a = b`, `ax = b`, perimeter `4s = P`); 1 inequality (T6).

**Not on the list, on purpose: 6.10B and 7.11B,** "does this value make it true?". The measured skill there is substituting and checking. The solver would replace it with a different skill (solving), and with that change it would give the answer to every choice item (T5).

## 6. Slices

Each slice is cut alone on current `main`, with its switch-ledger records and tests, and every switch off. **I** marks the integrator's side (attempt records and grading). The first page's slices A to D are reused as the base, retargeted to this feature: the narrow allow-list is not built (owner).

| Slice | What | Files | Grading or attempt records? | Tests would prove |
| --- | --- | --- | --- | --- |
| **1** (first page's A, retargeted) | Switch and resolver | `src/platform/policies/solverSwitches.js` (`SOLVER_AS_SUPPORT = false`), `src/platform/policies/solverSupportPolicy.js` (pure), `SOLVING_SUPPORT_STANDARDS` (T5's list) | No | One row per condition. **Role:** classwork and practice yes; warmup, review, corrections, dol, quiz, test no. Secure modes, withheld verdicts, Live Challenge, simulations, Recovery and Path all no. Grade 7 without and with the accommodation; grade 8 without a calculator; 6.10B and 7.11B excluded; an item that is already a solver question gets no button. Each condition goes red when removed. Off → nothing |
| **2** (first page's B) | Set-up check | `src/platform/algebra/scratch/scratchSetup.js` | No (reads the engine) | Every family of the first page's 4(c), and every "carried / refused" cell of section 5 |
| **3** (first page's C, retargeted) | The panel and "Solve it step by step" | `ScratchSolverPanel.jsx` (lazy), `QuestionEngine.jsx` (the button by the answer box, the result strip, the cost sentence) | No | Every row of the 2.4 table: hints off, level 5, no worked example, no step grading, no tries. A source contract that the panel imports no answer or grading module. First-load budget unchanged; the parse budget from Start. Browser drivers at 1366 and 390 for mock-ups 11 to 13. **Waits for `SOLVER-PARSE-MEMO`, `LATEX-EXPONENT` and slice 5 being on `main`** |
| **4** (first page's D, retargeted) | The teacher's setting | `assignmentSchemaV5.js` (`toolPolicy.solverSupport: false`), `preflightV5Review.js`, `LessonPreflightModal.jsx` | No | Default false. Old assignments read false. Round-trip. Locked off with no Classwork or Practice section. The words of mock-up 14 |
| **5 (I)** | The record | `functions/shared/attemptPolicy.mjs` (the field in its three normalisers, and folded into `isMathematicallyIndependent` beside `workedExampleUsed`); `functions/shared/attemptEvidenceEvent.mjs` (the `usedFlags` row, `true`); `src/platform/mastery/evidenceClassification.js` (`MATH_SUPPORT_FLAGS`, the telemetry list); device: `src/platform/supports/supportUseMemory.js` (`attemptSupportUsageFrom`), `QuestionEngine.jsx` | **Yes** | Today's attempt fixtures come out byte for byte the same without the flag. With it: not independent, "Supported attempt", the score unchanged (same status and credit). `unifiedMastery` does not count it. A mutation (the flag removed from the independence formula) turns the test red |
| **6** | The teacher's view | `attemptAnalysis.js`, `studentCaseReview.js`, `evidenceTimelineService.js` (the label "Solved with the solver"); the gradebook response cell's supported mark | No (display only) | The label shows where a hint's does, and only when the flag is set |
| **7, later** (T6) | Linear inequalities | `scratchSetup.js` accepts one inequality and routes it to the relation workspace | No | A.5B, 6.10A and 7.11A inequality items carried; the sign flip refused when wrong, as the relation workspace already does |

**Server functions.** None new. One existing function changes **what it stores**: `ingestStudentSubmissions` (`functions/gradingFunctions.js:1081`), through `attemptPolicy.mjs` (slice 5). It does not change what it grades: same status, same credit. With the switch off no device sends the flag, so it stores exactly what it does today. Proof: today's submissions are run through it with and without the field, and compared field for field.

**Order:** 1, 2, 4 and 5 can be cut in parallel. Slice 5 must be on `main` before 3 is turned on (section 4). 3 also waits for `SOLVER-PARSE-MEMO` and `LATEX-EXPONENT`. 6 follows 5. 7 waits for T6.

## 7. Considered and left out

- **Seeding the question's equation:** section 2.2.
- **A reduced score for a solver attempt:** a hint does not reduce the score, and one rule for all help is what students were promised (`hintCopy.js`). The honest cost is in mastery and goals.
- **Recording the steps for the teacher:** the first page's S3 stays deferred. The flag answers "did they need the solver?", and the steps can come later.
- **Offering it in Test Review or Corrections:** both lead to a secure test without the solver. Practising with it there is the wrong practice.
- **Zero-product and quadratic methods in the panel** (A.7B, A.8A): the relation workspace has factor, zero-product and "Complete the square" as opt-in tools. Offering them is a separate design, because each is a measured method in A.8A.
- **Systems as two equations:** the student writes one equation (section 5). A two-equation panel is the systems workspace, which these items do not use.

## 8. Questions for the owner

Each has a recommendation and says what waits on it.

- **T1. Classwork and Independent Practice sections only.** Never warm-up, test review, corrections, DOL, quiz, test, Recovery, My Math Path, Live Challenge or any secure exam or simulation. *Recommended: yes.* *Waits:* slice 1.
- **T2. The student always writes the equation; the question's equation is never put in for them.** *Recommended: yes.* *Waits:* slice 3.
- **T3. An attempt solved with the solver is a "supported attempt", like a hint or a worked example.** The score is unchanged, but it is not independent for mastery, Recovery or the goal-setting design's independent successes. *Recommended: yes.* S4 stays true only for the narrow tool. *Waits:* slice 5.
- **T4. Hints off, support level pinned to Open (no cancellation cues, nothing simplified for the student), no worked example; wrong moves and wrong simplifications still refused.** *Recommended: yes.* *Waits:* slice 3.
- **T5. These standards count as "solving":** 6.10A, 7.11A, 7.11C, 8.8C, A.5A, A.5B, A.5C, A.3F, A.7B, A.8A, A.12E. Left off: 6.10B and 7.11B ("does this value make it true?", where the skill is substituting), and the reading and error items of 8.8C. *Recommended: yes; one file, changed only with your yes.* *Waits:* slice 1.
- **T6. Lift S5 for linear inequalities in this feature, as a later slice** (A.5B, 6.10A and 7.11A: 8 items). The relation workspace already solves them, sign flip included. *Recommended: yes, after equations have been used for a grading period.* *Waits:* slice 7.
- **T7. The record ships and is live before the button can be turned on.** *Recommended: yes.* Otherwise supported attempts would be stored as independent, and that cannot be undone. *Waits:* slices 3 and 5.

**Put apart: I cannot recommend on this one.**

- **T8. A per-student solver accommodation**, turned on for one student (as the calculator accommodation is), instead of per assignment, and perhaps also on tests. It could matter a great deal for some students. But whether a solver is an allowed accommodation on Texas tests is a district and state policy question this page cannot answer. It would also be the first support that crosses the "never on tests" line. I would ask the district's special education lead before designing it. *Waits:* nothing is built for it.
