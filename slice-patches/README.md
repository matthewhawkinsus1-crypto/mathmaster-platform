# Slice patches: slice 5, the question frame

**State: WORKING, NOT GATED.** A and C together pass the browser check (154 of 154), the
build comparison, first load, lint and the switch ledger. The full platform suite has not finished on them. This version
replaces 28c95fdb3, 96b5f2e98 and dba6cc41b. Those two failed platform tests, and on a laptop a question opened with its
first row under the strip.

| Patch | sha256 | Base | Resulting tree |
| --- | --- | --- | --- |
| `05-A-question-frame-and-tools-sheet.patch` | `c2488d1973686a9f2f1c7506d5d86be7113549c15f7a2a47bc5deea28f14ed8e` | commit `c874fbe1d87f` | `84ec2b3d8ebf98509e38823d217242a6c271d520` |
| `05-C-frame-chrome-up-place.patch` | `45c92eba8a83de5d94986d9e6c15e0f0f4e6f9554b89da68835939330932e213` | A applied | `f2c1c449a0c5a471f4e15f91c82197dd413097f3` |

- **A** is the frame's shell and its tools sheet (the planned A and B): they share one file and one stylesheet, and both
  work. It has the demo lesson, `tests/browser/teacherWorkflow/questionFormatsLesson.js`.
- **C** is one hunk in the frame lane's `StudentFrameChrome.js` with its ledger record, and needs A. Without it a
  question's way out is always the strip's; `newStudentViewQuestion.mjs` then fails its one check that the top bar has it.

Apply in order with `git apply --index`; `git write-tree` then gives the resulting tree.
