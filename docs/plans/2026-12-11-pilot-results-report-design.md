# The pilot results report

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Date:** 2026-12-11
**Status:** design. **Decided by the owner, 2026-12-11** (21:49 UTC, relayed by the lead): every recommendation as put, decision 16 included. Being built on `claude/lane-report-a-question-design`; the three callables and the deletion hook are wired (section 18), behind the `pilotReport` switch that is off for every district; **nothing is written to production.** Every part sits behind a switch that starts off.
**Asked for by:** the district platform lead, for the spring 2027 pilots: free, January to April 2027, 8 to 10 weeks, 2 to 6 teachers and up to 600 students per district, three districts. Each pilot ends at a decision meeting where the district judges it on results it can see and export.
**The five measures agreed with a district at the start:** (1) the share of pilot students who use MathMaster each week (target 80%); (2) assignment completion; (3) teacher time saved on grading (a survey, backed by counts); (4) growth on a short check aligned to the Texas standards (TEKS), given at the start and the end; (5) teachers who want to keep it.
**Modelled on:** `2026-12-11-report-a-bad-question-design.md` (fixed-field summaries with a test) and `2026-12-11-staff-and-agent-entry-design.md` (shelves: what crosses without names).

## The short version

Almost everything the report needs is already recorded. What is missing is a calculation that adds it up for a class and for a pilot. **The recommendation is one calculation on the server, from records that exist today, printed three ways:** for the teacher, with names, and kept in the district; for the class, with no student in it; and for the whole pilot, with no student and no teacher in it. The third is the only one the company may quote.

Two of the three new records the lead listed are **not needed**: usage can be measured from answers instead of sign-ins, and the grading counts can be counted from records that exist. One new record is needed: **the pilot's dates and classes**. Writing it is the owner's go-ahead.

Growth is the hard part. The weekly mastery history goes up with practice whether or not anyone learned more. So the recommended growth number is a **start check and an end check** on the same standards, with different numbers, given through the existing test cycle. The report says what changed. It does not say MathMaster caused it, and it never predicts a STAAR score.

## 1. What is recorded today: the lead's check, verified

**How it was checked.** Every statement in the lead's message was looked up in the code at `8dc7e47e4` (this branch after merging the spine). Collections, fields, the function or screen that writes each record, and the rules that let a browser read it were read, not run. Nothing was run against a real project.

| The lead's statement | Verdict | What the code says |
| --- | --- | --- |
| Weekly mastery snapshots per student, kept 60 weeks | **Partly.** 60 is right; the rest needs correcting | One document per student, `studentMasteryHistory/{student}`, holding a map of weeks (Monday dates). In each week, every standard has an estimate (0 to 100) and a status. At most 60 weeks, and under a 512 KB cap, so possibly fewer. **Not written on a schedule:** the server updates it in the same step as the mastery profile, each time it records an answer (`updateMyMathPathMasteryFromEvidence`, `functions/mathPathFunctions.js`). A week with no answers has no entry. A late answer lands in the newest week, never an older one (`functions/shared/masteryHistory.mjs`). It counts every answer the server records: Path practice, released test answers, and assignment answers graded on the server. It deliberately leaves out the gradebook's own per-assignment summary, which keeps no past. A teacher of the student may read it (`firestore.rules`) |
| Sessions with active minutes | **True for assignments only, and in three places** | (a) `studentSessionSummaries`: one per assignment session, with `activeSeconds` (counted only while the tab is visible and there was input in the last two minutes), `answered`, `correct`, `classId`, `startedAt`, `endedAt`. Written by the server when a session ends. Kept with no end date. (b) `grades/{student}/engagementMinutes/{assignment}__{day}`: the minutes in which a student was active, per assignment per day. (c) Running totals per assignment on the student's grades record. **Math Path sessions and test cycles record no active time**, only start and end times |
| Question statuses | **True** | `grades/{student}.gradesByAssignment[assignment][position]`: status, tries, time, the last try's time, credit. Every answer is also a dated record in `grades/{student}/evidenceEvents` and a receipt in `studentSubmissionReceipts` |
| No completion rate | **Mostly false** | The gradebook bar already shows, per assignment per class, "Students / Complete / In progress / Not started / Below 70%" (`classGradeProgress`, `src/platform/teacher/assignmentProgress.js`; `GradebookAssignmentBar.jsx`; the Assignment Hub). It is counted in the browser, one assignment at a time. It is not kept, not shown as a percentage, and not added up across assignments, weeks or classes |
| No usage report | **True** | Nothing shows or exports how many students used MathMaster in a week. The nearest views are one student's sessions (Student Support) and the weekly Path completions per student |
| Student sign-ins not logged | **True** | The student sign-in (`studentSignIn`) and the role check (`resolveSignedInRole`) write nothing for a student. Teachers get a "last signed in" time (latest only). The nearest thing for a student is `growthRewardState/{student}.lastSyncAtMs`, overwritten each time the app opens: a "last opened", with no history. Live presence (`presence/{student}`) is deleted when a session ends and becomes the session summary above |
| No measure of teacher time | **Partly** | No running count exists. But what such a count would count is already recorded: each answer says whether the server or a person graded it (`gradedBy`); grades sent to Google Classroom (`classroomGradeSyncs`, one row per student per post, latest state); the weekly Path grades sent (`weeklyPathClassroomSyncs`); the district gradebook ledger (`teamsSyncLedger`); grade files made for upload (`gradeTransferSnapshots`); and every grade override, dated and kept (`grades/{student}/gradeOverrideAudits`) |
| No class growth view or export | **True** | The per-student history above has three readers (the student's My Progress, the teacher's view of one student's Path, the growth rewards). Nothing adds it up for a class |
| The one class export (TEKS) uses the student id | **Partly: there are four, not one** | The Texas Standards dashboard (`src/TexasStandardsDashboard.jsx`) has four downloads: the student TEKS report and the TEKS matrix (both CSV, both naming students by id only, never by name), the item analysis (per question, no student column), and a full JSON (ids only). The screen itself shows names |
| The teacher's TEKS view leaves out Path practice and tests | **True** | It reads only the gradebook's per-assignment rows (`collectStudentEvidence`, `src/masteryEngine.js`). Path practice and test answers are added to the server's mastery profile, which no teacher dashboard reads. One exception: the non-secure Review part of a test cycle is stored as assignment rows, so it can appear |
| The college-readiness teacher view (SAT, ACT, TSIA2, ASVAB) shows empty | **True in substance; not blank** | `CcmrDashboard.jsx` is built from the same assignment rows, which carry no test framework (`legacyEvidenceAdapter.js` says so: "an EMPTY CCMR transfer picture"). The students are listed, each marked "No exam-style evidence". The practice it should show is in `grades/{student}/evidenceEvents`, with the framework on each record. Also, with the teacher's default "summary" data mode, the profiles are empty altogether |

**Found besides:**
- **Accommodations.** The counting tool is `src/platform/supports/supportAuditReport.js` (`generateStudentSupportAuditReport`): times each support was offered and used, and supports given without being authorised. Nothing imports it, not even a test. Its sibling `supportTelemetryLogger.js` is also unused. It counts **one student**, not a class. The records it would count are `grades/{student}/supportEvidence` (offered, used, declined and so on) and the support usage on each answer record.
- **Pre and post.** A test cycle's retest is **not** a second form of the same check. It is shorter, mostly aimed at what the student missed, and only for students who did not pass (`functions/shared/testCycleRetest.mjs`, `testCyclePolicy.mjs`). A true start and end check is two test cycle assignments with the same blueprint (section 3).
- **STAAR layout.** An assignment or section can be shown in the STAAR layout (`presentation: "staar"`). Student records do not say it was. It can be told apart only by looking up the assignment.
- **No pilot anywhere.** No record holds a pilot, its start date, a baseline week, or a class's start date. A class has `createdAt` only.

## 2. The report itself

### What a math coordinator reads

**One printed page per class, and one for the whole pilot.** Five numbers, each with its definition printed underneath in one sentence, the weeks it covers, and how many students it is about.

| # | Measure | Definition, exactly | Honest after 8 weeks? |
| --- | --- | --- | --- |
| 1 | **Weekly active students** | A student is **active in a week** (Monday to Sunday, school time zone) if the server recorded **at least one answered question** from them that week, from an assignment, Path practice, a test or a live challenge. The share is active students over **enrolled students** that week (below). The page shows the share for each pilot week, and the share of weeks at or above the target | **Yes.** It is a count of recorded answers, which a sceptic can check |
| 2 | **Assignment completion** | For each assignment given to the class during the pilot and due by the report date: complete students over students it was assigned to, using the gradebook's own meaning of "complete" (`classGradeProgress`). The page shows the overall share (each student-assignment counts once) and the median per assignment | **Yes** |
| 3 | **Grading done for the teacher** | Counts only: answers graded by the server; grades sent to the gradebook or Google Classroom; grades a teacher changed by hand. The teacher survey's time estimate is printed beside it, labelled as the teachers' own estimate | **Yes, as counts.** Minutes saved is the teachers' estimate, and the page says so |
| 4 | **Growth on the start and end check** | The class average on the end check minus the average on the start check, for students who took both; with how many took both, and the share who gained | **Yes, with its caveats printed** (section 3) |
| 5 | **Teachers who want to keep it** | From the end-of-pilot survey: how many of the pilot's teachers said yes | **Yes.** Typed in by hand (section 5) |

**Enrolled students, joiners and leavers.**
- A student counts in a week's denominator if they were on a pilot class's roster **for any school day of that week**.
- **Today the roster keeps no join or leave dates** (a student has the current `classId` only). Until memberships carry dates (`2026-12-10-memberships-as-records-design.md`), the rule is: a student counts **from their account-creation week**, the later of the pilot's first week and the week their student record was created; a record with no date counts from week 1 (**the owner's decision, 2026-12-12**, replacing the first-answer rule, which dropped slow starters from the early weeks). There is no other option. A student who has left the class is **not on the roster at all**, so they drop out of every week. The page says so in a line: "Students who left the class before this report are not counted."
- Weeks with no school (Spring Break, a holiday week from the district calendar) are left out of every average and marked on the page.

