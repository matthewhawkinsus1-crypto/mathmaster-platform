# Slice patches: slice 5, the question frame

**State: WORKING, NOT GATED.** Both run in the browser. The full platform suite has not finished on them.

| Patch | sha256 | Base | Resulting tree |
| --- | --- | --- | --- |
| `05-A-question-frame-and-tools-sheet.patch` | `256e71cc2b679a49994c33e241406aecfd2e0eef932b92293b949e84c5fad0df` | commit `c874fbe1d87f` | `77f5b91f3cd7064db1b2c2e6e8df47c47abb867c` |
| `05-C-frame-chrome-up-place.patch` | `45c92eba8a83de5d94986d9e6c15e0f0f4e6f9554b89da68835939330932e213` | A applied | `83aacba8584cf36c7bda95feaaaf6b1d5ec448af` |

- **A** is the frame's shell and its tools sheet (the planned A and B): they share one file and one stylesheet, and both
  work. It has the demo lesson, `tests/browser/teacherWorkflow/questionFormatsLesson.js`.
- **C** is one hunk in the frame lane's `StudentFrameChrome.js` with its ledger record, and needs A. Without it a
  question's way out is always the strip's; `newStudentViewQuestion.mjs` then fails its one check that the top bar has it.

Apply in order with `git apply --index`; `git write-tree` then gives the resulting tree.
