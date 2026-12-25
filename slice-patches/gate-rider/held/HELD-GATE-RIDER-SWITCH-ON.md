# HELD: the change that turns Gate Rider's switch on

`HELD-GATE-RIDER-SWITCH-ON.patch`. **In no landing order. Applied only on the owner's own yes, by number.** Nothing here is applied to this branch's tree.

**Fourth form, 25 December, 22:00 UTC. Take this one:** sha256 `09c392de3ccd2683b0460b95437d1987e460f673b8210481f0861dbe12aa2b66`, on the end tree of `../../set-d-second/`, `a198236798d2a1ed795e1e67c00616057187a3d5`; tree after it `f5a1f9b1b949f47fb3ce49e43cca0ba34990a7c9`. It differs from the third only in the switch table's neighbours and one ledger record. Ledger 0; 353 of 353 nearby tests. Not run on it: the suites and the browser jobs. Not read by an audit.

**Third form, 25 December:** sha256 `e90a65b990e9df126e88e52efca200902eb5e5652002d338bb232ebfbabf5f63`, on set D's end tree `dad674de5a94afe949bf79b454494b1139164ced` (base `3ddc815015ae`); tree after it `9c45ca43e66f87e9bce04dbc44a5a7846ea5779c`. It differs from the second only where Plane Space stands beside it: the switch table, the imports of `toolRegistry.js`, and ledger records. Ledger 0; 318 of 318 tests of this tool, of Plane Space and of the lists of tools. Not run on it: the suites and the browser jobs. Not read by an audit yet.

**Second form, 24 December, 10:55 UTC**, asked by audit one: sha256 `708980559247ee6fa82171ccd36fa636d74a0edcbefa3f3c2e926bc52032fb87`, cut on main `96734c77e0d321606b80371dcf2bb1457fea74e2` over the whole stack with the join (tree `ea6e9f56687edd5683b06b0d3f3148f753142be2`); tree after it `3126d0f423b98947eb46140eb0a81a59e86c9e99`. The first form (`e3802c7d…`) is kept beside it and is not to be used.

- **What changed:** in a window 500 pixels high or less, the picture beside the result took its full width whatever the tool's box, so the result's column could shrink to nothing. It now takes no more than 58%. One line of CSS, its record and note, and a new part, SHORT, in `tests/browser/gateRider.mjs`: one marked page is pulled through 250 sizes, 360 to 1366 wide and 320 to 500 high, and the result is never under 150 pixels or past the tool's edge. On the old rule it is red, 0 pixels at 470 by 480, 646 by 480 and 668 by 500 among them.
- **On main `45f9341d7e24`** it applies with the same sha256: tree `4f16a4a08c5405ba07696cbd600134759c0a8da0` over the whole stack with EXIT-TICKET-TIMING-ENDS `5cb8a864…`; 291 of 291 nearby tests.
- **On main `8397800f19fe`**, with 9G in the stack, it applies with the same sha256: tree `0f51b5fbebf1f9fd2873308758ab340d82ae4d19`; ledger 0; 291 of 291 nearby tests. No suite or browser job was run there.
- **What ran on it:** this tool's page 831 of 831, the real app 341 of 341, ledger 0, the ledger-order test 14 of 14. `tests/platform` 22,960 tests: 22,958 pass, 0 fail, 2 skipped; `tests/tools` 2,066 of 2,066; 17 of the 18 plain checks exit 0, the other being `ledger:switches`, as below. The same 20 browser jobs, main `96734c77e0d3`, rig ea9fbd901, no alarm: **17 passed at once, one passed when its two failed commands were run again alone, and the 2 forced-colours jobs are red by the known local case only**, both logs read. The one is `pass3-student-screens-2`: with other checks running beside it, the first page of `afterLastMiss.mjs` took more than its 8 seconds, and the real app failed 1 of 341, "a last miss, by key: scrolled while the cart was rolling". On a quiet machine: exit 0, 831 of 831 and 341 of 341. The rig kept the job's other 18 commands, which had passed. The emulator suites were not run again: this form differs from the first by one line of CSS and a browser check. What stands below under "What ran" is the first form's.

## Questions first. Each is a part of the patch that can be taken out

1. **For the integrator: one written decision on which of the tool's fields a student's device may hold.** Its own hunk, in `tests/platform/assignmentKeySplitCoverageGate.test.mjs`, marked "FOR THE INTEGRATOR TO DECIDE". Taken out, one test there goes red, and nothing else.
   - Recommendation: the fields may be on the device.
   - Reason: they are what the student is shown and asked to work with; the question stores no answer.
