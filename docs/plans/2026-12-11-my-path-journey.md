# My Math Path, end to end: what a class's weeks produce, and what breaks

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

The lead asked for this on 2026-12-11. It is a measurement plus tests: no product code changed. The suite is `tests/integration/myPathJourney/`, run with `npm run test:my-path-journey:emulator`; CI runs it as a step of `firestore-certifications-classes` in `full-platform-suite.yml` (one of the four jobs the Firestore certifications became on 2026-12-19; `firestore-certifications` until then).

## How it is driven

The suite uses the real deployed functions (`functions/index.js`). Each callable is called in-process through its own `.run`, with the student or teacher role checks, against the Firestore emulator.

Google Classroom is replaced by a recording stand-in. The stand-in has the library's own signatures, holds grades per student, and lets a teacher's own edit be typed into it. Nothing leaves the machine.

**No clock is faked.** No callable on this path takes a `now`, so dates are handled three ways:
- **The current week** is driven live.
- **An earlier week** is the current week's own records, written by those callables and then moved back whole by a number of weeks. Every epoch time, Timestamp, `YYYY-MM-DD` key and date-keyed document id shifts together (`moveWeekBack` in `journeyHarness.mjs`), so nothing is invented.
- **The week's edges** are tested through the pure functions the callables use, called at chosen dates: `weekKeyFor`, `closedWeekKeyFor`, `dueAtFor`, `masteryHistoryWeekKey`, `weeklyCompletionWindow`, `gradeWeeklyGoal` and `compareMasteryGrowth`.

**The class.** Nine made-up students in one class. The class's weekly setting is 3 sessions, due Sunday, with the week starting Monday. Its Classroom points are 50. The students:

| Student | What they do |
|---|---|
| meets | meets the goal |
| half | does half |
| never-opened | never opens My Path |
| opened-only | opens it and does nothing |
| absent | is marked absent on the Wednesday |
| joins-midweek | joins after the teacher raises the goal to 4 on Wednesday |
| late | finishes one session at 06:00 Monday |
| retry | misses a skill twice, is sent back to the prerequisite and brought forward again |
| accommodated | has extra attempts and extra time |

Two more students cover the weeks after:
- **half (again):** finishes a session badly after Monday's publish.
- **long:** has five weeks of practice with a two-week winter break.

**How the tests read.** Each check is either RIGHT (held) or a FINDING, which is today's behaviour pinned with its F-number. A fix turns its pin red, and the pin and this page then change together. As a mutation check, the F3 fix applied for one run turned its pin red, and the code was then restored.

## Findings, ranked by what a district judging a pilot on usage and growth would see

**F4. BUILT (the owner, 2026-12-11: "show My Path work on the TEKS dashboard and its exports"): My Path work never reached the teacher's TEKS dashboard or its exports.**
- *What is shown:* the server's per-TEKS mastery (`studentMasteryProfiles`) as the **MathMaster record (My Path, released tests, graded assignment evidence)**, labelled exactly as what it is: the server's combined record (the lead, 2026-12-11). It is its own labelled source beside the assignment evidence. The assignment numbers are computed exactly as before and the record is never folded into them (`src/platform/mastery/serverMasteryRecord.js`, `src/TexasStandardsDashboard.jsx`):
  - a note above the matrix: "MathMaster record (My Path, released tests, graded assignment evidence): the server's combined record. It can differ from the assignment column because it counts more kinds of work, and it is never combined with it.";
  - in each cell, under the assignment number, its own line, "Record 78% · Developing";
  - the record's standards in this course join the matrix's columns;
  - a student with record and no assignment evidence reads "No assignment evidence · MathMaster record on 1 standard", not an empty row;
  - the selected student's card lists the record under its own heading;
  - the exports:
    - the TEKS CSV gains three columns headed with the full label ("… estimate", "… status", "… items"), appended after every existing column and replacing none, so a teacher's saved spreadsheet formulas still point at the same columns; plus rows for standards only the record holds;
    - the matrix CSV gains "<code> (MathMaster record (My Path, released tests, graded assignment evidence))" columns, after every existing column;
    - the full JSON gains a `mathMasterRecord` section `{ label, sources, byStudentId }`.
