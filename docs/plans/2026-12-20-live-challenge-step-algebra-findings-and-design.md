# Live Challenge step algebra and the systems "can't be determined": findings and design

**Lane:** `claude/lane-challenge-step-algebra-design`, cut from main `0d98233`. Findings and design only: no product code, rules or server function was changed. Everything here was proven on main with read-only scripts (`scripts/lane-probes/`) and two new tests that fail on purpose (named below). Nothing was read from or written to production.

**Files beside this page** (`docs/plans/2026-12-20-live-challenge-step-algebra-findings-and-design/`): the probes' saved output (`probe-*.txt`), two galleries of systems graphs (`systems-cannot-determine-*.html`) and two mock-ups (`mockup-*.html`). Open the `.html` files in a browser.

**An important starting fact.** Another lane (`challenge-solver-faults`) already put a first answer to all four of the owner's reports onto main between 17 and 19 December (`d7930709`, `db2dba43`, `89515fe0`, `637ddeca`, `4f1a1b37`; their reasons are in `docs/plans/switch-ledger/notes/challenge-solver-faults.md`). This page checks those answers against what he described. Two of the four are still open on main (A and C), one is mostly fixed with a real remainder (B), and one is fixed for location with one question left for him (D).

---

## In plain words (for the owner)

**A. "Correct solving is not counted because it was not the most optimal."** You were right, but the cause is not a rule about the best path. Solver Race never counts moves; it grades only the last line, and speed points come from time. The fault is narrower and worse: when a student reaches the answer by a longer road and leaves some arithmetic on the right side (the solver says simplifying is optional), the student's screen says *solved, correct* and sends the answer, and then the server reads it as **wrong**. Example: 3x + 5 = 20, divide by 3 first, then subtract 5/3, and keep the result as x = 20/3 − 5/3. Screen: correct. Round result: incorrect, half points, no speed bonus, streak broken. It happens because the screen sends its line in the typeset form (a stacked fraction, a bracket), and the server only knows how to do the arithmetic in the plain-typed form. This bites the longer roads most, because the longer road is the one that leaves fractions behind. **Recommendation:** a correct isolated answer is always correct, full credit. No points for efficiency (the speed bonus already rewards the short road); at most a badge, if you want one (question L2).

