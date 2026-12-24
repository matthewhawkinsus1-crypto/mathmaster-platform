# A teacher sees the week the student was given (Students, a student, My Math Path)

HELD for the owner's yes: it changes what a teacher sees. No switch: it corrects a wrong number.

**What was wrong.** The tab said "0 of 4 sessions complete" and "Grade so far 0 / 100" for a student who had finished sessions this week. It planned the week again from today's evidence and looked for the finished sessions in that new plan. The Weekly Path screen was right.

**What changes, in `src/components/student/MyMathPathApp.jsx` (and one line of `MyMathPathDashboard.jsx`, which leaves the box out).** The tab already asks the server for the class's sessions, and the answer already carries the week each student was given. The tab now uses it. Until the answer arrives, or when the server refuses, the weekly box is left out: before, it said "0 of 4".

**What does not change.** No server function, no extra read, no new words. The student's own screen and the Path Simulator are as they were (a test holds the student's). A student with no week yet still shows the planned one.

**Still open, not in this patch.** For a student with no week yet, the tab shows the default count of 4 even where the class is set to 3 (`weeklyPathGoal.js` already says so). The Learning Profile tab beside it, and the student drawer, also list a newly planned "This week"; they show no count.

**A check gained lines, none was changed or loosened:** `tests/browser/accessibilityTeacherStudentDetailTabs.mjs` (D7, three assertions at each size): the teacher's tab states the same count and the same "Grade so far" as the student's own page, from the same records. The harness's stand-in for the teacher's callable now reads those records by the shared completion rule; with none it answers as before. `inertFirebase.mjs` can be handed a made-up answer; without one it refuses as before.

**One existing expectation was changed, because it is the line this patch changes.** `tests/platform/weeklyPathSwapWiring.test.mjs`, "the Path screen offers only frozen swaps and launches what was chosen". Old: `const weeklyGoal = assignedWeeklyGoal || unfrozenWeeklyGoal;`. New: `const weeklyGoal = assignedWeeklyGoal || givenWeeklyGoal || unfrozenWeeklyGoal;`, with a second assertion that only a teacher's read-only view has a `givenWeeklyGoal`. Main's own copy is red against this patch at that one line and nowhere else.
