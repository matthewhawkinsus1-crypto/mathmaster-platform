# Student goal setting and tracking: a think-tank page for the owner

**Design only. No code, no rules, no deploy.** Written 2026-12-17 on `claude/lane-learning-designs`. Every name in the pictures is made up.

The owner's ask: T-TESS expects teachers to help students set and monitor goals. Offer two or three distinct models, with honest weaknesses, and recommend one. **Every idea is tested against four questions:**

1. **The teacher does almost nothing extra.**
2. **The evidence comes from work students already do** in MathMaster.
3. **It genuinely helps the student,** not a vanity number.
4. **It is attractive to a district.**

And one rule: **every record carries its district from its first write.**

On T-TESS: from what this lane knows, the rubric's Instruction domain expects students to set and track learning goals, and the Planning domain expects the teacher to use data to plan. This lane cannot browse, so **the owner should check the exact dimension and wording** (for example, which of Instruction's dimensions "Achieving Expectations" and "Monitor and Adjust" an appraiser would cite) before any sales or help text quotes it.

## What you are deciding (one page)

- **Recommended: Model A, "one skill, three weeks".** The student picks one standard they are close to, from a short list built from their own mastery data. MathMaster tracks it from their ordinary work. A three-tap Friday look-back asks what helped and whether to keep, raise or switch. The teacher's only task is to look; a printable page serves the appraisal.
- **Two alternatives** are laid out with their weaknesses: Model B (habit goals) and Model C (a test target with a plan).
- **Two new kinds of record,** both top-level, both stamped with their district at their first write, both written only by the server.
- **Five new server functions** (section 7), and a sixth for district counts if you want that view.
- **Off switch:** a district feature, `studentGoals`, off for every district; and a build constant.
- **Your decisions:** section 9. The smallest first slice is in section 10.

## 1. What exists today (read in the code)

**Nothing lets a student set a goal.** The only student-set plan is the college, career and military readiness (CCMR) test plan. Everything else "goal-like" is set by the teacher or computed.

- **Weekly Path goal** (`src/platform/path/weeklyPathGoal.js`): a number of sessions a week (default 4, honors 5), set by the class's settings, counted from evidence (`deriveCompletionsFromEvidence`, line 378), graded 80% completion and 20% quality (`functions/shared/weeklyPathGrade.mjs` lines 127 to 133). Students see "0 of 4 done"; teachers see the weekly table.
- **Streak, weeks hit** (`functions/shared/weeklyPathHistory.mjs`, `weeklyPathStreak` line 226), shown on My Progress (`src/components/student/MyMathPathProgress.jsx` lines 148 to 161), with a badge.
- **Mastery by standard:** `studentMasteryProfiles/{studentId}`, rewritten after each answer. "Mastered" needs an estimate of 85 or more and four eligible events (`functions/shared/masteryRule.mjs`). A weekly history is kept in `studentMasteryHistory` (`functions/shared/masteryHistory.mjs`), and My Progress compares this week with four weeks ago. The full standards dashboard is teacher-only (`src/TexasStandardsDashboard.jsx`).
- **Evidence events** for every finalized answer: `grades/{studentId}/evidenceEvents`, carrying the standards (`alignmentKeys`), the source (assignment, Path session, week), and the support used (`functions/shared/attemptEvidenceEvent.mjs`).
- **The CCMR plan is the pattern to copy:** `studentCcmrPlans/{studentId}` with `goals`, `testDate`, `testFramework` (`functions/shared/ccmrPlan.mjs`), written only by the `setMyCcmrPlan` callable (`functions/mathPathFunctions.js` lines 1465 to 1487), stamped with `districtStampFor` inside a transaction, listed as `'district'` in `tests/platform/tenancy/tenancyInventory.mjs` line 172.
- **Growth rewards** (`functions/shared/growthRewardRules.mjs`) already reward retests, corrections, Path weeks and mastered skills.
- **The planned student view** (`docs/plans/2026-12-14-student-view-design.md`) has no goal; its Home's right column and My Path → My Progress are the natural places. **The teacher's one-student page** (`docs/plans/2026-12-07-teacher-view-redesign.md` line 86) has tabs where a Goals panel fits. **The family message** ideas (`docs/plans/2026-12-08-family-message-creator.md` lines 286 to 302) include "did it work?" evidence and good-news notes, which a met goal could feed later.
- **District switches:** `DISTRICT_FEATURES` (`functions/shared/districtFeatures.mjs`), refused on the server by `functions/shared/districtFeatureGate.mjs` (`DISTRICT_FEATURE_FUNCTIONS`, `assertDistrictFeatureOn`).