**What is shown but not judged after 8 weeks:** the weekly mastery history (section 3: it rises with practice), and the STAAR reporting categories (section 4: a description of where practice went, not a prediction).

### Three versions from one calculation

| Version | Who | Holds | Where it lives |
| --- | --- | --- | --- |
| **Per student** | the teacher of record and the district's admins | each student's name, weeks active, completion, start and end check scores, minutes on assignments | on screen and printed; a CSV with names for the teacher. **Never stored**, never leaves the district |
| **Per class** | the district (the coordinator) | the five measures for one class; **no student in it** | on screen, printed, CSV |
| **Whole pilot** | the district, and **the only version the company may quote** | the five measures across the pilot's classes; **no student and no teacher in it** | on screen, printed, CSV; the company sees it only as the district shares it, or as the fixed fields below |

**Fixed fields for the two no-names versions.** Each is a list of named numbers, and nothing else:

- *Per class:* course; grade band; the number of students enrolled (first and last week); the number of pilot weeks; weekly active share for each week; the share of weeks at or above target; completion (overall and median); assignments counted; answers graded by the server; grades sent to a gradebook; grades changed by hand; start check average, end check average, the number who took both, the share who gained; for Algebra I, mastery by reporting category (section 4); supports offered and used (counts, section 7).
- *Whole pilot:* the same, without course-level detail where a course has one class, plus the number of classes and teachers, and the "keep it" count.
- **Small numbers are hidden** (replaced by the one printing rule, section 12). A figure with fewer than 10 students behind it prints "not shown"; a count of students under 10 prints "fewer than 10". With 2 to 6 teachers, a class-level number can point at a handful of children, and a supports count can point at a child with a disability.
- **A test** lists the allowed fields of each version and fails if the calculation's output gains another key, or if any value is a string that is not on a short list (course names, week dates). A second test feeds the calculation records with names in them and checks that no name, id or email appears in either version.

## 3. Where it is calculated, and growth

### On the server, on demand

**One pure calculation**, `functions/shared/pilotReport.mjs`, that takes records and returns the three versions. It reads nothing itself, so it can be tested on made-up records and used by the demonstration (section 8). **One callable**, `getPilotReport({ pilot, classId? })`, reads the records and hands them to it. The teacher of record may ask for their own classes; the district's admin for the whole pilot. It refuses when the switch is off.

**What it reads per student, and the cost for 600 students and 10 weeks:**

