# Teacher settings: an investigation and a design

Written 25 December 2026 by the Teacher settings lane, read on `main` at `6542e086487e132ddb910dacb32ac95466f08306`. **A design only. It builds nothing, and nothing on it is approved.**

## The owner's words

The owner, 25 December 2026, about 16:30 UTC (`docs/commercial/owner-decisions.md` on `claude/district-platform-phase2`):

> "This is for later Ive been meaning to ask you I want the platform to be somewhat open ended. On many of the design choice I had to choose what I wanted and other teacher might want to choose differently we should leave some defaults but the ability for teacher to change these settings. For example how late work works. How many days the students get how many points a student loses after each day. How and if late pass are allowed and how they function if they can only let a student get full credit on a late assignment that is still available vs reopening assignments that have expired. How assignments are built with the different sections let the teacher customize the configurations themselves with the classwork, or guided notes, or practice or homework Etc. With so many options the embedded AI needs to be able to toggle these settings for the teacher instead of having the teacher go in and swim through the mountains of options. This is what will help set us apart. The foundation will be built but teachers or administrators can configure the platform how they wish and do so with AI."

And:

> "This also needs to be investigated more and thought through because there are more many more decisions that should be customizable for the teacher."

The page he recorded it on adds: "It is a direction for later: an investigation and a design are asked for, and no build, merge or switch is approved by it."

## The short answer

- **Yes, this can be done**, and it needs no second copy of the platform. Each choice becomes a setting whose default is today's value.
- **A late answer earns full credit today**, until the assignment's last day. After that it earns nothing. No rule takes points off for each day.
- **The "share of the grade" for each section is not used by any grade today.** The numbers are in the code, but a lesson's grade is the sum of its questions' values. So "Classwork is 40%" would be a new rule, not a new number.
- **Most grades are worked out again each time they are shown.** So a setting must be written onto the lesson when it is assigned. If a grade read the class's setting live, changing the setting would change old grades.
- **The first piece to build** is small: a teacher's own starting values for a new lesson (due date, last late day, Warm-Up and exit ticket minutes, how many questions). It changes no grading rule.
- **The AI proposes and the teacher confirms.** It uses the same door, and the same permission check, as the screen.

## What was already known, checked again

| Said in the work order | Found |
| --- | --- |
| The Late Pass has four class settings | Confirmed: on or off, open at once 1 to 4, a week 1 to 7, on one assignment 1 or 2 (`functions/shared/latePassStore.mjs:890-894`). The 24 hours, the sections and full credit are fixed (`functions/shared/latePass.mjs:47`, `:137`). |
| No rule takes points off per day | **Confirmed.** Searched `src` and `functions` (`.js`, `.jsx`, `.mjs`) for `daysLate`, `late penalty`, `latePenalty`, `pointsPerDay`, `lateFactor`, `lateMultiplier`, `lateCredit`, `maxLate`: no result. A wider search for "late" near "penalty", "deduct", "percent" or "credit" found only sentences saying late work still earns credit. |
| Tries, hints, feedback and the share of the grade are fixed for each kind of section | Confirmed for tries, hints and feedback, with one exception: a lesson file may say `gradingPolicy.attemptPolicy: "unlimited"` (`functions/shared/activityPolicies.mjs:191`). **Corrected for the share:** `compositeWeight` is read only by `src/platform/publishing/compositeGradeCalculator.js:28`, and nothing in `src` or `functions` calls that file; only tests do. |

**What a late answer earns today**

| When the answer is given | What it earns | Where |
| --- | --- | --- |
| By the due date | Full credit for what is right | `src/assignmentLifecycle.js:184-192` |
| After the due date, by the last late day | The same. The lesson is marked late; the grade is not lowered | `src/assignmentLifecycle.js:210` |
| After the last late day (or after the due date when no late day is set) | Nothing. It is practice only | `src/assignmentLifecycle.js:209-210`, `src/assignmentDestinations.js:132-141` |
| Finished in time but arriving more than 10 minutes after the close | Counts if the server already held the same answer; otherwise it waits for the teacher | `functions/shared/lateArrivals.mjs:18`, `:33` |
| Warm-Up or exit ticket after its class window | Nothing by itself. Recovery is the second chance | `functions/shared/sectionDeadline.mjs:219`, `:400` |

One unused rule about points was found. It takes points off for unexcused **absences**, not for late days. It is off, and nothing calls it (`src/platform/attendance/absencePolicy.js:70-75`, `:175`).

---

## Part 1. The inventory

**How to read it.** "Who sets it" is the proposal: the highest level that should choose, with lower levels in brackets where they may choose too. "Grade" says whether the setting can change a grade. "Today" gives the value now, and says where a teacher can already change it.

Table A lists the choices that are fixed in code, or can be changed only lesson by lesson with no class default. Table B lists the settings a teacher can already make for a class.

### A. Fixed today, or with no default a teacher can set

**Late work**

