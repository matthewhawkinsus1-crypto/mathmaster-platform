# A check of the rubric guides, for that lane to apply

**What was checked:** the three pages under `docs/guides/` on `claude/lane-rubric-guides` at `7a11be785` (state rubric map, campus leader guide, family guide), against `main` at `5f52032a5c5c`. Done on 23 December 2026 at the integrator's request. Nothing on that branch was changed.

**How:** a script opened every file and line the three proof tables name, as the file stands on that `main`, and each line was read against its claim. A few claims were then searched for in the code. No screen was opened for this check, no test was run, and no state document was read.

## In short

1. **The proof holds.** Every file-and-line citation (about 100) opens on `main` at `5f52032a5c5c` to the line the claim needs. That draft was cut on `3c11bfcef`; 14 commits later nothing it cites has moved.
2. **Only one thing in the three pages is built and switched off: students' goals.** The pages say so each time. No sentence promises it.
3. **What a coordinator opens first is missing.** There is nothing on the state's quality rubric for instructional materials, on state review, on coverage, or on the change of state test.
4. **The guides print a contact address. The Contact page leaves it blank.** The owner has to settle which.

## 1. Every claim, with its truth

**On main** means the code or document is on `main` at `5f52032a5c5c` and the cited line says it. **Built, switch off** means it is on `main` behind a switch that is off. Rows are numbered as in each page's own proof table; the family guide's table has no numbers, so its rows are counted from the top.

### State rubric map

| Their row | Claim | Truth on `main` | Where, as opened on `main` | Note |
|---|---|---|---|---|
| 1 | Student goals are off; only the server may read or write them | **Built, switch off** | `functions/shared/districtFeatures.mjs:50`; not among the district's features at `functions/shared/districtProfileData.mjs:151`; `firestore.rules:1277` | `DISTRICT_FEATURES.studentGoals` is off for every district. The rule refuses every browser. |
| 2 | T-TESS 2 dates; the pilot rubric is still changing | Not in the product | State letter, 12 November 2026 | Not in the repository: a state letter. Not opened here. |
| 3 | T-TESS: 16 dimensions and their names | Not in the product | T-TESS rubric | Not in the repository: the state's rubric. Not opened here. |
| 4 | T-TESS 2 pilot: 11 dimensions, their names, and the limits quoted | Not in the product | Pilot rubric | Not in the repository: the pilot rubric. Not opened here. |
| 5 | A district may use its own system | Not in the product | Education Code §21.352, as recorded in `docs/research/texas-adoption/README.md` on `claude/lane-texas-adoption-research` | Second hand, from the research branch. Not on main. |
| 6 | TEKS and DOK on each question | On main | `src/QuestionStandardsEditor.jsx:98`, `:157` |  |
| 7 | Section Balance & Rigor | On main | `src/components/teacher/SectionBalanceRigorAudit.jsx:32`; shown by `src/components/teacher/LessonPreflightModal.jsx:1353` |  |
| 8 | Student Matrix | On main | `src/TexasStandardsDashboard.jsx:324`; confidence `src/masteryEngine.js:94` |  |
| 9 | "Estimates are not official STAAR scores." | On main | `src/TexasStandardsDashboard.jsx:342` | True on main today. The wording lane has a patch that takes "STAAR" out of this line; the guide should quote whatever main says when it is given out. |
| 10 | Item Analysis columns | On main | `src/TexasStandardsDashboard.jsx:508` |  |
| 11 | Demand & Complexity | On main | `src/components/teacher/CognitiveDemandView.jsx:95`, `:53` |  |
| 12 | Suggested groups, with reasons, not stored | On main | `src/components/analytics/TeacherAnalyticsDashboard.jsx:68-73`; `src/platform/teacher/instructionalGroups.js` |  |
| 13 | Live Class actions | On main | `src/components/teacher/LiveClassMonitor.jsx:338-349`; the Path recommendation `functions/mathPathFunctions.js:2084` |  |
| 14 | Support & intervention history, latest 20 | On main | `src/components/teacher/StudentProfileDrawer.jsx:281`; record `studentSupportEvents`, `firestore.rules:1187` |  |
| 15 | Skills that moved, from weekly snapshots | On main | `src/components/student/MyMathPathProgress.jsx:120`; teacher's read-only copy `src/components/teacher/StudentsRoster.jsx:328`; record `studentMasteryHistory`, `firestore.rules:2667` |  |
| 16 | Support evidence report | On main | `src/components/teacher/SupportEvidenceReportView.jsx:267`, `:337`; service time `src/components/teacher/ServiceLogDialog.jsx:221` |  |
| 17 | Case review, and its printed copy | On main | `src/components/teacher/StudentProfileDrawer.jsx:249`; `src/components/teacher/caseReview/CasePrintView.jsx:41` |  |
| 18 | It refuses conclusions | On main | `src/platform/caseReview/narrativeGuard.js:22`; `src/components/teacher/caseReview/CaseNarrativeTab.jsx:88` |  |
| 19 | Parent Contacts and its export | On main | `src/components/teacher/ParentContactCenter.jsx:155`, `:159` |  |
| 20 | Attendance History keeps earlier marks | On main | `src/components/teacher/AttendanceHistoryPanel.jsx:202` |  |
| 21 | Grade change: reason required, history kept | On main | `src/components/teacher/StudentResponseInspector.jsx:52-53` |  |
| 22 | Discipline Tracker, and that it is optional | On main | `src/components/teacher/DisciplineTracker.jsx:395`; `functions/shared/districtFeatures.mjs:30` | On for today's district (`DISTRICT_FEATURES.disciplineTracker`). Another district may have it off. |
| 23 | Recovery, and how a student unlocks it | On main | `docs/RECOVERY_V2_TEACHER_GUIDE.md:7-24` |  |
| 24 | "Weekly Path goal" is sessions per week for a class | On main | `src/components/teacher/WeeklyPathControls.jsx:120` |  |
| 25 | MathMaster has not been through the state's review | Not in the product | `docs/research/texas-adoption/README.md`, row 1, on the research branch | Second hand, from the research branch. Not on main. |

