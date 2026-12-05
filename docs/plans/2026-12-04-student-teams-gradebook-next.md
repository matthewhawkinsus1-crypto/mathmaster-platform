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
| 3 | **Practice Pass: 100 in TEAMS, closed work.** Changes grades | Questions 9 to 17; #683 | Built, not merged: see "Phase 3, as built" |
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

## Phase 3, as built (2026-12-04)

The owner accepted every recommended answer to questions 9 to 17 ("take your
recommendations"). This is what was built on them, where it differs from the
proposal above, and what was left out. The full account of the pass is
`docs/architecture/rewards.md`.

### What a used pass does now

| Where | Before | Now |
| --- | --- | --- |
| TEAMS, Practice sent as its own assignment | No grade (excused) | **100**, marked "Practice Pass" in the teacher's mirror |
| TEAMS, lesson sent as one grade | Practice left out of the grade | Practice counted as 100 inside it, taken only when that is higher |
| MathMaster's own grade, Google Classroom, Grade Transfer's files | Excused | Excused (unchanged) |

- **Where it happens:** one pure step, `functions/shared/teamsPracticePass.mjs`
  `applyTeamsPracticePassGrades`, run where the class's sync targets are
  stored (`writeTeamsSyncTargets`), after the roster check and before the
  review holds and the make-up rules. Both ways of publishing (the teacher's
  "Send current grades" and the 30-minute schedule) pass through it. The
  builder only marks who a pass excuses (`pass` on the excused student) and
  what a whole-lesson grade would be (`passGrade`); it changes no grade.
- **The class switch** is on `teamsSyncClasses/{classId}`:
  `practicePassGrade: 'hundred' | 'excused'` (default `'hundred'`) and
  `practicePassLimit` (default 3; 0 is no limit). Callable
  `setTeamsSyncPracticePass`; the control is in Grade Export, under the class's
  TEAMS gradebook ("Practice Passes in …").
- **Integrity:** a confirmed zero on the Practice or the assignment is never
  replaced or raised, in either shape, whether the pass was used before or
  after the decision, and a pass cannot be used on it at all. If the pass's
  100 was already in TEAMS when the teacher confirmed the zero, the sync
  takes that 100 back to 0 (only a grade it wrote itself; a blank, a code and
  a hand-typed number are left). While the teacher's review
  of that student's work on that assignment is open, the student stays
  excused (or keeps their own grade) and the 100 is sent at the first publish
  after the review is closed.
- **An open lesson:** no 100 until the lesson closes (changed after review,
  2026-12-04). The student stays excused meanwhile.
- **A pass's grade is kept** (added after review): recorded as `passRaised`
  on the class's TEAMS sync record and never lowered by a later review, the
  switch to "excused" or an old tab. An undo stops at the TEAMS grade the
  student had before the pass.
- **A pass is not make-up work:** its 100 is not a make-up score for a
  make-up rule (#683), so it raises no other grade.

### When a pass may be used now

| Rule | Built |
| --- | --- |
| Closed work | Allowed. "Not opened yet" still refuses |
| Quiz, test, Test Cycle, the teacher's Practice Passes switch, not assigned | Unchanged, on open and closed work |
| Practice already started | Refused while the assignment is open for that student; allowed once it has closed |
| Marking period | Only the current one (see "Differences") |
| Limit | The class's `practicePassLimit` per student per marking period (see "Differences") |
| A grade the teacher decided | Refused (added: see "Differences") |
| A pass that would lower the student's own MathMaster grade | Refused (added: see "Differences") |

Every refusal is one short sentence, held by a test
(`tests/platform/practicePassEligibilityPhase3.test.mjs`).

### Differences from the proposal, and why

1. **"The marking period TEAMS has open" is MathMaster's current marking
   period** (`settings/gradingPeriods`, one read). It is the rule the TEAMS
   publish already uses to decide which lessons are sent at all
   (`buildTeamsSyncTargetsFromRecords`), so "in the current marking period"
   is exactly "a pass here can reach TEAMS". TEAMS's own open period is not
   read at a use: the stored gradebook copy holds a period's id and no dates.
2. **The limit counts by a stamp, and by nine weeks where there is none.** A
   use made from now on is stamped with the marking period it was made in and
   counts while that period is current. A use from before the stamp, and every
   use in a school with no marking periods set up in MathMaster, counts for 63
   days from the day it was made. One query of the student's own uses in the
   class; no read per assignment. A use the teacher undid never counts.
3. **Going back to "excused" does not blank a 100 already in TEAMS.** The
   proposal said the cells "go back to blank at the next Sync". DeSoto's TEAMS
   cannot clear a cell through the Import (observed 2026-11-27), and the sync
   never lowers or clears a counted grade. The cell is left, and the teacher's
   mirror says "TEAMS still has the 100 MathMaster sent. Clear it in TEAMS if
   it should not count". Since the review, the record keeps every pass grade
   given, so the switch only stops new ones. Undoing one pass does move the
   cell: back to the TEAMS grade from before the pass, never lower.
4. **Added: a grade the teacher decided cannot be passed.** Closed work made a
   new case possible: a student whose Practice the teacher zeroed for
   integrity buying a pass on it afterwards. The use is refused, and if a pass
   and a zero ever meet anyway the Practice stays excused with no 100.
5. **Added: a pass that would lower the student's own grade is refused.** In
   MathMaster and Classroom a pass removes Practice from the assignment's
   grade. On closed work that Practice can hold a score, and removing a score
   that is above the rest lowers the grade (Warm-Up 50, Practice 80: 65
   becomes 50). The server works out the assignment's grade both ways and
   refuses when it would fall. **This is a decision for the owner:** the
   other answer is to allow it, since TEAMS only rises.
6. **Recovery: half built.** A pass gives a Recovery no evidence, and the
   Recovery code never reads a pass (held by a test), so a pass does not
   unlock one. Practice the student answered before the pass still counts.
   Practice answered *after* a pass on open work is still retired at
   ingestion and counts for nothing: see "Left out".

### Reads added by the review fixes (2026-12-04)

- The teacher's undo: `teamsSyncClasses/{classId}` (1), and one merge write
  of `passUndone` when that document exists.
- A publish: the class's stored gradebook copies (one per linked TEAMS
  section) only when a closed lesson holds a pass not yet recorded, read
  together with any the make-up rules need. Otherwise none.

### Reads added to one use of a pass

`teamsSyncClasses/{classId}` (1), `settings/gradingPeriods` (1), one query
of the student's own redemptions in the class (as many documents as passes
they have ever used there), and the student's lock document (1; a use that
goes through also writes it, so two uses at once cannot both pass the
limit). The check before a use
(`checkPracticePassUse`) makes the same reads and writes nothing.