| # | Choice | Today | Where | Who sets it | Grade |
| --- | --- | --- | --- | --- | --- |
| S1 | Days until a new lesson is due | Tomorrow, 11:59 pm. Editable on each lesson | `src/platform/assignments/assignmentDateDefaults.js:20-21` | Teacher (class, assignment) | No |
| S2 | How long late work is taken | 7 days after the day it is made, 11:59 pm. Editable on each lesson | `src/platform/assignments/assignmentDateDefaults.js:24-25` | Teacher (class, assignment); district may set limits | Yes |
| S3 | Points lost for each day late | None. No such rule exists | Not found; searches above | Teacher (class, assignment); district may set limits | Yes |
| S4 | The lowest a late penalty can take an answer to | None. No such rule | Not found | Teacher; district may set limits | Yes |
| S5 | What counts as a day: calendar days, school days or class meetings | Days late are not counted. School days are known (`functions/shared/schoolYearCalendar.mjs:122`) | Not found | District (teacher) | Yes |
| S6 | Minutes allowed for a slow connection after the close | 10 | `functions/shared/lateArrivals.mjs:18` | Platform | Yes |
| S7 | Extra class meetings for each one missed, and the most | 1 for 1, at most 5; for unexcused absences too | `src/platform/attendance/absencePolicy.js:62-65` | District (teacher may give more) | Yes |
| S8 | The longest extension a teacher may give one student | 60 days | `functions/shared/teacherExtension.mjs:17` | District | Yes |

**Late Pass**

| # | Choice | Today | Where | Who sets it | Grade |
| --- | --- | --- | --- | --- | --- |
| S9 | How a Late Pass works: reopens closed work, or gives full credit on late work still open | Only reopens closed work. The second is refused as "still open" | `functions/shared/latePass.mjs:406` | Teacher (class) | Yes |
| S10 | Hours a pass lasts | 24 | `functions/shared/latePass.mjs:47` | Teacher (class) | Yes |
| S11 | Sections a pass reopens | Classwork and Practice | `functions/shared/latePass.mjs:137` | Teacher (class), from those two only | Yes |
| S12 | The most a passed answer can earn | Full credit | `functions/shared/latePass.mjs:2` | Teacher (class) | Yes |
| S13 | Passes given for each marking period | 4, given once by the owner | `functions/shared/latePass.mjs:120-123` | Teacher (class); district may set limits | Yes |
| S14 | Whether a make-up lesson takes a pass | No, unless the teacher says so on the lesson | `functions/shared/latePass.mjs:193-197` | Teacher (class, assignment) | Yes |
| S15 | What an unused pass is worth | 25 Class Points, paid by hand, not announced | `functions/shared/latePass.mjs:134` | Teacher (class) | No |
| S16 | Whether a pass can be ended early | No (built, switched off) | `functions/shared/latePass.mjs:105` | Platform | Yes |

**Sections: which, in what order, and what they are called**

| # | Choice | Today | Where | Who sets it | Grade |
| --- | --- | --- | --- | --- | --- |
| S17 | Sections in a new lesson | Warm-Up, Classwork, Practice, DOL on; Quiz and Test off. Editable on each lesson | `src/components/teacher/assignmentCreatorPlan.js:3-10` | Teacher (class, assignment) | Yes |
| S18 | Questions in each section | 3, 6, 8 and 2 (Quiz 8, Test 15). Editable on each lesson | `src/components/teacher/assignmentCreatorPlan.js:4-9` | Teacher (class, assignment) | Yes |
| S19 | Order of sections | Warm-Up, Classwork, Practice, Exit ticket. The same list is written again in five other files | `src/platform/student/lessonSections.js:33` | Teacher (class) | No |
| S20 | Names students read | "Warm-Up", "Classwork", "Practice", "Exit ticket" | `src/platform/student/studentWords.js:36-43` | District (teacher may choose from a list) | No |
| S21 | Homework as a section of its own | None. "Practice" is used, with a second due date for Google Classroom only | `src/app/teacher/workspaceAssignmentActions.js:445` | Teacher (class) | Yes |
| S22 | Same questions for all, or a different version each | Practice differs; the rest are shared. Editable on each lesson | `src/components/teacher/assignmentCreatorPlan.js:4-7` | Teacher (class, assignment) | No |
| S23 | Whether Classwork and Practice start open or locked | Open. Editable on each lesson | `src/components/teacher/LessonPreflightModal.jsx:182` | Teacher (class, assignment) | No |
| S24 | Tips (guided notes) in Classwork and Practice | Automatic in Classwork, off in Practice. Editable on each lesson | `src/components/teacher/LessonPreflightModal.jsx:184` | Teacher (class, assignment) | No |
| S25 | Minutes the Warm-Up opens before class | 7. Editable on each lesson | `functions/shared/sectionDeadline.mjs:221` | Teacher (class, assignment) | No |
| S26 | Minutes into class the Warm-Up closes | 10. Written into every new lesson; no box for it | `functions/shared/sectionDeadline.mjs:220`, `src/app/teacher/workspaceAssignmentActions.js:425` | Teacher (class, assignment) | Yes |
| S27 | Minutes to work on the exit ticket | 10. Editable on each lesson | `functions/shared/sectionDeadline.mjs:431` | Teacher (class, assignment) | Yes |
| S28 | Minutes before the bell it closes | 5. Editable on each lesson | `functions/shared/sectionDeadline.mjs:432` | Teacher (class, assignment) | Yes |
| S29 | What counts as finishing Classwork | 10 minutes of work and 80% of questions tried. Affects only a lesson that another must follow, and no screen sets that today | `functions/shared/assignmentProjections.mjs:37-38` | Teacher (class) | No |