### Campus leader guide

| Their row | Claim | Truth on `main` | Where, as opened on `main` | Note |
|---|---|---|---|---|
| 1 | Two account roles: student and teacher. A district administrator role is written but switched off, and is not a campus role. | On main | `functions/shared/rolePolicy.mjs:15`; `functions/shared/platformRoles.mjs:28`, `:36`; no campus admin in version 1: `docs/plans/2026-12-09-district-platform-decisions.md:35` | The two roles are on main. The district administrator role is **built, switch off** (`ROLE_SWITCHES.issueRoleClaims`, `platformRoles.mjs:36`). |
| 2 | One administrator account, which can open student records across classes | On main | `functions/shared/rolePolicy.mjs:53`, `:74`; `firestore.rules:985-991` |  |
| 3 | No campus or comparison report | On main | No such screen in the teacher's menu, `src/TeacherSidebar.jsx:19`. `src/components/analytics/ShowcaseClassroomDashboard.jsx:16` has a "Principal demo" of made-up data, and no screen loads it. The pilot report is designed, and its server functions are not on `main`: `docs/plans/2026-12-11-pilot-results-report-design.md` | On main there is no such screen. "Principal demo" is in the code and nothing imports it (searched `src/`). |
| 4 | Item Analysis columns; its export has no student column | On main | `src/TexasStandardsDashboard.jsx:508`; export `:287-307` |  |
| 5 | Student goals off, and closed to every browser | **Built, switch off** | `functions/shared/districtFeatures.mjs:50`; `firestore.rules:1277`; only the student's own functions return a goal, `functions/mathPathFunctions.js:1559-1594` | The same switch. |
| 6 | Teachers open their own students' records | On main | `firestore.rules:174`, `:990`; `functions/shared/rolePolicy.mjs:74` |  |
| 7 | "Insufficient" under 2 questions; High confidence at 8 or more, with at least two depths | On main | `src/masteryEngine.js:55-59`, `:94` |  |
| 8 | "Estimates are not official STAAR scores." | On main | `src/TexasStandardsDashboard.jsx:342` | As above. |
| 9 | Demand and complexity kept apart | On main | `src/components/teacher/CognitiveDemandView.jsx:95-100` |  |
| 10 | Groups are not stored; each has a reason | On main | `src/components/analytics/TeacherAnalyticsDashboard.jsx:68-73` |  |
| 11 | An unanswered question counts as zero within an assignment that has a grade | On main | `src/platform/student/studentGradeCenterModel.js:76-78` |  |
| 12 | What the support report holds | On main | `src/components/teacher/SupportEvidenceReportView.jsx:318`, `:337`, `:382` |  |
| 13 | Case review's purpose and its refusals | On main | `src/components/teacher/StudentProfileDrawer.jsx:243-249`; `src/platform/caseReview/narrativeGuard.js:22` |  |
| 14 | TEKS CSV and Matrix exports carry student ID | On main | `src/TexasStandardsDashboard.jsx:235`, `:269` |  |

### Family guide