**B. "The same exact equations back to back."** Every student in a room gets the same equation each round (that is deliberate and fair: the class's results and the worked solution after the round are about one shared equation). Word-for-word repeats inside one race were fixed on 17 December. What is still there, and is what a class *sees* as "the same equation again":
- when the teacher picks a single difficulty (not the ramp), the **same kind** of equation comes back to back in 78–100% of rounds (only the numbers change): a Challenge inequality race is 20 rounds of "(a − x)/d ≥ r"; a Foundation absolute-value race is up to 12 rounds of "|x| = r" in a row, drawn from only 8 possible equations;
- **literal equations have only 3 versions of each** (the letters are renamed, nothing else), 30 in total, so a literal race repeats within a few rounds;
- some equations **show their answer**: "x/6 = 9/6" (x is 9), "(x − 1)/5 − 1 = 3/5 − 1" (x is 4), and some print "1x".

**Recommendation:** keep one equation per round for the whole room; mix the kinds so the same kind never comes twice in a row when there is another; give literal equations numbers as well as letters; never print a right side that copies the left; remember the class's last race so the next one does not start with its equations.

**C. "Auto submit when the variable is isolated."** This was built on 19 December, for Live Challenge step algebra only: half a second after the screen says *solved and correct* the answer goes in by itself, and any edit (Undo) cancels it. It never sends a wrong answer. Two things stop it from doing what you asked:
1. It sends the A-problem answers (correct on screen, wrong on the server). Fixing A fixes this.
2. On **inequality and absolute-value rounds** the variable being alone is not enough today: the solver still asks the student to **graph the answer and write interval notation** (inequalities) or to **check both answers** (|x − 3| = 5) before it calls the work finished, and only then does auto-submit fire. The server never grades that extra work, so it only costs time. (Interval notation is not even Algebra I by the platform's own rule; it is asked because the round's question loses its course on the way to the screen.)

**Recommendation:** in a Live Challenge round the answer goes in the moment the variable is alone and the answer is right (exact rule in part C), with no graph, interval or check stage; the rest of the platform unchanged. Mock-up: `mockup-auto-submit.html`.

**D. Systems "can't be determined".** Your report is reproduced on the version your classes had before 18 December: **93.5%** of the "can't be determined" items were lines that visibly crossed **inside** the graph between grid lines (at Easy and Standard, **all** of them). On main since 18 December, **every** one (5,376 of 5,376 in the sample) meets **off** the graph. One question is left for you (L5): your words were "the lines clearly have the same slope". On main the two lines are 22° to 68° apart and plainly head toward each other; none look parallel. Do you want them to look nearly parallel (harder to tell apart from "No Solution"), or plainly converging as now? Look at `systems-cannot-determine-v1-before-18-dec.html` (what your classes had) and `systems-cannot-determine-v2-main.html` (main). Students' past results are not rewritten.

---

## A. "Correct but not optimal is not counted"

### (i) What the code does today

- **Every level and mode.** Live Challenge step algebra is the **Solver Race** mode (`functions/shared/solverRace.mjs`): five families (linear equations, literal equations, linear inequalities, absolute-value equations and inequalities), four bands (Foundation, Developing, Advanced, Challenge) or the ramp through them, 3–20 rounds. Every question is `type: 'stepAlgebra'` with `objective: { kind: 'isolate', simplifyRequired: false }`. (A "standard" Live Challenge room can also deal step-algebra questions from the question bank; those are graded by the ordinary step-algebra grader and were not the subject of the report, see "What I could not prove".)
- **How a solve is judged.** Only the final line. `pathToolContracts.mjs` `stepAlgebra.gradeStudentResponse` sends a Solver Race question to `gradeSolverRaceRelation` (`functions/shared/solverRaceEquivalence.mjs`): linear and absolute-value equations by the numeric solution set; literal equations by the variable standing alone and a numeric check of the expression; inequalities by solved form (owner's decision of 17 Dec) and equivalence. Leftover arithmetic is evaluated first, but only in plain text (`foldNumericArithmetic`, from `d7930709`).
- **No move count, no par, no required path.** The step solver applies an inefficient move and records it as "valid, not efficient" (`StepByStepAlgebraCore.jsx` near line 1645, decision D1; `equationMoveStepGrade` gives 2 or 1). In Live Challenge those step grades never cost an attempt (`LiveChallengeStudent.jsx` `onStepGrade`, `countsAttempt: false`, comment "Solver Race already penalizes inefficient work through time").
- **How a solve is scored.** `scoreChallengeRound` (`functions/shared/liveChallenge.mjs`): 1000 × grade score, plus a speed bonus (up to 100), streak (up to 100) and comeback bonuses, **only when `isCorrect`**. Mid-round "milestone" speed points come from `solverRaceProductiveDepth` (operator count going down); a longer road can bank fewer of them, and takes longer. That is the only "scored lower for a longer road" by design.
- **What the screen sends.** Linear and literal equations use the equation workspace, which reports its board as **LaTeX** (`StepByStepAlgebraCore.jsx` line ~873: `response: equationLatex`) and `pathToolResponses.js` sends it as `finalEquation`. The screen's own verdict (and auto-submit's) comes from the shared workspace grader `gradeEquationWorkspace`, which compares solution sets and accepts any arithmetic.

So the three outcomes the brief asks to separate:

| Outcome | When | Cause |
| --- | --- | --- |
| **Marked incorrect** | a correct isolated answer whose other side keeps arithmetic in LaTeX form (`\frac{20-5}{3}`, `\frac{20}{3}-\frac{5}{3}`, `4\left(5-2\right)+3`, `3\left(4\right)`), and `x = -(-5)` | the server's fold reads only plain text; the screen sends LaTeX |
| **Scored lower** | any longer road | time (speed bonus, milestones), by design; and an answer marked incorrect gets partial credit 0.33–0.9 × 1000, no speed, streak reset |
| **Not advanced** | never: a round closes on time, not on a path | — |

### (ii) Reproduced

`node scripts/lane-probes/solverRaceCorrectButRejected.mjs` (output `probe-solverRaceCorrectButRejected.txt`): of 19 correct finished boards, **5** are solved and correct on the screen and **wrong on the server**:

| Equation | Road | Sent | Server |
| --- | --- | --- | --- |
| 3x + 5 = 20 | subtract 5, divide, arithmetic kept | `x = \frac{20-5}{3}` | wrong, 0.5 |
| 3x + 5 = 20 | **divide first**, then subtract 5/3 | `x = \frac{20}{3}-\frac{5}{3}` | wrong, 0.5 |
| −2x + 3 = 13 | **divide by −2 first** | `x = \frac{13}{-2}-\frac{3}{-2}` | wrong, 0.5 |
| (x − 3)/4 + 2 = 5 | subtract, multiply, add, kept | `x = 4\left(5-2\right)+3` | wrong, 0.33 |
| x/4 = 3 | multiply by 4, kept | `x = 3\left(4\right)` | wrong, 0.9 |

`autoSubmitEdgeCases.mjs` adds `x = -(-5)` (screen correct, server wrong). Single fractions (`\frac{15}{3}`, `-\frac{10}{2}`), plain sums (`20-8+3`), `5 = x` and every literal-equation board tested count. The real engine produces the divide-first board: `applyBalancedOperation` on `3*x+5 = 20` leaves the right side `(20/3) - (5 / 3)` and marks it as optional simplification.

Red proof: `tests/platform/laneSolverRaceLatexArithmeticCounts.test.mjs`, **5 red, 2 controls green** on this branch. It is red on purpose and stays red until the fix lands (it is not on main; CI does not see it).

### (iii) Options and the recommendation

1. **Read the LaTeX on the server before folding** (recommended): in `gradeSolverRaceRelation`, convert the submitted relation with the platform's existing `latexToExpression` (`functions/shared/algebra/latexToExpression.mjs`, already the boundary the workspace uses) before `foldNumericArithmetic`, for the numeric families only (literal equations are not folded, as today). Unary minus on a group (`-(-5)`) folded the same way.
2. Make the browser send plain text. Rejected: it changes the response every other surface stores (work history, reports, My Math Path), and the server must still read answers already in flight.
3. Grade Solver Race with the workspace's own solution-set check. Rejected for now: it would quietly drop the owner's 17 Dec solved-form rule for inequalities.

**Slice A1 (small).** Files: **`functions/shared/solverRaceEquivalence.mjs` (GRADING: integrator territory, shown to the owner first)**; tests `tests/platform/solverRace.test.mjs` plus the lane's red test moved in. The tests prove: the five boards and `x = -(-5)` count with score 1; a wrong value in LaTeX (`x = \frac{20}{4}`) is still wrong; literal equations are never folded; division by zero is no value; the inequality solved-form rule is unchanged (an unisolated `2x > 8` in LaTeX is still not an answer); and the server's verdict equals the screen's for every board in the probe. No switch is possible (it is a fix to live grading): box d. Effect on past results: none rewritten; future rounds only.

**Efficiency (owner question L2).** Recommendation: **never a penalty, and no points**: the speed bonus already pays for the shorter road, and a points bonus would make a correct student lose to a lucky one on a fork no Algebra I student is taught to see. If he wants recognition: a "Shortest road" badge on the student's own result, zero points, nothing on the class board (`mockup-efficiency-recognition.html`). It would need the minimal move count per structure, which the catalogue already has (`solutionDepth`). Not part of A1.

---

## B. "The same exact equations back to back"

### (i) What the code does today

- **Generator.** `functions/shared/solverRace.mjs`: 48 authored structures (14 linear, 10 literal, 8 linear inequality, 8 absolute-value equation, 8 absolute-value inequality), each instantiated by `generateSolverRaceQuestion` from a seed: the solution x from ±2..12 and the other numbers from small ranges per structure. Literal equations change only their letters: one of three letter sets (`renameLiteral`).
- **Seeding.** One random seed per room (`crypto.randomUUID()` in the `solverRaceGenerator` planner, `liveChallengeFunctions.js` line ~326). Every student in the room gets the same equation each round.
- **Difficulty.** Ramp: bands by progress (first 40% Foundation, to 70% Developing, then Advanced, last round Challenge, `difficultyPlan`). A chosen band: only that band's structures.
- **Order.** With one family chosen, `compressedSequence` stretches the family's structures over the rounds in catalogue order, so each structure is repeated in a block (0,0,1,1,2,2…). In a mixed race the families come in contiguous blocks.
- **De-duplication.** Inside a race no equation and no answer is used twice (`solverRaceQuestionKeys`, B1); since `db2dba43` never the round before. Nothing remembers earlier races.

### (ii) Measured

`solverRaceVariety.mjs` (200 draws per class = 10 races of 20, 30 classes; one equation per room so per student = per room):

| | main | before `db2dba43` (17 Dec) |
| --- | --- | --- |
| immediate repeat of the exact equation, any focus except literal | 0% | 0% |
| literal focus, immediate repeat | 0–1.5% (only where one race ends and the next begins) | **8–17%** |
| literal focus, repeat within 5 | **10–26%** | 10–37% |
| literal equations that can ever be dealt | **30** | 30 |

`solverRaceSameStructureBackToBack.mjs` (200 races each): the same **kind** of equation as the round before (new numbers):

| Teacher's choice | 10 rounds | 20 rounds | longest run |
| --- | --- | --- | --- |
| mixed, ramp | 17% | 34% | 4 |
| mixed, one band | 17–47% | 31–47% | 4 |
| one family, ramp | 22–58% | 32–63% | 3 |
| one family, one band | **67–100%** | **84–100%** | up to **20** (inequality Challenge: one structure) |

`solverRaceStructureRange.mjs`: different equations each structure can ever make: |x| = r and |x| < r: **8**; literal: **3**; one-step linear: 176–242; others hundreds to thousands. The same file shows the form flaws: `x/6 = 9/6`, `(x+2)/4-6 = -4/4-6` (the right side copies the left, so the answer can be read off), `5*x-7 = 1*x-31`, `1*|x+9|+3 = -4`.

So the owner's report is reproduced as (1) exact repeats in literal races until 17 Dec, and (2) on main, the same kind back to back with a single difficulty, a tiny literal pool, and answers visible in some right sides.

### (iii) Recommendation and fairness

**Fairness.** Keep **one equation per round for the whole room** (same seed for all). Every student faces the same difficulty, the round's standings compare like with like, and the worked solution shown after the round is about the equation everyone just solved. Per-student variants would make equal difficulty impossible to promise (a "two-step" with x = 12 and a coefficient 8 is not the same task as x = 2 and 2) and break the class-wide solution reveal. Variety should come **across rounds**, not across students.

**Slice B1 (medium), server generator, not scoring.** Files: `functions/shared/solverRace.mjs` (generator; Live Challenge server code: integrator's review, owner-visible change, box a), `functions/shared/solverRaceSolutions.mjs` (worked solutions for the new forms), `functions/liveChallengeFunctions.js` (only if the class memory is taken: one read of the teacher's previous Solver Race room's private question keys at launch). Changes:
1. **Interleave kinds**: never the same structure twice in a row when the band's pool has another; when it has one (inequality Challenge) or two, borrow the neighbouring band's structures for at most one round in three, or deal surface variants (variable on the right, `20 = 3x + 5`; terms swapped, `5 + 3x = 20`; a different letter).
2. **Literal equations with numbers**: e.g. `y = 3x + b`, `P = 2L + 2W` with a number for one letter, plus more letter sets, so the pool is hundreds, not 30.
3. **No right side that copies the left**: `x/6 = 9/6` becomes `x/6 = 3/2` or `x/6 = 1.5` (lowest terms), `(x+2)/4 − 6 = −4/4 − 6` becomes `(x+2)/4 − 6 = −7`; never print a coefficient of 1.
4. **Wider small pools**: |x| = r radius 2..15 and a sign or coefficient variant at Foundation.
5. **Class memory (optional, L3)**: the next race for the same class excludes the previous race's equation keys.
Tests would prove: no structure twice in a row where another exists, for every focus × band × 3..20 rounds; literal pool ≥ 200; no generated equation whose right side contains the left side's divisor pattern or a `1*`; every new form solvable in the workspace and graded correct by the Solver Race grader; the published solution matches the dealt equation; determinism (same seed, same race). Note the generator change alters what any seed produces, so a room that is live at a release would be dealt different equations from the plan it stored: the plan is stored in the room's private state at launch (`roundQuestions`), so a live room keeps its plan; a test should pin that.

---

## C. "Auto submit when the variable is isolated"

### (i) What the code does today

- **What ends a solve.** Live Challenge passes `autoSubmitWhenSolved` to the question engine (`LiveChallengeStudent.jsx` line 187; nowhere else). `src/platform/interaction/autoSubmitWhenSolved.js`: only for the tools listed (`stepAlgebra`), only when the shared check says **complete and `isCorrect === true`**, only when the Submit button would also send (`submitIsBlocked`), once per finished board; after `AUTO_SUBMIT_DELAY_MS` = 500 ms showing "Solved — sending your answer…"; an edit (Undo) cancels. The Submit button is still there.
- **What "isolated" means.** Equation workspace: `isSolvedEquation` (`algebraAstEngine.mjs`): the variable alone on either side and absent from the other; simplification optional unless the question requires final form (Solver Race does not). Relation workspace: `relationSolutionSummary`: every branch `x = value`, or a chain/one-sided inequality in x, or "No solution" / "All real numbers".
- **Then the workspace's "complete" adds stages**: for an inequality, the solution-representation stages from `inequalitySolutionRepresentationStages` (graph; and interval notation unless the question is Algebra I); for an absolute-value equation, checking each candidate in the original. The question the round screen holds is the **public payload** (`questionFromToolPayload` of `buildPublicToolPayload`, allowlist `stepAlgebra.sanitizePublicQuestion`), which keeps neither `courseId` nor `representSolution`, so the policy cannot see it is Algebra I and asks for **graph and interval notation**.

### (ii) Reproduced

`autoSubmitEdgeCases.mjs` and `solverRaceRelationCompletion.mjs` (outputs saved):

| Board | Sent by itself? | Server |
| --- | --- | --- |
| x = 5, 5 = x, x = 10/2 | yes | correct |
| x = −(−5); x = (20 − 5)/3 | yes | **wrong** (part A) |
| x = 6 (isolated, wrong); −x = −5; 3x = 15 | no | wrong |
| literal x = (y − b)/a | yes | correct |
| No solution; All real numbers | yes | correct |
| x > 4 (2x + 3 > 11); −2 < x ≤ 4; −5 < x < 5; x < −4 OR x > 2 | **no**: still owes "Graph and interval notation" | correct |
| x = 8 OR x = −2 (\|x − 3\| = 5) | **no**: still owes "Check candidates" | correct |

The browser driver of `637ddeca` (`tests/browser/liveChallengeAutoSubmitMain.jsx` line 27) sets `representSolution: false` by hand, which no issued question carries, so it did not see this. Red proof: `tests/platform/laneSolverRaceRelationDoneWhenIsolated.test.mjs`, **3 red**.

**Accidental submit.** Low: it needs a correct verdict, waits 500 ms, an edit cancels it. The one real accident is part A (sent as correct, graded wrong). **Timing and standings.** The server stamps the answer's arrival; auto-submit saves the reach for the button (about a second on a Chromebook, more on a phone) minus the same 500 ms for everyone; extended time is unchanged (the deadline is the student's own). It changes no scoring rule.

### (iii) The exact rule and the recommendation

**Rule (Live Challenge step algebra only):** the work is sent by itself when the board is **finished** and **right**:
- *finished*: the variable stands alone on one side (either side) and is absent from the other; in an OR answer every branch; a compound inequality with x alone in the middle; or "No solution" / "All real numbers" chosen. Arithmetic left on the other side (x = 10/2, x = (20 − 5)/3, x = −(−5)) is finished; no graph, interval notation or candidate check is asked in a race.
- *right*: the same solution set as the round's equation (the screen's check), which after A1 is also what the server says.
- *not sent*: a wrong isolated value; an inequality with the variable not alone; a pending sign-flip choice. These wait for the student or the Submit button, as today.

