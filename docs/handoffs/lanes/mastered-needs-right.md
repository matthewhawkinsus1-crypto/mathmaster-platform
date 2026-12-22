# Lane: Mastered needs a harder question RIGHT

Branch `claude/lane-mastered-needs-right`, on `main` `7410a50b033d`. **Status: design only, 2026-12-22. No code is cut.** It waits for the integrator's answers to the five questions below.

## The rule, in one sentence

> **To be called Mastered on MathMaster's own evidence, a student needs 85% or higher over at least four questions, two of them right on their own, and at least one harder, multi-step question (DOK 3) right.**

Only the last part changes: today the harder question need only have been answered. "Right" is the grader's own verdict on the student's final attempt at that question, so wrong then right counts. Help does not stop it counting, because "two right on their own" is already a separate condition.

## Answers I need

**1. The ruling will not reach every "Mastered" a student sees. Does the owner know?** Every student screen shows the better of two records: MathMaster's evidence (the rule above) and the student's assignment average. The assignment average says Mastered at 90% from **any number of questions, at any DOK** (product decision 8, `src/platform/mastery/unifiedMastery.js`, `assignmentRecordFor`). Run through the real code:

| Assignment work on one skill | Evidence record | What the student sees |
|---|---|---|
| ONE question right at DOK 2 | Not Enough Evidence | **Mastered** ("Mastered in your assignment work") |
| Four right at DOK 2 | 100 Secure | **Mastered** (the same words) |
| Six right at DOK 2, one wrong at DOK 3 | 86 Mastered (the fault) | Mastered now; Secure once fixed |

This is an earlier decision of the owner's, so I will not touch it. But his "yes, RIGHT" does not hold on the screens until he rules on this too.

**2. Must the fourth question also be right?** I recommend **no: only the DOK-3 one**, which is all he ruled on. The brief asks that both examples end Secure. **The second cannot under that reading:** that student did get the DOK-3 question right.

| Answers (real scorer) | Today | A: DOK-3 right (recommended) | B: also four right |
|---|---|---|---|
| Six right at DOK 2, wrong at DOK 3 | 86 Mastered | Secure | Secure |
| Test: right at DOK 3, right, right; wrong Live Challenge | 86 Mastered | **Mastered** | Secure |
| Right at DOK 3, right, right; then half credit | 88 Mastered | **Mastered** | Secure |
| Right at DOK 3, six right, one wrong | 88 Mastered | Mastered | Mastered |

B changes little. For fully right or wrong answers without help or changed questions, it bites only on three right and one wrong, where the wrong one is a Live Challenge answer: 12 mixes of quiz, test, exit-ticket and retention work. Partial credit adds more. If the owner wants B, it is a second condition on the same switch.

**3. An old record: I ask you to change one part of your ruling.** You ruled that an old record keeps its level, then takes the new rule at its next scored answer "with what is then known". An old record cannot say whether its DOK-3 answer was right. So an honest student (DOK 3 right, six right, one wrong, 88 Mastered) would **drop to Secure for getting the next question right**. That also changes old records without the rescoring the owner reserved for himself. My proposal:

| Record at its first scored answer after the switch | Your ruling as written | Proposed |
|---|---|---|
| Mastered, DOK 3 really right, next answer right | falls to Secure at 89 | stays Mastered |
| Mastered by a WRONG DOK-3 answer, next right | falls to Secure at 88 | **stays Mastered at 88** |
| The same, next wrong | Secure at 75 | Secure at 75 |
| Not Mastered, every answer so far fully right with a DOK-3 among them | depends on "known" | that DOK-3 answer counts: it must have been right |
| Not Mastered, anything else | needs a DOK-3 right from now on | the same |

Under the proposal, a student who is Mastered today by a wrong DOK-3 answer keeps it while the other three conditions hold. Once it slips, the new rule applies in full. The cost is that those wrong labels last until they slip or he runs a rescoring; the count tool tells him how many there are.

**4. When may recording start?** "Off is byte-for-byte today's" means nothing about DOK-3 right is recorded until he turns the switch on, so every record is an old one that day. That is what I will build. The alternative is a separate switch that only records, turned on weeks earlier.

**5. A question changed for the student (modified work)** carries no weight in the score, yet its DOK counts today. I would leave that alone: right, it still counts as the harder question. Say if not.

## What is stored

In `functions/shared/masteryScoring.mjs`, written only while the switch is on:

