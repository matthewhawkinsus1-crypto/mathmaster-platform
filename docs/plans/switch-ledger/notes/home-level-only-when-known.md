# Home shows a level only when it knows one (lane: polish fixes)

Box **a**, a visible change with no switch. It waits for the owner's own yes to merge.

**What was wrong:** on Home and in the live room, every student had the badge "Establishing Baseline", however much work they had done (polish walk, row 477). Those screens do not load the students' levels, so the badge was true of nobody.

**What changes, for a teacher, on today's Home and in the live room of both views:** the badge is gone from the student cards there. Name, state, answers and buttons move up by one line. Students, Grades, Weekly Path and the student's own page still show the level, where it is loaded.

**What does not:** no level is worked out differently. Loading the levels on Home would read every student's work each time Home opens, so it is not done here.

Held by `tests/browser/teacherWorkflow/homeBadgeSaysOnlyWhatIsKnownJourneys.mjs`.
