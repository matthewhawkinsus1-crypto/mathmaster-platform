# Set-up codes, one for each student

The owner's Q670 (yes, 28 December 2026). Two patches, in this order, on top of the two in `../student-first-sign-in/`, whose last tree is `ebb92c687f046b125bb0f4a8f0093d4f076550d6`. The design is `docs/plans/2026-12-28-student-set-up-code-design.md`.

| Patch | What | Tree after it | sha256 |
|---|---|---|---|
| `0001-…` | The server | `6ac7182b9772300f9f73a379dfde7676795dd3cc` | `aeb3c85f334b6da885bf74d37651c846c340466b126bee8ac108948d634d1de3` |
| `0002-…` | The screens | `a51a6f807d757fb268295421d8ff4e8a58f08ee8` | `436951e10ee57610fd98f07093a376184c7c0de07f4d669351bc56ff3113c711` |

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

This is the second cut. It sits on the fourth cut of the first series, and mends an error when a student whose class has no period connected Google with a code.

On tree `a51a6f807`:

- `test:student-first-sign-in:emulator`: 36 of 36. Twelve are new, one of them 150 students in five classes in one go.
- `test:student-first-sign-in-browser:emulator`: green. New in it: the administrator turns codes on, the teacher prints a sheet, a student sets up on a phone with a slip, and a teacher makes one code.
- Callable isolation: on the cut before, the table was made again in the emulators. It gains one row, for the new function, and no other row changed. A teacher and a student of another district are refused, and nothing of the class is read.
- Switch ledger: every hunk has a box, after each patch. Lint: no errors.
- Being run on this tree: the full platform suite, and the student deletion, roster link, callable boundaries and callable isolation jobs.
- Not tried: printing on a real school printer. The page was checked as a PDF, one class to a page.

## Tests changed

None was skipped or loosened.

- `tenancyInventory`, `districtRequestCoverage`, `districtStampStoredUnmerged`, and the callable isolation cases and tables: lists that the new function or its log line joins.
- `studentSignInDistrict`: a first set-up now also reads the switch, so its exact list of reads has one more. An ordinary PIN sign-in reads nothing more.
- `studentIdentityContract`: its stand-in database can now read a single record, as the teacher's list does for the switch.
