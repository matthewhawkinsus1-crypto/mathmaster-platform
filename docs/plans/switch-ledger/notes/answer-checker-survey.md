# Answer-checker survey: the boxes of CHECKER-FIXES

Every hunk this lane adds under `functions/` is box **(d), a fix**. These are the owner's decisions Q30a, Q30b and Q30e, accepted on 2026-12-19 from `docs/plans/2026-12-19-answer-checker-survey.md` (branch `claude/lane-answer-checker-survey`).

None of them has a switch. Each only makes a right answer right or a wrong answer wrong.

## The fixes

| Decision | Files | What it does | Test, red on main | Effect in the survey |
| --- | --- | --- | --- | --- |
| Q30a | `typedEntryGuard.mjs`, `answerEquivalence.mjs`, `mathPath.js`, `answerUtils.mjs`, `ordinaryResponseGrading.mjs`, `numericSetCredit.mjs` | Ignores one trailing full stop after a typed answer. | `trailingFullStop.test.mjs` | 5,198 answers in exactly the 835 B2 questions, refused → accepted. |
| Q30b | `answerEquivalence.mjs` | Accepts an absolute-value inequality with its sides swapped. | `absoluteValueInequalitySidesSwapped.test.mjs` | 15 answers in the 3 A2.6F questions. |
| Q30e, lines | `pathGraphingGrading.mjs` | Requires a graphed line's points to be on the key line when the grid allows it. | `pathGraphingPointsOnLine.test.mjs` | The 4 A.2G and A.3C questions: 0 wrong pairs accepted, 0 right pairs refused. |
| Q30e, typed numbers | `pathToolContracts.mjs` | Compares typed Function Investigation answers at 1e-6. | `pathTypedAnalysisExact.test.mjs` | 300 answers in the 24 questions, accepted → refused. |

Each change was mutation-checked: with the change broken, its test goes red.

No other verdict among the survey's 22,853 answers changed.

## Stored grades

Stored grades are not re-graded. No migration or regrade path reads these changes; the proof is in the patch's row in `slice-patches/README.md` on the lane's branch.

## The audit's changes (TAKE WITH CHANGES, recut on `main` `0d9823305`)

- **An over-long entry is never stripped.** `withoutTrailingFullStop` returns it as it came, so the length guard still sees it (#558: the wire's 241 characters ending `+0.`). The check is in the helper, not at each caller, so no insertion point can strip before the guard runs.
- **The device reads the entry as the grader does.** These box (d) hunks are under `src/`:
  - `answerShapeGuard.js` `formatProblemForResponse` and `fractionFormProblemForResponse`;
  - `typedEntryNotice`;
  - `unfinishedAnswer.js` `unfinishedReviewNote`.
- **Path Graphing reachability uses the on-line precision.** `targetReachableOnGrid` is now asked at 1e-6, not 0.12.

## Recut on `main` `48dc73cc1`, after #848

#848 (#841: a trailing backslash is bookkeeping in the unfinished check only) is on `main`. The code and its tests are byte for byte the second cut's, and the same 35 hunks keep their keys and boxes. The `typedEntryGuard.mjs` records are appended to #848's file by the tool, and #848's record is left as it is. Four cases in `trailingFullStop.test.mjs` show that neither fix makes the other accept anything: `3.\` and `3\.` are sent and marked wrong; `12+\.` is unfinished on the screen and the server; 241 characters ending `+0\.` are over-long, never stripped, and refused.

## For the owner

- **Lesson and Path Graphing disagree on near-miss pairs.** The lesson grader (`constructionPolicy.mjs`) still takes points within 0.12 of the line. For 3x + 5y = 0 it accepts (0,0) and (−4, 2.5); the Path grader now refuses that pair. The lesson grader is not changed here. Of the 35 lesson Graphing instances in `teacher-import-jsons`, 0 have a placeable near-miss pair the lesson grader accepts, so the difference reaches no lesson today. Should the lesson grader keep points on the line exactly?
- **A future typed key of −2/3.** A Function Investigation typed answer is now compared at 1e-6, so `-0.67` would be refused for a key of −2/3. No bank question has such a key today (every typed analysis key is a whole number or a half). A question that wants a rounded decimal must say so, or key it.
