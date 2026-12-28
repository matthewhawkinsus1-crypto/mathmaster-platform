# A student's first sign-in and who may set it up

Two patches, in this order, on main `37c44e455586319b06a3860d5af0a19aafadc1e7`. They go out together: the server and the screens.

| Patch | What | Tree after it | sha256 |
|---|---|---|---|
| `0001-…` | The server | `49b1e21dbf9b76ecb4896e8c3fb42381510a512a` | `b39fb77b3dc35f68bddd1e374b08cf89c4bbfa26a9d0360134a0ddb03ea9c0aa` |
| `0002-…` | The screens | `28409bbf72fb1662b227552f271e71d90e2220a4` | `8e6a8043017fac8189156bfda7cdd4de4b9f44b79b6669654ac2ddf86975bad6` |

Each was applied with `git apply --index` to a clean checkout and gave the tree above.

What a student, a teacher and the administrator see is in `docs/plans/switch-ledger/notes/student-first-sign-in.md` (patch 1). No switch, no change to `firestore.rules`, no index, nothing to run on stored records.

## First load, gzip bytes

The build stamp was held fixed, so the same code always measures the same.

| | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| `37c44e455` | 137,756 | 666,730 | 787,393 |
| With both patches | 138,016 | 666,979 | 787,628 |
| Added | 260 | 249 | 235 |

## Checks

On tree `28409bbf7`:

- Switch ledger: every hunk has a box, after each patch. Lint: no errors.
- `test:student-first-sign-in:emulator` (new): 19 pass, 0 fail. Before the patches: 3 pass, 16 fail.
- `test:student-first-sign-in-browser:emulator` (new, a phone and a computer): passed before the last edit to `AuthProvider.jsx`; being run again.
- `test:roster-link-deleted-student:emulator` and `test:student-deletion:emulator`: green.
- `test:callable-isolation:emulator`: stopped at fifteen minutes on a machine busy with the full suite; being run again alone.
- Full platform suite: running.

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
