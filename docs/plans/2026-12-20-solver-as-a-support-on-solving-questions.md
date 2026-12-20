# The solver as a support on solving questions

**Status: DESIGN, not built. Revised once for the audit (CHANGES, 2026-12-20); answered in section 9.** Builder-side design lane `claude/lane-solver-anywhere-design`, written 2026-12-20 against `main` `0d98233`. Nothing under `src/`, `functions/`, `tests/` or `scripts/` changed. An audit reads it before anything is built.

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

**What it costs the student. More than the score shows, and the design says so to them.** The answer still earns its points: "a hint never changes a score" (`src/platform/supports/hints/hintCopy.js:6-9`), and the same holds here. But the attempt becomes a **supported attempt**, like one with a hint or a worked example. That costs in three places:

- **Mastery.** A supported right answer earns 0.75 of its score (`SUPPORTED_CREDIT`, `functions/shared/masteryScoring.mjs:72, :111`). So it raises the skill's estimate less than an independent one would.
- **Mastered.** A supported attempt never counts as an independent success, and Mastered needs two (`masteredIndependentSuccesses: 2`, `functions/shared/masteryRule.mjs:33`). The goal-setting design's independent successes are the same thing.
- **Recovery.** **A supported answer in Independent Practice does not count toward unlocking Recovery** for that section's DOL. Practice answers are one of the gate's two sources, and it counts only independent ones (`functions/shared/practiceMastery.mjs:25, :53-58`). A student who leans on the solver in Independent Practice can stay locked out of Recovery.

So the student is told **before** they use it, the teacher is told **where they switch it on**, and the cost is paid only if the student actually makes a move on the board (T3, T9).

**What it reaches today, counted.** Of the 35 Algebra I items whose standard is solving:

- 16 now;
- 1 more once the square-root fix (`LATEX-EXPONENT`) is in;
- 4 inequality items after a later slice (T6);
- 14 not offered: 4 are solver questions already; 10 are refused or left off. The left-off items include every item that asks the student to correct a named error, or to classify by a property the solver would reveal (T5).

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

> **If you make a move here, this question counts as done with help. It still earns its points, but it counts less toward mastering this skill and doesn't count toward unlocking Recovery.**
>
> **The solver checks your moves, not your equation. Check your equation against the question.**

The first sentence is the honest version of the hint sentence (`HINT_COST`, `hintCopy.js:16`): it names what the score does not show. The second is there because the solver cannot know a set-up is wrong. A wrong equation solved correctly gives a wrong answer with every move accepted, and silence would read as approval. Both sentences show **before** the first move (mock-up 12). On a phone they sit above "Your equation", not below the board.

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

**The result is shown, never copied** (accepted S2). The panel and the strip under the answer box read: "Your result: u = 12. **Does u = 12 make sense in the question?**" Under it: "This question counts as done with help." The student types the answer (mock-up 13).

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

**The record.** A new support flag, **`solverSupportUsed`**, set on the attempt **at the first move the student submits on the board**, whether it is accepted or refused. A move is an operation placed on both sides, a Simplify check or a structure tool's commit. These record nothing: opening the panel, typing a set-up, pressing Start, looking at the board, and closing. The flag is set **at most once per attempt**, and a new attempt starts clear. So a student who opens it, looks and answers alone pays nothing (T9). It sits beside `calculatorUsed` (`functions/shared/attemptPolicy.mjs:226, :388, :494, :634`). But unlike the calculator it **reduces mathematical independence** (`attemptEvidenceEvent.mjs` row `['solverSupportUsed', 'solverSupport', true]`, beside `:59` worked example).

**Is S4 still right here? No, and the page says why.** S4 (accepted) says the solver does not count against independence **when solving is only a means** (volume, the Pythagorean theorem): there the student's own work is the set-up and the geometry. On a question that **measures solving**, the solver's checking is help with the measured skill.

The platform already draws this line. "What counts as help with the mathematics: a hint, a worked example, a back-up step written for this problem… What does not: … the calculator" (`src/platform/supports/supportUseMemory.js:27-33`). `classifyAttemptEvidence` calls such an attempt a **"Supported attempt"** with `isIndependent: false` (`src/platform/mastery/evidenceClassification.js:18-31`).

So, consistently with the worked example: **an attempt solved with the solver is a supported attempt.** S4 stays true for the narrow tool if that is ever built. The two flags are different flags.

**How it reads, place by place:**

