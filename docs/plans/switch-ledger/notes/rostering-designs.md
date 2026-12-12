# The rostering lane's boxes

Every hunk this lane has beyond `main` is the owner's per-student deletion rule (decision 60) and the lead's decisions of 2026-12-12 on it. Each is **(d) a fix**: it changes what a permanent deletion does, and nothing else; no switch is involved, and a deletion is run only by the root administrator.

- **A deletion stopped at any stage is finished by running it again.** The identity records go last, the roster row the very last, after the audit entry (`functions/accountsFunctions.js`); the receipt is made once and kept on the roster row; the audit entry is written once. Proven by `tests/integration/studentDeletion`: a first run failed just before each of the fifteen stages (`functions/lib/studentDeletionStages.js`, generated from its list), half-way through the largest stage, and at the per-student collections and the identity records, then run again and held to every check a single run is held to.
- **The presence archive** (`functions/platformFunctions.js`) writes nothing for a roster row marked for deletion, because presence is now deleted while the row still stands: `tests/platform/deletedStudentResidue.test.mjs` (red without it).
- **A dry run** (`functions/lib/dryRunWrites.js`, `dryRun: true` on `permanentlyDeleteStudent`) records every write instead of making it: the suite proves the database and the accounts unchanged, and a real deletion then doing what the dry run said.
- **The batch** (`functions/lib/studentDeletionBatch.js`, loaded by nothing), and groups 1 and 2 for several students at once (`functions/lib/studentOwnWorkErasure.js`, `functions/lib/studentSharedRecordScrub.js`): a batch of three equals three single deletions on the seed, the shared collections read once; each clause of the batch's contract is a suite case.

Mutations caught for each are listed in `docs/plans/2026-12-11-student-deletion-trace.md`.
