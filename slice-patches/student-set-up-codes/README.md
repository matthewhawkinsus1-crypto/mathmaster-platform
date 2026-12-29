# Set-up codes, one for each student

The owner's Q670 (yes, 28 December 2026). Two patches, in this order, on top of the two in `../student-first-sign-in/`, whose last tree is `149de1c5b758d0f4b43125ea65e3ef450d753747`. The design is `docs/plans/2026-12-28-student-set-up-code-design.md`.

| Patch | What | Tree after it | sha256 |
|---|---|---|---|
| `0001-…` | The server | `b29cb7b2304c51c79e01e04dcb2396fbb501a1a6` | `353ae4af6c1ea49d4677847350bf33da2ffa973bc170a2bef0b3297b80a63f2d` |
| `0002-…` | The screens | `ccf3cef33c1bd3e2e5b0ab32bd12fdc1127c19cc` | `9a843632177df206200fdec6d2613afd458e8cf0c7e1d75fab12313883d837fa` |

All four patches were applied in order with `git apply --index` to a clean checkout of `9c9f13f81` and gave these trees.

**It is off as shipped.** The administrator turns it on under Administration, before the owner's students are loaded. The server and the screens go out together. No change to `firestore.rules`, no index, nothing to run on stored records. There are two new server functions: `makeStudentSetupCodes`, for a teacher, and `setStudentSetupCodesSwitch`, for the administrator only.

Two things can be seen while it is off: the box a student types the class code in is called "Code from your teacher", and Administration has a "Set-up codes: off" card.

What everyone sees, on and off, is in `docs/plans/switch-ledger/notes/student-set-up-codes.md`.

## First load, gzip bytes

| | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| With a student's first sign-in | 138,026 | 667,663 | 788,338 |
| With set-up codes too | 138,093 | 667,729 | 788,404 |
| Added by these two | 67 | 66 | 66 |
| Added by all four, over `9c9f13f81` | 348 | 347 | 345 |

## Checks

**The sixth cut is the fifth on a newer base**, `9c9f13f81`, tree `3e6118ccb1e2`. Every line it added or removed was the same. On it: switch ledger clean, lint no errors, and every test file these patches change is green. The seventh cut mends one count in a tool test, `runCiPlanLocally`, which the platform suite does not run; nothing else differs. All 2,165 tool tests pass on it. The eighth cut changes the colours of the slips and nothing else.

On the ninth cut the full platform suite ran 25,060 tests: 25,038 pass, 2 skipped, 20 fail. The 20 need commit signing; their four files, run outside the sandbox on the same tree, are 56 of 56.

The emulator and browser jobs, with all four patches on. Each ran on the tenth cut, or on the eighth or ninth, which differ from it by test files and two plans only:

- Emulators, all green: `test:challenge-finish` 870 of 870, `test:student-first-sign-in:emulator` 39 of 39, the student purge 52 of 52, the two-district rehearsal 28 of 28, the other steps of the districts job, the classes job, the rules, callable isolation, the Live Challenge launch.
- The app in a browser with the real rules: all seven journeys green.
- Tool tests, audits and builds: green.
- Browser jobs, all green: eleven student and teacher journey jobs, accommodation review, submit and finish, student grades, the student runtime; the accessibility ratchet, contrast (light, dark) and targets, keyboard and names, focus, the new teacher view, large text for students and for teachers, the teacher screens sweep; browser readability; the forced-colours walk, laptop and phone.
- Two checks are red with these patches and red the same way on `9c9f13f81` without them, where these were run: `forcedColorsSelfTest`, its planted `math-fixed-colour`; and `newStudentViewQuestion`, "on a laptop in full screen, it logs out and leaves nothing of the question behind", which comes and goes (red in 9 of 12 runs without the patches and in 9 of 12 with them).
- Of the 102 job runs CI plans for this change, 47 were run here. Not run: the keyboard sweep, the Math Tools lab, its forced-colours walk, the second and later student runtime jobs, the Work View jobs, the emulator journeys of `student-pass3-emulator-journeys`, the other eleven `student-teacher-journeys` jobs, and the single jobs for Algebra 1, answer acceptance, interactive tools, Live Challenge option B, path tools, question families and systems by substitution. CI runs them all.

On `37c44e455`, before that, the fifth cut was tree `593614e25`. It differs from the fourth, tree `5249abb28`, in three test files only. The first item here and the full platform suite were run on the fifth, the others on the fourth:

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
- The sixth moves both patches to the newer base, with no line changed.
- The seventh follows the seventh cut of the first series, with no line changed.
- The eighth takes the slips' colours from the theme, as `audit:theme-colors` asks. On a dark screen the slips are dark; on paper they are dark on white.
- The ninth follows the eighth cut of the first series, with no line changed.
- The tenth follows the ninth cut of the first series, with no line changed.

## Tests changed

None was skipped or loosened.

- `tenancyInventory`, `districtRequestCoverage`, `rolePolicy`, `districtStampStoredUnmerged`, and the callable isolation cases and tables: lists and counts that the new functions or their log lines join.
- `gradesIndexExemptions`: it lists each place that asks for a class's students through the shared filter. The new function is one more.
- `studentIdentityServerContract`, `teacherIdentityArchitecture`, `teacherMemoryFootprint`: each holds the exact line that reads the roster for the teacher's list. While codes are on, that line reads one more field.
- `studentSignInDistrict`: a first set-up now also reads the switch, so its exact list of reads has one more. An ordinary PIN sign-in reads nothing more.
- `studentIdentityContract`: its stand-in database can now read a single record, as the teacher's list does for the switch.
