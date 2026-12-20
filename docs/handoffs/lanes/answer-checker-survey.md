# Lane: the answer-checker survey

- **Branch:** `claude/lane-answer-checker-survey`, from `main` `fb879ab8`.
- **Scope:** read only. No question, no grader and no file under `functions/` or `src/` was changed. Brief from the integrator lead, 2026-12-19.
- **Report:** `docs/plans/2026-12-19-answer-checker-survey.md`. Status: **second version, after the audit of 48ba1fe2 ("confirmed with corrections")**.

## What ran

- `node scripts/survey-answer-checker.mjs --out <new dir>` loaded:
  - every Path bank for 9 courses, 3 draws per generated family;
  - both Test Cycle banks;
  - every lesson in `teacher-import-jsons`, 2 seats;
  - 144 Solver Race rounds and 124 Graph the Line rounds.

  That is 16,673 items in all. 980 questions have a typed equation, inequality or expression box, or a plotted answer, and they received **22,853 graded answers** from the real graders, in about 25 seconds.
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
| B1 | 5 / 4 / 483 |
| B2 | 835 / 0 / 0 (one checker behaviour) |
| B3 | dropped |
| B4 | 0 / 2 / 0 |
| B5 | 8 / 3 / 0 |
| B6 | 0 / 25 / 22 |
| B7 | 0 / 14 / 39 |
| B8 | 28 / 2 / 0 (by kind: 4 lines and 24 typed numbers are probable faults; 13 point tasks are a teacher's call) |
| B9 | 3 / 0 / 0 |

90 questions have a finding other than the full stop: 44 with a probable fault, 46 for a teacher.

## The audit's corrections (second version)

1. B5: `rfh-cw-11` is a probable fault.
2. B8: point neighbours moved to a teacher's call, and typed numbers marked low impact. The audit's "18 / 12" rested on the first version's breakdown, which counted one example per question; by kind it is 4 / 24 / 13.
3. B2 is described as one checker behaviour. The 37 skipped typed fields (31 families) are now probed; one fifth-root key is listed by id.
4. Limits: the 80 Path tool families never graded, and the skipped fields.
5. The audit's extra findings were re-run and added, and the wrong reason on 7.10A reverse-total was fixed.
6. The script installs `operatorLoadGuard.mjs` first and loads by static imports only. `operatorLoadGuard.test.mjs` and `operatorToolsOneOpener.test.mjs` #16 and #17 pass. No list and no guard was changed.
7. Added "For the owner: what to decide" at the top of the report.

## Not checked

- Firestore-only content: teacher assignments, Live Challenge imports, CCMR hydrations, Test Cycle blueprints.
- Lesson graph tools: 35 Graphing, 30 Graph Analysis and 194 systems items.
- 80 Path tool families: data modeling 31, systems 30, interval number line 11, Step Algebra outside Solver Race 5, relation mapping 3.
- One typed key: Test Cycle `a2h_pr_odd_root_variables` (a fifth root).
- The rush modes.
- `drafts/district-dol2`.
- The uncompiled Test Cycle fallback.
- Anything rendered in a browser beyond the MathLive check.

## In flight

Nothing. FORM-RULES (recut), PATH-SHAPE-GUARD and the two together are built and waiting for the audit.

## Fix patches (the owner's Q30a to Q30e)

They are in `slice-patches/`; the rows are in `slice-patches/README.md`.

- **`CHECKER-FIXES.patch`**, third cut on `48dc73cc1` (after #848), head `4eb095344`, tree `5a958a5ae`. It is open as pull request #852 (head `b7edad65c`, the same tree). The code is the second cut's; the ledger is written again and four #848 cases are added. Full gates and the survey re-run are green.
- **`QUESTION-FIXES.patch`** on `0d9823305`, head `8c9bb09a7`, merged as #849. It also applies cleanly on `48dc73cc1`, giving tree `15dedf5d5`. Three Q30d questions, and the expanded cubic of a fourth, are left as on `main` (the integrator's decision).
- **`FORM-RULES.patch`** (Q51, Q52), recut on #852's head `b7edad65c`, head `ef90ee56b`, tree `9b65bcc0b`.
  - Two field settings, `complexStandardForm` (11 boxes) and `fraction` (15 boxes). An entry not in the form is held back on screen and refused by the graders.
  - Nothing is added to the first load: the screens load the rule when such a box is on screen, and hold its entry until then. With names normalised, gzip is the same on every page.
  - The survey changes 12 verdicts, all on boxes with the setting. `2i+0` stays right: the untouched A2.7A fidelity test and bank sweep need it.
- **`PATH-SHAPE-GUARD.patch`** (Q53), head `ed033fffa`, tree `40a1a225e`, unchanged. Screen only: the Path typed box holds `f(x)=…` back with the lesson sentence.
- **`FORM-AND-PATH-SHAPE-GUARD.patch`**, the two together on `b7edad65c`, head `2d6e34ede`, tree `038521531`: the one to take. The line both change is merged, and the ledger is recut. All three wait for the audit, then the owner.

**Regenerating the verdict file**, for the housekeeping lane's before/after:

1. Run `node scripts/survey-answer-checker.mjs --out <new dir>` in each checkout. The script and its `scripts/lib/answerCheckerSurvey/` are on this branch; copy them into the other checkout as untracked files.
2. Compare the two `rows.jsonl` files on the key (surface, source, family, variant, draw, field, probe, value).
3. Any row whose `verdict` differs is a change. The patch's own list is `slice-patches/CHECKER-FIXES-verdict-changes.jsonl`.

**An incident, repaired.** A local run of `scripts/run-ci-plan-locally.mjs` in a worktree whose `functions/node_modules` was a symlink ran `npm --prefix functions ci` through the link, and emptied this checkout's `functions/node_modules`. It was reinstalled with `npm ci --ignore-scripts`. No reported gate used the emptied folder: patch 1's gates had finished, and patch 2's ran on its own copy.