Live Challenge only: on assignments, My Math Path and quizzes the student decides when to hand in, and the graph and checks are part of what is taught there.

**Slice C1 (small).** Files: `functions/shared/solverRace.mjs` (the catalogue's `q()` sets `representSolution: false` and a "no candidate check" flag on every Solver Race question), `functions/shared/pathToolContracts.mjs` (`stepAlgebra.sanitizePublicQuestion` allowlist gains those two fields, so the browser sees them; this file also holds grading code, so it is **integrator territory** though the change is to the public payload, not to a verdict), and where the relation grader reads the candidate-check flag (`functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs`, **GRADING: shown to the owner first**). With A1 it closes the report. Tests would prove: every issued Solver Race relation round is complete at isolation (the lane's red test, green); a My Math Path inequality still asks for its graph (unchanged); the browser driver run on the **issued** payload (no hand-set flag) sends `x > 4` once; nothing else mentions auto-submit (the existing "three files" pin). Overlap: none with the no-shake slice (`slice-patches/SOLVER-NO-SHAKE.patch` on `claude/lane-solver-substitution-design` touches `StepByStepAlgebraCore.jsx`, `refusalShake.js`, `SimplifyPanel.jsx`) or the typed-substitution engine; the parse-memo speed fix was not found as a branch, so its overlap is unchecked.

