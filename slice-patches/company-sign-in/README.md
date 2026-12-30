# The company's own sign-in (track 3): patches

Applies before or after track 2's `coordinator-role` 01 to 03, to the same tree. Base: `ad2e1ba374aa`, the tip of `claude/lane-after-release-set` when this was cut. Apply with `git apply --index`, in number order. Design: `docs/plans/2026-12-29-company-sign-in.md` on this branch (frozen).

| # | sha256 | Tree before | Tree after | State |
| --- | --- | --- | --- | --- |
| `01-A-VISIT-LEAVES-A-LINE` | `9651e11a5018e5214b6c484ecfe23f8fac38541440e9807ae960fac90c7b4482` | `e0e6a530627c` | `6888e83f7572` | **Cut. NOT READY:** the whole platform suite is being run again on this cut; not yet audited |
| `02-A-VISIT-IS-HELD-TO-ITS-LIST` | `0f772ecdb4c70fa89d954073cc7cfaf0a0e75387dae0a648f7ad63c8ab60e7ac` | `de8ce29f72de` (01 with track 2's 01 and 02) | `c410a1d4f003` | **Cut. NOT READY:** whole platform suite not run on it yet, not audited |

## 01: a visit leaves a line, or it does not happen

Off: `COMPANY_SIGN_IN_SWITCHES.visits` is false, nobody is on the list, nothing turns an account on, and nothing loads the new file. No new callable, no rules change, no index, no rule-10 file, nothing under `src/`.

- The line goes in the visited district's own administrative log, with the visit, in one step, before anything is read. Every later read asks for the line again.
- A line is only ever created. Its end is a second line. No browser reads, changes or removes either.
- One visit at a time, two hours. One student's record at a time, with its own reason and its own line, 30 minutes.
- `functions/lib/studentKeptRecords.js`: when a student is permanently deleted, a visit's line loses the student and keeps who, when and why. No line carries the mark today, so every other line is treated as before.

**Differs from the design:** the account's record is a document in `adminControl`, which exists and is closed to browsers, so C7's new collection and rules row R2 are not needed. The district's lines can be asked for by equality alone, so I1 may not be needed either.

**Waits for the owner (C1 to C10):** the callables, the sign-in for a visit, the district's list, and ending a visit from the district's side. The two hours and 30 minutes are two constants.

**Run, on this cut unless it says otherwise:**

| What | Result |
| --- | --- |
| Own tests: unit 7, database emulator 13, rules 2 | all pass; 34 breaks, all caught (on the first cut; only a switch's name and a test's clean-up changed since) |
| Whole callable suite (`test:callable-boundaries:emulator`) | 181 of 181, with the clean-up |
| `test:student-deletion`, `test:student-purge`, `test:roster-link-deleted-student` | 78 of 78, 53 of 53, 20 of 20 (first cut) |
| Whole rules suite | 618 of 618 (first cut) |
| `tests/tools` | 2,165 of 2,165 (first cut) |
| Whole platform suite | first cut: 25,569 pass, 1 fail, mended here (a switch's name must end in `_SWITCHES`). **Running again** |
| Built website, base against patch, same commit and time stamped | 830 files, all the same, so first load is +0 / +0 / +0 |
| Lint; switch ledger from the base in one step | 0; 0 |

**What the first cut got wrong:** the switch's name, and an emulator test that left made-up districts behind for the suite's next files. Neither was in the product's code.

**Not run:** CI's browser jobs. The planner names four workflows for these files because it goes by folder; the built website is the same byte for byte and no function loads the new files. No emulator suite but those above.

## 02: a visit's sign-in is held to its list

Needs 01, and track 2's `coordinator-role` 01 and 02 (`claude/lane-coordinator-reports-design`). It takes effect with their 03, the hook, which waits for the integrator's go-ahead.

- A sign-in with a visit's label is refused every function that is not on a visit's list. **The list is empty:** no function has been built for a visit. One added next year is refused too. No switch is asked.
- A function on the list would run in the district visited and no other, and only while the visit is open and its line is in that district's log.
- `visitClaims` says what a visit's sign-in is to carry, `rulesUntil: 0` among it. Nothing gives one.
- One made-up label in track 2's `narrowSignIn.test.mjs` is renamed, because it had the visit's own name.

**Run:** unit 16 of 16 in the three files; emulator 16 of 16 in the two visit files; 9 breaks, all caught; lint 0; ledger from the base in one step 0. **Not run yet:** the whole platform suite and the whole callable suite on this tree.
