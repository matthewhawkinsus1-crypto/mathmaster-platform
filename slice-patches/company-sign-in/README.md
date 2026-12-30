# The company's own sign-in (track 3): patches

Base: `ad2e1ba374aa`, the tip of `claude/lane-after-release-set` when this was cut. Apply with `git apply --index`, in number order. Design: `docs/plans/2026-12-29-company-sign-in.md` on this branch (frozen).

| # | sha256 | Tree before | Tree after | State |
| --- | --- | --- | --- | --- |
| `01-A-VISIT-LEAVES-A-LINE` | `d5d7dbdbdb19316c43c331764e43e8cf51ac644e1d336eb7bffdc54efaad1388` | `e0e6a530627c` | `275a6bc41dd9` | **Cut. NOT READY:** whole suites still running, not yet audited |

## 01: a visit leaves a line, or it does not happen

Off: `COMPANY_SIGN_IN.visits` is false, nobody is on the list, nothing turns an account on, and nothing loads the new file. No new callable, no rules change, no index, no rule-10 file, nothing under `src/`.

- The line goes in the visited district's own administrative log, with the visit, in one step, before anything is read. Every later read asks for the line again.
- A line is only ever created. Its end is a second line. No browser reads, changes or removes either.
- One visit at a time, two hours. One student's record at a time, with its own reason and its own line, 30 minutes.
- `functions/lib/studentKeptRecords.js`: when a student is permanently deleted, a visit's line loses the student and keeps who, when and why. No line carries the mark today, so every other line is treated as before.

**Differs from the design:** the account's record is a document in `adminControl`, which exists and is closed to browsers, so C7's new collection and rules row R2 are not needed. The district's lines can be asked for by equality alone, so I1 may not be needed either.

**Waits for the owner (C1 to C10):** the callables, the sign-in for a visit, the district's list, and ending a visit from the district's side. The two hours and 30 minutes are two constants.

**Run:** own unit tests 8, own emulator tests 13, own rules tests 2, all pass; 34 breaks, all caught; ledger 0 in one step. The rest is added when it ends.
