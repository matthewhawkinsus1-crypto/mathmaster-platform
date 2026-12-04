# Make-up rules for TEAMS grades

A plan. Nothing in it is built. Owner, 2026-12-03:

> "The platform already had grades for assignments that were not going to TEAMS
> but were used to increase grades in TEAMS to passing. These assignment grades
> themselves are now planned to be posted themselves to TEAMS. Is there a way we
> can choose which assignments remain as a weight of zero in TEAMS, also showing
> an assignment is purely just a makeup assignment from something from another
> source? … I want to also see if we built anything so the TEACHER can see the
> students TEAMS grade showing to students and the anticipated grade that the
> platform is showing students. Also a gradebook TEAMS type clone the teacher
> can quickly audit that the platform and TEAMS are synced and can easily see
> how assignments are routed and route the make-up assignments. Also confirm
> that a single make-up assignment or TEST can be used for more than 1
> assignment to update a grade. Or that more than one assignment option can be
> used as a makeup option or the makeup grade is conditioned on completion of 2
> or more assignments."

## For the teacher: the short version

### Answers to your questions

| You asked | Today | With this plan |
| --- | --- | --- |
| Can I choose which assignments stay at #Count 0 in TEAMS? | No. A lesson is sent and counted, or not sent at all. | Yes. Each lesson gets one of three routes: **counted**, **shown at #Count 0**, or **not sent**. |
| Can TEAMS show that an assignment is only a make-up? | No. | Yes. A make-up's TEAMS name starts with "MU: ", and it sits at #Count 0. |
| Can I see a student's TEAMS grade and the projected grade students see? | No. Students will see both (#671), but there is no teacher view of it. | Yes. "View as student" shows you the student's own TEAMS card. |
| Is there a TEAMS-style copy I can audit? | Partly. Grade Export has two: the whole TEAMS gradebook as last read, and a grid of TEAMS's value beside MathMaster's for the lessons Sync sends. Neither says where a grade came from. | One grid: TEAMS's value, what MathMaster would send, the status, and the source of each grade. |
| Can I see and set how assignments are routed? | In two places: "Match lessons", and a make-up list under the gradebook copy. | One routing screen: the lesson's route, its TEAMS assignment, and its make-up rule. |
| Can one make-up or test update more than one assignment? | You can link one make-up to several TEAMS assignments. The link changes no grade. | Yes, and it changes the grades. |
| Can several assignments be options for one make-up? | No. One link per TEAMS assignment. | Yes: "any 1 of these", "any 2 of these", or "all of these". |
| Can a make-up require two or more assignments? | No. | Yes: "all of these" or "any 2 of these". |

### The one thing to know about today

**A make-up link changes no grade today.** It only puts a link on a low grade.
The grades that reach TEAMS are each lesson's own grade. Warm-Up and DOL
Recovery and a test's retest do raise a grade, but only their own lesson's.
So "an assignment used to raise another assignment's TEAMS grade" does not
exist in MathMaster yet. That is what this plan builds.

No class has a make-up link saved today (checked 2026-12-03: 0 links in 7
classes).

### What changes for you

1. **Each lesson has a route to TEAMS.** Counted, #Count 0, or not sent. New
   lessons are counted unless you say otherwise. You no longer need "only the
   lessons I check" to leave two lessons out, so a new lesson is not left
   waiting for a check mark.
2. **A TEAMS assignment can have a make-up rule.** You pick the make-up work,
   how much of it is needed, and the highest grade it can give (70 unless you
   change it). When a student finishes the make-up, Sync raises their grade on
   the original TEAMS assignment. It never lowers one.
3. **Students see the same numbers.** The projected average and the what-if
   on the student's card use the same rule Sync uses.
4. **You can check all of it.** One audit grid, one routing screen, and "View
   as student".

The decisions I need from you are at the end, each with a recommendation.

## What exists today (read from the code on main, d858aae01)

