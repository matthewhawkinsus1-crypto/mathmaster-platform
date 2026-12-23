# #954 joined with main after #925, #926 and #958

Head `96ae078d0775` merged with main once those three are on it (tree `272a602a8726`). **Wait for them to merge first.** This replaces the join cut on main with #926 only (`cab1ff4b3862`).

Fourteen files conflict, all switch-ledger records (`docs/plans/switch-ledger/`). No source or test file conflicts; every other file is git's own merge.

- `functions/shared/classModel.mjs.json`
- `src/App.css.json`
- `src/App.jsx.json`
- `src/AssignmentIntakeBase.jsx.json`
- `src/SignInAccess.jsx.json`
- `src/StepByStepAlgebraCore.jsx.json`
- `src/TexasStandardsDashboard.jsx.json`
- `src/app/student/assignmentWorkspaceView.jsx.json`
- `src/app/student/studentShellViews.jsx.json`
- `src/app/teacher/workspaceAssignmentActions.js.json`
- `src/components/teacher/AdaptivePreview.jsx.json`
- `src/components/teacher/next/GradebookGrid.jsx.json`
- `src/platform/student/saveStatusModel.js.json`
- `src/platform/teacher/nextView/teacherPlaces.js.json`

1. On #954's head, `git merge --no-commit --no-ff <main>`.
2. Take main's side of the fourteen (`git checkout --theirs`), `git add` them.
3. `git apply --index JOIN-954-ON-958.patch` (`cddf6727bb34`). It adds back #954's own entries and corrects one test of #954's, `tests/platform/administrationPlainWords.test.mjs`.
4. The tree must be `5484d6cba793`. The ledger is 0 against that main, lint 0. Against a main without #926 and #958 the ledger exits 1.

**Why the test:** it found the "Administration" heading by its exact source line, and main has since given that line a third title ("Accounts", in the new teacher view), so on the joined tree it failed with the page itself right. It now looks for the part of the line that names Administration, and says so if that is missing. It still fails if the sentence goes back to "Server-authorized". The first join (`29a1c4f6fc05`) has this failure; do not use it. Found by the Plane Space lane's full run.

If main has anything else in it by then, the tree will differ and the join must be cut again.

`ROW-533-534.patch` and `ROW-546.patch` apply to this tree unchanged, in that order: `1ca38f591f7c`.
