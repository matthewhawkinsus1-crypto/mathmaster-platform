# The Learning Profile's list is named for what it is

HELD for the owner's yes: new words on a teacher's screen. No switch: it corrects a wrong heading.

**Where.** Students, a student, Learning Profile; and the student drawer, which draws the same component (`StudentLearningProfileView.jsx`).

**What was wrong.** The list is planned again each time the screen opens, from today's evidence, but its heading was "This week". A student given A.2A, A.3B and A.5A was shown other skills under that heading.

**Old words:** "This week". **New words:** "Planned from today's evidence", and under it "What MathMaster would choose now. The sessions this student was given this week can be different."

**Why not show the given week here instead.** Neither screen holds it. The server call that has it reads every Path session finished that week in all classes, which is too much for each opened student. The teacher workspace does hold it for a class whose Weekly Path or Home was opened, and passing it on needs `src/App.jsx`, the integrator's file.
