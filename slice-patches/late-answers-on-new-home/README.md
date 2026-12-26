# SV-4-6-LATE-ANSWERS-ON-HOME

Asked for by the places lane, 25 December. Goes on top of landing file 92. Everything is behind `NEW_STUDENT_VIEW`, off.

**With the switch on:** when a student's answers arrived after an assignment closed and wait for the teacher, the new Home has a card, "Waiting for your teacher". It has one row for each assignment: its title, and today's own sentence ("2 of your answers arrived after this assignment closed. Your teacher will decide if they count."). Pressing a row opens that assignment's page. When the teacher decides, the row goes; with none left, there is no card.

**Why a card, not a label on a row:** Home's list holds work still to do, and this work is closed, so it is never in that list.

- Patch: `SV-4-6-LATE-ANSWERS-ON-HOME.patch` (`git am`), sha256 `cb7d47c050a23dfe340c4b04d111adcc8661c8d668affadf933749fdf0818240`
- Base: `1d0c8fcc1` with landing files 21 to 92 (`20ead4e02` on `claude/lane-student-view-places`), tree `f3b77b7868c7`
- Resulting tree: `9fa3b527559b5092fd5803fda296703a05dcea74`

## Checks, on the resulting tree

- Switch off: the build is byte-identical to the base's.
- Switch on: the student's first load grows by 39 bytes as downloaded, 110 as written (file names taken out); still inside the budget. The card, its words' listener and the store come after Home is drawn.
- No new read: the student's own waiting receipts, as today's Home listens to them, and only for a signed-in student with closed work.
- Switch ledger 0, lint 0.
- Related tests, 298 files: 3192 tests, 0 fail, 0 skipped. A run before it had six failures, because this machine lacked the `@anthropic-ai/sdk` package the third set adds; it was installed and everything run again.
- `newStudentViewScreens.mjs`: 114 of 114, 28 of them new: the card at laptop, laptop dark, phone, and a small phone at 200% text, with the app's own listener, axe, row heights, Enter on a row, and a row leaving when the teacher decides.
- Seven planted faults, all caught.

Not run: the full suite and polish-screens on this tree.

The new Grades page does not say it yet; that page is the frame lane's.

Audit eleven: take, once the owner says yes to the bytes with the switch on (it measured 41, this lane 39).