**Tries, hints and feedback**

| # | Choice | Today | Where | Who sets it | Grade |
| --- | --- | --- | --- | --- | --- |
| S30 | Tries in Warm-Up, Classwork and Practice | 3 each. A lesson file may say unlimited; no screen does | `functions/shared/activityPolicies.mjs:37`, `:50`, `:76` | Teacher (class, assignment) | Yes |
| S31 | Tries on an exit ticket | 1 | `functions/shared/activityPolicies.mjs:63` | Teacher (class), 1 or 2 | Yes |
| S32 | Tries on a question answered only by choosing | 1, whatever the section | `functions/shared/attemptPolicy.mjs:170` | Platform | Yes |
| S33 | What a right answer on a later try is worth | Full credit on any try | `functions/shared/attemptPolicy.mjs:696-698` | Teacher (class) | Yes |
| S34 | The most partial credit for an unfinished answer | 90% | `functions/shared/attemptPolicy.mjs:602-607` | Platform (whether partial credit is given at all: teacher) | Yes |
| S35 | A new question after the last try | Yes in Warm-Up, Classwork and Practice, when a new version can be made | `functions/shared/activityPolicies.mjs:38`, `:51`, `:77` | Teacher (class) | Yes |
| S36 | Hints, by section | On in Warm-Up, Classwork and Practice; off in exit ticket, quiz and test | `functions/shared/activityPolicies.mjs:40`, `:53`, `:66`, `:79` | Teacher (class), except quiz and test | No |
| S37 | How hints open | The first on request, one more after each try, 6 at most | `src/platform/supports/hints/questionHints.js:48`, `:333-336` | Teacher (class) | No |
| S38 | Worked examples | Open by themselves in Classwork, on request in Practice, never in exit ticket, quiz or test | `src/platform/supports/workedExample/examplePlayer.js:86`, `:114-121` | Teacher (class), except quiz and test | No |
| S39 | When an exit ticket shows what was right | After it is submitted | `functions/shared/activityPolicies.mjs:65` | Teacher (class) | No |
| S40 | When a quiz shows what was right | When the teacher releases it | `functions/shared/activityPolicies.mjs:91` | Teacher (class) | No |

**The grade**

| # | Choice | Today | Where | Who sets it | Grade |
| --- | --- | --- | --- | --- | --- |
| S41 | Share of the lesson grade for each section | None is applied. Every question counts by its value, so a section's share is the sum of its questions | `functions/lib/questionWeights.js:26-42`; the unused numbers are at `functions/shared/activityPolicies.mjs:43`, `:56`, `:69`, `:82` | Teacher (class, assignment) | Yes |
| S42 | Whether the Warm-Up counts for right answers, for trying, or not at all | For right answers, like every other question | `functions/functionsCommon.js:379-398` | Teacher (class) | Yes |
| S43 | How a question's value is set | By how much work it takes, 1 to 8. A teacher may change one question, 0.25 to 20 | `functions/shared/questionValue.mjs:90-91`, `functions/shared/questionValueLimits.mjs:12-13` | Teacher (class): by work, or all equal | Yes |
| S44 | Rounding | To the nearest whole number | `functions/lib/questionWeights.js:42` | District | Yes |
| S45 | Points for a lesson in Google Classroom | 100. A Warm-Up posted alone is out of 5 | `src/platform/publishing/publicationPlanner.js:72`, `functions/shared/activityPolicies.mjs:43` | Teacher (class) | Yes, in Classroom |
| S46 | Passing score | 70. A district setting exists, but the number is also written in at least five other places | `functions/shared/districtProfile.mjs:105`; also `functions/shared/testCyclePolicy.mjs:21`, `functions/shared/weeklyPathGrade.mjs:133`, `functions/shared/teamsLongGame.mjs:29`, `src/platform/teacher/assignmentProgress.js:29`, `src/platform/teacher/nextView/gradebookGridModel.js:20` | District | Yes |
| S47 | The most a make-up can raise a grade to | 70 unless the teacher types another for that rule | `functions/shared/teamsMakeupRules.mjs:66` | District (teacher) | Yes |
| S48 | How a class average is made: Daily and Test | 60% and 40%, matching the district's gradebook | `functions/shared/myTeamsGrades.mjs:50` | District | Shown only |
| S49 | Semester grade | 80% marking periods, 20% exam | `functions/shared/teamsLongGame.mjs:30-31` | District | Shown only |

**Second chances: Recovery and retests**

| # | Choice | Today | Where | Who sets it | Grade |
| --- | --- | --- | --- | --- | --- |
| S50 | Whether a missed Warm-Up or exit ticket can be recovered | Yes, once. A lesson file can change it; no screen can | `functions/shared/recoveryPolicy.mjs:56-57` | Teacher (class, assignment) | Yes |
| S51 | The most a Recovery can earn | Warm-Up 85, exit ticket 90, excused absence 100 | `functions/shared/recoveryPolicy.mjs:71-78` | Teacher (class); district may set limits | Yes |
| S52 | What Practice opens a Recovery | 7 of the last 8 right without help, within 21 days | `functions/shared/recoveryPolicy.mjs:58-67` | Teacher (class) | Yes |
| S53 | Defaults for a retest: passing score, most it can earn, replace or average, review and corrections needed | 70, 70, replace if higher, yes, yes. Editable on each Test | `functions/shared/testCyclePolicy.mjs:21`, `:33`, `:64`, `:145`, `:159` | District (teacher, assignment) | Yes |
| S54 | Mix of a retest | 70% weak skills, 30% others | `functions/shared/testCyclePolicy.mjs:36-37` | Teacher | Yes |

