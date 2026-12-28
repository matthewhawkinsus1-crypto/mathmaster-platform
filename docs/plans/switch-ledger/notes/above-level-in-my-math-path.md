# "Above Level" also needs course-level work, in My Math Path (Q613)

The owner said yes on 27 December 2026. The rule is the one the owner said yes to for the teacher screens (Q605), from one place,
`src/platform/mastery/aboveLevelRule.js`. `buildWeeklyPathPlan` asks it once.

- **What changes:** a student who reads "Above Level" only from hard questions gets review in place of each Challenge and
  each college-and-career test session in the week. That is under 70% on four or more answers at difficulty 3, or fewer than
  four answers there. Nothing else in the week moves: the week is chosen as it was, then those sessions are replaced
  (`reviewInsteadOfChallenge`, `recommendationV2.js`). A week with neither is exactly the week it was, and a retention
  check is never lost to this rule.
- **Kept as they were:** a Challenge on a skill the teacher pinned; and an Honors student with fewer than four course-level
  answers, whose level is then "On Level", where every Honors week has a Challenge.
- **A class whose teacher requires college-and-career test practice:** such a student's week has none. The stored week
  records it, and no screen shows it, as today for any week the planner could not give one to.
- **When:** weeks that begin on Sunday 10 January 2027 or later (`COURSE_LEVEL_WEEKS_FROM`). **That day must be later than
  the release: `scripts/release-firebase.mjs` refuses to go on if it is not, and so does the site's own build
  (`scripts/build-firebase-hosting.mjs`), which every other way of putting the site up runs (`scripts/lib/courseLevelStart.mjs`).
  The build can only warn when it cannot read what is live.** A week already made is returned as it was stored; the server never makes it again.
- **What does not:** the number of sessions, any grade, any past week, any skill's mastery, the difficulty of the
  questions asked for, and the level on any teacher screen (`plan.profile` is handed back as it came).
- **No switch:** it is the owner's yes. It does not ask `LESSON_WORK_ON_TEACHER_SCREENS`.
