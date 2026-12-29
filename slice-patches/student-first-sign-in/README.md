# A student's first sign-in and who may set it up

Two patches, in this order, on `9c9f13f819e7e6a59a4f9a035f23c8c2bb7a4ef7`, the end of the district releases. They go out together: the server and the screens.

| Patch | What | Tree after it | sha256 |
|---|---|---|---|
| `0001-…` | The server | `fce73ba97edbb9b3d6ca6f2e3618c92cf6d8381f` | `04647c72cb4842930638db149f319f14a1ad0afc65a079f18dd323bb2e8fedc7` |
| `0002-…` | The screens | `ac0d0fdf1bad11448ce2883186ababb2a2e376ab` | `95ce2802db9da4ea747de3f06a899e599da632187ea450a6bf2b070e84325c61` |

Each was applied with `git apply --index` to a clean checkout and gave the tree above.

What a student, a teacher and the administrator see is in `docs/plans/switch-ledger/notes/student-first-sign-in.md` (patch 1). No switch, no change to `firestore.rules`, no index, nothing to run on stored records.

## First load, gzip bytes

The build stamp was held fixed, so the same code always measures the same.

| | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| `9c9f13f81` | 137,753 | 667,385 | 788,034 |
| With both patches | 138,030 | 667,662 | 788,312 |
| Added | 277 | 277 | 278 |

## Checks

**The sixth cut is the fifth on a newer base**, `9c9f13f81`, tree `3e6118ccb1e2`. Every line it adds or removes is the same, but for the tests named under Cuts. On it: switch ledger clean, lint no errors, and every test file these patches change is green. The seventh cut mends one count in a tool test, `runCiPlanLocally`, which the platform suite does not run; nothing else differs. All 2,165 tool tests pass on it. The full platform suite and the emulator and browser jobs are running.

On `37c44e455`, before that:

The fifth cut, tree `6e8bc90bd`, differs from the fourth, tree `ebb92c687`, by one number and two comments in the workflow file. On the fourth:

- Switch ledger: every hunk has a box, after each patch. Lint: no errors.
- `test:student-first-sign-in:emulator` (new): green. Before the patches: 3 pass, 16 fail.
- The new browser journey: green.
- The full platform suite: 24,963 tests, 14 failures. Thirteen need commit signing and pass where they can sign. The fourteenth found that the browser job had no spare minutes for the new journey. The fifth cut gives it ten more, and the test is green.
- On the third cut, by this lane and again by audit six: the student deletion, roster link, callable boundaries and callable isolation jobs were green, and the isolation table did not change.

## Cuts

This is the eighth cut; the seven before it are replaced. The second mended what the full suite and the callable isolation job found. The third takes in audit six's changes:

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

The sixth moves both patches to the newer base. `signInUnderClaimRequired` clashed there and keeps both sides: the base's switches and this list of log lines. `studentSignInIdNotOnRoster` had gained a line that expects one count of wrong tries; it now checks each count.

The seventh mends `runCiPlanLocally`, a tool test the after-release lane found red. It counts the browser journeys, which are now seven.

The eighth mends the two-district rehearsal, step 4e, and its row in `docs/plans/2026-12-11-two-district-rehearsal.md`. The rehearsal showed that choosing a first PIN over a sign-in record of another district overwrote it. It is now refused and nothing is written, because these patches read that record in the step that writes it. The test's reset also has a date now. All 28 steps pass.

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
| `twoDistrictRehearsal`, step 4e | A first PIN over another district's record is refused, where it was overwritten; and a reset with no date does not stand |
| `runCiPlanLocally` | It counts the browser journeys: seven |
| `unissuedDistrictRefusedFirst` | The unlink is on its list of callables that refuse first |
