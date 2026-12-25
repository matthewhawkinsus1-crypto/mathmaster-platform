# Set A, faults (Q540): one series of 14 commits

**Base:** the head of #1013, `6a770f227557ea267ca523c3c31ac6e0cc39773e` (tree `cb866d289f51`). **End tree:** `9a30a5d3f4f508818ff731d9818bac6eb9ee9873`. Apply with `git am slice-patches/set-a/*.patch`; tried in an empty checkout, it gives that tree. No code line of any lane's part was changed, and no part clashed with another.

| File | What, and its row | Taken from | sha256 here |
|---|---|---|---|
| `0001` | One held key on the Discipline Tracker is one violation (row 15, O85) | the listed file, `eed0dcc1eab3` | `39122fa1b073` |
| `0002` | Typing in the graphing calculator on a small phone held sideways no longer loses the page (row 2) | the listed file, `11b07af5167e` | `8016038062a1` |
| `0003` | The line being typed is in sight above the calculator's keypad on a short screen (row 4, O81) | the listed file, `58f5c0f75980` | `9c54d4cb1b54` |
| `0004` | A secure Test takes a right answer in factored form (row 1, first of two, Q152) | the listed file, `ddd534692132` | `7426541f989e` |
| `0005` | A secure Test's factor box: its key (row 1, second of two, Q204) | the listed file, `619a18daa34b` | `0f6c487fab8c` |
| `0006` | Assignments in the new student view: the row's Open button in Safari (row 11, first of four) | the listed file, `301f8dabe6fd` | `10ba63030cfc` |
| `0007` | 16px boxes in the new teacher view on an iPhone (row 11, second of four, O86) | its lane's recut `ce50b362aa92` in place of the listed `25ab563ef4ec` | `86cdc03dc457` |
| `0008` | The new teacher view's rail scrolls on a phone held sideways (row 11, third of four) | its lane's recut `b1bf03565b5f` in place of the listed `2cb4ce1c83a0` | `5377b43d6b4b` |
| `0009` | Attendance takes no mark for a day not yet come (row 11, fourth of four, O87) | the listed file, `9179a1b2cc54` | `4963f3ae4193` |
| `0010` | My Math Path keeps a typed answer through a refresh (row 5, O40) | its lane's recut `2ca300b1261e` in place of the listed `36ea9a13352c` | `27c3042de98c` |
| `0011` | The words of a closed Warm-Up (row 6, Q217) | its lane's recut `e76809147721` in place of the listed `20f4c3c8146d` | `2830b5a0fb97` |
| `0012` | Recovery: answers handed in when time ends, the heading, 85% for a Warm-Up's Recovery (row 10, O78, O79, O2) | its lane's recut `083612d6ed9f` in place of the listed `0165d2fe8c65` | `7825b797de75` |
| `0013` | Tests only: the nightly grader check applies the answer form (row 12, first of two, Q288) | the listed file, `6f25abf7efde` | `4fff6a15be38` |
| `0014` | Tests only: the private-controls journey says what a page that never opened showed (row 12, second of two, Q288) | the listed file, `566ca184d98d` | `2e3a8477bf89` |

## Shown

- **Ledger:** 0 in one step from the base, and 0 after every commit; the order test passes.
- **Platform tests:** 4,744 of 4,744, none skipped: every file a part changes, and every file that names a changed source file (435 files).
- **Tests lost:** none. The changed files hold 73 named tests on the base and 160 at the end.
- **tests/tools** 2,161 of 2,161, and the 20 plain checks of the full suite's workflow, all 0; lint, colours, both builds and the answer-acceptance and content checks among them.
- **Browser, 4 jobs asked, 4 ran, 4 passed, 66 commands:** `polish-screens` (58), `pass3-secure-screens` (4), `teacher-new-view` (3), `private-controls` (1). Rig `ea9fbd901`, no alarm.
- **First load by content, against the base:** sign-in 6 bytes less, student Home 284 less, teacher Home 280 less.
- **On which tree:** these ran on `4ae92f392312`. The delivered tree differs from it in one line each of two server test files, `tests/integration/sectionRecoveryTurnIn.test.mjs` and `tests/integration/myPathJourney/secureTestQuestions.test.mjs`. On the delivered tree itself: ledger, the order test and the changed platform tests, 150 of 150.

## Not run on the end tree

The emulator suites. Only row 10 changes server code; its lane has its Recovery server tests at 39 of 39 on its own tree. No whole platform suite, no Safari or Firefox.

## Needed at release

- **Functions, from row 10:** `functions/gradingFunctions.js` and four files under `functions/shared/`. By its lane: server functions before the website, `finalizeStudentResponseCheckpoints` first.
- **Secure Test content, from row 1:** `functions/seeds/secureAssessments/algebra2_honors_polynomials_radicals_test.json` changes. Its lane says no server function, rule or index is needed; how that content reaches a live Test is for its lane to say.
- **Rules and indexes:** none change in the series.
