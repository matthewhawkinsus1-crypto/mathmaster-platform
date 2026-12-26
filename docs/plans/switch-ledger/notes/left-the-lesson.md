# Worked and left is not "Not started" (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** a student who answered questions in class and then left the lesson, finished or not, read "Not started" on Home, in red, with "Check the device and the sign-in".

**What changes, for a teacher:** the student's box reads "No assignment open", in amber, with the lesson and the number answered: "Systems of Equations — Lesson 3 · 2 answered". They are not counted among the students who need a look. In the new view the row reads "No assignment open · 2 answered", listed under "all here". Every word is already on this screen.

Their box also loses its four buttons (Watch Practice, Adjust Path, Small-group candidate, Parent follow-up): Home shows those only for a student it has flagged, so a student who is working has none either.

**What does not:** a student who answered nothing in this class still reads "Not started", with the same advice. Work from another time of day does not count. No grade, no stored data and nothing new is read: Home already holds each visit's summary.

**Not covered:** the number is what was answered in this class, not the whole lesson, and the box cannot say "finished": Home does not hold grades while a class is on.

Held by `tests/browser/teacherWorkflow/leftTheLessonJourneys.mjs` and `tests/platform/leftTheLesson.test.mjs`.
