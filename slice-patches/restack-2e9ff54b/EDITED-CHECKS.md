# Every existing check the thirteen cuts edit

For the rule "EDITING A CHECK" (lane rules, 09:21 UTC, 23 December). "Previous copy" is the check as it was just before that cut, run on the code just after it. For a check that was on main, no earlier cut of ours changed it unless the row says so, so that is main's own copy. Run between 09:41 and 09:42 UTC on 23 December, on main `2e9ff54b9927`. The new copy of each exits 0.

## Checks that were on main

All in `tests/platform/` unless a path is given.

| Cut | File and line | Old | New | Previous copy | Why |
| --- | --- | --- | --- | --- | --- |
| 0 | `districtConnectors.test.mjs` 167 | off for the current district: `recommendations`, `studentGoals` | the same two and `solverSupport` | exit 1: 16 pass, 1 fails, the test this line is in | the new switch is off for every district |
| 0 | `districtProfile.test.mjs` 236 | `OFF_UNTIL_THE_OWNER_TURNS_IT_ON` holds those two | those two and `solverSupport` | exit 1: 18 pass, 1 fails, "the current district has everything it has today…" | same |
| 0 | `districtRecord.test.mjs` 157 | last three switches are `aiAssist`, `recommendations`, `studentGoals` | last four, `solverSupport` at the end; two lines added | exit 1: 11 pass, 1 fails, that test | the list has one more switch |
| 0 | `districtWithoutTeamsWalkthrough.test.mjs` 193 | on, but for those two | on, but for those two and `solverSupport` | exit 1: 9 pass, 1 fails, that test | the new switch is off |
| 0 | `gradebookContract.test.mjs` 157 | available, but for those two | available, but for those two and `solverSupport` | exit 1: 7 pass, 1 fails, that test | same |
| 0 | `newTeacherViewDistrict.test.mjs` 120 | `laterOnly` holds three names | the same three and `solverSupport` | exit 1: 9 pass, 1 fails, that test | the switch is read by later-loaded code only |
| 0 | `districtLaterScreens.test.mjs`, `districtReadiness.test.mjs` | | 10 and 12 lines added, nothing changed | exit 0 (6 pass); exit 0 (28 pass) | new checks |
| 5B | `algebraArchitectureGuard.test.mjs` 37 | the known hosts of the solving workspace | the same hosts and `solverSupport/SolverSupportPanel.jsx` | exit 1: 4 pass, 1 fails, that test | the panel is a new host |
| 5C | `assignmentCalculatorSetting.test.mjs` 256 | the question screen passes `assignmentCalculatorMode` on as it came | passes it on as it came when the button is not in the build; else reads the mode out of the settings. The whole expression is pinned | exit 1: 28 pass, 1 fails, that test | the line it reads was changed |
| 5D | `assignmentCalculatorSetting.test.mjs` 251 (5C edited line 256 of this file) | the lesson passes the calculator setting | the same when the button is not in the build; else all the tool settings. Whole expression pinned | exit 1: 28 pass, 1 fails, that test | same |
| 5D | `graphingCalculatorPromptPreflight.test.mjs` 230 | as the row above | as the row above | exit 1: 7 pass, 1 fails, that test | same |
| 5E | `tests/browser/teacherWorkflow/fakeServer.js` 28, 120 | | an import and one argument added: the made-up server passes the district's switch, off as shipped | exit 1 with 5F's browser check, main's copy put back: it stops at "the mark on the first attempt", because main's made-up server never says the district is on, so it records no mark. Main's own drivers run on the new copy in the 85 CI jobs (results on the status page) | the made-up server does as the real one does |

Each is as strict as before: a list gains one name and still refuses every other, or a whole expression is still pinned.

## Our own checks, edited by a later cut

| Cut | File and line (after the cut) | Old | New | Previous copy | Why |
| --- | --- | --- | --- | --- | --- |
| 3B | `tests/integration/solverSupportRecord.test.mjs` 34, 79 | | about 250 lines added; the clean-up between tests also deletes what lies under a record | exit 0: 3 pass (on the emulator, in the sealed rig); the new copy exits 0 with 8 | the callers now read the switch |
| 3B | `solverSupportRecord.test.mjs` 299, 307 | no backend file passes the switch (four files read) | no backend file but `gradingFunctions.js` passes it (three files read) | exit 1: 15 pass, 1 fails, that test | 3B is that caller. `gradingFunctions.js` is held by `solverSupportCaller.test.mjs`, which the same cut adds |
| 5A | `solverSupportPolicyV5.test.mjs` 211, 220 | at least 15 questions admitted | exactly 16, named one by one, and the three the owner's two rules refuse, by name | exit 0: 30 pass | stricter |
| 5B | `solverSupportPolicy.test.mjs` 247, 254, 259 | any mention of the file's name counts; no file may | **CUT AGAIN 23 December, after audit three:** an import in plain quotes or backquotes, with or without `.js`, counts; exactly two files may, by name | exit 1: 21 pass, 1 fails, that test | the button's code now reaches the rules |
| 5B | `solverSupportSetupCheck.test.mjs` 267, 274, 279 | a mention of `solverSupport/setupCheck` counts; no file may | **CUT AGAIN with the line above:** any import of `/setupCheck`, in the same forms; exactly three files may, by name | this test stays green in the old copy: the panel imports `./setupCheck.js`, which the old rule did not see | same |
| 5B | `solverSupportSetupCheck.test.mjs` 197, 201 | `y=2f(x)` is a product | `y=2f(x)` and `2f(x)=10` are function notation, and refused | exit 1: 26 pass, 1 fails, that test | **a changed behaviour, not only a check:** `2f(x)` most likely means two times f at x, and as a product the board would open on f times x. The cost, named by audit three: `S = 2h(w)` meant as a product is refused too; `S = 2h(l + w)` still opens |
| 5D | `solverSupportButtonGate.test.mjs` | | 25 lines added | exit 0: 5 pass | new checks |
| 5F | `solverSupportButton.test.mjs` 196 | the panel's code may not hold the word `questionRecord` | it may hold it once, as `questionRecord={boardRecord}`, and `boardRecord` is pinned whole: the panel's own equation. The other banned words stay banned | exit 1: 9 pass, 1 fails, that test | the board needs it to go on from kept work. **This rule lets one thing through that the old one refused, on purpose** |
| 5F | `tests/browser/solverSupportNewStudentView.mjs` 58 | | 125 lines added; one helper takes a text size | exit 0 in the sealed rig: all 12 of its scenes. The new copy exits 0 with 16 | new scenes |

## The letter-alone pair

Patch 1 moves three expectations in `tests/tools`: see `../letter-alone/README.md`, "Existing checks it edits". (This page first said the pair edits none; that was wrong until those tests were run.)

## 5B, cut again

`aef2911184404f432fed3950bdc4628e2363025a77867780e93927816e6938ba`, in place of `9299ae39dcb7…`. Two lines differ, 254 and 274 above. No other file in the cut differs, so its product code is byte for byte the same. Clean tree: both files exit 0, 49 tests. Eight planted imports, each exit 1 with exactly one test red: the rules and the set-up check, with and without `.js`, in plain quotes, double quotes and backquotes, and through their module lists.