- *What the record holds:* every evidence event the server receives: My Path practice, **released Test Cycle answers** (`functions/testCycleFunctions.js:1395`) and graded assignment evidence (`functions/gradingFunctions.js:393, 942`). It keeps no per-answer source, so it is labelled as all three, never as "Path".
  - Before, the dashboard had neither the Path nor the Test answers. Test grades live in `testCycleGrades`, not in `gradesByAssignment`.
- *The read:* one query, `studentMasteryProfiles where authorizedTeacherEmails array-contains <teacher>` (`src/platform/mastery/teacherServerMasteryReads.js`). The rules allow it as they are (`firestore.rules:2507-2508`, `authorizedTeacher()` with `hasAny`), with no rules change; `tests/rules/studentMasteryProfilesTeacherQueryRules.test.mjs` proves the teacher's own query is allowed and other queries are refused.
  - The read is made only by the TEKS dashboard, a lazy screen, so the first load is unchanged (teacher 802.6 KB, within the baseline).
  - A read that fails leaves the assignment evidence alone and says so.
- *Pictures*, made-up students, laptop 1366×900 and phone 390×844 (`tests/browser/teksMathMasterRecord.mjs`): `docs/plans/2026-12-11-my-path-journey-f4/before-laptop.png`, `before-phone.png`, `after-laptop.png`, `after-phone.png`.
- *Held by:*
  - `tests/platform/serverMasteryRecord.test.mjs`: the record, the labels, the export cells, and the dashboard's source and lazy load;
  - the rules test;
  - the suite: two Path-only students get a MathMaster record of 100 on A.5A through the teacher's query, while the assignment profiles stay at no evidence;
  - the browser harness: the note, the record-only student and the record lines, with nothing scrolling sideways at either width.
- Mutation: with the record builder emptied, the suite and the unit test turn red.

**F1. FIXED (decision 65; the owner, 2026-12-12: "a student who never opened My Path counts as 0 sessions"): a student who never opened My Path got no Classroom grade; one who opened it and did nothing got 0.**
- *Now:* a rostered student with no frozen goal for a closed week is graded zero sessions done against the class's goal for that week. That is 0, the same number a student who opened it and did nothing gets.
  - The goal that applies is the class's goal as it stood when that week opened (`classGoalForWeek`, `functions/shared/weeklyPathClassGoal.mjs`; see F2). It is shaped as a frozen goal with no sessions (`classWeekGoal`), and is due when the class's week was (`weeklyDueAtFor`).
  - A class with no goal that week: no grade, as before.
  - A student marked absent: left for the teacher, as before.
  - A student who joined that week: not graded (F2).
  - A grade the teacher typed in Classroom first is kept (F12).
  - A 0 of ours written but not returned (returnPending) is ours: the next run finishes the return and writes nothing again.
- A class where nobody opened My Path still gets its post, naming the class's goal.
- The teacher's table shows a not-yet-opened student on the week's goal, never the live setting. The server folds it in (`weekGoalsAsGraded` in `functions/shared/weeklyPathClassGoal.mjs`, the same rule the publisher grades with), so nothing is added to the browser's first load.
- The student's history shows a closed week they never opened as graded only when Classroom was sent a grade for it. A week nothing was sent for is shown as before, never given a 0 after the fact.
- Classroom grades change only where weekly Path to Classroom is on for a class.
- Held by `weeklyPathSync.test.mjs`, `weeklyPathClassGoal.test.mjs`, `weeklyPathGradedGoal.test.mjs` (the publisher and the teacher's table agree; both deploy orders), `weeklyPathHistory.test.mjs` and `weeklyPathGradebook.test.mjs`, and by the suite (`classWeek`: published 0 against the class's 3; a re-run counts it already published). Mutation: dropping the class goal in the publisher turns the suite red.
- *Before:*
- *Measured:* never-opened → `no_weekly_goal_for_this_student`, nothing written. opened-only → 0 published.
- In the teacher's table the never-opened student has no goal; in their history the grade is null.
- A blank is not averaged in Classroom, so the student who did least shows the best average, and a pilot's non-users drop out of every Classroom number.
- *Where:* `functions/lib/weeklyPathSync.js:121-124`. A goal exists only once the student's own browser freezes it (`functions/mathPathFunctions.js:1328-1358`).
- *Smallest fix* (a policy choice):
  - grade a rostered student with no frozen goal as the class's setting with 0 completions; or
  - keep the blank, but list such students in the sync report and on the teacher's table as "never opened".