---

## D. Systems Rush "can't be determined"

### (i) What the code does today

`functions/shared/systemsGenerator.mjs`. A student's items come in blocks of six shared by the room (`systemsBlockTemplate`), each student in their own order. "Can't be determined" (`SYSTEM_KIND.CANNOT_DETERMINE`) is answered by a press (`answerPress: 'undetermined'`) and is asked only as a solution question. Since `4f1a1b37` (generator version 2) it has one variant, `pastEdge`: two slopes 20°–45° apart (as drawn the angle can read up to about 68°), crossing placed 1.45–2.05 half-widths from the centre, in a window chosen so the crossing is 1.35–2.5 half-widths out; the fallback item also meets off the graph (y = 2x − 12 and y = x − 2 at (10, 8), window ±6). Before it (version 1) a `between` variant put a crossing **inside** a small window, between grid lines, and was the only variant at Easy and Standard. Grading is the press against the item's own answer; a room on version 1 refuses to issue or grade after a release of version 2.

### (ii) Reproduced and classified

`systemsCannotDetermineClassify.mjs`, 150 rooms × 4 students × 12 items at each difficulty, every kind on:

| | version 1 (before 18 Dec) | version 2 (main) |
| --- | --- | --- |
| "can't be determined" items | 5,504 | 5,376 |
| (1) meet **off** the graph (his intent) | 356 (6.5%; Challenge and Mixed only) | **5,376 (100%)** |
| (2) visibly cross **inside**, between grid lines (his objection) | **5,148 (93.5%)**; Easy and Standard 100% | 0 |
| (3) other (inside on a grid point, on the edge) | 0 | 0 |
| angle between the lines, off-graph items | 22°–65° | 22°–68° |
| look parallel (under 10°) | 0 | 0 |

