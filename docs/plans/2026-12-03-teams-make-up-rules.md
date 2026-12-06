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
| Does MathMaster know about extra credit (an assignment marked "Extra Credit Only" in TEAMS, or a MathMaster lesson you want as extra credit)? | No. Sync leaves TEAMS's setting alone, but the student's card treats an extra credit assignment as ordinary: skipped is "missing" and counted as 0 in the projection. | Yes. A fourth route, **Extra credit**, and the student's card reads TEAMS's setting. See section 8. |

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

### 8. Extra credit (added 2026-12-03)

Owner, 2026-12-03: "does mathmaster have a way to account for extra credit
assignment that are coded that way in TEAMs as assignment for extra credit
only? Also for a mathmaster assignment that is changed to extra credit?" Then:
"yes add it to the plan".

**Today (read from the code on main, c3b01fbe5):**

- TEAMS has an **"Extra Credit Only"** setting (Y/N) on each assignment. It
  was seen as a new-row default ("Extra Credit Only N") in the live check of
  2026-11-27 (docs/plans/2026-11-27-frontline-teams-sync.md). Where it sits on
  the Assignments page is not recorded: it is not one of the grid columns the
  extension reads or the test fake copies.
- **Sync** never reads or writes it. An assignment the teacher marks "Extra
  Credit Only" in TEAMS keeps that setting through every Sync.
- **The gradebook copy** (readback.js) stores category, name, dates, maximum,
  #Count and cycle, not the extra credit setting.
- **The student's card** (#671, myTeamsGrades.mjs) treats an extra credit
  assignment as ordinary. A blank past its due date is "missing" and counts as
  0 in the projection, and a score below 70 can offer a make-up. The
  projection hides itself when its recompute of the TEAMS average does not
  match TEAMS, which happens for a student with an extra credit score; a
  student who skipped it can still see a projection that is too low.
