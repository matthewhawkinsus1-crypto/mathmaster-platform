# The teacher's goal evidence page: design

**For the owner.** Design only: nothing here is built, and nothing is switched on. Written on 2026-12-22 from the code of
the goal-setting stack (S1, S1b, S1c), after the owner's answers of 22 December (Q125 to Q129), and corrected the same day
after the audit read it.

## In short

A teacher opens one page for one of their classes and sees the goals their students set for themselves, how those skills
moved, and what class work there was on them. If the teacher wants a copy, they print it or save it as a PDF. That copy is
the only way anything leaves the page.

- **The goals are the students' own.** The teacher does not set, change or approve them.
- **Only the class's own teacher can open it.** Nobody can open it as an administrator, the root administrator included.
  The limits of that are listed below.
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
  11 reached their goal
   1 moved up, but not all the way to their goal
   6 not yet
   3 still running

  8.5I  y = mx + b                                       8 students
     Where they started         6 Developing, 2 Needs Attention
     Class work on this skill   Jan 14  Slope from tables (3 of 8 questions)
                                Jan 20  I recommended it on My Path to 3 students
     Where they are now         3 Secure, 4 Developing, 1 Needs Attention

  8.7C  Pythagorean theorem                              5 students
     Where they started         3 Needs Attention, 2 Developing
     Class work on this skill   Nothing recorded
     Where they are now         2 Developing, 3 Needs Attention

  Shown in the order things happened. It does not say one caused the other.

  Students  (on screen only, unless you choose to print them)
  Rosa M.   8.5I   Developing to Secure            Reached
  Dev K.    8.7C   Needs Attention, no change      Not yet

  My notes for this copy: [                              ]  Not saved in MathMaster.
                                                            Leave out students' names if you will share this copy.

  Include students:  (•) No   ( ) Initials   ( ) Names          [Print or save as PDF]
