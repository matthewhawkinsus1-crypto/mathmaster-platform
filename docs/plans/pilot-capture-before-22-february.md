# What must be recorded before the pilot starts on 22 February

**For:** the owner. **Date:** 30 December 2026. **Status:** reading only. Nothing was changed, run or released, and no live site or real record was opened.

**Read on:** main `23f5bdcca7c9` (R7), with the switches as that code sets them. File and line numbers are main's unless a line says "spine", which is the branch `claude/district-platform-phase2`.

**Dates:** the pilot starts Monday 22 February 2027, or Monday 22 March as the backup.

## The answer

Minutes on assignments are recorded today for every student. The other five need something before 22 February.

| What | Recorded today? | Smallest change | What a late start loses for good |
|---|---|---|---|
| 1. Minutes on assignments | **Yes** | None | Nothing: it runs now |
| 2. Minutes on My Math Path | **No.** Counted on the student's device, then thrown away by the server | One word, in a functions release | Every minute before it is on |
| 3. Student sign-ins | **No.** Only one "last opened" time, overwritten | One new record per student per day | Who opened MathMaster and answered nothing, and on which days |
| 4. Platform version | **Not on any student record** | Keep the release files; add the version to the day record in row 3 | Which version an old open tab was running |
| 5. Start check and end check | **The tool works.** The two pilot options are not built | Write the questions; do not press Release until the end check is done | The start check cannot be given later |
| 6. Pilot report | **No. Not on main** | Release slice Q alone, turn it on, write the pilot's record | Each week's class membership and completion as they stood |

## Your decisions

1. **Minutes on My Math Path: turn it on?** You approved building it on 11 December; the January page left it off with no date. Recommended: yes, in the first functions release after 8 January.
2. **A record of which days a student opened MathMaster: yes or no?** You said no on 11 December. Recommended: yes to the day only, with no time of day. Section 3 gives both sides.
3. **The pilot report before 22 February: yes or no?** Recommended: yes, released alone, as you decided (decision 67).
4. **The start check: who writes the questions, and for which courses?** This is the item most likely to be late.
5. **Keep every answer a student gives, not only the last one?** It is on main behind its own switch, and is not one of your six. See "One more thing that is lost each day".

---

## 1. Minutes on assignments: recorded today

**(a) Today.** Every student, no switch.

- A second counts only while the tab is showing and the student did something in the last two minutes (`src/app/student/useActiveTimeClock.js:66-79`).
- The device sends the count with the live signal the teacher's monitor uses (`src/App.jsx:3297, 3350`).
- When the student leaves, the server writes a summary to `studentSessionSummaries`: the assignment, class, start, end, `activeSeconds`, questions answered and correct (`functions/platformFunctions.js:160-210`; `functions/lib/studentSessionSummary.js:115`). A tab that was simply closed is picked up by a scheduled job (`platformFunctions.js:230`).
- A second record keeps minutes per student, assignment and day, for credit work only: `grades/{student}/engagementMinutes` (`src/App.jsx:2640`).

**What it does not cover:** secure tests, SAT and ACT practice tests, and Live Challenge. For a secure test, the start and submit times are kept, not active minutes. Up to about 20 seconds can be missing at the end of a session.

**(b) Change.** None.

- *District:* the summary is written with its district. The minutes per day sit under the student's own record, which carries it.
- *Deletion:* both go when the student is deleted (`functions/lib/admin.js:17`).
- *Purge and export:* both are listed as the district's (`tests/platform/tenancy/tenancyInventory.mjs:118, 197`).

## 2. Minutes on My Math Path: not recorded

**(a) Today.** The device counts them by the same rule and sends them with each answer (`src/platform/path/usePathActiveSeconds.js`; `src/services/pathSessionService.js:237-283`). The server drops them, because the switch is off: `record: false` in `functions/lib/pathActiveTime.js:13`.

**(b) Smallest change.** Change `false` to `true`, with the test that holds it off (`tests/platform/pathActiveTime.test.mjs:41-43`) and the "off as shipped" words in the data map (`scripts/lib/districtDataMapNotes.mjs:1004`). It needs a functions release and no website release. No screen changes.

- *About students?* Yes: seconds added to the student's own Path session (`functions/mathPathFunctions.js:3400-3407`). No answer adds more than 15 minutes, or more than the time since the last one.
- *District:* the session is written with it (`mathPathFunctions.js:2659`).
- *Deletion:* sessions go with the student (`functions/lib/admin.js:9`).
- *Purge and export:* listed as the district's (`tenancyInventory.mjs:168`).
- *Limit:* time on a last question that is never answered is not counted.
- *A late start loses* every minute before it is on. Session start and end and the time of each answer remain, enough for a rough estimate only.

