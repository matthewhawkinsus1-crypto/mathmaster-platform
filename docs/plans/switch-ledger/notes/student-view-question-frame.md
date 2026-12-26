# The student view's question frame: why each hunk has its box

Lane `claude/lane-student-view-question-frame`, slice 5 of the student view
build (`student-view-build.md` has the switch and the rule for "off").
Every hunk is **(b)**: behind `NEW_STUDENT_VIEW`, which is false.

- **What proves off changes nothing:** two exact builds, `main` at
  `c874fbe1d` and this slice, from two worktrees set up alike, then
  `diff -r`: no difference in any of the 783 files, the manifest included.
- **`assignmentWorkspaceView.jsx`**: two imports and one folded branch in the
  ordinary question's stage, before the teacher's answers. Off, it is the
  answers alone, as before. `placeQuestionStage` is `main`'s.
- **`MobileViewportContainer.jsx`**: one folded statement before the
  return, for an upright phone. Off, the build drops it. It imports nothing for it. When it imported the slot,
  the build put that (empty) module in a file it shares with App and named the
  file after it, so the off build was not `main`'s; the slot leaves the
  component on `globalThis` instead. `studentQuestionFrame.test.mjs` holds
  that only the workspace imports the frame.
- **`CalculatorPanel.jsx`, `GraphingCalculatorPanel.jsx`**: each asks the
  frame where to open, on `globalThis`, inside the fold. Off, both are
  `main`'s: the same place, the same memory, the same bytes.
- **`StudentFrameChrome.js`, `studentFrameSlot.js`** (the frame lane's): the
  Up place reads the open question's way out; the boundary is exported.
- **The new files** (`studentQuestionSlot.js`, `questionFrameStore.js`,
  `questionFrameModel.js`, `StudentQuestionFrame.jsx`, `studentQuestion.css`)
  are not in the off build.
- No server function, no Firestore read or write, and no answer, check, hint
  or grade passes through the frame. The tools are the question's own buttons,
  so the calculator rules decide as they do today.

## The phone's Tools sheet closes before the tool opens (fix, 24 December 2026)

A tool's press in the sheet now closes the sheet first and then reaches the tool, so focus is on Tools when the tool opens. #969 has the
graphing calculator note where focus is as it is drawn, which was the sheet's own button, hidden a moment later: Escape then left focus nowhere.
Only `StudentQuestionFrame.jsx` changes, in the new student view on an upright phone. Found by the places lane.
