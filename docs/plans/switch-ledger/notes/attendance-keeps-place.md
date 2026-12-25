# Marking attendance keeps your place (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** a teacher who marks attendance by keyboard lost their place after every mark: the button switched itself off while it saved, so nothing on the page was marked as the one in use. In Chrome, the next Tab still went on to the next button.

**What changes, for a teacher who uses the keyboard:** the button just pressed keeps its blue outline, and the keyboard stays on it, in the live room and on Attendance History.

While a mark is saving in Attendance History, the buttons fade as they do in the live room; before, their words went gray.

**What does not:** a second press while a mark is saving still does nothing. Holding Enter down saves one mark, as it did before. What is saved is the same.

Held by `tests/browser/teacherWorkflow/attendanceKeepsPlaceJourneys.mjs`.