**Mastery and My Math Path**

| # | Choice | Today | Where | Who sets it | Grade |
| --- | --- | --- | --- | --- | --- |
| S55 | What each mastery word needs | Mastered 85, Secure 70, Developing 50, with 4 pieces of work and 2 without help | `functions/shared/masteryRule.mjs:26-38` | Platform | No |
| S56 | How much each kind of work counts toward mastery | Test 1.4, quiz 1.35, exit ticket 1.25, Practice 1, Classwork 0.9, Warm-Up 0.8, Live Challenge 0.7 | `functions/shared/masteryScoring.mjs:65-67` | Platform | No |
| S57 | When a mastered skill is checked again | 14, 30, then 60 days | `src/platform/retention/retentionScheduler.js:5-9` | Teacher (class) | No |
| S58 | How the weekly Path grade is made | 80% finishing, 20% how well; finishing everything gives at least 80. A class can store other numbers; no screen offers them | `functions/shared/weeklyPathGrade.mjs:127-134`, `:257` | Teacher (class) | Yes |
| S59 | Sessions a week when the teacher has not chosen | 4, or 5 for Honors | `src/platform/path/weeklyPathGoal.js:66-71` | Teacher (class) | Yes |
| S60 | Misses before a session goes back to an earlier skill | 2 | `functions/shared/pathSessionRouting.mjs:53` | Platform | No |

**Rewards**

| # | Choice | Today | Where | Who sets it | Grade |
| --- | --- | --- | --- | --- | --- |
| S61 | Price of a Practice Pass | 100 Class Points | `functions/shared/classPointRewards.mjs:36` | Teacher (class) | Yes |
| S62 | Points for growth: retest, corrections, weekly Path, a new skill | 15 or 20, 10, 10 (15 for a run of weeks), 5 | `functions/shared/growthRewardRules.mjs:110-117` | Teacher (class) | No |
| S63 | Reasons a teacher can give points | A fixed list, and "custom" | `functions/shared/classPoints.mjs:41-55` | Teacher | No |
| S64 | The most points in one award | 20 | `functions/shared/classPoints.mjs:102` | Platform | No |
| S65 | Whether a class uses points at all | Always on. No switch found | Not found: searched `functions/shared/districtFeatures.mjs` and `classPoints.mjs` | Teacher (class) | No |

**Live Challenge**

| # | Choice | Today | Where | Who sets it | Grade |
| --- | --- | --- | --- | --- | --- |
| S66 | Rounds, seconds and when a round closes | 10, 45, 70% answered. Editable for each game; not remembered | `functions/shared/liveChallenge.mjs:22-29` | Teacher | No |
| S67 | How much speed counts | 20%, at most 50%. Editable for each game | `functions/shared/liveChallengeExperience.mjs:9-10` | Teacher | No |
| S68 | Names shown | Code names. Editable for each game | `functions/shared/liveChallengeExperience.mjs:40-43` | Teacher; district may lock to code names | No |
| S69 | Places shown | The top few. Remembered on that computer only | `functions/shared/liveChallengePrivacy.mjs:34`, `src/components/liveChallenge/LiveChallengeTeacher.jsx:289` | Teacher; district may lock to the top few | No |
| S70 | Points for playing | Finisher 2, accuracy 3, comeback 2 | `functions/shared/liveChallengeRewardRules.mjs:206-225` | Teacher | No |

**Calculator**

| # | Choice | Today | Where | Who sets it | Grade |
| --- | --- | --- | --- | --- | --- |
| S71 | Calculator when neither the question nor the lesson says | Basic. A lesson can set another | `src/platform/policies/calculatorPolicy.js:138`, `src/components/teacher/preflightV5Review.js:11-18` | Teacher (class, assignment), never in grades 6 and 7 | No |

**Reports, alerts and secure Tests**

| # | Choice | Today | Where | Who sets it | Grade |
| --- | --- | --- | --- | --- | --- |
| S72 | When a student is listed as not finishing enough | Under half finished, with at least 3 lessons due | `src/platform/teacher/nextView/unfinishedDueWork.js:32`, `:53` | Teacher | No |
| S73 | When a skill is called strong, or needs teaching | 80 and 70 | `src/platform/caseReview/skillAnalysis.js:33-34` | Platform | No |
| S74 | Papers made with a lesson | Lesson notes on; worksheets and answer key off. Editable on each lesson | `src/components/teacher/assignmentCreatorPlan.js:50-55` | Teacher | No |
| S75 | Warnings before a secure Test pauses | The third pauses it | `functions/lib/secureExam.js:18` | District, 2 to 5 | No |

