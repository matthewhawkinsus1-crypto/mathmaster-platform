# What must be recorded before the pilot starts on 22 February

**For:** the owner. **Date:** 30 December 2026. **Status:** reading only. Nothing was changed, run or released, and no live site or real record was opened.

**Read on:** main `23f5bdcca7c9` (R7), with the switches as that code sets them. File and line numbers are main's unless a line says "spine", which is the branch `claude/district-platform-phase2`.

**Dates:** the pilot starts Monday 22 February 2027, or Monday 22 March as the backup.

## Where it stands: 30 December, late evening

You said yes to Q783 to Q788, Q824 to Q833, Q835, Q886 to Q889, and Q892. Everything below is a patch, waiting for an audit and then for your yes by number to merge, to release and to switch on. Nothing is live. The rest of this page is the reading from earlier the same day; where the two differ, this part is right.

| | What | Patch (`slice-patches/`) | Its switch |
|---|---|---|---|
| Q783 | Minutes on My Math Path | `pilot-1-path-minutes` | None: on with its release |
| Q784, Q786 | The days a student opened MathMaster, with the website's version | `pilot-4-days-opened` | A live setting, off |
| Q785 | The pilot report, alone | `pilot-2-report-functions` | `pilotReport`, off |
| | The start check and the end check | `pilot-3-start-end-checks` | `pilotReport`, off |
| | Growth between the two checks | `pilot-5-growth` | `pilotReport`, off |
| Q835 | The Monday command | `pilot-7-monday-command` | None: it does nothing until you run it, and refuses while `pilotReport` is off |
| Q888 | The command that starts a pilot | `pilot-8-start-a-pilot` | The same |
| Q892 | Only a pilot's classes can have a check: the "Pilot check" box shows only on a Test Cycle given to them alone, and the server refuses any other class or student | `pilot-10-pilot-classes-only` | `pilotReport`, off. **A pilot must be started before its teachers can make the start check** |
| Q787 | One page of steps for pilot teachers | A draft: `docs/plans/pilot-teacher-steps.md` | |
| Q788 | Keep every answer | The code is on main. `pilot-6-answer-switch-tool` is the way to turn it on | Two live settings |

### The weekly count is by hand for the pilots (Q825)

Each pilot's week is counted and stored by hand, each Monday, with a command you run (Q835; `pilot-7-monday-command`). Run plainly, it says what it would store, in counts, and changes nothing. A second command stores it and keeps a receipt. There is no scheduled job. Starting a pilot, once for each, is a command of the same kind (Q888; `pilot-8-start-a-pilot`). **The Monday job is built before a third district starts a pilot.** The reminder is at the foot of `docs/plans/pilot-teacher-steps.md`.

### A student who changes class: one exception (Q889)

A teacher's version of the report shows a student only from the week they joined the class (D10). **You allowed one exception:** if the class they came from was given the same start check, the new teacher sees that student's start check score from before they joined. That one score only. Weeks, answers and finished work from the earlier class stay unseen.

### The two releases

- **Release 1:** minutes on My Math Path, the days opened, and the command that turns on keeping every answer.
- **Release 2, alone:** the pilot report, the two checks, growth, the Monday command and the command that starts a pilot. `pilotReport` stays off; turning it on for the pilot district is one more line with its own yes and release.

The patches in that order, with sums: `slice-patches/pilots-in-order`. This replaces the tables at the foot of this page where they differ.

### Two dates for a study's data

- **Take the study's answers before 21 May 2027** (Q832). After that day only the first try at each question is left.
- **Take the study's copy of the days opened before 31 July 2027** (Q830). Each school year's days are deleted that night.

### Keeping every answer: what turns it on (Q788)

**It is a live setting, not something in the code.** Two switches sit in one settings record, `platformFlags/studentDataCapture`: one for assignments and Recovery (`assignmentAnswerHistory`), one for My Math Path (`pathAnswerHistory`). Each is on only when it says exactly `true`. If the record was never written, both are off. Turning one on needs no release and works within a minute, for every district on the platform.

**There is no way to press it today.** The server function that changes it exists, but no screen or command calls it. So I built a command for the terminal. Run plainly, it reads and prints what is on now. That is also how to learn the live state, which I have not looked at:

`node scripts/set-student-data-capture.mjs --project <project> --confirm-project <project>`

To change one, it first shows what it would do and changes nothing. A second command makes the change, keeps a receipt and writes a line in the audit log. The way back is the same command with "off".

