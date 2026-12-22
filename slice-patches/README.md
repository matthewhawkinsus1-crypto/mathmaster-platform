# Slice patches: slice 5, the question frame

**State: WORKING, NOT GATED.** This A replaces c9d6fd21, which failed one platform test (`staarShell.test.mjs`): the frame
was drawn around the question's stage, and is now beside it. Build comparison, first load, lint and the switch ledger are
clean; the full platform suite and the whole browser check have still to run on it. **D is cut on the old A: to be cut again.**

| Patch | sha256 | Base | Resulting tree |
| --- | --- | --- | --- |
| `05-A-question-frame-and-tools-sheet.patch` | `325a985bb90ccc13b4a631566e90f4b967486e79a3979f9436ce7b69d2eb1145` | commit `c874fbe1d87f` | `cf18cfaab971ca942084534abb789421314f2174` |
| `05-C-frame-chrome-up-place.patch` | `45c92eba8a83de5d94986d9e6c15e0f0f4e6f9554b89da68835939330932e213` | A applied | `49a2629dfe6a7cb76b7ec3119d1fe9b62a913756` |
| `05-D-one-full-screen.patch` | `f81613a6466f1b89b9f3563fb501a7e5634b51317396a505f0625caf3d6c3a7c` | main `53cb8403c`, then the frame lane's stack up to its SV-1c (their page, 776ada462), tree `3568beb5c94a4625a20f65b7d0007b731f31c86b` | `296e43211d9169760122f8da2f0ebc335797cd04` |

- **A** is the frame's shell and its tools sheet (the planned A and B): they share one file and one stylesheet, and both
  work. It has the demo lesson, `tests/browser/teacherWorkflow/questionFormatsLesson.js`.
- **C** is one hunk in the frame lane's `StudentFrameChrome.js` with its ledger record, and needs A. Without it a
  question's way out is always the strip's; `newStudentViewQuestion.mjs` then fails its one check that the top bar has it.

  It passes to the frame lane (the lead, 2026-12-22), which cuts it again on its own header.
- **D** has the question use the frame lane's one full screen (`studentFullScreen.js`) and its pinned top bar, and lands
  with SV-1c. WORKING, NOT GATED: no full platform run on it. The browser check's frame part is 59 of 59 on that stack.
- **Known gaps in A and C, until D** (switch off, nobody sees them): with SV-1c in, closing a question forgets a
  student's full-screen choice; and when the top bar loads after the question, both it and the strip show a way out.

Apply in order with `git apply --index`; `git write-tree` then gives the resulting tree.
