# Set-up codes, one for each student

The owner's Q670 (yes, 28 December 2026). Two patches, in this order, on top of the two in `../student-first-sign-in/`, whose last tree is `6e8bc90bd90ac103cafff2dc817aeaa5259d06b8`. The design is `docs/plans/2026-12-28-student-set-up-code-design.md`.

| Patch | What | Tree after it | sha256 |
|---|---|---|---|
| `0001-…` | The server | `0414798899533e675b1804c747acb79a09f2f188` | `2fc86648e6281fba792bfef13cd011ff4ae04b24413a1ec86091c02439f3610d` |
| `0002-…` | The screens | `5249abb28fdcfa978a426a6d257dc439d5a4dcd4` | `ca91a8078da3b3f31c9860671773d10f2711bb4a55ad2a4cd06171a927fe2e98` |

All four patches were applied in order with `git apply --index` to a clean checkout of `37c44e455586` and gave these trees.

**It is off as shipped.** The administrator turns it on under Administration, before the owner's students are loaded. The server and the screens go out together. No change to `firestore.rules`, no index, nothing to run on stored records. There are two new server functions: `makeStudentSetupCodes`, for a teacher, and `setStudentSetupCodesSwitch`, for the administrator only.

Two things can be seen while it is off: the box a student types the class code in is called "Code from your teacher", and Administration has a "Set-up codes: off" card.

What everyone sees, on and off, is in `docs/plans/switch-ledger/notes/student-set-up-codes.md`.

## First load, gzip bytes

| | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| With a student's first sign-in | 138,030 | 666,980 | 787,626 |
| With set-up codes too | 138,098 | 667,029 | 787,668 |
| Added by these two | 68 | 49 | 42 |
| Added by all four, over `37c44e455` | 342 | 299 | 275 |

## Checks

This is the fourth cut, on tree `5249abb28`:

- `test:student-first-sign-in:emulator`: 39 of 39. Fifteen are new, one of them 150 students in five classes in one go. Three faults were planted, one at a time, and a test caught each.
- `test:student-first-sign-in-browser:emulator`: green. The administrator turns codes on, the teacher prints a sheet, a student sets up on a phone with a slip, and a teacher makes one code.
- Callable isolation: the table was made again in the emulators. It gains a row for `makeStudentSetupCodes` and a line for the switch, and no other row changed. A teacher and a student of another district are refused, and nothing of the class is read.
- Switch ledger: every hunk has a box. Lint: no errors.
- Being run on this tree: the full platform suite, and the student deletion, roster link, callable boundaries and callable isolation jobs. All four jobs were green on the second cut.
- Not tried: printing on a real school printer. The page was checked as a PDF, one class to a page.

## Cuts

- The second mended an error when a student whose class has no period connected Google with a code.
- The third added one line to the list in `gradesIndexExemptions`.
- The fourth takes in audit six's list and what the full suite found. The slips follow the reader's text size. The switch is a function of its own, for the administrator only. The class list counts students who use Google apart from those who need a code. The Administration card says what happens to codes not used yet. Three tests were added.

## Tests changed

None was skipped or loosened.

- `tenancyInventory`, `districtRequestCoverage`, `rolePolicy`, `districtStampStoredUnmerged`, and the callable isolation cases and tables: lists and counts that the new functions or their log lines join.
- `gradesIndexExemptions`: it lists each place that asks for a class's students through the shared filter. The new function is one more.
- `studentIdentityServerContract`: it holds the exact line that reads the roster for the teacher's list. While codes are on, that line reads one more field.
- `studentSignInDistrict`: a first set-up now also reads the switch, so its exact list of reads has one more. An ordinary PIN sign-in reads nothing more.
- `studentIdentityContract`: its stand-in database can now read a single record, as the teacher's list does for the switch.
