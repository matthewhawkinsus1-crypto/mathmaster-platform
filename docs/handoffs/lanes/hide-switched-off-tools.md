# Hiding the tools a district has switched off

Piece 3 of 3 of Q684. Branch `claude/lane-hide-switched-off-tools`. Base `9c9f13f819e7` (tree `3e6118ccb1e2`).
Status, 30 December 2026: **re-cut as one patch on the launch line's switch, `SCREENS_FOLLOW_DISTRICT`, off. Whole suite green, 10 of 10 browser jobs pass, audit three: TAKE. Delivered; not merged.** A small patch on top, for the MANIFEST.txt of a grade export, is built and waits for audit three. Patch: `slice-patches/hide-switched-off-tools/on-launch-line/`. Below is the first list, made for the older base. Six places were added after the list was first sent: T12, A8 and C28 to C31, in the tables.

## Where the answer comes from

Checked on the base: a browser cannot learn what the signed-in person's own district has. Its record is closed to browsers; of its settings only seven can be read (bell times, courses, marking periods, folders, pacing, weekly goals, skill overrides), and none carries a tool. The sign-in carries the district's id and nothing about its tools.

| Choice | Needs | Good | Bad |
|---|---|---|---|
| **1. The current district: the built-in copy. Any other: everything off** (built) | nothing new | right for a new district and for the demo district's design; known with the sign-in, so nothing flashes and no read can fail | a tool turned **on** for another district stays hidden |
| 2. A table in the site, one row per district | a release for each change | right for every district | every visitor's site lists the customers and what each bought; two copies to keep equal |
| 3. A readable eighth setting | rules, and a server step that writes it | right for every district | a read that can fail or arrive late |
| 4. The server's answer at sign-in | server work | right for every district, and known before a screen is drawn | not this piece's to write |

**Recommended: 1 now, 4 before another district turns one of these tools on.** The lanes lead has ruled 1 for this piece and has the server need on its board. It is one function, `toolsOfDistrict` in `src/platform/districtTools/districtTools.js`; only that function changes later. A sign-in whose district is not known is asked as today, so nothing unread hides a tool from the current district.

## In short

- **56 places** offer or name one of the four tools: AI lesson build, Google Classroom, the Discipline Tracker, TEAMS.
- **26 of them already have a check, and the check asks the wrong thing.** The screens ask a copy of the *current* district's switches that is built into the app, so every district gets the current district's answer. The server asks the person's own district and refuses. That is why a teacher sees a tool and is then told "This is not turned on for your district."
- **30 have no check at all**; these are mostly sentences.
- The fix is one place that answers "what does this person's district have", and each place asking it.

## How it was found

1. **Code:** every string and screen text under `src/` that names a tool (parsed, comments left out), each one read where it stands; and every use of the two checks (`districtScreenOn` / `teacherTabOn`, `laterScreenOn`).
2. **Walk:** the shared sealed rig ("proved" first), the real app, functions and rules on emulators, the rules' district switch on, and a made-up second district with every optional tool off. One teacher in both views (22 and 23 screens, folded parts opened), a student record, a lesson's menu, a lesson review, and one student (12 screens).

"Seen" below means seen in that walk; "code" means read only. Walked since, on the built patch: an administrator (6 screens, current district), a coordinator of the second district (7), a phone's width (teacher's usual view, student). **Not walked:** saving a lesson, the new view on a phone.

## What the person should see

**Nothing** = the thing is gone. **Shorter** = the same sentence without the part about the tool. **Words** = a rewritten sentence; these are the owner's to approve.
With every tool on, each place stays exactly as it is.

### AI lesson build (`aiAssist`)

