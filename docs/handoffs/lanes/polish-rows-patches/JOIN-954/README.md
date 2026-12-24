# #954 joined with main after #925, #926 and #958

## Done: the mend for #954's red forced-colours jobs

`954-MEND.patch` (`81f841487896`) is on #954 (`d7198e8d83ab`, tree `c20a65d43b1d`). The polish fixes lane's repair of the honors checks is on top of it: head `19680aa779e2`, tree `cf9e11401097`.

**Why it was red:** `tests/browser/accessibilityTeacherScreens.mjs` waited for a "Pause" button on a test just created. #954 offers Pause only once the student has started, because the server refuses it before.

**The mend, tests only:** the scene "session" waits for the created test's row (not started) and its Submit. A new scene, "session-started", starts that test, presses the teacher's Refresh and finds Pause. Every scene read before is still read, and one more.

## The join

#954's head `19680aa779e2` (tree `cf9e11401097`) merged with main once those three are on it (tree `272a602a8726`). **Wait for them to merge first.** This replaces the joins on the earlier heads (`5484d6cba793`, `6d49b3ce52b6`). The join patch itself has not changed.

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
4. The tree must be `015254d46c12`. The ledger is 0 against that main, lint 0. Against a main without #926 and #958 the ledger exits 1.

**Why the test:** it found the "Administration" heading by its exact source line, and main has since given that line a third title ("Accounts", in the new teacher view), so on the joined tree it failed with the page itself right. It now looks for the part of the line that names Administration, and says so if that is missing. It still fails if the sentence goes back to "Server-authorized". The first join (`29a1c4f6fc05`) has this failure; do not use it. Found by the Plane Space lane's full run.

If main has anything else in it by then, the tree will differ and the join must be cut again.

`ROW-533-534.patch` and `ROW-546.patch` apply to this tree unchanged, in that order: `bfe12b09bfda`.
