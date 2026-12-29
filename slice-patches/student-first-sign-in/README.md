# A student's first sign-in and who may set it up

Two patches, in this order, on main `37c44e455586319b06a3860d5af0a19aafadc1e7`. They go out together: the server and the screens.

| Patch | What | Tree after it | sha256 |
|---|---|---|---|
| `0001-…` | The server | `b1b9e5a80c189ae7a23c1c8289e8255576938547` | `52c004d2faa0887a7d0f4c3c6439ef6119e591c828f0ccb3902198e18eef20ee` |
| `0002-…` | The screens | `6e8bc90bd90ac103cafff2dc817aeaa5259d06b8` | `27ad353276139a2510b183ce0d5c65ae1ad66a0319f1bd027c6f6af4bf807b5f` |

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

The fifth cut, tree `6e8bc90bd`, differs from the fourth, tree `ebb92c687`, by one number and two comments in the workflow file. On the fourth:

- Switch ledger: every hunk has a box, after each patch. Lint: no errors.
- `test:student-first-sign-in:emulator` (new): green. Before the patches: 3 pass, 16 fail.
- The new browser journey: green.
- The full platform suite: 24,963 tests, 14 failures. Thirteen need commit signing and pass where they can sign. The fourteenth found that the browser job had no spare minutes for the new journey. The fifth cut gives it ten more, and the test is green.
- On the third cut, by this lane and again by audit six: the student deletion, roster link, callable boundaries and callable isolation jobs were green, and the isolation table did not change.

## Cuts

This is the fifth cut; the four before it are replaced. The second mended what the full suite and the callable isolation job found. The third takes in audit six's changes:

- A student who is in no class yet is told to ask their teacher to add them. Before, they could set up; now they cannot until they are in a class.
- A deactivated student sets nothing up.
- Reset PIN is good for seven days for every student.
- A permanently deleted student leaves no address in the administrator's log.
- Student Access says that a new class code ends a wait.

The fourth takes in audit six's second list:

- The seven days of a Reset PIN hold for connecting a Google account too.
- One rule moved to the file that already holds its kind, as the single-class guard asks.
- The browser journey waits for the right form before it types. It could fail on a busy machine.

The fifth gives the browser job in the workflow ten more minutes, for its new step.

**On the day it goes out:** a student whose PIN was reset more than seven days before, and who has not chosen a new one, needs Reset PIN pressed again. The page tells them so.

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
| `serverCallableHarness` (a helper) | It hands the tests one more of the server's own functions |
| `ciFirestoreSplit` | The new emulator suite is on its list |
| `districtStampStoredUnmerged` | Two new log lines are on its list, and the first PIN is off it: it now hands in the stored record |
| `unissuedDistrictRefusedFirst` | The unlink is on its list of callables that refuse first |
