# Student goal setting and tracking: a think-tank page for the owner

**Design only. No code, no rules, no deploy.** Written 2026-12-17 on `claude/lane-learning-designs`. Every name in the pictures is made up.

**Revised again 2026-12-17 after the third audit's read** (row at `20eb52a4` on `claude/lane-audit-three`): the class-move callers named; the deletion list chosen by how the records are keyed; why goals stay on a merge; district deletion and export by the existing scripts, said (corrected after the third audit's own correction, row at `7a3474a4`); status computed from `endsAt` at every read; `setMyGoal` no longer refuses a fair pick between two calls; "a skill I keep missing" added to the suggestions; D14 to D17 added.

**Revised 2026-12-17 after audit two's second read** (row at `02a8afa5` on `claude/lane-audit-two`, TAKE WITH CHANGES): the account of today's goal-like features corrected (1); how a goal ends is fixed against the mastery history, not the day someone opens it (4); merge, deletion and a class move are each decided and named (4); D4's server work and the grade sentence corrected (3, 7); the district work completed (7); five decisions added (9).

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
- **Two new kinds of record** (a third, `studentGoalSuggestions`, only if D17 is yes), all top-level, all stamped with their district at their first write, all written only by the server.
- **Five new server functions** (section 7), a sixth for district counts if you want that view, and a seventh if a teacher may end or edit a goal (D11).
- **Off switch:** a district feature, `studentGoals`, off for every district; and a build constant.
- **Your decisions:** section 9. The smallest first slice is in section 10.

## 1. What exists today (read in the code)

**Nothing lets a student set a learning goal.** The only student-set plan is the college, career and military readiness (CCMR) test plan. Everything else "goal-like" is set by the teacher or computed:

- **Weekly Path goal** (`src/platform/path/weeklyPathGoal.js`): a number of sessions a week (default 4, honors 5), set by the class's settings, counted from evidence (`deriveCompletionsFromEvidence`, line 378), graded 80% completion and 20% quality (`functions/shared/weeklyPathGrade.mjs` lines 127 to 133). Students see "0 of 4 done"; teachers see the weekly table.
- **TEAMS grade goals:** "you can still reach 70 or 80" targets computed for the student from their gradebook (`src/platform/student/teamsNextStepsModel.js` line 153; `planMyTeamsGrades` in `functions/shared/myTeamsGrades.mjs`). Grade goals, not learning goals.
- **A `studentGoal` reason already exists** in the Path's transfer framework (`src/platform/path/weeklyTransferFramework.js` line 39), unused by any goal record; a goal-led Path session (D4) would use it.
- **Streak, weeks hit** (`functions/shared/weeklyPathHistory.mjs`, `weeklyPathStreak` defined at line 164), shown on My Progress (`src/components/student/MyMathPathProgress.jsx` lines 148 to 161), with a badge.
- **Mastery by standard:** `studentMasteryProfiles/{studentId}`, rewritten after each answer. "Mastered" needs an estimate of 85 or more and four eligible events (`functions/shared/masteryRule.mjs`). A weekly history is kept in `studentMasteryHistory` (`functions/shared/masteryHistory.mjs`), and My Progress compares this week with four weeks ago. The full standards dashboard is teacher-only (`src/TexasStandardsDashboard.jsx`).
- **Evidence events** for every finalized answer: `grades/{studentId}/evidenceEvents`, carrying the standards (`alignmentKeys`), the source (assignment, Path session, week), and the support used (`functions/shared/attemptEvidenceEvent.mjs`).
- **The CCMR plan is the pattern to copy:** `studentCcmrPlans/{studentId}` with `goals`, `testDate`, `testFramework` (`functions/shared/ccmrPlan.mjs`), written only by the `setMyCcmrPlan` callable (`functions/mathPathFunctions.js` lines 1466 to 1488), stamped with `districtStampFor` inside a transaction, listed as `'district'` in `tests/platform/tenancy/tenancyInventory.mjs` line 172.
- **Growth rewards** (`functions/shared/growthRewardRules.mjs`) already reward retests, corrections, Path weeks and mastered skills.
- **The planned student view** (`docs/plans/2026-12-14-student-view-design.md`) has no *learning* goal; it lists the TEAMS grade "goals" in the Report card row (line 190). Its Home's right column and My Path → My Progress are the natural places for a learning goal. **The teacher's one-student page** (`docs/plans/2026-12-07-teacher-view-redesign.md` line 86) has tabs where a Goals panel fits. **The family message** ideas (`docs/plans/2026-12-08-family-message-creator.md` lines 286 to 302) include "did it work?" evidence and good-news notes, which a met goal could feed later.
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

