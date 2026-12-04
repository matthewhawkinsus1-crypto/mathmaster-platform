# The student's TEAMS gradebook, next: next steps, honest what-ifs, the Practice Pass

A plan, written 2026-12-04 in a cloud run with no access to live TEAMS or the
live Firebase project. Phases 1 and 2 are built as pull requests; everything
else is a proposal. Every question at the end has a recommended answer, and
the work that is built **assumes** that answer until the owner says otherwise.

It builds on:

- `2026-12-02-teams-gradebook-and-student-average.md` (the card, the projected
  average, the what-if, "lock it in");
- `2026-12-03-teams-make-up-rules.md` (routes, make-up rules, extra credit);
- #681 (finding work), #682 (the "My TEAMS grade" card), #683 (make-up rules
  phase 1b).

## For the owner: the short version

### What a student will see

1. **"Your next steps"** at the top of My TEAMS grade. A short list of the
   work that can still raise their grade, each with one button that opens it:

   > **Lesson 1 – Practice** · Could add up to 15 points · Closes Friday ·
   > Opens 1 second try

   The student picks how the list is ordered: **Biggest boost**, **Quickest**
   or **Closing soon**. Ties go to what closes sooner, then to what opens
   other work (Practice opening a Recovery).
2. **"The best you can still reach."** One honest number beside the average:
   every step done at full marks, with every cap applied. A student at 57 who
   sees "You can still reach 83" has a reason to start. A student whose best
   is 66 is told that plainly, and told to talk to the teacher.
3. **Goals.** "Get to 70: 3 steps." The fewest steps, biggest first, that
   reach the next grade up. If 80 cannot be reached, it says so and shows the
   most that can be.
4. **A what-if that tells the truth.** The student types a score for a piece
   of **work**, not for a grade. A make-up that raises two test grades is one
   box, and typing 95 in it gives 70 on both (the cap). Closed work with no
   make-up has no box.
5. **"Try any score" (the sandbox).** After a warning the student must tick,
   every grade that counts gets a box that takes 0 to full marks: "what if I
   had scored 90 on that test". The answer is always labelled pretend, and
   shows the realistic number beside it.

### What changes for the teacher

- Nothing in how grades are computed or sent, in phases 1 and 2. The steps
  and what-ifs only read.
- "View as student" (make-up plan, phase 2a) will show the same steps.
- **The Practice Pass change is separate** (phase 3, its own pull request,
  not built): a used pass puts 100 on the Practice in TEAMS instead of
  excusing it, and a pass can be used on closed work. It needs the owner's
  answers first: see "The Practice Pass change" and questions 9 to 17.

### The ideas, the owner's and mine, and what I did with each

| Idea | Whose | Kept? | Why |
| --- | --- | --- | --- |
| Recommend by biggest point gain | Owner | Kept, as the default path | It is the question students ask |
| Let the student choose the path: fast or biggest | Owner | Kept, plus "Closing soon" | A student with ten minutes and a student with a weekend need different lists |
| Ties: shorter window, then leads to other work | Owner | Kept, in that order | |
| About to close and low | Owner | Kept: open work is measured by what it costs if left alone, and has its own path | |
| Quick boosts | Owner | Kept: the "Quickest" path | Today "quick" is read from the kind of work (Warm-Up, DOL: short). Real question counts come in phase 4 |
| Practice opens Warm-Up, DOL and ET Recovery | Owner | Kept: a Practice step says what it opens and is ordered by what it opens too | So Practice comes before the Recovery it unlocks |
| Realistic what-if, sandbox after a warning | Owner | Kept | |
| Make-ups affecting several assignments | Owner | Kept, and made the centre: **a step is a piece of work, not a grade** | One make-up, one box, every grade it raises moves together |
| Practice Pass puts 100 in TEAMS; closed work allowed | Owner | Designed, not built | It changes grades, so it waits for answers |
| "The best you can still reach" | Mine | Kept | Shows what is possible honestly, in one number, before any typing |
| Goals ("3 steps to 70") | Mine | Kept | A struggling 9th grader needs a short, finishable plan more than a calculator |
| The sandbox answer also shows the realistic number | Mine | Kept | The pretend number never stands alone |
| A make-up that closed without being done is not offered | Mine | Kept (a fix) | Today's what-if still offers "up to 70" on it |
| "Ask your teacher" count for missing paper work | Mine | Kept in the data, shown in phase 2 | It can be made up, but not in MathMaster, so it is no step |
| Celebrate progress ("up 4 since Monday") | Mine | Phase 5 | Needs a little history; see question 19 |
| What the teacher sees: "who is 1 to 3 steps from passing" | Mine | Phase 6 | The same sums, for a class |
| A plan across weeks (a calendar) | Mine | Dropped for now | The "Closing soon" path is the calendar. A week view earns its place when the marking period reopens (gradebook plan, step 6) |
| "At your usual score you would get…" | Mine | Dropped | A prediction about the student reads as a promise or as a put-down |
| Points, streaks or badges for doing recommended steps | Mine | Dropped | The reward is the grade. Class Points already exist; see question 20 |
| Comparing with classmates | Mine | Never | Privacy, and it does not help the student who is behind |