- **Make-up links.** `setTeamsSyncMakeup` stores
  `makeups["<sectionRef>|<columnId>"] = { assignmentId, title, at, by }` on
  `teamsSyncClasses/{classId}`: one MathMaster assignment per TEAMS
  assignment. Grade Export shows them under "Make-ups for TEAMS grades below
  70". Nothing that builds or sends grades reads the map
  (`teamsSyncEngine.mjs` and the target builder never mention it). #671 reads
  it to put a link on a student's low grade, and its what-if lets the student
  type a score up to 100 on such a grade. That what-if promises a raise
  nothing delivers yet.
- **What raises a grade today.** Warm-Up and DOL Recovery
  (`sectionRecoveryGrade.mjs`: the higher of the original and the Recovery
  score held to the Recovery cap) and Test Cycle retests
  (`testCycleGrade.mjs`, passing score 70 by default). Both change the
  lesson's own grade, which Sync sends to that lesson's TEAMS assignment.
- **Which lessons are sent.** `setTeamsSyncSelection`: "all", or "chosen" with
  a list. There is no "all except". Live, 6 classes are on "all" and 1 on
  "chosen" (34 of its 36 lessons).
- **#Count.** A target carries `countedWeight`, 1 to 10 (the server refuses
  0). Nothing sets it, so it is always 1. #Count is 0 only while a lesson is
  open, and switches to 1 once at closure.
- **TEAMS names.** At most 64 plain characters (`teamsAssignmentName`).
- **Teacher views.** Grade Export's "TEAMS gradebook" has (1) the mirror: for
  each lesson Sync sends, each student's TEAMS value, MathMaster's value and a
  status (to send, in TEAMS, kept, waiting, excused, not on the roster); and
  (2) the copy: every TEAMS assignment and grade with TEAMS's own average.
  "Match lessons" pairs a lesson with a teacher's own TEAMS assignment (16
  matches live). No screen shows a student's projected average to the teacher.
- **In flight.** #671 (the student's card, projection, what-if, "lock it in"),
  #673 (a lower hand-typed TEAMS grade is raised; a confirmed integrity zero
  is written over any grade), #674 (the extension never writes a new
  assignment into an existing row), #675 (work under integrity review holds a
  raise).

## The design

### 1. A route for every lesson

Each lesson section a class would send has a route:

| Route | In TEAMS | Use |
| --- | --- | --- |
| Counted (the default) | Its own assignment, #Count 1 after it closes | Ordinary lessons |
| #Count 0 | Its own assignment, always #Count 0, name starting "MU: " | A make-up the teacher wants visible in TEAMS |
| Not sent | Nothing | A make-up, or anything else, that stays in MathMaster |

- **"Make-up only"** is the #Count 0 or Not sent route. It lives in the
  class's TEAMS settings, not on the assignment. One assignment can serve
  several classes, and whether it counts in TEAMS is a per-class decision. The
  assignment record is also readable by students; the class's TEAMS settings
  are not.
- **"Send everything except these"** is the default route plus "Not sent" on
  the exceptions. The "only the lessons I check" mode stays for a teacher who
  wants it.
- **A lesson already in TEAMS and counted** that is changed to #Count 0: Sync
  sets its #Count to 0 and renames nothing it did not make. A teacher's own
  matched assignment keeps its #Count and name, as today.