**A goal never counts toward a grade.** It is not sent to Classroom or any gradebook. (If D4 is yes, the Path sessions it leans toward count in the weekly Path grade as any session does; section 7.)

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

### How a goal ends: against the mastery history, not the day it is opened

There is no nightly job, so a goal's verdict must not depend on when someone next looks. **The verdict is measured against `studentMasteryHistory/{studentId}`** (`functions/shared/masteryHistory.mjs`), which already keeps each week's estimate and status per standard: **the latest week on or before `endsAt`** decides `met`, `movedUp` or `notYet`, compared with `start` (a history is written only in weeks with work, so the week containing `endsAt` may not exist). A goal opened three weeks late gets the same verdict as one opened on the day. The first function that reads an ended goal (`listMyGoals`, `listClassGoals` or `getGoalDistrictCounts`) settles it in a transaction, and writes the verdict and the week it was read from. **The district counts settle every ended goal they count**, so a goal nobody opens is not left `active` in them. A student with no mastery-history week at `endsAt` (no work at all) is `notYet`.

**Status is computed at every read, never trusted from storage.** Every function that returns a goal (the counts included) computes "ended" from `endsAt` and the verdict from the mastery history, whatever `status` holds; the stored `status` is only a cache the first reader writes. So a goal nobody opens is counted correctly, and the teacher's "stalled" flag (two weeks with no movement in the history) never ages wrongly.

### Retention, deletion, merge and a class move

- **Deletion.** Both collections join `STUDENT_QUERY_COLLECTIONS` in `functions/lib/admin.js` (line 5; deleted by a `studentId` query, since neither record's id is the student's id, so not `STUDENT_DIRECT_COLLECTIONS`), and the pre-production reset list `PREPRODUCTION_RESET_COLLECTIONS` (line 83, used by `resetPreproductionTestData`), with the deletion seed and the test that holds those lists' shapes. `permanentlyDeleteStudent` reaches them through those lists. **A district's deletion** is the operator script `purgeDistrictData` (`scripts/lib/districtPurge.mjs` line 238), which deletes by the district export's walk (`scripts/lib/districtExport.mjs`), checked against the tenancy inventory: every collection listed `'district'` there, these included, is covered with no change. A district export exists the same way; there is no per-student export, so nothing to add there.
- **Merging two accounts: they stay.** `combineStudentAccounts` leaves mastery and CCMR plans with the retired account (`COLLECTIONS_THAT_STAY`, `functions/shared/studentAccountMerge.mjs` line 191: "Teacher plans for the retired ID"). A goal is measured against mastery, and its `start` was copied from the retired account's mastery, so moving it would move it away from the history it is measured against. **Goals and look-backs stay with the retired account** (the first version said they move; the third audit noted the pattern it copies does the opposite), added to `COLLECTIONS_THAT_STAY` with that reason; the kept account starts with no goal and the student sets one at the next cycle (decision D10).
- **A class move.** `reauthorizeStudentRecords` (`functions/accountsFunctions.js` line 120; called by `saveClass` around line 1188, `setStudentClass` around 2017 and `combineStudentAccounts` around 3741) re-copies access for the CCMR plan and mastery records when a student changes class. Goals carry `classId`, and the class decides which teacher sees them. **An active goal follows the student:** the move rewrites its `classId` and its check-ins' in the same function, so the new teacher sees it and the old one no longer does (decision D9).
- **How long an ended goal is kept** (decision D12). **No yearly deletion of student records exists today**; records are kept until the student is deleted. So the first build keeps goals the same way. A yearly clean-up would be a new scheduled function, `tidyStudentGoals`, named here only if D12/D14 ask for it.

