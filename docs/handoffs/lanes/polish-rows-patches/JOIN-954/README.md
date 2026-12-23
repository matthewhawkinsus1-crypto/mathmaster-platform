# #954 joined with main after #925 and #926

Head `96ae078d0775` merged with main-with-#926 (tree `74a92766b67d`; #925 at `4d98568f4bc8`, #926 at `5b741a6d9f5f`, on main `5083a3cd6aac`). **Wait for #925 and #926 to merge first.**

Thirteen files conflict, all switch-ledger records (`docs/plans/switch-ledger/`). No source or test file conflicts; every other file is git's own merge.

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
- `src/platform/teacher/nextView/teacherPlaces.js.json`

1. On #954's head, `git merge --no-commit --no-ff <main>`.
2. Take main's side of the thirteen (`git checkout --theirs`), `git add` them.
3. `git apply --index JOIN-954-ON-926.patch` (`cab1ff4b3862`). It adds back #954's own entries.
4. The tree must be `333b426d7e9e`. The ledger is 0, lint 0.

If main has anything else in it by then, the tree will differ and the join must be cut again.

`ROW-533-534.patch` and `ROW-546.patch` apply to this tree unchanged, in that order: `0d6b8f3441c7`.
