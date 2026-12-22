# Three small fixes, ready for audit

Each patch stands alone on main `d542afea7b2f`, in any order. **Each one changes what people see today, so each needs the owner's own yes before it merges** (box (a) in the switch ledger).

| Patch | sha256 | Tree it gives on `d542afea7` |
| --- | --- | --- |
| `CALC-KEYS-IN-ORDER.patch` | `2706968ae162ccdd254bf8586298947da096c34837a28a59f3e6408ae387e0e8` | `159327b1378a0eff566989ebd0de5541dc178d04` |
| `OPEN-FULL-STUDENT-RECORD.patch` | `44cb712cd22a746542471a892556e262df9178a469a73d1273f19356339271b5` | `65da9c7a2cd95f35bc8a393a08647cd411f7d8fa` |
| `SAMPLE-NAME-IN-CREATE-ACCOUNT.patch` | `64285ae0e6814dbeb5d30abcb1dd6ee88aef217d42fd8980da42555211a21473` | `91c0df58d8e8dcff7f910d52c712c4ed64c16d82` |
| all three | | `15b2407337cdda4c07d7c440ed6c48c755409f1f`, the same first to last and last to first |

Apply with `git am`. The findings behind each fix are in `docs/handoffs/lanes/polish-fixes.md`.

## CALC-KEYS-IN-ORDER

**For the owner: the number keys on the student calculator now sit in the usual order, 7 8 9 over 4 5 6 over 1 2 3. This changes what students see today, so it needs your own yes.**

![Scientific calculator, before and after](pictures/calc-keys-staar.jpg)
![Square root calculator, before and after](pictures/calc-keys-square-root.jpg)

- Every calculator keeps exactly the keys it had. The basic calculator is unchanged, and grades 6 and 7 still get none.
- **Test:** `tests/browser/teacherWorkflow/calculatorKeypadJourneys.mjs` reads where the keys are on the screen: the four calculators at 1366x768, 390x844, 320x640 and with text at 200%, then My Math Path, an assignment and STAAR practice.
- **It fails when it should:** 16 findings on the old layout, and red on each of four planted faults (x to the y left out of the function rows, the root key first again, two numbers swapped, two signs swapped).

## OPEN-FULL-STUDENT-RECORD

**For the owner: "Open full student record" now opens that student's record; today it drops the teacher back in the list. This changes what teachers see today, so it needs your own yes.**

![After pressing the button, before and after](pictures/open-full-student-record.jpg)

- **Test:** `tests/browser/teacherWorkflow/fullStudentRecordJourneys.mjs` presses the button in both teacher views, from the student list, from Find, with another class chosen, and from inside an assignment's window.
- **It fails when it should:** red on the old code, and on each of six planted faults (the window behind left open, the button handing over nothing, the other class not chosen, the request never cleared, the name not given the keyboard, the name not brought into view).
- **Changed during testing:** `tests/platform/appShellSplit.test.mjs` failed on the first version, because the teacher workspace may not keep App's state. The state moved to `src/App.jsx`; that test is untouched. The browser test also let one planted fault through at first, and was made stricter.

## SAMPLE-NAME-IN-CREATE-ACCOUNT

**For the owner: the example names shown in empty boxes, such as in Create student account, are now plainly made up. This changes what staff see today, so it needs your own yes.**

![Create student account, before and after](pictures/create-student-account.jpg)

- The old name is covered in the "before" picture on purpose.
- **To review the names:** the four source files are in the patch as binary changes, so the names being removed cannot be read in it. Apply it, then run `git diff d542afea7 -- src` on your own machine. Please do not paste that output anywhere public.
- **Test:** `tests/platform/sampleNamesAreInvented.test.mjs`. Its three tests all fail on the old names. A failure gives the file and line, never the name.

## The checks

Run on all three together, tree `15b2407337cd`. Each patch's ledger check was also run alone.

| Check | Result |
| --- | --- |
| Full platform suite, `npm run -s test:platform` | 22,085 tests: 22,083 pass, 0 fail, 2 skipped (both skip on their own in this setup, none by these patches). Exit 0 |
| Switch ledger against `d542afea7` | exit 0, for each patch alone and for all three |
| Lint, build | exit 0 |
| First-load budget | within baseline; no baseline raised |
| Student names and STAAR browser journeys | every check passed |

**First load, exact bytes, before to after:**

| Page | As written | Downloaded |
| --- | --- | --- |
| Sign in | 431,517 to 431,517 (0) | 136,889 to 136,885 (-4) |
| Student home | 2,173,760 to 2,173,846 (+86) | 707,543 to 707,534 (-9) |
| Teacher home | 2,520,352 to 2,520,513 (+161) | 821,240 to 821,258 (+18) |

The growth is all from OPEN-FULL-STUDENT-RECORD: the other two patches add no bytes as written. It misses the aim of zero. App has to hold which record to open, and App is part of the student's first load too.