| Read | For | Reads |
| --- | --- | --- |
| `grades/{student}` (one document, with every assignment's statuses) | completion | 600, but large documents (one reached 86% of the 1 MiB limit): read 50 at a time |
| `grades/{student}/evidenceEvents`, one question per week asking "any answer this week?" (limit 1) | weekly active | 600 × 10 = 6,000 |
| `studentMasteryHistory/{student}` | supporting growth line, STAAR categories | 600 |
| `testCycleRecords` for the start and end checks | growth | about 1,200 |
| Counting queries on receipts, Classroom posts and override audits | grading counts | a few hundred (a count costs one read per thousand matched) |
| `studentSessionSummaries` for the class (optional: minutes on assignments) | the per-student page | about 3 to 10 per student per week: up to 60,000 |

**About 9,000 reads without minutes, about 70,000 with**, a few cents either way, and well under a minute. **Recommendation: compute on demand,** and leave out minutes from the class and pilot versions (they cover assignments only, so they understate a student who mostly practises). Keeping a weekly copy up to date needs a scheduled job per district (the scheduled jobs design) and a stored copy of derived data; it buys nothing a 30-second calculation does not. The printed page is the frozen copy for the meeting.

**A district filter.** Every read is by the pilot's class ids, so a district's report reads only its classes today. When records carry `district`, each query adds the district through `districtScope`, as the server enforcement design does for scans. Nothing else changes.

### Growth: two candidates

| | (a) The weekly mastery history: first pilot week against the last | (b) A start check and an end check |
| --- | --- | --- |
| **What it is** | Each student's estimate on each standard, first week against now, averaged | Two short checks (10 to 12 questions) on the same TEKS expectations, built from one test cycle blueprint, given as two separate test cycle assignments in week 1 and the last week. A different assignment gives every student different numbers from the same question families (`testCycleIssuance.mjs` seeds on the assignment, student and stage) |
| **Costs** | Nothing new: one read per student | A blueprint per pilot course (content work: families must be approved bank questions; Algebra I has 245 families covering 49 of 49 content standards); two class periods of a teacher's time |
| **What it can support** | "Students reached Mastered on N more standards during the pilot", which is a statement about **practice and coverage** | "On a check of these expectations, the class average went from X to Y; Z of N students gained", which is a statement about **performance on a fixed set of expectations** |
| **What confounds it** | **More practice produces more evidence**, whether or not anyone learned more: a standard nobody practised has no estimate in week 1 and gains one as soon as it is taught. A class that uses MathMaster more looks as if it grew more. Late answers land in the newest week | Ordinary teaching for 8 weeks would raise the score anyway: **there is no comparison group**. Students know the format the second time. Students absent for either check drop out |
| **Honest to show after 8 weeks?** | As a line about practice, not as growth | **Yes**, as the headline growth number, with its caveats |

**Recommendation: (b) as the growth number, (a) as a supporting line about practice.** The page prints, under the growth number: "Students took two forms of the same short check, at the start and the end of the pilot. The forms had the same kinds of questions with different numbers. Ordinary teaching also raises scores over 8 weeks; this pilot had no comparison group, so the change cannot be credited to MathMaster alone."

**The report must not say:** "MathMaster raised achievement", "students grew N months", any comparison with students outside the pilot, or any growth figure from (a) alone.

### What the test cycle does today, and the two options the checks need

Checked in the code by another lane on 2026-12-11 and confirmed here (`functions/shared/testCyclePolicy.mjs`, `functions/lib/secureExam.js`, `functions/lib/testCycleAnswersHold.js`, `functions/testCycleFunctions.js`, integration test D15).

- **Results can be held until the teacher releases them.** A test cycle's test is always secure, with feedback set to "teacher release": the score, right and wrong, review, corrections and the retest reach the student only after the teacher releases.
- **But a release has no date, and does everything at once.** The teacher presses one button and the student gets everything. For a check that should have no corrections and no retest, the teacher must press "Disable retest" for each student.
- **The correct answers and worked solutions open by themselves** as soon as no student on the roster is left to sit the test (`answersReleaseVerdict`, `testCycleAnswersHold.js`). For the start check, that means the solutions to the end check's question families would be open weeks before the end check.
- **A test cycle cannot stay out of the gradebook.** Releasing always writes the recorded grade (`writeTestCycleRecord`, `testCycleFunctions.js`). From there it reaches Google Classroom (for linked posts with grade return on), the district gradebook (TEAMS), the in-app gradebook and Grade Export. No policy setting says otherwise.

So the start and end checks need **two small policy options**, each allowed only when the district's `pilotReport` switch is on:

| Option | What it does | Size |
| --- | --- | --- |
| **`gradebook: "none"`** | The record is still written, so the student's card and the pilot report can read it. The Classroom grade trigger, Grade Transfer, the TEAMS builders and the in-app gradebook projection each skip a cycle with this setting | about 3 days: one policy field and four places that skip it, each with a test that the grade does not reach it, and one that the record is still written |
| **An answers hold of `"teacher"`** | The correct answers and worked solutions open only when the teacher releases them, never by themselves. With it, the check's own preset turns corrections and the retest off, so no per-student "Disable retest" is needed | about 2 days: the hold rule gains the setting, the preset sets the existing corrections and retest fields; tests that the answers stay closed after the last student sits, and open on release |

**What the student and the teacher see between the two checks.** **Recommendation: the student sees nothing from the start check until both checks are done.** After the start check they read "Thanks. You will see how you did at the end of the pilot." At the end, the teacher releases both checks together and the student sees both scores side by side. Showing the start score alone would give nothing away. But one release does everything at once today, so showing the score means opening right and wrong as well, and those point at the question families the end check uses. **The teacher sees the start check's results at once**, as for any test cycle before release: each student's score and the class's result per standard. That is the point of a start check for the teacher. (Decision 16.)

## 4. STAAR

- **Mastery by Algebra I reporting category.** The five categories and each standard's readiness or supporting classification are already in the data (`ALGEBRA_I_REPORTING_CATEGORIES` and `classification`, `functions/shared/texasStandards.mjs`: 16 readiness and 33 supporting standards, counted in the file). The class page shows, per category, **the share of the category's standards that the class practised during the pilot, and the average estimate on those**, from the server's mastery profile. Readiness standards are shown apart from supporting standards. Nothing like this exists today.
- **Work done in the STAAR layout.** **Recommendation: do not mark it in student records for version 1.** The layout is a way of showing questions, not a different test, and grading is the same. If a coordinator asks, the calculation can tell it apart by looking up each assignment's layout. Marking it in every answer record would be a new field on a record the server writes for every answer.
- **Never implied:** a predicted STAAR score, a predicted performance level, or "on track to pass". The existing code estimates "Masters / Meets / Approaches" levels (`estimateInstructionalPerformanceLevel`, `src/masteryEngine.js`) with a disclaimer that they are not official STAAR classifications. **Recommendation: the pilot report does not print those labels at all.** On a page handed to a district at a decision meeting, they would be read as a prediction, whatever the small print says.

## 5. What needs a new record

Each is a new write to production data, so each is the owner's go-ahead.

| Record the lead listed | Needed? | Why |
| --- | --- | --- |
| **A sign-in time** | **No (recommended).** Measure 1 is defined by recorded answers | A sign-in is not use: a student who signs in and does nothing should not count. Answers are already recorded. It also avoids a new log of when children sign in |
| **Running counts of steps graded automatically and grades passed to a gradebook** | **No (recommended)** | Counted from records that exist (section 1), with counting queries that cost one read per thousand. A running counter is one more record to keep right |
| **The pilot's start date and baseline week per class** | **Yes** | Nothing records a pilot. Without it, "week 1" and "the pilot's classes" have to be typed in each time |

**The pilot record, the smallest that works:**
- **Where:** under the district's own record, `districts/{district}/pilots/{pilot}`: a district's record, reached by its path, written only by the server (the platform writes the district's record, as today). The rules block for `districts` lists `settings` and `status` beneath it; `pilots` gets its own server-only line beside them (the catch-all at the end of the rules already refuses it), with emulator cases.
- **What:** the first and last pilot week (Monday dates), the class ids in the pilot, the targets agreed (the 80% weekly target, and any others), the start and end check assignment ids once they exist, the survey's two numbers when typed in (the teachers who want to keep it, and their estimate of time saved), and who wrote each change and when.
- **No student data,** and no teacher names (class ids only).
- **Kept** with the district's record: in its export, deleted with it.
- **Who writes it:** the district's admin, through a callable (when district admins exist; until then, the administrator), and platform staff only inside an entry (the staff design).
- **The privacy paperwork says:** "When a district runs a pilot, MathMaster keeps the pilot's dates, the classes in it and the targets agreed. It holds no student information. The pilot results report is calculated from records MathMaster already keeps for teaching and grading; it creates no new record about any student." The data map gains one row.

**The teacher survey.** **Recommendation: run it outside MathMaster** (the district's own form, or the company's), and type its two numbers into the pilot record. Building a survey into the product is a new record of teachers' opinions for one number.

## 6. The two faulty teacher views

| | The college-readiness view (SAT, ACT, TSIA2, ASVAB) | The teacher's TEKS view |
| --- | --- | --- |
| **Confirmed?** | Yes: every student shows "No exam-style evidence" | Yes: it shows assignment work only, not Path practice or tests |
| **Why** | It is built from assignment rows, which carry no test framework; the practice records with the framework are in `evidenceEvents` | It reads only the gradebook's assignment rows; Path practice and test answers go to the server's mastery profile |
| **Smallest fix** | A teacher callable (for example `getClassCcmrTransfer({ classId })`, modelled on `getTeacherWeeklyPathCompletions`) that reads each student's exam-style practice records and returns, per student, attempts and results per framework, in the shape the view already draws. About 2 days. Not recommended: a direct browser query, because the existing browser reader of `evidenceEvents` asks without the access-list condition the rule requires, so for a teacher it probably fails today (not run) | Show, beside each standard, the server's mastery profile (`studentMasteryProfiles`) as a second source, labelled "Path and tests", rather than merging the two numbers. About 3 days, slowed by tests that read the dashboard's text |
| **This work or separate?** | **A separate fault.** It is wrong today, for every teacher, pilot or not. Fix it before the pilots, because pilot teachers will open it | **A separate fault**, but the pilot report does not depend on it: the report reads the server's profile directly. Fix it before the pilots for the same reason |

## 7. Accommodations across a class

- The counting tool exists (`supportAuditReport.js`), counts one student, and is connected to nothing. The pure counting part can be reused by the calculation: per class, the number of students with authorised supports; the share of offered supports that were used; and the number of supports given without authorisation (which a coordinator should see).
- **Only in the per-student and per-class versions,** and in the class version **only as counts with the small-number rule** (section 2). In the whole-pilot version: one line, the share of offered supports used, and only if at least 10 students had supports.
- Where it reads: `grades/{student}/supportEvidence`, one query per student for the pilot weeks (about 600 to 3,000 reads).

## 8. A demonstration

The owner records a 3-minute video on accounts with made-up names, with no real student or district on screen.

| Option | What it needs | Against |
| --- | --- | --- |
| **A. The teacher workflow harness** (recommended) | It exists: `npx vite --config tests/browser/teacherWorkflow/vite.config.mjs`, then open `/tests/browser/teacherWorkflow/index.html?reset=1`. It runs the real app, signed in as a made-up teacher, with stand-ins for the database and the server in the browser, and a seeded school with invented names (`tests/browser/teacherWorkflow/fixture.js`). Needs: 8 weeks of made-up answers added to the fixture, the report's stand-in callable answering from the pure calculation, and one npm script. About 2 days | It is not the real server. For a demonstration that is acceptable: the numbers come from the same calculation |
| **B. A seeded class in the emulators on the owner's computer** | The app has no switch to talk to the emulators today (`connectFirestoreEmulator` appears nowhere in `src/`), so: that switch, a seeding script built on `scripts/lib/districtTestFixture.mjs`, and a command that starts the emulators, seeds and starts the app. About a week | More moving parts on the owner's computer; the owner needs Java for the emulators |
| **C. A made-up district in production** (also the planned dress rehearsal) | The second-district work finished: today a second district's teachers and students cannot sign in, and what an administrator adds for it lands in the first district (the two-district rehearsal, gaps 3c and 3d) | Not possible before that work. It writes to production, so it is the owner's go-ahead. And the risk of a real name on screen is higher |
| D. The existing in-app demo | `DemoExperience` with its invented class, in the browser only | It does not show the report, and its numbers are hard-coded |

**Recommendation: A for the video, now; C later, as the rehearsal it is already planned to be.**

## 9. Product, pilot-only or paid

**The owner's decision alone.** **Recommendation, one line:** product for every district, because every district will ask how it is being used, and the pilots are the first to ask.

Designed so any answer is cheap: a switch `pilotReport` in `DISTRICT_FEATURES` (`functions/shared/districtFeatures.mjs`), `requires: null`, off unless a district turns it on. `getPilotReport` calls `requireDistrictFeature("pilotReport", request.auth)` (`functions/functionsCommon.js`) and refuses when it is off; the button is not drawn. Pilot-only, paid, or everyone: the switch is turned on for those districts. No code differs.

**Who sees what on the report screen.** A teacher gets only their own class's version, their students by name; the class-by-class export and the whole pilot stay with the district's administrators (`reportFor` and `PILOT_REPORT_AUDIENCES` in `functions/shared/pilotReport.mjs`, pinned by a test). Asked with no role, the library gives the whole pilot alone (section 16). Widening that is the owner's call.

**Nothing is added to the first load.** The report screen is a new on-demand screen in `src/app/lazyScreens.js`, opened from the administration and gradebook areas; the switch is read through the light switch module the first load already carries. Checked on each slice by `npm run check:first-load` and `npm run budget:exact`.

## 10. Build order

Each slice is invisible until the switch is on.

| Slice | What | Size | Tests | Waits for the second-district work? |
| --- | --- | --- | --- | --- |
| **1** | The pure calculation, `functions/shared/pilotReport.mjs`: the five measures, the three versions, the small-number rule | 3 days | made-up records with known answers; the fixed-field test; the "no name, id or email" test; joiners, leavers and holiday weeks | **No** |
| **2** | The switch; `getPilotReport` reading the records by class; the teacher of record and the administrator only | 3 to 4 days | run through the callable harness for the usual kinds of caller (teacher of record, another teacher, student, another district's teacher, signed out); switch off refuses before reading; a count of reads per student held under a ceiling | **No** (it reads by class; the district filter is added when records carry it) |
| **3** | The printed pages and CSVs (on demand), per class and whole pilot; the teacher's version with names | 4 days | the first-load check and `budget:exact`; source-reading tests that the button is drawn only with the switch on; `npm run lint` | **No** |
| **4a** | The test cycle's `gradebook: "none"` option, allowed only with the pilot switch | 3 days | the grade reaches none of the Classroom trigger, Grade Transfer, TEAMS and the in-app gradebook; the record is still written | **No** |
| **4b** | The answers hold `"teacher"` and the check preset (corrections and retest off) | 2 days | the answers stay closed after the last student sits and open on release; no retest or corrections are offered | **No** |
| **4c** | The start and end checks: a blueprint per pilot course | about 1 week (content) | the two forms share a blueprint and differ in numbers | **No** |
| **5** | The pilot record (`districts/{id}/pilots/{pilot}`), its rules cases, the data map row, and the callable that writes it | 2 days to build; **writing it in production is the owner's go-ahead** | rules emulator cases (no browser reads or writes it); the inventory and data map tests | **No** |
| **6** | The demonstration (option A) | 2 days | the harness loads and the report draws from the fixture | **No** |
| **7** | Separate faults: the college-readiness view; the TEKS view's second source | 2 and 3 days | each with its own callable tests and the dashboard's source tests | **No** |
| **8** | The whole-pilot summary across districts for the company (fixed fields only, as the report-a-question tallies do) | 3 days | the two-district rehearsal: the company sees the fixed fields of two districts and nothing else | **Yes** |

Slices 1 to 7 do not wait for the second-district work: they read by class and are useful to the current district. About five weeks in all for 1 to 6 (4a and 4b add one), plus a week for the two separate faults.

## 11. After the audit (2026-12-12): who was in each week, what was counted, and how a class is named

The audit lane attacked the first build. Findings 1, 2, 4, 8, 10, 11 and 12 are fixed in the code (suppression against subtraction, shares that name fewer than 5 on either side, one district per report, `answersRecorded`, the target on the unrounded share, weeks at target over the printed weeks with `weeksNotShown`, and no week in progress). Three need state that does not exist today, or a decision; this is the design, short.

**Who was in the class each week (findings 5 and 7).** Today a student's record names their class now, and nothing says when they joined or left. So a student who left disappears from every past week, a past week's numbers change when someone moves, and an export of week 2 made in week 4 differs from one made in week 3.

- **What is needed is a record that does not exist: a weekly snapshot.** When a pilot week ends, the server writes, for each pilot class, who was on the roster and who was active that week: `districts/{district}/pilots/{pilot}/weeks/{weekKey}`. **It is a new write to production data** and carries students' ids, so it is the district's record (in its export, deleted with it, and cleared of a student when that student is permanently deleted). **Built behind a per-district switch that starts off**, with a writer nothing loads, dry-run by default, never run against a real project by this lane. Turning it on is the owner's go-ahead.
- **Written once.** A week's snapshot is created when the week has ended and never rewritten (create-only; a second write is refused). Past weeks are read from it, never recomputed, so **an export of a past week is byte-identical whenever it is made**.
- **Leavers stay in the weeks they were enrolled**; the class version gains a count, `leftDuringPilot` (students on an earlier week's roster and not on the latest), hidden by the same small-number rules.
- **Joiners count from the first week they are on a snapshot**, which ends the joiner question (section 2, decision 3): with snapshots, neither first answers nor record dates are needed. Weeks before snapshots existed fall back to the account-creation week and are marked "reconstructed".
- **A disabled student** (account status not active) is not on that week's roster: they leave from the week they were disabled.

**What was counted (findings 6 and 9).** Today the assignments counted are the classes' assignments as they are now: a due date moved later, or an assignment archived, changes past weeks.

- **The same snapshot holds the week's assignments:** every assignment given to a pilot class and due that week, with the due date it had then. An assignment counts in the week its snapshot names it, whatever happens to it after.
- **Archived or deleted before it was due: never counted. Archived after it was due: still counted** in the week it was due. **Unpublished (a draft): not counted.** A test cycle is not an assignment here (as now).
- **Completion stays "as of the report date"** (a student who finishes late counts as complete), labelled so on the page. Only the weekly figures are frozen.

**How a class is named in the no-names versions (finding 13).** The class version was keyed by the class's id, and some ids are made from a period name. It is now keyed `class-1`, `class-2`, … in the order of the pilot's class ids; the teacher's version holds the map from those keys to the classes. No stored state is needed.

**Decisions (the lead's unless marked):**

| # | Decision | Recommendation |
| --- | --- | --- |
| 20 | A weekly snapshot, written once when each week ends, behind a per-district switch that starts off | Yes. **Turning it on writes students' ids to production: the owner's go-ahead** |
| 21 | Completion: as of the report date, or frozen at each assignment's week | As of the report date, labelled |
| 22 | An assignment archived after it was due | Still counted in its week |
| 23 | Class keys in the no-names versions | `class-1`, `class-2`, … by the pilot's class order |

## 12. The second audit (2026-12-12): one printing rule

The audit lane attacked the fixes again and found ways to combine figures: across versions, across weeks, and across two exports made before and after one student leaves, moves or is deleted. The lead decided (D1 to D6). D1 and D2 are built:

- **One printing rule (D1)** for the class and pilot versions, which a district sees and exports. Every printed count is rounded to the nearest 5. Every share is a whole percent worked out from the rounded counts. A figure with fewer than 10 students behind it prints nothing. So 1 of 12 active prints as 0%, the same as none; and 12 of 12 prints as 100%, the same as 8 of 12. This replaces the rules of decision 12, the suppression against subtraction, and the option to print a weekly "all" or "none" (now removed).
- **The students behind a figure (D3)**: that week's enrolled set for a weekly figure; today's roster for the grading counts, the leavers' count and completion. Never the leavers.
- **The teacher's version stays exact**: a teacher is entitled to their own students' records. It carries no pilot figure and no other class's figure.
- **Small classes are left out of the pilot (D2).** A class with fewer than 10 students on its roster is in none of the pilot's figures, so the pilot less the printed classes cannot give it back. The pilot says instead: "about N students in small classes are not included" (N rounded to 5). Its class and teacher counts are of the included classes.
- **Held by a property test**, not cases (tests/platform/pilotReportPrintingRule.test.mjs): 200 generated worlds, each exported twice. It fails if a count is not a multiple of 5, a share is not a whole percent, or a class of 1 to 9 prints a student figure.
- **Forgetting really forgets (D4).** Each stored week holds, per class, how many were enrolled and active (`enrolledCount`, `activeCount`), and the students as random numbers given for the pilot (not in id order). `forgetStudent` removes the student's number from every week and their id from the map, in one transaction. The counts stay as they were: they are history, and printed rounded. A student whose record is gone or marked for permanent deletion is not written into a new week. Until a student is forgotten, a week holds pseudonymous membership, and the data map says so.
- **What the report trusts (D5).** The classes come only from the pilot's record, which only the server writes; a caller names a pilot, not classes. The students come only from those classes' rosters. A record's `district` field is never proof that it belongs, since a browser can write it; it is used only to leave a record out. One gap is left, and it is the spine's rules work: today any teacher can create a roster row or an assignment that names any class, so one written into a pilot class is counted. The gatherer's header says exactly this.
- **The real path (D6).** The gatherer reads the stored weeks and gives each assignment its due week, so a stored week is read, never recomputed, on the real path too (R12). A skipped week is not counted: its answers, grades changed by hand, Classroom posts and assignments due are left out, by counting over runs of consecutive weeks (R13). The pilot's record is written once: its weeks, skipped weeks and target cannot change after the fact; a change is a new record that names the one it replaces and says why (R13). The record holds the class keys; a replacing record keeps them for the classes still in the pilot, and a class added later takes the next one, so no class's key moves (R14).
- **What the rule does not promise.** Rounding gives each printed count at least plus or minus 2. A reader who already knows the exact counts of every other student in a figure can still narrow a group by subtraction, to the width of the rounding.

## 13. The first list of server functions (for the owner, 2026-12-12)

The owner agreed that new server functions may be added one named list at a time, each list shown to him first. This is the first list for the pilot report. **Decided by the owner, 2026-12-12: yes to all four** (the three functions below and the deletion step), on two conditions: they are built only after the audit lane's third attack on the report comes back clean, and they are released on their own, on their own branch off the spine, as their own pull request. **None of it is built yet.** Each function refuses unless the district's `pilotReport` switch is on. Costs are for the largest pilot: 600 students in 6 classes, 10 weeks, about 60 assignments. Database reads are billed at about 6 cents per 100,000.

| Function | Kind | Who may call it | Reads | Writes | Cost per call (600 students) |
| --- | --- | --- | --- | --- | --- |
| `createPilot` | callable | the district's administrator (until district admins exist, the platform administrator) | the new pilot's record and, for a change, the record it replaces | **one pilot record**, once (a change is a new record naming the one it replaces, with a reason); checked as `writePilotRecord` does today | 2 reads, 1 write |
| `storePilotWeeks` | scheduled job, Mondays 03:00 school time | nobody calls it; it runs for districts with the switch on | each live pilot's record and classes; the classes' rosters; per student, "any answer last week?", two counts and the Classroom posts; the assignments; the pilot's rolling members record (`gatherPilotWeek`, then `writeWeekSnapshot`); inside the write, each new member's roster row again (F3) | **one week's counts**, created once, and the rolling members record, replaced | about 3,000 reads, 2 writes, per pilot per week (measured: 3,013 for 600 students and 6 assignments); plus one read per new member inside the write: about 600 the first week, then one per joiner |
| `getPilotReport` | callable | the teacher of record, for their own classes (their version by name); the district's administrator, for the whole pilot (all three versions) | the class and pilot versions: the pilot record, its classes and its stored weeks only. Each teacher's version adds its class's roster and, per student, one read a week plus three | nothing | the class and pilot versions about 17 reads; with every teacher's version about 8,400 (about half a cent); a teacher's own class of 100 about 1,400 |

**Also decided yes, under the same conditions:** `permanentlyDeleteStudent` calls `forgetStudent`. Since decision D8 a stored week holds no student data, so the step is: remove the student's id from the rolling members record of every pilot of the district, including pilots a newer record replaced (F3), **after** the deletion writes its mark (section 16). One listing of the district's pilots, one read and at most one write per pilot. It is covered by the audit lane's student-deletion suite.

**When it is built:** each function is wrapped by the district request wrapper like every other; each refuses while `pilotReport` is off for the caller's district; the manifest goes from 267 to 270 functions, and the gate asserts the difference from main is exactly these three; rules and emulator tests for each.

**Not on this list, and needs its own yes:**
- Any screen, button or download. Those come with `getPilotReport`'s own slice and the first-load budget.

## 14. The third audit (2026-12-12): frozen weeks, counts only

The audit attacked again. Rounding cannot beat differencing: a teacher knows their own class exactly, so the pilot's rounded figure less their class and the other class's rounded figure can meet in one number; and two exports either side of a student leaving gave the leaver's count, or their weekly pattern where weeks were reconstructed. Frozen history can beat it. The lead decided (D7 to D11):

- **Nothing is reconstructed (D7).** Every figure of the class and pilot versions comes from weeks counted when they ended and stored once, including each class's grading counts and, per assignment due that week, how many were given it and how many finished. A week with no stored count is not in the report; with none at all the report refuses ("no stored week yet"). A student who leaves, moves or is deleted takes nothing out of a past week; a figure over several weeks is a sum of frozen weeks. So two exports differ only by the weeks added between them. **Completion is now as it stood when the assignment's week was counted** (this replaces decision 21: a late finish is not counted).
- **A stored week holds counts only (D8)**: per class and for the pilot (distinct students), no list of students and no number for a student. The only place a student's id lives is the pilot's rolling members record (`districts/{id}/pilots/{pilot}/members/current`), replaced each week, used to count who joined and left and for the teacher's version. Forgetting a student removes their id from it and nothing else. The data map says a week holds no student data.
- **Small counts of students (D9).** A count OF students under 10 (the leavers, the students in small classes not included) prints as "fewer than 10"; otherwise it is rounded to 5. Weeks at target are counted from the printed shares, over the printed weeks only, so the count says nothing the printed shares do not (this replaces the fix to audit finding 10). A class that drops under 10, having printed, stops printing from that week on, even if it grows again; a class that starts under 10 prints from the first week it has 10. Its past weeks, and the pilot's, stay as they were.
- **The teacher's version and a student who moved in (D10).** It shows them only from the week they joined this class, as the rolling members record says: their weeks, answers, grades sent and changed by hand, and the assignments due since then. Each row says when they joined and whether earlier weeks are not shown. A student on the roster now but in no counted week of the class is shown with nothing, and the row says so.
- **The property test (D11)** (`tests/platform/pilotReportPrintingRule.test.mjs`) works every figure out again from generated worlds, by the rules as written here, sharing no code with the calculation: four seeds, students who join late, sit in two classes, leave, move or are deleted, each week counted from the one before. It also checks that the pilot without its small classes is the same pilot, and that two exports agree on every week in both. Fifteen mutations of the calculation each turn it or another named test red; the list is in `docs/handoffs/lanes/pilot-report.md`.
- **The stated limit.** Within one export, a teacher can sometimes work out another class's total exactly (the pilot's figure less their own class, where the rounding windows meet). That is a figure about ten or more students, not about a child, and it is accepted.

## 15. The fourth audit (2026-12-12): leavers, hidden weeks, the rolling record

The printing rule held, and all 16 of the audit's mutations were caught. Three faults and two points remained; the lead decided:

- **Pilot leavers (F1).** A pilot leaver is a student on no roster of the pilot. A student who moves to a class that does not print, or whose class stops printing, is not a leaver: they are among the students in small classes not included.
- **A week that does not print says "not shown" (F2).** Not "fewer than 5", which was false (a class running 10, 9, 15, 15 printed 10 and then "fewer than 5" three times). The same word marks the sums and leavers of a class with no printed week.
- **A class-week that does not print stores no count (F4, the lead's decision; the lead tells the owner).** It stores `{ prints: false }` and nothing else. Before, a stored week kept exact counts for a class that never printed: for a class of 1, that was one student's week, and it outlived their deletion. Weeks not shown are counted from the flag. Completion with nothing due in a printed week is "not shown" if a week was not shown (whether anything was due in it is not stored), and nothing if every week printed. A test holds a class of 1 and checks that its stored weeks do not differ with that student's activity.
- **A deletion is never undone by the weekly write (F3).** The week is read before its write. A student forgotten in between is not in the rolling record the write reads, so they are new there; the write reads each new member's roster row again, inside its transaction, and leaves out one that is gone or marked for deletion. (A mark written after that read does not make the transaction retry; see section 16 for why the deletion's order is what keeps the id out.) `forgetStudent` now runs over every pilot of the district, including pilots a newer record replaced.
- **Who sees what stays as designed (F5).** A teacher gets only their own class's version; the class-by-class export and the whole pilot stay with the district's administrators. `reportFor` cuts a report to what a caller may have, and a test pins it: a teacher's copy holds only their classes, without the key into the no-names versions; any role but teacher and district administrator is refused. Widening who sees what is the owner's call.

## 16. The fifth audit (2026-12-12): one word, leavers, the stored small-class count, the order of deletion, who asks

- **"Not shown" is the one word for a figure not printed (F2).** Shares too: in a printed week every share has 10 or more students behind it, so "too few to show" could only ever mark a week not shown. A count of students under 10 still prints "fewer than 10" (D9).
- **A pilot leaver is a student ever in the pilot's figures who is now on no roster of it (F1, the lead's decision).** Before, a student who moved into a small class and then left the district was never counted. The rolling record now also carries `everIncluded`: the students on a roster now who have been in a printed class since they last came onto a roster of the pilot. Such a student is counted once, the week they leave every roster. A student only ever in small classes was never in the pilot's figures and is not a pilot leaver. Forgetting a student removes their id from this list too.
- **The students in small classes not included are stored as they print (F4, rest).** A stored pilot week kept their exact number: one small class was its exact size every week, kept after a deletion. It is now stored through the same rule that prints it: "fewer than 10" under 10, otherwise rounded to the nearest 5.
- **The order of a deletion (F3, corrected).** The week's writer reads each new member's roster row inside its transaction. A deletion mark written before that read keeps the student out. A mark written after it does not: the mark's write waits for the week's commit, and the week writes the id back. What then removes the id is `forgetStudent`, run after the mark. So the rule, for when the deletion hook is wired: **`permanentlyDeleteStudent` calls `forgetStudent` after it writes its mark, never before.** When the hook is wired, a test must fail if the order is reversed, and the batch deletion test must notice a missing `forgetStudent` as the single-student test does. (The batch test already takes its allowed leftovers from the suite's lists, so it turns red once the pilot members pin comes off.) The store's own suite holds the race with the re-read moved outside the transaction (race5b), a pilot whose record is gone but whose rolling record is kept (S7), and a roster row that names another district (S8).
- **The safe report is the default (F5).** Nothing called `reportFor`, and `gatherPilotReport` gave the whole report and every class's by-name version by default. Now it gives the whole-pilot version alone unless the caller passes an `audience` the server decided. A teacher's version is read only for the classes named (none by default). A role must be exactly `teacher` or `districtAdministrator`; anything else (" teacher", "TEACHER", "toString") is refused. The records the report is made from are read by an internal reader that is never handed to a caller.
- **What the callable must do, when built.** Take the role from the caller's verified token, never from the request. For `teacher` (`requireTeacher`), take `ownClassIds` from the class records: the pilot's classes whose `teacherOfRecord` is the token's verified email, as `requireClassTeacher` checks one class. Never take class ids from the request. There is no server role named `districtAdministrator` today. The check that stands for it is `requireRootAdmin` (`rolePolicy.authorizeRootAdmin`): the one root administrator account.
- **For the owner, one line:** for the pilot, let `districtAdministrator` mean the root administrator alone, as today's admin tools do; giving a district's own staff the class-by-class and by-name versions needs a district administrator role, and who sees student data is your call.

## 17. The sixth audit (2026-12-13): clean, and six small things before the functions

The sixth pass found no fault in the fifth's fixes. Before the server functions are built:

- **The race the audit used is in the store's own suite (race5, DURING, a new member).** race5b marks the student before the week's transaction starts, so a roster re-read moved outside the transaction still saw the mark. The new test starts the deletion right after the writer reads the new member's roster row. Read inside the transaction, the mark waits for the commit and `forgetStudent` then removes the id. Read outside, the week writes the forgotten id back, and the test is red.
- **An id held only in `everIncluded` is forgotten (SE2).** It was already removed; now a test holds it.
- **A teacher never gets a class the request names (GA2).** Naming another class of the pilot changes neither the report nor what is read.
- **The role is read once, from the audience's own value.** A getter could answer the check one way and the use another; a role inherited from a prototype passed the check. Neither is a role now, and a teacher's class ids are read the same way.
- **A stored week's schema is 4.** What a stored week means changed in the fifth audit (leavers, the small-class count).
- **The report's notes** are printed with every version. The first: "A student whose record was deleted between two weeks is not counted as having left." The deletion forgets them before the next week is counted, so that week cannot tell them from a student never there. The lead tells the owner.

## 18. The functions, wired (2026-12-13, the lead's order once the sixth audit was clean)

One change, with nothing else in it, so it can be released alone. Three callables in `functions/pilotReportFunctions.js`, through the district request wrapper like every callable, and the deletion hook:

- **`createPilot({ pilotId, record, dryRun? })`**: writes a pilot's record, once (`writePilotRecord`). **`storePilotWeeks({ pilotId, dryRun? })`**: counts and stores each ended week not stored yet, oldest first, and stops at the first it cannot store. Both are the root administrator's alone (`requireRootAdmin`; listed in `ADMIN_ONLY_OPERATIONS`). They write only under `districts/{district}/pilots`.
- **`getPilotReport({ pilotId, teacherClassIds? })`**: the root administrator gets the class-by-class and whole-pilot versions (the `districtAdministrator` audience), with the by-name version only of the classes they name. Any other teacher gets only the classes whose class record names their verified email as teacher of record; whatever the request names is ignored. A student, or anyone signed out, is refused. Who else may have the class-by-class version is the owner's call.
- **The order of checks**, as `setFamilyMessagingMode`: a signed-in teacher (the token's role); then the district's `pilotReport` switch, **off for every district as shipped**, which refuses before anything is read or written (`tests/platform/districtFeatureGate.test.mjs`, and the emulator suite); then the root administrator where it applies; then the district, from the token through the wrapper, never from the request. A pilot of another district cannot be named.
- **The deletion hook.** A new stage, `pilotMembers`, runs right after the stage `mark` in `permanentlyDeleteStudent` and in the batch (both through `beginPermanentDeletion`). It calls `forgetStudent` in **every district that has pilots** (section 19). It runs whether or not the switch is on: a pilot stored while it was on still holds the id. `tests/integration/studentDeletion` fails if the call is missing (every deletion test, the batch tests included, since the `districts/pilots/members` pin is off `LEFTOVERS`) or moved before the mark (an order test, alone and in the batch). The dry run now names a collection two levels down by its whole path (`districts/pilots/members`).
- **Rules**: no change. `districts/{id}/pilots` has no rule, so a browser is refused every read and write (`tests/rules/pilotRecordRules.test.mjs`).
- **The manifest** is the spine's and exactly these three. Nothing in the first load; no screen.


## 19. The audit's pass on the wired functions (2026-12-13)

Takeable, nothing changed for today's district; one fault and eight test gaps, each fixed in its own commit, the test red first and a mutation of the code turning it red again.

- **The deletion forgets the student in every district's pilots (F1).** It asked the request's district and the roster row's. With `requestDistrictFromAccount` off, the request's is always the default district, and a roster row may be unstamped or name another district, so a pilot elsewhere kept the id (the audit's case Z4). It now lists every district, then each one's pilots: one more list call today. A failure stops the deletion; running it again finishes (D6).
- **Tests the audit asked for:** a teacher of record matched whatever its case and spaces (G5); administrator claims without the root administrator's verified email give a teacher's report and no writes (G8); a district in the request is ignored (G9); a `storePilotWeeks` dry run writes nothing (G10); `storePilotWeeks` stops at a refused week (G11); only weeks that have ended are stored, for a pilot running now (G13); the deletion forgets in a district that is neither the row's nor the request's (D1, in the F1 test).
- **A pilot's `classIds`** must be a list of class ids, at most 200. A real pilot has a handful; the cap only stops a record whose reads would run past a callable's time.
- **The lead's decision:** a teacher who teaches no class of the pilot is refused exactly as for a pilot that does not exist (`not-found`, the same words). They learn neither that it exists nor its weeks.
- **For the owner, not changed, one line each:**
  - (i) A sign-in whose token carries no `email_verified` flag counts as verified, as `callerEmail` does everywhere. Should a missing flag count as unverified for this report?
  - (ii) A class handed to another teacher mid-pilot gives the new teacher every stored week of it, with students' names, including weeks the earlier teacher taught. Should a new teacher see only the weeks since the change?
- **The audit's follow-up (2026-12-13).** G9 now covers the teacher path too: a pilot of the same id in this district, without the teacher's class, makes a teacher's class lookup in the request's district give a report where the real code says no such pilot.
- **Accepted by the lead, not fixed now: the refusal's timing.** For a teacher of no class of the pilot, the "no such pilot" refusal has the same code and words as for a pilot that does not exist, but not the same time. A missing pilot costs one read. An existing one costs that read plus one read of each of its classes. So a teacher could tell, by timing, that a pilot id exists in their own district, and nothing more: not its classes, weeks or figures. Closing it means finding the teacher's classes by teacher of record first, which needs `teacherOfRecord` stored trimmed and lower-case; today it is not always.

## 20. The test-cycle options on hold (2026-12-13, the lead's order)

Slices 4a and 4b (section 3's options, decision 17) were built on this lane: `gradebook: "none"`, an answers hold of `"teacher"`, and a third option, `followUp: "none"`, with `effectiveTeacherControls` in the shared stage machine. That third option was not what this page says: section 3 has the check's preset set the existing corrections and retest fields, with no new field and no new stage logic.

None of the three is read by `createPilot`, `storePilotWeeks`, `getPilotReport` or the deletion hook. The report leaves test cycles out of completion (`isCountedAssignment`), and growth from the start and end checks is not built. So they are a separate feature, "a pilot's test-cycle settings", and the lead takes them off this lane:

- `testCyclePolicy.mjs`, `testCycleStages.mjs`, `testCycleFunctions.js`, `testCycleAnswersHold.js`, `classroomFunctions.js`, `gradeTransferProjection.js` and `vite.config.js` are back to the spine's bytes. The two option tests are removed. The code as it was is in commits 37eb37f26 and 266240a8e.
- They come back as their own change: designed with one source of truth for the browser and the server, with their own ledger boxes, and shown to the owner as a named feature before they are built.
- A browser-only build constant that folded them out of the first load was tried and reverted (6b3fa209e, reverted by 74f1f5a29): it made the shared stage machine behave differently in the browser than on the server.

## Decisions

| # | Decision | Recommendation | Whose, and the outcome |
| --- | --- | --- | --- |
| 1 | Is the report product for every district, pilot-only, or paid? | Every district; switch `pilotReport`, off by default | **The owner's alone** — **decided by the owner, 2026-12-11: as recommended** |
| 2 | Definition of a weekly active student | At least one answered question recorded by the server that week, over students enrolled that week | the owner (it is the promise made to districts) — **decided by the owner, 2026-12-11: as recommended** |
| 3 | Joiners and leavers until memberships carry dates | Count from the later of week 1 and the first answer; leavers drop out, and the page says so | the lead — decided by the owner, 2026-12-11: as recommended; **changed by the owner, 2026-12-12: students count from their account-creation week** (the later of week 1 and the week their record was created; no date, week 1). The first-answer rule is removed |
| 4 | Growth number | The start and end check (two test cycle assignments, one blueprint); the mastery history only as a line about practice | the owner (what is claimed to districts) — **decided by the owner, 2026-12-11: as recommended** |
| 5 | Wording under the growth number, and what is never said | As in section 3: no causal claim, no comparison group, no predicted STAAR score or performance level | **The owner** — **decided by the owner, 2026-12-11: as recommended** |
| 6 | Print "Masters / Meets / Approaches" labels in the pilot report? | No | the owner — **decided by the owner, 2026-12-11: as recommended** |
| 7 | Mark STAAR-layout work in student records? | No, in version 1; tell it apart by the assignment if asked | the lead — **decided by the owner, 2026-12-11: as recommended** |
| 8 | A sign-in log | Do not add one; usage is measured from answers | the owner (a new record about children) — **decided by the owner, 2026-12-11: as recommended** |
| 9 | Running grading counters | Do not add them; count from existing records | the lead — **decided by the owner, 2026-12-11: as recommended** |
| 10 | The pilot record (dates, classes, targets, survey numbers) in `districts/{id}/pilots/{pilot}` | Yes; writing it in production is a go-ahead of its own | **The owner** (a production write) — **decided by the owner, 2026-12-11: as recommended** |
| 11 | The teacher survey | Outside MathMaster; its two numbers typed into the pilot record | the owner — **decided by the owner, 2026-12-11: as recommended** |
| 12 | Small numbers hidden (counts under 5, shares over fewer than 10) | Yes, in the class and pilot versions | the owner (privacy) — **decided by the owner, 2026-12-11: as recommended** |
| 13 | Computed on demand or kept weekly | On demand; the printed page is the frozen copy | the lead — **decided by the owner, 2026-12-11: as recommended** |
| 14 | The college-readiness and TEKS view faults | Separate faults, fixed before the pilots | the lead — **decided by the owner, 2026-12-11: as recommended** |
| 15 | The demonstration | The teacher workflow harness with made-up data (option A); a made-up district in production only as the planned rehearsal | the owner — **decided by the owner, 2026-12-11: as recommended** |
| 16 | Does a student see their start check score before the end check? | No: nothing until both are done, then both side by side; the teacher sees the start results at once | the owner (what students experience) — **decided by the owner, 2026-12-11: as recommended** |
| 17 | The two test cycle options (`gradebook: "none"`, an answers hold of `"teacher"` with corrections and retest off), allowed only with the pilot switch | Yes, built as slices 4a and 4b before the first start check | the lead — **decided by the owner, 2026-12-11: as recommended** |