**That is 75 choices.** By the proposal, nine stay the platform's: S6, S16, S32, S34, S55, S56, S60, S64 and S73. The other 66 are too many for one screen, which is why parts 5 and 6 matter.

### B. Settings a teacher can already make for a class

The new teacher view lists these on one page, Class settings, but each still opens its own screen (`src/platform/teacher/nextView/classSettingsModel.js:24-54`).

| # | Setting | Where it is kept |
| --- | --- | --- |
| E1 | Late Pass: on or off, at once, a week, on one assignment | `latePassClassPolicies/{class}` |
| E2 | Practice Pass: how many in a marking period (3 unless changed), and what it sends to the gradebook | `teamsSyncClasses/{class}` (`functions/shared/teamsPracticePass.mjs:46`, `:62`) |
| E3 | Rewards list and prices, 10 to 500 | `classRewardCatalogs/{class}` |
| E4 | Weekly Path: sessions 3 to 6, due day, who picks the skills, college readiness work | `settings/weeklyPathGoals` |
| E5 | Pacing | `settings/classPacing` |
| E6 | A skill opened, hidden or put first | `settings/skillOverrides` |
| E7 | Bell schedule | `settings/classSchedule` |
| E8 | Marking periods | `settings/gradingPeriods` |
| E9 | Course and level of a period | `settings/courseProfiles` |
| E10 | Library folders | `settings/assignmentFolders` |
| E11 | How lessons go to the gradebook, make-up rules, semester notices | `teamsSyncClasses/{class}` |
| E12 | How Google Classroom topics are named | `teacherPreferences/{teacher}` |
| E13 | Name and tutoring times in family messages | `familyOutreachSettings/{teacher}` |

These 13 stay where they are kept. The new design gives them one list and one AI, not a new home.

---

## Part 2. What must not be a setting

No level can change these: not a teacher, not a district, not the AI.

| Not a setting | Why |
| --- | --- |
| Whether one student can see another's grade, work or supports | Student privacy law, and the promise in the privacy papers. Nobody can agree to this for another family |
| Who may read a student's record, and how long records are kept | Set by the district's agreement and by law, not by a classroom choice |
| What is sent to an outside AI | The district's agreement lists every outside service. A district can only turn the AI off |
| The protections of a secure Test: one session, answers kept on the server, no hints, answers shown only on release | "Nothing about the secure Test is configurable" is already the rule in the code (`functions/shared/testCyclePolicy.mjs:127-128`, `:151-157`). A weaker secure Test is not a secure Test |
| A student's accommodations: extra time, fewer questions, a calculator, extra tries | They are the student's legal right. A class setting may give more, never less (`functions/shared/supportDeadline.mjs`, `sectionDeadline.mjs:143-160`) |
| No calculator in grades 6 and 7 | The owner's rule, and the state test's (`functions/shared/courseCalculatorRule.mjs:23`). Only an accommodation passes it |
| That a second chance never lowers a grade | Recovery, retests and Late Pass all keep the higher score (`functions/shared/sectionRecoveryGrade.mjs:56`, `functions/shared/testCyclePolicy.mjs:52-57`). Google Classroom also refuses to lower one |
| That a student is told a rule before it costs them points | Fairness. See part 4 |
| What the mastery words mean (S55, S56) | One teacher's "Mastered" must mean the same as another's, or a skill map, a district report and a move between classes stop making sense |
| A teacher's goals | **Goal setting stays the teacher's own.** The owner, 22 December 2026: "it should not be dictated by administration." No district level exists for it, so there is nothing to lock |

---

## Part 3. How the levels combine

### The rule

Read from the top. The first level that has something to say wins:

1. **The student's own**: an accommodation, an extension, an excusal. It can only help.
2. **The assignment**: what the teacher chose on that lesson.
3. **The class.**
4. **The teacher**: "all my classes".
5. **The school**, only where a district uses schools.
6. **The district.**
7. **The platform's default**, which is today's value.

A district can do three things to a setting:

- **Suggest** a starting value. Teachers may change it.
- **Limit** it. For example, "between 0 and 10 points a day".
- **Lock** it. The screen shows the value with "Set by your district", and the AI says the same.

When a lock or limit is added later, a teacher's old value is kept but not used. If the district lifts the lock, it comes back. Nothing is deleted.

A district cannot lock a teacher's goals, or anything in part 2.

### The default is exactly today

- Only a choice is stored. A teacher who has chosen nothing has no record.
- With nothing stored, the rule returns **the very same object** the code uses today. The code already does this for unlimited tries: "Called with a role alone it returns exactly the object it always did" (`functions/shared/activityPolicies.mjs`, `:166-167`).
- One test holds every default equal to the constant in table A. Another marks a set of saved lessons with the settings code in and out, and every grade must be equal.

### Where it is kept

This builds on the decided settings design (`docs/plans/2026-12-10-district-settings-per-district-design.md`, decisions P1 to P6). Nothing there changes.

| Level | Kept at | Written by |
| --- | --- | --- |
| District | `districts/{id}/settings/teaching`, beside `policy` | The server, for a district administrator |
| Teacher | `teacherTeachingSettings/{teacher}`, new | The server, for that teacher |
| Class | `classTeachingSettings/{class}`, new, shaped like today's `latePassClassPolicies` | The server, for the class's teacher of record |
| Assignment | On the assignment, for each class, in a field only the server writes | The server, when the lesson is assigned |