Galleries with six drawn examples of each: `systems-cannot-determine-v1-before-18-dec.html`, `systems-cannot-determine-v2-main.html`.

### (iii) Recommendation

The rule that matches his intent is already on main: **offered only when the crossing lies outside the window; a visible crossing between grid lines is never generated** (a crossing in view is always a grid point to tap). What is left is his phrase "the lines clearly have the same slope": L5. If he wants nearly-parallel-looking lines, **Slice D1 (small)**: `functions/shared/systemsGenerator.mjs` `pastEdge` draws slopes 5°–15° apart with the crossing 1.5–4 half-widths out and a generator version 3 (server generator, owner-visible, box a; not scoring). Tests: every item off the graph, angle in the band, gap between the lines at the window edge at least one grid square (so they never look like one line), and the "No Solution" items still truly parallel. The lane's recommendation is to **keep main as it is** unless he asks: with nearly parallel lines a student can only guess between "No Solution" and "Can't Be Determined" from a graph, which tests eyesight, not the idea he described ("they have a solution but it cannot be determined from the graph"). **Past results:** nothing rewritten. Students who were marked wrong on a version-1 item for tapping a visible crossing keep that result; if he wants, the teacher's report can mark those rounds (L6).

---

## Questions for the owner

Each with the lane's recommendation and what waits on it.

