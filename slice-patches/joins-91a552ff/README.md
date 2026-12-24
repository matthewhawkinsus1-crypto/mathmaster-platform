# #955, #960 and #962 joined with main after #928 and #954

For the main the integrator expects next: `91a552ff0ea13ee37342bb017966aa2f999ae92c` (`df50a21a8`, then #928 at `6dd58cbcab9e`, then #954 at `c523bda27902`). Rebuilt here and the same.

| Pull request | Head | Patch | sha256 | Tree when joined |
|---|---|---|---|---|
| #955 | `8909d185fdb6` | `JOIN-PR955.diff` | `e1291ac919abbf3f3a7331fa67b09f3b625377b9d29cf4aa162b931bb3b842e7` | `98a98dac237ef689a3e514cb0ef2f70eda505661` |
| #960 | `a62ff0553c1a` | `JOIN-PR960.diff` | `7a94b7455262d09ba40daeba1585ad5005d471609dc19a24cd354cad62ca7a4c` | `494c244d1238aa2c3bd3998e5da271f6d4f99f6d` |
| #962 | `82f8ed19f3b1` | `JOIN-PR962.diff` | `4e642e349a66dd741679d324437cc4e7744829eb2b53878c6bf9e4d7021cff9c` | `c773ff10d3dc917f6f3c68168ee3f3535889d2a0` |

All three merged: `5a2f0992d137aaa7ae7d8451fa441679382ff3a7`, the same in both orders tried (955, 960, 962 and 962, 960, 955), with no further conflict.

## Steps, for each

1. On the head: `git merge --no-commit --no-ff <main>`.
2. For each file git names as a conflict: `git checkout --theirs <file>`, then `git add <file>`.
3. `git apply --index` the diff. `git write-tree` must give the tree above.

## What conflicts

Both sides are kept, every time.

- **#955:** one ledger record, `app/student/assignmentWorkspaceView.jsx.json`.
- **#960:** one ledger record, `platform/assessment/secureExamNavigationModel.js.json`.
- **#962:** three ledger records (`TeacherWorkspace.jsx`, `workspaceAssignmentActions.js`, `SectionRecoveryRunner.jsx`) and **one real source file**, `src/components/student/SectionRecoveryRunner.jsx`. #954 and #962 each add one setting at the same place in `PinnedQuestion`: `submitLabel` (#954, the "Save answer" words) and `scratchpads` (#962, the scratchpad kept between questions). They do not touch each other.

With #928 only (tree `445bad634391`), #955 and #960 merge cleanly; #962 clashes on one ledger record, `TeacherWorkspace.jsx.json`.

## Checks

Ledger 0 and lint 0 on each join and on the three together. The browser drivers and the full suite on `5a2f0992d137` have not run yet. The clean suite on `9383d3fe02d7` was on the older main and does not count for this tree.
