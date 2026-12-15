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
  - I2 (#789's review, the audit's widening): a plan is written only when the rule's dry run previewed every student (planned, with counts); each byStudent entry is marked planned and `--execute` refuses a file without a planned entry for every student; a run that finished every student but not as its dry run said is `done-with-mismatch` (KG23 counts it by what it actually deleted); a student the rule's answer leaves out is failed (`no answer`); `--verify` line 2 fails on a dry-run answer that is not planned or notFound, line 3 on a search without counts. Held by purge emulator tests 20 to 27 and the unit tests named "the lead's I2", each mutation-checked.
  - Three existing unit tests now expect `done-with-mismatch` where they expected `done`: "the audit's P1: a planned student gone from the roster…", "the break rehearsal's KG19 and KG18…" and "a student already gone comes back notFound…". In each, a planned student was gone before the run, so the run deleted one roster row fewer than its dry run said. Before I2: outcome `done`, though `actualEqualsPlanned` held a false and the command line printed FAIL and exited 1. After: outcome `done-with-mismatch`, every student still finished, and the note "what the run deleted is not what the plan's dry run said, in: deleted grades", all asserted. The status now tells the truth; nothing was loosened. Two unit stand-ins for the rule now answer as the real rule does (one planned answer with its counts per student, instead of an empty list), their asserted text unchanged.
  - The sweep (item 7): every `??` and `?.` in `scripts/lib/studentPurge.mjs` that reads the rule's answer (the plan's dry run, a run's answer, `--verify`'s dry run and its search), and what became of each.
    - **Fixed: the plan's dry run.**
      - A student missing from `results` was read as nothing. It is now "no answer", and the plan is refused.
      - `totals` or `byCollection` missing, or `byCollection` without object `deleted` and `rewritten` groups: the plan is refused.
      - A planned answer without object `counts.wouldDelete` and `counts.wouldRewrite` is "planned without its counts", and the plan is refused. The `entry.counts?.wouldDelete ?? {}` that builds byStudent stays, but it now reads only answers already checked to have both.
    - **Fixed: a run's answer.**
      - A student missing from `results` is failed with "no answer", where it used to be dropped.
      - A run whose answer has no `byCollection` gets a note, "actual leaves out what that run deleted", and makes the status `done-with-mismatch`. It is no longer read as a run that deleted nothing.
      - asPlanned no longer adds `byStudent[id] ?? {}` for a finished student without a planned entry. It is null, with a note.
    - **Fixed: `--verify`.**
      - Line 2: a planned student missing from the dry run's `results` is "no answer" and FAILs the line. So do failed and out of scope answers. A dry run whose `byCollection` is not shaped FAILs the line too, where `?? {}` used to read it as touching nothing.
      - Line 3: a search without `byCollection` throws, so the line FAILs. It used to read as finding nothing.
    - **Left, with the reason.**
      - KG23's `theirs.byCollection?.deleted ?? {}` and `receipt.actual?.deleted ?? {}` (another plan's receipt): a missing value subtracts nothing, so line 4 can only get stricter, never pass a loss.
      - `actualEqualsPlanned`'s `?? 0` per collection: in a shaped byCollection, a collection absent from one side means none there. Both sides are checked first: the plan's at the plan, and the run's by the note above.
      - `wouldTouch`'s `?? {}` in line 2: it runs only where the shape check has already failed the line, or on a shaped byCollection.
      - `dryRunProblem`'s `error?.code ?? 'unknown'` and `reason ?? 'unknown'`, and the same in the run's failure counts: these are words in a reason, never a count.
      - `found?.read ?? 'every'` in line 3: the wording of a PASS that the shape check has already earned.
      - `collectionsAtPlan`, `fingerprintsAtPlan` and `dry.byCollection?.deleted?.[c] ?? 0` in line 4: the tool's own file, written at the plan from an answer already shape-checked. A file without the counts FAILs line 4. The fingerprints are information only.
      - The journal, the reviewed plan and the receipt (`journal?.finished ?? {}`, `reviewed.leftOutForClass ?? []`, `row.createTime ?? null`, `receipt.dryRunSha256 ?? null` and the like): these are the tool's own files, not the rule's answer, and each is held by its own refusal.
  - I4 (the audit's low, carried twice): `--verify` takes the ticket's `--dry-run-sha256`, as `--execute` does. When it is typed and the dry-run file on disk is not that file (edited after the plan, or not there), `--verify` refuses before it reads anything. It prints the sha it checked against, marked "the one typed", or else "compare it with the ticket". `--dry-run-sha256` without `--execute` or `--verify` is still refused. Held by purge emulator test 28 and the unit test "the audit's low, carried twice…", each mutation-checked: the library check off, a missing file passing, the command line not passing the sha, and the command line refusing the flag with `--verify` are each caught.
  - I5 (the audit's nit on I4): an untyped `--verify` with no dry-run file says "none (no dry-run file)", never "sha256 null". The line is one library function, `checkedAgainstLine`, used by the command line. Held by the unit test "the audit's nit on I4…" and by emulator test 28's last step. Mutation-checked, each caught: the null branch removed; the command line printing the old inline line.
- `tests/platform/rolePolicy.test.mjs`: the audit lane's `643755509`, taken whole. The root-admin scan lists callables by what deploys rather than by the text `exports.X = onCall(`, which lost `permanentlyDeleteStudent` when it became `Object.assign(onCall(…))` in this slice. On this slice it is red without the change and green with it (16/16). It is mutation-checked: a gate swapped for `requireTeacher` on `permanentlyDeleteStudent` fails it.
- `tests/platform/assignmentPrivacy.test.mjs`, `preproductionReset.test.mjs`, `studentAssignmentOverrides.test.mjs`: the audit lane's re-anchor (`19914f26c`). The deletion's steps now sit in the functions from its gate (`findStudentForDeletion`) to the callable, so these tests read that run of declarations rather than the callable alone. The assertions are unchanged. Each is red on this slice without the change. Mutation-checked here: removing the Class Points cleanup fails `preproductionReset`, and removing the assignment-document scrub fails `assignmentPrivacy`.