| Place | What changes |
| --- | --- |
| **Score and gradebook** | **Nothing.** The grade is the attempt's status and best partial credit (`hintCopy.js:6-8`). The student's response cell gains the same "supported" mark a hinted attempt has, with the words "Solved with the solver" (mock-up 14) |
| **Mastery** (`evidenceClassification.js`; `masteryScoring.mjs:103-111`; `unifiedMastery.js:122` counts only independent correct rows) | "Supported attempt". It keeps its full evidence weight but earns **0.75 of its score** (`SUPPORTED_CREDIT`), so a right answer with the solver raises the estimate less than one without. It never counts toward the two independent successes Mastered needs (`masteryRule.mjs:33`) |
| **Recovery unlocking** (`functions/shared/practiceMastery.mjs`, "TWO SOURCES, ONE WINDOW", `attemptWasIndependent` :56, `MATH_SUPPORT_KEYS` :53) | **Assignment Independent Practice answers are one of the gate's two sources.** A supported Practice answer does not count toward unlocking Recovery for that section's DOL. Slice 5 adds `solverSupportUsed` to `MATH_SUPPORT_KEYS` and tests it there. (Inside Recovery itself the solver is never offered) |
| **Student goal setting** (independent successes) | A solver attempt is **not** an independent success. This is what keeps goals honest: a student cannot meet an "independent" goal with the solver on |
| **Teacher case review and the evidence timeline** (`attemptAnalysis.js`, `studentCaseReview.js`, `evidenceTimelineService.js`) | "Solved with the solver" listed among the supports used on that attempt |

**What the teacher is told where they turn it on** (mock-up 14): "Attempts made with it still earn their points, but count as supported. They count less toward mastery, and **in Independent Practice they do not count toward unlocking Recovery**, so turning this on there can keep a student out of Recovery." On context items the teacher is also told: "Writing the equation is part of what these questions measure. The solver checks moves, not the equation."