### Left out, and what it would take

- **Practice answered after a pass counting toward the Recovery unlock.**
  Today `ingestOneSubmission` (`functions/gradingFunctions.js`) retires a
  Practice response for an assignment with an active pass
  (`practice-pass-redeemed`) before any record is written, so Recovery's
  reader (`assignmentPracticeEvidence.mjs`, which reads the canonical record)
  never sees it. To count it, ingestion would have to write that record. Then:
  (1) every reader of a grade must leave waived Practice out. The browser
  split, the Classroom passback and `serverAssignmentTrackerGrade` do when
  handed the waiver; each caller of the last, and the per-section Classroom
  passback, would need checking. (2) The student runtime skips excused
  Practice in required navigation, so the student needs a way in. (3) Undoing
  a pass today means "answer it afresh"; with records kept it would mean
  "your answers now count", which changes a grade at the undo. (4) The
  stale-tab test (`practicePassIngestionRace.test.mjs`) pins the opposite.
  That is a change to ingestion, the runtime and grading together, so it was
  not made here. Nothing is lost meanwhile: Recovery's own Practice questions
  still unlock a Recovery for a student who used a pass.
- **The pass as a step in "Your next steps"** is phase 4.
- **A journey through the real app for the wallet's new confirm step:** see
  "Not verified (phase 3)".

### Not verified (phase 3)

- Nothing was run against live TEAMS, live Firestore or the Firestore
  emulator. The store was run against an in-memory Firestore in
  `tests/platform`; `tests/integration/rewardActions.test.mjs` and
  `tests/browser/rewardsQa.mjs` (both need the emulator) had their wording
  updated and were **not run**.
