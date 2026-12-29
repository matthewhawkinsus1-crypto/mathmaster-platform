# Set-up codes, one for each student

The owner's Q670 (yes, 28 December 2026). Two patches, in this order, on top of the two in `../student-first-sign-in/`, whose last tree is `6e8bc90bd90ac103cafff2dc817aeaa5259d06b8`. The design is `docs/plans/2026-12-28-student-set-up-code-design.md`.

| Patch | What | Tree after it | sha256 |
|---|---|---|---|
| `0001-…` | The server | `0fe404b924004b5fc1e568cad20fea0a919ab820` | `b84f1737a2c204283b50e459d4eb8bca78d9f0484295358c6a7d3677eaee331d` |
| `0002-…` | The screens | `593614e2561fa65a9f0f97d9231a276cb2c721cc` | `55b7194b74e63826044a0c1e60a6d9adc9f8030dea7efa8e4361bc08db730037` |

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

This is the fifth cut, tree `593614e25`. It differs from the fourth, tree `5249abb28`, in three test files only. The first item here and the full platform suite were run on the fifth, the others on the fourth:

- `test:student-first-sign-in:emulator`: 39 of 39. Fifteen are new, one of them 150 students in five classes in one go. Three faults were planted, one at a time, and a test caught each.
- `test:student-first-sign-in-browser:emulator`: green. The administrator turns codes on, the teacher prints a sheet, a student sets up on a phone with a slip, and a teacher makes one code.
- Callable isolation: the table was made again in the emulators. It gains a row for `makeStudentSetupCodes` and a line for the switch, and no other row changed. A teacher and a student of another district are refused, and nothing of the class is read.
- Switch ledger: every hunk has a box. Lint: no errors.
- Student deletion, roster link and callable boundaries: green.
- Callable isolation: green.
- The full platform suite, on the fifth cut: 24,965 tests, 24,950 pass, 2 skipped, 13 fail. The 13 need commit signing, which the sandbox it ran in lacks. Their three files, run outside it on the same tree: 47 of 47.
- Not tried: printing on a real school printer. The page was checked as a PDF, one class to a page.

## Cuts

- The second mended an error when a student whose class has no period connected Google with a code.
- The third added one line to the list in `gradesIndexExemptions`.
- The fourth takes in audit six's list and what the full suite found. The slips follow the reader's text size. The switch is a function of its own, for the administrator only. The class list counts students who use Google apart from those who need a code. The Administration card says what happens to codes not used yet. Three tests were added.
- The fifth mends two tests that hold the same line as `studentIdentityServerContract`, and checks that the whole answer to the teacher's list holds no Google address from the roster.

## Tests changed

None was skipped or loosened.

- `tenancyInventory`, `districtRequestCoverage`, `rolePolicy`, `districtStampStoredUnmerged`, and the callable isolation cases and tables: lists and counts that the new functions or their log lines join.
- `gradesIndexExemptions`: it lists each place that asks for a class's students through the shared filter. The new function is one more.
- `studentIdentityServerContract`, `teacherIdentityArchitecture`, `teacherMemoryFootprint`: each holds the exact line that reads the roster for the teacher's list. While codes are on, that line reads one more field.
- `studentSignInDistrict`: a first set-up now also reads the switch, so its exact list of reads has one more. An ordinary PIN sign-in reads nothing more.
- `studentIdentityContract`: its stand-in database can now read a single record, as the teacher's list does for the switch.
