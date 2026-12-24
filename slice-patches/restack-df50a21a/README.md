# The thirteen on main `df50a21a8c9c` (nine merges, 24 December): THE CHAIN TO USE

Checked 06:02 UTC. Main tree `1219022437d2`; its own CI (run 51521541943) had not finished then.

**Thirteen of the fourteen files here are the same as in `restack-49867424/`, and so are both letter files. 3B is a new cut, for audit three.** Hashes and trees: `ROWS.txt`. Thirteen `e6b5b62fc43b`; with the alternative records `4f7d6a01d5a7`; letter pair on main `b3fb674c392e`, `74e3592c45f1`, on the thirteen `11fe26e904c0`, `df9330982955`. Ledger exit 0 at every step, the alternative form against main too; `switchLedger.test.mjs` 14 of 14 on 3B, 4, 1B, 5C, 5D, 5E, 5F, the alternative form, and the letter pair on main and on the thirteen.

## 3B, `b83b483a3edc`: what changed, and why

#958 changed `ingestOneSubmission` in the same lines (a join: its `teacherReview` argument, two more reads) and **added a caller**. An answer that arrives after the close is now kept whole in its receipt, the solver flag with it, and is marked only when the teacher counts it (`reviewLateAnswers`). That caller would not have passed our switch: with the district switch on, the flag of a held answer would have been dropped as if the district had it off, and the answer stored as done without the solver.

- **Code, two lines and a comment:** `reviewLateAnswers` reads the teacher's district's switch once per request, as the sweep does (a refused read is off), and passes it on.
- **Our tests edited:** `solverSupportCaller.test.mjs` pins four reads (was three), three with a caller (was two), and the new call. No test of main's is edited.
- **New emulator test, both ways** (`tests/integration/solverSupportRecord.test.mjs`): a flagged answer is held, then counted by the teacher. Switch on: the record and the evidence say the solver was used, and nothing else in the grade document differs from its control (the evidence is checked for the flag only). Switch off: exactly the control's grade document, no flag in the evidence, and the ignored flag logged once. 10 of 10; with the fix taken out, the switch-on case and the caller test go red.
- Ledger: one record re-keyed (the joined signature line), two new, all (b). The commit's title now says "the callers".

Off for every district, so nothing changes for anyone today. No screen changes, so nothing a teacher sees changes in either view.

## What meets the nine merges

`functions/gradingFunctions.js` and its record are the only files both sides change. The letter pair shares none.

## What runs (the lead's rule, 05:56 UTC)

Queue: `$S/ci/chain15.sh`, log `chain15.progress`; near tests `$S/light17/progress`. For the thirteen: near tests, tool job, first load, own page check, two-view check, all emulator suites and the platform suite (3B is a new cut), and three browser jobs whose screens the merges touched: `pass3-student-journeys` (student lesson), `teacher-new-view` (teacher home), `teacher-case-review` (Pre-Flight). For the letter pair, which had not started them: emulators, platform suite, click-through; its 38 browser jobs were under way on `60a4f37aa616` and stay there.

The finished runs on `60a4f37aa616` (thirteen, nothing red) are in `../restack-49867424/README.md`.
