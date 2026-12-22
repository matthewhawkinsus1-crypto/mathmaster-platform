# Slice patches: slice 5, the question frame

**State: WORKING, NOT GATED.** A and C together pass the browser check (188 of 188), the
build comparison, first load, lint and the switch ledger. The full platform suite has not finished on them. This version
replaces every earlier one (the last was e3c67fb75, where a laptop's calculator opened over the tools and the work).

| Patch | sha256 | Base | Resulting tree |
| --- | --- | --- | --- |
| `05-A-question-frame-and-tools-sheet.patch` | `a0dd8e2f43ed6cdda08df81f16bb7a3c95f7063473447f71ad26f9ea0fed0ad7` | commit `c874fbe1d87f` | `a3588995a6abc771a125fb1766e56a1ddaed6f3c` |
| `05-C-frame-chrome-up-place.patch` | `45c92eba8a83de5d94986d9e6c15e0f0f4e6f9554b89da68835939330932e213` | A applied | `15e37857b6d347be8f92db26dc67643ede29e001` |

- **A** is the frame's shell and its tools sheet (the planned A and B): they share one file and one stylesheet, and both
  work. It has the demo lesson, `tests/browser/teacherWorkflow/questionFormatsLesson.js`.
- **C** is one hunk in the frame lane's `StudentFrameChrome.js` with its ledger record, and needs A. Without it a
  question's way out is always the strip's; `newStudentViewQuestion.mjs` then fails its one check that the top bar has it.

Apply in order with `git apply --index`; `git write-tree` then gives the resulting tree.