| Their row | Claim | Truth on `main` | Where, as opened on `main` | Note |
|---|---|---|---|---|
| 1 | Teachers assign work; students do it; the teacher sees it | On main | Student Home and Grades; teacher's student page, `src/components/teacher/StudentProfileDrawer.jsx:205` |  |
| 2 | Four parts of a lesson; "Exit ticket (DOL)" | On main | Student Home and Grades; `functions/shared/activityPolicies.mjs:62` |  |
| 3 | My Math Path: weekly sessions, chosen for the student, count shown | On main | Student My Math Path: "0 of 4 weekly sessions done" |  |
| 4 | Tests; leaving the window is logged | On main | `src/components/assessment/TeacherSecureExamDashboard.jsx:87` |  |
| 5 | Code names are the default in games; the teacher can choose others | On main | `src/components/liveChallenge/LiveChallengeTeacher.jsx:1374-1377` |  |
| 6 | Class Points announcement: first name, last initial, reason | On main | DM:55; `firestore.rules:2564` |  |
| 7 | Class Points buy class rewards | On main | `src/components/rewards/ClassRewardCatalogEditor.jsx:227` |  |
| 8 | Hints, asking the teacher, read aloud | On main | `functions/shared/activityPolicies.mjs:40`; `src/components/teacher/StudentQuestionsPanel.jsx:16`; `functions/shared/supportCatalog.mjs:90` |  |
| 9 | "Current MathMaster grade" | On main | `src/components/student/StudentGradeCenter.jsx:100` |  |
| 10 | Unanswered counts as zero once started; missing work is left out of the number and listed | On main | `src/platform/student/studentGradeCenterModel.js:63-78`; `src/components/student/StudentGradeCenter.jsx:101-107` |  |
| 11 | Another gradebook may count missing work as zero | On main | `src/components/student/StudentGradeCenter.jsx:101-103` (the comment on Classroom) |  |
| 12 | 3 tries; 1 on an exit ticket; 1 on choice-only questions; more if the teacher allows | On main | `functions/shared/attemptPolicy.mjs:5`, `:153-173`; `functions/shared/activityPolicies.mjs:63` |  |
| 13 | Recovery: practice first, new questions, can only raise | On main | `docs/RECOVERY_V2_TEACHER_GUIDE.md:7-24` |  |
| 14 | A teacher can change a grade | On main | `src/components/teacher/StudentResponseInspector.jsx:52` |  |
| 15 | Families have no account | On main | Only student and teacher roles exist: `functions/shared/rolePolicy.mjs:15` |  |
| 16 | A teacher can reset a PIN | On main | `src/LoginScreen.jsx:274`; `functions/accountsFunctions.js:626` |  |
| 17 | What is kept about a student | On main | DM:79, `:90`, `:93`; typed questions, `askTeacherQuestions` in DM |  |
| 18 | Supports, attendance, conduct, contact notes | On main | DM:96, `:158`, `:65`, `:128`; DF section 1 |  |
| 19 | No home address, payment, location, camera or microphone asked for | On main | PG; a search of `src/` and `functions/` on 22 December 2026 for camera, microphone, location, address and guardian-contact fields found none |  |
| 20 | Present Now; not the computer screen; pictures deleted | On main | `src/app/student/studentShellViews.jsx:352-353`; clean-up every 5 minutes, `functions/platformFunctions.js:269` |  |
| 21 | Who can see a student's records | On main | `firestore.rules:985-991`; `functions/shared/rolePolicy.mjs:74` |  |
| 22 | A former teacher may still open some records | On main | DM:150; the comment above `firestore.rules:2659` |  |
| 23 | Stored with Google | On main | DF section 1 |  |
| 24 | Systems the school already has | On main | DF section 2 |  |
| 25 | No ads or trackers | On main | DF, conclusion 2; `src/firebaseApp.js` (analytics never started) |  |
| 26 | AI gets no student record; no AI chat or AI grading | On main | DF, conclusion 3; `tests/platform/assignmentAiStudentDataBoundary.test.mjs`; PG |  |
| 27 | No automatic end date; typed questions kept 365 days | On main | DM, "Kept how long"; `functions/shared/askTeacherLifecycle.mjs:20`; `functions/mathPathFunctions.js:1993` |  |
| 28 | The contact address | On main | The owner's choice of 16 December 2026, `docs/commercial/owner-decisions.md` |  |
**Claims with no row of their own in those tables,** checked here:

| Page | Claim | Truth on `main` | Where |
|---|---|---|---|
| Leader guide | "The pilot report is designed, and its server functions are not on `main`" | Not built, as it says | Not searched again; taken from that page |
| Leader guide | "Please do not use it [the administrator account] … to look into a teacher's class" | Advice, not a fact | |
| Rubric map | The teacher's page for students' goals "is not on `main`" | Not built, as it says | No goal screen is in the teacher's menu, `src/TeacherSidebar.jsx:19-43` |
| Rubric map | "Names are those in today's standard teacher view" | On main. A second teacher view exists behind "Try the new teacher view" | `src/app/teacher/TeacherWorkspace.jsx:1062` on this branch. Its names differ; the map should say which view it means, as it does |
| Family guide | "does not ask for … use of the camera or microphone" | Not checked again | That page's own search of 22 December |

## 2. What a coordinator would look for, and does not find

