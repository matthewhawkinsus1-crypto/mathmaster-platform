# Lane solver-race-fixes: why each box

One section per slice, in the order they land (A1, then C1, then B1). Every box is d (a fix to live behaviour) unless its section says otherwise. Built from the audited findings page of the Live Challenge Step Algebra lane (`docs/plans/2026-12-20-live-challenge-step-algebra-findings-and-design.md` on `claude/lane-challenge-step-algebra-design` at `f26e45ffe`).

## A1. SOLVER-RACE-LATEX: a correct board counts in the form the workspace sends it

Box d, three hunks, one file: `functions/shared/solverRaceEquivalence.mjs` (the integrator's written go-ahead for this slice). No switch is possible: it is a fix to live grading. No new or changed server function by name (the callable that grades a Solver Race round is unchanged; only the shared grader it calls reads its input differently). Nothing in the first load (the grader's chunk, `pathToolContracts`, is on no first-load path; `npm run budget:exact` measures main and the slice identically on every path and every file). Past results are not rewritten: future rounds only.

**The fault.** Solver Race credits the final board. The equation workspace (linear and literal equations) reports its board as LaTeX: `StepByStepAlgebraCore` sets the `algebra-objective` part's response to `equationLatexOrText(equation)`, mathjs's `toTex`, and `pathToolResponses` sends it as `finalEquation`. The fold of arithmetic left on the answer side (`foldNumericArithmetic`, from section 1 of `challenge-solver-faults.md`) read plain text only. So a correct board the student's own screen calls solved and correct, and that auto-submit sends, was marked wrong (partial score, no speed bonus, streak reset): `x = \frac{20-5}{3}`, `x = \frac{20}{3}-\frac{5}{3}` (divide first), `x = \frac{13}{-2}-\frac{3}{-2}`, `x = 4\left(5-2\right)+3`, `x = 3\left(4\right)`, and `x = -\left(-5\right)` (the double negative is sent with `\left( \right)`, as the brief expected).

**The fix.** `gradeSolverRaceRelation` reads the submission with the platform's one LaTeX boundary, `latexToExpression` (`functions/shared/algebra/latexToExpression.mjs`, which the workspace's own engine uses), before the fold, for every family but literal equations, which are neither read nor folded, exactly as before. Only a reading: the fold, the solved-form rule for inequalities, the solution-set comparison and the score are unchanged.

**What each workspace really sends** (pinned against the components in `tests/platform/solverRaceLatexArithmeticCounts.test.mjs`):
- equation workspace (linear, literal equations): LaTeX from `toTex`, with a leading space on a bare symbol: `" x = \frac{20-5}{3}"`, `"5 =  x"`, `" x = 3\left(4\right)"`, `" x = -\left(-5\right)"`, `" x = \frac{10}{0}"`;
- relation workspace (linear inequalities, both absolute-value families): **plain mathjs text**, `relationStateToText`: ASCII relations `<`, `<=`, `>`, `>=`, `=`, branches joined by `" OR "`, `"No solution"`, `"All real numbers"`, e.g. `((2 * x + 3) - (3)) / (2) > ((11) - (3)) / (2)`. `\gt`, `\ge`, `\le` and `\text{ or }` appear only in `relationStateToLatex`, which is for display and is never sent. `latexToExpression` leaves this text unchanged (no backslash, no `~`, no `^{`), so no relation-family verdict moves; a test fails if a relation board ever carries a backslash.

**Intended, and tested: `x > \frac{8}{2}` counts in a linear-inequality round.** The relation workspace never sends it (it sends `x > 8 / 2`, which already counted), but the server reads what it is given, so a solved inequality with arithmetic left in LaTeX now counts as its plain-text twin does. A solved form with arithmetic left is correct. `2x > 8`, a wrong bound, the wrong direction and `\frac{8}{0}` are still not answers.

