> **Superseded by `../restack-474dd9ee/`: 5C here no longer applies on the newest main. The other files are the same there, and the text below still holds.**

# The solver as a support, on main `c9734b4b6bbe`: all thirteen

**FIRST LOAD: SWITCHED ON, THE FIRST TWELVE ADD 70 COMPRESSED BYTES TO STUDENT HOME, WHICH HAS VERY LITTLE ROOM.** As these files ship, with the button's build switch off, they added 0 on the last main; measured again on this one in the run below. 5F's own bytes with the switch on were not measured.

**HOW THEY CAN LAND** (each form checked against the switch ledger, exit 0), always in the order of `ROWS.txt`:

| Form | Files |
| --- | --- |
| **Thirteen pull requests**, each on the one before | the thirteen |
| **Four pull requests**, each on the one before: 0, 1, 2, 3A, 3B, 4; then 1B; then 5A to 5E; then 5F | the thirteen |
| **One pull request** | the thirteen, then `ALTERNATIVE-ONE-PULL-REQUEST-LEDGER-RECORDS.patch` last |

The alternative patch changes five ledger records and nothing else. Use it only for the one-pull-request form. The same file as before; audit three CONFIRMED it.

## What is new against `restack-2e9ff54b/`

Main took eight merges at 10:08 UTC on 23 December. Eight of the thirteen and the alternative records are the same files. **Five are cut again, for their switch-ledger record only: 3A, 3B, 4, 5C, 5D.** Main added rows to the same records; both sides' rows are kept, none lost and none brought back (checked row by row). Every code, test and note line of all thirteen is the same as before, compared line by line. All three landing forms exit 0 on the ledger, and so does the letter-alone pair on top (trees `44ef77dd8d6e`, `665f8c55acf5`).

**The merge that touches ours in meaning: #939, "the server decides every mark".** It changes the function 3A stamps in (`buildIngestedAttempt`) and the callables 3B calls from. Work the server holds for a teacher now returns before our stamp, so nothing of ours is written for it. 3A's comparison over 639 scenarios (with the switch off, what is stored is what main stores) passes on it.

**Files of ours that main moved:** `functions/gradingFunctions.js`, `functions/shared/submissionIngestion.mjs`, `src/QuestionEngine.jsx`, `src/app/student/assignmentWorkspaceView.jsx`, `src/components/teacher/LessonPreflightModal.jsx`, `vite.config.js`, and five ledger records. **CI workflow moved:** `student-teacher-journeys.yml`, one new step in `student-replays`.

## On main `480698680928` (#943 and #902)

All thirteen, the alternative records and the letter pair apply as they are, ledger exit 0 each. Last trees: thirteen `0e54d0b493e3`, alternative `cb3b86ef01fe`, letter pair on the thirteen `3dc71314e501`, letter pair on main `a6de4327a9a9`. Main changed `functionsCommon.js`, `testCycleFunctions.js` and `firestore.rules`; none of ours changes them. Test results on this main will be added here when they are in.

## On main `5e709c6d28ac` (one more merge, #940)

All thirteen, the alternative records and the letter pair apply as they are, ledger exit 0 each. Last trees: thirteen `37d522ab0396`, alternative `e76db479a07e`, letter pair on main `b3b64e4c847a`. #940 changes one product file, `functions/shared/toolMath/functionOperations/functionOperationsMath.mjs`, which none of ours changes. No test has been run on that main.

## Patches

| Cut | Tree after | Ledger | File | sha256 |
| --- | --- | --- | --- | --- |
| `0-DISTRICT-SWITCH` | `5a61f598f8c015ec379f53ac6195435bb81a8689` | exit 0 | same file as restack-2e9ff54b | `2144a6d183550663d9f21522367a12212c0cece469faa3b940c5d4ef77006beb` |
| `1-RESOLVER` | `e7b43d7b9b960b68bd2785f645e53bc43d47ccf5` | exit 0 | same file as restack-2e9ff54b | `7f24314db795a1f2861785b06ea831ad04cf2ad2bb91ad65b8c97f7805932254` |
| `2-SETUP-CHECK` | `96382d384df869a34b1ed38a330c8332b984d928` | exit 0 | same file as restack-2e9ff54b | `848bc19c26d9c81dc1465fffac5c31da691cbf5968f041e0a3025258f83fb4db` |
| `3A-RECORD` | `fbcb2f9744f7c265b029e62df72ac367dda64b7b` | exit 0 | NEW (ledger record only) | `ecd86ebd335e1efa5f1ae00cce120b5dc4611233982097cb64cdedc0428d58f3` |
| `3B-CALLER` | `107358a75e6406fe4f2dc937d2b02b052c8cdb15` | exit 0 | NEW (ledger record only) | `0130b70d543269bed5dfe5ef5d1bd46f96c9e39fc77215126e4c62d33b98a4f5` |
| `4-PREFLIGHT-SETTING` | `6dd08c14ab94383d17d427c2be72877c17deda7e` | exit 0 | NEW (ledger record only) | `5b6724653000c6f6075a3a59a7449139502e9ed0dd180298fe6e0a54581fdaef` |
| `1B-V5-QUESTIONS` | `997a1faa448a30a099e3e510fe8721f974d13fbd` | exit 0 | same file as restack-2e9ff54b | `4aaea46212584a8ae9e35c7243964120323a7d82f18c4504a3cbf40f622c39c6` |
| `5A-THE-16-QUESTIONS` | `bbc124e925e12e71751b15fbd622e0ad960f19bb` | exit 0 | same file as restack-2e9ff54b | `c9730ea632623b2cc211c5fe65bde3be4ff20f28e49b96926e2b1ce0a21bf167` |
| `5B-PANEL` | `290cbb7878ca56aeb714556cf801d33f32a2b244` | exit 0 | same file as restack-2e9ff54b | `aef2911184404f432fed3950bdc4628e2363025a77867780e93927816e6938ba` |
| `5C-BUTTON` | `d8998c3a018113ca066d3cd8140e3b03484550f7` | exit 0 | NEW (ledger record only) | `12383d9308d6bc351526b8cc7e513956b94aa670d7a5e3433ca2017b2f0c7224` |
| `5D-STUDENT-LESSON` | `18deaead847888de0f9c65d8dc4c277a289d1c3d` | exit 0 | NEW (ledger record only) | `7d3e0a6a2f4d6613a916520ae6fa9198eaf65f3bc4a37d1bedef3f6964677be4` |
| `5E-PREVIEW` | `7502a09649f7adfb2c8617236b1083957a262feb` | exit 0 | same file as restack-2e9ff54b | `7d828217c2c10e92a6cbfc62aae1f2ca0ecef412ebd88ffc6b20c696e411cb5b` |
| `5F-PANEL-AFTER-THE-WALK` | `b6c587fe7728ece3454f561600f07a3fe4687b49` | exit 0 | same file as restack-2e9ff54b | `a479e78c05488a07ac07a1b74b0ae169a6b80d83a7ad150c9ba198a0fcc7e3ed` |
| `ALTERNATIVE (against main)` | `b56a909927cc483e413449d0b9440ae7acc1e90d` | exit 0 | same file as restack-2e9ff54b | `42b99a0fe74f6b9386a0d62d709c8a6871a3001362840aeb85ae0cb0c37b8c4b` |