The first item matters most.

| Missing | Why a coordinator looks for it | Where the facts already are |
|---|---|---|
| **The state's quality rubric for instructional materials.** The map covers T-TESS only. The state's Supplemental Mathematics K–12 Quality Rubric has 17 parts, and none is on the page. | It is the form a coordinator knows. The research found that most of what is missing against it is written guides, not product features. | `docs/research/texas-adoption/math-quality-rubric-first-look.md` on `claude/lane-texas-adoption-research` at `d8ef9b021`. A row-by-row draft with marks is in `docs/commercial/state-rubric-map.md` on this branch, Part 1 |
| **State review, said first.** The map says "MathMaster has not been through the state's review" once, inside a caution on one pilot dimension. | A coordinator asks it first, and it decides which money can pay. | The research page's row 1 and its first-meeting sentence |
| **Coverage.** No page says how many standards have practice, by course. | "Which standards, and how many?" | `docs/commercial/teks-staar-alignment-summary.md:11-16`, `:24-26` on `main` |
| **The state test is changing.** The leader guide says "not official state scores". The screen says "STAAR". No page says STAAR ends in 2027 and what follows. | A coordinator planning 2027–28 already knows. | The research page, "Exact words", part A; the wording lane's rule: "STAAR through 2027, then the Student Success Tool (SST)" |
| **The practice-test limit.** From 2027–28 a district or campus may not require most practice tests of all students in grades 3 to 8. The leader guide does not mention it. | A leader is the person who would require one. A teacher's own classroom test is not limited. | The research page, row 12 |
| **A mark on each row.** The map does not say, row by row, what is on `main`, what is built and switched off, and what is not built. | So nobody shows a visitor something that is off. | Section 1 above gives the mark for every row |
| **A first week.** The leader guide explains the reports. It does not say what a leader does on day one. | A new leader asks "where do I start?" | The page's own "A 15-minute look together" is the start of one |
| **Pictures.** | A leader with no sign-in cannot see a screen any other way. | The demo school, run locally with invented people |
| **One page for families.** The family guide is 175 lines with its proof. | A school sends home one page. | Its first five sections fit on one |
| **Spanish for families.** | The state's rubric asks for family support in Spanish and English. | That lane's own question 7 |
| **T-TESS 2 in the leader guide.** It is in the map only. | A leader is the appraiser. | The map's own table |
| **Parents and a login.** The family guide says families have no account. No page tells a leader that state law asks a district to give parents a login to an online portal that assigns materials. | It is the district's duty, and a coordinator will ask how MathMaster helps. How the state applies it to a supplement is not known. | The research page, "Exact words", part C |

## 3. Sentences that promise something switched off

**None promises it outright.** Each of these names something that is off, and says so. They are listed so the lane can keep them exact.

| Page | Sentence | The switch | Is it safe as written? |
|---|---|---|---|
| Rubric map, rule 3 | "In MathMaster this feature is built in part and **switched off for everyone**" | `DISTRICT_FEATURES.studentGoals`, off | Yes |
| Rubric map, 2.1 | "**Later, if switched on:** goals students set for themselves" | The same | Yes. "Later" is not a date and should not become one |
| Rubric map, D3.B | "Later, if switched on, students' goals." | The same | Yes |
| Leader guide, table | "Goals students set for themselves: No. The feature is off for everyone." | The same | Yes |
| Leader guide, proof 1 | "A district administrator role is written but switched off" | `ROLE_SWITCHES.issueRoleClaims`, off | Yes. It is in the proof table only, which comes out before publication |
| Leader guide, not verified | "Once goals exist, a full copy of a district's data … would include them" | The same as goals | Yes, as a caution |

**One more thing to weigh, which is not a switch.** The leader guide and the family guide each print a company contact address as the way to reach MathMaster. The Privacy, Terms and Contact pages on this branch leave the contact method as `[TO BE DECIDED BY THE OWNER]`, on the integrator's instruction, although the owner chose an address on 16 December. A family holding both would see a blank on one and an address on the other. Whether that address is answered was not checked.

## What this check did not do

- It did not open a screen. That lane opened them on 22 December on `3c11bfcef`.
- It did not read the T-TESS rubric, the pilot rubric or the state's letter. Rows 2 to 4 of the map rest on that lane's reading.
- It did not judge which evidence fits which T-TESS dimension. No appraiser has.
- It did not run a test, lint or a build.
- It did not look at the live system. "On main" does not say what is released.

## A note on this branch

Before the integrator's correction reached this lane, three documents were written to the first brief and pushed: `docs/commercial/state-rubric-map.md`, `leader-guide.md`, `family-guide.md`, with five pictures and a page of sentences for the owner. They are drafts and nothing links to them. The rubric-guides lane may take from them what section 2 lists, or the integrator may ask for them to be removed.