The class and teacher records carry the district's stamp like other records, so export and deletion must list the two new collections. A district's copy waits for the district claims in that design. The teacher and class levels do not. A student's screen never reads any of these records: it reads only the copy on the lesson.

**No new setting goes into the shared `settings` documents.** One document there holds every class.

### Who may change each kind: today and proposed

Read from `firestore.rules` and the server functions on main.

| Kind of setting | Today | Proposed |
| --- | --- | --- |
| Bell schedule, marking periods (E7, E8) | Today: any teacher (`firestore.rules:2532-2541`). | District administrator, or teachers where the district allows it |
| Course and level of a period, folders (E9, E10) | Today: any teacher (same lines). | District administrator for course and level; any teacher for folders |
| Weekly Path, pacing, skill choices (E4 to E6) | Today: any teacher (same lines). | The class's teacher of record |
| Late Pass (E1) | The class's teacher of record, or the main administrator; checked by the server (`functions/shared/latePassStore.mjs:901-909`) | The same |
| Rewards list (E3) | The same (`functions/lib/classRewardStore.js:92-103`) | The same |
| Practice Pass and gradebook choices (E2, E11) | The same (`functions/gradingFunctions.js:4064-4076`) | The same |
| Retest rules on one Test (S53) | A teacher of the Test's classes; checked by the server, with a history and locks (`functions/testCycleFunctions.js:4571`) | The same |
| Dates, sections, minutes and file rules on one lesson (S1, S2, S17 to S28, S50 to S52) | Today: a teacher of one of the lesson's classes, and in some cases any teacher (`firestore.rules:2157-2164`). | Teacher of record of each class, for that class. The rules that touch a grade are written by the server |
| A teacher's own preferences (E12, E13) | That teacher only (`firestore.rules:2553-2562`) | The same |
| Passing score, time zone, words, what is locked | The platform only; no browser can write them (`firestore.rules:2824-2828`) | District administrator |
| Everything else in table A | Nobody: it is in the code | As the table says |

---

## Part 4. Grades already given

**The rule: a changed setting applies from then on. No stored work is marked again.**

### Why it needs care

MathMaster mostly does not store a lesson's grade. It stores each question's result and works the grade out when it is shown (`functions/functionsCommon.js:379-398`). So a grade that looked up the class's rule each time would change the day the teacher changed the rule.

**So the rule is written on the lesson.** When a lesson is assigned, the server copies the rules in force onto it, for each class. Every grade reads that copy. This has worked twice already: a Recovery keeps the limit it started with ("A later policy edit never re-scores a Recovery that was taken under the earlier one", `functions/shared/sectionRecoveryGrade.mjs:70-71`), and a Test's rules lock once a result is released (`functions/testCycleFunctions.js:4027-4058`).

| The teacher changes a setting | What happens |
| --- | --- |
| Lessons already assigned | Keep the rule they were given |
| New lessons | Take the new rule |
| A lesson assigned before this feature exists | Has no copy, so today's rules apply for good |
| The teacher wants an open lesson to change too | They change it on that lesson. If any student has answered, only a change that cannot lower a grade is allowed |
| A lesson copied, or given to another class | The rule of that class, on that day |
| A student moves class | Each answer keeps the credit it was given. Later answers follow the lesson's rule in the new class |

### Points off for late days, exactly

If the owner wants this rule, it works like this:

1. **It is decided when the answer is marked, and stored with the question.** The record holds the days late and the share kept. Today only the time of the *last* try is stored (`functions/shared/attemptPolicy.mjs:650`), which is not enough to know what was earned on time.
2. **It applies to late answers only, never to the whole lesson.** Eight questions done on time keep full credit; only the two done late lose points.
3. **It never lowers what was earned on time.** The question counts the higher of "what it had at the due date" and "what it has now, less the late points".
4. **It is percent points off the answer's credit.** At 10 a day, a right answer two days late earns 80%.
5. **Some days never count as late:** an extension for an absence, extra time from an accommodation, a teacher's extension, a Late Pass used for full credit, and days the school is closed. Today an absence extension keeps credit but does not move "on time" (`functions/shared/studentAssignmentOverrides.mjs`, note above `:504`). The late rule must check it by itself, or an absent student would lose points.
6. **The answer's own time is used**, held to the server's clock, as now. A slow connection costs nothing.
7. **Warm-Up and exit ticket are left out.** They belong to one class meeting.

### What a student and a family see

Before the work, on the lesson:

> Due Thu Jan 14, 11:59 pm.
> Late work is taken until Thu Jan 21. Each school day late takes 10 points off a late answer. It never goes below 50.

On a late question, after it is marked:

> Right. 2 days late: 80% credit.

In the grade details, for the student and for the family's copy:

> **The rules for this lesson.** 3 tries. Late work until Jan 21, 10 points off each school day. An exit ticket Recovery can earn up to 90.
> *Your teacher's rules when this lesson was given on Jan 12.*

A lesson with today's rules shows no such box, so nothing changes for a class that has chosen nothing. The teacher sees the same words, and "Changed by you on Jan 11" beside any rule that differs from the default.

