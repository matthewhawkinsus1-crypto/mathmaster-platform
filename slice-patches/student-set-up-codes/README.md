# Set-up codes, one for each student

The owner's Q670 (yes, 28 December 2026). Two patches, in this order, on top of the two in `../student-first-sign-in/`, whose last tree is `adfcfe1c81a73141427d43c91c9a802d71e4a911`. The design is `docs/plans/2026-12-28-student-set-up-code-design.md`.

| Patch | What | Tree after it | sha256 |
|---|---|---|---|
| `0001-…` | The server | `8d6376e0c93f0853a92f8035bee481add39c6d98` | `213a5896d26ce3c091c58c390db521eae2060395a696360580f57e210f20c3f4` |
| `0002-…` | The screens | `afef6049aa084c60cba8c48d8439ff356375610d` | `d5c7d9fbbc1a26b3aab555840e19c5e146e512f03a0ee95d4bf365bb4230c632` |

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

On tree `afef6049a`:

- `test:student-first-sign-in:emulator`: 35 of 35. Twelve are new, one of them 150 students in five classes in one go.
- `test:student-first-sign-in-browser:emulator`: green. New in it: the administrator turns codes on, the teacher prints a sheet, a student sets up on a phone with a slip, and a teacher makes one code.
- Callable isolation: the table was made again in the emulators. It gains one row, for the new function, and no other row changed. A teacher and a student of another district are refused, and nothing of the class is read.
- Switch ledger: every hunk has a box, after each patch. Lint: no errors.
- Still to run on this tree: the full platform suite, and the student deletion, roster link and callable boundaries jobs.
- Not tried: printing on a real school printer. The page was checked as a PDF, one class to a page.

## Tests changed

None was skipped or loosened. Each is a list that the new function or its log line joins: `tenancyInventory`, `districtRequestCoverage`, `districtStampStoredUnmerged`, and the callable isolation cases and tables.
