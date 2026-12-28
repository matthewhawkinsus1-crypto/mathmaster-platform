# New skills at the level a student is failing (Q634)

The owner said yes on 27 December 2026. It goes on top of Q619 (`review-at-course-level.md`): the same students, the same
date and the same rule, in `src/platform/mastery/aboveLevelRule.js`.

- **What changes:** a student who gets some hard questions right (difficulty 4) but is under 70% on four or more answers at
  course level (difficulty 3) has the week's current-learning sessions asked at difficulty 3 too. They were asked at 4, so
  new skills were harder than the review. What the student can swap in follows.
- **Until** course-level work reaches 70%: the first week planned after that is as it was, at 4.
- **When:** weeks that begin on Sunday 10 January 2027 or later. A week already made does not change.
- **What does not:** which skills are in the week, and how many; how deep the thinking asked for is; a retention check, which
  is still asked at 4; a Challenge the teacher pinned; any other student.
- **Words:** a teacher's "Difficulty and depth" line says "course level, until that work holds" for these sessions too.
- **No switch:** it is the owner's yes.

Held by `aboveLevelRuleInPath.test.mjs`.
