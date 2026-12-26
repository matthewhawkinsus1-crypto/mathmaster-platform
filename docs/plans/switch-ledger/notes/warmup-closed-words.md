# Lane review of a student's Chromebook day (finding 21, WARMUP-CLOSED-WORDS): why the box

One line of words, in `src/app/student/assignmentWorkspaceView.jsx`. Box a: a visible change, with the owner's yes, **Q217** (22 December 2026):
"a closed Warm-Up reads 'The Warm-Up is closed for this class.', the rest unchanged, opened once its picture is in". The pictures, before
and after: `warmup-closed-before.png` and `warmup-closed-after.png`, in `docs/handoffs/lanes/review-student-chromebook-day/shots/` on the
lane's branch (`claude/lane-review-student-chromebook-day`).

- Before: "Your teacher closed the Warm-Up for this class. Your saved work is available for review, but no new submission is
  allowed."
- After: "The Warm-Up is closed for this class. Your saved work is available for review, but no new submission is allowed."

It shows in the pill above an answered Warm-Up question once the Warm-Up is closed. (With no answer, the pill already says "The
Warm-Up is closed for this class. No answer can be turned in now.", since #955; that is left as it is.) `getWarmupState` gives the same answer, 'closed',
when the teacher closed it and when its time ran out, so a student whose Warm-Up simply ended was told the teacher did it.
The new words are true for both.

**First load:** the file is in it, so `App.js` changes by content and is 10 bytes shorter. Nothing is added.

**Tests:** none pinned the old sentence, so none is restated. Two test hosts pass a shortened copy of it to the question as
their own sample text (`tests/platform/helpers/warmupServerLifecycle.mjs:653`, `tests/browser/warmupReopenDraftMain.jsx:171`)
and check nothing about it; they are left alone. `tests/platform/warmupClosedWords.test.mjs` is new and red on the old words.
