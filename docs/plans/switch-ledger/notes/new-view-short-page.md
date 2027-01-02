# The new student view: a page with little on it does not scroll

Box **b**: one rule in the new student view's own stylesheet, which is loaded only with that view, and its switch (`NEW_STUDENT_VIEW`) is off. Nothing changes for any school today.

Today's screens ask for a window's whole height. Inside the new view's frame that height began below the top bar, so every page was too tall by the bar: 57 pixels on a laptop, and 117 on a phone, where the bottom bar is counted too. Home, Assignments, Grades, Rewards and Tests all scrolled with nothing further down. The frame is already a window tall, so inside it the screen no longer asks for one.

**Held by:** the `short` scene of `tests/browser/newStudentViewFrame.mjs`, which CI runs. Without the rule it fails on a laptop (825 for a 768 window) and on a phone (961 for 844).
