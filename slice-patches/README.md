# Slice patches: slice 5, the question frame

**State: WORKING, NOT GATED.** A and C together pass the browser check (141 of 141), the
build comparison, first load, lint and the switch ledger. The full platform suite has not finished on them. This version
replaces 28c95fdb3, where a phone put no cursor in the answer box by itself, and 96b5f2e98, which failed one platform
test: the lesson's dates were worked out on every render.

| Patch | sha256 | Base | Resulting tree |
| --- | --- | --- | --- |
| `05-A-question-frame-and-tools-sheet.patch` | `505a47f9cd3fb891fa931a43ed56cc64c26c3b32466fdfbdbe9d9bfb1ba04255` | commit `c874fbe1d87f` | `e96008ae4f1585d49a9fb1c3d25bc93e82d4f1b6` |
| `05-C-frame-chrome-up-place.patch` | `45c92eba8a83de5d94986d9e6c15e0f0f4e6f9554b89da68835939330932e213` | A applied | `7842d5605ccca13c8b9ab4e78a07bdb3669c5257` |

- **A** is the frame's shell and its tools sheet (the planned A and B): they share one file and one stylesheet, and both
  work. It has the demo lesson, `tests/browser/teacherWorkflow/questionFormatsLesson.js`.
- **C** is one hunk in the frame lane's `StudentFrameChrome.js` with its ledger record, and needs A. Without it a
  question's way out is always the strip's; `newStudentViewQuestion.mjs` then fails its one check that the top bar has it.

Apply in order with `git apply --index`; `git write-tree` then gives the resulting tree.