## 3. Student sign-ins: not recorded

**(a) Today.** Neither sign-in function writes a time for a student (`functions/accountsFunctions.js:396-508, 517`). Teachers have a last sign-in time (`:469`); students do not.

The nearest thing is `growthRewardState/{student}.lastSyncAtMs` (`functions/lib/growthRewards.js:506-508`). It is set when the student's app opens and about every 45 minutes while it stays open. It holds one time, overwritten, so there is no history.

**(b) Smallest change.** One new record per student per day: the student, class, district, date and platform version.

- **Write it where the app already calls the server on opening** (`syncStudentGrowthRewards`), not at sign-in. A student on a remembered device opens MathMaster without signing in again, so counting sign-ins would miss them (`src/auth/AuthProvider.jsx:127-135`).
- *Switch:* a new one, off until you say so.
- *About students?* Yes. It is a new record about children.
- *District:* stamped when written.
- *Deletion and purge:* a new collection, so it must be added to the student deletion list, the tenancy inventory, the data map, the account-combining list and the security rules (server only). Until it is, deletion and purge would miss it.
- *A late start loses* the days on which a student opened MathMaster and answered nothing. Days with answers can still be counted later.

**(d) Your earlier decision, to decide again.** On 11 December you accepted "do not add one; usage is measured from answers" (`docs/plans/2026-12-11-pilot-results-report-design.md`, section 5 and decision 8). The reasons still hold: signing in is not use, and it avoids a new log of when children sign in.

| | What it adds to a study | What it costs in privacy |
|---|---|---|
| **No record** (today) | Nothing. Answers and minutes already show use | Nothing |
| **The day only** (recommended) | Tells "never opened it" from "opened it and did nothing", and how many days each student came. Also shows a class that could not get in | A new dated record about each child, with no time of day. The data map and privacy pages need a line, and you must set how long it is kept |
| **Every sign-in with its time** | Also time of day, and home against school | The most: it shows when a child was online, evenings and weekends included. Not needed for the report |

None of these should keep a device, a network address or a place.

If the answer is no, the pilot can still report students who answered, how often, and for how many minutes. It cannot say why the others did not.

## 4. The version of the platform: not on any student record

**(a) Today.** The website knows its version (`src/platform/runtime/buildInfo.js:12-14`) and so do the functions (`functions/platformFunctions.js:36-42`), but neither is written with a student's work.

The release tool does save a file for each release, with its time, commit and result (`scripts/release-firebase.mjs:494-520`). The files are in `release-reports/`, which Git ignores (`.gitignore:35`), so they exist only on the machine that ran the release.

**(b) Smallest change, in two parts.**

1. **No code: keep every file in `release-reports/`,** backed up somewhere safe, from now to the end of the pilot. Every answer has a time, so these files say which version the server was running when it was marked. There is no student data in them.
2. **A small build: put the website's version on the day record in section 3.** It matters because a tab left open keeps running the older website. If you say no to that record, the version can go on the assignment summary and the Path session instead, which is a larger change because it touches the security rules for the live signal (`firestore.rules:347-358`).

- *About students?* Part 1, no. Part 2 adds a version number to a student's record, with that record's district, deletion and purge.
- *A late start loses* nothing for part 1 if the files are kept. For part 2, which website version each student was on.

## 5. The start check and the end check

**(a) Today.** A Test Cycle can be given and every answer is saved (`examSessions`, `testCycleRecords`).

The design asked for two options, which you approved (decision 17): keep the check out of the gradebook, and hold the answers until the teacher opens them. **Neither is on main or the spine.** They were built, then taken off to come back as a feature of their own (design, section 20).

**(b) Smallest change: no code, if nobody presses Release.** Until a teacher releases a Test Cycle's results:

- the student cannot open the review (`functions/testCycleFunctions.js:402`);
- there is no recorded grade (`functions/shared/testCycleRecord.mjs:195`), so none is sent to Google Classroom (`functions/classroomFunctions.js:3338`).

So the start check can be given in week 1 and left unreleased until the end check is done. This is from reading the code; the rehearsal below must prove it on a made-up class.

**What to watch:**