- **The two Period 1 make-ups** left unchecked today ("Algebra I Honors M3 T1
  Assessment - Make-Up" and "DOL #4 Makeup - Practice") become "Not sent", and
  Period 1 goes back to sending every other lesson, new ones included. This is
  a one-time change for the owner to approve (decision 2).

### 2. A make-up rule on a TEAMS assignment

A rule belongs to one TEAMS assignment: one Sync made for a lesson, one the
teacher matched, or one the teacher made by hand with no lesson behind it. It
says:

| Part | Choices | Default |
| --- | --- | --- |
| Options | One or more MathMaster assignments, tests or lesson sections of this class | (none) |
| How many are needed | Any 1, any N, or all | Any 1 |
| The make-up score | The average of the best N needed | Average |
| The cap | The highest grade the make-up can give, 1 to 100 | 70 |
| The effect | Raise the original grade; never lower it | Raise |

**The arithmetic** is the one Recovery already uses:

    new grade = the higher of (the original grade) and (the make-up score, held to the cap)

So a student with 82 keeps 82, a student with 40 who scores 95 on the make-up
gets 70 with the default cap, and a student who scores 55 on the make-up gets
55.

- **"Any 1"** takes the best score among the options the student finished.
- **"Any 2 of 3"** takes the average of the best two finished. With fewer than
  two finished, the rule does nothing yet.
- **"All"** needs every option finished and takes their average.
- **"Replace"** is not offered as a way to lower a grade. A cap of 100 gives
  "raise to the make-up's score". See decision 5.
- **One make-up for several TEAMS assignments:** allowed. Each rule is worked
  out on its own, so one good make-up score can raise several grades.
- **Conflicts.** A TEAMS assignment has one rule, so two rules never compete
  for one grade. A make-up cannot be an option in a rule on itself, and rules
  do not chain: an option's score is its own grade, before any rule on it.
  The routing screen warns when an option is also counted in TEAMS on its
  own, since the same work then helps twice.
- **Only a final grade counts.** An option's score is used once that
  student's grade on it is final (the option has closed for them). A raise is
  never taken back by Sync, so it should not be made on a score that may
  still change. See decision 7.

### 3. Where the rule is applied: one place, on the server

The rule is worked out when the server stores a class's grades for Sync
(`writeTeamsSyncTargets`, the function both "Send current grades" and the
30-minute publish go through, and where #675 sets the review hold). A new
shared module, `functions/shared/teamsMakeupRules.mjs`, holds the arithmetic.
The student's card (#671's `myTeamsGrades.mjs`) calls the same module for the
projection and the what-if. One module, so the student's estimate and what
Sync sends cannot disagree.

- **A lesson's TEAMS assignment** (made by Sync, or matched): the row's grade
  becomes the new grade. The engine then treats it as it treats any grade:
  fills a blank, corrects its own value, raises a lower hand-typed one (#673).
- **A hand-made TEAMS assignment with no lesson:** MathMaster does not know
  the original grade except from TEAMS. The server reads it from the stored
  gradebook copy. It publishes a row only for a student whose TEAMS cell holds
  a number lower than the make-up score held to the cap. The engine raises
  that cell and touches nothing else in the assignment: no dates, no #Count,
  no blank cells, no codes. This is the first time Sync writes into a hand-made
  assignment that no lesson is matched to, and only because the teacher put a
  rule on it.

### 4. How the rule meets what exists

| Existing behaviour | With a make-up rule |
| --- | --- |
| Raise rule (#673): a lower hand-typed TEAMS grade is raised; a higher one is kept | Unchanged. The rule only changes what "MathMaster's grade" is. A higher hand-typed grade is still kept. |
| Ledger ownership | Unchanged. A cell Sync raised is Sync's, and follows later changes. A make-up score cannot go down, so in practice it only rises. |
| Confirmed integrity zero (#673) on the original | The rule does nothing: the 0 stays. |
| Confirmed integrity zero on a make-up option | That option's score is 0, so it adds nothing. |
| Under review (#675) on the original | The raise waits, as any raise does, and the teacher sees it under "Raises waiting for your integrity review". |
| Under review on a make-up option | That option is not counted until the review is closed. New: #675 only looks at the original. |
| Recovery and retests | They change the original's own grade first. The rule then compares that grade with the make-up score. A Recovery hold (a grade the teacher has not released) is not sent, with or without a rule. |
| Open lessons, closure and #Count | Unchanged for counted lessons. A #Count 0 route never switches to 1. A rule does not change the original's #Count. |
| "Lock it in" (#671) | A student can ask for a grade a rule has raised, like any grade higher than TEAMS's. It reorders; it changes nothing. |
| Student's projection and what-if (#671) | The projection uses the new grade once the make-up is final. The what-if range on a low grade with a rule becomes "up to the cap", not "up to 100". |
| Excused, codes, withheld | Unchanged. A code in TEAMS is never written over. |

### 5. Teacher views

**(a) The audit grid.** The mirror and the copy become one grid in Grade
Export. Per student and TEAMS assignment: TEAMS's value; what MathMaster would
send; the status (in TEAMS, to send, kept, raised, waiting, under review,
excused, not on the roster); and the source (the lesson; "raised by make-up
rule, from 40"; "typed in TEAMS"; "integrity decision"). A filter shows only
the cells where TEAMS and MathMaster differ. A header line says when TEAMS was
last read. It is a reading, not live, as today.

**(b) Routing in one place.** One row per lesson and per TEAMS assignment:
the route, the TEAMS assignment it goes to (today's Match lessons), and the
make-up rule. Today's make-up list moves here.

**(c) View as student.** From the roster or the audit grid, the teacher opens
a student's own TEAMS card exactly as the student sees it: the TEAMS average,
each grade, what is missing, the projected average and the what-if. It is
read-only, and "lock it in" is not offered there. It needs #671 merged.

### 6. Data model, callables, rules, cost

**Stored on `teamsSyncClasses/{classId}`** (server-only, already read by every
Sync step and by the student's callable):

    routes["<targetKey>"] = { post: "zero" | "none", at, by }        (absent = counted)
    makeupRules["<sectionRef>|<columnId>"] = {
      options: [{ assignmentId, section }],   section: "", "warmup", "classwork", "practice" or "dol"
      need: 1,                                how many options are needed
      cap: 70,
      effect: "raise" | "link",
      at, by,
    }

- **Migration of today's `makeups`.** An old entry is read as a rule with one
  option and `effect: "link"`: a link for the student and no change to any
  grade, which is what it does today. No stored data is rewritten, and no
  grade changes because of the migration. The teacher turns a link into a
  raise on the routing screen. (Live there are 0 entries.)
- **Limits:** 400 rules a class (today's limit), 6 options a rule.
- **Callables.** `setTeamsSyncRoute` and `setTeamsSyncMakeupRule` (teacher of
  the class; they check every assignment belongs to the class, as
  `setTeamsSyncMakeup` does), and `getStudentTeamsGrades` for "View as
  student" (teacher of the class; it runs #671's planner for that student).
  `setTeamsSyncMakeup` stays as a thin wrapper until the old screen is gone.
- **Targets.** A "Not sent" lesson is still published as a target, marked
  `post: "none"`, because its grades feed rules and the student's card. Sync
  skips it. `countedWeight` 0 becomes valid, for the #Count 0 route.
- **Security rules and indexes:** no change. Everything is in server-only
  documents that exist today.
- **Cost.** A Sync step reads nothing new: the routes and rules are on the
  class document it already reads. The publish reads the class's stored
  gradebook copies (one document per TEAMS section) only when the class has a
  rule on a hand-made TEAMS assignment. The student's callable reads nothing
  new. "View as student" costs what one student's own load costs (24 reads
  cold in #671's test class).

### 7. Not verified, and not built

- That TEAMS accepts #Count 0 on an assignment that was counted, and what a
  parent sees for an assignment at #Count 0. Sync sets #Count from 0 to 1
  today, never the other way. This needs one check on live TEAMS.
- Renaming an existing TEAMS assignment to add "MU: " is not planned: the
  prefix applies to assignments made after the route is set. After #674 a
  made assignment is known by its name too, so a rename needs care.
- Nothing here is built. #671's what-if for a linked make-up currently allows
  up to 100 with no rule behind it; phase 1 corrects that.

## Phases

| Phase | What | Size |
| --- | --- | --- |
| 1a | Routes: counted, #Count 0, not sent. "MU: " names. Period 1 moved to "everything except two". The check on live TEAMS for #Count 0. | Small to medium: one PR |
| 1b | Rules with one option, raise to a cap, on a lesson's TEAMS assignment and on a hand-made one. The shared module, used by the publish and by the student's card. The mirror says "raised by make-up rule". | Medium: one PR, after #671, #673 and #675 |
| 2a | View as student. | Small: one PR, after #671 |
| 2b | The audit grid and the routing screen. | Medium to large: two PRs |
| 3 | Several options, "any N" and "all", under review on an option. | Medium: one PR |

Phase 1 is the smallest release that answers the first question and makes a
make-up change a grade.

## Decisions for the owner

1. **Where "make-up only" is set.** Recommended: in the class's TEAMS
   settings (the routing screen), not on the assignment. One assignment can be
   a make-up in one class and an ordinary lesson in another, and students can
   read the assignment record.
2. **Period 1's two make-ups.** Recommended: mark both "Not sent" and put
   Period 1 back on "send every lesson", so new lessons sync without a check
   mark. If you want them visible in TEAMS, choose "#Count 0" instead.
3. **Default route for a new make-up.** Recommended: "Not sent". "#Count 0"
   adds an assignment to TEAMS that parents can see; choose it when you want
   the make-up on record there.
4. **The default cap.** Recommended: 70, the passing grade MathMaster's
   retests already use, changeable per rule from 1 to 100.
5. **Can a make-up lower a grade ("replace")?** Recommended: no. A rule only
   raises. Sync never lowers a grade it did not write (#673), and a student
   should not lose points by doing make-up work.
6. **A rule on an assignment you typed into TEAMS by hand.** Recommended: yes,
   but Sync only raises a number that is already there. It does not fill a
   blank, since MathMaster has no original grade for it. Without this, a
   make-up for a paper test could not reach TEAMS.
7. **When a make-up starts to count.** Recommended: when the student's grade
   on it is final, not while the make-up is still open. A raise is not taken
   back, so it should rest on a settled score.
8. **Several options: which score.** Recommended: the average of the best N
   needed (with "any 1", the best one). The alternative is the lowest of
   them, which is stricter.
9. **A make-up that is also counted in TEAMS on its own.** Recommended:
   allow it, with a warning on the routing screen that the work helps twice.
10. **A make-up option under integrity review.** Recommended: it does not
    count until you close the review, the same as a raise on the original.
11. **Chained rules** (a make-up for a make-up). Recommended: not supported.
    An option's score is its own grade.
12. **"View as student" and "lock it in".** Recommended: the teacher sees the
    card but cannot press "lock it in" for the student. The teacher already
    has "Send now".
13. **What ships first.** Recommended: phase 1a, then 1b. If "View as
    student" matters more to you this week, 2a is small and can go first once
    #671 is merged.

## The owner's decisions (2026-12-03)

Answered in the session on 2026-12-03. All thirteen are the recommendations above:

- **Asked directly and chosen:**
  - **2 and 3:** a make-up is "Not sent" by default, including Period 1's two make-ups.
  - **4:** the default cap is 70.
  - **6:** yes, a rule may raise grades on a hand-made TEAMS assignment, raising only a number already there.
  - **13:** phase 1a first, then 1b.
- **Taken as recommended,** with no objection when they were presented: 1, 5, 7, 8, 9, 10, 11 and 12.

Phase 1a includes the one check on live TEAMS (#Count 0 on an assignment that was counted), run with the teacher present.

## Phase 1b as built (2026-12-03)

Rules with one option that raise to a cap, on a lesson's TEAMS assignment and
on one the teacher made by hand.

- **The arithmetic** is in `functions/shared/teamsMakeupRules.mjs`. The publish
  (`writeTeamsSyncTargets`) and the student's card both call it.
- **A lesson's TEAMS assignment:** the stored row takes the new grade and says
  what it was (`makeup.from`). The sync treats it like any grade.
- **A hand-made TEAMS assignment:** the raises are stored as a target of their
  own (`raiseOnly`, key `<classId>__makeup:...`). The sync imports those rows
  with "Overwrite" and does nothing else to the assignment. It reads TEAMS
  again first, and leaves a blank, a code or a higher grade alone. The
  assignment must be out of 100.
- **Stored:** `makeupRules` as in section 6, with each option's `title`. An
  old `makeups` entry is read as a link and is not rewritten. Clearing a
  make-up removes the rule and the old link.
- **Callables:** `setTeamsSyncMakeupRule`; `setTeamsSyncMakeup` calls the same
  code and can only save a link.
- **The teacher's screen:** each make-up in Grade Export's list is "Raise the
  grade" or "Link only", with the highest grade it can give.
- **A class with two TEAMS sections:** a lesson is raised only when its TEAMS
  assignment in every linked section has the same rule. Published grades are
  not split by section, so anything else would raise a section the teacher
  gave no rule. (Kept as built, owner 2026-12-03.)
- **A hand-made assignment that is not out of 100** is not raised. (Kept as
  built, owner 2026-12-03.)

### The owner's answers on #683 (2026-12-03)

- **A new make-up starts as "Raise the grade"** at 70, on the screen and in
  `setTeamsSyncMakeupRule` when no effect is sent. An old `makeups` entry is
  still read as a link, and `setTeamsSyncMakeup` still saves only a link.
- **Nothing turned in counts as 0 on a lesson's TEAMS assignment.** When the
  lesson has closed and the student has no grade ("No finalized canonical
  grade"), a finished make-up gives them the make-up score held to the cap
  (95 gives 70). An excused or extended student, and a grade waiting on the
  teacher, are left as they are. The sync never writes over a code in TEAMS
  (EX and others). A hand-made assignment is unchanged: a blank stays blank.
- **A raise once given is kept.** Each raise on a lesson is recorded on the
  class document:
  `makeupRaised["<targetKey>"]["<studentId>"] = the raised grade`.
  Every publish stores the higher of that record and the lesson's current
  grade. So the grade stays after the rule is removed, after it is changed
  to a link, after a lower cap, and after a later, lower make-up score. A
  confirmed integrity zero on the original still wins, and it removes the
  record for that student. The record is held to 200,000 characters (about
  8,000 raises a class). Past that a new raise is not given and the publish
  reports it (`recordFull`), because a raise that is not recorded could be
  lost later. A hand-made assignment needs no record: the sync never lowers
  a grade there.
- **A make-up under integrity review does not count** until the review is
  closed. The publish reads the same review log as the hold on an original
  (#675) and marks the make-up's own row. Closed with no consequence, the
  next publish raises the grade. Closed with a zero, the make-up counts as 0.
  A review opened after a raise was given does not take the raise back.
- **A confirmed integrity zero on a make-up takes back the raise it gave**
  (owner 2026-12-03, after the first answers). The class document also
  records which make-ups raised each lesson:
  `makeupRaisedBy["<targetKey>"] = ["<the make-up's target key>", ...]`
  (up to 8 a lesson). When the teacher confirms a zero on one of them for a
  student, that student's record is removed and the next publish sends the
  grade without the raise. It works with the rule still set, made a link, or
  removed. If a lesson was raised by two different make-ups over time, a
  confirmed zero on either removes that student's raise.
- **Settled, as built:** a review opened after a raise was given does not
  take it back; lowering the cap does not lower grades already raised; when
  the record is full a new raise is not given and the publish reports it.
- **Not built (phase 3):** several options, "any N" and "all".