**What is kept, exactly.** It is not quite every answer:

- the first try and the latest nine for each question, up to 2 KB each;
- after the school year ends (21 May 2027), **only the first try**. You decided to leave that yearly job as it is (Q832).

It is kept from the moment it is on. Tries before that are gone.

### The day record: what it costs in privacy (Q784)

- It is a new dated record about a child. Today MathMaster keeps only the last time a student's app opened, and writes over it.
- It keeps the day only: no time of day, no count of visits, no device, no place. It does show weekends and holidays.
- Nobody sees it in MathMaster: not the student, a teacher or an administrator.
- The database itself notes when any record was written. MathMaster does not read or show that, and leaves it out of a district's export, but someone running the database by hand could see it.
- Deleting a student deletes their days.

- Each school year's days are deleted on 31 July (Q830). A nightly job that already runs does it, so there is no new schedule.

**The words are approved** (Q831, Q886). **Before it goes on, counsel decides whether families must be told first.** It stays off until then, and until your yes by number to turn it on. The words:

> **For the family page,** in the list of what we keep about your child: "A list of the days your child opened MathMaster, with no times; each year's list is deleted on 31 July."

**For the data exhibit,** one row:

| Kind of data | What is collected | Why | Required or optional | Kept until |
|---|---|---|---|---|
| Application use | The dates on which a student opened the application, with the student's account ID, class and the application's version. No time of day, device, network address or location | To report use of the application to the district, and for a pilot study the district has agreed to | Optional: collected only while switched on | 31 July after the school year; sooner if the student or the district's data is deleted |

The exhibit's own name for this kind of data must be read from the version of the agreement the district sends.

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

1. **Minutes on My Math Path: turn it on?** You approved building it on 11 December; the January page left it off with no date. Recommended: yes, in the pilots' records release (Q782).
2. **A record of which days a student opened MathMaster: yes or no?** You said no on 11 December. Recommended: yes to the day only, with no time of day. Section 3 gives both sides.
3. **The pilot report before 22 February.** You said yes to a release for the pilots' records (Q782). The report's own part should still go alone, as you decided (decision 67). See "The pilots' records release" at the end.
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

**Can each teacher give it to their own classes and keep it out of the gradebook? Yes today, if the teacher follows these steps.** Nothing in the platform enforces them.

1. Each teacher makes their own copy of the check (Duplicate, in Assignments) and assigns it to their own classes. A copy starts with no class (`src/app/teacher/workspaceAssignmentActions.js:1272-1335`). The end check is another copy: the same standards, with different numbers.
2. Name them "start check" and "end check" only. Promise no state test result.
3. Set the check's Review to "not required". A required Review becomes a TEAMS grade of its own, even with the check unreleased (`src/platform/grading/testCycleReviewGrade.js:39-44`).
4. In the TEAMS gradebook screen, set the check to "Not sent" for each class linked to TEAMS (`functions/gradingFunctions.js:5063`). It then stays out of TEAMS even after a release.
5. Do not post it to Google Classroom.
6. Do not press Release until the end check is done.

**What stays imperfect:**

- **One early press of Release** opens the start check's answers once every student has sat it, weeks before the end check uses the same kinds of question. It also writes the grade into MathMaster's own gradebook, where no setting keeps it out.
- **The student's screen still says "Test",** and after it "Your score appears when your teacher releases results" (`src/platform/student/testCycleDiscovery.js:119, 206`). The title can say "start check"; those words cannot be changed without a small build.
- **The teacher gets no score before release** (`functions/lib/secureExam.js:330`). The design assumed they would see it at once.
- Unreleased answers do not count toward a student's mastery, and no report compares the two checks yet.

Building the two options removes the first of these. The design puts them at 3 days and 2 days, and they need your yes as a named feature.

**Why each teacher gives it.** The Texas adoption research says a check that a teacher chooses and gives to their own classes falls outside the state's limit on required tests in spring 2027. That is research, not legal advice, and I did not check it. The district's testing coordinator should confirm before the pilot starts.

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

No switch changes from 5 to 8 January (Q102). The order after that is the release at the end of this page. The other dates:

| When | What |
|---|---|
| Now | Finish the district chain: R7, the small set, SECOND, the switch pages. Keep the `release-reports/` files |
| By 5 February | The pilots' records release is out and its switches are on |
| Week of 8 February | Rehearse with a made-up class: one assignment, one Path session, one check left unreleased, one stored week, one deleted student. Read each record |
| By 12 February | The start check's questions are ready for every pilot course |
| 16 to 19 February | Write the pilot's record: a dry run, then for real. Monday 15 February is a holiday |
| Week of 22 February | Pilot starts. Every class sits the start check that week |
| Monday 1 March | Store the first week, then every Monday |

