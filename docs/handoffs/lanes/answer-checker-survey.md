# Lane: the answer-checker survey

Branch `claude/lane-answer-checker-survey`, from `main` `fb879ab8`. Read-only: no question, no grader and no file under `functions/` or `src/` is changed. Brief from the integrator lead (2026-12-19). Report: `docs/plans/2026-12-19-answer-checker-survey.md` (not written yet).

## Plan (first push)

1. Re-run, on current `main`, every behaviour of `docs/plans/2026-12-19-equation-box-and-plotted-answers-grading-check.md` (on `claude/district-platform-phase2`) that the survey relies on, and say where it was wrong.
2. Find every place in the repository a student can be given a question: Path banks for every course, the grade 6 to 8 bank, assignments and lessons, Live Challenge and Test Cycle content.
3. A read-only node script under `scripts/` loads that content and, for every question with a typed equation, inequality or expression field or a plotted-point or graph answer, builds the issue plan as the server does and submits a fixed family of answers through the real graders (the key; sides swapped; terms reordered; another letter; a trailing full stop; solved; scaled; other line forms; the evaluated number; the grid neighbours of each plotted key). It loads no firebase, never touches Firestore, and writes only into a new `--out` directory.
4. Counting: one row per (question, field, probe). A question is a finding only when a correct answer is refused or a wrong one accepted and the prompt does not rule it out. Each finding is marked probable fault, teacher's judgement, or author intended.

## Status

- [ ] behaviours re-run on main
- [ ] content sources found
- [ ] script and its test
- [ ] report

## Not checked

- Teacher-authored assignments held only in Firestore: this lane surveys the repository and does not read production.
