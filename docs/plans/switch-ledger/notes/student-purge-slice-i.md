# Slice I (the student deletion runner and the scoped student purge): why each box

Cut on `main` `7309f4dc9` merged with `claude/pr-h-operator-load-guard` `1cb24b0c3`. Against `main`, this slice adds 82 hunks in 9 files: (b) 2, (c) 0, (d) 80, (e) 0. The boxes are in the records next to this folder (`../functions/…`). The reasons are the ones the two lanes gave on their branches (`rostering-designs.md`, `connectors-rostering.md`), restated here so that the slice carries them. The pilot report (slice Q) is left out, and so are its stage `pilotMembers` and its deletion hook.

## (d) a fix: 80

No switch is involved. Each hunk changes only what a permanent deletion does, and only the root administrator runs a deletion (`permanentlyDeleteStudent`, `permanentlyDeleteStudents`, and the operator's `scripts/purge-students.mjs`, which calls the batch and refuses to run against a live project unless vouched).

- **`functions/accountsFunctions.js` (34): the deletion regrouped into one runner.**
  - A deletion stopped at any stage is finished by running it again. The identity records go last and the roster row the very last, after the audit entry. The receipt is made once and kept on the roster row, and the audit entry is written once.
  - `dryRun: true` runs every finder and writes nothing.
  - A real run counts by collection, as its dry run does.
  - The batch `permanentlyDeleteStudents` follows the contract below.
  - Six of these hunks differ from the lane branch, because the pilot hook's lines sat inside them there. Their reason is unchanged.
  - Held by `tests/integration/studentDeletion` (`npm run test:student-deletion:emulator`, 46/46 on this slice):
    - a first run fails just before each stage, half-way through the largest stage, and at the per-student collections and the identity records; it is then run again and held to every check a single run is held to;
    - a dry run leaves the database and the accounts unchanged;
    - a real run's `byCollection` equals its dry run's and what changed in the database.
- **`functions/lib/studentDeletionStages.js` (1, new): the stage list** for a run that stops part-way. It is cut without `pilotMembers`. Held by the same suite, which fails a run just before each listed stage.
- **`functions/lib/dryRunWrites.js` (1, new): the dry run and the count mode.** Every write is recorded instead of made, or, in a real run, recorded once it is made. Held by the dry-run and `byCollection` cases of the same suite.
- **`functions/lib/studentDeletionBatch.js` (1, new, attached to `permanentlyDeleteStudent` as the purge tool's library; it is not a deployed callable): the batch.**
  - Its contract: each student found before anything is written; a missing student listed as not found; one failure not stopping the rest.
  - `expectedScope` refuses a student whose roster row now names another district or class, and writes nothing for them. With no `expectedScope`, nothing more is read.
  - `rowCreateTimes` refuses a returning student, whose roster row exists with a createTime other than the one the plan read.
  - Held by the batch cases of the deletion suite, and by `tests/integration/studentPurge` (`npm run test:student-purge:emulator`, 19/19).
- **`functions/lib/studentOwnWorkErasure.js` (18) and `functions/lib/studentSharedRecordScrub.js` (23): groups 1 and 2 for several students at once.** The shared collections are read once.
  - The status copies are read in each student's own district (`districts/{district}/status`, by name, through the shared-settings accessor). The shared `disciplineStatus` singletons are read only for the default district's students, and a deletion changes no other district's settings.
  - Held by the deletion suite (a batch of three equals three single deletions on the seed; a row with no district and a row stamped for another district, each red first), and by `tests/platform/studentSharedRecordScrub.test.mjs` and `deletedStudentResidue.test.mjs`.
- **`functions/platformFunctions.js` (2): the presence archive** writes nothing for a roster row marked for deletion, because presence is now deleted while the row still stands. Held by `tests/platform/deletedStudentResidue.test.mjs` (red without it). The `stampCreated*` hunks of this file on the lane branches belong to slice J and are not here.

## (b) loaded by nothing deployed: 2

- **`functions/lib/studentTraces.js` (1, new): `findStudentTraces`.** A read-only search of where students are still named, for the purge's `--verify` step. Only `scripts/lib/studentPurge.mjs` requires it, and no function or browser file does. Held by `tests/platform/studentPurge.test.mjs` and the purge emulator suite (the `--verify` cases).
- **`functions/shared/connectionProbe.js` (1, new): the one place that names `grades/test_connection`.** Only operator scripts ask it (in this slice, the student purge), and no function or browser file requires it. The deployed code's own `test_connection` checks are unchanged. Held by `tests/platform/studentPurge.test.mjs` and the purge emulator suite.

## Not in the ledger's scope, carried with the slice

- `scripts/purge-students.mjs`, `scripts/lib/studentPurge.mjs`, `scripts/lib/purgeVouch.mjs`: the operator tool and its vouch for a live project. Each is held by its unit test and by the purge emulator suite.
- `tests/platform/rolePolicy.test.mjs`: the audit lane's `643755509`, taken whole. The root-admin scan lists callables by what deploys rather than by the text `exports.X = onCall(`, which lost `permanentlyDeleteStudent` when it became `Object.assign(onCall(…))` in this slice. On this slice it is red without the change and green with it (16/16). It is mutation-checked: a gate swapped for `requireTeacher` on `permanentlyDeleteStudent` fails it.
- `tests/platform/assignmentPrivacy.test.mjs`, `preproductionReset.test.mjs`, `studentAssignmentOverrides.test.mjs`: the audit lane's re-anchor (`19914f26c`). The deletion's steps now sit in the functions from its gate (`findStudentForDeletion`) to the callable, so these tests read that run of declarations rather than the callable alone. The assertions are unchanged. Each is red on this slice without the change. Mutation-checked here: removing the Class Points cleanup fails `preproductionReset`, and removing the assignment-document scrub fails `assignmentPrivacy`.
