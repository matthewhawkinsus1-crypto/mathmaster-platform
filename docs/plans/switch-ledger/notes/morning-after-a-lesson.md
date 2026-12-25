# The morning after a lesson (polish walk row 459)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** the day after a lesson, with nothing open for the class, Home said "No active assignments" and "8 need a look" together. A laptop shut on a lesson leaves its live record behind, so those tiles still showed yesterday's lesson and "Disconnected"; everybody else read "Not started", in red, with "Check the device and the sign-in". The new view said "need you" over the same students.

**What changes, for a teacher, in both views:** a live record from an earlier day is not shown. When the class has no assignment its students can open, a student with nothing open reads "No assignment open", is not red, has no advice or follow-up buttons, and is not counted under "need a look", "need you", "not started", Walkthrough or Attention. All of them are still listed.

**What does not:** once a lesson is open for the class, "Not started" is what it was. A raised hand still counts. A record from earlier today still shows "Disconnected". Nothing stored changes and nothing new is read.

**Loading:** the rule runs on what Home first draws, so it comes with Home; loaded after it, the red tiles would show first and then go. It lives in `liveAttendance.js`, which both Homes already fetch.

**Not covered:** "No assignment open" also shows for a class sitting a Test, and beside a lesson that is closed but still open for practice; with no class in session Home still counts every student of every period (row 276 is close to it).

Held by `tests/browser/teacherWorkflow/morningAfterJourneys.mjs` and `tests/platform/nothingOpen.test.mjs`.
