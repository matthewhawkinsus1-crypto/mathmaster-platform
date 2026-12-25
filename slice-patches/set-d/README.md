# Set D: Gate Rider, every switch off (Q543, row 16)

**DOES NOT BUILD on the integrator's second joined set (#1014). Take `../set-d-second/` there. This folder is for #1013's head only.**

One series of 16 commits, one file each (`git am slice-patches/set-d/*.patch`). It is here, on this lane's own branch, because this lane may push nowhere else; no branch `claude/lanes-set-d` was tried.

- **Base:** the head of pull request #1013, `3ddc815015ae15e78e2d525cc786ba8148faa0cb`, tree `5093e28206047e2742d3009e7e3ef227715c7182`.
- **The head of #1013 has since moved to `6a770f227557ea267ca523c3c31ac6e0cc39773e`** (seen 19:52 UTC). It differs by one line of one integration test, `secureTestQuestions.test.mjs`. The same 16 files apply there, with the same sha256: **end tree `9cb6216bdcc76891f4c1950fb8775bab24ad49f5`**, ledger 0 in one step, the order test and this tool's tests pass. What is below ran on the tree of the head before it, which differs in that one line only.
- **End tree:** `dad674de5a94afe949bf79b454494b1139164ced`, made again by applying the 16 files to that base.
- **Owner's yes:** O88, 25 December, 16:22 UTC: in, switched off. Turning it on is a separate question, and that patch is not here.

## What was cut again, and what was chosen by hand

Patches 1, 2 and 3, because Plane Space (#1007) registers its tool at the same places. The other twelve and the join apply with their old sha256. Everywhere but two places both tools' lines are kept as they were. The two places are code:

1. `functions/shared/responseInspectorView.mjs`, the `facts` of a tool's answer. Main's Plane Space line is kept and is asked first; Gate Rider's stands after it with `||`, and the plain reading last. Each asks its own switch and its own tool's id, so for any answer at most one of them can speak. With both switches off the line is the plain reading, as before.
2. `src/tools/toolSchemas.js`, the check of a question. Two `if` blocks, one after the other, Plane Space's first. Each asks its own switch and its own tool's id.

In `submissionIngestion.mjs` only the imports met; the two holds, Plane Space's and Gate Rider's, stand apart as each lane wrote them.

## What it was shown to do

| What | Result |
| --- | --- |
| Switch ledger, whole set in one step from the base | 0; also 0 after each commit from the one before; 1 without the last commit, as it should be |
| `switchLedger.test.mjs` | 14 of 14 after each commit |
| Lint | 0 |
| Every platform and tools test file the set changes or adds, every one that names a file it touches, and every one that reads the tool list: 331 files on the end tree | 4,568 of 4,568, on a tree left alone |
| This tool's server tests, on the emulator | 6 of 6 |
| Built site, every switch off, against the base's | byte for byte the same, 813 files; so first load +0, +0, +0 (sign-in, student Home, teacher Home) |
| First load with this switch on, for the day it is asked | +10, +263, +274 bytes; the budget check passes both ways |
| Browser jobs on the end tree, rig `308fa23a5` | 7 asked for, 7 ran, 7 pass, no alarm: `polish-screens` (58 commands), `teacher-new-view` (3), `pass3-student-screens` (5) and `-2` (21; the tool in the real app 341 checks, 0 failed), the Math Tools Lab's three accessibility jobs. The planner names more, because patch 4 changes a workflow file; those were not run |
| Tests lost | none; no test file or test is taken out |

- **At release:** no rules and no indexes. The function `ingestStudentSubmissions`; the shared files are also loaded by the rest of `gradingFunctions.js` and by `lib/classroomTrackerChange.js` and `lib/fullAssignmentRepair.js`. With the switch off none of them acts differently.
- **Workflow:** patch 4 adds this tool's browser checks to `student-runtime-browser-gates.yml` (go-ahead by file, 23 December).
- **Looked for, as asked:** no export is moved, and the tests that ask something of every tool are in the 331.
- **The held switch-on patch** is cut again on this end tree: `../gate-rider/held/HELD-GATE-RIDER-SWITCH-ON.patch`. It is in no set.

## sha256

```
066eed43710a2f1dc03c88f1ff279204189804b54eeeed8ee0568d9303da1428  0001-Gate-Rider-1-the-switch-off-as-shipped.patch
98001f5ea7ad2a002675075564b16585b970be0269d2d0ba28cfec47910c5144  0002-Gate-Rider-2-the-server-s-own-marking-held-for-the-t.patch
186e1bee23d960e740b2eea3cf96aaabffbde98ac5973f05feaf2fe013892fea  0003-Gate-Rider-3-the-tool-its-question-check-and-its-pla.patch
2cb28fef028ce84cccf8b68aeaccfd7a1e2f2fcc66d6b06f8d8a3fccb7fe2504  0004-Gate-Rider-4-its-browser-checks-run-in-CI.patch
03f0fa5c426997163124fdc3823ee052d989cedf9b34c5c71045c071827a64e6  0005-Gate-Rider-6-the-ride-stays-in-view.patch
aa16cca247ae3263a647c6b37ebb81561d474ce9b8dd8053dc9bad744d2d88db  0006-Gate-Rider-7-your-own-track.patch
6e296ee76353eeee21ac0780da33f0a2832b255ade578d7501f2d57f174a39f6  0007-Gate-Rider-8-the-method-line-by-line.patch
c61c4ca8b90f3022344899fc7138e821efa1258732e54052aef32842736c6bf2  0008-Gate-Rider-9A-right-in-the-real-app.patch
79eeb3834ee6b5cd4319e6e0a0d7492e1c7a09c0ad4b519d5545726073984297  0009-Gate-Rider-9B-the-ride.patch
ee4462e6a3ce396aaab64ce07a57d225303d65c3e8aa14575c0fd0174f3228dd  0010-Gate-Rider-9C-room-on-every-screen.patch
9842e1a44aea5ba8f4a208fc2b6933714e9d5979cf2b424e85076861fd1c977d  0011-Gate-Rider-9D-the-note-on-the-method.patch
7a3a74192e0de8d484f1fd401c37b13dc9fc6c222e602e9034ec57fb12681e23  0012-Gate-Rider-9E-Check-my-work-where-a-press-costs-no-t.patch
e0648436569afc4a50a43463abdce3bc4781cde34f4e3c790b9f4f5c0c00a44f  0013-Gate-Rider-9F-Start-over-keeps-the-keyboard-s-place.patch
fed4f8174ddf3d6dd0e390b5f0b2604b63f8b30bf7d8e043a4ed2245e15b65a3  0014-Gate-Rider-9G-the-scroll-check-no-longer-depends-on-.patch
eef8ca26343b2c9993b84a8227584ebc999e5852b7017a845af6808fb33a3c54  0015-Gate-Rider-5-a-lesson-with-no-exit-ticket-never-time.patch
2177572bd4dd3483d8110b4b95f00d7ca123b094a376b589e16c17c1ecbcec9d  0016-Gate-Rider-its-switch-ledger-records-joined-for-one-.patch
```