---

## Part 5. The AI's part

The built-in AI design has no part that changes a setting. This would be **part D** of it. It follows that design's rules: the switch `aiAssist`, the same monthly limit, and no text of a request kept.

### How it goes

> **Teacher:** Give my Algebra 1 classes a week for late work and take 5 points off each day.
>
> **MathMaster:** Here is what would change for **Period 1, Period 2 and Period 5**:
>
> | | Now | New |
> | --- | --- | --- |
> | Late work is taken for | 7 days | 7 days (no change) |
> | Points off each school day | None | **5** |
> | Lowest a late answer can go | No limit | **50** (suggested) |
>
> Starts with lessons you assign from now on. The 4 lessons already open keep their rules.
> [ Make these changes ]  [ Change something ]  [ Cancel ]

### The rules it works under

1. **It only proposes.** Its answer is a list: which setting, which classes, which value. It has no way to save.
2. **The server checks the list twice**: when it is proposed, and again when the teacher presses the button. The check is the one the screen uses. A setting that does not exist, a value out of range, a locked setting or another teacher's class is refused in plain words.
3. **The screen's words come from the settings list, not from the AI.** So "Now" and "New" are always true, even if the AI's sentence is not.
4. **If anything changed in between,** the button does not save. The teacher sees the new "Now".
5. **All or nothing.** Three classes change together, or none does.
6. **It asks when it is not sure.** "Make it stricter" gets one short question, not a guess.
7. **It sees no student record.** It is sent the settings list, this teacher's current values, and class names such as "Period 1". No roster, grade, answer or accommodation. The teacher's words are first compared with the names in their classes, as decided for Help. If one matches, nothing is sent.
8. **One student is not a setting.** "Give this student two more days" is answered by a button that opens Extra time. Nothing is sent.
9. **A setting that touches a grade is marked** with "This can change grades on new lessons."
10. **For an administrator** it works the same, for the district's values only. It cannot change one teacher's class, and it cannot propose anything about goals.

### A record, and undo

Every change, by hand or with the AI, writes one line: who, when, which classes, old value, new value, and "with MathMaster AI" or "by hand". The teacher reads it under Class settings, "What changed". The district administrator reads the district's own lines.

**Undo** puts the old values back as a new change, with its own line. If someone has changed the setting since, Undo says so and does nothing. Lessons assigned in between keep the rule they were given, and Undo says how many.

### By hand too

Everything the AI can do has a control on a screen, and each is built **before** the AI can propose it. With the AI off, over its limit or not wanted, a teacher loses nothing but speed. A plain search box over the same list ("late", "tries") needs no AI.

### Kept true

The AI reads the same settings list the screens and the server read: the name, one plain sentence, the values allowed, and whether it touches a grade. A test fails when a setting is added with no such entry. This is the "card" idea of part A of the AI design.

---

## Part 6. Ready-made starting sets

A new teacher picks one, then answers five questions. **A teacher who picks nothing keeps today's rules.**

| | **MathMaster standard** | **Firm dates** | **Room to grow** | **Homework class** |
| --- | --- | --- | --- | --- |
| For a teacher who | wants what is there now | wants dates to matter | grades what was learned in the end | sends Practice home |
| Late work | Until 7 days after the lesson is made | 3 school days | Until the marking period ends | 5 school days |
| Points off each day | None | 10, never below 50 | None | 5, never below 50 |
| Late Pass | Reopens closed work, 24 hours | Full credit on late work still open | Reopens closed work, 48 hours | Both |
| Tries | 3 | 2 | 5 | 3 |
| Exit ticket Recovery | Up to 90 | Up to 80 | Up to 100 | Up to 90 |
| Practice is called | Practice | Practice | Practice | Homework |
| Sections | All four | All four | All four | All four |

**The five questions**

1. Do you take late work? For how many days?
2. Does late work lose points?
3. May students use a Late Pass? To reopen closed work, for full credit on late work, or both?
4. Which sections do you use?
5. Do you call it Practice or Homework?

Three rules for sets:

- **A set is a list of ordinary changes.** It goes through the same preview, record and undo. A class is not "in" a set afterwards.
- **A district can offer its own set**, and can hide any of ours.
- **The numbers in the last three columns are first suggestions.** They come from this lane's judgement, not from a study or from teachers. Three or four teachers should read them first.

---

## Part 7. The order of building

Each piece is useful alone, and off until the owner says otherwise. First-load sizes are **estimates, not measured**. The limit is 8,192 bytes of growth (`scripts/first-load-baseline.json`), shared with all other work. Each piece must measure its own.