## 2. Three models

### Model A: one skill, three weeks (recommended)

**The idea.** Every three weeks (or at a unit's start), the student picks **one standard** from three suggestions: standards they have recent evidence on and are *close to* (an estimate in the middle band), never ones they have mastered or never seen. Each suggestion says, in plain words, where they are: "Right on 5 of your last 8 tries. The slope was usually right; the intercept was the slip." They pick a **plan** from a short menu tied to what the platform already offers (Path sessions, Corrections, a worked example, asking for a mini-lesson) or write their own. Progress is read from their mastery profile and evidence events: nothing to log. On Friday a three-tap look-back: progress this week, "what helped most?", "keep, raise or switch". At the end, the goal is **met** (the estimate reached the Mastered band, or the last-N accuracy crossed the target), **moved up**, or **not yet**.

| Test | How it holds |
| --- | --- |
| Teacher does almost nothing | Nothing required. A view of the class's goals, a "stalled two weeks" flag that suggests a one-minute conference, and a printable page for the appraisal |
| Evidence from existing work | The mastery profile and evidence events, which every assignment, Path session and Live Challenge already writes |
| Genuinely helps | Narrows effort to one near skill (the zone where practice pays most); the suggestion names the actual slip; the look-back asks what helped, which is the self-monitoring T-TESS describes |
| Attractive to a district | A count per campus of students with a goal and of goals met or moved up, tied to standards, with no names; and an appraisal artifact for every teacher |

**Honest weaknesses.**
- Movement depends on new evidence: a student who does little work sees little move. The look-back says so plainly ("you had 1 try on this skill this week").
- The Mastered rule needs four eligible events; in three weeks a skill may not appear often. **Fix:** the Path's recommendation engine gives the goal's standard a share of the week's sessions (a small change to the plan it already builds), and "moved up" counts as success.
- Students may pick the easiest suggestion. Acceptable: all three are near skills by construction.
- The mastery estimate itself is only as good as the items tagged to the standard.

### Model B: habit goals

**The idea.** The student picks a **behaviour** the platform measures: finish every Path session on time, do Corrections on every missed DOL item, use "check my work" before submitting, show steps instead of answers only, try before taking a hint. Tracked automatically from the same records.

| Test | How it holds |
| --- | --- |
| Teacher does almost nothing | Yes |
| Evidence from existing work | Yes: Path completions, corrections, support use (`supportUsage` on evidence events) |
| Genuinely helps | Partly. Good habits help, and process goals suit students who are discouraged by scores. But a habit is not learning |
| Attractive to a district | Moderate: "engagement" numbers are easy to collect and easy to dismiss |

**Honest weaknesses.** It is the closest of the three to a vanity metric: "sessions done" rises without understanding rising. The weekly Path goal *already is* a habit goal set by the teacher, so a student habit goal often duplicates it. Some habits (fewer hints) can push students away from help they need.

### Model C: a test target with a plan

**The idea.** The student picks a target for an upcoming test: a unit test score, or a STAAR level (Approaches, Meets, Masters). MathMaster lists the standards the test covers, shows which are strong and which are not, and builds a backward plan week by week. This generalizes the CCMR plan.

| Test | How it holds |
| --- | --- |
| Teacher does almost nothing | Mostly, but a unit-test target needs the teacher's test to be in MathMaster with its standards |
| Evidence from existing work | Yes, for the standards; no, for the target itself until the test happens |
| Genuinely helps | For motivated students before a big test, yes. For most, a distant target is weak motivation |
| Attractive to a district | High on paper: "students with a STAAR target" reads well |

**Honest weaknesses.** Predicting a STAAR level from platform data is speculative, and a district may treat any prediction as a claim; this design would not show one. The plan is long and complex to build and to explain. It is a quarterly event, not a habit of monitoring, which is what T-TESS asks for.

### The recommendation

**Model A**, with two borrowings: Model B's habits become Model A's **plan menu** (what the student will do), not the goal; and Model C's test framing is used only as a label when a unit test is coming ("this skill is on your unit test on Jan 23"). Model A is the only one that passes all four tests without a caveat that undoes it.

## 3. Screen pictures (Model A)

![Pick a goal, laptop](assets/2026-12-17-student-goals/1-set-goal-laptop.png)

![Friday look-back, laptop](assets/2026-12-17-student-goals/2-check-in-laptop.png)

![Teacher's class view and the district counts, laptop](assets/2026-12-17-student-goals/3-teacher-laptop.png)

| Pick a goal (phone) | Look-back (phone) | Teacher (phone) |
| --- | --- | --- |
| ![Pick, phone](assets/2026-12-17-student-goals/1-set-goal-phone.png) | ![Look-back, phone](assets/2026-12-17-student-goals/2-check-in-phone.png) | ![Teacher, phone](assets/2026-12-17-student-goals/3-teacher-phone.png) |

**Where they appear.** The student: a "My goal" card on Home's right column (the student view design's), and a tab on My Path → My Progress. The look-back appears on the first visit after Friday's last class (or Monday), never in the middle of an assignment, and "Not now" is always there. The teacher: a Goals panel on the one-student page, and a Goals view for the class under Grading → Mastery (the teacher view design's places).

