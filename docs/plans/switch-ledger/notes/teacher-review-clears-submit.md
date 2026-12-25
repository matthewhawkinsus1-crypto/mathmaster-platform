# "Teacher review" never covers Submit (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong.** In View as Student, the blue "Teacher review" button is fixed to the bottom right corner, where the student's own bar has Submit. On a phone a tap in the middle of Submit opened Teacher review, so a teacher could not send an answer. It also lay partly over Submit on a tablet held upright and on a 1024 pixel screen, and over the keys of the phone's number keypad.

**What changes.** Where the button would cover something in that bar, or the number keypad, it stands just above it. Elsewhere, as on a 1366 pixel laptop, it keeps its corner. The panel it opens is also whole on the screen now: below about 1,060 pixels wide, its left 20 pixels were cut off.

**What does not change.** Every word, what the button does, and everything a student sees. It is only in a teacher's preview.

Held by `tests/browser/teacherWorkflow/teacherReviewClearsSubmitJourneys.mjs` and `tests/platform/teacherReviewClearOfBar.test.mjs`.