## Checks on this main

- The 19 nearest test files: exit 0, 287 of 287.
- `tests/platform/switchLedger.test.mjs` (record rows in key order), 11:03 UTC: exit 0, 14 of 14, after each of the thirteen, after the alternative records, and on 3A and 4 applied to main by themselves (3B, 5C and 5D need the cuts before them). With two rows swapped it goes red.
- On the last tree, 10:45 to 10:50 UTC: functions manifest exit 0; first load by content, no file differs on sign-in, student Home or teacher Home; CI's tool-test job, all 21 commands exit 0, `tests/tools` 2,029 of 2,029.
- The platform suite on the last tree `b6c587fe7728`, 10:50 to 11:37 UTC, no browser job running: exit 0; 22,352 tests, 22,350 pass, 0 fail, 2 skipped (the two real-callable tests that skip without an emulator, as on every run).
- **Running or queued,** in this order: CI's 85 browser jobs in the sealed rig; then CI's 38 emulator suites. Results on the last main are in `../restack-2e9ff54b/README.md` and count for that main only.

**Every existing check these cuts edit** is listed in `../restack-2e9ff54b/EDITED-CHECKS.md`. The edits are the same lines here.

## 5F: what it does

Files: `SolverSupportPanel.jsx`, `useSolverSupport.jsx`, their test, the browser check, the note and ledger. No new words. Nothing in it is in any built site while the button's switch is off.

1. **Enter in the solver never reaches the question's Submit.** In the equation box it Starts the solver. The browser check types an answer, presses Enter again and again in the solver, and reads that no try was spent; then it presses Submit and reads that one was.
2. **Closing the solver loses nothing.** The equation and the moves are kept per student, assignment, question and version while the page is open, through closing and through going to another question and back. Opened again, the equation is in its box; Start goes on from the last finished step, and a changed equation starts a new board. A reload starts afresh, and a move placed but not finished is not kept.
3. **What opens is on the screen:** the equation box, and the equation after Start, clear of the pinned card at 200% text too.
4. **After Start the keyboard's place is on the board.**

**One line of my own test is replaced, not dropped.** It banned the word `questionRecord` in the panel. The board needs that prop to go on from kept work, so the test now holds that the only thing ever handed is the panel's own equation, never the student's record.

## For the owner's preview branch (`claude/preview-new-student-view`, tried at `adf44521d739`)

1. Apply all thirteen patches in order with `git apply --3way`. When the chain cut for `3c11bfce` was tried, eight went on cleanly; this one touches the same files. The joins in the other four:
   - **0**, `functions/shared/districtFeatureGate.mjs`: keep that branch's four-name `studentGoals` line, then add our `solverSupport: Object.freeze([])` line and its comment.
   - **5C**, `vite.config.js`: keep both import lines, and both switches' lines below.
   - **0, 4, 5C, 5D**, ledger records (`districtFeatureGate.mjs.json`, `LessonPreflightModal.jsx.json`, `QuestionEngine.jsx.json`, `assignmentWorkspaceView.jsx.json`): keep both sides' rows, with commas between them.
2. In `scripts/demo-school.mjs`, import from `../tests/browser/solverSupportPreview.mjs`: spread `SOLVER_SUPPORT_PREVIEW_DEFINE` into `previewSwitches`, and put `solverSupportPreviewSwitch()` first in `previewPlugins`. Both the dev and the built demo read those two.
3. Give a demo lesson `toolPolicy.solverSupport: true` and a question the rules admit. The one the check uses is in `tests/browser/solverSupportNewStudentView.mjs` (`EQUATION`, `STORY`).
4. Open it as a student (`as=student&studentView=new`). A teacher's preview never shows the button. Add `server=1`, or the made-up server stores no attempt and the "done with help" mark cannot be seen.

Only the patches were tried on that branch; steps 2 to 4 were not run there.

