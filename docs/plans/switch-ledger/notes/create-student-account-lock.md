# createStudentAccount's lock: why each box

Slice CSA (from the pasted-list rostering lane, `claude/lane-pasted-list-rostering`), cut on `main` at `62d65bd54`.
It closes the limit audit two noted on `main`: `createStudentAccount` checks that an ID is free with plain reads and
then writes one atomic batch, so two calls for the same ID at the same moment (two tabs, or a resend after an unknown
outcome while the first call is still running) could both pass the checks and both write.

**The lock is the sign-in key, `studentAliases/{studentIdKey}`.** It is now created (`batch.create`), not set with
merge. Two calls for one ID write the same alias document, because the key is the normalised ID, so the second
commit fails with ALREADY_EXISTS. The batch is all or nothing, so none of the loser's three documents is written:
the roster record `grades/{id}`, the alias, and the `adminAuditLog` line. The function writes no other document;
`inviteStudentToClassLiveChallengeSafely` runs only after a successful commit. The read-only checks already refuse an
existing alias, so the merge never merged into anything, and a create refuses nothing that a set allowed. The loser
hears the checks' own `already-exists` with the same words. Why not the roster record: a source contract
(`studentIdentityServerContract.test.mjs`) finds the roster write by its text, and the brief asked for every existing
test of the function to stay unchanged; the alias is just as sound a lock, being the "this ID is taken" record that
sign-in reads.

What does not change: the callable's request and response, its error codes and words, the district stamp path
(`withCallerDistrict`, `districtStampFor`, the alias stamp's `stored: aliasSnapshot`), every switch, rules and indexes.
`node scripts/functions-manifest.mjs --compare origin/main`: every function's deploy definition is identical (268); only
createStudentAccount's code changes.

**No path through the function legitimately writes onto an existing sign-in key.** The refusal
`if (aliasSnapshot.exists || caseInsensitiveExisting)` comes before the only write to the key (`batch.create`), and
nothing else in the function writes it. `tests/platform/createStudentAccountLock.test.mjs` holds this both by the
function's source and by running it:
- an existing key with no roster record, a key that points at another student, and a roster record with no key are
  each refused with nothing written and no invite sent;
- a call that loses the race, when the key and record are created after its checks, writes none of its three
  documents and sends no Live Challenge invite (the harness records every invite);
- the control: a winner writes the three documents in one commit, then invites.

When the fix is undone (set with merge), three of the four tests fail. With the existing-key refusal removed, only
the source test fails, because the create still refuses at commit: the lock is the backstop.

**Other writers of a new student's `grades/{id}` that do not go through this key** (the lead's residual check; named,
not fixed):
- **No other server function creates a new student's roster record.** The only whole roster write in `functions/` is
  this function's `batch.set(rosterRef, …)`. `linkGoogleAccount` (`classroomFunctions.js`) writes the key with merge
  and merges `linkedEmail` into `grades/{id}`, but only after reading that the roster record exists (it refuses
  otherwise), so it cannot race the creation of a new ID. `combineStudentAccounts` writes into an account that
  already exists. `saveClass` and `migrateClassesFromPeriods` create classes, not students. Every other server write
  to `grades/{id}` updates or merges into a student who already exists.
- **The Firestore rules still allow a browser to create `grades/{id}`** (`match /grades/{studentId}`: `allow create`
  for any `teacher()`, or for `ownsStudent(studentId)`), with no key. No code in `src/` does it today: every browser
  write found updates an existing record or reads one in a transaction. If one did, and raced this function, this
  function's `batch.set(rosterRef)` would overwrite that bare record, as it always has. This change neither widens nor
  narrows that.
- **The pasted-list screen (slice P)** calls this function once per row, so it goes through the lock.
- **There is no bulk import or transfer-in path in this repository.** The operator script `student-identity-repair.mjs`
  adds names to existing records; the district fixtures under `scripts/lib/` are for the emulator.

**A residual, named and not fixed:** the leading-zero rule ("0015" and "15" are one district number) is still a plain
read (a query over `sisStudentId`). Two different spellings of one number sent at the same instant could both pass.
Locking that would need a query inside a transaction over `grades`, which would contend with every grade write, or a
new lock collection. Both are out of scope here.

Boxes: (d) 3, (c) 3. None (a), none (b), none (e).

- **(d) a fix:** the alias write becomes `batch.create` (two hunks: the call and its dropped `{ merge: true }`), and
  the losing commit's ALREADY_EXISTS is answered as `already-exists` with the checks' own words, not `internal`. With
  every switch off, behaviour changes only in the race.
- **(c) no behaviour change:** the already-exists words are named once (`takenMessage`) and the check uses them; one
  comment.

Held by `tests/integration/callableBoundaries/createStudentAccountRace.test.mjs`
(`npm run test:callable-boundaries:emulator`). It uses real Auth emulator tokens over the callable protocol, and every
batch commit is held until both calls reach theirs, so the race is certain rather than likely. It covers:
- two calls at once: exactly one created, the other `already-exists`, and the project gains exactly one roster record,
  one alias and one audit line;
- a resend while the first call is still running;
- a retry after a dropped response: `already-exists`, and nothing written;
- one call alone: the same response and documents as before.

Two deliberate breaks were made: going back to set-with-merge, and dropping the ALREADY_EXISTS mapping. Each turned
the two race tests red. The unit harness (`tests/platform/helpers/serverCallableHarness.mjs`) learned `batch.create`
with Firestore's meaning (an existing document fails the whole commit with code 6), and every existing unit test of
the function passes unchanged.