**Goals never count toward a grade.** They are not sent to Classroom or any gradebook.

## 4. The records

Both new kinds of record are a district's, stamped with their district at their first write, and **no browser writes either.** They follow the CCMR plan's pattern: a callable wrapped in `withCallerDistrict`, a transaction, `stamp(ref, record, { stored: existing })` with `districtStampFor` (`functions/lib/districtStamp.js`). Both are listed as `'district'` in `tests/platform/tenancy/tenancyInventory.mjs`.

**Known, not assumed.** As shipped, the district stamp returns a record unchanged while stamping is off, and a sign-in without a district claim is read as the current district. So, as the restroom pass design does (`docs/plans/2026-12-16-restroom-pass-district-design.md` on `claude/lane-restroom-pass`, its section 4.1, finding F1), **goals are available only where the district is known, not assumed:** stamping on, the caller's district claim present, and the student's class record naming the same district. Otherwise every writer refuses and the student sees no goal card. This is the "district from its first write" rule made enforceable.

### `studentGoals/{goalId}`: one goal

| Field | Meaning |
| --- | --- |
| `district` | Stamped at the first write |
| `studentId`, `classId` | Whose, and in which class (the class decides the teacher who sees it) |
| `standard` | One TEKS code from the suggestions the server built |
| `start` | The estimate and recent accuracy when set, copied from the mastery profile at that moment |
| `target` | The band to reach (default: Mastered, or a recent-accuracy target; decision D3) |
| `plan` | One of the menu's ids, or the student's own words (at most 140 characters) |
| `startsAt`, `endsAt` | The cycle (default 21 days) |
| `status` | `active`, `met`, `movedUp`, `notYet`, `switched` (the last set only at the end or on a switch) |
| `createdAt`, `updatedAt` | |

Progress is **not stored**; it is read from the mastery profile and evidence events when shown, so it is never stale and never a second truth.

### `studentGoalCheckIns/{goalId}__{weekKey}`: one Friday look-back

| Field | Meaning |
| --- | --- |
| `district` | Stamped at the first write (its own stamp; it is not a subcollection that inherits) |
| `goalId`, `studentId`, `classId`, `weekKey` | |
| `helped` | One of the menu's ids, or "nothing yet" |
| `next` | `keep`, `raise`, `switch` |
| `snapshot` | This week's tries and right answers on the standard, computed by the server at the moment of the look-back |
| `createdAt` | |

### Retention and deletion

Kept with the student's other records and deleted with them: `permanentlyDeleteStudent` gains both collections in its list; `combineStudentAccounts` moves them to the kept account. A district's deletion covers them by their `district` field.

## 5. Who sees what