- **MathMaster** has no extra credit setting on a lesson. The routes from
  phase 1a (#677) can keep a lesson out of the average (#Count 0) or out of
  TEAMS (Not sent), but neither adds to a grade.

**The design:**

| Route | In TEAMS | Use |
| --- | --- | --- |
| Extra credit (new) | Its own assignment, "Extra Credit Only" = Y | A MathMaster lesson that can only help |

- **Where it is set:** in the class's TEAMS routes, like the other three
  (decision 1). One lesson can be extra credit in one class and ordinary in
  another.
- **Sync:**
  - makes the assignment with "Extra Credit Only" = Y;
  - sets Y on an assignment it made earlier when the route changes, and N
    when it changes back;
  - never changes the setting on the teacher's own matched assignment (the
    same as #Count and the name today), and says so on the routing screen;
  - never sends a 0 for extra credit work not done.
- **The gradebook copy** reads the setting on every assignment, the teacher's
  own included, so a hand-made extra credit assignment is known too.
- **The student's card:**
  - an extra credit assignment is shown as "Extra credit", never "missing";
  - it offers no make-up;
  - the projection and the what-if do the same math TEAMS does (below).
- **The math:** how TEAMS counts an "Extra Credit Only" score is not known.
  It may add points to the category without adding to what is possible, or
  add to the average after the categories are weighted. The phase starts with
  one live check: on a test student, enter one extra credit score and read
  how TEAMS's average moves. The card's math is written to that result. Until
  then the card hides the projection for any class with an extra credit
  assignment, rather than guess. **Done 2026-12-06:** extra credit adds
  points to the category without adding to what is possible (see "Phase 1c:
  the live check" below).

**Not verified:** where the setting is on the TEAMS Assignments page, how
TEAMS computes it, whether it needs #Count above 0 to count, and what a parent
sees. The live check answers all four before anything is built.

## Phases

| Phase | What | Size |
| --- | --- | --- |
| 1a | Routes: counted, #Count 0, not sent. "MU: " names. Period 1 moved to "everything except two". The check on live TEAMS for #Count 0. | Small to medium: one PR |
| 1b | Rules with one option, raise to a cap, on a lesson's TEAMS assignment and on a hand-made one. The shared module, used by the publish and by the student's card. The mirror says "raised by make-up rule". | Medium: one PR, after #671, #673 and #675 |
| 1c | Extra credit: the live check of how TEAMS counts it, then the route, the gradebook copy reading the setting, and the student's card (section 8). | Small to medium: one PR, after 1b |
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

14. **Extra credit: TEAMS only, or MathMaster too?** Recommended: TEAMS and
    the student's TEAMS card only, at first. MathMaster's own grade screens
    and Google Classroom keep showing the lesson as ordinary work. Changing
    those is a larger change and can follow.
15. **Extra credit before the live check.** Recommended: until the check is
    done, the student's card shows no projected average in a class with an
    extra credit assignment. It still shows TEAMS's own average.
16. **A lesson changed to extra credit after students did it.** Recommended:
    Sync sets "Extra Credit Only" = Y on the assignment it made, and keeps
    every grade already there. It never changes the setting on an assignment
    you made yourself in TEAMS.

## The owner's decisions (2026-12-03)

Answered in the session on 2026-12-03. All thirteen are the recommendations above:

- **Asked directly and chosen:**
  - **2 and 3:** a make-up is "Not sent" by default, including Period 1's two make-ups.
  - **4:** the default cap is 70.
  - **6:** yes, a rule may raise grades on a hand-made TEAMS assignment, raising only a number already there.
  - **13:** phase 1a first, then 1b.
- **Taken as recommended,** with no objection when they were presented: 1, 5, 7, 8, 9, 10, 11 and 12.

Phase 1a includes the one check on live TEAMS (#Count 0 on an assignment that was counted), run with the teacher present.

**Added 2026-12-03, later:** the owner asked for extra credit to be added
("yes add it to the plan"). Section 8, phase 1c and decisions 14 to 16 are
new.

**Decisions 14 to 16, answered 2026-12-03:** the owner said "go with your
recommendations on 14-16". So:

- **14:** extra credit changes TEAMS and the student's TEAMS card only, at
  first. MathMaster's own grade screens and Google Classroom are unchanged.
- **15:** until the live check is done, the student's card shows no projected
  average in a class with an extra credit assignment, and still shows TEAMS's
  own average. **Lifted 2026-12-06** after the live check (see "Phase 1c:
  the live check" below).
- **16:** a lesson changed to extra credit after students did it: Sync sets
  "Extra Credit Only" = Y on the assignment it made and keeps every grade
  already there. It never changes the setting on an assignment the teacher
  made in TEAMS.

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

## Phase 3 as built (2026-12-05)

Owner, 2026-12-03: "Confirm that a single make-up assignment or test can be
used for more than 1 assignment to update a grade. Or that more than one
assignment option can be used as a makeup option, or the makeup grade is
conditioned on completion of 2 or more assignments."

- **Several options a rule**, up to 6, and how many are needed (`need`):
  - **1, "any one":** the best final option counts.
  - **2 to n-1, "any N":** the average of the best N final options
    (decision 8), rounded to a whole number, .5 up. With fewer than N final,
    nothing is raised yet.
  - **'all':** every option must be final; their average counts. Until then
    nothing is raised.
  - The make-up score is then held to the cap and only ever raises, as in 1b.
  - Ties are taken in the rule's own order, so the same options are named each
    time; the average does not depend on which tied one is used.
- **Stored:** `makeupRules[key].need` is a number or `'all'`. A rule with one
  option is always `need: 1` (an `'all'` of one is read as 1), so every phase
  1b rule reads and works exactly as before. A rule that cannot be worked out
  (the same option twice, more than 6, a `need` it cannot meet) changes no
  grade. `setTeamsSyncMakeupRule` takes `need`; no new callable, no Firestore
  rules change, no new collection.
- **One make-up for several TEAMS assignments** works end to end: each rule is
  worked out on its own, from the make-up's own score (no chains).
- **Integrity:** an option under review does not count until the review is
  closed (for "all", the rule waits). A confirmed zero on an option is a final
  0: the raise it helped give is taken back and worked out again from the
  options left ("any" rules use the others; "all" averages the 0 in).
- **Which options raised whom: per student** (owner 2026-12-05, "Track per
  student"; review of #727). The record is
  `makeupRaisedBy["<targetKey>"]["<studentId>"] = ["<option target key>", ...]`,
  the options whose scores made the raise that student now holds (a higher
  raise later replaces the list). A confirmed zero on an option takes back
  only the raise of a student it actually raised; a removed or changed rule
  never lowers a grade otherwise. One student's list is at most 6 keys; the
  record has its own budget (250 kB) beside the raises' (200 kB); when full,
  the raise is not given and the publish reports it, as before. The class
  document is written only when the record actually changes.
  - **An older record** (one list a lesson, written before 2026-12-05) is read
    as that list for every student the lesson's record holds. With one key
    (every 1b rule never changed) that is exact. With several, which one
    raised whom was never stored: **ASSUMED** a confirmed zero on any of them
    still takes the raise back, as it always did, rather than let a cheating
    zero keep a raise. Each student's own list replaces it at their next
    raise or take-back.
- **The student's card** (myTeamsGrades.mjs, the same module): a grade whose
  make-up has several options names each, says which are done, and, while
  enough are still open, "Finish 1 more of these to raise Quiz 3 (up to 70):
  A or B." Each open option is a button. In next steps the set is one step
  ("Make-up for Quiz 3"), never one option claiming to raise the grade alone;
  its what-if box takes the score the student expects on EACH option still
  open, put with the ones done exactly as the rule does and held to the cap
  (review of #727: it used to take the combined make-up score). When too few
  options are left open (shut, or under review), nothing is promised and the
  options are only named.
- **Only above the current grade** (review of #727). The card offers a
  ceiling (the sentence, the next step and the what-if) only when it is
  higher than the student's current grade as the sync compares them: the
  lesson's published grade (which holds any raise already given) and TEAMS's
  own number, whole numbers by the rule's rounding. A grade of 65 with "all of
  2", one done at 20 and the other open, reaches (20 + 100) / 2 = 60: nothing
  is promised, the options are only named. The same check now holds a
  one-option rule whose cap is at or below the current grade (before, such a
  card offered "up to" the cap; no pinned one-option answer changed).
- **Grade Export:** each make-up row can "Add another option" (each with its
  own part and a Remove), "How many are needed" (Any one / Any 2 … / All of
  them), a one-line summary of what the rule does, and "Also makes up: …" when
  the same work is the make-up for another TEAMS assignment. Removing options
  down to one saves a one-option rule exactly as 1b did.
- **Two TEAMS sections** must agree on the options and on `need`, as on the
  cap and the effect.

## Phase 1c as built (2026-12-05): the extra credit route

Built before the live check, on the owner's decisions 14-16. Nothing about
how TEAMS counts extra credit is assumed: the student's card shows no
estimate in a class with extra credit (decision 15).

- **The route:** `routes["<targetKey>"] = { post: "extra", at, by }`, chosen
  in Grade Export beside Counted, #Count 0 and Not sent
  (`setTeamsSyncRoute`, no new callable, no rules change).
- **Sync** (`teamsSyncServer.mjs applyTeamsRoutes`, `teamsSyncEngine.mjs`):
  makes the assignment with "Extra Credit Only" Y, #Count 0 while open and 1
  on closure. On an assignment it made earlier it sets Y (op
  `setExtraCredit`), and N again when the route changes back, but only where
  its ledger says the Y was its own (`extraCreditSet`). New grades wait until
  TEAMS shows Y; three tries, then `EXTRA_CREDIT_NOT_PERSISTING`. Every grade
  already in TEAMS stays (decision 16). A teacher's own matched assignment is
  never changed. A 0 is never sent for extra credit (the student is listed
  as excused, "Extra credit: no 0 is sent"); an integrity decision's 0 still
  is. A read without the setting (an extension older than 0.7.0) makes and
  sends nothing for extra credit (`EXTRA_CREDIT_NOT_READ`).
- **Reading it:** the extension (TEAMS Sync 0.7.0, MathMaster 1.2.0) reads
  Extra Credit Only on every Assignments row; the read-back, `teamsColumns`,
  the mirror and the whole-gradebook copy keep it (`extraCredit`).
- **The student's card:** an assignment TEAMS marks Extra Credit Only, or a
  lesson routed Extra credit, says "Extra credit"; it is never missing,
  offers no make-up, and is never in "what is lowering your grade". A class
  with any extra credit gets no projected average, what-if or "what you can
  still reach", and says why (`EXTRA_CREDIT_NO_ESTIMATE`).
- **Review of #728 (2026-12-05):**
  - **The card trusts TEAMS's own setting.** Where Extra Credit Only was
    read (Y or N), it decides; the route is used only where the setting is
    unknown AND the sync makes the assignment (none yet, or one it created).
    A lesson routed Extra credit but matched to the teacher's own assignment
    that TEAMS shows N is an ordinary grade on the card (the sync never
    changes the teacher's own assignment).
  - **The anchors were guessed, not mapped live** (true on 2026-12-05;
    replaced by the observed column on 2026-12-06, below). An ordinary read
    of the Assignments page never stops on them: 0 or 2+ candidate columns read as
    "not found", and extra credit is simply not read; only the extra-credit
    steps refuse two candidates.
  - **Extra credit writes were OFF** until the owner's live check (on since
    2026-12-06, below) (`DESOTO_TEAMS_CAPABILITIES.extraCreditWrites: false`): a lesson routed
    Extra credit is held, nothing is made, set or sent for it, and the
    teacher sees `EXTRA_CREDIT_OFF` under "Extra credit not set in TEAMS".
    **ASSUMED:** turned on per class by setting
    `teamsSyncClasses/{classId}.capabilities.extraCreditWrites = true` after
    the check; no screen offers it yet.
- **Not verified on the live TEAMS:** where Extra Credit Only sits on the
  Assignments page and its column id, that it is a Y/N list like High/Low
  Drop, that choosing it leaves #Count alone, how TEAMS counts it, whether it
  needs #Count above 0, and what a parent sees.

## Phase 1c: the live check (2026-12-06)

The teacher read the live TEAMS first, then ran a supervised test on one
student. Numbers only here; no names, IDs or sections.

**The column.** On the Assignments page the grid's column 9 has the id
`lcstgbcaAssgnExtraCredFlg` and the header (grid API `getHeaderCol`)
"Assignment for Extra Credit Only? *". It is a combo (`co`) with Y and N,
right after `lcstgbcaCnsdrHghLowDrpFlg` ("Consider for High/Low Grade
Drop? *") and before `gradeTypeGbCycle`. The grid has no `getColLabel` or
`getColumnLabel`. In 9 sections every assignment read N except one the
teacher made: Y, #Count 0. On the gradebook page an extra credit column's
header shows `EC` where any other shows `100x1`.

**Writing it.** TEAMS takes Y on an assignment that already has grades: no
dialog, the grades stay, #Count is unchanged. Import with overwrite works on
an extra credit column.

**The formula.** An extra credit score adds score x #Count to its
category's EARNED points and nothing to its points possible. The average is
the usual Daily 60% / Test 40% (renormalized when a category is empty),
rounded to a whole number. One student, before: Daily 630 / 1600 points,
Test 25 / 100, TEAMS Avg 34.

| Entered on one Daily assignment | TEAMS Avg | The sum |
| --- | --- | --- |
| ordinary (N), score 100, #Count 1 | 36 | 35.76 |
| extra credit, score 100, #Count 1 | 37 | 37.375 |
| extra credit, score 40, #Count 1 | 35 | 35.125 |
| extra credit, score 40, #Count 2 | 37 | 36.625 |
| extra credit, score 40, #Count 0 | 34 | no effect |

Another class: an extra credit assignment at #Count 0 with scores 17, 17 and
10 left three students' averages (40, 11, 45) unchanged.

**Built on it (this PR):**

- The extension (TEAMS Sync 0.8.1, MathMaster extension 1.2.2) finds the
  column by that exact id first, then by that header (a trailing " *" taken
  off), keeping the older fallbacks and the refusal of two candidates for
  writes. An `EC` gradebook header takes its Maximum Value and #Count from
  the Assignments row.
- The card's sums (`teamsAverageOf`) count extra credit by the formula, in
  the match check, the projection, "best possible", "With your passes", the
  what-if, the next steps and the Late Pass / Practice Pass gains (the
  long-game marking-period projection uses the card's projection). A blank
  extra credit grade is never missing and never 0. A student with extra
  credit in a category that has no points possible gets no estimate (not
  measured).
- Decision 15 is lifted: a class with extra credit shows the projection
  whenever the sums give TEAMS's own average, as any class does. Open extra
  credit work may be a next step; it can only help.
- Extra credit writes are ON. A class whose stored
  `capabilities.extraCreditWrites` is `false` keeps them off (the refusal,
  `EXTRA_CREDIT_OFF`, and an extension older than 0.7.0 still make and send
  nothing).

**Still not verified:** extra credit in the Test category (assumed the same
rule), a category with no points possible plus extra credit (the card shows
no estimate), what a parent sees, and adding a new assignment with Y in one
step on the live page.

