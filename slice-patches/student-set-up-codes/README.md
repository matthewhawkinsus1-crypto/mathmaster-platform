# Set-up codes, one for each student

The owner's Q670 (yes, 28 December 2026). Two patches, in this order, on top of the two in `../student-first-sign-in/`, whose last tree is `ebb92c687f046b125bb0f4a8f0093d4f076550d6`. The design is `docs/plans/2026-12-28-student-set-up-code-design.md`.

| Patch | What | Tree after it | sha256 |
|---|---|---|---|
| `0001-…` | The server | `b87bfd80e8dabb4b1cfced7b47d3f7733e1ef668` | `36162734a60d54f531a30737a8053b8479b9affd3afd10cc885475547d00d865` |
| `0002-…` | The screens | `57416593e51fd775fbe293bf5e26bfa3aee072f5` | `f7cf27bb55bf9d570558ecce919cbc49fa65eafc615b2be5106d05b341e2e959` |

All four patches were applied in order with `git apply --index` to a clean checkout of `37c44e455586` and gave these trees.

**It is off as shipped.** The administrator turns it on under Administration, before the owner's students are loaded. The server and the screens go out together. No change to `firestore.rules`, no index, nothing to run on stored records. There is one new server function, `manageStudentSetupCodes`.

Two things can be seen while it is off: the box a student types the class code in is called "Code from your teacher", and Administration has a "Set-up codes: off" card.

What everyone sees, on and off, is in `docs/plans/switch-ledger/notes/student-set-up-codes.md`.

## First load, gzip bytes

| | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| With a student's first sign-in | 138,030 | 666,980 | 787,626 |
| With set-up codes too | 138,098 | 667,056 | 787,714 |
| Added by these two | 68 | 76 | 88 |
| Added by all four, over `37c44e455` | 342 | 326 | 321 |

## Checks

This is the third cut. It sits on the fourth cut of the first series. The second mended an error when a student whose class has no period connected Google with a code. The third adds one line to one test's list (`gradesIndexExemptions`, below) and changes nothing else, so the checks here were run on the second cut, tree `a51a6f807`:

- `test:student-first-sign-in:emulator`: 36 of 36. Twelve are new, one of them 150 students in five classes in one go.
- `test:student-first-sign-in-browser:emulator`: green. New in it: the administrator turns codes on, the teacher prints a sheet, a student sets up on a phone with a slip, and a teacher makes one code.
- Callable isolation: green. On the first cut the table was made again in the emulators. It gains one row, for the new function, and no other row changed. A teacher and a student of another district are refused, and nothing of the class is read.
- Switch ledger: every hunk has a box, after each patch. Lint: no errors.
- Student deletion, roster link and callable boundaries: green.
- The full platform suite: still running. So far its only failures are seven that need commit signing, which pass where they can sign, and seven in `gradesIndexExemptions`, which the added line mends (25 of 25 with `singleClassGuard`).
- Not tried: printing on a real school printer. The page was checked as a PDF, one class to a page.

## Tests changed

None was skipped or loosened.

- `tenancyInventory`, `districtRequestCoverage`, `districtStampStoredUnmerged`, and the callable isolation cases and tables: lists that the new function or its log line joins.
- `studentSignInDistrict`: a first set-up now also reads the switch, so its exact list of reads has one more. An ordinary PIN sign-in reads nothing more.
- `gradesIndexExemptions`: it lists each place that asks for a class's students through the shared filter. The new function is one more.
- `studentIdentityContract`: its stand-in database can now read a single record, as the teacher's list does for the switch.