## 5. Who sees what

| Who | Sees |
| --- | --- |
| The student | Their own goals and look-backs |
| Their teacher (the class's) | The class's goals and look-backs; never another class's |
| A school or district administrator | **Counts only, no names:** students with a goal, goals met or moved up, by campus and course; the platform's own small-numbers rule from the pilot report (`functions/shared/pilotReport.mjs` lines 21 to 31): every count rounded to the nearest 5, shares computed from rounded counts, and a figure from fewer than 10 students not shown |
| Families | Nothing at first. Later, a met goal could feed the family message's "good news" idea (decision D6) |

## 6. What it costs the first load: nothing

The audit confirmed this holds as a plan; it is kept, with the one condition made explicit. Student Home is static from `src/App.jsx`, so:

- **Student:** the "My goal" card is a separate chunk fetched only after Home has drawn and only when the server says goals are on for this student. It is started from a file already fetched later, not from Home's first-load files, as the restroom pass design does for its student starter (its section 11). The look-back is in the same chunk. **No static module changes**: the goal records are read only through the functions, so nothing in the envelope, draft or attempt modules changes.
- **Teacher:** the Goals panel and view are lazy, loaded only when opened.
- No first-load file imports the goals modules or a copy of the district switch. `npm run check:first-load` must show the same first-load files and sizes before and after.

## 7. New server functions (named list)

1. `suggestMyGoals`: for the signed-in student, the three suggested standards with their plain-words "where you are", built from the mastery profile and recent evidence events, **and one "a skill I keep missing"**: the standard of the items they most often got wrong on recent assignments, which is what students recognise. Reads only.
2. `setMyGoal`: creates the goal (one active goal per class at a time), stamping its district. It accepts any standard the student has recent evidence on and has not mastered, **not only the exact three suggested**, so an answer that lands between `suggestMyGoals` and `setMyGoal` and shifts the middle band never refuses a fair pick. No suggestion is stored.
3. `checkInMyGoal`: writes the week's look-back, stamping its district; one per goal per week.
4. `listMyGoals`: the student's goals with progress read at the moment.
5. `listClassGoals`: for the class's teacher, the class's goals, look-backs and the "stalled" flags; also feeds the printable appraisal page (rendered in the browser from this answer, no separate function). **The printable page leaves out the student's own words by default** (D15); it shows the standard, start, now and the plan's menu choice.
6. *(Only if you want the administrator view now, decision D5)* `getGoalDistrictCounts`: counts with no names, by campus and course, with the small-numbers rule; settles every ended goal it counts (section 4).
7. *(Only if D11 lets a teacher end or edit a goal)* `updateClassGoal`: the class's teacher ends a goal, or clears the student's own words; written with an audit field (who, when).
8. *(Only if D17 says yes)* `suggestClassGoal`: the class's teacher suggests one standard to one student with one tap; the student sees it first in their list and still chooses. **Kept until the student's next `suggestMyGoals` call** in a third small record, `studentGoalSuggestions/{classId}__{studentId}` (one per student per class: the standard, who suggested it, when), stamped with its district at its first write by `districtStampFor`, listed `'district'` in the tenancy inventory, in `STUDENT_QUERY_COLLECTIONS` and `PREPRODUCTION_RESET_COLLECTIONS`, refused to every browser by the rules, and deleted when the student sets a goal or after 21 days, whichever is first (checked at read, like a goal's end).

Changed, not new:
- `permanentlyDeleteStudent`: through the lists in `functions/lib/admin.js` (section 4).
- `combineStudentAccounts`: through `COLLECTIONS_THAT_STAY` in `functions/shared/studentAccountMerge.mjs` (the records stay).
- `reauthorizeStudentRecords` (`functions/accountsFunctions.js` line 120) and the class-move functions that call it (line 1172): an active goal follows the student.
- *(Only if D4 is yes)* the Path's weekly plan: today it is built in the browser (`src/platform/path/weeklyPathGoal.js`, `buildWeeklyGoal`), which cannot read a goal under this page's rules. So `listMyGoals` hands the active goal's standard to the browser, the plan builder takes it as an input with the reason `studentGoal` (`weeklyTransferFramework.js` line 39), and where the server freezes the week (`weeklyPathGoalSnapshots`, `functions/mathPathFunctions.js` line 1296) it reads the goal the same way.

**The grade sentence, corrected.** A goal itself never counts toward a grade, and nothing about a goal is sent to Classroom or any gradebook. But if D4 is yes, the Path sessions that lean toward the goal are ordinary Path sessions, and the weekly Path *is* graded (`functions/shared/weeklyPathGrade.mjs` lines 127 to 133); they count there exactly as any session does.

**District work, all of it** (the `setMyCcmrPlan` pattern, plus):
- both collections listed `'district'` in `tests/platform/tenancy/tenancyInventory.mjs`, and every new function in that file's function list;
- their entries in `scripts/lib/districtDataMapNotes.mjs`;
- the rules blocks in `firestore.rules` **and** in `firestore.rules.district-draft` (which holds `studentCcmrPlans` too), with cases in the rules-coverage test and in `npm run test:rules`;
- one composite index for `listClassGoals` (`studentGoals` by `district`, `classId`, `status`) in `firestore.indexes.json`, deployed before the functions.

Every new function is wrapped in `withCallerDistrict`, is in `DISTRICT_FEATURE_FUNCTIONS` under `studentGoals`, and refuses where the district is not known (section 4).

**Rules:** two new blocks that refuse every browser read and write; all access is through the functions above.

**No nightly job.** A goal is settled, against the mastery history at `endsAt`, by the first function that reads it after its end (section 4).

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
- **D9. A class move:** the active goal follows the student to the new class and teacher, or ends as `switched`? *Recommended: it follows, and the new teacher sees a "moved from another class" note.*
- **D10. Merging two accounts:** goals stay with the retired account (as mastery and CCMR plans do), or move? *Recommended: stay; the kept account sets a new goal at the next cycle.*
- **D11. May a teacher end or edit a goal,** and is the student's own plan text (140 characters) checked? *Recommended: the teacher may end a goal and clear the text, with an audit field; the text passes the platform's existing typed-entry guard and is shown only to the student and their teacher.*
- **D12. How long an ended goal is kept** (one decision with retention of a minor's words and look-backs, which the first revision listed again as D14). *Recommended: as long as the student's other records for now, since no yearly deletion exists; the student's own words cleared when the goal ends (by the first read after `endsAt`); a yearly clean-up, a new scheduled function `tidyStudentGoals`, only if you want one.*
- **D14.** *(Merged into D12.)*
- **D15. The student's own words on the printable appraisal page.** *Recommended: left out by default; the page shows the standard, start, now and the plan's menu id only.*
- **D16.** *(Merged into D9.)*
- **D17. A one-tap teacher suggestion** of a goal to a student. *Recommended: yes, later; it keeps the teacher's effort near zero while letting them steer.*
- **D13. What the end verdict is measured against:** the mastery history's week at `endsAt` (this design), or the moment it is read? *Recommended: the history, so a late reader gets the same verdict.*

## 10. Smallest first slice

1. `suggestMyGoals` and `setMyGoal`, the `studentGoals` record with its district stamp and the known-district refusal, the tenancy inventory entry, and rules tests that the browser can neither read nor write it directly.
2. The student's "Pick one skill" card, behind both switches.
3. `listMyGoals` showing progress read from the mastery profile.

Slice 2: the Friday look-back. Slice 3: the teacher's view and the printable appraisal page. Slice 4 (if wanted): the administrator counts.