- **L1.** A correct answer with arithmetic left on it (x = 20/3 − 5/3) counts as correct, full credit, in Live Challenge. *Recommend: yes.* Waits: slice A1 (a grading change, so it is shown to you first).
- **L2.** Should a shorter solve earn anything? *Recommend: no points; the speed bonus already pays for it. If you want something, a "Shortest road" badge on the student's own result, no points* (`mockup-efficiency-recognition.html`). Waits: nothing in A1; a separate slice if yes.
- **L3.** Mix the kinds of equation so the same kind never comes twice in a row, literal equations with numbers, no right side that gives the answer away, and remember the class's last race. *Recommend: yes to all four; one equation per round for the whole room stays.* Waits: slice B1.
- **L4.** In a Live Challenge round, the answer goes in the moment the variable is alone and the answer is right, with no graph, interval notation or candidate check, and only in Live Challenge. *Recommend: yes.* Waits: slice C1 (touches grading code, shown to you first).
- **L5.** "Can't be determined" lines: plainly heading toward each other and meeting off the graph (as on main now), or nearly parallel-looking? *Recommend: keep main.* Waits: slice D1 only if you choose nearly parallel.
- **L6.** Rounds your classes played on the old systems version are not rewritten. Do you want them flagged in the teacher's report? *Recommend: no flag; nothing rewritten.* Waits: nothing.

