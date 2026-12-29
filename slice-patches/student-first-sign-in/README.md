# A student's first sign-in and who may set it up

Two patches, in this order, on main `37c44e455586319b06a3860d5af0a19aafadc1e7`. They go out together: the server and the screens.

| Patch | What | Tree after it | sha256 |
|---|---|---|---|
| `0001-…` | The server | `f2729f618ed2d3d39cba29633d5a00a33e6e0d6a` | `3048e545a0552f140dfd80e49ba1d69c1f484058bfba2ce945e26bb5d11eb0aa` |
| `0002-…` | The screens | `adfcfe1c81a73141427d43c91c9a802d71e4a911` | `d5d13dba0a66d2534de516c80fab6c37cd57ae46c2c1de4f50b320023a8c3166` |

Each was applied with `git apply --index` to a clean checkout and gave the tree above.

What a student, a teacher and the administrator see is in `docs/plans/switch-ledger/notes/student-first-sign-in.md` (patch 1). No switch, no change to `firestore.rules`, no index, nothing to run on stored records.

## First load, gzip bytes

The build stamp was held fixed, so the same code always measures the same.

| | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| `37c44e455` | 137,756 | 666,730 | 787,393 |
| With both patches | 138,030 | 666,980 | 787,626 |
| Added | 274 | 250 | 233 |

## Checks

On tree `adfcfe1c8`:

- Switch ledger: every hunk has a box, after each patch. Lint: no errors.
- `test:student-first-sign-in:emulator` (new): green. Before the patches: 3 pass, 16 fail.
- The new browser journey, and the student deletion, roster link, callable boundaries and callable isolation jobs: green. The isolation table did not change.
- The full platform suite is still being run on this tree.

## Cuts

This is the third cut; the two before it are replaced. The second mended what the full suite and the callable isolation job found. The third takes in audit six's changes:

- A student who is in no class yet is told to ask their teacher to add them. Before, they could set up; now they cannot until they are in a class.
- A deactivated student sets nothing up.
- Reset PIN is good for seven days for every student.
- A permanently deleted student leaves no address in the administrator's log.
- Student Access says that a new class code ends a wait.

## Tests changed

Each pinned what a first sign-in did before. No test was skipped or loosened.

| Test file | Why |
|---|---|
| `studentDeactivationTruth`, `studentDistrictFromClass` | Their student has a PIN and now types it when connecting Google |
| `studentSignInDistrict`, `studentSignInIdNotOnRoster` | The exact lists of what a first sign-in reads and writes are the new ones |
| `studentIdentityContract` | A row of the teacher's list has two more fields: when the PIN and the Google account were set |
| `studentIdentityServerContract` | The same rule (an unlink never makes a roster row), read from the new lines |
| `studentAuditTargets`, `signInUnderClaimRequired` | The administrator's log has four new kinds of line |
| `districtWrappedAccounts` | An unlink asked for by someone with no known district is refused before it changes anything, as a PIN reset is; two cases added, and that nothing is written |
| `ciFirestoreSplit` | The new emulator suite is on its list |
| `districtStampStoredUnmerged` | Two new log lines are on its list, and the first PIN is off it: it now hands in the stored record |
| `unissuedDistrictRefusedFirst` | The unlink is on its list of callables that refuse first |