| Who | Sees |
| --- | --- |
| The student | Their own goals and look-backs |
| Their teacher (the class's) | The class's goals and look-backs; never another class's |
| A school or district administrator | **Counts only, no names:** students with a goal, goals met or moved up, by campus and course; a campus or course with fewer than 10 students is not shown (the small-numbers rule the restroom pass design uses, its section 7.4) |
| Families | Nothing at first. Later, a met goal could feed the family message's "good news" idea (decision D6) |

## 6. What it costs the first load: nothing

- **Student:** the "My goal" card is a separate chunk fetched only after Home has drawn and only when the server says goals are on for this student. It is started from a file already fetched later, not from Home's first-load files, as the restroom pass design does for its student starter (its section 11). The look-back is in the same chunk.
- **Teacher:** the Goals panel and view are lazy, loaded only when opened.
- No first-load file imports the goals modules or a copy of the district switch. `npm run check:first-load` must show the same first-load files and sizes before and after.

## 7. New server functions (named list)

1. `suggestMyGoals`: for the signed-in student, the three suggested standards with their plain-words "where you are", built from the mastery profile and recent evidence events. Reads only.
2. `setMyGoal`: creates the goal (one active goal per class at a time), stamping its district; refuses a standard that was not among the suggestions computed on the server at that moment.
3. `checkInMyGoal`: writes the week's look-back, stamping its district; one per goal per week.
4. `listMyGoals`: the student's goals with progress read at the moment.
5. `listClassGoals`: for the class's teacher, the class's goals, look-backs and the "stalled" flags; also feeds the printable appraisal page (rendered in the browser from this answer, no separate function).
6. *(Only if you want the administrator view now, decision D5)* `getGoalDistrictCounts`: counts with no names, by campus and course, with the small-numbers rule.

Changed, not new: `permanentlyDeleteStudent` (through its list of collections) and `combineStudentAccounts` (moves the records).

Every new function is wrapped in `withCallerDistrict`, is in `DISTRICT_FEATURE_FUNCTIONS` under `studentGoals`, and refuses where the district is not known (section 4).

**Rules:** two new blocks that refuse every browser read and write; all access is through the functions above.

**No nightly job.** A goal's end is read from `endsAt` when it is next shown; the status is set by the next `listMyGoals` or `listClassGoals` after the end, in a transaction.

## 8. The off switch

1. A district feature, `studentGoals: { requires: null, label: 'Student goal setting and tracking' }`, in `DISTRICT_FEATURES`. Off for every district until turned on. A record that does not store it reads it as off and stays valid (AGENTS.md, "District records").
2. A build constant, `STUDENT_GOALS_MAY_ASK`, off as shipped: while off, no device even asks whether goals are on.
3. The known-district condition of section 4.

While off: no card, no panel, every function refuses, nothing is written.

## 9. What the owner must decide

- **D1. Model A, B or C?** *Recommended: A, with B as its plan menu.*
- **D2. Cycle length.** *Recommended: three weeks, or the teacher's unit length when a unit is set.*
- **D3. What "met" means.** The Mastered band (estimate 85 and four eligible events), or a recent-accuracy target (for example 8 of the last 10)? *Recommended: either, whichever comes first; and "moved up" one band counts as success.*
- **D4. Should the Path lean toward the goal's standard?** A share of each week's sessions. *Recommended: yes, one session in four.*
- **D5. The administrator counts now or later?** *Recommended: later; the teacher view and the appraisal page first.*
- **D6. Families.** Tell families when a goal is met (through the family message feature, when that is on)? *Recommended: later, opt-in by the teacher.*
- **D7. The T-TESS wording** on the appraisal page: the owner checks the dimension names against the current rubric.
- **D8. Paid or core?** A district switch either way.

## 10. Smallest first slice

1. `suggestMyGoals` and `setMyGoal`, the `studentGoals` record with its district stamp and the known-district refusal, the tenancy inventory entry, and rules tests that the browser can neither read nor write it directly.
2. The student's "Pick one skill" card, behind both switches.
3. `listMyGoals` showing progress read from the mastery profile.

Slice 2: the Friday look-back. Slice 3: the teacher's view and the printable appraisal page. Slice 4 (if wanted): the administrator counts.