**F7. BUILT, BEHIND A SWITCH OFF AS SHIPPED (the owner, 2026-12-11: "record active time for My Path"): no active time was recorded for My Path.**
- *Counted as assignments count it.* The browser counts a second only while the tab is visible and there was input in the last two minutes (`src/platform/path/usePathActiveSeconds.js`, the rule in `functions/shared/pathActiveTime.mjs` `countsAsActiveSecond`, as `src/app/student/useActiveTimeClock.js` does). It sends the count with the next answer, and clears it only once the answer is accepted.
- *Kept by `submitPathResponse`, not a new callable;* the functions manifest is unchanged. With the switch on (`functions/lib/pathActiveTime.js`, `PATH_ACTIVE_TIME_SWITCHES.record`, off as shipped; turning it on is a reviewed change in a release), each answer adds `boundedActiveSeconds` to the session's `activeSeconds` and sets `activeCountedAt`. Off, nothing new is written.
- *Per week:* the sum over the week's sessions. It is carried on each weekly completion row (`activeSeconds`) and on the history's week (`activeSeconds`), only where recorded.
- *What a browser could forge, and the bound:* it can claim seconds the student was not working (a tab left open and nudged). It cannot claim more than the wall clock allows: each answer adds at most the time since the session's last counted answer (or its start), and never more than fifteen minutes. A repeated submission adds nothing, through the answer's own idempotency. Time between sessions belongs to no session.
- *As a district record:* it lives on `pathSessions`, which is already stamped, in the tenancy inventory, exported and purged per district, and on the student-deletion list (`functions/lib/admin.js:9`, by `studentId`). So it is no new collection. The data map names the fields (`scripts/lib/districtDataMapNotes.mjs`, `docs/commercial/data-map.md`).
- *Held by:*
  - `tests/platform/pathActiveTime.test.mjs`: the rule, the bound, the switch off and its stand-in, and the source of the write;
  - with the switch off, as shipped, the browser still counts and sends; a suite test sends 600 seconds an answer, and the session, every reply, the student's week, the teacher's rows and the history hold none of it (the lead, 2026-12-12; the condition for boxing the browser's half (c) in the switch ledger). Mutation: the server recording regardless turns it red;
  - the suite's forging browser (the lead, 2026-12-11):
    - a claim of 10 hours on a session started an hour ago is held to 900;
    - the same claim 40 seconds after the start is held to the real 40;
    - a negative claim keeps 0;
    - a repeated submission with a new claim adds nothing;
    - a claim after the session completed is refused (no open question) and adds nothing;
  - the suite:
    - switch off: the session holds no active time;
    - switch on: 30 claimed is kept;
    - a forged 999999 on a session started two hours ago is held to 900;
    - both appear in the student's and the teacher's weekly rows, and the week reads 930;
    - a repeated submission adds nothing.
- Mutation: with the bound removed, the suite and the unit test turn red.

**F2. FIXED (decision 65; the owner, 2026-12-12: "goal changes and new joiners count from the next week"): one class and one week could have two goals, and nothing handled a mid-week join.**
- *Goal changes:* a week is frozen, published and shown on the class's goal as it stood when the week opened.
  - The new server function `recordWeeklyPathClassWeekGoals` fires only on writes to settings/weeklyPathGoals. On the first change to a class's goal within the class's current week, it keeps the goal from before the change in `weeklyPathClassWeekGoals/{class}__{week}`: one write per class changed.
  - `classGoalForWeek` reads it: record(W), else the before-config of the earliest record after W, else the current goal.
  - The freeze (`loadWeeklyFreezeInputs`) uses it, so a student who opens My Path after a mid-week change is frozen on the week's goal.
- *Joiners:* the server stamps `classJoinedAt` on the roster row when it places a new account in a class (createStudentAccount) or moves a student (setStudentClass).
  - The firestore.rules change (in the draft too) keeps the field server-only.
  - A student who joined during a week (after its first midnight where the class is) is not graded for it. No grade is sent ("student_joined_this_class_during_this_week").
  - The history says "You joined this class during this week, so this week is not graded." That week is neither a hit nor a miss.
  - The teacher's table says "Joined this class this week: not graded until next week." The owner approved both sentences on 2026-12-12.
  - A row without `classJoinedAt` (every row before this) counts as joined before any week.
- Held by `classJoinedAt.test.mjs`, `classJoinedAtRules.test.mjs`, `weeklyPathClassGoal.test.mjs`, `weeklyPathSync.test.mjs`, `weeklyPathHistory.test.mjs`, `myMathPathProgress.test.mjs` and `weeklyPathGoal.test.mjs`, and by the suite (`classWeek`: the 3 to 4 change keeps the week on 3; the joiner is frozen at 3 and not graded). Mutation: freezing on the live goal turns the suite red.
- *Before:*
- *Measured:* the teacher raised the goal from 3 to 4 on Wednesday. The students who had already opened My Path keep 3. The joiner, who opened it after the change, is frozen at 4.
- The same single completed session is graded 46.67 for the earlier students and 40.00 for the joiner. Published: 23.34 vs 20 points of 50.
- *Where:* the count is read at each student's own freeze (`functions/lib/weeklyPathFreezeInputs.js:46-62`), and an earlier snapshot is kept (`functions/mathPathFunctions.js:1339-1340`).
- *Smallest fix:* take the week's count from the settings as they stood when the week opened, recorded per class and week at that week's first freeze. Or apply a change from the next week, as the due day already is (`functions/shared/weeklyPathGrade.mjs:494-497`).

**F5. FIXED (the owner, 2026-12-11: "grade a closed week as of when it was published"): late work finished after Monday's 07:00 publish left three different numbers for one student and week.**
- *The moment, decided once on the server* (`functions/shared/weeklyPathGrade.mjs`: `scheduledPublishAt`, `weeklyGradeMoment`, `gradeWeeklyGoalAsOf`). For each student and week it is:
  - the moment the publisher graded it at, recorded with the send as `gradedAsOf` on the sync record; else
  - the Monday job's scheduled time for the week (07:00 Monday in Texas, its `0 7 * * 1` America/Chicago schedule; for a Sunday-start week, the first Monday after it ends);
  - never later than now. Until that time comes the week is live, as before.
- *Everywhere the same:*
  - the publisher grades each student as of it (`functions/lib/weeklyPathSync.js`, `gradeMoment`);
  - the student's history does too (`functions/shared/weeklyPathHistory.mjs`);
  - `getTeacherWeeklyPathCompletions` returns `gradedAsOfByStudentId`, which `fetchTeacherWeeklyPathCompletions` passes on, and `buildTeacherWeeklyView` grades as of it.
  - Note: the teacher's Weekly Path tab, gradebook panel and Needs Attention load only the current week (`src/app/teacher/weeklyPathProgress.js:54`), where the moment is still in the future and changes nothing. The 42.67 measured before was that code run on closed-week data; no teacher screen shows a closed week today. A future screen of past weeks gets the moment with the data.
- *What a student who finishes late sees:*
  - work finished after the due time but before the moment counts as late, as the policy says: toward quality, not completion;
  - work finished after the moment is in no number. The week's row adds "· 1 finished after this week was graded" to "2 of 3 done by the deadline" (`src/platform/mastery/progressPresentation.js`).
  - The owner approved this wording, with F6's sentence, on 2026-12-12.
- *A teacher's hand re-run* grades every student already published as of that student's first publish moment. So it writes nothing new: "this score is already published", and with the lead's F3 fix not even a rewrite. A student published for the first time by a later hand run is graded as of the Monday job's time, or as of that run if it came sooner.
  - *Recommendation:* keep it so; the first publish's moment wins. A number a family has seen changes only by the teacher's own hand in Classroom, which the publisher never overwrites (F12) and the history then reports (F6).
- *Held by:*
  - `tests/platform/weeklyPathGradeMoment.test.mjs`: the scheduled time, the moment rule, grading as of it, a re-run after late work, and the history and teacher's table agreeing;
  - the updated pins in `weeklyPathClassroomSyncRuns`, `weeklyPathHistory` and `weeklyPathPublishedGradeParity`;
  - the suite: the session finished at 10:00 Monday leaves the teacher's table, Classroom and the history all at 46.67, and the history names it.
- Mutation: with the moment always "now", the suite and the unit tests turn red.

**F6. FIXED (the lead, 2026-12-11): after a teacher changed a published grade in Classroom, the student's history still showed the old grade as "Sent to Google Classroom".**
- When a sync run sees the teacher's change, it now records `teacherChangedAt` on MathMaster's record of that send. The score and points stay what was sent (`functions/mathPathFunctions.js`).
- The history passes it through (`functions/lib/weeklyPathHistory.js`) and gives the week `gradeSource: 'classroomChangedByTeacher'`, with no passing mark (`functions/shared/weeklyPathHistory.mjs`).
- The student reads the sent number with: "Sent to Google Classroom, then changed by your teacher there. Your grade is the one in Google Classroom." (`src/platform/mastery/progressPresentation.js`). No number is invented.
- Held by `tests/platform/weeklyPathHistory.test.mjs`, `myMathPathProgress.test.mjs` and the suite: the teacher types 30 of 50, the Monday job records it, and the history says so.
- Mutation: with the recording off, the suite turns red.

**F3. FIXED (the lead, 2026-12-11; points are compared with points): with Classroom points other than 100, every re-run wrote every weekly grade again and returned every submission again.**
- *Now:* a second sync-now and the Monday job write nothing again; every student already sent is skipped as already published (`tests/platform/weeklyPathSync.test.mjs`, "a second run changes nothing when the post is not out of 100 points"; this suite's class-week test). What follows is what was measured before the fix.
- *Measured* (maxPoints 50): a second sync-now made 12 Google writes (patch and return for 6 students). The Monday job then re-patched 5.
- Only the student at 0 was skipped as already sent, along with the student whose grade the teacher had changed, which was correctly left alone. With the default 100 points it does not happen, which is why `tests/platform/weeklyPathSync.test.mjs:94-105` passes.
- *Where:* `functions/lib/weeklyPathSync.js:154` passes the stored POINTS as `alreadyPublishedScore`; `functions/lib/weeklyPathClassroom.js:152-153` compares it with the SCORE.
- *Smallest fix:* compare the stored `score` with `score` (`alreadyPublishedScore: previous ? previous.score : null`), or points with points. This is the mutation the suite was proven with.

**F9. FIXED (the lead, 2026-12-11; latent: no screen sets a Sunday start): a class whose week starts on Sunday was never published, and its history was empty.**
- Snapshots were keyed by the class's `weekStartsOn`, but the publisher, sync-now and the history named weeks with the Monday default.
- Now one reading of the class's week start (`loadClassWeekStartsOn` and `weekStartsOnFromConfig` in `functions/lib/weeklyPathFreezeInputs.js`, the same rule the freeze uses) is passed to:
  - `closedWeeklyPathWeekKey`, per class in the Monday job and in sync-now;
  - `loadWeeklyPathHistory`, `recentWeeklyPathWeekKeys` and `buildWeeklyPathHistory` (including `shiftWeekKey`). The history reads the start from the student's own record, never from the request.
- Held by `tests/platform/weeklyPathHistory.test.mjs` (Sunday keys, and none on the Monday default), the updated source pins (`weeklyPathClassroomWiring`, `weeklyPathHistory`, `weeklyPathSlotAuthority`, `weeklyPathSundayWeeks`), and the suite: a Sunday-start class freezes under its Sunday key, sync-now publishes its closed week (and refuses the Monday key), and its history shows the week.
- Mutation: the publisher back on the Monday default turns the suite red.

**F8. During a break the growth view calls the last practised week "this week", with no "no recent practice" note. Not changed: for the lead to decide.**
- *Measured* on a Wednesday two weeks into a winter break: the newest snapshot (the week before the break) is shown as "this week", against the student's first week. `noRecentPractice` is false, because it is only set when the newest snapshot is at or before four weeks back (`functions/shared/masteryHistory.mjs:305-343`).
- After the break, "this week vs 4 weeks ago" is right.
- *What the student sees today* (the Progress tab, `describeGrowthForStudent` in `src/platform/mastery/progressPresentation.js:59-100`, computed for that case):
  - title "This week vs the week of Nov 2", with no message;
  - tile "Skills mastered" 0 (was 0, "No change");
  - tile "Average score" 90% (was 80%, "+10"), note "On the 1 skill you had started by then";
  - tile "Skills practised" 1 (was 1, "No change").
- *What a teacher sees:* the same, in that student's read-only Path tab, which renders the same component.
- *Smallest honest fix (not made):* when the newest snapshot is not this week, title it "Your last practice (week of Nov 9) vs the week of Nov 2" and add "No practice recorded since the week of Nov 9." That is one condition in `describeGrowthForStudent`, using `growth.latestWeekKey` and `growth.currentWeekKey`, which it already returns.

**F10. A completed weekly session is not a skill pass. Not changed: for the lead to decide.**
- *Measured:* after the retry student completed a weekly session, `getMyMathPathSkillProgress` still answers 0 passes for that skill. Weekly, Challenge, CCMR and check sessions are left out of course passes (`functions/mathPathFunctions.js:1225-1279`), while the weekly list counts the same session.
- *What the student sees today:*
  - At the end of the session: "Weekly Path complete", or the slot's purpose label followed by "complete" (`src/components/student/MyMathPathProductionContainer.jsx:694-737`). A Level session would say "Level 1 complete".
  - The weekly panel counts it.
  - The skill's card still reads "Level 1 · Foundation" and "First pass · build the foundation", with the button "Start Level 1 · 5 questions" (`src/platform/path/pathPassPresentation.js:61-63`; `src/components/student/SkillDetailCardModal.jsx:44, 113`).
  - The wheel shows no ring for the skill (`src/components/student/MyMathPathWheel.jsx:178-191`).
- *What a teacher sees:* in the student's read-only Path tab no pass progress is loaded at all (`src/components/student/MyMathPathApp.jsx:951`). The card reads "Level 1 · Foundation" there too, and the Weekly Path tab counts the session.
- *Smallest honest fix (not made):* on the skill card, when the student has weekly sessions on the skill, add one line: "Weekly Path sessions count toward your week, not toward Levels." This needs no new data, since the weekly completions are already on the screen.
- The alternative is to count weekly sessions as passes. That changes what a Level means, so it is a decision, not a fix.

**F11. FIXED (the lead, 2026-12-11): the route log labelled the first answer "question 2".**
- `routeEntry.at` was computed as the already-incremented summary plus one (`functions/lib/pathRouting.js:247`).
- It is now the question just answered: the first answer is "question 1". This is held in `tests/platform/pathServerRouting.test.mjs` and in the suite (`classWeek.test.mjs`).

**F12. FIXED (the lead, 2026-12-11; principle: a teacher's grade in Classroom is never overwritten): a grade the teacher typed before MathMaster's first write for that student was overwritten.**
- An edit was recognised only as a difference from MathMaster's last sent points, so with nothing sent yet any grade already in Classroom was replaced.
- Now, with no publish of ours recorded for the student and a grade (assigned or draft) already on the submission, the student is skipped with `a_teacher_already_graded_this_in_classroom` (`functions/lib/weeklyPathSync.js`, `functions/lib/weeklyPathClassroom.js`).
- Held by:
  - unit tests in `tests/platform/weeklyPathSync.test.mjs` and `weeklyPathClassroom.test.mjs`;
  - the suite: a student unlinked when the post is made, graded 35 by hand, then linked. The next run keeps the 35.
- Mutation: with the check off, both turn red.

## What is right, and pinned

**Freezing the week**
- The frozen week is the current Monday week in America/Chicago.
- A refreeze keeps the week's goal.
- The server takes the count from the class's settings, and refuses a proposal short of it.

**Sessions**
- Start, issue, submit and complete work through the real callables.
- An open slot session is resumed, not doubled.
- The retry student's route is `start, supported_retry, descend, continue, bridge, complete`.
- An extra-attempts accommodation gives 4 attempts, against the base 3. Accommodations change attempts, not the week's grade.

**Readers agree**
- The student's list (`getMyWeeklyPathCompletions`), the teacher's table (`getTeacherWeeklyPathCompletions`) and the student's history (`getMyWeeklyPathHistory`) agree on every student's count for the week.

**Evidence and mastery**
- Every answer is evidence.
- Mastery and that week's mastery snapshot exist for each student who answered, and for no one else.
- A missed skill reads low and its practised prerequisite high: 33 and 100.
- The session's independent successes equal the mastery profile's, across both skills.

**Publishing**
- The closed week, the one before the current week, is what sync-now and the Monday job send.
- Points = score × maxPoints / 100.
- A student marked absent and below 100 is left for the teacher.
- Late work counts toward quality, not completion: 2 of 3 on time gives 73.33.
- A teacher's edit made after MathMaster's write is left alone.

**Weeks**
- One mastery snapshot per practised week, none for break weeks, each kept.
- "This week vs 4 weeks ago" compares with the snapshot standing four weeks ago.

**The week's edges**
- The week turns over at Monday 00:00 in Texas. The week key, the closed week, the due time and the mastery week agree on both sides.
- A session finished at 00:10 Monday is late for the week before: 0 of 1 on time, grade 20.
- **Daylight saving in 2027 begins on Sunday 14 March, not 8 March.**
  - Monday 8 March is an ordinary week start.
  - The change falls inside the week of 8 March, whose due time follows it: 23:59 CDT, which is 04:59Z.
  - The completion window covers that whole week with Monday's late work.

## Where a function reads the real clock

These can only be driven at the current date. None takes a `now`.

**Freezing**
- `resolveWeeklyPathGoalSnapshot`: `functions/mathPathFunctions.js:1315, 1345, 1352`.
- The slot authority refuses a week the server clock is not in (`functions/shared/weeklyPathSlotAuthority.mjs:271-276`).

**Sessions and mastery**
- `startMyMathPathSession`: 2135, 2167, 2283.
- `issueNextQuestion`: 2511, 2602, 2891, 2894. It also leaves the support entitlements at the real date (`functions/lib/mathPath.js:158-161`), so which dated accommodation revision applies.
- `submitPathResponse`: 3074. This sets `occurredAt`, `completedAt`, the retention check's next due date and the recap's `closedAt`.
- The mastery trigger: 3525, 3543, 3555, 3562.

**Weekly reads and publishing**
- `getMyWeeklyPathHistory`: 1389.
- `runWeeklyPathClassroomSyncNow`: 1830 and 1736. It refuses any week but the closed one unless `dryRun`.
- `publishWeeklyPathGrades`: 1896.
- The sync record's `at`: 1795.

**Can be driven at any date**
- `getMyWeeklyPathCompletions`, `getStudentWeeklyPathGoalSnapshot` and `getTeacherWeeklyPathCompletions` take a `weekKey`.
- The pure functions above take `now`.

**Edges of the suite's own dating**
- A run that crosses Sunday midnight in Texas would freeze in one week and work in the next.
- Moving a week back across a daylight-saving change shifts local times by an hour. The week keys move as dates, so they stay right.
