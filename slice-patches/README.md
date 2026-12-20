# Answer-checker survey: slice patches

These patches carry the owner's decisions Q30a to Q30e on `docs/plans/2026-12-19-answer-checker-survey.md`.

Each patch is cut alone on `main`. Applied to its base with `git apply --binary`, it gives exactly the tree in its row; that was checked with a separate index.

| Patch | Base | Commit (work branch head) | Tree | sha256 of the patch |
| --- | --- | --- | --- | --- |
| `CHECKER-FIXES.patch` (Q30a, Q30b, Q30e) | `870565b4e` (main) | `d18f17100` | `a98540002` | `42a9144f328a2293a40a0880f188196a525003f7bdce28ead92ceb2c741c82d1` |
| `QUESTION-FIXES.patch` (Q30c and part of Q30d) | `0d9823305` (main) | `8c9bb09a7` | `83d197b23` | `dd38ca73a29060ba29f498489286d696d1368fc9b06f36be1dcc1d4ae8637a6f` |

## CHECKER-FIXES.patch

21 files: 451 lines added, 22 removed. It is grading code, four new tests, and the switch-ledger records and notes.

### What it changes

- **(a) Q30a.** One trailing full stop after a typed answer is ignored.
  - `typedEntryGuard.mjs` has a new helper, `withoutTrailingFullStop`. It drops exactly one `.` after any trailing spaces. It leaves the entry as typed when the `.` follows another `.`, and when a key itself ends with `.`.
    - So `3.` is 3 and `0.` is 0.
    - `3.5`, `.5`, `3..` and `3.x` are read as typed: a decimal point is never eaten. No other trailing character is forgiven.
  - There is no single function every typed route shares. The nearest common place is the guard module that screen and server both load. So the helper is applied where each typed route begins:
    - `mathPath.js` `valuesEquivalent`, which covers every Path, Test Cycle and Live Challenge comparison;
    - `answerEquivalence.mjs` `sameValue`;
    - `answerUtils.mjs` `matchesFieldAnswer`;
    - in `ordinaryResponseGrading.mjs`, the fraction, ordered-pair and system graders;
    - `numericSetCredit.mjs`.
  - Two insertions I first made, in the literal and table graders, were removed. Their only route is through `sameValue`, so no test could catch them.
- **(b) Q30b.** In `sameValue`, an inequality that contains an absolute value and has exactly one relation is read again with its sides swapped and its relation reversed, through every comparison. So it is right exactly where the unswapped one is:
  - in each spelling: `|…|`, `\left|…\right|`, `\left\vert…\right\vert`, `\lvert…\rvert` and `abs()`;
  - with `≥`, `>=` and `\geq`.

  A wrong direction, or strict for non-strict, is still refused.
- **(c) Q30e, lines.** `pathGraphingGrading.mjs` gets a new rule.
  - **Why `(-2,-4),(7,-5)` passed for y = −4.** The Path grader checked the student's line alone: 0.12 on the slope and 0.24 on the intercept. That line has slope −1/9 and intercept −4.22, both inside.
  - **The rule now.** When the key line passes through two grid points in the window, both plotted points must be ON it. This is the same reachability test the lesson grader uses (`targetReachableOnGrid`). "On" means to 1e-6, which only absorbs floating point.
    - The tolerance is not 0.12 because, on a fractional slope, a grid point can be 0.1 from the line without being on it: (−4, 2.5) for 3x + 5y = 0 passed at 0.12.
    - A line that no two grid points lie on keeps the old line comparison, so it still has a right answer.
  - **Why this is safe.** Points snap to the grid, so a right point is exactly on the key line. The private definition now carries the public `snapStep` and `graphBounds` when the question has them.
  - **Survey result.** Every Path Graphing question was checked against every placeable pair that has one key point. Every variant now gives 0 wrong pairs accepted and 0 right pairs refused. On main, 4 questions accepted wrong pairs.
- **(d) Q30e, typed numbers.** `pathToolContracts.mjs` compares a typed Function Investigation analysis answer (slope, axis, intercept, domain, range) at 1e-6 (`TYPED_ANALYSIS_TOLERANCE`), not at the 0.28 plotting tolerance.
  - `4`, `4.0` and `8/2` are right; 0.25 off is wrong.
  - None of the 70 typed analysis parts in the bank asks for an estimate or authors its own tolerance.
- **(e) Not changed.** The plotted-point tolerance (the 13 point tasks) and anything in Q30f.

### Proofs

- **Tests.** Four new files are red on main and green with the patch:
  - `trailingFullStop.test.mjs`
  - `absoluteValueInequalitySidesSwapped.test.mjs`
  - `pathGraphingPointsOnLine.test.mjs`
  - `pathTypedAnalysisExact.test.mjs`

  Every insertion point was mutated on its own (14 mutations), and each mutation turns a test red.
