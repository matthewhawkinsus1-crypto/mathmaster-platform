# The teacher's goal evidence page: design

**For the owner.** Design only: nothing here is built, and nothing is switched on. Written on 2026-12-22 from the code of
the goal-setting stack (S1, S1b, S1c), after the owner's answers of 22 December (Q125 to Q129).

## In short

A teacher opens one page for one of their classes and sees the goals their students set for themselves, how those skills
moved, and what the teacher did about them. If the teacher wants a copy, they print it or save it as a PDF. That copy is
the only way anything leaves the page.

- **The goals are the students' own.** The teacher does not set, change or approve them.
- **Only the class's own teacher can open it.** No administrator can, the root administrator included, unless they are
  that class's teacher of record.
- **It says on its face that it is not a rating.** No grade, score, percentage, target or rank appears on it.
- **It stores nothing new.** It only reads.

**One thing to know first: on its own, this page would be empty.** Students have no screen for setting a goal yet. S1 to
S1c built the part on the server that the screen will use. The page needs that screen before it has anything to show
(question 1).

## What the teacher sees

```
  Goals: Period 3, Grade 8 Math                          Dates: Jan 12 to Mar 6   [Change]
  These are goals students chose for themselves. This page is not a rating, of a student or of a teacher.

  27 students in the class. 21 set a goal in these dates.
  4 reached it · 9 moved up at least one level · 5 not yet · 3 still running

  Skill             Students   Where they started                What I did on it                 Where they are now
  8.5I  y = mx + b      8      6 Developing, 2 Needs Attention   Jan 14 Slope from tables         3 Secure, 4 Developing,
                                                                 (3 of 8 questions)               1 Needs Attention
                                                                 Jan 20 Path: 3 students
  8.7C  Pythagorean     5      3 Needs Attention, 2 Developing   Nothing recorded                 2 Developing,
                                                                                                  3 Needs Attention
  Shown in the order things happened. It does not say one caused the other.

  Students  (on screen only, unless you choose to print them)
  Rosa M.   8.5I   Developing to Secure            Reached
  Dev K.    8.7C   Needs Attention, no change      Not yet

  My notes for this copy: [                                        ]  Not saved in MathMaster.

  [Print or save as PDF]     Include students:  (•) No   ( ) Initials   ( ) Names
```

- **The four numbers add up** to the students who set a goal. For a student with more than one goal in the dates, the
  newest counts here; the student list shows each.
- **Levels are the words teachers already see** (Needs Attention, Developing, Secure, Mastered, or Not Enough Evidence).
  The estimate number behind a level is not sent to the page.
- **"What I did on it"** lists only what MathMaster has a record of: assignments for this class with questions on that
  skill, and My Path recommendations this teacher made. If there is nothing, it says "Nothing recorded". It never guesses.
- **"Where they are now"** is the level in the goal's last whole week if the goal has ended, and today's level if it is
  still running.
- **The notes box** prints on the copy and is then forgotten.
- **The one line about T-TESS**, on the printed copy only: *"I may use this page as my own evidence, for example for
  T-TESS. It is not a rating."* There are no rubric quotes and no claim that it meets any part of the rubric.

**Not on the page:** percentages, averages, comparisons between classes or teachers, a target for how many students should
set goals, students' own typed words, grades.

**Not in this version,** because nothing records it yet: weekly look-backs, "I want help", and replies to students. The
"Ask my teacher" answers are left out too: I did not find a skill recorded on those questions, so tying one to a goal
would be a guess.

## Who can open it, and how that is enforced

One new server function: **`getGoalEvidenceReport`**. It reads only. It has no way to write.

| Who | Result |
| --- | --- |
| The class's teacher of record | Sees that class |
| Another teacher in the school or district | Refused |
| The root administrator | **Refused**, unless they are that class's teacher of record |
| A student, or someone not signed in | Refused |

- **It needs its own check.** The one other teacher functions share (`requireClassTeacher`,
  `functions/functionsCommon.js`) lets the root administrator through. This function must not use it. The build tests the
  root administrator's refusal by name.
- **It asks the class who its teacher is today.** Each goal also carries the teachers' emails from the day it was set
  (`functions/shared/studentGoals.mjs:219`). That list goes out of date when a class changes hands, so it is not what
  decides.
