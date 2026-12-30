# The company's own sign-in (track 3): patches

Base: `ad2e1ba374aa`, the tip of `claude/lane-after-release-set` when this was cut. Apply with `git apply --index`. Design: `docs/plans/2026-12-29-company-sign-in.md` on this branch (frozen).

| # | sha256 | Tree before | Tree after | State |
| --- | --- | --- | --- | --- |
| `01-A-VISIT-LEAVES-A-LINE` | `2526d8f0af282dc51f8aad31d15e3219fce4116e52991bde21aa048af147d412` | `e0e6a530627c` (the base) | `24431d54103b` | **READY.** Audit: TAKE, nothing owed |
| `02-A-VISIT-IS-HELD-TO-ITS-LIST` | `785cc0ed45ca1c2fc23796eba677c2028bc6870ee27f19a281e0ebf0c74ef84a` | `c4cceab32b30` (01, with track 2's 01 and 02) | `f74b80f53412` | **READY,** to land after track 2's 01 and 02. Audit: TAKE, once its whole platform suite ended green; it did |

**Withdrawn:** 01 as `d5d7dbdbdb19`, `12cf5f77b992`, `9651e11a5018`; 02 as `0f772ecdb4c7`.

01 applies before or after track 2's `coordinator-role` 01 to 03, to the same tree.

## 01: a visit leaves a line, or it does not happen

Off: `COMPANY_SIGN_IN_SWITCHES.visits` is false, nobody is on the list, nothing turns an account on, and nothing loads the new file. No new callable, no rules change, no index, no rule-10 file, nothing under `src/`.

- The line goes in the visited district's own administrative log, with the visit, in one step, before anything is read. Every later question asks again: is the account on, is the visit open, is its line there, is the district open to visits.
- A line is only ever created. Its end is a second line. No browser reads, changes or removes either.
- One address has one record, so one visit at a time, however it signs in. Two hours.
- One student's record at a time, with its own reason and its own line, 30 minutes. The student is asked to be in the district at each read, not only when opened.
- A reason is words that can be seen.
- A sign-in with any role or power is never the company's.
- `functions/lib/studentKeptRecords.js`: when a student is permanently deleted, a visit's line loses the student and keeps who, when and why. No line carries the mark today, so every other line is treated as before. The account's own record names no student.

**Differs from the design:** the account's record is a document in `adminControl`, which exists and is closed to browsers, so C7's new collection and rules row R2 are not needed. The district's lines can be asked for by equality alone, so I1 may not be needed either.

**A visit to a district that has since closed** can still be ended, so that its end is written. Nothing else can be done in it.

## 02: a visit's sign-in is held to its list

Needs 01, and track 2's `coordinator-role` 01 and 02 (`claude/lane-coordinator-reports-design`). It takes effect with their 03, the hook, which waits for the integrator's go-ahead.

- A sign-in with a visit's label is refused every function that is not on a visit's list. **The list is empty:** no function has been built for a visit. One added next year is refused too. No switch is asked.
- A function on the list would run in the district visited and no other, and only while every question of 01 is answered yes.
- `visitClaims` says what a visit's sign-in is to carry, `rulesUntil: 0` among it. Nothing gives one.
- One made-up label in track 2's `narrowSignIn.test.mjs` is renamed, because it had the visit's own name.

## What the later pieces must keep to

- **The operator's tool that turns the account on and off:** turning it off ends the open visit, with its line, and clears it. Turning it on starts with no visit. It writes one record for one address.
- **Waits for the owner (C1 to C10):** the functions, the sign-in for a visit, the district's list, and ending a visit from the district's side. The two hours and 30 minutes are two constants.
- **Waits for the integrator:** one condition in `firestore.rules`, `signedIn()`, for the label `rulesUntil`.

## What was run

| What | 01, this cut | 02, this cut |
| --- | --- | --- |
| Own unit tests | 8 of 8 | 17 of 17, with track 2's |
| Own database emulator tests | 16 of 16 | 20 of 20, with 01's |
| Own rules tests | 2 of 2 | in 01's |
| Breaks made on purpose, the database wiped before each | 45, 44 caught. The other takes out the check of the visit's number and changes no answer: the check of that visit's own line refuses the same. (An earlier "34 of 34" is withdrawn: that run did not wipe between breaks) | 9 of 9 caught |
| `switchLedger`, stamping, data map and inventory tests | in the whole suite | 49 of 49 |
| Whole platform suite | 25,571 of 25,573 pass, 0 fail, 2 skipped (two older tests, not of this patch, that skip themselves here) | 25,593 of 25,595 pass, 0 fail, the same 2 skipped |
| Whole callable suite | 184 of 184 | 188 of 188 |
| Whole student deletion suite | 78 of 78 | 78 of 78 |
| Whole student purge, roster link, rules suites | 53 of 53, 20 of 20, 618 of 618 | not run: 02 changes nothing they load |
| `tests/tools` | 2,165 of 2,165 | not run |
| Built website against the base's, same commit and time stamped | the same, 830 files (first cut; nothing it is built from has changed), so first load is +0 / +0 / +0 | nothing under `src/` changes |
| Lint; switch ledger from the base in one step | 0; 0 | 0; 0 |

**Not run:** CI's browser jobs. The planner names four workflows for these files because it goes by folder; the built website is the same byte for byte and no function in use loads the new files.

## On the integrator's newer end, `d2941fbe7e47`

Both patches apply unchanged, with the same sums, after track 2's new 01 (`4f23ef395543`) and its 02 (`44cd0db079d8`).

| After | Tree |
| --- | --- |
| Track 2's 01 | `432fa0334435` |
| Track 2's 02 | `65252f45a2c6` |
| This 01 | `eb20dde16757` (alone on the end: `cf7812736a36`) |
| This 02 | `d6272ff9178c` |

Run on `d6272ff9178c`, all four patches together: whole platform suite 26,210 of 26,212 pass, 0 fail, 2 skipped; callable 226 of 226; student deletion 78 of 78; student purge 53 of 53; rules 618 of 618; switch ledger 0. The installed server packages were those of the older base, whose `functions/package-lock.json` differs slightly. Not run there: roster link, `tests/tools`, lint, the built website, CI's browser jobs.
