# Review at the level a student is failing (Q619)

The owner said yes on 27 December 2026. It goes on top of Q613 (`above-level-in-my-math-path.md`) and rests on the same rule
and the same date, in `src/platform/mastery/aboveLevelRule.js`.

- **What changes:** a student who gets some hard questions right (difficulty 4) but is under 70% on four or more answers at
  course level (difficulty 3) has every review session of the week asked at difficulty 3. It was asked at 4.
- **When:** weeks that begin on Sunday 10 January 2027 or later. A week already made does not change.
- **What does not:** which skills are in the week, and how many; how deep the thinking asked for is; any other session
  (retention checks, foundation bridges; current learning is the next patch's, `new-skills-at-course-level.md`); a student with fewer than four course-level answers; any other
  student. My Math Path counts its own answers, so it is what a student did there that decides.
- **Words:** a teacher's "Difficulty and depth" line for such a session says "course level, until that work holds".
- **No switch:** it is the owner's yes.

Held by `aboveLevelRuleInPath.test.mjs`.
