# Decision 69 (B): should assignment work count toward mastery everywhere? (for the owner)

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Decided so far (decision 69, (A)):** only the TEKS & Mastery screen reads today's lessons' questions, so its Student Matrix and Item Analysis fill. Nothing else changes. This page is about (B), which is not decided.

## What (B) is

`src/masteryEngine.js` reads an assignment's questions from an old flat list that lessons published today (v5) no longer carry. So, for every lesson published since v5, **a student's graded assignment work adds nothing** to any of the following, while their My Path work and released tests still do. (B) would make the engine read the questions from the lesson's sections, as (A) does for one screen, and all of these would start counting assignment work at the release:

| What | Who sees it | What would change |
| --- | --- | --- |
| The student's mastery profile, per TEKS (App.jsx) | the student (skill wheel, "Learning goal" bands) | bands built from their graded lessons too, not only My Path |
| The adaptive profile (`adaptiveInstruction`: performance level, the generator's difficulty band per TEKS) | the student, through the questions they are given | the difficulty band of generated questions could move up or down |
| My Path's skill choice (`buildMasteryBySkillForStudent`) | the student | where the server's own profile has the skill, it takes the **more favourable** of the two, and this record marks a skill mastered at 0.9 from any number of questions: a skill shown in class may be treated as mastered, and My Path may move the student on sooner. Where the server's profile does not have the skill yet, this record alone decides, so enough missed questions could also lock it for remediation (masteryAdapter.js favourableMasteryBySkill) |
| The teacher's learning paths, the roster's "Establishing baseline", per-student mastery (useTeacherLearningPaths.js, App.jsx) | teachers | students now "Establishing baseline" would show bands; recommended next skills would change |

## What a look at real data would have to show first

A read-only comparison over the live records (grades and assignments only, run by the owner or with his yes; nothing written), computing both versions for every student:

1. **My Path:** for each student, which skills change status, and whether any would be treated as mastered on thin assignment evidence (one item, an item answered with hints or after several tries, or partial credit only), or locked for remediation where the server's profile has no evidence yet. The safe answer is "no skill a teacher would call not yet mastered moves on, and none locks that a teacher would not lock".
2. **The difficulty band:** how many students' generator band moves, and by how much. A move of more than one band for many students needs a look before release.
3. **What is excluded stays excluded:** questions the teacher excluded, assignments marked not mastery-eligible, secure tests, and reduced-workload accommodations add nothing.
4. **Teachers:** a sample of rosters before and after, with no student's band falling with no new evidence.

## What a fresh start in January changes

If this semester's student records are purged over the break, there is no fall assignment work for (B) to count. Released then, it changes nothing on day one: every student starts with the same rule, and their bands build up from spring work as it is graded. The risk moves from **a one-time jump for every student at the release** (all fall work suddenly counting, My Path moving students on at once) to **whether the rule is right**, which the first weeks of spring show gradually. A look at real data would then be a look at the first two or three weeks of spring, before the change reaches My Path, or (B) could ship behind a switch that is turned on once that look is done.

Without a purge, (B) should wait for the comparison above, and should be released at a semester boundary.