**Not recorded:** the steps, the set-up and keystrokes (the first page's S3 is deferred). Only the flag.

**Honest limit:** the flag is reported by the device, as `hintUsed` and `workedExampleUsed` are. A student who tampers with the browser can hide it, as they can hide a hint. Nothing new is opened by that.

## 4. What it must not do (summary for the audit)

- Show the next move: no strategic hint, no cancellation cues (level 5), no worked example.
- Do a move: no auto-simplify, no auto-distribute, no seeded equation.
- Put anything into an answer, or spend a try.
- Appear outside Classwork and Independent Practice, or anywhere verdicts are withheld or a mode is secure.
- Let a supported attempt count as independent anywhere.
- Charge the student for opening it: the flag is set at the first submitted move, not at Start.
- Stay silent about the set-up: the panel and the result strip both say that the equation is the student's to check.
- **Be turned on before the record exists.** The flag (slice 5) ships and is live **before** the button (slice 3) can be switched on. Otherwise supported attempts would be stored as independent, and mastery and goals could not be corrected afterwards.

## 5. What the engine can carry on the solving items

Read from `seed/pathQuestionBank/*_pathQuestionBank_seed.json` on `main`. Each item is judged on the equation a student would write for it, using the first page's families (its section 4(c)). "Already a solver question" means the item's type is `stepAlgebra` or `systemsWorkspace`: it has the solver already, and the button is not added.

**Algebra I: the 35 items on standards that measure solving.**

| Standard | Items | Carried today | After `LATEX-EXPONENT` | Refused, and why | Already a solver question |
| --- | --- | --- | --- | --- | --- |
| A.5A (linear equations) | 5 | 4: two-step, context-equation, distribution, reverse-constant (solve for b) | – | – | balance-workspace |
| A.5B (linear inequalities) | 5 | – | – | 4 wait for T6 (the relation workspace already handles them, sign flip included). **Left off: error-negative-division** (the workspace flips or refuses the sign for them, which is the error the item tests) | – |
| A.5C (systems) | 5 | 3: substitution-system and context-system, written as **one** equation (`m₁x + b₁ = m₂x + b₂`; `a·t + b(n − t) = total`), and recover-second-intercept (solve for b) | – | – | systems-workspace, classify-identical |
| A.3F (systems) | 5 | 3: substitution, context-system, recover-intercept | – | **Left off: classify-parallel** (the letter leaving both sides shows "no solution", the property the item asks for) | workspace-solve |
| A.7B (zeros and factors) | 5 | 1: missing-root-from-sum (`r₁ + r₂ = s`) | – | 3: zeros-from-factors and context-roots need the zero-product property, which the panel does not offer (a product of letters: refused, first page 4(c)); factor-from-zeros is multiplication, not a solve. **Left off: check-factor** (solving `x − r = 0` hands over the sign the item tests) | – |
| A.8A (quadratic equations) | 5 | – | 1: square-root-property (`(x − h)² = k`) | 3: by factoring, by completing the square, by the formula. Each names a **method** the panel does not offer, and `x²` with other x terms is refused (S6). **Left off: error-missing-plus-minus** (the square-root move writes the ± itself) | – |
| A.12E (literal equations) | 5 | 5: `P = al + aw` for l, `d = art` for t, `C = (F − b)/a` for F, `A = kvh` for h, `Y = aX + bX` for X (Factor is a structure tool of the solver) | – | – | – |
| **Total** | **35** | **16** | **1** | **14 = 4 waiting on T6 + 10 refused or left off** | **4** |

So **14 of the 35 are not offered at all** (10 refused or left off, and 4 already solver questions). 4 wait on T6.

**The exclusion rule (T5), applied above and pinned by a test:** an item that asks the student to **correct a named error**, or to **classify by a property the solver would reveal** (how many solutions; which sign; whether ± belongs), is never offered, whatever its standard. The solver's own moves would hand over the very thing the item measures.

**Grade 8** (S1: only where the calculator is available):

- 8.8C has 6 items. One is a solver question (balance-workspace).
- Carried: break-even (`a₀ + aᵣx = b₀ + bᵣx`) and reverse-constant (solve for c).
- **Left off by the exclusion rule:** special-case ("how many solutions": the letter leaving both sides reveals it) and find-the-flawed-step (a named error).
- The table-check item is a reading item; the solver does not help it.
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
| **3** (first page's C, retargeted) | The panel and "Solve it step by step" | `ScratchSolverPanel.jsx` (lazy), `QuestionEngine.jsx` (the button by the answer box, the result strip, the two sentences of 2.1 and the result line of 2.3) | No | Every row of the 2.4 table: hints off, level 5, no worked example, no step grading, no tries. **The flag fires at the first submitted move (accepted or refused), never at open, set-up, Start or close; at most once; clear on a new attempt.** The two sentences appear before the first move. A source contract that the panel imports no answer or grading module. **The panel is lazy and off every first-load path** (`check-first-load-budget.mjs`: zero change). **A measured interaction budget** in the browser driver on the 390 px phone at 4× CPU throttle: Start to the drawn board, and a move press to the board's verdict, each **at most 100 ms**. That is the usual bound for a response that feels immediate, and the move bound is per move, because a student makes many. Drivers at 1366 and 390 for mock-ups 11 to 13. **Waits for `LATEX-EXPONENT` and slice 5 on `main`** (not for `SOLVER-PARSE-MEMO`, which is held) |
| **4** (first page's D, retargeted) | The teacher's setting | `assignmentSchemaV5.js` (`toolPolicy.solverSupport: false`), `preflightV5Review.js`, `LessonPreflightModal.jsx` | No | Default false. Old assignments read false. Round-trip. Locked off with no Classwork or Practice section. The words of mock-up 14 |
| **5 (I)** | The record | `functions/shared/attemptPolicy.mjs` (the field in its three normalisers, and folded into `isMathematicallyIndependent` beside `workedExampleUsed`); `functions/shared/attemptEvidenceEvent.mjs` (the `usedFlags` row, `true`); **`functions/shared/practiceMastery.mjs` (`MATH_SUPPORT_KEYS`, :53)**; `src/platform/mastery/evidenceClassification.js` (`MATH_SUPPORT_FLAGS`, the telemetry list); device: `src/platform/supports/supportUseMemory.js` (`attemptSupportUsageFrom`), `QuestionEngine.jsx` | **Yes** | Today's attempt fixtures come out byte for byte the same without the flag. With it: not independent, "Supported attempt", the score unchanged (same status and credit). Mastery credits 0.75 (`masteryScoring.mjs`). It is not an independent success (`masteryRule.mjs`). `attemptWasIndependent` is false, so it does not count toward the Recovery gate. `unifiedMastery` does not count it. A mutation of each (the flag removed from the independence formula, or from `MATH_SUPPORT_KEYS`) turns its test red. **The gate of T7:** a test that fails if `SOLVER_AS_SUPPORT` (or any path that renders the button) can be on while `attemptPolicy.mjs` does not carry `solverSupportUsed` into `isMathematicallyIndependent` |
| **6** | The teacher's view | `attemptAnalysis.js`, `studentCaseReview.js`, `evidenceTimelineService.js` (the label "Solved with the solver"); the gradebook response cell's supported mark | No (display only) | The label shows where a hint's does, and only when the flag is set |
| **7, later** (T6) | Linear inequalities | `scratchSetup.js` accepts one inequality and routes it to the relation workspace | No | A.5B, 6.10A and 7.11A inequality items carried; the sign flip refused when wrong, as the relation workspace already does |

**Server functions.** None new. One existing function changes **what it stores**: `ingestStudentSubmissions` (`functions/gradingFunctions.js:1081`), through `attemptPolicy.mjs` (slice 5). It does not change what it grades: same status, same credit. With the switch off no device sends the flag, so it stores exactly what it does today. Proof: today's submissions are run through it with and without the field, and compared field for field.

**Order:** 1, 2, 4 and 5 can be cut in parallel. Slice 5 must be on `main` before 3 can be turned on: a **test** enforces this, not only the order (T7). 3 also waits for `LATEX-EXPONENT`. 6 follows 5. 7 waits for T6.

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
- **T3. An attempt solved with the solver is a "supported attempt", like a hint or a worked example.** The score is unchanged. It earns 0.75 credit in mastery, it is not one of the two independent successes Mastered needs, and **in Independent Practice it does not count toward unlocking Recovery**. The student is told this before their first move, and the teacher where they switch it on. *Recommended: yes.* S4 stays true only for the narrow tool. *Waits:* slice 5.
- **T4. Hints off, support level pinned to Open (no cancellation cues, nothing simplified for the student), no worked example; wrong moves and wrong simplifications still refused.** *Recommended: yes.* *Waits:* slice 3.
- **T5. These standards count as "solving":** 6.10A, 7.11A, 7.11C, 8.8C, A.5A, A.5B, A.5C, A.3F, A.7B, A.8A, A.12E. **Never offered on:** an item that asks the student to correct a named error, or to classify by a property the solver would reveal. Today that is A.8A error-missing-plus-minus, A.5B error-negative-division, A.7B check-factor, A.3F classify-parallel, 8.8C special-case and 8.8C find-the-flawed-step, pinned by a test. Also never on 6.10B and 7.11B ("does this value make it true?"). *Recommended: yes; one file, changed only with your yes.* *Waits:* slice 1.
- **T6. Lift S5 for linear inequalities in this feature, as a later slice** (A.5B's 4, 6.10A's 1 and 7.11A's 2: 7 items). The relation workspace already solves them, sign flip included. *Recommended: yes, after equations have been used for a grading period.* *Waits:* slice 7.
- **T7. The record ships and is live before the button can be turned on, enforced by a test that fails otherwise.** *Recommended: yes.* Otherwise supported attempts would be stored as independent, and that cannot be undone. *Waits:* slices 3 and 5.
- **T9 (new). Opening, looking and closing costs nothing.** The attempt counts as done with help only from the first move the student makes on the board (accepted or refused), once per attempt. *Recommended: yes.* *Waits:* slice 3.

**Put apart: I cannot recommend on this one.**

- **T8. A per-student solver accommodation**, turned on for one student (as the calculator accommodation is), instead of per assignment, and perhaps also on tests. It could matter a great deal for some students. But whether a solver is an allowed accommodation on Texas tests is a district and state policy question this page cannot answer. It would also be the first support that crosses the "never on tests" line. I would ask the district's special education lead before designing it. *Waits:* nothing is built for it.

---

## 9. The audit (CHANGES), answered

| # | Audit point | Where answered |
| --- | --- | --- |
| 1 | The cost was understated: 0.75 mastery credit, no independent success, and Practice answers not counting toward the Recovery gate. Tell the student before Start, again after solving, and tell the teacher at the switch. Slice 5 names `practiceMastery`'s `MATH_SUPPORT_KEYS` and tests it | First screen; 2.1 (the sentence before the first move); 2.3 and mock-up 13; section 3 (rows and the teacher's sentence); mock-up 14; slice 5; T3 |
| 2 | The flag fired too early | Section 3: set at the first submitted move, accepted or refused; nothing for open, set-up, Start or close; once per attempt; clear on a new attempt. Slice 3 test; T9 |
| 3 | Four items off the list by the exclusion rule; revised counts | Section 5 table and rule; counts 16 / 1 / 4 / 14; 8.8C special-case and flawed-step also off by the same rule; T5; a test pins the list |
| 4 | The set-up: silence reads as approval | 2.1 second sentence; 2.3 "Does u = 12 make sense in the question?"; the teacher's sentence on context items (section 3); mock-ups 12 and 13 |
| 5 | Slice 3 does not wait for `SOLVER-PARSE-MEMO`; lazy panel; interaction budget at 4× CPU on 390 px (100 ms) | Slice 3; order |
| 6 | T7 as a hard gate, with a test | Slice 5 (the gate test); order; T7 |