- **One press of Release undoes it.** It writes the grade, and it opens the answers once every student has sat the check. Tell each pilot teacher in writing.
- Set the check's Review to "not required". A required Review becomes a grade of its own in TEAMS (`src/platform/grading/testCycleReviewGrade.js:39-44`).
- When both checks are finally released, their grades do reach the gradebook. To avoid that, leave them unreleased and take the scores from the saved tests. No report reads those scores yet.
- Unreleased answers do not count toward a student's mastery.

Building the two options removes these risks. The design puts them at 3 days and 2 days, and they need your yes as a named feature.

**What must be made either way:** one set of questions for each pilot course, 10 to 12 a check. The design allows about a week. The end check uses the same set with different numbers.

- *About students?* Yes: answers and scores.
- *District:* both records carry it.
- *Deletion:* both go with the student (`functions/lib/admin.js:13, 51`).
- *Purge and export:* both are listed as the district's.
- *A late start loses* the starting point. A check given in week 3 measures from week 3. With no start check there is no growth number.

## 6. The pilot report: not on main

**(a) Today.** None of it is on main. It is built and audited on the spine as slice Q: `functions/pilotReportFunctions.js` has `createPilot` (:107), `storePilotWeeks` (:125) and `getPilotReport` (:161). Its switch, `pilotReport`, is off for every district.

**(b) Smallest change.** Merge and release slice Q, turn `pilotReport` on for the pilot district, then write the pilot's record once.

- `createPilot` writes the weeks, the classes and the weeks with no school. It holds no student data and cannot be edited; a change is a new record with a reason.
- `storePilotWeeks` writes each finished week as counts.
- *About students?* The weekly records hold counts only. One list, `members/current`, holds student ids.
- *District:* all of it sits under the district's own record.
- *Deletion:* slice Q brings the step that takes a deleted student off that list. The deletion code it plugs into is already on main (`functions/lib/studentDeletionStages.js`).
- *Purge and export:* the spine lists all three records as the district's.

**Three things to know:**

- **Nothing runs by itself, and there is no screen.** Only the main administrator can store a week, and it has to be done after each week ends. A timer would be a new build.
- **A week stored late is counted from the classes and completion as they are that day.** Who was in the class that week, and what was finished by its end, is lost. The number of answers is not.
- **The report has no minutes, no sign-ins and no check scores.** Those would be added later, from the records above. Classes under 10 students are left out.

---

## (c) What goes on, in what order

You ruled that no switch changes from 5 to 8 January.

| When | What | Needs your yes? |
|---|---|---|
| Now | Finish R7, then the small set, SECOND and the switch pages. Keep the `release-reports/` files | Already in hand |
| 5 to 8 January | Nothing is switched | |
| First functions release after 8 January | Minutes on My Math Path | Decision 1 |
| January | Merge and release slice Q, alone. The report stays off | Decision 3 |
| January | Build and audit the day record, with the version on it. Release it off | Decision 2 |
| By 5 February | Turn on the day record and `pilotReport`. For the first district `pilotReport` is set in the code, so it takes a release | Each its own yes |
| Week of 8 February | Rehearse with a made-up class: one assignment, one Path session, one check left unreleased, one stored week, one deleted student. Read each record | |
| By 12 February | The start check's questions are ready for every pilot course | Decision 4 |
| 16 to 19 February | Write the pilot's record: a dry run first, then for real. Monday 15 February is a holiday | Your yes on the day |
| Week of 22 February | Pilot starts. Every class sits the start check that week | |
| Monday 1 March | Store the first week, and then every Monday. Keep the output | |

**Weeks to count.** Spring break is 15 to 19 March, so list that week as one with no school. Eight school weeks from 22 February then end on Friday 23 April. From the backup date they end on Friday 14 May, one week before school ends on 21 May, so the end check has almost no room to slip.

**If time runs short,** protect them in this order: start check questions, minutes on My Math Path, the pilot's record and weekly store, then the day record. The report's pages can come later; the records cannot.

## One more thing that is lost each day

Today, a second try at a question replaces the first try's answer. The code that keeps every try is on main (`functions/lib/studentAnswerHistoryStore.js`), one switch for assignments and one for My Math Path. Both are off unless the main administrator turns them on (`functions/shared/studentAnswerHistory.mjs:48-56`). I did not read the live setting. If a study may ask how students' mistakes changed, both need to be on before 22 February. Tries made before that cannot be recovered.

## What I did not check

- Nothing was run. Each "recorded today" comes from reading the code, not from a real record.
- Slice Q was read on the spine, not merged onto today's main. Its size and any clashes are not measured.
- The days given for the check options and questions are the design's own, not re-estimated.
- What the pilot agreement or the district's privacy terms say about a new record of days opened. That is a question for counsel.