- **The survey, before and after.** `scripts/survey-answer-checker.mjs` was run on main and on the patch: 22,853 answers each. Exactly 5,525 answers changed verdict, all of them intended. The full list is in `CHECKER-FIXES-verdict-changes.jsonl`.

  | Answer | Change | Answers | Questions |
  | --- | --- | --: | --: |
  | One trailing full stop | refused → accepted | 5,198 | 835: exactly the survey's B2 set |
  | 0.25 off, typed in a graph question | accepted → refused | 300 | 24: exactly the survey's typed-number set |
  | Absolute-value inequality, sides swapped | refused → accepted | 15 | 3 (A2.6F) |
  | All placeable point pairs, Graphing | wrong pairs accepted → 0 | 12 rows | 4 (A.2G horizontal; A.3C slope-intercept, point-slope, standard form) |

  No other verdict changed. I fixed one artifact in the survey itself: its on-line check for a Graphing pair used 1e-9 against a slope the key stores rounded to 8 places. It now uses 1e-6, and both "before" and "after" were run with the fixed survey.
- **The browser and the server agree.**
  - The lesson routes share one grader (`gradeMultiAnswerResponse` on the screen, `gradeServerResponse` on the server). The tests for (a) and (b) check both.
  - On the Path the key is not on the device, so the server alone gives the verdict.
  - `npm run audit:grading-parity` gives the same summary on main and with the patch: 0 unlisted wrong verdicts, 0 disagreements. Only the run time differs.
