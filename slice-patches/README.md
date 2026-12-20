# Answer-checker survey: slice patches

These patches carry the owner's decisions Q30a to Q30e on `docs/plans/2026-12-19-answer-checker-survey.md`.

Each patch is cut alone on `main`. Applied to its base with `git apply --binary`, it gives exactly the tree in its row; that was checked with a separate index.

| Patch | Base | Commit (work branch head) | Tree | sha256 of the patch |
| --- | --- | --- | --- | --- |
| `CHECKER-FIXES.patch` (Q30a, Q30b, Q30e), **third cut**, on `main` after #848 | `48dc73cc1` (main) | `4eb095344` | `5a958a5ae` | `06f41fd368110d7fcdc00c93ed969a0d121dedf5e4342b673bc5a98552a2cf3e` |
| `QUESTION-FIXES.patch` (Q30c and part of Q30d), unchanged | `0d9823305`; also applies cleanly on `48dc73cc1` | `8c9bb09a7` | `83d197b23` on `0d9823305`; `15dedf5d5` on `48dc73cc1` | `dd38ca73a29060ba29f498489286d696d1368fc9b06f36be1dcc1d4ae8637a6f` |

## CHECKER-FIXES.patch, third cut (after #848)

25 files: 570 lines added, 29 removed. Work branch `work/checker-fixes-3`. The second cut (`0d9823305`, `1187ef892`, tree `ddd9b2c81`, sha256 `a3e1a433…`) is replaced.

- **The code is byte for byte the second cut's.** The five code commits are cherry-picked. The lines they add and remove under `functions/` and `src/` are identical. Every changed file is identical to the second cut's except `typedEntryGuard.mjs`, which differs only by #848's own line.
- **The tests are the same, plus four cases.** `trailingFullStop.test.mjs` gains one test with four cases where #848 and this patch meet: `3.\`, `3\.`, `12+\.` and 241 characters ending `+0\.`. None is accepted. The other three test files are byte for byte the second cut's.
- **The ledger.** The tool wrote the same 35 hunks again, with the same keys, all box (d). Both #848 and this patch keep records in `docs/plans/switch-ledger/functions/shared/typedEntryGuard.mjs.json`, so the tool adds this patch's two records to #848's file, and #848's record is left untouched. The tool also notes that #848's record "is the merge base's, to move to `on-main/`". The check passes; moving that record is not this patch's to do. The notes have a section on this cut.
- **QUESTION-FIXES** applies cleanly on `48dc73cc1` with `git apply --binary`. It gives tree `15dedf5d5`, which is `83d197b23` plus #848's change. #848's four files do not overlap the patch's.

### Proofs, third cut

- **Survey before and after.** Run on `main` `48dc73cc1` and on `4eb095344`: the changed set is the same 5,525 answers, identical row for row to `CHECKER-FIXES-verdict-changes.jsonl`. No other verdict changed.
- **Gates on `4eb095344`.** All green:
  - lint;
  - `build` and `build:firebase` (neither writes a tracked file);
  - the first-load budget, within baseline;
  - `npm run test:platform`, four shards two at a time: 5,201, 5,406, 5,630 and 5,342 passed, 0 failed;
  - `audit:answer-acceptance`: 0 false negatives;
  - `audit:grading-parity`: the summary is identical to `main` `48dc73cc1`'s;
  - `test:grade-authority` 14/14, `test:callable-boundaries:emulator` 80/80 and `test:challenge-finish` 664/664, one at a time;
  - `npm run ledger:switches` passes: 35 hunks, all box (d).
- Applied to `48dc73cc1` with `git apply --binary` in a separate index, the patch gives tree `5a958a5ae`.

## CHECKER-FIXES.patch, second cut (replaced; the audit: TAKE WITH CHANGES)

25 files: 540 lines added, 29 removed. The first cut (`870565b4e`, `d18f17100`, sha256 `42a9144f…`) is replaced.

The patch is recut on `main` `0d9823305`. The four code commits are byte for byte the first cut's: their `functions/`, `src/` and `tests/` diff is identical. The switch-ledger records are written again by the tool on the new base, since #847 moved the old ones to history.

### The audit's three changes

1. **An over-long entry is never stripped.** `withoutTrailingFullStop` returns an over-long value as it came.
   - Why in the helper and not at each caller: every insertion point calls the helper first. Inside the helper, no caller can strip before the length guard runs, whatever order that caller checks things in. A "check the raw value first" rule would have to be repeated at each of the seven insertion points.
   - The audit's case is now a test: the wire's 241 characters ending `+0.`, on a key of 0.0009… at tolerance 0.002. It is refused.
2. **The device reads the entry as the grader does.** These now read the value without one trailing full stop, through the same helper and the same key condition:
   - `answerShapeGuard.js` `formatProblemForResponse` and `fractionFormProblemForResponse`;
   - `typedEntryNotice`;
   - `unfinishedAnswer.js` `unfinishedReviewNote`, the secure review's note, which was the one other device-only reader of the raw value.

   The effects:
   - `2 1/2.` (key 5/2) is no longer held back on the screen;
   - `3 1/2.` no longer gets round the SAT's mixed-number rule;
   - `12+.` is unfinished on the screen, as on the server.

   `gradingContract.js` also reads raw values, but those are authored keys, not typed answers. Each change has a test and a mutation that turns it red.