```

- **The four numbers add up** to the students who set a goal. For a student with more than one goal in the dates, the
  newest counts here; the student list shows each.
  - **Reached:** at or past the level they aimed for. Most goals aim one level up, so most students who move up have
    reached their goal.
  - **Moved up, but not all the way to their goal:** only possible for a student who aimed for Mastered.
  - **Not yet:** no higher level by the end, or not enough work on the skill to tell.
  - **Still running:** the goal's end has not come.
  - A goal can also end because two accounts were combined. It is in none of the four numbers. It belongs to the retired
    account, so it is normally not shown. If the combine is undone and the student returns to the class, the student list
    shows it as "Ended when two accounts were combined".
- **Levels are the words teachers already see** (Needs Attention, Developing, Secure, Mastered, or Not Enough Evidence).
  The estimate number behind a level is not sent to the page.
- **"Class work on this skill"** lists assignments given to this class with questions on the skill. An assignment's record
  names its classes, not which teacher gave it, and a class can change hands. So the page never says "I" about an
  assignment. It says "I" only about a My Path recommendation: each one carries the email of the teacher who made it
  (`functions/mathPathFunctions.js:2129`), and only this teacher's are listed. If there is nothing, it says "Nothing
  recorded". It never guesses.
- **"Where they are now"** is the level in the goal's last whole week if the goal has ended, and today's level if it is
  still running.
- **The notes box** prints on the copy and is then forgotten. It is free text, so it can hold a name if the teacher types
  one; the line beside it says so.
- **The choice about students holds however the copy is made.** The browser's own Print command obeys it too: students are
  hidden from print unless the teacher chose to include them.
- **On a copy without students, a skill chosen by fewer than 3 students gets no entry of its own.** Those skills share one
  line, "Other skills, fewer than 3 students each", with no levels and no class work (question 2).
- **The one line about T-TESS**, on the printed copy only: *"I may use this page as my own evidence, for example for
  T-TESS. It is not a rating."* There are no rubric quotes and no claim that it meets any part of the rubric.

**Not on the page:** percentages, averages, comparisons between classes or teachers, a target for how many students should
set goals, students' own typed words, grades.

**Not in this version,** because nothing records it yet: weekly look-backs, "I want help", and replies to students. "Ask my
teacher" answers are left out too: I did not find a skill recorded on those questions, so tying one to a goal would be a
guess.

## Who can open it, and how that is enforced

One new server function: **`getGoalEvidenceReport`**. It reads only. It has no way to write.

| Who | Result |
| --- | --- |
| The class's teacher of record | Sees that class |
| Another teacher, a co-teacher included (a class holds one teacher of record) | Refused |
| The root administrator, or a district administrator, as an administrator | **Refused** |
| Anyone, for a class with no teacher of record | Refused |
| A student, or someone not signed in | Refused |

- **The strict check it needs already exists**: the class's teacher of record against the caller's verified sign-in email,
  with no exception for anyone (`functions/parentNoticeFunctions.js:63-64`; the same test in `firestore.rules:1374`). The
  one most teacher functions share (`requireClassTeacher`, `functions/functionsCommon.js:1354`) lets the root
  administrator through, so this function must not use it.
- **The district must be known and must match the class's**, as the students' goal functions already require
  (`functions/mathPathFunctions.js:1514-1517`). Otherwise it refuses.
- **It asks the class who its teacher is today.** Each goal also carries the teachers' emails from the day it was set
  (`functions/shared/studentGoals.mjs:219`). That list goes out of date when a class changes hands, so it is not what
  decides.
- **It covers students who are in the class now.** A student who has left, whose account is turned off, or whose account
  was combined into another is not shown. The page says so in one line, without a number.

**The limits, stated plainly:**

- **The root administrator can make themselves a class's teacher.** Only root can change who teaches a class (`saveClass`,
  `functions/accountsFunctions.js:1147`), and each change is written to the administrators' log as "class_updated".
- **A student's sign-in can be taken over.** The root administrator or the student's own teacher can reset a student's PIN
  (`functions/accountsFunctions.js:626`), and could then sign in as the student. That is true of all student work in
  MathMaster, not only goals.
- **The skill levels behind a goal are not hidden from administrators.** The root administrator can already read them, and
  so could a district administrator once that role is given to anyone (`firestore.rules:2659-2668`). What they cannot open
  is the goal: which skill the student chose, what they aimed for, and how it ended.
- **Whoever holds the project's operator credentials** can read the database directly, as with every record in MathMaster.

**Rules changes: none.** The three goal collections stay closed to every browser, and the page gets everything from the
function.

## What it reads

| Record | For |
| --- | --- |
| The class, and its students' names and status | Who is asking, and who is in the class |
| `studentGoals` for that class | Skill, starting level, aim, dates, result |
| `studentMasteryProfiles` | Today's level, only for students with a running goal |
| `studentMasteryHistory` | The level in the goal's last whole week, only for students with an ended goal |
| The class's assignments | Which ones had questions on a chosen skill |
| `studentPathInterventionAudit` for that class | This teacher's own My Path recommendations |

- **`studentGoalWords`, the only place a student's typed words are kept, is never read.**
- **A goal's result is worked out for the page, not written.** Today a result is saved only when the student next opens
  their goals. The page uses the same rule on the same weekly record, so the two agree, and it saves nothing.
- **It is bounded, and gives no total it cannot stand behind.** One class at a time.
  - Goals: at most 500, about 16 for each student in a class of 30. If a class has more, the page shows **no totals** and
    says why, because 500 out of more would be an arbitrary 500.
  - Assignments: at most 200. If there are more, the page says the class work may be incomplete.
- **No new index, that way.** Each lookup is by class or by student, and dates are filtered afterwards. The alternative is
  to read goals newest first, which needs one new index (`classId`, then `startsAt`) in a file that is the integrator's.
  That can come later if a class ever passes the limit.

## What is stored, and what happens to it

**Nothing new is stored**: not the page, the notes, the choices, or a record that it was printed.

| Event | Effect on the page |
| --- | --- |
| A student is permanently deleted, or purged | Their goals go, as S1 already does, and they leave the page and its numbers |
| Two accounts are combined | The retired account's goals leave the evidence for good, unless the combine is undone. They are not moved to the kept account, and no student is counted twice |
| The pre-production reset | The goals go; the page is empty |
| The district's data is exported by the operator | Nothing new is in it. **But it already includes the goals themselves** (question 4) |
| A printed copy or a PDF | It belongs to the teacher. MathMaster cannot change or recall it |

## The switch and the first load

- **Behind the `studentGoals` launch switch**, off everywhere. Off, the function refuses before reading anything, and the
  screen is neither shown nor fetched. The screen's name (`teacher.goals`) is already in the list for this.
- **First load: nothing added.** The page is its own file, fetched when opened. Its button goes inside the Standards
  dashboard, which is itself fetched only when opened. The build proves that each first-load file's content is unchanged.

## What the build must prove

1. Each row of the "who can open it" table; an unknown or different district refused; nothing read before a refusal other
   than the class.
2. Switch off: refused, nothing read, nothing fetched.
3. Nothing is written by opening or printing the page.
4. The page's result for a goal equals the one saved when the student opens it.
5. A combined, moved or turned-off student is not shown; a deleted one is gone.
6. The answer contains no estimate number, typed words, email list, percentage or average.
7. "Not a rating" is on the screen and on the copy. Students are on the copy only when chosen, with the browser's own Print
   too, and a copy without students has no entry for fewer than 3.
8. No assignment is described as the teacher's own. Past the limit of 500, no totals are shown.

## Questions for the owner

*Since 22 December, where these say "your lawyer", read "the legal research record" (`docs/commercial/legal-research/`): the owner
does the legal work in-house. The questions are kept as they were asked and approved (Q140).*

1. **Should the student's goal-setting screen be built together with this page?** Without it no student can set a goal, so
   the page stays empty. *Recommended: yes. Build the student's screen and this page side by side, and turn goals on only
   when both are out. The weekly look-back comes after.*
2. **Students on the printed copy: none, initials or names?** *Recommended: none unless the teacher chooses, each time,
   because a copy may be handed to an appraiser.* Even without names, a skill that only one or two students chose can point
   to one child. *So we also recommend a floor: on a copy without students, skills chosen by fewer than 3 are grouped into
   one line with no levels. The teacher still sees every skill on their own screen.*
3. **When a student changes class, or a class changes teacher, who sees the goal?** *Recommended: only today's teacher of
   the class, for today's students.* What that means:
   - A new teacher also sees goals set before they arrived, and the old teacher no longer sees any.
   - A student who moves class, or is moved on at the end of the year, takes their goal off the page.
   - A co-teacher cannot open it.
   - *So the page tells the teacher to print before students move or the year ends.*
4. **The operator's export of a district's data already includes every goal. Your answer to Q125 was that administrators do
   not see goals unless the teacher shares them.** *Recommended: settle it with your lawyer in the data agreement. The
   records may be the district's to receive when it leaves, but the export should not become a way to read goals during the
   year. Until then, no change.*
5. **Is the one T-TESS line above right?** *Recommended: yes, that line and nothing more. Your lawyer should see it with any
   sales wording.*
6. **Should students be told that their teacher sees their goals and may use them as evidence?** *Recommended: yes, one
   plain sentence on the student's screen before they set the first one.*

## Taken out of the plan

`getGoalDistrictCounts`, the campus and district counts, and their picture are out (the owner's Q129).