2. **For the owner: turning the switch on.** One line, `functions/shared/gateRiderSwitch.mjs`, and its row in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`. The rest of the patch says "on", so without this line 13 tests go red: the patch lands whole or not at all.
3. **For the owner: one sentence a teacher reads.** **Answered: yes, O33** (owner's yes in the lanes lead's chat, 15:59 UTC, 25 December, group 1; the words in this patch are the ones asked about). The tool's note ended "View Student Work shows the polynomial the student built", which is not true. It now ends "Inspect Response / Override Grade shows the polynomial the student built." (the lanes lead's proposal).
4. **For the owner, asked already:** with the switch on, first load grows by 11 bytes at sign-in, 256 on the student Home and 266 on the teacher Home. The budget check passes.

The Work View rule that audit one ruled on is not changed: the tool now has a Work View of its own, so the check stands as it was.

## If the case review's question names land first

The assignments lane's `HELD-CASE-REVIEW-QUESTION-KINDS` (`aea48957…`) gives every kind of question a name in `src/components/teacher/caseReview/questionKind.js`. With this patch on it, its test goes red, "gateRider has no name". Whichever lands second adds one line there (the lanes lead, 11:44 UTC, 24 December): `gateRider: 'Gate Rider',`, before `graphAnalysis`. Tried in scratch: the test is red without the line, 5 of 5 with it. That file is not on main yet, so the line is not in this patch.

## What it is cut on

- Main `df50a21a8c9c63e1d60e53d56339f216e6e459f3`, with 1 to 9F, EXIT-TICKET-TIMING-ENDS (`06b166a7…`), 5 and the join `f3bf1bc6…` on it: tree `306c7644460667b9daa467ccbca5eee8438438e1`.
- sha256 `e3802c7dcc221ddc26e02a739ef809c5cf34533bbe90f62d53089f32dfa2b6f2`; tree after it `7c5e058ed4fa3ef6f6b93633320e98fc2e91524e`.
- Ledger 0 on its parent: one row (a), the switch itself, whose decision number is to be written in; the others stand behind the switch, and one is a comment.
- Server functions whose code it changes: none by name. It changes the shared constant and `functions/shared/responseInspectorView.mjs`, which the functions load; with the constant on, `ingestStudentSubmissions` marks a Gate Rider answer instead of holding it for the teacher.

## What it does

- **The switch, and what follows from it:** the tests that said "off" now hold both states: on as shipped, and off in a process of their own (`tests/platform/helpers/gateRiderOff.mjs`), so that turning it off again is known to work. The lists that name every tool have this one. The loader and the capability entry stand where the gates that read those files as text can see them, still inside the switched branch.
- **Files made again with the switch on:** the saved-work sweep's findings, the Enter survey, the grading coverage document. The sweep has a journey for this tool: a peg moved, a try sent, another move, a reload.
- **A Work View of its own**, and a step for this tool in the eight-device certification, which had pressed Sound and taken it for the student's edit.
- **The picture, put right after CI's own checks with the switch on found it wanting:** a drag belongs to the peg or the track that is held, marked as the mouse's second way to what the steppers do by key; the gates' words stand on a plate, so the track passes behind them; a peg is an outline with its number in the same colour. [Light](../../../docs/handoffs/lanes/build-gate-rider-walk/held-picture-light.png), [dark](../../../docs/handoffs/lanes/build-gate-rider-walk/held-picture-dark.png).
- **The teacher's inspector writes a saved track as its polynomial**, never as stored numbers.

## Checks it edits, each at least as strict

| Check | What changes | Shown red |
| --- | --- | --- |
| `toolDraftSyncSweep.mjs` | a journey for this tool | three ways: the track not kept; kept but not restored; nothing moved |
| `toolDraftSyncContract.test.mjs` | the list of tools with a journey, two to three | with the list at two |
| `workViewCertification.mjs` | moves a peg instead of pressing Sound | without it, 6 of 8 devices |
| `gateRider.mjs` | reads a peg's outline and each number's own colour | the contrast review was red on the old pegs |
| `gateRiderSwitch`, `gateRiderTeacherSideOff`, `gateRiderServerHeldWhileOff` | the off state set in the test's own process | with the constant off, "on as shipped" is red |
| `gateRiderRegistration`, `gateRiderTeacherSide` | the loader's new place; the Work View; the note names a real button; the saved track in words | each of the last two without its fix |
| the lists: accessibility (two counts), focus (one), Undo, key split's examples | this tool added | each was red before |

## What ran, switch on, on exactly these bytes

- `tests/platform` 22,960 tests: 22,958 pass, 0 fail, 2 skipped. `tests/tools` 2,066 of 2,066.
- `build:firebase` and all 38 emulator suites of CI exit 0, 1,784 tests. The two server suites of this tool, 6 of 6, one of them the off state.
- 17 of the 18 plain checks exit 0. The other, `ledger:switches`, measures against main, where the stack under this patch is not yet; it is owed once that has landed.
- 20 browser jobs, those this lane chose as drawing the tool, the 11 its first form had turned red among them, on rig c37cab0f2, its alarm proved first and none rung: **18 pass, 2 red**. The two are the Math Tools Lab forced-colours jobs, by the known local case `math-fixed-colour` (light) alone; the certification itself passes in both, 176 readings each.
- A first form of this patch, on main `60a4f37aa616` and the old rig, ran 42 jobs, all that open or only list the tool: 27 pass, 15 red. What it found is what this form puts right. The 22 of those jobs not run again here all passed there, but for two forced-colours jobs red by the known case.
- The real app: 339 of 341 on a busy machine, on the bytes before the certification's step was added. Both misses are the by-finger scroll that audit one has named as the test's own timing; that part then passed five times out of five. The CI job that runs the same file passes above.
- The check before assigning, the Math Tools Lab, View as Student and a student's Work read the same in the classic and the new teacher view. One difference is known and is the new view's own: at 390 by 844 its rule for narrow screens draws the Lab's buttons 32 pixels high.

## Not run

- The full list of CI's browser jobs with the switch on. CI on the pull request has the last word.
- Anything on production or with real data.