- The teacher's control was driven in Chromium against the teacher harness
  (`tests/browser/teacherWorkflow/practicePassTeamsJourneys.mjs`, 1440×900
  and 390×844, now a CI step). The wallet's confirm step was looked at in
  Chromium at both sizes with made-up server answers (counts, does not count,
  limit reached, server not reachable), not through the real app and server:
  the journey that does that (`rewardsQa.mjs`) needs the emulator.
- The dry run was run only on synthetic records. Its "from" is MathMaster's
  stored copy of TEAMS, not live TEAMS.
- Whether the whole-lesson case ("Practice counted as 100 inside the grade")
  exists in the live data at all: a pass is refused on a quiz, a test and a
  Test Cycle, which is what makes a lesson one grade. It was built and tested
  for the case of a quiz question inside an ordinary section.
- The limit when two uses arrive together is held by a document both
  transactions read and the first writes. That was run against an in-memory
  database that reruns a conflicting transaction as Firestore does, not
  against Firestore itself.
- A student whose account is deleted leaves that one small document behind
  (its id is a hash; it holds a count and a date, no name or id).
- With a reduced-item-count accommodation, the whole-lesson "Practice at 100"
  grade is worked out from two passes over the student's required items; it
  is only ever taken when higher than their own grade.

### Passes already used

They become 100 at the first publish and sync after release, for lessons of
the current marking period. Before that, run the dry run with your own
credentials (it has no write mode):

    node scripts/report-practice-pass-teams-changes.mjs --project <id>

It lists every cell (class, student id, lesson, what TEAMS has, what it would
have) in `release-reports/`, and prints counts only.

### Tests

`tests/platform/teamsPracticePass.test.mjs` (TEAMS, the switch, the card, the
mirror), `practicePassEligibilityPhase3.test.mjs` (when a pass may be used,
the store against an in-memory Firestore, Recovery),
`practicePassTeamsChangesReport.test.mjs` (the dry run). Forty-one rules
were each broken once and a test failed for each.

### Review of #690 (2026-12-04)

- **Found in review, and real:** in a lesson sent as one grade, a pass used
  *before* the teacher confirmed a zero on the Practice still counted that
  Practice as 100 (50 became 75 in the test). Both the projection and the
  unit now refuse the raise. The same question for Practice as its own TEAMS
  assignment gave the take-back above.
- **The limit race** reported with the first version is closed (see "Reads").

## The owner's decisions on the review questions (2026-12-04, later)

After the review fixes the owner said: "Let's go with your recommendations
on all of these." So:

**#686 (the server)**

- **Open work the student already turned in** stays a step worded "could
  add up to", until phase 4 can tell how many points are still possible.
- **Late windows:** built. Each target carries the last day work counts
  (`closesOn`, the late window's end) when it is after the due date, and the
  student's card treats work as open until then.
- **A missing grade on a TEAMS assignment the teacher made by hand** keeps
  its what-if box (the teacher can still grade it). It is no step.

**#688 (progress)**

- **"Nice work" when the rise came from the teacher** stays. Nothing is
  stored on the server to tell the two apart.

**#690 (the Practice Pass)**

- **A. A Practice the teacher graded question by question:** built. A pass is
  refused there, and a pass already used there gives no 100 in TEAMS.
- **B. On closed work a pass also raises the MathMaster, Classroom and Grade
  Transfer grade** where Practice was not done. Kept.
- **C. The limit of 3 per marking period** applies in every class, linked to
  TEAMS or not. Kept.

### Review of #690, second round (2026-12-05)

- **The teacher's later grade wins** (owner direction, consistent with A). A
  Practice question graded, or the whole assignment's grade set, *after* a
  pass's grade was given: the record entry is cleared, the teacher's grade is
  sent, and the mirror no longer labels the cell "Practice Pass".
- **Which passes are in use is read on the server** at every publish, never
  taken from the browser, so an old Grade Export tab cannot undo the
  teacher's undo.
- **A Practice zero confirmed after a whole-lesson raise** takes the lesson
  back to the student's own grade.
- **The limit's control** is also under each class's rewards, for classes not
  linked to TEAMS.
- The rest (the undo's floor, entry-by-entry writes of the record, a full
  record, the use's reads) is in `docs/architecture/rewards.md` §13.
