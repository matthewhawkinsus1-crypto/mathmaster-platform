# An operator's run names one district

Three operator tools make one pass over the whole project and write one `adminAuditLog` entry for the run:

- `scripts/apply-upward-regrade.mjs` (entry `regrade_upward_d8`)
- `scripts/migrate-integrity-override-notes.mjs` (entry `integrity_override_notes_migration`)
- `scripts/student-identity-repair.mjs` (entries `student_identity_backfill` and `student_identity_backfill_rollback`)

With one district that pass is that district's. With two it would cross them, and its entry would belong to
neither. Each tool now takes `--district <id>` (`scripts/lib/operatorRunDistrict.mjs`).

## What `--district <id>` does

- Only that district's students' roster rows (`grades/{id}`) are counted, planned and written. A row of another
  district is left as it is and counted (`another-district`, `gradeDocsOfAnotherDistrict`,
  `studentsOfAnotherDistrict`). A row that names no district, once a second district is known, is left too and
  counted apart (`no-district`, `gradeDocsNamingNoDistrict`, `studentsNamingNoDistrict`): it is most likely the
  operator's own, waiting for the backfill. Each tool prints both counts.
- The run's own `adminAuditLog` entry carries `district`.
- The district must be one MathMaster knows: the program's own list, or a record marked active, valid or not. Else
  the run is refused before any student's record is read. So a district whose record is still being set up,
  suspended or ended cannot be named: its students cannot be repaired by name while it is so.
- A row whose district changes between the plan and the write is left as it is.
- In the identity repair, what is on file for another district's students (a creation audit, a Classroom roster
  link, an alias, a directory link, a credential) is left out of the plan, and no Google profile of a student on
  another district's roster is read. The six collections are still read whole, projected, and another district's
  rows are dropped in memory. A directory link with no roster row at all is kept, whoever's it is, and its profile
  is read as before.
- The identity repair's way back (`--rollback <runId> --district <id>`) reads the entry of the run it undoes. Where
  that entry carries the same district, every row that run stamped is taken back unless it now names another
  district: a row naming none included, since that run filled it as its own and no other run could take it back.
  Where the entry carries another district the rollback is refused. Where it carries none (a run from before), a
  row naming none is taken back only while one district is known. The rows the run stamped that are left are
  counted apart (`stampedLeft`: of another district, naming none), in the prompt, the printed summary, the report
  and the rollback's entry. The printed `Undo:` line carries `--district`.

## Left out

- While one district is known, a run is exactly as before: every row, no `district` on the report or the entry, no
  new count. The one new read is the district records, once, before the run.
- A run that names none is refused before any student's record is read, dry runs included, from the moment a
  second district is known or another district has a record of any status (still being set up, active, suspended,
  ended): such a district has students' rows too, and a pass over the whole project would write them.
- Two rules, on purpose. "Known" is the server's own rule (`functions/lib/oneKnownDistrict.js`
  `onlyKnownDistrict`): the program's list, and every record marked active, valid or not. It decides whose a row
  naming no district is. Whether a whole-project pass may run is the stricter rule above.
- If the district records cannot be read, the run is refused: a second district is not ruled out.

## A row that names no district

While one district is known it is that district's, as the server takes it. Once a second is known it is nobody's:
a run for a district leaves it alone and counts it apart. Readiness line 3 counts such rows. Give them their
district (the backfill) before a second district's record is made active.

## Not changed

- `scripts/restore-question-repair-copies.mjs`: its run is one lesson's, and its entry already carries that
  lesson's district.
- `scripts/pay-late-pass-bonus.mjs` already takes `--district`; its rule for when it is required is its own
  (`claimRequired`).
- No switch is turned on, nothing under `src/` or `functions/` changes, and nothing is deployed.

## Tests

`tests/platform/operatorRunDistrict.test.mjs` (the rule, and each tool's argument),
`tests/platform/upwardRegrade.test.mjs` (the re-grade's run),
`tests/integration/integrityNoteMigration.test.mjs` and
`tests/integration/studentIdentity/studentIdentityRepair.test.mjs` (the other two, on the Firestore emulator), and
`tests/integration/studentIdentity/operatorToolsAsProcesses.test.mjs` (each of the three run as a process on the
emulator, as an operator runs it).