3. **Path Graphing reachability uses the on-line precision.** It is now 1e-6, so y = 2.1 on a 0.5 grid keeps the old line comparison. There is a test for it, and a mutation turns it red.

### Notes the audit asked for

- **Lesson and Path Graphing on near-miss pairs.** The lesson grader is not changed.
  - For 3x + 5y = 0, the lesson grader accepts (0,0) and (−4, 2.5); the Path grader now refuses that pair.
  - Of the 35 lesson Graphing instances in `teacher-import-jsons`, 0 have a placeable near-miss pair the lesson grader accepts. The harness was checked: it does reproduce the audit's example.
  - A question for the owner: should the lesson grader keep points on the line exactly?
- **A future −2/3 typed key.** A typed Function Investigation answer is now compared at 1e-6, so `-0.67` would be refused for −2/3. No bank question has such a key; every typed analysis key is a whole number or a half.
- **The fuzz finding on `\frac72+\`.** This is issue #841. Its fix (in `typedEntryGuard.mjs`, a trailing backslash dropped as bookkeeping) touches the same file.
  - How the two interact. This is the audit's reading of #848, which corrects my first note in the safe direction. #848 drops a trailing backslash only in the unfinished check's marks, never in the value compared.
    - `3.\` is sent and marked wrong.
    - `3\.` is sent and marked wrong: the strip gives `3\`, which is not 3.
    - `12+\.` is refused as unfinished and marked wrong.
    - 241 characters ending `+0\.` are refused as over-long and marked wrong.

    Neither fix makes the other accept anything.
  - Merge order: both this patch and #848 create `docs/plans/switch-ledger/functions/shared/typedEntryGuard.mjs.json`. #848 is now on `main`, and the third cut above is the ledger-only re-cut, with the four cases added.

### Proofs, second cut

- **Survey before and after.**
  - Run on `main` `0d9823305` and on `1187ef892`. The changed set is the same 5,525 answers, identical row for row to the first cut's. None of the audit's three changes alters a surveyed verdict.
  - To regenerate the verdict file: run `node scripts/survey-answer-checker.mjs --out <new dir>` in a checkout of each, then compare the two `rows.jsonl` files. Two rows are the same answer when surface, source, family, variant, draw, field, probe and value all match.
- **Grader fuzz at nightly settings.** `--count 30000 --max-length 1000 --budget-minutes 7`, on two seeds, `2026-12-20-audit` and `2026-12-20-b`, on main and on the patch.
  - The output is identical on main and the patch, timing aside.
  - Seed `2026-12-20-audit` has one new finding: the trailing backslash `\sqrt[n]{-\` (#841's family), on main too. The audit's over-long finding is gone.
  - Seed `2026-12-20-b` has 0 new findings.
- **Gates on `1187ef892`.** All green:
  - lint;
  - `build` and `build:firebase` (neither writes a tracked file);
  - the first-load budget, within baseline;
  - `npm run test:platform`, four shards two at a time: 5,201/5,201, 5,405/5,405, 5,629/5,629 and 5,342/5,344 passed, 0 failed;
  - `audit:answer-acceptance`: 0 false negatives;
  - `audit:grading-parity`: the summary is identical to main's;
  - `test:grade-authority` 14/14, `test:callable-boundaries:emulator` 80/80 and `test:challenge-finish` 664/664, one at a time;
  - `npm run ledger:switches`: 35 hunks, all box (d).

## CHECKER-FIXES.patch, first cut (replaced; kept for the record)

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

### The Path release identity on release (`src/platform/path/pathReleaseManifest.generated.js`)

- **On a student's device: nothing changes.** The manifest is read only by the administrator's release panel:
  - `src/platform/path/pathReleaseV2Service.js:3,25-26` (`deployedBrowserRelease`);
  - `src/components/teacher/PathReleaseV2Panel.jsx:120-133`;
  - shown under Administration (`src/app/teacher/administrationView.jsx:107`).

  No student screen imports it. A student in the middle of a question sees nothing.
- **On the server, the student-facing functions never read a release id.** An issued question is stored with its own grading: `functions/mathPathFunctions.js:2913` stores `privateGrading: issuePlan.privateGrading` on the session. A response is graded against that stored definition (`:3025`, `gradePathToolResponse(currentQuestion.privateGrading, …)`). So stored attempts, and a question already issued, keep the definition they were issued with; nothing tied to the old release changes.
- **Release step.** The new Path release id needs a publish step by the root administrator after deploy: `publishCoursePathReleaseV2` requires the root admin (`functions-path-admin/index.js:102-118`, `requireRootAdmin`). Students keep the old release until then.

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
   - That reading is the server's alone. On the lesson screen the shape guard holds `f(x)=…` back in these boxes before it is sent, so no try is spent; see Rule 3 on the survey page.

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
