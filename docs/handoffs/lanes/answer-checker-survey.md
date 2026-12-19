# Lane: the answer-checker survey

- **Branch:** `claude/lane-answer-checker-survey`, from `main` `fb879ab8`.
- **Scope:** read only. No question, no grader and no file under `functions/` or `src/` was changed. Brief from the integrator lead, 2026-12-19.
- **Report:** `docs/plans/2026-12-19-answer-checker-survey.md`. Status: **ready for the audit**.

## What ran

- `node scripts/survey-answer-checker.mjs --out <new dir>` loaded:
  - every Path bank for 9 courses, 3 draws per generated family;
  - both Test Cycle banks;
  - every lesson in `teacher-import-jsons`, 2 seats;
  - 144 Solver Race rounds and 124 Graph the Line rounds.

  That is 16,673 items in all. 957 questions have a typed equation, inequality or expression box, or a plotted answer, and they received **20,266 graded answers** from the real graders, in 20 seconds.
- The integrator's page (`docs/plans/2026-12-19-equation-box-and-plotted-answers-grading-check.md` on `claude/district-platform-phase2`): every RAN row was re-run on main and reproduces. Seven places where it is wrong or incomplete are listed in the report.
- What MathLive 0.110 sends for `<`, `<=` and a trailing full stop was checked in headless Chromium. `\lt` cannot be typed, so **B3 was dropped**.
- `tests/platform/answerCheckerSurveyScript.test.mjs` proves three things:
  - the script loads no firebase, and the guard is shown to fire;
  - it refuses an existing `--out`;
  - it writes only its four files and leaves the working tree untouched.

  A mutation of the script that loads `firebase-admin` turned the test red.

## Numbers

Each count is probable fault / teacher / intended.

| Behaviour | Count |
| --- | --- |
| B1 | 5 / 4 / 470 |
| B2 | 812 / 0 / 0 |
| B3 | dropped |
| B4 | 0 / 2 / 0 |
| B5 | 7 / 4 / 0 |
| B6 | 0 / 25 / 22 |
| B7 | 0 / 14 / 39 |
| B8 | 30 / 0 / 0 |
| B9 | 3 / 0 / 0 |

90 questions have a finding other than the full stop: 45 with a probable fault, 45 for a teacher.

## Not checked

- Firestore-only content: teacher assignments, Live Challenge imports, CCMR hydrations, Test Cycle blueprints.
- Lesson graph tools: 35 Graphing, 30 Graph Analysis and 194 systems items.
- These Path tools: systems, data modeling, interval number line, relation mapping, and Step Algebra outside Solver Race.
- The rush modes.
- `drafts/district-dol2`.
- The uncompiled Test Cycle fallback.
- Anything rendered in a browser beyond the MathLive check.

## In flight

Nothing. Waiting for the audit.
