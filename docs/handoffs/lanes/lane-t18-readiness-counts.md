# Lane, track 18: read-only counts and dry-run clean-ups for readiness lines 12, 19 and 22

Branch `claude/lane-t18-readiness-counts`. Base `ad2e1ba374aa7a25847181ff51889fd07c052b81`, tree `e0e6a530627c`.
The branch was opened on the lanes lead's page, not on the base, so its first commit joins the two with the base's tree byte for byte. Nothing was force-pushed.

**State: cut, and sent to its auditor (branch `claude/lane-audit-t18`); no verdict yet. NOT READY yet.** Nothing was run against anything real.

## The piece

`slice-patches/lane-t18-readiness-counts/01-READINESS-COUNTS.patch`, sha256 `673eaaaca09259e779e685bfbd0f87074d3248c7f6d8c49ed2779adc04aa2bbc`, tree before `e0e6a530627c`, after `a280bb730800`. For the owner: `docs/handoffs/lanes/lane-t18-owner-page.md`.

## What each line counts, and what the clean-up may do

| Line | Counts | The clean-up may | Left for a person |
| --- | --- | --- | --- |
| 12 | Student records in no class, or whose class was deleted | Write the class where a student has no class and exactly one active class has their period (the platform's own rule, `studentsInClass`) | A deleted class; taken out of a class; no class or several for the period; a class with no teacher; anything pointing at another district; a combined account; sign-in turned off |
| 19 | Student records whose teacher is not their class's | Copy the class's teacher onto the record (as `saveClass` does) | A class with no teacher; a teacher not known to be this district's |
| 22 | Assignments in no class | Write the district where a named teacher is this district's, or the assignment is older than any other district's record | One naming another district's teacher; one nothing proves |

Line 22 is also NOT READY while the two-district rules are not on. That is a setting, not a record, and nothing here touches it.

## How the change is held back

- Without `--execute` it reads only and writes no file. Any flag that belongs to writing is refused without it.
- `--execute` needs the project typed twice, the dry run's count AND its code typed back, the owner's name, a new private folder outside the repository, and `--i-understand-this-writes`. It reads everything again first, and refuses if anything differs.
- Each record is judged again in the transaction that writes it. Only the listed fields are written. Nothing is deleted.
- For a student it also queues the server's own job that moves who may read their work, in the same commit. If an administrator's move is still under way, the student is left.
- The undo puts a field back only where it still holds what the run wrote.

## What was run

- `npm run test:district-readiness:emulator`: 26 of 26 (14 that were there, 12 new). The new ones compare every document, with its stored times, and every account, before and after each dry run and each refusal, and hold the counts equal to the report's own.
- `tests/platform/readinessRecords.test.mjs`: 5 of 5, and the three tests that hold every operator tool to its default, its privacy and its typed project.
- Mutation check: 32 breaks by hand. 31 went red. One stayed green (the undo's second look inside its transaction); a check was added, and it went red.
- Lint: no warning in a file of this patch.
- Switch ledger: the patch changes nothing under `functions/` or `src/`, and the ledger's answer is the same with it and without it. That answer is not 0 for the base itself, measured from here: 4 hunks with no box and 8 recorded hunks gone, all the base's own (its last records were measured on main).
- The whole unit suite: see the last section.

## Not run

- CI's plan for these files is `full-platform-suite.yml` alone. Of its emulator suites, only district-readiness was run. None of its browser jobs, audits or builds was run: no file they load changes.
- No first-load measurement: no file under `src/` changes.
- The patch does not apply on `main` alone: it needs the base's own operator-tool tests.

## Known limits

- An assignment's age is the time the database made the record. In a database restored from a copy that time is the restore's, so there the "older than any other district" kind proves nothing: leave it out with `--kinds names-this-districts-teacher`.
- The count and the clean-up read every student record, or every assignment, once per run.
- Once line 22's district is taken back by the undo, the server may write it again when it next saves that assignment.

## Questions for the owner (sent to the lanes lead)

1. May line 12 stop counting accounts that were combined into another one? Nobody can sign in with them, and they are in no class by design, so the line can never read READY while there is one. Recommended: yes.
2. For line 19, where a student's record names a different teacher from their class's: may the class decide? That teacher stops seeing the student in their list and the class's teacher starts to. Recommended: yes, after looking at the count.

## The whole unit suite

Run in CI's four parts on the patch's own tree: 25,570 tests, 25,568 passed, 0 failed, 2 skipped. The patch skips no test, so both skips are the base's.
The tool tests (`tests/tools`): 2,165 of 2,165.