- **It covers students who are in the class now.** A student who has left, whose account is turned off, or whose account
  was combined into another is not shown. The page says so in one line, without a number.
- **Two limits, stated plainly.** The root administrator assigns classes to teachers, so they could make themselves a
  class's teacher; that would show on the class. And whoever holds the project's operator credentials can read the
  database directly, as with every record in MathMaster.

**Rules changes: none.** The three goal collections stay closed to every browser, and the page gets everything from the
function. Nothing is needed from the integrator there.

## What it reads

| Record | For |
| --- | --- |
| The class, and its students' names and status | Who is asking, and who is in the class |
| `studentGoals` for that class | Skill, starting level, dates, result. Not the plan's typed words |
| `studentMasteryProfiles` | Today's level, only for students with a running goal |
| `studentMasteryHistory` | The level in the goal's last whole week, only for students with an ended goal |
| The class's assignments | Which ones had questions on a chosen skill |
| `studentPathInterventionAudit` for that class | This teacher's own My Path recommendations |

- **A goal's result is worked out on the page, not written.** Today a result is saved only when the student next opens
  their goals. The page uses the same rule on the same weekly record, so the two agree, and it saves nothing.
- **No new index should be needed**: each lookup is by class or by student, and dates are filtered afterwards. The build
  confirms it.
- **It is bounded**: one class at a time, at most 500 goals. If a class has more, the page says it is not showing all.

## What is stored, and what happens to it

**Nothing new is stored**: not the page, the notes, the choices, or a record that it was printed.

| Event | Effect on the page |
| --- | --- |
| A student is permanently deleted, or purged | Their goals go, as S1 already does, and they leave the page and its numbers |
| Two accounts are combined | The retired account leaves the class, so its goals are not shown and no student is counted twice |
| The pre-production reset | The goals go; the page is empty |
| The district's data is exported by the operator | Nothing new is in it. **But it already includes the goals themselves** (question 4) |
| A printed copy or a PDF | It belongs to the teacher. MathMaster cannot change or recall it |

## The switch and the first load

- **Behind the `studentGoals` launch switch**, off everywhere. Off, the function refuses before reading anything, and the
  screen is neither shown nor fetched. The screen's name (`teacher.goals`) is already in the list for this.
- **First load: nothing added.** The page is its own file, fetched when opened. Its button goes inside the Standards
  dashboard, which is itself fetched only when opened. The build proves that each first-load file's content is unchanged.

## What the build must prove

1. Each row of the "who can open it" table, with the root administrator refused, and nothing read before a refusal other
   than the class.
2. Switch off: refused, nothing read, nothing fetched.
3. Nothing is written by opening or printing the page.
4. The page's result for a goal equals the one saved when the student opens it.
5. A combined, moved or turned-off student is not shown; a deleted one is gone.
6. The answer contains no estimate number, typed words, email list, percentage or average.
7. The words "not a rating" are on the screen and on the copy. Students are on the copy only when chosen.

## Questions for the owner

1. **Should the student's goal-setting screen be built together with this page?** Without it no student can set a goal, so
   the page stays empty. *Recommended: yes. Build the student's screen and this page side by side, and turn goals on only
   when both are out. The weekly look-back comes after.*
2. **Students on the printed copy: none, initials or names?** *Recommended: none unless the teacher chooses, each time.
   A copy may be handed to an appraiser, and one student working on a skill can be recognised even by initials.*
3. **When a student changes class, or a class changes teacher, who sees the goal?** *Recommended: only today's teacher of
   the class, for today's students. A teacher who wants to keep evidence prints it before the change. The cost: a teacher
   whose class is reassigned mid-year loses the page.*
4. **The operator's export of a district's data already includes every goal. Your answer to Q125 was that administrators
   do not see goals unless the teacher shares them.** *Recommended: settle it with your lawyer in the data agreement. The
   records may be the district's to receive when it leaves, but the export should not become a way to read goals during
   the year. Until then, no change.*
5. **Is the one T-TESS line above right?** *Recommended: yes, that line and nothing more. Your lawyer should see it with
   any sales wording.*
6. **Should students be told that their teacher sees their goals and may use them as evidence?** *Recommended: yes, one
   plain sentence on the student's screen before they set the first one.*

## Taken out of the plan

`getGoalDistrictCounts`, the campus and district counts, and their picture are out (the owner's Q129).
