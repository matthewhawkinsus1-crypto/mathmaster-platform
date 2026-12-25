# One count of the room in both teacher views (polish walk, rows 638, 639 and 94)

For one class at one minute the classic Live Class said "4 of 26 present students working, 22 need a look" and
the new Home said "3 working, 23 need you". A stuck student was working in one and needed the teacher in the
other. Each view had its own rule. Live Class is also the new view's Live room, so a teacher met both numbers
in one view.

`liveRowGroup` in `src/platform/teacher/liveAttendance.js` is now the only rule, and it is the new Home's rule, moved.
No words change.

**What a teacher sees change, in Live Class only. For the owner's yes:**

- A stuck student counts under "need a look", not under "working".
- "Working" leaves out everyone who is in "need a look". Before, a student with the lesson open who asked for help,
  hid the page, fell behind or was getting many wrong was in both numbers.
- For the first five minutes after the bell, "not started" is not in "need a look", nor in the number on the
  Attention tab. The tiles and the Attention list still show those students as before. In those minutes the two
  numbers do not add up to everyone present.

**What does not change:** every count of the new Home; "not started" outside the first five minutes; all periods
together, or a class with no bell time.

**A calmed row** (nothing for the class to open, or a Test open) is neither working nor in need, in both views:
agreed with the lane that calms them.

**First load:** a student's pages and sign-in, nothing. The classic teacher Home, about 0.4 KB before compression.
For the owner's yes.

**Rows 639 and 94, a commit of their own.** With one lesson chosen, a student in another lesson has no tile, and Live
Class counted out of the tiles: the Room said "of 26", the Walkthrough "of 25" and lower down "26 present". Now every
tab counts out of everyone present, and the line adds "· 1 on another lesson". The owner said yes to
those words (Q507). Who is listed and who is flagged do not change. Walk: `elsewhere`, in the same file.

Tests: `tests/platform/newTeacherView.test.mjs` (both views, minute by minute, calmed and not), the `counts`
journey of `tests/browser/teacherWorkflow/newTeacherViewParityJourneys.mjs`, and a line in `morningAfterJourneys.mjs`.