## What exists today, in one paragraph

`getMyTeamsGrades` (one callable, one call per page load, shared across
screens by `useMyTeamsGrades.js`) answers the signed-in student's own TEAMS
row: the average, each grade with its status, a projected average, each
grade's what-if range and its "impact", and where "lock it in" stands. The
ranges already follow the server's rules: a Recovery's cap, a retest's cap, a
make-up rule's cap (#683), nothing for closed work. What is missing: the
what-if is per grade (so one make-up that raises two grades is two unrelated
boxes), nothing says which work to do first, nothing says how far the grade
can go, and there is no way to ask "what if that 80 had been a 90".

## The design

### 1. How the grade information is organised

One card, top to bottom, most useful first. Nothing new is on Home.

| Part | What it answers | Loads |
| --- | --- | --- |
| The average, "last checked", the projected average | Where am I? | With the card (as #682) |
| **The best you can still reach** | How far can I get? | Same answer, no extra call |
| **Your next steps**, with the path choice; top 3, then "Show more" | What do I do now? | Same answer, no extra call |
| **Goals** ("Get to 70: 3 steps") | How much is enough? | Same answer |
| What is lowering your grade / Missing / Not counted yet / All grades | The detail (#682, unchanged) | As #682 |
| **What if** (by work), and **Try any score** behind its warning | What would happen if…? | Its code loads when opened; one call per "See my average" |

- The steps replace nothing in #682. "What is lowering your grade" stays the
  full list; the steps are the short list of what to do about it.
- On a phone each step is one card with one button. The path choice is three
  chips in one row.
- A step's button goes where #682's buttons go (`resolveTeamsTarget`): the
  assignment, the Recovery when it can be started, or the result page that
  says what unlocks it.

### 2. A step is a piece of work

The server already knows, for each grade, the floor (what counts if nothing
more is done) and the ceiling (the most its own rules allow). A new shared
module, `functions/shared/myTeamsMoves.mjs`, gathers those grades **by the
work that moves them**:

| Work | Grades it moves | Ceiling |
| --- | --- | --- |
| An open lesson or section | Its own TEAMS grade | Full marks |
| A make-up the teacher chose (make-up rule) | Every TEAMS assignment whose rule names it, and its own grade if it also counts | The rule's cap (70 unless changed), never below the grade already there |
| A Warm-Up or DOL Recovery | That section's grade | The Recovery cap |
| A retest | The test's grade | The retest cap |
| A reopened assignment (gradebook plan step 6, not built) | Its own grade | 50 |

Each step carries: what to open, the grades it raises (from, to), its cap,
its **gain**, when it closes, how long it takes, and what it opens.

- **Gain** is worked out with all of the step's grades moved together, by
  the projection's own sums: the average with those grades at their ceilings,
  less the average with nothing more done. For open work "nothing more done"
  is the score so far (0 with nothing answered), which is what it becomes
  when it closes. So an open lesson is measured by what leaving it costs.
- It is always worded "could add **up to** N points". It is the most the work
  can give, not a forecast.
- **A step that can add nothing is not listed.** The 12 biggest are
  answered, and any more that a goal names.
- **No step for** work only the teacher can accept (a missing paper
  assignment with no make-up): it is counted as "ask your teacher". A grade
  the teacher decided (integrity) has no step, as it has no make-up today.

### 3. The paths, and ties

| Path | Order | Then |
| --- | --- | --- |
| **Biggest boost** (default) | Gain, counting what the step opens | Closes sooner; opens more; quicker |
| **Quickest** | Short, then medium, then long | Bigger gain; closes sooner; opens more |
| **Closing soon** | Closing date (no date last) | Bigger gain; opens more; quicker |

- Gains within 0.05 of a point are a tie.
- **Practice opens Recovery.** An open Practice step lists the Warm-Up and DOL
  Recoveries of the same assignment as what it opens, and "Biggest boost"
  orders it by its own gain plus theirs. So it sits above the Recoveries it
  unlocks, which is the order to do them in.
- **How long** is read from the kind of work today, with no extra read:
  Warm-Up and DOL are short; Practice and a Recovery (which may need Practice
  first) are medium; Classwork, a whole assignment, a test and a retest are
  long. Phase 4 replaces this with the real number of questions left.
- The order is the server's. The screen only draws the list for the chosen
  path. The choice is remembered on the device (it is a preference, not data).

### 4. What is possible: best, goals

- **Best** = the average with every step taken to its ceiling, and the
  teacher's own coming assignments at full marks. Work only the teacher can
  accept is left at 0 and counted beside it ("2 need your teacher").
- **If nothing more is done** = every grade at its floor. Kept in the answer;
  the screen leads with "best", and uses this one only inside a step's
  wording.
- **Goals:** 70, 80 and 90, the next two above where the student stands. For
  each: take steps in "Biggest boost" order until the rounded average reaches
  it. Answered as the steps, or "not reachable" with the most that can be
  reached. Worded "possible", never "you will". A goal that the steps alone
  do not reach, but the steps and the teacher's own coming assignments do,
  is reachable and says it also needs full marks on that work.
- All of it is withheld exactly when the projected average is withheld
  (TEAMS shows no average, or its numbers do not add up the way MathMaster
  expects).

### 5. The realistic what-if

- The request gains `moves`: a score from 0 to 100 for a step. The server
  gives it to every grade the step raises, each held to its own range. With a
  cap of 70, a typed 95 is 70 on each; a typed 45 raises a 40 to 45 and leaves
  a 50 alone.
- A score typed on a single grade (`scores`, as today) still works and wins
  for that grade.
- **A fix to #683's range:** a make-up that has closed for the student without
  a final score gives no range and no step. (Under review still means "not
  yet", and an extension reopens it.)
- The answer is unchanged in shape: `{ average, disclaimer }`.
- **An app that has not been reloaded** keeps working: it sends `scores`
  only and reads the answer it always read. **A new app on an older server**
  (Hosting released before Functions) sees no steps and keeps the
  grade-by-grade what-if.

### 6. The sandbox ("Try any score")

- **The warning** is the server's sentence, shown before anything else:

  > In "Try any score" you can type scores you can no longer earn. Some work
  > is closed, and some make-ups stop at 70 or 50. What you see there is not a
  > grade you can get. It only shows how each grade moves your average.

  The student ticks "I understand these scores may be impossible" and
  presses Continue. The tick lasts while the what-if stays open; it is
  asked again each time the what-if is opened (question 4).
- Then every grade that counts gets a box from 0 to what it is out of,
  graded work included. Never a code the teacher typed (EX and others), never
  a grade at #Count 0.
- The request carries `sandbox: true`. The answer is
  `{ sandbox: true, average, realistic, disclaimer }`: the pretend average,
  and the same typed scores held to what can still be earned. The screen
  shows both: "Pretend: 69. With what you can still earn: 63."
- The sandbox changes nothing, writes nothing, and is never mixed into the
  steps, the goals or "best".
- Nothing is stored about the tick. If the owner wants to know who uses the
  sandbox, that is a later, separate change.

### 7. The Practice Pass in the steps (phase 4, after phase 3)

Once a pass puts 100 in TEAMS, "Use a Practice Pass" becomes a way to take a
Practice step: instant, gain equal to the step's. It is shown only when the
student holds a pass or 100 Class Points (the wallet the app already loads)
and the server says the assignment allows one. It always says what a pass
does not do (it does not open a Recovery, question 10).

### 8. The Practice Pass change (phase 3; own pull request; not built)

**Today.** A used pass *excuses* the Practice section: it leaves MathMaster's
grade, Google Classroom's and TEAMS's (no numeric cell). Eligibility refuses
an assignment past its deadline, and one with a Practice answer already
recorded. Practice answered after a pass is retired, never graded.

**Asked for.** A used pass puts **100** on that Practice in TEAMS, and closed
assignments are no longer excluded.

**Proposed.**

| Part | Proposed | Why |
| --- | --- | --- |
| TEAMS, Practice sent as its own assignment | The student's cell is 100, with the source "Practice Pass" in the teacher's mirror | The owner's words |
| TEAMS, lesson sent as one grade | Practice counts as 100 inside that grade, instead of being left out | Adding a 100 can only raise an average of scores of 100 or less |
| Closed work | The deadline no longer refuses a pass. "Not opened yet" still does | The owner's words |
| A Practice with answers already recorded | Allowed once the assignment has closed (the 100 replaces a lower score). Still refused while it is open | A pass is the fix for an old low Practice; while it is open the student can simply do it (question 11) |
| Marking period | Only work in the marking period TEAMS has open | A pass cannot change a posted report card (question 12) |
| Integrity | A confirmed zero stays 0. Under review: the 100 waits, like any raise | #673, #675 |
| Recovery | A pass does not count as mastery, so it does not unlock a Recovery on its own. Practice answered after a pass counts toward the unlock, not toward the grade | A pass is not evidence the student can do the work (question 10) |
| Google Classroom and MathMaster's own grade | Unchanged at first: still "excused" | TEAMS is the grade that counts; one change at a time (question 13) |
| "Not sent" or #Count 0 Practice | Nothing changes in TEAMS. The wallet says "This Practice does not count in TEAMS" before the pass is used | So a pass is not wasted (question 15) |
| The teacher's Practice Passes switch | Still applies, open or closed | One switch, one meaning (question 16) |
| Passes already used | Their cells become 100 at the next Sync, after the owner sees the list | Fair, and it only raises (question 14) |

**Which grades change, for whom.** Only students who have used a pass, only
on that assignment's Practice, only upward: a blank (excused) becomes 100, or
a lesson grade rises because Practice now counts as 100. The pull request
will carry a dry-run script that lists every cell that would change, from the
stored copies, before anything is sent.

**How a teacher undoes it.** (1) Undo one use, as today (the student's
Rewards drawer): the cell follows, because Sync wrote it. (2) A class switch,
"A Practice Pass gives: 100 / excused", returns the class to today's
behaviour; cells Sync wrote go back to blank at the next Sync. (3) Turning
passes off on an assignment stops new uses.

**Where the code is.** Eligibility: `evaluatePracticePassEligibility`
(`functions/shared/classPointRewards.mjs`) and its mirror
`practicePassClientEligibility.js`. The grade: `gradeTransferModel.js`
(`buildTransferUnit`, where "Practice Pass" is pushed to `excused` today) and
the publish in `gradingFunctions.js`. The mirror's source label. The student
card needs no change: a 100 arrives as a grade.

### 9. Speed and reads

- **First load:** nothing new loads with Home. The server module is not in
  the browser. The new screen code lives in the Grades chunk (already loaded
  on demand) and the what-if and sandbox form in a chunk of its own, loaded
  when opened. The first-load test (`tests/platform/firstLoadBudget.test.mjs`)
  is run in each pull request and its number reported.
- **Calls:** still one `getMyTeamsGrades` per student per page load. The
  steps, paths, goals, "best" and the warning ride in that answer. Each
  "See my average" is one more call, as today.
- **Reads per call** (S sections, T lessons, V district-ID spellings, A
  assignments with a Recovery or retest make-up):

  | | Today | With phases 1 and 2 |
  | --- | --- | --- |
  | Student record, class state | 2 | 2 |
  | District-ID check | V + 1 | V + 1 |
  | Copies, targets, class name (shared for a minute) | S + T + 1 | S + T + 1 |
  | Assignment rules (shared for five minutes) | A | A |
  | **For the steps, paths, goals, sandbox** | | **0** |

- Phase 4 adds reads, counted there: the wallet is already in the browser
  (0); real question counts need the open assignments' records, shared per
  class for five minutes (at most one read per open assignment per five
  minutes per server instance, not per student).
- **Size of the answer:** 12 steps (more only when a goal names them), each a
  few short fields.

### 10. Data model, callables, rules, tests

- **No new collection, document, index or security rule.** Nothing is stored.
- **`getMyTeamsGrades`** answer, per class, gains:

      possible: { shown, best, ifNothing, askTeacher }
      moves: [{ key, kind, label, open: { assignmentId, section, kind },
                raises: [{ key, name, from, to, max }], cap, gain, closes,
                effort, unlocks: [move keys], unlockGain }]
      paths: { impact: [move keys], fast: [...], soon: [...] }
      goals: [{ target, reachable, steps: [move keys], withOther, reaches }]
      sandboxWarning: "…"
      items[].sandbox: { min, max } | null

  and the request's `whatIf` gains `moves: { [move key]: 0..100 }` and
  `sandbox: true`.
- **Privacy:** every number comes from the student's own row and the class's
  published lessons, as today. No other student's data is read into the
  answer, and no document is created.
- **Tests:** `tests/platform/myTeamsMoves.test.mjs` (every rule above, each
  broken once to see a test fail), the existing card and make-up rule tests,
  and browser journeys for the screen at 1440×900 and 390×844, light and dark.

## Phases

| Phase | What | Depends on | State |
| --- | --- | --- | --- |
| 0 | This document | main | #685 |
| 1 | Server: steps, paths, goals, "best", what-if by work, sandbox | #683 | Built: #686 |
| 2 | Student screen: next steps and the path choice, "best", goals, what-if by work, "Try any score" with its warning | #682 and phase 1 | Built: #687 |
| 3 | **Practice Pass: 100 in TEAMS, closed work.** Changes grades | Questions 9 to 17; #683 | Not built |
| 4 | The pass as a step; real question counts for "Quickest"; whether a Recovery is unlocked, on the server | Phases 2 and 3 | Not built |
| 5 | Progress: "up 4 since Monday", a finished step is marked done | Phase 2; question 19 | Not built |
| 6 | Teacher: the steps in "View as student"; a class list of who is 1 to 3 steps from passing | Make-up plan 2a; phase 1 | Not built |
| 7 | Several make-up options ("any 2 of 3") as one step with a counter; reopened work (cap 50) as steps | Make-up plan phase 3; gradebook plan step 6 | Not built |

## Not verified

- Nothing was checked on live TEAMS or with live data. The sums are the
  projection's own, which were checked against TEAMS for 161 of 161 students.
- "How long" is a rule of thumb until phase 4.
- Whether students read "could add up to 15 points" as a promise. The words
  are the owner's to change (question 6).

## Questions for the owner

Each has a recommended answer. What is built assumes it.

**The steps**

1. **Which path is first?** Recommended (assumed): **Biggest boost**, and the
   student's last choice is remembered on that device. *Other answer:*
   "Closing soon" first: fewer zeros, but the list changes daily and the
   biggest gains can sit low.
2. **How many steps at once?** Recommended (assumed): 3, then "Show more" up
   to 12. *Other answer:* all of them: complete, but a long list is what a
   struggling student already has.
3. **Should "Biggest boost" count what Practice opens?** Recommended
   (assumed): yes. *Other answer:* no: Practice is ordered by its own points
   only, and can sit below the Recovery it unlocks.
4. **How long does the sandbox tick last?** Recommended (assumed): while the
   what-if stays open; it is asked again each time it is opened. *Other answers:* once per
   device (less friction, the warning is seen once); or stored on the server
   (the teacher can see who agreed; one write, and a new stored field).
5. **Should the sandbox include grades the teacher decided (integrity)?**
   Recommended (assumed): yes. It is pretend, and "what would a real score
   have given" is a fair thing to see. *Other answer:* no box on those.
6. **The wording of a gain.** Recommended (assumed): "Could add up to 15
   points." *Other answer:* no number, only an order: safer from being read
   as a promise, but less motivating.
7. **Goals.** Recommended (assumed): 70, 80, 90; the next two above the
   student. *Other answers:* 70 only; or the student types a goal.
8. **Missing paper work with no MathMaster make-up.** Recommended (assumed):
   not a step and not in "best"; shown as "2 need your teacher". *Other
   answer:* count it in "best": a higher number the student cannot reach
   alone.

**The Practice Pass (phase 3 is not built until these are answered)**

9. **What does "100 for that assignment" mean when Practice is not its own
   TEAMS assignment?** Recommended: Practice counts as 100 inside the
   lesson's one grade. *Other answer:* the whole lesson grade becomes 100:
   much stronger, and a pass would then erase a low Warm-Up and DOL too.
10. **Does a passed Practice unlock Recovery?** Recommended: no. A pass is
    not mastery. But Practice answered after a pass should count toward the
    unlock (today it is thrown away), so the student can still earn the
    second try. *Other answers:* yes, a pass unlocks it (a pass then buys
    two things); or no and later answers still do not count (a pass closes
    the door to Recovery, which the student must be told before using it).
11. **A pass on a Practice the student already answered.** Recommended:
    allowed after the assignment has closed; refused while it is open.
    *Other answers:* always allowed; or never (closed work then only helps
    students who did nothing).
12. **How far back?** Recommended: the marking period TEAMS has open.
    *Other answer:* any time: a pass could be spent where it changes nothing.
13. **Google Classroom and MathMaster's own grade: 100 or excused?**
    Recommended: unchanged (excused) at first. *Other answer:* 100
    everywhere: one story, but it changes Classroom grades for every pass
    ever used, and is a bigger change to review.
14. **Passes already used.** Recommended: they become 100 in TEAMS, after
    you see the dry-run list. *Other answer:* only passes used from now on:
    two students with the same pass get different grades.
15. **A Practice that is "Not sent" or #Count 0.** Recommended: no TEAMS
    change, and the student is told before spending the pass. *Other answer:*
    refuse the pass there.
16. **The teacher's Practice Passes switch on closed work.** Recommended: it
    still applies, and there is no second switch. *Other answer:* a class
    switch "passes on closed work: on/off", for a teacher who wants passes
    only as a look-ahead reward.
17. **Is a pass on closed work too cheap?** A student could skip every
    Practice and buy 100s later. Recommended: keep the price (100 Class
    Points or an earned pass) and add a limit of passes per marking period,
    which you set (suggested: 3). *Other answer:* no limit.

**After that**

18. **What ships after phases 1 and 2?** Recommended: phase 3 (the pass),
    then 4. *Other answer:* phase 6 first if seeing the class list matters
    more this month.
19. **Progress ("up 4 since Monday").** Recommended: keep it on the device
    (the last average the student saw there), which stores nothing. *Other
    answer:* store one small history per student on the server: works across
    devices and lets the teacher see it; needs a new document and rules.
20. **Class Points for finishing a recommended step?** Recommended: no. The
    grade is the reward, and points for make-up work pay more to students who
    fell behind. *Other answer:* a small award for the first step each week.
21. **Should families see the steps?** Recommended: not yet. A SchoolStatus
    message with "3 steps to passing" is powerful and needs your approval of
    the exact words first.

## The owner's decisions (2026-12-04)

The owner, after reading the summary: "Let's take your recommendations and
keep coding everything; you make the best logical decisions."

So every question above is answered with its recommended answer, questions 9
to 17 (the Practice Pass) included. Phase 3 is no longer waiting. It is still
its own pull request, labelled as a grade change, with the list of grades that
change and how a teacher undoes it.