**Questions the lane cannot recommend on:**
- **L7.** Should a band chosen by the teacher (for example, Challenge) be allowed to borrow one round in three from the neighbouring band to avoid repeating the only structure it has (inequality Challenge has one)? This trades variety against the exact difficulty you picked. Waits: B1, part 1.

## What I could not prove

- **What your classes actually ran.** I have no access to production, so I cannot say which build was live when you watched; the "before" columns are the code before each fix, and the 17–19 Dec fixes may or may not have been released.
- **The browser.** Parts A and C were proven through the same shared functions the screen uses (the screen's verdict comes only from them), not by driving a browser. I did not run the browser driver on the issued payload.
- **Which roads students take.** I proved the wrong verdict on boards the engine produces; I did not measure how often students keep arithmetic rather than simplify.
- **Standard (question-bank) Live Challenge rooms** that deal step-algebra questions: not measured for variety or grading; they use the ordinary step-algebra grader and pathQuestionBank templates.
- **The parse-memo speed fix** named in the brief: no branch found, so overlap is unchecked.

## Code references

- Probes (read-only): `scripts/lane-probes/solverRaceCorrectButRejected.mjs`, `autoSubmitEdgeCases.mjs`, `solverRaceRelationCompletion.mjs`, `solverRaceVariety.mjs`, `solverRaceStructureRange.mjs`, `solverRaceSameStructureBackToBack.mjs`, `systemsCannotDetermineClassify.mjs`.
- Red proofs (this branch only, red on purpose): `tests/platform/laneSolverRaceLatexArithmeticCounts.test.mjs` (5 red), `tests/platform/laneSolverRaceRelationDoneWhenIsolated.test.mjs` (3 red).
- Grading (integrator territory): `functions/shared/solverRaceEquivalence.mjs` (`gradeSolverRaceRelation`, `foldNumericArithmetic`), `functions/shared/pathToolContracts.mjs` (`stepAlgebra` contract), `functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs`.
- Scoring (integrator territory, unchanged by any slice here): `functions/shared/liveChallenge.mjs` `scoreChallengeRound`, `functions/shared/liveChallengeScoring.mjs`, milestone handling in `functions/liveChallengeFunctions.js` (`reportLiveChallengeProgress`, ~line 3760).
- Generators: `functions/shared/solverRace.mjs`, `functions/shared/systemsGenerator.mjs`.
- Screen: `src/components/liveChallenge/LiveChallengeStudent.jsx`, `src/QuestionEngine.jsx` (auto-submit wiring ~1671, status ~4139), `src/platform/interaction/autoSubmitWhenSolved.js`, `src/StepByStepAlgebraCore.jsx`, `src/MultiRelationAlgebraCore.jsx`, `functions/shared/toolMath/algebra-relations/inequalityRepresentationPolicy.mjs`.