- **Answer acceptance.** `npm run audit:answer-acceptance` passes: 29,789 known-correct variants, 0 false negatives.
- **Grader fuzz.** I ran `node scripts/fuzz-graders.mjs --seed 2026-12-19 --count 3000 --max-length 1000 --budget-minutes 2` on main and on the patch.
  - Both give the same 7 finding signatures, with the same single "new" finding.
  - That finding is already on main: the typed field `\frac72+\` on `mm_A2_7A_v2_multiply-general-components`. It is reported here; this patch does not touch it.
  - So the known findings are not widened.
- **Stored grades are never re-graded.** No automatic path re-runs these graders over a stored, graded answer.
  - **Teacher callables:**
    - `assignmentContentTrackerMigration.js:166-212` re-marks only fields whose accepted answers or tolerance a teacher's content change widened, and only upward (`:185`).
    - Its callers are `commitAssignmentContentUpgrade` and `commitTeacherQuestionRepair`, both teacher callables.
  - **Regrade:**
    - No classroom regrade callable or trigger exists.
    - `inspectStudentResponse` only replays and writes nothing.
    - `apply-upward-regrade.mjs` is an operator script, a dry run unless `--apply`.
  - **Schedulers.** Two schedulers do run the graders, but only on answers that were never graded:
    - `finalizeStudentResponseCheckpoints` handles active, never-submitted checkpoints only (`responseCheckpointFinalizer.mjs:231`), and skips one whose attempts moved.
    - `finalizeAbandonedSecureExams` handles open items with no response only (`secureExamItems.js:473`).

    So an answer saved before the deploy but finalized after it is marked by the new rules. Nothing already graded is touched.
- **Switch ledger.** All 28 hunks are box (d), a fix. The reasons are in `docs/plans/switch-ledger/notes/answer-checker-survey.md`, and `npm run ledger:switches` passes.

### Gates

All were run on `d18f17100`, with nothing but the patch in the tree. All green.

- `npm run lint`
- `npm run build` and `npm run build:firebase` (neither writes a tracked file)
- `node scripts/check-first-load-budget.mjs --report`: within baseline, and the baseline was not touched
- `npm run test:platform`, four shards two at a time: 5,200/5,200, 5,403/5,403, 5,629/5,629 and 5,342/5,344 passed, 0 failed
- `npm run audit:answer-acceptance` and `npm run audit:grading-parity`
- Emulator suites, one at a time:
  - `test:grade-authority` 14/14
  - `test:callable-boundaries:emulator` 80/80
  - `test:challenge-finish` 664/664

## QUESTION-FIXES.patch

25 files: 124 lines added, 71 removed. It is content only: question sources, the seeds and lessons built from them, the Path release identity, and the switch-ledger records and notes. No grader and no other code changes.

### What it changes

**Q30c: the five questions where another letter was refused.** Each prompt now names its letter. The change is made in each question's source (`drafts/`, `drafts/fidelity-v2/`) and in both seed copies.

| Question | Before | After |
| --- | --- | --- |
| grade 7 `mm_gen_7_7_10A_at-least-inequality` | "… Write the inequality." | "… Write the inequality for items $x$." |
| grade 8 `mm_gen_8_8_8A_two-plans-equation` | "… Write an equation for equal cost." | "… Let $x$ be the number of uses. Write an equation for equal cost." |
| grade 8 `mm_gen_8_8_8A_table-model` | "… write an equation whose solution is …" | "… write an equation in $x$ whose solution is …" |
| Algebra I `mm_A_6C_v2_leading-coefficient-from-zeros` (variant 2) | "A quadratic has zeros …" | "A quadratic in $x$ has zeros …" |
| Algebra I `mm_A_7B_v2_factor-from-zeros` (variant 2) | "A monic quadratic has zeros …" | "A monic quadratic in $x$ has zeros …" |

Naming the letter spoils none of them, so no `accepted[]` with another letter was needed.

**Q30d: the eight expression and function questions.** Five are fixed; three are left as on `main` for a decision.

| Question | Before | After |
| --- | --- | --- |
| Algebra I `mm_A_11B_v2_product-integral-powers` | "Simplify $x^a\cdot x^b$ completely": an expression box that took the prompt itself | "… and write it as $x^n$. What is $n$?": a number box. `familyVersion` 3 → 4. |
| lesson `m4t1l1-cw-3` and Honors `m4t1l1h-cw-3`, box (a) "as a power of 9" | an expression box that took `729`, `9^5/9^2` and `3^6` | a choice: 9^3, 9^7, 9^10 or 1^3. Built by `l1Exponents.mjs`. |
| lesson `a2r2-wu-2` "8x − 4x + 7x =" | an expression box that took the prompt itself and the half-done `4x+7x` | a number box for the coefficient. Built by `l2RadicalOperations.mjs`. |
| lesson `rfh-cw-11` "f(x) =" | the box took only the fully factored form | `acceptedAnswers` takes the three partly factored forms, `(2x+4)(x-1)(x-4)`, `(x+2)(2x-2)(x-4)` and `(x+2)(x-1)(2x-8)`, with or without "f(x) =" |
| Algebra II `mm_A2_7A_v2_add-components-standard-form` and `subtract-pure-imaginary-edge` | **not changed** | see "Left for a decision" |
| lesson `m4t1l1-pr-7` "as a fraction" | **not changed** | see "Left for a decision" |

Each changed question keeps its standard, DOK, difficulty and intent.

### Left for a decision: content alone cannot fix these without loosening a test or losing a behaviour

1. **A2.7A, two families.** `tests/platform/algebra2FidelityV2Staged.test.mjs` ("A2.7A securely adds subtracts and multiplies complex numbers…") requires every A2.7A family to ask for the final complex number in a typed box, and to accept its terms in either order.
   - Removing the box, or making it a choice, breaks that, and I did not change the test.
   - The prompt's own sum is still accepted there.
   - The fix belongs in the checker: a "simplified" or standard-form rule for complex numbers.
2. **`m4t1l1-pr-7`.** A number box for the denominator removes the Honors twin's only evidence of multiple representations: a table plus a symbolic box (`src/platform/rigor/courseRigor.js` `representationKinds`). Its Honors contract test then fails.
   - `0.04` is still accepted.
   - There is no fraction form rule; adding one would be a checker change.
3. **`rfh-cw-11`, the expanded cubic.** It is still refused.
   - Pre-Flight refuses an accepted answer that is not a product in a `factoredForm` box.
   - Without `factoredForm`, "f(x) = …" is no longer read in that box (`graderNamedExpressionPrefix.test.mjs`).
   - This is a checker finding: the named-expression prefix is read only by the `factoredForm` comparison.

### Proofs

- **Survey rows after the patch** (`scripts/survey-answer-checker.mjs`, run on the patch).
  - The five Q30c questions and the five fixed Q30d questions have no B1 or B5 finding.
  - A.11B now has no typed math box.
  - Three Q30f rows remain on three of them: 7.10A's solved inequality (B4), and two rearranged equations (B6). Q30f is left as decided.
  - A2.7A ×2, pr-7 and the expanded cubic still show their B5 finding, as described above.
- **`rfh-cw-11` on screen and on the server.**
  - Right: `2(x+2)(x-1)(x-4)` in any factor order, and the three partly factored forms (also after "f(x) =").
  - Still wrong: `(x+2)(x-1)(x-4)`, `2x^3-6x^2-12x+17` and `(2x+4)(2x-2)(x-4)`.

### Gates

All were run on `8c9bb09a7`. All green.

- `npm run test:platform`, four shards two at a time: 5,319/5,321, 5,435/5,435, 5,467/5,467 and 5,339/5,339 passed, 0 failed.
- The CI jobs this diff runs that need no browser, run locally:
  - "Tool tests, audits, builds and lint". This includes `release:path:verify`, the Algebra seed parity check, the release-authority and Challenge audits, `validate:authoring-v5`, the authoring-boundary and legacy-source audits, answer acceptance, both builds, the first-load budget and lint.
  - The switch ledger, the Algebra I Fidelity V2 certification, and the answer-acceptance audit.
- `node scripts/check-family-version-bumps.mjs --base origin/main`: A.11B moved to version 4.
- The Path release (`npm run release:path:build`) and the lesson builders were re-run, and their outputs are committed.

### Not run

- The browser workflows this diff would trigger: 84 CI jobs in all, including every-question renders, accessibility and journeys.
- `scripts/build-path-bank.mjs` for grades 6 to 8. It refuses to write on `main` too (candidate standards 7.3A and 8.8C), so those seeds were edited as their drafts are. The draft and seed documents differ for the same 12 documents per course as they do on `main`.
