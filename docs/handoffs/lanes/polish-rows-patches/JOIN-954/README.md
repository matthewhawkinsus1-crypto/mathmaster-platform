# #954 joined with main

## Next: on main after #928 (24 December, 07:10 UTC)

#954's head `c523bda27902` (tree `7599a54dd616`, the join below, pushed) merged with main once #928 (`6dd58cbcab9e`) is on it: main's tree is then `445bad634391`. **Wait for #928 to merge first.** One conflict, a ledger record; all 14 entries are kept.

1. On #954's head, `git merge --no-commit --no-ff <main>`.
2. `git checkout --theirs docs/plans/switch-ledger/src/components/teacher/AdaptivePreview.jsx.json`, then `git add` it.
3. `git apply --index JOIN-954-AFTER-928.patch` (`a02fdbaa62f3`).
4. The tree must be `91a552ff0ea1`. Ledger 0 against that main, lint 0.

Three source files are changed on both sides (`App.jsx`, `AdaptivePreview.jsx`, `LessonPreflightModal.jsx`). Git joined them, and each holds exactly both sides' changed lines.

| My patches, in this order | Tree after it | Alone on the join |
| --- | --- | --- |
| ROW-533-534 | `50a18e5433fa` | – |
| ROW-546 | `b4311a41ce45` | – |
| ROW-549 | `9f7ce8b5dbf0` | `1ccd76396efc` |
| ROW-554 | `95d41c4af805` | `f78207778edd` |
| ROW-555 | `0138ecbd79cb` | `931ef8bc74b9` |
| ROW-556 | `ff5e51244836` | `07d524d82f6c` |
| ROW-412-LAPTOP | – | `29182cb386d0` |
| ROW-BRIDGE-SMALL-VALUES | – | `0f971e8610be` |
| ROW-SEQUENCE-SMALL-VALUES, on the bridge | – | `9873abc1d0eb` |

## Before: on main `df50a21a8` (pushed) (24 December, 06:00 UTC)

#954's head `1ab65ca80a5f` (tree `497e7dd4d869`, the join below, pushed) merged with main `df50a21a8c9c` (tree `1219022437d2`). One conflict, a ledger record; its three entries are all kept.

1. On #954's head, `git merge --no-commit --no-ff df50a21a8`.
2. `git checkout --theirs docs/plans/switch-ledger/src/MultiAnswerGrader.jsx.json`, then `git add` it.
3. `git apply --index JOIN-954-ON-df50a21a8.patch` (`72cf2c9fd78e`).
4. The tree must be `7599a54dd616`. Ledger 0 against that main, lint 0.

One source file is changed on both sides, `src/MultiAnswerGrader.jsx`; git joined it, and the two changes are in different places (#954 empties the answer box; main outlines only the chosen option after a mark).

| My patches, in this order | Tree after it | Alone on the join |
| --- | --- | --- |
| ROW-533-534 | `f7399dc3c662` | – |
| ROW-546 | `914bc87e27fd` | – |
| ROW-549 | `eafe2d492a09` | `17e3d5b0142f` |
| ROW-554 | `a9704a384ea1` | `65bb51c28e5f` |
| ROW-555 | `71cc58af3f2f` | `a91af7d60b42` |
| ROW-412-LAPTOP | – | `f1ca7a918d3c` |
| ROW-BRIDGE-SMALL-VALUES | – | `a8ee29dbad54` |
| ROW-SEQUENCE-SMALL-VALUES, on the bridge | – | `2caf0b963b43` |

**ROW-556 is cut again** (`1983d2f0f7fa`, replaces `a499653ec383`): `be3b135faebb` after ROW-555, `1f479142503b` alone. Main now writes in three of the same ledger files and beside one import line of the Transformations tool; both sides are kept. The lines it adds and removes in source and tests are the same as in the cut audit ten read.

# Before: joined with main after #925, #926 and #958 (pushed)

## Done: the mend for #954's red forced-colours jobs

`954-MEND.patch` (`81f841487896`) is on #954 (`d7198e8d83ab`, tree `c20a65d43b1d`). The polish fixes lane's repair of the honors checks is on top of it: head `19680aa779e2`, tree `cf9e11401097`.

**Why it was red:** `tests/browser/accessibilityTeacherScreens.mjs` waited for a "Pause" button on a test just created. #954 offers Pause only once the student has started, because the server refuses it before.

**The mend, tests only:** the scene "session" waits for the created test's row (not started) and its Submit. A new scene, "session-started", starts that test, presses the teacher's Refresh and finds Pause. Every scene read before is still read, and one more.

## The join

#954's head `19680aa779e2` (tree `cf9e11401097`) merged with main once #958 (`660aea7dd4ea`) is on it: main's tree is then `04ea7fc6b030`. **Wait for #958 to merge first.** This replaces every earlier join, `015254d46c12` included. The patch is new: #966 added two entries to the record for `SignInAccess.jsx`, and all are kept.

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
3. `git apply --index JOIN-954-ON-958.patch` (`1b11a47cbbdf`). It adds back #954's own entries and corrects one test of #954's, `tests/platform/administrationPlainWords.test.mjs`.
4. The tree must be `497e7dd4d869`. The ledger is 0 against that main, lint 0. Against a main without #958 the ledger exits 1.

**Why the test:** it found the "Administration" heading by its exact source line, and main has since given that line a third title ("Accounts", in the new teacher view), so on the joined tree it failed with the page itself right. It now looks for the part of the line that names Administration, and says so if that is missing. It still fails if the sentence goes back to "Server-authorized". The first join (`29a1c4f6fc05`) has this failure; do not use it. Found by the Plane Space lane's full run.

If main has anything else in it by then, the tree will differ and the join must be cut again.

My other patches apply to this tree unchanged:

| In this order | Tree after it | Alone on the join |
| --- | --- | --- |
| ROW-533-534 | `473c8494e938` | – |
| ROW-546 | `30bc17dc06dc` | – |
| ROW-549 | `3d828f602f00` | `bb1cf32e53a4` |
| ROW-554 | `ba1de0bcb43b` | `ad4f684243cb` |
| ROW-555 | `26e236b394e9` | `1d9fdca9655a` |
| ROW-556 | `2454ef987c0b` | `f46619968dc8` |
| ROW-412-LAPTOP | – | `98031da055fc` |
| ROW-BRIDGE-SMALL-VALUES | – | `f58db6cc761d` |
| ROW-SEQUENCE-SMALL-VALUES, on the bridge | – | `f184094ec4c7` |
