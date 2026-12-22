# Slice patches: slice 5, the question frame

**State: WORKING, NOT GATED.** A and C together pass the browser check (139 of 139), the
build comparison, first load, lint and the switch ledger. The full platform suite has not finished on them. This version
replaces the first (28c95fdb3), where a phone put no cursor in the answer box by itself.

| Patch | sha256 | Base | Resulting tree |
| --- | --- | --- | --- |
| `05-A-question-frame-and-tools-sheet.patch` | `cbe41ae3f50c083f56cab92b5013c6a3af9a2c47bc34e8908a2d5e271da98902` | commit `c874fbe1d87f` | `750ea17262713e883d291432959d02929ad9fe09` |
| `05-C-frame-chrome-up-place.patch` | `45c92eba8a83de5d94986d9e6c15e0f0f4e6f9554b89da68835939330932e213` | A applied | `acada67059b206cde7bda996d175f8b1c66e7611` |

- **A** is the frame's shell and its tools sheet (the planned A and B): they share one file and one stylesheet, and both
  work. It has the demo lesson, `tests/browser/teacherWorkflow/questionFormatsLesson.js`.
- **C** is one hunk in the frame lane's `StudentFrameChrome.js` with its ledger record, and needs A. Without it a
  question's way out is always the strip's; `newStudentViewQuestion.mjs` then fails its one check that the top bar has it.

Apply in order with `git apply --index`; `git write-tree` then gives the resulting tree.