**Weeks to count.** Spring break is 15 to 19 March, so list that week as one with no school. Eight school weeks from 22 February then end on Friday 23 April. From the backup date they end on Friday 14 May, one week before school ends on 21 May, so the end check has almost no room to slip.

**If time runs short,** protect them in this order: start check questions, minutes on My Math Path, the pilot's record and weekly store, then the day record. The report's pages can come later; the records cannot.

## One more thing that is lost each day

Today, a second try at a question replaces the first try's answer. The code that keeps every try is on main (`functions/lib/studentAnswerHistoryStore.js`), one switch for assignments and one for My Math Path. Both are off unless the main administrator turns them on (`functions/shared/studentAnswerHistory.mjs:48-56`). I did not read the live setting. If a study may ask how students' mistakes changed, both need to be on before 22 February. Tries made before that cannot be recovered.

## What I did not check

- Nothing was run. Each "recorded today" comes from reading the code, not from a real record.
- Slice Q was read on the spine, not merged onto today's main. Its size and any clashes are not measured.
- The days given for the check options and questions are the design's own, not re-estimated.
- What the pilot agreement or the district's privacy terms say about a new record of days opened. That is a question for counsel.

## The pilots' records release (Q782)

You said yes to a release for the pilots' records, after the district chain and before 22 February. The release and each switch are still your own yes, by number.

**It should be two releases, back to back.** Your decision 67 says the pilot report is released on its own, not mixed with anything else. If you would rather have one, that decision has to be lifted first.

**What must be live before either:**

- **R7, closed**, and the rest of the district chain, as you set the order.
- **New records get their district** (`stampNewWrites`). It is on in main's code (`functions/shared/districtTenancy.mjs`). Without it, the new records would not carry their district.
- For release 2, the student deletion that works in stages. It is on main; confirm it is live.

### Release 1: what is recorded about use

| Order | What | Switch | Built? | Latest safe date |
|---|---|---|---|---|
| 1 | Minutes on My Math Path | `PATH_ACTIVE_TIME_SWITCHES.record`. It is in the code, so it goes on **with** the release | Yes, needs the one-word change | Live by Friday 12 February |
| 2 | The day record, with the website's version on it (only if you say yes) | New. Suggested name `studentUseDays`, kept as a live flag so you can turn it on or off without a release. Ships off, then goes on after its check | **No** | Yes or no by 15 January. Built and audited by 29 January. On by Friday 12 February |

After it: a made-up student does one Path session and opens the app on a second day. Read both records and check that each has its district.

### Release 2: the pilot report, alone (slice Q)

| Order | What | Switch | Built? | Latest safe date |
|---|---|---|---|---|
| 1 | `createPilot`, `storePilotWeeks`, `getPilotReport`, and the deletion step | `pilotReport`, off for every district | Yes, on the spine. It must be re-cut on the new main and audited again | Merged by 5 February, live by Friday 12 February |
| 2 | Turn it on for the pilot district | `pilotReport`. For the first district this is in the code, so it goes on with this release or needs another | One line | On by Friday 12 February |
| 3 | The pilot's record | None. The main administrator runs `createPilot` | | Friday 19 February |
| 4 | The first week stored | None. The main administrator runs `storePilotWeeks` | | Monday 1 March |

After it: a dry run of `createPilot` on the made-up class, then one stored week, then delete one made-up student and check they are gone from the list.

### Beside the releases, with no switch

| What | Who | Latest safe date |
|---|---|---|
| Keep every file in `release-reports/` | Whoever runs the releases | From today |
| Start check questions for each pilot course | Not named yet | Friday 12 February |
| One page of steps for each pilot teacher (section 5) | Not named yet | Friday 12 February |
| The testing coordinator confirms how the checks are given | The district | Friday 12 February |

**Not in it:** the two check options (section 5) and keeping every answer. Each needs its own yes. If you say yes to keeping every answer, it is already on main and its switches are live flags, so it needs no release, and the latest safe date is the same: 12 February.

**If a date slips:** 12 February leaves one school week to find and mend a fault. The last possible day is Sunday 21 February for minutes and the day record, and Monday 1 March for storing the first week. For the backup start of 22 March, aim for Friday 12 March, the last school day before spring break.
