# The thirteen on main `df50a21a8c9c` (nine merges, 24 December): THE CHAIN TO USE

**Superseded by `../restack-96734c77/` (09:50 UTC, 24 December): #928 meets patch 4 in one ledger file.**

Checked again 06:19 UTC. Main tree `1219022437d2`; its own CI (run 51521541943) had not finished when last told.

**Five new files: 1, 3B, and, for their ledger rows only, 1B, 5A and the alternative records.** The other nine are the same as in `restack-49867424/`, and so are both letter files. Hashes and trees: `ROWS.txt`. Thirteen `a045feacb157`; with the alternative records `ef45f68802a7`; letter pair on main `b3fb674c392e`, `74e3592c45f1`, on the thirteen `b8644c3e26cb`, `981850ff3a74`. Ledger exit 0 at every step, the alternative form against main too; `switchLedger.test.mjs` 14 of 14 on 1, 1B, 3B, 5A, 5F, the alternative form, and the letter pair on main and on the thirteen.

**Audit three: all of it taken (06:58): 1 and 3B TAKE, 1B, 5A, the alternative records and the other files CONFIRMED on these trees.** 1 went to it after every `tests/platform` and `tests/tools` file that names a changed file: thirteen 5,924 tests in 486 files, letter pair 2,319 in 182, 0 fail, 0 skipped (06:52). The chain first pushed here at `1def4cb5d` was red from patch 1 up; do not use it.

## 1, `8228b719998c`: what changed, and why (found by audit three)

#959 moved the family `mathmaster:7.10A:gen-reverse-total` to the standard 7.11A, a solving standard. It asks "Add b to both sides of mx - b = total. Write the new equation.", one of the solver's own moves, so the solver would write the answer. `solverSupportPolicy.test.mjs` went red (grade 7 reached 5 families, not 4).

- **Code, one line and its comment:** the family goes on `SOLVER_SUPPORT_EXCLUDED_FAMILIES`, now seven. Grade 7 still reaches 4; that count is not edited.
- **Our own test edited:** the list of six is a list of seven, with the reason beside it, and a check that the same question by another family is offered, so it is the list that refuses.
- The reason is in a note of its own (`solver-support-excluded-families.md`), because patch 2 renames the first note.
- Our own solver tests: 136 of 136; with the exclusion taken out, the list test and the reach test go red.

## The ledger column

`$S/stack5.sh` printed the exit code of another command as the ledger's, so it could only say 0. Fixed 06:14 UTC, and each step of the chains on `498674247c56`, `60a4f37aa616` and `df50a21a8c9c` run again: exit 0 at all of them.

## 3B, `b83b483a3edc`: what changed, and why

#958 changed `ingestOneSubmission` in the same lines (a join: its `teacherReview` argument, two more reads) and **added a caller**. An answer that arrives after the close is now kept whole in its receipt, the solver flag with it, and is marked only when the teacher counts it (`reviewLateAnswers`). That caller would not have passed our switch: with the district switch on, the flag of a held answer would have been dropped as if the district had it off, and the answer stored as done without the solver.

- **Code, two lines and a comment:** `reviewLateAnswers` reads the teacher's district's switch once per request, as the sweep does (a refused read is off), and passes it on.
- **Our tests edited:** `solverSupportCaller.test.mjs` pins four reads (was three), three with a caller (was two), and the new call. No test of main's is edited.
- **New emulator test, both ways** (`tests/integration/solverSupportRecord.test.mjs`): a flagged answer is held, then counted by the teacher. Switch on: the record and the evidence say the solver was used, and nothing else in the grade document differs from its control (the evidence is checked for the flag only). Switch off: exactly the control's grade document, no flag in the evidence, and the ignored flag logged once. 10 of 10; with the fix taken out, the switch-on case and the caller test go red.
- Ledger: one record re-keyed (the joined signature line), two new, all (b). The commit's title now says "the callers".

Off for every district, so nothing changes for anyone today. No screen changes, so nothing a teacher sees changes in either view.

## What meets the nine merges

`functions/gradingFunctions.js` and its record are the only files both sides change. Patch 1 meets #959 without sharing a file: it reads the question bank. The letter pair shares none.

## What runs (the lead's rule, 05:56 UTC)

Queue: `$S/ci/chain15.sh`, log `chain15.progress`; near tests `$S/light17/progress`. For the thirteen: near tests, tool job, first load, own page check, two-view check, all emulator suites and the platform suite (3B is a new cut), and three browser jobs whose screens the merges touched: `pass3-student-journeys` (student lesson), `teacher-new-view` (teacher home), `teacher-case-review` (Pre-Flight). For the letter pair, which had not started them: emulators, platform suite, click-through; its 38 browser jobs were under way on `60a4f37aa616` and stay there.

The finished runs on `60a4f37aa616` (thirteen, nothing red) are in `../restack-49867424/README.md`.