| # | Where | File and line | Decided today by | Found | Tool off |
|---|---|---|---|---|---|
| A1 | Create and Assign: "Build Assignment in MathMaster" | `src/AssignmentIntakeBase.jsx:593` | built-in copy | seen | Nothing. "Copy Complete AI Build Request", paste and upload stay |
| A2 | The same screen, step 4: "'Build Assignment in MathMaster' brings the finished lesson here for you." | `src/AssignmentIntakeBase.jsx:630` | built-in copy | seen | Shorter |
| A3 | Lesson review: "Build notes with MathMaster AI" | `src/components/teacher/LessonPreflightModal.jsx:1451` | built-in copy | code | Nothing |
| A4 | Lesson review: the line in place of the Honors AI button | `LessonPreflightModal.jsx:1704`, `:1710` | built-in copy | code | Nothing |
| A5 | Lesson review: "Repair with MathMaster AI" on a question | `LessonPreflightModal.jsx:2165` | built-in copy | code | Nothing |
| A6 | Question editor: "Repair with MathMaster AI" | `src/AssignmentQuestionEditorBase.jsx:882` | built-in copy | code | Nothing |
| A7 | Teacher help, guide "Build a new lesson" | `src/platform/teacher/guides/guides.js:101-125` | nothing | code | The guide is not offered. (Help is off for everyone today) |
| A8 | Lesson review: the tooltip of "Repair with AI" | `LessonPreflightModal.jsx:2581` | nothing | code | Words: "Build a request for an outside AI to repair this question." |

### Google Classroom (`lmsSync`)