| Step | What a teacher gets | Touches a grade | First load, estimated |
| --- | --- | --- | --- |
| **1. Starting values for my lessons** | S1, S2, S17, S18 and S22 to S28, saved for each class. New lessons begin with them; each can still be changed. Also the settings list, the levels, the record of changes and undo | No rule changes. The dates and minutes are already editable | Student 0. Teacher about 0.3 KB; the screens load when opened |
| **2. The rules on the lesson** | Nothing to see. The server writes the rules on each new lesson, and every reader uses that copy. Proof that every grade is equal | No, by test | Student about 0.5 KB, teacher about 0.5 KB |
| **3. Rules the code already understands** | Recovery on or off and its limits (S50 to S52), unlimited tries (part of S30), weekly Path grade (S58), retest defaults (S53) | Yes, new lessons only | About 0.2 KB each |
| **4. Late points** | S3, S4, S5, with the words students and families read | Yes, new lessons only | Student about 0.6 KB, teacher about 0.4 KB |
| **5. Late Pass choices** | S9 to S14. "Full credit on late work" means nothing until step 4 | Yes | Student about 0.2 KB |
| **6. The AI proposes** | Part 5, for everything built so far | Through the teacher's yes only | 0: loads when opened |
| **7. Starting sets** | Part 6 | As above | 0: loads when opened |
| **8. Names and order of sections** | S19, S20, S21. The order is written in six places and must first be in one | Homework only | Student about 0.3 KB |
| **9. Tries, hints and shares of the grade** | S30, S31, S33, S35 to S43 | Yes, new lessons only | Student about 0.6 KB |
| **10. The district's level** | Suggest, limit and lock; S44, S46, S47, S75 | Yes | About 0.2 KB each |
| **11. Rewards, Live Challenge, alerts** | S57, S61 to S63, S65 to S72, S74 | No | About 0.2 KB each |

- **Step 1 comes first** because it answers part of the owner's request on its own and cannot harm a grade.
- **Step 2 comes before any rule that touches a grade.** Without it, a change would rewrite old grades.
- **Step 10 waits** for the district claims in the settings design. Until then the only district answer is the platform's default.
- **Before step 10, a district's own grading policy must be read.** Texas Education Code section 28.0216 deals with district grading policies. This lane looked for its current wording and could not confirm it. A lawyer or the district should say what it allows on late points and lowest grades.
- **Servers first.** From step 2 on, functions are released with or before the website. Otherwise a student's screen could promise a rule the server does not apply.

---

## The owner's questions, in five groups

**How to answer.** Write "yes to group 2", or "yes to groups 1 to 5", or "yes to group 3 except T9". "Yes" accepts every recommendation in that group.

**What a yes does not do.** It merges nothing, releases nothing, turns no switch on and marks no stored work again. The lanes lead gives these their final numbers.

| Group | About | Questions |
| --- | --- | --- |
| 1 | The plan and the first piece | 3 |
| 2 | Late work and grades already given | 5 |
| 3 | Late Pass | 3 |
| 4 | Who decides | 4 |
| 5 | The AI and the starting sets | 3 |

### Group 1. The plan and the first piece

3 questions. **Yes** = build step 1, switched off.

- **T1** Should every choice start at today's value, so that a teacher who changes nothing sees no difference? *Recommended: yes.*
- **T2** May the first piece be each class's own starting values for a new lesson: due date, last late day, sections, number of questions, Warm-Up and exit ticket minutes? No grading rule changes. *Recommended: yes.*
- **T3** Should the choices in part 2 never become settings, for anyone? *Recommended: yes.*

### Group 2. Late work and grades already given

5 questions. **Yes** = the late rule is built as part 4 describes, off for every class.

- **T4** When a teacher changes a rule, should lessons already assigned keep the old one? *Recommended: yes.*
- **T5** Should late points come off only the answers given late, never off work done on time? *Recommended: yes.*
- **T6** Should late days be counted in school days unless the teacher chooses calendar days? *Recommended: yes.*
- **T7** Should absences, accommodations and a teacher's extension never cost late points? *Recommended: yes, and no teacher can change it.*
- **T8** Should students and families read the late rule before the work, and the points lost after it? *Recommended: yes.*

### Group 3. Late Pass

3 questions. **Yes** = the class chooses, and today's pass stays the default.

- **T9** May a class choose what a pass does: reopen closed work (today), full credit on late work still open, or both? *Recommended: yes.*
- **T10** May a class choose 24, 48 or 72 hours, and which of Classwork and Practice open? *Recommended: yes.*
- **T11** Should a Late Pass still never open a Warm-Up, an exit ticket or a Test? *Recommended: yes. Recovery and retests are their second chance.*

### Group 4. Who decides

4 questions. **Yes** = the levels in part 3.

- **T12** Should the most local choice win (assignment, then class, then teacher, then district), unless the district has locked it? *Recommended: yes.*
- **T13** May a district suggest, limit or lock a setting, with "Set by your district" shown to the teacher? *Recommended: yes. Never goals: those stay the teacher's own.*
- **T14** Should the bell schedule and marking periods become the district administrator's to change, once there is one, with a switch that lets teachers keep doing it? *Recommended: yes, after asking the current district.*
- **T15** Should a class's weekly Path, pacing and skill choices be changed only by that class's teacher? *Recommended: yes.*

### Group 5. The AI and the starting sets

3 questions. **Yes** = part 5 is added to the built-in AI plan, after the screens it uses.

- **T16** Should the AI only propose, with the old and new values and the classes shown, and the teacher press the button every time? *Recommended: yes.*
- **T17** Should a teacher be able to do everything by hand that the AI can do? *Recommended: yes.*
- **T18** May the four starting sets be shown to three or four teachers before their numbers are settled? *Recommended: yes.*

**18 questions in all.**
