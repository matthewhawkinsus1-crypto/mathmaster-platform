# This lane's whole set, by number, for the owner

23 December 2026. Made for the integrator. Each patch has a name of its own here, "fix 1" to "fix 78". The second column gives the row of the polish walk and the group on the owner's own page; those are other numbers. Words in quotes are what the screen says.

**What each needs deployed:** the website only, for every fix here. None changes a server function, a rule, an index or stored data.

**First load:** bytes as written, on the pages named. 0 means none on any page. Each is measured alone, on the main it was cut on; for fixes 63 to 73 only the sign-in page and the student's Home were looked at. Fixes 1 to 41 together: student −321, teacher +594, sign-in 0, on main `0d0883f236ff`.

**Checked:** every browser check and shared walk passes in the fonts GitHub's checks use, on main `6cfea1a5890e`. The landing files were then cut again for #901. There too, the platform tests, every browser check and all five walks pass.

**Withdrawn:** fix 61, `COUNTDOWN-IN-ITS-BOX` (row 83); its number is not used again. **Not in this set:** `PROJECTOR-EQUATION` (row 3). The Live Challenge lane's LC-DEMO-02 stands, by the integrator's ruling. It was never in a landing file.

**Already answered, so not in the list:** groups 1 to 5 and 7 to 9 (their files wait for #925, #926 and #928), `INTEGRITY-BOX-AFTER-WORK` (Q240, to be cut again after #928) and `QUESTION-OPENS-IN-PLACE` (Q264, pull request #934).

## Part one: the eight landing files

### File 01, batch five

| No. | Row, group | Now | After | First load | Patch |
| --- | --- | --- | --- | --- | --- |
| fix 1 | 398, 22 | Upgrading a lesson says "Upgrade complete." twice, and a pop-up covers Done. | It is said once, and Done is clear. | 0 | `UPGRADE-SAYS-IT-ONCE` `c20f2efde84a` |
| fix 2 | 399, 22 | In the question editor, the notice that says to save lies over the Save button. | The notice stands above the buttons. | 0 | `NOTICES-ABOVE-THE-BUTTONS` `524258a3a257` |
| fix 3 | 115, 22 | After Create & Assign, four notices are up at once, with "Published" last. | Old notices go as each step begins, and "Published" comes first. | 0 | `PUBLISHED-COMES-FIRST` `5dbab76735c3` |
| fix 4 | 338, 22 | TEKS & Mastery shows a bold "100%" with "Insufficient" under it. | "Insufficient Evidence" comes first, with the percent small under it. | 0 | `MATRIX-TOO-FEW` `900f03616025` |
| fix 5 | 57 (part), 22 | A new teacher with no class sees "0 of 0 present students working" and class periods that do not exist. | Home leaves those out until there is a class or a student. A teacher who teaches none of the school's classes still reads "You are not the teacher of any class yet...", without the empty live room. | 0 | `HOME-BEFORE-FIRST-CLASS` `8459e0e5ec7f` |
| fix 6 | 389, 22 | On a tablet, a tool in Math Tools Lab covers the list of tools. | The list scrolls away with the page and is never covered. | 0 | `TOOLS-LIST-STAYS-PUT` `9021b0ce57ca` |

### File 02, batch six

| No. | Row, group | Now | After | First load | Patch |
| --- | --- | --- | --- | --- | --- |
| fix 7 | 404, 22 | In the demo school, a My Math Path session is headed "this skill" and labelled "CLIENT ONLY · NO SERVER DATA". | The skill's own name, and "VIEW AS DEMO STUDENT". | 0 | `DEMO-PATH-NAMED` `5eef9f58acd0` |
| fix 8 | 398, 22 | The upgrade list says "m3l1-dol-1" and "Solve {{equation}}". | "Question 1", with an example in real numbers. | 0 | `UPGRADE-NAMES-THE-QUESTION` `d55d617b1e38` |
| fix 9 | 380 (part), 22 | Classes & rosters sends you to "Sign-in access", a tab that does not exist. | "Accounts & sign-in", the tab's real name. | 0 | `ACCOUNTS-TAB-NAMED` `8683e4d17f6e` |
| fix 10 | 241 (part), 22 | When My Math Path cannot read a record, teachers and students see raw database text. | "Mastery data is unavailable." or "Practice history is temporarily unavailable." | 0 | `NO-DATABASE-TEXT` `99dbf60ede8b` |

### File 03, batch seven

| No. | Row, group | Now | After | First load | Patch |
| --- | --- | --- | --- | --- | --- |
| fix 11 | 420 (rest), 27 | The teacher's list shows a Recovery of 100% and a recorded 90%, with no reason. | "Finished. Recovery 100% recorded at the 90% recovery cap (original 30%)." | 0 | `RECOVERY-SAYS-THE-CAP` `2388f236dbd7` |
| fix 12 | N62, 23 | Withdrawn: nothing to answer. A pull request ahead of this one already puts a sentence on the empty TEAMS tab. | | | | |
| fix 13 | 419, 27 | A lesson that closed days ago says in green "Ready: a student who needs it can recover the Warm-Up and the DOL". | "Closed", and "The final submission date has passed, so Recovery is closed." If a student was given more time, it still says "Ready". | 0 | `CLOSED-RECOVERY-NOT-READY` `04d653f0c27a` |

### File 04, batch eight

| No. | Row, group | Now | After | First load | Patch |
| --- | --- | --- | --- | --- | --- |
| fix 14 | 436, 23 | This one touches a grade. You set a regular class to 5 or 6 sessions a week. The student's app plans 4, the server refuses that week, and the student cannot start. | The app reads your number, so the week has 5 or 6 sessions and starts. To know: the week is then graded out of 5 or 6, as you set it. Weeks already set do not change. The due day, "You select every session" and intervention mode still do not reach the student's app; each is a separate decision. | student +17, teacher +17 | `WEEKLY-COUNT-AS-SET` `cd4a1d7caaa2` |
| fix 15 | 406, 27 | A student who worked in class and then left the lesson reads "Not started" on Home, in red, with "Check the device and the sign-in". | "No assignment open", in amber, with the lesson and "2 answered". The student is not counted among those who need a look, and the box loses its four buttons, such as Watch Practice. To know: it cannot say "finished", because Home does not hold grades while a class is on. | student +14, teacher +876 | `LEFT-THE-LESSON` `21897d53da5c` |
| fix 16 | 449, 23 | On Administration's long pages, the answer to a press is far above the window, so Delete seems to do nothing. | The same words also come in the corner notice when that box is out of sight. | 0 | `ADMIN-ANSWER-IN-SIGHT` `9221de0f0fc0` |
| fix 17 | 164, 23 | The student menu is six buttons in six solid colors that mean nothing. | The page the student is on is blue. The other five are white with a gray edge. | student −322, teacher −322 | `ONE-COLOUR-MENU` `043c7e945ad7` |

### File 05, batch nine

| No. | Row, group | Now | After | First load | Patch |
| --- | --- | --- | --- | --- | --- |
| fix 18 | 414, 27 | On a laptop, "y =" stands far to the left of its answer box. | The two stand together in the middle. | 0 | `LABEL-BESIDE-ITS-BOX` `7cef6ad5f5bb` |
| fix 19 | 441, 27 | Grade Export says "112 finalized grades" and then "No finalized grade could be produced yet". | "Needs review", and "Open the grades to check." | 0 | `NEEDS-REVIEW-AGREES` `bea0ca7c4cf4` |
| fix 20 | 444, 23 | A teacher who opens a student's My Math Path sees it headed "Garza, Oakley", the way a list is written. (The "Welcome back" there goes with a pull request ahead of this one.) | "Oakley Garza" | 0 | `PATH-GREETS-BY-NAME` `747a3a769da1` |
| fix 21 | 447, N5, 23 | On Classes, choosing a class in the bar at the top does nothing. The page still lists every class. | The page shows the class you choose, and "All classes" goes back to the list. | 0 | `CLASS-PAGE-FOLLOWS-THE-BAR` `0ba8571d9c2e` |
| fix 22 | N59, 23 | A teacher with no students yet reads "No students match that search", though nothing was searched. | That line comes only after a search. | 0 | `NO-SEARCH-NO-MATCH` `98bc248c2ffa` |
| fix 23 | N75, 23 | In the new teacher view, Find answers "Nothing matches that." to "TEKS & Mastery". | It finds the page. | 0 | `FIND-WITH-AND` `f5154e7e89d1` |

### File 06, batch ten

| No. | Row, group | Now | After | First load | Patch |
| --- | --- | --- | --- | --- | --- |
| fix 24 | 179, 25 | A teacher who marks attendance by keyboard loses their place after every mark. | The button just pressed keeps its outline. What is saved is the same. | 0 | `ATTENDANCE-KEEPS-PLACE` `befb89474e92` |
| fix 25 | 220, 25 | The live room and Attendance History list students by first name. | By last name, the order Students uses. Needs a new cut after pull request #928. | 0 | `ATTENDANCE-BY-LAST-NAME` `c4bb0c877291` |
| fix 26 | 200, 25 | Each class card says "Algebra II — Period 3" and then "Period 3" again. | Once. | student −30, teacher −30 | `CLASSES-SAID-ONCE` `dc7913f753a2` |
| fix 27 | 190, 25 | "Class membership is managed in Administration" is a button that does nothing. | A plain line of text. | 0 | `CLASS-MEMBERSHIP-IS-TEXT` `153ea5df0b39` |
| fix 28 | 96, 25 | "Find…" shows a Mac key (⌘K) on every computer. | "Ctrl K" on a Chromebook or Windows. | teacher +41 | `FIND-KEY-FOR-THIS-COMPUTER` `2063f3c0522a` |
| fix 29 | 92, 25 | Choosing classes for a lesson shows "Algebra II — Period 3 · Period 3". | Once. | 0 | `PERIOD-ONCE-IN-CHOICES` `5de0397ab532` |

### File 07, batch eleven

| No. | Row, group | Now | After | First load | Patch |
| --- | --- | --- | --- | --- | --- |
| fix 30 | 457, 25 | On Weekly Path, a press on the words "Sessions per week" sets the class to 3 and saves it. | It does nothing. Only the number buttons choose. | 0 | `SESSIONS-PER-WEEK-NAMED` `d39c6ecd2c2c` |
| fix 31 | 429, 25 | After "Use B Day Today" the bell times below stay on A Day, so B Day times can be typed into A Day. | They move to the day just chosen. | 0 | `BELL-TIMES-FOLLOW-THE-DAY` `08e235ba3fb2` |
| fix 32 | N66, 25 | "Award +1" with no reason chosen turns into "Retry", though nothing was sent. | It still says "Award +1". | 0 | `AWARD-BUTTON-SAYS-AWARD` `a6dbbea1e9be` |
| fix 33 | 434, 25 | "Nothing from Ellis, Gray's attempts needs attention." | "Nothing from Gray Ellis's attempts needs attention." | teacher +8 | `CONVERSATION-NAMES-THE-STUDENT` `d2e0e45f45be` |
| fix 34 | 309, 25 | On Google Classroom, "Not connected" is indented away from its heading. | It starts where the heading starts. | 0 | `STATUS-UNDER-ITS-HEADING` `5fb38ff024f3` |
| fix 35 | 310, 25 | In the student preview, the "Section" menu has no name for a screen reader. | It is named "Section". Nothing looks different. | 0 | `PREVIEW-SECTION-NAMED` `f7a3e1b3a1fa` |

### File 08, batch twelve

| No. | Row, group | Now | After | First load | Patch |
| --- | --- | --- | --- | --- | --- |
| fix 36 | 400, 31 | In Edit Questions, an arrow moves a question past the next section's questions. Save puts it back and says nothing. | The arrows are off at a section's edges. | 0 | `QUESTION-ARROWS-IN-SECTION` `3213d91e5aa6` |
| fix 37 | N67, 31 | Curriculum Pacing, "Show preview", says "Confidence: low" and "(score 0.42)". | Those words are gone. | 0 | `PACING-PREVIEW-IN-WORDS` `17c1855303f4` |
| fix 38 | 202 (part), 31 | Families, Failure notices, shows its title twice in the new teacher view. | Once. The red box and "Tick all / Untick all" stay. | 0 | `FAILURE-NOTICES-TITLED-ONCE` `40e2513b2fd5` |
| fix 39 | 249, 31 | In a case review on a laptop, the last column of Grades is cut: "Exporte". | It is whole. In a window narrower than 1280 it can still scroll sideways. | 0 | `GRADES-TABLE-FITS` `050f2a63625b` |
| fix 40 | 453 (part), 31 | When two accounts are combined, the plan says the district ID "changes from 1234567 to 1234567". | "District ID: 1234567." The rest of row 453 is not fixed. | 0 | `COMBINE-SAME-NUMBER` `690b15a16819` |
| fix 41 | 431, 31 | In Teacher review, the answer to "Stage Pasted Repair" appears about 450 pixels below the button. | It appears just under the button. | 0 | `REPAIR-ANSWER-BESIDE-BUTTON` `cce791e14a73` |

## Part two: single patches, batches thirteen to seventeen

### Each stands alone

| No. | Row, group | Now | After | First load | Patch |
| --- | --- | --- | --- | --- | --- |
| fix 42 | 415, 34 | After a question closes, a big "Next Question" card stands just above a button that does the same. | One Next button. Enter still goes on. The card's "keep going" goes with it. | sign-in −426, student −505, teacher −505 | `ONE-NEXT-BUTTON` `a9a29c5a2d55` |
| fix 43 | 498, 34 | In My Math Path a choice marked wrong keeps its ✓, and reads as right. | It shows a red ✗. The grade was always right. | 0 | `PATH-WRONG-CHOICE-NO-TICK` `5e6aa941a7da` |
| fix 44 | 477, 36 | Home says "Establishing Baseline" beside every student, though the level was never looked up. | The badge shows only where the level is known. | teacher +3 | `HOME-LEVEL-ONLY-WHEN-KNOWN` `54bafdab6622` |
| fix 45 | 439, 36 | Grades can open on a lesson nobody has begun. | It opens on the first lesson someone in the class has begun. | teacher +178 | `GRADES-OPENS-ON-WORK` `9ee8cc3736f6` |
| fix 46 | 157, 36 | Student Access: its opening words are centered, and it repeats the period and your own email. | The words start at the left; each thing is said once. | 0 | `STUDENT-ACCESS-READS-LEFT` `8b946fdb0378` |
| fix 47 | 482, 34 | On the reference sheet, "Close" runs past the edge of its button. | The button is as wide as its word. | 0 | `REFERENCE-CLOSE-FITS` `f0fcf407095c` |
| fix 48 | 442, 36 | "1 unique students". | "1 unique student". | 0 | `ONE-UNIQUE-STUDENT` `01c4016ec2df` |
| fix 49 | 462, 36 | Inspect Response says "Teacher-assigned result" before a teacher has changed anything. | Only after a teacher has. | 0 | `INSPECTOR-SAYS-WHO-GRADED` `17054a2bdcc6` |
| fix 50 | 252, 36 | On a phone the two lines of "Math Tools Preview Bench" lie over each other. | Two clean lines. | 0 | `TOOL-BENCH-TITLE` `4ffcd9b5a654` |
| fix 51 | 127 and 390, 36 | Two timers of one kind do not say which lesson each is for. | Each gives its lesson's title. One timer looks as it did. | teacher +68 | `TIMERS-NAME-THEIR-LESSONS` `b8e733522b3b` |
| fix 52 | 248, 36 | Case review lists a 100% under "Lowest DOLs". | Only grades under 100%. Two new sentences: "No DOL grade below 100% is recorded in this selection." and "DOL section grades (MathMaster grade contributions) on DOLs the student answered, below 100%, lowest first; at most five." | 0 | `LOWEST-DOLS-BELOW-FULL` `113be64e8c8f` |
| fix 53 | 244, 34 | In Live Challenge with no connection, "Offline — reconnecting…" lies over the buttons and the score. | One line, lower down. It still crosses the lower edge of the buttons. | 0 | `OFFLINE-WORDS-CLEAR-OF-BUTTONS` `0f6db06ce58d` |
| fix 54 | 378, 36 (yes, Q292) | "...sends each student's violations to (one district's own form, by name) after the class period ends." | "...to the district's conduct form after the class period ends." | 0 | `CONDUCT-FORM-WORDS` `b98c4cab321e` |
| fix 55 | 378, 36 (yes, Q293) | "Final grades as Frontline TEAMS files: one folder per lesson..." | "Final grades as files for the district's gradebook (TEAMS format): one folder per lesson..." | 0 | `GRADE-EXPORT-WORDS` `883e2de72103` |
| fix 56 | new, 36 (yes, Q294) | Students with no one on it: "No students match that search." | "No students yet. Students appear here once they are added to one of your classes." After a search that finds no one, today's words stay. | 0 | `NO-STUDENTS-YET` `0fd9fd9698aa` |
| fix 57 | 511, 36 | In Assignments, after "Clear filter" by keyboard, the keyboard is nowhere. | It is on the heading "Assignments". | 0 | `CLEAR-FILTER-KEEPS-PLACE` `cfda07422545` |
| fix 58 | 490, first half, 36 | On a phone, the headings in Combine accounts break inside words: "Retir / ed acco / unt". | They break between words, and the last column can be reached. | 0 | `COMBINE-HEADS-WHOLE` `0c94dbb61d44` |
| fix 59 | 290, 35 | The projector cuts a long title. | The whole title, on its own line. A very long one still ends in dots. | 0 | `PROJECTOR-TITLE-WHOLE` `c891c3138892` |
| fix 60 | 527, 35 | In the lobby, "Start Challenge" is cut off and cannot be reached. | The button is always there; the words above it scroll. | 0 | `PROJECTOR-LOBBY-START` `776ba2afe433` |

## Part three: waiting for something else as well

### Older patches, and two that depend on another lane

| No. | Row, group | Now | After | First load | Patch | State |
| --- | --- | --- | --- | --- | --- | --- |
| fix 61 | 83, none | Withdrawn: nothing to answer. The Live Challenge lane's LC-DEMO-06 stands. | | | | |
| fix 62 | 254, none | Buttons on the Texas standards page and the live test monitor are plain gray browser buttons. | They look like the app's other buttons. What they do is the same. | 0 | `TEKS-AND-TEST-BUTTONS-ON-ROW-509` `73c3b2d81077` | Goes in after ROW-509, and is cut again then. |
| fix 63 | 196, 10 | Weekly Path says "On Track" beside 0 done and 0%, for every student. | "Not started yet", "In progress" or "On Track", from the week's real sessions. If they cannot be read, a dash and one sentence saying so. No grade changes. | 0 | `WEEKLY-PATH-WEEK` `c0412f64e661` | Fits but for one ledger file. |
| fix 64 | 16, 10 | The review before assigning prints questions with their blanks unfilled: "Solve {{equation}}." | Each has an example with numbers: "For example: Solve 4x + 3 = −13." | not measured alone | `REVIEW-FILLED-EXAMPLE` `dbdd30f679a1` | Goes in after #925. Needs a new cut on today's main. |
| fix 65 | 349, 10 | Printing from the dark theme gives a title almost white on white paper. | Dark ink. | student −253 | `PRINT-FROM-DARK-THEME` `2b35d3573a92` | Applies as it is. |
| fix 66 | 23 (part), 11 | A right answer has a large tilted "CORRECT" drawn over it. | No stamp. "Correct" still shows beside the answer and below it. The two "Continue" buttons are a separate patch. | 0 | `NO-STAMP-OVER-ANSWER` `59c3babfa76a` | Fits but for one ledger file. |
| fix 67 | 26, 11 | My Math Path recommends a skill, then refuses to start it. | That card has no Start: "Practice for this skill is being prepared. Your teacher can see when it is ready." "Do this next" moves to a session that can start. To know: the week still counts that session. A second fix, not ready yet, keeps such skills out of new weeks. | 0 | `WEEKLY-PATH-READY` `073c3d9efe22` | Applies as it is. |
| fix 68 | 58, 11 | When a game ends, the line about its rewards is almost white on white. | Dark gray. | student +29 | `GAME-OVER-PRIZE-LINE` `13d29cf32939` | Applies as it is. |
| fix 69 | 86, 11 | The sign chart says "-2 · expression = 0" and never shows the expression. | The inequality is shown, the points read "Zero at x = −2" and "Undefined at x = 1", and the directions are said once: "Tap an interval to select it, or move to it with Tab and press Enter." | 0 | `SIGN-CHART-WORDS` `7b59f650e0d6` | Applies as it is. |
| fix 70 | 89, 11 | In classwork, the regression calculator says "Assessment Mode" under a dark blue header. | A light header that says "Graphing Calculator" and "Statistics", with Submit on one line. A Test shows the same plain header. | 0 | `REGRESSION-HEADER` `571af19472cd` | Applies as it is. |
| fix 71 | 49, 17 | A student's tile on Home shows "Isaiah says $\sqrt{20} = 10$" after an odd "¶", and calls one question both Q2 and Q1. | "Isaiah says √20 = 10", no "¶", and one number. An amount of money such as $40 stays. To know: some long or complicated lines still show code. | student −11 | `LIVE-TILE-MATH` `5726c7b2cbe4` | Applies as it is. |
| fix 72 | 45, 10 | The foot of Home explains how the program loads: "Home is using the lightweight live roster…". | "Needs your attention. No alerts right now. Students who are falling behind are not checked on Home: open Students to see them." The class page: "Class right now. This page shows who is here now. For grades, gaps and past work, open the full Gradebook." | 0 | `PLAIN-HOME-WORDS` `97a2faaba1da` | The owner's page names an earlier cut, `f6840348f723`. This one has a stricter check; what people read is the same. |
| fix 73 | 141, 6 | A new teacher whose email is not added yet is asked for a student ID and a class code. | "Your account is not added yet". "You are signed in as (their email), but that email does not have teacher access yet. Ask your school's MathMaster administrator to add it, then sign in again." A button: "Back to sign in". Who may sign in does not change. | sign-in +325, student +325 | `TEACHER-NOT-ADDED-YET` `faa10d35b51c` | Applies as it is. |
| fix 74 | 525, none | Review / Edit Setup reads "title · Existing · title" under its heading. | "title · Existing". On a phone a long title is cut short before this point, so the change shows there only for short titles. | teacher −14 | `SETUP-TITLE-ONCE` `5681f7a34826` | Cut on main with pull request #901. Audit eight found nothing wrong; the full run it waited for is clean. |
| fix 75 | 550, none | Home tells a teacher who teaches none of the school's classes to "Choose a class above", with none to choose. | That sentence is left out for them. No new words. | teacher +3 | `NO-CLASS-TO-CHOOSE` `42db73ba0675` | Cut on main with pull request #901. The full run is clean. Audit eight found nothing wrong. |
| fix 76 | 553, none | The class bar's yellow notice about a student on no roster runs two sentences together: "belong to.Ask your administrator". | A space between them. | teacher +4 | `NO-ROSTER-NOTICE-SPACE` `2bbef1563b2c` | Cut on main with pull request #901. The full run is clean. Audit eight found nothing wrong. |
| fix 77 | 241 (part), none | When closing Classwork, opening a DOL or a like change is refused, the pop-up says "Missing or insufficient permissions." | "Something went wrong on our side. Try again in a moment." With no internet: "Can't reach MathMaster right now. Check the Wi-Fi and try again." The app already uses both. | teacher +244 | `REFUSED-CONTROLS-IN-WORDS` `690a85ba0c6e` | Cut on the tree the twelve landing files start from. The full run of the first cut is clean; that of this second cut is to come. To land last it is `if-196-stays-out/18`. Audit nine has it. |
| fix 78 | 577, none | In View as Student on a phone, the blue "Teacher review" button lies on Submit, and a tap on Submit opens it. On a tablet held upright and a 1024 pixel screen it covers part of Submit. | It stands just above Submit. On a wide laptop it stays where it is. No new words. | 0 | `TEACHER-REVIEW-CLEARS-SUBMIT` `737d3970b0e3` | It is `if-196-stays-out/20`, on top of that set. Audit nine found nothing wrong. Its full run is to come. |