**Nothing wrong became right.** `scripts/solver-race-grade-differential.mjs` grades a generated set of boards (`tests/platform/helpers/solverRaceBoards.mjs`: all 48 structures, 12 room seeds; right, wrong, unfinished and not-an-answer boards per round kind, each with the exact text its workspace sends, including the engine's own long roads kept as written) through the server's contract, saves every verdict, and compares two runs. Run once with the grader file as on main `0d9823305` (`git checkout 0d9823305 -- functions/shared/solverRaceEquivalence.mjs`, `--out before.json`; that run reports exactly the 1,658 screen/server disagreements below) and once as patched (`git checkout HEAD -- …`, `--out after.json --compare before.json`): 13,248 boards; **1,658 verdicts change, every one wrong -> right, every one on a board built as right that the screen calls solved and correct, all linear equations**; no other family moves; after the fix the server credits exactly what the screen calls complete and correct on all 13,248 (for a relation board, the screen's verdict on the relation itself, the `relation-work` part; the graph and candidate stages that follow it are slice C1's). Unchanged and tested: a wrong value (`\frac{20}{3}` for 5), a near miss (not rounded), a sign error, a division by zero (`\frac{10}{0}`, and one inside), a letter left over, an unsolved board (`2x = 10`, `-x = -5`, the opening board), a board solved for the wrong letter, every literal-equation verdict. The grader fuzz (`npm run fuzz:graders`) and the grading parity audit (`npm run audit:grading-parity`) give identical output before and after, apart from timings. Standings and score maths are untouched (`scoreChallengeRound` and the milestone code are not in the slice; a credited board scores 1, the score the contract already gave a correct answer).

**Proof.** `tests/platform/solverRaceLatexArithmeticCounts.test.mjs` (the lane's red proof `laneSolverRaceLatexArithmeticCounts`, renamed out of "lane" and widened): 16 tests, 9 red on main. Mutations, each red: the read removed (9 tests); only `\left`/`\right` stripped (6); the fold rounding to 3 figures (2); the equation part sending plain text (the wire pin); the relation part sending `relationStateToLatex` (the wire pin); literal boards read too (`solverRace.test.mjs`, "literal equations are never folded"). That last test's source pin now names `foldNumericArithmetic(readSentRelation(submitted))`; the behaviour it protects (a literal board is passed through untouched) is intact.

**Found on the way, not changed by A1 (for the lead):**
1. *No-solution absolute-value rounds: the screen and the server disagree on a road the workspace itself offers.* On `2*|x+5|+5 = -7` the relation workspace calls the split's candidates (`x = 1`, or `x = 1 OR x = -11`) a correct relation, and once the student marks each candidate extraneous the whole question is complete and correct on screen; the server, which grades only the sent relation against `no solution`, marks it wrong. Pre-existing (the relation path is untouched by A1). It matters for C1: a Solver Race question with no candidate stage would let auto-submit send `x = 1 OR x = -11` on a no-solution round.
2. *A display defect in the equation workspace's LaTeX:* a product of three bare numbers, `2 * 3 * 4`, is written `24\left(3\right)` (and `5 * 1 * 4` as `54\left(1\right)`): the juxtaposition rule runs two digits together. The engine's own moves always bracket their operand (`(3) * (4)`), so no board a student reaches by moves was found that carries it; a typed simplification might. Not in A1's scope (it is the board's drawing, `algebraAstEngine.mjs`).
3. The findings page's example of a wrong value, `x = \frac{20}{4}` for `3x + 5 = 20`, is in fact right (20/4 = 5); the test uses `\frac{20}{3}`.

## C1. SOLVER-RACE-DONE-AT-ISOLATION: a round is finished when the variable is isolated and right

Box d, 9 hunks in five files: `functions/shared/solverRace.mjs` (1), `functions/shared/pathToolContracts.mjs` (1), `functions/shared/toolMath/algebra-relations/inequalityRepresentationPolicy.mjs` (1), `functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs` (3: the flag read in `gradeRelationWorkspace`, the screen's check, on the integrator's written go-ahead of 20 Dec for that function and this slice), `src/MultiRelationAlgebraCore.jsx` (3). It is a visible change in Live Challenge only (no graph, interval notation or candidate checks in a Solver Race round), the owner's own report ("auto submit when the variable is isolated"; his question L4): shown to him before any pull request. No switch: the flags travel on the round's question. No server function added or changed by name (`gradeSolverRaceRelation`, the server's verdict, is untouched by C1). Past results are not rewritten. A room created before the release keeps its stored questions, which do not carry the flags, and plays exactly as before.

**The fault.** Auto-submit waits for the round screen's check to call the work complete and correct. For an inequality or absolute-value round as issued, the relation workspace asked, after x was alone, for a graph and interval notation (an inequality; the public payload kept neither the course nor `representSolution`, so the Algebra I rule could not apply) or for a check of each candidate (an absolute-value equation). The server never grades either.

**The fix.**
- Every Solver Race question carries `representSolution: false` and `verifyCandidates: false` (`solverRace.mjs` `q()`).
- The step algebra public payload passes the two fields **for a Solver Race question only**: the only question with a `solverGrader`. Two authored lessons set `representSolution: false` in their JSON; their payloads do not change.
- `candidateChecksAsked(question)` (`inequalityRepresentationPolicy.mjs`) is the one read of the new flag, by the grader and the workspace. `representSolution: false` was already read there.
- `gradeRelationWorkspace`: where no candidate checks are asked there is no candidate stage. A split's extraneous candidate is then not a right value: the relation itself is the answer. Without this, the screen would call `x = 1 OR x = -11` correct on `2|x + 5| + 5 = -7`, a no-solution round.
- `MultiRelationAlgebraCore`: no candidate panel where none is asked.

**With the flag absent, byte-identical.** Run `scripts/solver-race-done-at-isolation-differential.mjs` before (the five product files at C1's base) and after. It compared 18,084 records and found 0 differences:
- 10,608 whole relation-workspace verdicts on every generated Solver Race relation board with the flags removed, with and without candidate checks;
- 1,908 verdicts on every step algebra question in `teacher-import-jsons` (assignments, quizzes and tests are compiled from these; each lesson compiled as a teacher's import compiles it), on its opening board and on finished boards for each relation symbol and each number the question holds;
- the public payloads of 3,337 Path bank documents and 2,231 lesson questions. No payload of another source carries either flag.

The differential can fail: with the flag read mutated to "never ask for candidates", it reports 2,736 relation records changed and exits 1.

**How a student finishes a no-solution or all-real-numbers round without the candidate stage** (shown in a real browser, on the issued payload, desktop and iPhone 13; `tests/browser/liveChallengeAutoSubmit.mjs`, screenshots under `tests/browser/artifacts/liveChallengeAutoSubmit/`):
- **The control.** "Other operations" lists "Reverse absolute value", "No solution" and "All real numbers" (the "Algebra tools" row above the board). On an absolute-value round the row starts open; the first move closes it, so after isolating the absolute value it is one press away ("Other operations ▾"). On the phone both buttons are on screen and at least 32 px tall.
- **The road.** `3|x + 5| + 3 = -5`: subtract 3, cancel, divide by 3, cancel → `|x + 5| = (-(5) - (3))/3`, then "No solution". The workspace accepts it only once the claim is justified (`obviousSpecialClaim`: the absolute value alone, a negative bound), says "No-solution conclusion accepted.", and auto-submit sends "No solution" once; the server credits it.
- **Other rounds.** `|4x + 20| < -7` and `|x + 5| >= -7` are concluded from the opening board ("No solution", "All real numbers"), each sent once and credited.
- **What a student who splits anyway sees.** On `|x + 5| = -8/3`, "Reverse absolute value" → "Two branches (OR)" → `-8/3`, `8/3` → "Check split" is refused with the message "That split is not equivalent to the original absolute-value relation. Reconsider the bound and relation symbols before choosing your next step." There is no shake, the board is unchanged and nothing is sent; "No solution" then sends. The split was refused in the same way on main. The workspace refuses a negative-bound split by design ("do not reveal it simply because the student attempted a split", `algebraRelationFoundation.mjs`), so the board `x = 1 OR x = -11` is not reachable by moves. It was a live screen/server split only for a stored or forged state. **For the owner:** the message says what to reconsider, not why (an absolute value is never negative). At 1366 × 768 the floating tool bar covers the start of it until the student scrolls. Neither is changed here: the message is shared by every absolute-value lesson.

**Proof.**
- `tests/platform/solverRaceDoneAtIsolation.test.mjs`: 14 tests. The lane's three red proofs, renamed and widened, are green; 11 of the 14 are red on C1's base. It covers:
  - every catalogue structure issued with both flags;
  - the screen's whole verdict equal to the server's on every generated relation board (3 seeds);
  - auto-submit (`shouldAutoSubmitWhenSolved` on the shared verdict) never sending a board the server marks wrong, and sending every right one, no-solution and all-reals included;
  - the split board red on the base;
  - a non-Solver-Race inequality still asking for its graph and interval notation, and an absolute-value question still asking for its candidate checks;
  - only `solverRace.mjs` setting the flags or a `solverGrader`.
- Mutations, each red:
  - the grader ignores the flag: 4 tests;
  - extraneous values allowed without checks: 3;
  - the allowlist passes the flags for every question: 1;
  - the catalogue without `verifyCandidates`: 6;
  - the component ignores the flag: 1.
- The browser driver deals each round from the issued payload (`questionFromToolPayload(buildPublicToolPayload(...))`), never a hand-set flag, and grades every send with the real server contract.
  - On C1's base: 10 findings in the three journeys the slice fixes (inequality, two-step inequality, absolute-value values: not sent, stage on screen).
  - With C1: 0 findings over 11 journeys, the phone included.

## B1. SOLVER-RACE-VARIETY: never the same kind of equation twice in a row; no right side that gives the answer away

Box d, 19 hunks in two files: `functions/shared/solverRace.mjs` (15: the generator and planner, not scoring) and `functions/shared/solverRaceSolutions.mjs` (4: the worked solutions follow the dealt forms). This is the owner's report ("the students were getting the same exact equations back to back"; his question L3), parts 1 and 3 of the findings page only. It is a visible change in what a race deals, shown to him before any pull request. No switch, no server function added or changed by name, nothing in the first load. A room created before the release keeps its stored `roundQuestions` and plays them out unchanged. That is proved through the real callables against the emulator (`tests/integration/solverRaceStoredPlan.test.mjs`): the stored `x/6 = 9/6` is the equation dealt and `x = 9` is credited. A mutation that re-deals the round turns it red.

**Kept:**
- one equation per round for the whole room (the plan is the seed's alone);
- the no-solution and all-real-numbers items, still reachable;
- no borrowing from a neighbouring band by the planner (the owner's question L7);
- the literal pool and the per-class memory: a later slice, not built.

**Part 1.**
- A band the teacher chose is dealt in turn from a seeded start (`bandRotation`), so a structure never follows itself while the band has another.
- Each round of a single-family race also checks the actual round before. A distinct draw can move a round, and the ramp repeats a structure once the race is longer than the family. In that case another structure of the same band is taken.
- In a mixed race a family's pick skips the round before's structure.
- The distinct-draw fallback re-draws a same-band structure as often as the planned one (24 times, before 4), with the round before's structure last within its band. Another band still comes after the planned band, as on main.

**Part 3.**
- `x/d = x/d` (`x/6 = 9/6` reads off x = 9) becomes `x/6 = 3/2`: the divisor is drawn among those sharing a factor with x, and the right side is written in lowest terms. For |x| = 11, which shares none with 2 to 9, it is `x/11 = 1`.
- `(x-h)/d+b = (x-h)/d+b` becomes one number in lowest terms: `(x+2)/4-6 = -7`.
- `|(x-c)/k| = r/k` is written in lowest terms.
- A coefficient of 1 is never written out: `x`, `|x+9|`, `(x+5)`; never `1*x`, `1*|x+9|`, `1*(x+5)`.
- The worked solution of each changed form starts from the equation exactly as dealt.

**Measured with the lane's probes** (`scripts/lane-probes/` on `claude/lane-challenge-step-algebra-design`). Same structure as the round before: 200 races per row. Distinct equations: 200 draws per class (10 races of 20), averaged over 30 classes.

| Focus | Band | Same structure as the round before, 10 rounds (before → after) | 20 rounds | Longest run, 20 rounds | Distinct equations per 200 draws |
| --- | --- | --- | --- | --- | --- |
| mixed | ramp | 16.7% → 0% | 34.2% → 2.6% | 4 → 2 | 170.5 → 170 |
| mixed | foundation | 33.3% → 0% | 46.4% → 0% | 4 → 1 | 143.8 → 143.2 |
| mixed | developing | 27.8% → 0% | 31.3% → 0% | 4 → 1 | 170.5 → 170.6 |
| mixed | advanced | 33.3% → 0% | 47.4% → 7.9% | 4 → 3 | 171.1 → 170.9 |
| mixed | challenge | 16.7% → 11.1% | 43.5% → 15.8% | 4 → 4 | 170.2 → 169.9 |
| linearEquation | ramp | 0% → 0% | 31.7% → 0% | 3 → 1 | 197.7 → 196.7 |
| linearEquation | foundation | 66.7% → 0% | 84.2% → 0% | 6 → 1 | 178.5 → 169.3 |
| linearEquation | developing | 77.8% → 0% | 89.2% → 0% | 10 → 1 | 197.9 → 198.1 |
| linearEquation | advanced | 66.7% → 0% | 84% → 0% | 6 → 1 | 199.7 → 199.8 |
| linearEquation | challenge | 77.8% → 0% | 89.2% → 0% | 10 → 1 | 199.4 → 199 |
| literalEquation | ramp | 0% → 0% | 0% → 0% | 1 → 1 | 29.7 → 29.7 |
| literalEquation | foundation | 0% → 0% | 0% → 0% | 1 → 1 | 29.7 → 29.6 |
| literalEquation | developing | 0% → 0% | 0% → 0% | 1 → 1 | 29.7 → 29.7 |
| literalEquation | advanced | 0% → 0% | 0% → 0% | 1 → 1 | 29.5 → 29.6 |
| literalEquation | challenge | 0% → 0% | 0% → 0% | 1 → 1 | 29.6 → 29.6 |
| linearInequality | ramp | 22.2% → 0% | 63.2% → 5.3% | 3 → 2 | 198.7 → 198.7 |
| linearInequality | foundation | 77.8% → 0% | 89.5% → 0% | 10 → 1 | 191.2 → 191.4 |
| linearInequality | developing | 88.9% → 0% | 94.7% → 0% | 10 → 1 | 198.9 → 199 |
| linearInequality | advanced | 88.9% → 0% | 94.7% → 0% | 10 → 1 | 199.3 → 199.5 |
| linearInequality | challenge | 100% → 100% | 99.8% → 99.8% | 20 → 20 | 186.5 → 186.5 |
| absoluteValueEquation | ramp | 22.2% → 0% | 57.9% → 0% | 3 → 1 | 181.7 → 173.9 |
| absoluteValueEquation | foundation | 88.9% → 0% | 94.1% → 18.4% | 12 → 5 | 91.8 → 90.9 |
| absoluteValueEquation | developing | 77.8% → 0% | 89.5% → 0% | 10 → 1 | 190.4 → 193.2 |
| absoluteValueEquation | advanced | 88.9% → 0% | 94.7% → 0% | 10 → 1 | 184.5 → 184.4 |
| absoluteValueEquation | challenge | 88.9% → 0% | 94.7% → 0% | 19 → 1 | 173.5 → 186.6 |
| absoluteValueInequality | ramp | 22.2% → 0% | 52.6% → 10.5% | 3 → 3 | 182.5 → 174.9 |
| absoluteValueInequality | foundation | 88.9% → 0% | 94.3% → 18.4% | 12 → 5 | 91.1 → 91.7 |
| absoluteValueInequality | developing | 77.8% → 0% | 89.5% → 0% | 10 → 1 | 185 → 184 |
| absoluteValueInequality | advanced | 77.8% → 83.3% | 89.5% → 92.1% | 10 → 19 | 197.8 → 197.2 |
| absoluteValueInequality | challenge | 88.9% → 66.7% | 94.7% → 84.2% | 19 → 17 | 197.5 → 197.5 |

**What remains, and why (for the owner, with L7):**
- **A band with one structure repeats it:** linear inequalities at Challenge (100%), absolute-value equations at Challenge, absolute-value inequalities at Challenge.
- **A fixed-answer item is dealt once a race.** "No solution" and "all real numbers" have one answer each, and the existing rule (#464, B1) never deals one answer twice in a race, because the published worked solution would answer the later round.
  - So absolute-value inequalities at Advanced ({isolate_or, all_real}) deal all_real once and isolate_or after it. Its longest run went from 10 to 19 in 20 rounds: all_real now opens the race where it used to sit in the middle; the run is the same structure either way.
  - Pre-existing and not changed: **the existing distinct-draw fallback already leaves a chosen band when it runs out.** On main, a Challenge absolute-value equation race is 1 Challenge round and 9 Advanced rounds (negative_inside 9 times in a row). Now it is 1 Challenge round and the Advanced rounds alternate (negative_inside, fraction). Whether a chosen band may be left, or a fixed answer dealt twice, is the owner's L7.
- **Small structures run out.** |x| = r and |x| < r can make 8 equations each. A 20-round Foundation absolute-value race therefore still repeats (18.4% of rounds, runs up to 5, before 94% and 12). Widening those pools is part of the later slice.
- **One trade-off.** The divide structure can now make 76 distinct equations (before 176), because its divisor must share a factor with x. Linear Foundation races deal 169 distinct equations per 200 draws, before 178.5. The other structures' ranges are unchanged.
- **Literal equations.** By key, each literal structure is one equation (only its letters are renamed), so a literal race leaves its band once its few equations are used, as on main. This is the later literal slice.

**Proof.**
- `tests/platform/solverRaceVariety.test.mjs`: 7 tests, 4 red on C1's base.
  - Part 1 over every focus × difficulty × 3, 10 and 20 rounds × 12 seeds (over 5,000 pairs): every repeat is allowed only when no other structure of the band has an equation this race has not used.
  - A chosen band is never left by the planner, and its structures take turns. Literal is excluded, for the reason above.
  - The no-solution and all-reals items are reachable.
  - The plan is the seed's alone.
  - No `1*` anywhere; every changed right side is one number in lowest terms, never the divisor copied.
  - Every generated form has its worked solution, starting from the equation as dealt.
- Mutations, each red:
  - the old blocks instead of the rotation;
  - the mixed race may repeat the round before's structure;
  - `1*` written out;
  - the divide right side `x/d`;
  - the solution's old start.
  - Removing the within-band ramp helper turned nothing red: the per-round check covers it, so the helper was removed.
- `tests/platform/solverRace.test.mjs`: one shape pin (signed both-sides, multi-operation) now accepts the bare `x`. It also gained the "nonzero variable term" check its message promised: the old regex let `0*x` through (mutation `b = 0`: red now, green before).

### B1 recut: the integrator's rulings of 20 Dec (they supersede the B1 text above where it differs)

Two more commits on top of B1, the same box (d).

1. **No race opens on a trick item.** With the seeded rotation start, all_real was round 1 of 50% of the Advanced absolute-value inequality races (0% on main, where it came mid-race). Now round 1 is never a fixed-answer item ("No solution", "All real numbers") while its band has another structure. Measured over 1,000 seeds × every focus and band: no race opens on one. The exceptions are the bands that hold nothing else: absolute-value equations at Challenge and absolute-value inequalities at Challenge, at 100% on main too. The item still comes later in the race, once, as before. Absolute-value inequality Advanced, same structure as the round before: 10 rounds 83.3% → 77.8% (longest run 9 → 8); 20 rounds 92.1% → 89.5% (longest 19 → 18).
2. **Foundation divide is dealt with a whole-number right side.** It is drawn with a divisor of x (`x/6 = 3`), so there is no giveaway and no new fraction-times-whole step at Foundation. Advanced keeps its lowest-terms fraction (`(x-1)/6+6 = 23/3`), where the step is fair. |x| = 11 has no divisor in 2 to 9 and is dealt as `x/11 = 1`.
   - **Distinct divide equations:** 42. Main had 176, all giving the answer away; the first cut had 76, with 34 fractions.
   - **Inside a race:** every Foundation linear race stays fully distinct, 10/10 and 20/20, with 0 exact repeats over 1,000 races of each length (about 2.5 and 5 divide rounds per race).
   - **Across a class's 200 draws:** linear Foundation 178.5 on main, 169.3 in the first cut, 163.6 now. Mixed Foundation 143.8 → 143.1.
   - **Widening:** no larger x range is needed to stay distinct inside a race. If the owner wants more variety across races, the smallest widening is x from ±2..12 to ±2..18 at Foundation divide only. It is not built.
3. **Lowest terms throughout.** The later lines of a worked solution showed the unreduced fraction after a reduced one (`= \frac{10}{6}` after `= \frac{23}{3}`). Every fraction in the steps is now in lowest terms. The answer's check still writes the substitution out (`\frac{12}{4} = 3`), which is the check itself.

Proof: `tests/platform/solverRaceVariety.test.mjs` gains three tests (10 in all):
- no race opens on a fixed-answer item while its band has another, over every focus × difficulty × 3, 10 and 20 rounds × 40 seeds, and the item still comes later;
- Foundation linear races are 10/10 and 20/20 distinct over 200 seeds;
- every fraction in the steps is in lowest terms.

The divide case of the part-3 test now requires a whole number. Mutations, each red: the opener allowed; divide back to fractions; the unreduced step back.

### Written down for the owner (no change): the band-leaving fallback already on main

When a chosen band runs out of equations it may still deal, the distinct-draw fallback (`generateDistinctSolverRaceQuestion`, on main before this lane) takes the nearest band. A band runs out when its few structures are used, or a fixed answer is spent. The integrator's audit measured the share of rounds dealt outside the chosen band at 10 rounds:

| Focus and band | Rounds outside the chosen band |
| --- | --- |
| Literal equations | 60–90% |
| Absolute-value equation, Challenge | 90–95% |
| Absolute-value inequality, Challenge | 90–95% |
| Mixed, Challenge | 30% |
| Every other focus and band | 0% |

The lane changes none of this; within the borrowed band the rounds now take turns. Three ways the owner could choose (question L7):
- **(a) Fewer rounds when a band is thin.** The setup screen offers at most as many rounds as the band can deal; this tells the teacher before the race.
- **(b) Repeat a structure with fresh numbers when its answers allow.** Keep the band and deal its one structure again. For "No solution" or "All real numbers" this means relaxing the one-answer-a-race rule (#464 B1) for those two answers, whose worked solution does not answer a different equation.
- **(c) More structures in those bands.** Author new Challenge structures, and literal equations with numbers (the later literal slice); the band then rarely runs out.

### B1 recut 2: Foundation divide never deals ±1 (the integrator's ruling of 20 Dec)

The whole-number divide of the first recut took a divisor of x, falling back to d = |x|. It dealt `x/d = ±1` in 60% of rounds, and in every round where |x| is 2, 3, 5, 7 or 11. That prints the answer as the divisor, the same read-off the ruling removed. Now the divisor and the quotient are drawn: d in 2..9, k in ±2..9, x = d·k, and the right side is k (`x/6 = 3`, `x/9 = -7`). Box d, 2 hunks.

- **Distinct Foundation divide equations:** 128 (first recut 42; first cut 76; main 176, all giving the answer away). The right side is never ±1 (0 of 20,000 draws).
- **Inside a race:** Foundation linear races stay 10/10 and 20/20 distinct, with 0 exact repeats over 1,000 races. A 20-round mixed Foundation race stays 20/20 distinct. No round leaves Foundation.
- **The range of x.** |x| now reaches 81 (`x/9 = 9`), larger than the ±2..12 every other structure draws. No document states a cap on x for Foundation or for Solver Race. ±2..12 is the generator's one shared draw (`draw.signed(2, 12)`), not a stated Foundation rule, so the ruling's range is built as given. Keeping within ±12 would need d in 2..6: 24 equations, still never ±1, races still 10/10 and 20/20 distinct (measured, not built). That is the alternative if the owner wants ±12 kept.
- **Proof.** The part-3 test pins "the right side is never ±1". Putting the first recut's draw back turns it red.

## SOLVER-RACE-DEPTH: the thin levels get more equations (the owner's Q63)

Box d, on the lanes lead's ruling: the owner decided the fix in Q63 (16:03 UTC on 20 Dec). Live Challenge's borrowing from a neighbouring level stays as it is; its cause, a level with too few equations, is fixed. Q64 stands: Foundation right sides are whole numbers. Base: #857's head `9c0d950c4ab4` (A1 + C1 + B1).

**Files changed:**
- `functions/shared/solverRace.mjs`;
- `functions/shared/solverRaceSolutions.mjs`;
- `tests/platform/solverRace.test.mjs` (two pins, below);
- `tests/platform/solverRaceDepth.test.mjs` (new);
- ledger records and these notes.

Nothing under `functions/shared/serverGrading`, `functions/gradingFunctions.js` or `src/platform/grading`, and no grader component. The literal grader is unchanged: it reads every numbered form (proof below). No switch, no server function, nothing in the first load.

**What is added, and why each is its level** (the repository's own TEKS mapping, `functions/shared/texasStandards.mjs`):
- **Literal equations, every level: numbered forms** (A.12E, "solve mathematical and scientific formulas and literal equations for a specified variable"). Each literal structure is also dealt with one parameter a whole number 2..9, never 0 or 1. The letter form stays, each form is equally likely, y always stays, and the equation is still solved for x treating the other letters as numbers.
  - **Foundation:** `y = x + 7`, `y = x − 4`, `y = 4x`, `y = x/3`. These are one inverse operation on a formula with one other letter, as the level's letter forms are. They are not Developing, which needs two operations.
  - **Developing:** `y = 3x + b`, `y = ax + 5`, `y = 3(x + b)`, `y = a(x + 5)`. These are two inverse operations with at most two letters besides x, the same as the level's letter forms. They are not Advanced, which adds a negative coefficient on x or a formula with three letters.
  - **Advanced:**
    - `y = 9 − x`, `y = b − 4x` and `y = 9 − ax`: a negative coefficient on x, this level's skill;
    - `P = 12 + 2W`: the perimeter formula with the known side a number, folded as the round deals it.
    - None of these is Challenge, which clears a fraction first.
  - **Challenge:** `y = (3x − b)/c`, `y = (ax − 5)/c`, `y = (ax − b)/4` and `y = (4x − 5)/c`. Each clears a denominator, then two inverse operations; the last has two numbers and still two letters. That is the level's fraction-group skill, the top of the family.
- **Linear inequalities, Challenge: `distributed_flip`,** `a(x − h) + b op cx + d` with c > a (A.5B, "solve linear inequalities in one variable, including distribution and variables on both sides"). It needs distribution, x on both sides and a division by a negative with the flip: three ideas in one, against Advanced's two (x on both sides, or a compound). It is built from the answer x and the drawn numbers: d is whatever keeps x the boundary, and c > a is drawn as c = a + (1..4). So the coefficients never cancel and the answer is always one ray: never all reals, never the empty set, with no rejection sampling. Integers only.

**Left out, by the TEKS mapping (the lanes lead's condition 3).** The repository maps "solve absolute value linear equations" and "solve absolute value linear inequalities" to Algebra II (A2.6E, A2.6F). The planned Challenge additions `a|bx − c| + d = e`, `−a|x − c| + d = e`, `a|bx − c| + d ≤ e` and `−a|x − c| + d < e` are therefore not built.
- The absolute-value equation and inequality Challenge levels still hold one structure each, with one answer ("no solution"). They deal **one equation a race** and borrow from round 2, as before. Borrowing covers the rest, as Q63 keeps it.
- So a mixed Challenge race still borrows, for its absolute-value rounds only (a test holds that).
- For the owner, not acted on: every absolute-value structure in Solver Race is Algebra II content by that same mapping. The families predate this lane.

**Measured** (`planSolverRace`, 400 seeds per row, a single focus at a fixed level; "borrow" = a round dealt outside the chosen level; distinct equations by key, the way a race counts them):

| Focus | Level | Distinct equations (before → after) | Races that borrow, 10 rounds | First borrowed round, 10 | Races that borrow, 20 rounds | First borrowed round, 20 |
| --- | --- | --- | --- | --- | --- | --- |
| linearEquation | foundation | 788 → 788 | 0% → 0% | — → — | 0% → 0% | — → — |
| linearEquation | developing | 7584 → 7584 | 0% → 0% | — → — | 0% → 0% | — → — |
| linearEquation | advanced | 14341 → 14341 | 0% → 0% | — → — | 0% → 0% | — → — |
| linearEquation | challenge | 10089 → 10089 | 0% → 0% | — → — | 0% → 0% | — → — |
| literalEquation | foundation | 4 → 36 | 100% → 0% | round 5 → — | 100% → 0% | round 5 → — |
| literalEquation | developing | 2 → 34 | 100% → 0% | round 3 → — | 100% → 0% | round 3 → — |
| literalEquation | advanced | 3 → 35 | 100% → 0% | round 4 → — | 100% → 0% | round 4 → — |
| literalEquation | challenge | 1 → 89 | 100% → 0% | round 2 → — | 100% → 0% | round 2 → — |
| linearInequality | foundation | 2102 → 2102 | 0% → 0% | — → — | 0% → 0% | — → — |
| linearInequality | developing | 6501 → 6501 | 0% → 0% | — → — | 0% → 0% | — → — |
| linearInequality | advanced | 7108 → 7108 | 0% → 0% | — → — | 0% → 0% | — → — |
| linearInequality | challenge | 1423 → 5393 | 0% → 0% | — → — | 3.8% → 0% | round 19 → — |
| absoluteValueEquation | foundation | 152 → 152 | 0% → 0% | — → — | 0% → 0% | — → — |
| absoluteValueEquation | developing | 4204 → 4204 | 0% → 0% | — → — | 0% → 0% | — → — |
| absoluteValueEquation | advanced | 1148 → 1148 | 0% → 0% | — → — | 0% → 0% | — → — |
| absoluteValueEquation | challenge | 2145 → 2145 | 100% → 100% | round 2 → round 2 | 100% → 100% | round 2 → round 2 |
| absoluteValueInequality | foundation | 152 → 152 | 0% → 0% | — → — | 0% → 0% | — → — |
| absoluteValueInequality | developing | 3772 → 3772 | 0% → 0% | — → — | 0% → 0% | — → — |
| absoluteValueInequality | advanced | 3198 → 3198 | 0% → 0% | — → — | 0% → 0% | — → — |
| absoluteValueInequality | challenge | 576 → 576 | 100% → 100% | round 2 → round 2 | 100% → 100% | round 2 → round 2 |
| mixed | foundation | — | 0% → 0% | — | 0% → 0% | — |
| mixed | developing | — | 0% → 0% | — | 100% → 0% | — |
| mixed | advanced | — | 0% → 0% | — | 100% → 0% | — |
| mixed | challenge | — | 100% → 100% | — | 100% → 100% | — |

An absolute-value Challenge level's "distinct equations" (2,145 and 576) are equations, but each has the one answer "no solution", and a race deals one answer once. So these levels give one round a race.

**Literal numbered forms read by the unchanged grader** (the lanes lead's condition 1), in `solverRaceDepth.test.mjs`. Each answer was sent as the equation workspace sends it (LaTeX). Every equivalent spelling below is credited by the server, and the round screen calls the board solved and correct:

| Form | Credited | Refused (sign or order flipped) |
| --- | --- | --- |
| `y = 3x + b` | `x = (y − b)/3`, `x = (y-b)/3`, `x = y/3 − b/3`, `x = (1/3)(y − b)` | `x = (b − y)/3`, `x = (y + b)/3` |
| `y = ax + 5` | `(y − 5)/a`, `y/a − 5/a` | `(5 − y)/a` |
| `y = 3(x + b)` | `y/3 − b`, `(y − 3b)/3` | `b − y/3` |
| `y = 9 − x` | `x = 9 − y`, `x = −y + 9` | `x = y − 9` |
| `y = b − 4x` | `(b − y)/4`, `b/4 − y/4` | `(y − b)/4` |
| `P = 12 + 2W` | `W = (P − 12)/2`, `W = (P − 2·6)/2`, `W = P/2 − 6` | `(12 − P)/2` |
| `y = x + 7` | `y − 7`, `−7 + y` | `7 − y` |
| `y = x − 4` | `y + 4`, `4 + y` | `y − 4` |
| `y = 4x` | `y/4`, `(1/4)y` | `4/y` |
| `y = x/3` | `3y`, `y·3` | `y/3` |
| `y = (3x − b)/c` | `(cy + b)/3`, `(yc + b)/3`, `cy/3 + b/3` | `(cy − b)/3` |
| `y = (4x − 5)/c` | `(cy + 5)/4`, `cy/4 + 5/4` | `(cy − 5)/4` |

No equivalent spelling tried was refused.

**The verification run** (the lanes lead's condition 5; `solverRaceDepth.test.mjs`, "every dealt question", run at `SOLVER_RACE_VERIFY_SEEDS=300`): 49 structures × 300 seeds = **14,700 questions, 0 problems**. The suite runs it at 40 seeds. For each dealt question it checks:
- issuable (`buildPublicToolPayload`);
- its own answer, sent as its workspace sends it, credited by the server;
- the answer satisfies the dealt relation (numeric: the same truth set on a grid of 361 points; literal: the dealt equation holds at the answer for sampled letters and fails beside it);
- every fraction in the equation and in the worked steps in lowest terms;
- the worked solution starts from the equation as dealt, every step holds at the answer (numeric: the same truth set; literal: each step holds at the answer for sampled letters), and the last line is the answer.

**Tests and mutations.** `tests/platform/solverRaceDepth.test.mjs` has 5 tests:
- every focus and level fills 10- and 20-round races from its own level, except the two absolute-value Challenge levels;
- mixed Foundation, Developing and Advanced races fill from their level, and a mixed Challenge race borrows only for its absolute-value rounds;
- each literal level and linear inequalities at Challenge deal at least 20 distinct equations;
- the spelling table above;
- the verification run;
- the new Challenge inequality always flips to one ray.

Each mutation below is red:

| Mutation | Red |
| --- | --- |
| a wrong worked step | the verification |
| a wrong numbered answer | the verification |
| the flip forgotten | the verification |
| no numbered forms | the borrowing and count tests |
| a solution start that is not the dealt equation | the verification |

**Two pins in `solverRace.test.mjs`, behaviour kept:**
- The catalogue counts now hold `linearInequality: 9` (a field the slice adds, with a comment).
- The swap test's "every literal equation of this match is taken" now takes every draw over 2,000 seeds per structure, not one: the numbered forms mean one draw per structure no longer exhausts the literal pool. The test still reaches the last resort it exists for.

**B1's rules kept and re-run** (`solverRaceVariety.test.mjs`, 10 of 10):
- no fixed-answer opener while the band has another structure;
- never the same structure twice in a row while the band has another usable;
- steps in lowest terms;
- whole-number Foundation right sides.

### SOLVER-RACE-DEPTH, audit delta: the default ramp keeps its shape

The lanes lead's audit ruled on one side effect. A focused ramp walks the family's catalogue in order (`planSolverRace` → `compressedSequence`). Adding `distributed_flip` therefore also added a Challenge ramp round and reshaped the default linear-inequality race:
- 10 rounds: `FFFFDDAAAC` became `FFFDDDAACC`;
- 20 rounds: `FFFFFFFDDDDDDAAAAACC` became `FFFFFFDDDDDAAAAACCCC`.

The owner did not ask for that.

**Box d, two hunks in `solverRace.mjs`:**
- `rampSequence` and `RAMP_JOINS_BAND_ROUNDS`, which the ledger merges with B1's `bandRotation` hunk;
- the ramp call in `planSolverRace`.

**Why this fix, the smallest one.** The ramp walks the catalogue without the structures in `RAMP_JOINS_BAND_ROUNDS` (only `distributed_flip`), so every band sequence is the one 9c0d950c dealt. The rounds of a band holding such a structure (linear inequality Challenge) are then dealt in turn, from a seeded start, from all of that band's structures:
- the new inequality appears only in Challenge rounds, about half the 10-round ramps and every 20-round ramp;
- every other band's rounds are unchanged byte for byte (400 seeds; the linear-inequality differences are only in Challenge rounds);
- every other focus deals exactly what it dealt (400 of 400 races byte-identical for linear equations and both absolute-value families);
- no focus is built from band quotas, so no other focus could move.

**The literal ramp.** The numbered forms are drawn inside each structure, not added to the catalogue, so the walk is the same and so is the band asked for each round:
- 10 rounds: `FFFFDDAAAC`;
- 20 rounds: `FFFFFFFFDDDDAAAAAACC`.

On 9c0d950c the 20-round literal ramp ran out from round 5 and borrowed, dealing `FFFFDDAAACDDAAAAAACA` in 100% of races. It now deals the sequence it asks for, with 0% borrowing, which is Q63's fix. The new forms appear only inside their own structure's rounds.

**Test (`solverRaceDepth.test.mjs`).** For every focus at 10 and 20 rounds, over 60 seeds, it pins the band sequence from 9c0d950c, dealt as asked. The two absolute-value 20-round ramps are the exceptions: they still borrow Advanced on the last round, exactly as on 9c0d950c. The test also requires the new inequality only in Challenge rounds, in at least 20 of 60 ramps. Mutations, each red:
- the ramp walking the whole catalogue again (`linearInequality, 10 rounds`: `FFFDDDAACC` dealt, `FFFFDDAAAC` expected);
- the new structure never taking its turn (`dealt in 0/60 ramps`).

**The mid-stack commit.** `743a501f` leaves `solverRaceDepth.test.mjs` unparseable, and `72f09fb7` repairs it. History is kept (no rebase), so do not bisect into `743a501f`.

### SOLVER-RACE-DEPTH, recut on main 32db7857: two records regenerated

On #857's head the ledger merged `rampSequence` with B1's `bandRotation` into one hunk (`+490,45`) and boxed the ramp call as `+547,3`. With #857 on main, `bandRotation` is the base's, so the diff splits differently. `--write-pending --prune` dropped those two records and wrote two new ones, each boxed d with the same reason as above:
- `+511,23`: `RAMP_JOINS_BAND_ROUNDS` and `rampSequence`;
- `+548`: the ramp call in `planSolverRace`.

No code changed. In the recut, the mid-stack commit is `02331828` (it was `743a501f`), repaired by `a045bbb3`.

## SOLVER-RACE-AV-LABEL: the absolute-value focuses labelled Algebra II (the owner's Q82)

The owner's answer: the absolute-value focuses stay available and are labelled Algebra II, and no new absolute-value equations go into Algebra I levels. The lanes lead gave the go with rulings at 20:01 UTC on 2026-12-20. Every hunk is box d: display text only, with no switch, no server function change and no stored field.

**Where the course comes from.** `functions/shared/solverRaceCourse.mjs` (new) names each family's TEKS expectation:

| Family | TEKS |
| --- | --- |
| linearEquation | A.5A |
| literalEquation | A.12E |
| linearInequality | A.5B |
| absoluteValueEquation | A2.6E |
| absoluteValueInequality | A2.6F |

The course and its name come only from `texasStandards.mjs` (`getTexasStandard`, `getTexasCourse`); there is no second list of courses.
- **Who imports it:** only the teacher-side files, all in the lazy teacher screen: the launch screen, the projector, the dry run and the class memory card. It is never imported into `solverRace.mjs`, which the student shell reaches.
- **What it imports:** nothing of the first load that the teacher chunk did not already share.

**Why the class memory label table is untouched (the first cut changed it).** `liveChallengeClassMemory.mjs` is on the first load, through `liveChallengeService.js`.
- The first cut added the suffix to its `SOLVER_RACE_FOCUS_LABEL`. The housekeeping lane's exact compare showed +55 bytes raw on `studentHome` and `teacherHome` (`liveChallengeService` +41, `studentScreenPrefetch` +42).
- Importing that module from the new one split it into its own chunk and changed the first-load preload lists.

So the card adds the course itself, through `solverRaceMemoryDetail(memory, classMemoryDetail(memory))`. The family names it uses are tested equal to the card table's.

**What a teacher sees.**
- **The launch screen's focus picker.** The two absolute-value options sit under an `<optgroup label="Algebra II">`. Their own text is unchanged, so the existing test in `liveChallengeClassMemory.test.mjs`, which holds the picker to the card's names, passes unchanged. No option is hidden or disabled.
- **The line under the picker.** The heading is out of sight once the list closes, so:
  - a chosen absolute-value focus gets "Absolute Value Equations: Algebra II (TEKS A2.6E)." (or Inequalities, A2.6F);
  - Mixed gets the Algebra II rounds from `solverRaceFamilyPlan` for the chosen count: at 10 rounds, "Mixed includes Absolute Value Equations and Absolute Value Inequalities (Algebra II): the last 4 of 10 rounds."; at 20 rounds, the last 8;
  - a 3-round mixed race, which deals no absolute-value round, gets no line, and neither do the Algebra I focuses.
- **The projector.** An absolute-value round's family label gets " · Algebra II". The round's own family comes first, so a mixed race labels only its absolute-value rounds.
- **The class memory card.** "Absolute Value Equations · Algebra II · 7 rounds solved per student".
- **The dry run.** The family's label (with its course) replaces the raw id it printed.

**Server neutral.**
- `node scripts/functions-manifest.mjs --compare 4e20a6f3` reports 272 functions on each side, every definition identical.
- No `functions/` file is changed except the new module, which no server file imports.
- For 1,440 rooms (6 focuses × 5 difficulties × 6 round counts × 8 seeds), the room's mode config, its planned questions, their public payloads and the class memory written after it hash to the same value on both trees (`d96d1a37…`).

**Mixed, today.** `solverRaceFamilyPlan` gives each family an equal, contiguous share, so an Algebra I class choosing "Mixed Solver Race" gets 2 rounds in 5 from Algebra II, at the end. The line under the picker now says so. Nothing beyond the label is built; the owner's two options are in the lane's status file.

**Tests (`solverRaceCourse.test.mjs`, 5).** Fourteen mutations, each red:
- a TEKS code changed (`A2.6E` → `A.6E`);
- the suffix never given;
- one absolute-value option outside the group;
- the group's heading not the mapping's ("Algebra 2");
- an option `disabled`;
- no line for a chosen absolute-value focus;
- the line never shown;
- the projector without the focus fallback;
- the projector reading the room's focus before the round's family;
- the hint from a plan one round short;
- the card without the label;
- the card label on another game's card;
- the card not using the helper;
- the dry run printing the raw id.
