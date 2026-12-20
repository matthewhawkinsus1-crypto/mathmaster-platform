# Answer-checker survey: slice patches

These patches carry the owner's decisions Q30a to Q30e on `docs/plans/2026-12-19-answer-checker-survey.md`.

Each patch is cut alone on `main`. Applied to its base with `git apply --binary`, it gives exactly the tree in its row; that was checked with a separate index.

| Patch | Base | Commit (work branch head) | Tree | sha256 of the patch |
| --- | --- | --- | --- | --- |
| `CHECKER-FIXES.patch` (Q30a, Q30b, Q30e) | `870565b4e` (main) | `d18f17100` | `a98540002` | `42a9144f328a2293a40a0880f188196a525003f7bdce28ead92ceb2c741c82d1` |
| `QUESTION-FIXES.patch` (Q30c, Q30d) | not cut yet | | | |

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