- `accumulator.harderSuccesses`: how many questions at DOK 3 or above ended right. It is kept like `independentSuccesses`, so a later attempt replaces an earlier one and trimmed rows stay counted.
- `h` (0 or 1) on each question row, so that replacement is exact.
- `accumulator.harderKept: true`: only on a record kept by question 3. It is removed when the skill stops being Mastered.

A record without `harderSuccesses` is an old one and is read by today's rule. Turning the switch off returns every reader to today's rule at once, and the next answer drops the two accumulator fields. Turned on again, the count restarts from the rows' `h`.

The switch is `MASTERED_NEEDS_HARDER_RIGHT = false` in `functions/shared/learningDesignSwitches.mjs`, with a matching define in `vite.config.js`. The screens work the status out again themselves, so **the owner's step is Functions, then Hosting**. Between the two, a browser still on the old page can show Mastered where the server says Secure.

## Who reads "Mastered", and what changes with the switch on

None needs its own rule: all read the shared one or the label it stored. "Follows" means fewer new Mastered, and no other change.

| Reader | Changes? |
|---|---|
| Wheel, skill card, topic browser, "Skills that moved" | Follows, subject to question 1 |
| Skill card checklist | New words, below |
| Path map and locks | Follows. Locks on later skills use the score, not the label. A skill that is not Mastered can itself show as locked, future or repair, where Mastered would have hidden that |
| Recommendations, weekly planner | Follows: the skill stays practice, not extension. At a score of 90 the planner extends it anyway |
| What the Path serves next (`rigorPolicy.js`) | Follows. At 85 to 87 a standard-class student is asked for DOK 2, not DOK 3, until 88 (or a third pass). **So the harder question they now need comes slightly later** |
| Challenge | Follows; a score of 90 still earns it alone |
| 14, 30 and 60 day checks | Follows: none is due until Mastered |
| Class Points and badges | Follows: 5 points wait for the right answer. Nothing paid is taken back |
| Weekly mastery history | Follows from the next answer; past weeks are not rewritten |
| Goals (S1): levels and verdict | Follows: a goal of Mastered is reached only by the new rule. Offering that goal still needs only a DOK-3 question met. No edit to `studentGoals.mjs`, so no clash with S1-GOAL-NEEDS-EVIDENCE |
| Teacher's "MathMaster record" column and export | Follows: shows the stored label |
| Simulated student, and a skill with no server record | No change: no stored count, so today's rule |

**Operator tools:** `masteredEvidenceSnapshot` (used by the rescoring backfill) and `pathChoiceMasteryRemoval.mjs` classify or rebuild a record themselves. Both must carry the new fields, or they would hand back the old Mastered. The patch includes that.

## The student's words

| | Today | New |
|---|---|---|
| Line | Work a harder, multi-step question (DOK 3) | **Get a harder, multi-step question right (DOK 3)** |
| Not met | Not yet / Hardest so far: DOK 2 | Not yet |
| Tried, known not right | (ticked as done) | Tried, not right yet |
| Met | Hardest so far: DOK 3 | Done |

## Is any grade computed from the level?

**None directly.** I followed the static imports of 71 grade, Classroom, gradebook and weekly Path modules, on the server and in the browser. One of them reaches the mastery rule: `weeklyPathFreezeInputs.js`, which fixes the week's sessions and computes no grade. Assignment, test, recovery, SIS, Teams and Classroom grades reach neither the rule nor the mastery records. (`practiceMastery.mjs`, which recovery uses, is a separate rule over practice items.) The weekly Path grade reads only sessions finished and their accuracy.

**Two indirect routes exist today, and stay:**

1. The level helps choose the weekly Path's sessions and their difficulty, and accuracy is 20% of that grade. Weeks already frozen do not move.
2. Each newly Mastered skill pays 5 Class Points, and 100 buys a Practice Pass, which can raise a practice grade.

Not proved: imports built at run time. The patch's tests will score the same work both ways and compare grades.

## What follows once answered

1. **The patch**, switch off, with the tests, emulator runs and ledger records in the brief.
2. **The count tool**, its own patch, read-only: it reads each Mastered skill's stored evidence and sorts it into DOK-3 right, not right, or not provable. It will also show how many of those students see Mastered anyway because of question 1.

## Polish notes (raised, not fixed)

- One right assignment answer shows a skill as Mastered (question 1). To a teacher this looks like a mistake.
- "DOK 3" is a teacher's term on a student's checklist.
- The comment above `masteredReachable` in `studentGoals.mjs` says "the rule needs a DOK-3 success". It is untrue today and true once the switch is on.
- A changed question answered WRONG at DOK 3 also ticks today's DOK-3 line, though it carries no weight.
