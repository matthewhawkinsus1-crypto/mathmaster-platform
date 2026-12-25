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

## If #988 lands right after #954

Main is then `1429c922c794c39a8c3726fc8ee51272476b7469` (rebuilt here, the same). The steps are as above, but **#960 needs its other patch**.

| Pull request | Patch | Tree when joined |
|---|---|---|
| #955 | `JOIN-PR955.diff`, unchanged | `38834c864b64a5e9e609fba5a740788157814326` |
| #960 | **`JOIN-PR960-after-988.diff`** (sha256 `0a1983eb39198a061960774cd355777de4296f34e04a15639b42df42896cc6ba`) | `50b3c2359ecb5cddcddaf6377abe11d1f796d598` |
| #962 | `JOIN-PR962.diff`, unchanged | `5990dc4cf73950b323214bcab94e7c77f185372c` |

All three: `7af5218d1f9b9456e7d816174f20002a4f5337bd`, the same in both orders. Ledger 0 on each and on all three; lint 0 on all three.

**Do not use `JOIN-PR960.diff` there.** It applies without an error, but gives tree `c0de2ee03ea2`, which has lost seven ledger records of `TestCycleControls.jsx`, and the ledger check fails.

`src/components/teacher/TestCycleControls.jsx` is changed by both #988 (who is still testing, in the release question) and #960 (the "on hold" notice). Git merges it with no clash, in different places. 524 tests that name it, the Recovery page or the ledger pass on `7af5218d1f9b`. **The full suite is clean on that tree** (23,052 tests, 23,050 pass, 0 fail, 2 skipped, 24 December, 08:20 to 09:23 UTC), and ten browser drivers pass. Audit eleven confirmed the joins.

## #955 joined to main `d459c897b` (15:50 UTC, 24 December)

The finished merge commit is `8eee486df33b114226519743803816857358af0f`, tree `7081d9e67ad8`, in `JOINED-955.bundle` (sha256 `0b0064c8affc`). Its parents are #955's head `8909d185fdb6` and main `d459c897b`. Ledger 0, lint 0, its own test file passes. It is not on #955's branch: this lane pushes only to its own. To put it there, from a checkout of this branch that has both parents:

```
git fetch slice-patches/joins-91a552ff/JOINED-955.bundle joined-955
git push origin 8eee486df33b114226519743803816857358af0f:refs/heads/claude/pr-row-232
```

## #960 joined to main `2bd2bc82a` (17:15 UTC, 24 December)

`JOINED-960.bundle` (sha256 `5e189550d70c`), ref `joined-960`: commit `6a98d86a6f8479995cdd857d764e1b3afb683d93`, tree `6595fe097495`. Parents: #960's head `a62ff0553c1a` and main `2bd2bc82a`. Ledger 0, lint 0, its 53 changed-file tests pass. No test is lost; #960 itself renames one (`honorsAiBuilderOff.test.mjs`, "... what a teacher can do instead").

#962 was tried on top of it: tree `7843204b6d1a`, ledger 0, lint 0, 44 pass, no test name lost. Its bundle needs #960's real merge commit as a parent, so it is made when #960 lands.

## #962 joined to main `2c2251fe3` (25 December)

`JOINED-962.bundle` (sha256 `3f05d221b72b`), ref `joined-962`: commit `e277e6acb5a52b556a3687ff04860d92ffed7d32`, tree `7843204b6d1a`. Parents: #962's head `82f8ed19f3b1` and main `2c2251fe3`. Ledger 0, lint 0, the tests in its changed files pass, no test name lost. This is the last of the three joins.
