# Goal setting: what is built, what is decided, what is missing

Read on 2 January 2027 on the base `claude/monday-6-7-last` (tree `261cd45ad920`), the launch line
`claude/lane-after-release-set`, the design branch `claude/lane-goal-setting-design`, the earlier build
lane `claude/lane-goal-setting-build`, the lanes lead's board and the decisions page.

## Built, and on the base

| Piece | What it is |
| --- | --- |
| GOALS-0 | District feature `studentGoals` (off), setting `studentGoalOwnWords` (off), three server-only collections (`studentGoals`, `studentGoalWords`, `studentGoalCheckIns`) with deny-all rules, indexes, the expiry of typed words |
| S1 | `suggestMyGoals`, `setMyGoal`, `getMyGoal`; the rule in `functions/shared/studentGoals.mjs`; the store in `functions/lib/studentGoalStore.js` |
| S1b, S1c | Combining accounts, the reset and permanent deletion handle the goal records |
| Needs evidence | A skill with no level is not offered as a goal |

No screen is on the base.

## Built, not on the base (the launch line only)

The earlier lane's ten commits, E1 to E3, with two follow-ups: `getGoalEvidenceReport` (only a class's
teacher of record); the student's "My goal" panel in My Math Path (both student views); the teacher's
Goals page with its copy to print or save (both teacher views); the build constant `__STUDENT_GOALS__`.
They are carried here, joined on the base, as patch 00. Nothing in them is built again.

## Decided by the owner (numbers are the decisions page's)

- Core feature, the teacher's own evidence, "should not be dictated by administration" (22 December).
- No administrator reads goals inside the product (Q125, Q129); only today's teacher of record (Q140).
- A printed copy shows no students unless chosen each time; small numbers are held back (Q140, Q186, Q206).
- The copy ends: "I may use this page as my own evidence for my appraisal. It is not a rating." (Q216).
- Students are told their teacher sees their goals (Q140) and reads their typed words (Q232).
- A student's typed words stay a district setting, off (Q128). The weekly Path does not lean toward a goal (Q49e).
- A district may suggest, limit or lock a setting, never a teacher's goals (Q584 to Q587).
- Goal setting joins the launch releases switched off (Q699); switching on is its own yes.

## Designed, not built

The look-back (the check-in collection has rules and deletion handling and no writer); the teacher's
class view with a reply, a conference note, hiding typed words and ending a goal; a teacher suggesting a
skill; a cycle a teacher sets (fixed today at 21 to 28 days); a goal following a class move.

## Missing against this lane's brief

1. Goal kinds beyond one skill to a level. The accepted design turned down a Test score, minutes and
   Path progress as goals; the brief asks for them, so the kinds go back to the owner (question G-A).
2. A class goal cycle a teacher starts in a few taps, with settings the teacher can change.
3. Conferring: the teacher and a student, recorded.
4. The student's reflection at the end.
5. The record of the process (cycle dates, goals set, conferences, reflections) beside the outcomes.

## What this lane builds, in order

| Patch | What |
| --- | --- |
| 00 | The earlier screens carried onto the base (no new behaviour) |
| 01 | Server: a class goal cycle and its settings |
| 02 | Server: goal kinds, each with its figure and the figure's source |
| 03 | Server: conferring, the end reflection, changing or ending a goal with the teacher |
| 04 | Server: the teacher's class view and the process record |
| 05 | Student screens |
| 06 | Teacher screens and the record to print or save |
| 07 | Journeys in a real browser |

Every patch is behind one new switch, off, beside the existing `studentGoals`.
