# A step being typed keeps the cursor (a new teacher's first hour, finding 77)

**A fix, all hunks box d. HELD.** No switch, no new words. Found by audit three while it read a patch to a browser check.

**Before.** On a secure Test, a part that asks "First, show the step" counts its step as done at the first digit of the run. The answer box opened then and took the cursor. A student who typed Rise -12, Tab, 125 had 1 in the run box and 25 in the answer box, every time.

**After.** The step tells the answer box whether it may take the cursor as it opens (`takesCursor`, `ShowTheStep.jsx`):

- **Yes** when a part or question opens with its box already open, and after "Check my step" or "Answer without this step". As before.
- **No** on a secure Test when the student's own work opens the box, in the points, the rise and run, or Step Algebra's moves. Tab goes on to it.
- **No** anywhere else while the cursor is in a box or on the graph of the step.
- An answer box that is already open never asks again.

**With the keyboard:** the cursor stays in the run box and Tab goes to the answer. **With a screen reader:** by the code, the step's own status line is announced as before, "Step recorded. Now answer the part below.", and the reader is no longer moved in the middle of a number. Not tried with a real screen reader.

**My Math Path** draws its boxes with another file, `PathResponseFields.jsx`. There the box waits for "Check my step", so a run of 125 was always whole. One case was the same fault: after a right step, type a digit and take it back, and the box opened and took the cursor. Cured too.

**Reach.** No question in the repository has a typed step on a secure Test (the lead's count); a teacher's own could.

**THIS PATCH CHANGES CHECKS OF MAIN'S**

- `tests/platform/answerEntryUx.test.mjs`, line 172 on main, pins the `autoFocus` line of the secure field. Old: `walkFields ? (walk.focus === 0 && field.id === openFieldId) : fieldIndex === 0`. New: the same expression, and only when the step has not said no. With main's own copy the patched app fails that one test. That a box still takes the cursor when it should is now held in a browser, which nothing did before.
- `tests/browser/secureExamNavigation.mjs`: the step's rise and run are typed key by key (runs of three digits and of two), read back after typing and after the Test is reopened. It takes the place of `secure-step-check-waits-for-the-cursor` (`1be9df0239c5`): with this fix there is nothing to wait for. Also new: a question with one box opens with the cursor in it; Tab from the step reaches the answer; Step Algebra's moves keep the cursor.
- `tests/browser/showTheStep.mjs`: the same for My Math Path.
- No old expectation is removed in the two browser checks.

**Exit codes**, on main `474dd9eef5ed`, Chromebook and phone:

| | Main's app | This patch |
|---|---|---|
| New `secureExamNavigation.mjs` (step and backtrack journeys) | 1: "-12\|1" in the step, "25" in the answer | 0 |
| New `showTheStep.mjs` | 1, only at the digit typed and taken back | 0 |
| Main's own copies of the two | 0 | 0 |

Five faults planted, all red: the secure box never takes the cursor; the Path's never does; typing is ignored; Step Algebra's moves are not covered; an open box asks again.

**First load, by content:** 0, 0, 0.
