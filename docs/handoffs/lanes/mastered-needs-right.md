# Lane: Mastered needs a harder question RIGHT

Branch `claude/lane-mastered-needs-right`, on `main` `7410a50b033d`. **Status, 2026-12-22: both patches are cut and with the audit. Both switches ship OFF, so nothing changes until the owner turns them on.** The patches and the results of the checks are on the branch, in `slice-patches/README.md`.

## The rule, in one sentence

> **To be called Mastered on MathMaster's own evidence, a student needs 85% or higher over at least four questions, two of them right on their own, and at least one harder, multi-step question (DOK 3) right.**

Only the last part changes: today the harder question need only have been answered. "Right" is the grader's own verdict on the student's final attempt at that question, so wrong then right counts. Help does not stop it counting, because "two right on their own" is already a separate condition.

## What was decided

**1. Only the DOK-3 question must be right.** The fourth question is as today.

| Answers (real scorer) | Today | Rule on |
|---|---|---|
| Six right at DOK 2, wrong at DOK 3 | 86 Mastered | **86 Secure** |
| Test: right at DOK 3, right, right; then a wrong Live Challenge answer | 86 Mastered | **86 Mastered, intended** (a test pins it) |
| Right at DOK 3, right, right; then half credit | 88 Mastered | 88 Mastered |

**2. A skill already Mastered keeps it until it slips.** "Slips" means it fails one of the other three conditions. From then on the new rule applies in full. An old record cannot say whether its DOK-3 answer was right, and without this an honest student would drop to Secure for getting the next question right.

| Already Mastered when the rule comes on | Next answers | Result |
|---|---|---|
| **The honest student:** DOK 3 right, six right, one wrong (88) | right | 89 Mastered |
| **The wrong label:** six right, DOK 3 wrong (86) | right | 88, **still Mastered** |
| | then wrong | 78 Secure |
| | then five right at DOK 2 | 86, still Secure |
| | then right at DOK 3 | 87 Mastered |

**Only a rescoring removes a wrong label before it slips.** The existing `scripts/backfill-mastery-scoring.mjs` will not do it: it skips records already rescored and refuses any student who would lose a level. A rescoring would need its own tool, and none is built here.

**3. A skill not yet Mastered needs a RECORDED right DOK-3 answer.** One answered before the recording was on does not count, so that student needs another. This is why the recording is worth turning on early.

**4. Two switches, both off,** in `functions/shared/learningDesignSwitches.mjs`:

| Switch | On, it | What anyone sees |
|---|---|---|
| `RECORD_RIGHT_BY_DOK` | stores how many questions were right at each DOK | nothing: every screen output is byte for byte the same |
| `MASTERED_NEEDS_HARDER_RIGHT` | applies the rule; does nothing unless the first is on | fewer new Mastered, and the new checklist words |

**5. A question changed for the student (modified work)** counts as today: right, it is still the harder question.

## For the owner: Q167, not touched here

**The ruling does not reach every "Mastered" a student sees.** Every student screen shows the better of two records: MathMaster's evidence (the rule above) and the student's assignment average. The assignment average says Mastered at 90% from **any number of questions, at any DOK** (product decision 8, `src/platform/mastery/unifiedMastery.js`, `assignmentRecordFor`). Through the real code:

| Assignment work on one skill | Evidence record | What the student sees |
|---|---|---|
| ONE question right at DOK 2 | Not Enough Evidence | **Mastered** ("Mastered in your assignment work") |
| Four right at DOK 2 | 100 Secure | **Mastered** (the same words) |
| Six right at DOK 2, one wrong at DOK 3 | 86 Mastered (the fault) | Mastered now; Secure with the rule on |

## What is stored

By `functions/shared/masteryScoring.mjs`, on the skill's record:

- **With the recording on:** `accumulator.rightByDok`, for example `{"2": 6, "3": 1}`, and `d` on each question row (the DOK it was right at, or 0). A later attempt replaces an earlier one, and trimmed rows stay counted.
- **With the rule on as well:** `accumulator.harderRight`, either `kept` (decision 2) or `required`.

**Turning them on.** The recording needs Functions only. The rule needs **Functions, then Hosting**, because the screens work the status out again themselves; between the two, a browser on the old page can still show Mastered where the server says Secure. **Turning them off** puts every reader back on today's rule once deployed. The next answer drops the two accumulator fields, and turned on again the count restarts from the rows' `d`.

## Who reads "Mastered", and what changes with the switch on

None needs its own rule: all read the shared one or the label it stored. "Follows" means fewer new Mastered, and no other change.

| Reader | Changes? |
|---|---|
| Wheel, skill card, topic browser, "Skills that moved" | Follows, subject to Q167 |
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
| Simulated student, and a skill with no server record | No change: nothing is marked, so today's rule |

**Operator tools:** `masteredEvidenceSnapshot` (used by the rescoring backfill) and `pathChoiceMasteryRemoval.mjs` classify or rebuild a record themselves. Both carry the new fields, or they would hand back the old Mastered.

## The student's words

| | Today | New |
|---|---|---|
| Line | Work a harder, multi-step question (DOK 3) | **Get a harder, multi-step question right (DOK 3)** |
| Not met | Not yet / Hardest so far: DOK 2 | Not yet |
| Met | Hardest so far: DOK 3 | Done |

"Not yet" never says "wrong", because an older record cannot tell.

## Facts for the owner: does a grade move?

**No grade is computed from the level.** I followed the static imports of 71 grade, Classroom, gradebook and weekly Path modules, on the server and in the browser. One of them reaches the mastery rule: `weeklyPathFreezeInputs.js`, which fixes the week's sessions and computes no grade. Imports made at run time were not traced. The grade suites on the emulator pass with both switches off and with both on.

**Two indirect routes exist today, and stay:**

1. **The weekly Path grade.** The level helps choose the week's sessions and how hard they are, and accuracy is 20% of that grade. Weeks already frozen do not move.
2. **The Practice Pass.** Each newly Mastered skill pays 5 Class Points, and 100 points buy a Practice Pass, which can raise a practice grade. With the rule on, some of those points come later. Nothing already paid is taken back.

## The count tool (run by the owner's operator only)

```
node scripts/report-mastered-without-harder-right.mjs --project <project-id> --confirm-project <project-id>
```

It reads each stored Mastered skill's evidence and prints counts, never a student or a skill. It has no way to write a record or a file. It sorts the skills into:

1. a DOK-3 question answered right is in the evidence;
2. none can be shown, split into: (a) answered and not right, with every counted question found; (b) answered and not right, but the record counts more answers than were found; (c) no DOK-3 answer found.

Only 2a is a wrong label for certain. A record from before each question was scored once counts every try, so it can land in 2b with nothing missing. The tool also says how many of group 2 the student's screens show as Mastered anyway (Q167). It has been run on made-up students only.

## Polish notes (raised, not fixed)

- One right assignment answer shows a skill as Mastered (Q167). To a teacher this looks like a mistake.
- "DOK 3" is a teacher's term on a student's checklist.
- The comment above `masteredReachable` in `studentGoals.mjs` says "the rule needs a DOK-3 success". It is untrue today and true once the switch is on.
- A changed question answered WRONG at DOK 3 also ticks today's DOK-3 line, though it carries no weight.
