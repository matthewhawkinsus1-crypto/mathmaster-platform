# A student's first sign-in and who may set it up

Two patches, in this order, on main `37c44e455586319b06a3860d5af0a19aafadc1e7`. They go out together: the server and the screens.

| Patch | What | Tree after it | sha256 |
|---|---|---|---|
| `0001-…` | The server | `374cea84cd81821335eef4378a84b5d05810b225` | `e7436165a55c75a70bea7bceaf85d29fce3ddb8f0e9e632db5e8c4cbba33653b` |
| `0002-…` | The screens | `01702e694a8e253f5b2c932a8f4e2ee0c39e7016` | `697dad0c589a02de3a1b0a640223d3a4fad2d2906dd0fb96a5d520787fe1fe9d` |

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

On tree `01702e694`:

- Switch ledger: every hunk has a box, after each patch. Lint: no errors.
- `test:student-first-sign-in:emulator` (new): green. Before the patches: 3 pass, 16 fail.
- Being run on this tree: the full platform suite, the new browser journey, and the student deletion, roster link, callable boundaries and callable isolation jobs.

## Second cut

The first cut (trees `49b1e21db` and `28409bbf7`) is replaced. The full suite and the callable isolation job found two things in it, both mended here: how the two new records say whose district they are, and an unlink for a student with no Google account, which again changes nothing.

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
