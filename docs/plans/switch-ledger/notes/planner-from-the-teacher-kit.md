# The weekly planner comes with the teacher kit, not with every Home

Two teacher hooks that `App.jsx` runs for everyone imported `buildWeeklyPathPlan`, so a student's Home fetched the planner
before My Math Path was opened. Both hooks now take it from the teacher kit, which the teacher's screen already waits for;
My Math Path still imports it itself. No screen says or does anything else.

Compressed, on main `7205e19b4` together with `TEACHER-RECORDS-READ-ONCE`: a student's Home 1,693 bytes less, a teacher's 388
more.

The owner said yes to the teacher's bytes on 27 December 2026 (Q618). Held by `plannerFromTheTeacherKit.test.mjs`.