| # | Where | File and line | Decided today by | Found | Tool off |
|---|---|---|---|---|---|
| C1 | Usual view, menu: "Google Classroom" | `src/TeacherSidebar.jsx:41`, `:110` | built-in copy | seen | Nothing |
| C2 | New view, Setup and Find: "Google Classroom" | `src/platform/teacher/nextView/teacherPlaces.js:111` | built-in copy | seen | Nothing |
| C3 | The Google Classroom screen, also by its address | `src/app/teacher/TeacherWorkspace.jsx:1721` | built-in copy | seen | Home opens |
| C4 | A lesson's menu: "Repair / Repost Classroom", "Force New Classroom Post…" | `src/app/teacher/assignmentsTabView.jsx:303-309` | built-in copy | seen | Nothing |
| C5 | After a lesson is given: "Classroom did not post", "needs attention", "was not posted in Google Classroom" | `src/app/teacher/workspaceAssignmentActions.js:656-682` | built-in copy | code | Nothing is tried and nothing is said |
| C6 | After dates or questions are edited: "Classroom needs attention" | `workspaceAssignmentActions.js:928`, `:1569` | built-in copy | code | As C5 |
| C7 | Lesson review: the "Google Classroom posts" box | `LessonPreflightModal.jsx:2042` | built-in copy | seen | Nothing |
| C8 | Lesson review: "Google Classroom preview (4 posts)" | `LessonPreflightModal.jsx:2055` | nothing | seen | Nothing |
| C9 | Lesson review: the blue box "Google Classroom post and student notes", with topic and post titles | `LessonPreflightModal.jsx:1435-1442` | nothing | seen | Words: "**Student notes.** MathMaster saves the notes plan with this lesson. You still choose the classes and dates before anything is published." Topic and post lines gone, the notes line stays |
| C10 | Weekly Path grade: the "GOOGLE CLASSROOM" row | `src/components/teacher/WeeklyPathGradePanel.jsx:139` | built-in copy | code | Nothing |
| C11 | "Publish weekly Path grades to Google Classroom" | `src/components/teacher/WeeklyPathAutoPublish.jsx:116` | built-in copy (inside C10's check) | code | Nothing |
| C12 | Class settings: "Google Classroom" and "Weekly Path grades to Classroom" | `src/platform/teacher/nextView/classSettingsModel.js:29`, `:46` | follows C2 | code | Nothing (comes with C2) |
| C13 | "Choose the class and dates … publish the saved Google Classroom post, notes, resources, and grade-passback settings." | `TeacherWorkspace.jsx:543` | nothing | code | Shorter: "… will preserve the exact questions." |
| C14 | "No question, student record, grade or Classroom post changed." | `TeacherWorkspace.jsx:931`; `src/components/teacher/RecoveryUpgradeModal.jsx:141` | nothing | code | Shorter |
| C15 | Weights saved: "… and queued Google Classroom to reconcile them." | `workspaceAssignmentActions.js:1240`, `:1245`; before saving, `AssignmentQuestionEditorBase.jsx:645` | nothing | code | Shorter |
| C16 | Lesson upgrade: "Student work and Classroom links were preserved"; "… attempts, and Classroom posts" | `src/components/teacher/AssignmentContentUpgradeModal.jsx:119`, `:211` | nothing | code | Shorter |
| C17 | Retroactive accommodation review: "Request Google Classroom sync", its status and its result | `src/components/teacher/RetroactiveAccommodationReview.jsx:53`, `:95-102` | nothing | code | Nothing |
| C18 | Test Cycle: "… and one Google Classroom grade item"; release and recorded-grade sentences | `src/components/teacher/TestCycleControls.jsx:486`, `:658`; `TestCycleManagement.jsx:499`; `src/platform/teacher/testCycleTeacherRows.js:263` | nothing | code | Shorter |
| C19 | Practice-based Recovery: "Classroom and Grade Transfer wait" | `src/app/teacher/gradebookTabView.jsx:230`; `src/platform/recovery/teacherRecoveryAudit.js:169`, `:170`, `:187`, `:325` | nothing | code | Shorter: "Grade Transfer waits" |
| C20 | Technical hold: "Only the safety hold on the final Google Classroom passback is released" | `src/components/teacher/StudentPersistenceRecoveryPanel.jsx:466` | nothing | code | Words: "Only the safety hold on the final grade is released, …" |
| C21 | Points and passes: "TEAMS, Google Classroom and Grade Transfer get the grade once the 24 hours end"; "In MathMaster and Google Classroom, Practice is excused" | `functions/shared/rewardGrants.mjs:110`, `:140`, drawn by the student record and the lesson review | nothing | seen | Shorter. **The stored sentence, in a file the server shares, still names them; the screens shorten it** |
| C22 | Teacher help: "It says the lesson was not posted in Google Classroom" | `guides.js:105` | nothing | code | Nothing |
| C23 | Student, a closed lesson: "… or your Google Classroom score" | `src/components/student/StudentAssignmentResult.jsx:362`, `:367` | nothing | seen | Shorter: "… changes this grade." / "… not this grade." |
| C24 | Student, Grades: "3 missing — your Classroom grade may be lower" | `src/platform/student/studentGradeCenterModel.js:378` | nothing | code | Words: "3 missing — not counted in this grade" |
| C25 | Student, "How this grade is figured": "In Google Classroom, work with nothing done shows as Missing …" | `studentGradeCenterModel.js:419` | nothing | code | Shorter: that sentence gone |
| C26 | Student, My Math Path progress: "Sent to Google Classroom" explained, and "Not sent to Google Classroom" on a week | `src/components/student/MyMathPathProgress.jsx:202`; `src/platform/mastery/progressPresentation.js:174` | nothing | code | Nothing |
| C27 | Teacher looking at a student's Path: "Past weekly grades go to Google Classroom when publishing is on." | `src/components/student/MyMathPathApp.jsx:963` | nothing | code | Shorter |
| C28 | Lesson review: "… notes and Google Classroom publishing details are ready" | `LessonPreflightModal.jsx:1361` | nothing | code | Shorter |
| C29 | Lesson review, where a link stands: "Posted to Google Classroom", "The words of the Google Classroom post" | `src/platform/preflight/lessonLinksPreflight.js:54-57` | nothing | code | Words: "Links that go with the lesson", "The words that go with the lesson" |
| C30 | A lesson's repair note: "generated Google Classroom publishing metadata" | `src/platform/authoring/lessonPublishingIntent.js:134` | nothing | code | Nothing |
| C31 | "Classroom topic name is missing." | `lessonPublishingIntent.js:166` | nothing | code | Shorter |

### Discipline Tracker (`disciplineTracker`)

| # | Where | File and line | Decided today by | Found | Tool off |
|---|---|---|---|---|---|
| D1 | Usual view, menu: "Discipline Tracker" | `src/TeacherSidebar.jsx:31`, `:110` | built-in copy | seen | Nothing |
| D2 | New view, Class and Find: "Conduct" | `teacherPlaces.js:64` | built-in copy | seen | Nothing |
| D3 | The Discipline Tracker screen, also by its address | `TeacherWorkspace.jsx:1425` | built-in copy | seen | Home opens |
| D4 | Action Center: asks for the tracker's rows each time it opens (refused, no words on screen) | `src/app/teacher/useTeacherActionCenterData.js:145-155` | nothing | code | Not asked |
| D5 | Case review: "Conduct records (Discipline Tracker)", "No conduct records in the Discipline Tracker for this window." and the note | `src/platform/caseReview/studentCaseReview.js:476`; `conductRecords.js:57`, `:172` | nothing | code | Words: "No conduct records for this window." and "Parent Contacts" alone in the note |

### TEAMS (`gradebookSync`)

| # | Where | File and line | Decided today by | Found | Tool off |
|---|---|---|---|---|---|
| T1 | New view: the "TEAMS" place, its six screens, and Find | `teacherPlaces.js:75-92` | built-in copy | seen | "Grade export" with "Files (CSV)" (already written) |
| T2 | New view, Home: the TEAMS card, "TEAMS status could not be read" | `src/platform/teacher/nextView/homeModel.js:392`, `:424`; `NewTeacherHome.jsx:155` | built-in copy | seen | "Grade export" (already written) |
| T3 | New view, Class grid: "TEAMS for this class" | `src/components/teacher/next/GradebookGrid.jsx:84` | built-in copy | code | "Grade export" (already written) |
| T4 | New view, To review: "While it is open, TEAMS does not raise …" | `src/components/teacher/next/ToReview.jsx:137` | built-in copy | seen | Shorter |
| T5 | New view, Attendance: "A mark made here does not change TEAMS" | `src/components/teacher/next/ClassAttendance.jsx:236` | built-in copy | code | Shorter |
| T6 | Class settings: "Grades and TEAMS" and its rows | `classSettingsModel.js:32-38` | rows follow T1, the title nothing | code | Title "Grades" |
| T7 | **Grade Export itself:** "(TEAMS format)", "Automatic TEAMS sync", "TEAMS files use each student's district ID" | `src/components/teacher/GradeTransferCenter.jsx:87-93`, `:907-921`, `:968` | built-in copy | seen | **Left alone: Grade Export's own words are another lane's.** Its lane needs the same answer this piece builds |
| T8 | Support dashboard: "While a review is open, TEAMS Sync does not raise …" | `src/components/teacher/StudentSupportDashboard.jsx:402` | nothing | code | Shorter: "A review is not a finding." |
| T9 | Points and passes: "puts 100 on that Practice in TEAMS", "In TEAMS, the Practice counts as 100" | `functions/shared/rewardGrants.mjs:106-109`, drawn by the student record, the lesson review and the student's Rewards | nothing | seen | Shorter. The stored sentence still names it |
| T10 | Student, Rewards and the pass dialog: "In TEAMS it counts as 100 where your class sends that Practice"; "If your class sends this Practice to TEAMS …" | `src/components/student/rewards/StudentRewardsCenter.jsx:356`; `src/platform/rewards/rewardWallet.js:270` | nothing | code | Shorter |
| T11 | Support evidence report: "Each item is a separate gradebook entry in TEAMS; its category and weight are set in TEAMS" | `src/platform/supportEvidence/supportEvidenceReport.js:240` | nothing | code | Shorter: "Item scores use MathMaster question weights." |
| T12 | New view, a student's page: "No TEAMS average yet", and the call behind it | `src/components/teacher/next/StudentPageParts.jsx:169` | nothing | code | Nothing, and not asked |

**T7 is a patch of its own** (`slice-patches/hide-switched-off-tools/grade-export/`), by the lead's ruling. The other 55 are in the main cut.

### On the list, not ours to build

| Where | File and line | Whose |
|---|---|---|
| District ID help "(TEAMS)", and "Grades already sent to TEAMS under old district ID …" | `src/platform/teacher/studentDistrictIdModel.js:27`, `:115` | the district-ID boxes |
| Sign-in page: "Google Classroom sync in one place"; "Use the same Google account you connect to Google Classroom." | `src/LoginScreen.jsx:19`, `:318` | sign-in. Before sign-in the page cannot know the district |
| Administration: "Grade exports and TEAMS use this number", "0 Google Classroom links", the reset's lists, "Assignment AI health" | `CombineAccountsDialog.jsx:163`, `:211`; `PreproductionReset.jsx`; `AssignmentAiHealth.jsx`; `SignInAccess.jsx:735` | open to the root administrator only, who is in the current district. Recommended: leave |

### No change needed

These name a tool only when there is something from it (a Classroom receipt or post, a launch link, a mark read from TEAMS), so a district without it never sees them: `StudentAssignmentResult.jsx:353`, `StudentDashboardView.jsx:437`, `StudentNextAssignment.jsx:229`, `StudentQuestionFrame.jsx:165`, `assignmentWorkspaceView.jsx:1097`, `useStudentGradeDocument.js:143-168`, `StudentNextHome.jsx:122`, `teacherDialogViews.jsx:105`, `TestCycleManagement.jsx:711`, `AttendanceHistoryPanel.jsx:62`, `UsePracticePassDialog.jsx:226`. The student's own TEAMS card already asks the server and draws nothing (seen).

## Second list: other district-only tools named the same way (not built until told)

| # | What | Where | Setting |
|---|---|---|---|
| S1 | Failure notices by email through TEAMS: a view in Parent Contacts and in Families | `ParentContactCenter.jsx:21`, `:149`; `teacherPlaces.js:96`; `next/FamiliesContact.jsx:78`; `next/FamiliesFailureNotices.jsx` | `failureNotices`, built-in copy |
| S2 | Texts to families through SchoolStatus, by name | `FamilyMessageCreator.jsx`; `familyOutreachModel.js:224-353`; `DisciplineTracker.jsx:77-560` (gone with D3) | `familyMessaging`. Message a family asks the server; its fixed sentences ask nothing |
| S3 | "Open in Outlook", "Email opens in" | `FamilyMessageCreator.jsx:305`, `:369` | none exists |
| S4 | The three links the browser extensions use | `src/app/teacher/useTeamsSyncBridge.js:24`, `useTeamsAttendanceBridge.js:38`, `useTeamsNoticeBridge.js:25` | built-in copy. Nothing on screen |
| S5 | Points & passes: "this class's TEAMS make-up rules" and "TEAMS marking-period dates", if they cannot be read | `src/platform/rewards/latePassNotAllowed.js:230-232`; `next/PointsAndPasses.jsx:82-88` | none. **May matter more than words:** the list waits for two reads that such a district's server refuses |
| S6 | Texas: TEKS, STAAR, CCMR, TSIA | many; counted by `tests/platform/texasLogicGuard.test.mjs` | none. A district outside Texas is its own piece |

S1 is the same check as T1 and would come almost free. Recommended: S1 and S5 next.

## How it will be built

- **One small module outside `src/platform/district/`** answers with the signed-in person's own district's tools and hands them to the checks that exist (they already accept a district's switches as an argument, so those files are not edited).
- **The current district:** the built-in copy, exactly as today.
- **Any other district:** every optional tool off. This is the platform's own default, and the planned demo district's setting for all four. A tool turned **on** for another district would stay hidden until the browser can read that district's own record; see below.
- **Behind one build switch, off as shipped,** so that with it off the built app is what it is today.
- **Proof per place:** the same screen with the tools on, before and after, held equal by a test; and with them off, the tool's name absent.

## Decided by the lanes lead, 29 December

1. Another district's switches: the server need is on the lead's board. Not written here.
2. `vite.config.js`: one line, as its own patch, `2-VITE-SWITCH-LINE.patch`.
3. `functions/shared/rewardGrants.mjs` is left alone; the screens shorten what they draw.
4. The sentences are the owner's questions HT1 and HT2: yes, 29 December 2026, 20:59 UTC (the lanes lead's board), to the words and the building, not to a merge, a release or the switch.

## Polish notes

| Where | What a visitor sees | Embarrassing in a demo | Who sees it | File and line | Made-up data |
|---|---|---|---|---|---|
| New view, Setup, Google Classroom, tool off | "This is not turned on for your district" four times in one line | yes | teacher | `src/ClassroomManagerV2.jsx:629` | second district |
| New view, Home, tool off | A TEAMS card that says "TEAMS status could not be read" | yes | teacher | `homeModel.js:424` | second district |
