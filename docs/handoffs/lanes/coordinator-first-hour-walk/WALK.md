# A coordinator's first hour: a walk of `main`

Written 24 December 2026, 08:03 UTC. Lane `coordinator-first-hour-walk`. Findings only: nothing was fixed and no file of the app was changed.

**38 new rows, 25 of them embarrassing in a demo.** Rows already on the polish list, and the 36 of the demo-school walk (`claude/lane-ll-audit-demo-school` at `afdd8e08e2`), are left out.

## The ten worst, in order

1. **Row 10.** The Gradebook changes lesson by itself. The only row here that could lead to a wrong decision about a grade.
2. **Row 13.** Details opens with the student's name out of sight.
3. **Row 3.** "23 need you", then nothing is waiting, on the first screen of the new view.
4. **Row 14.** "All 9 questions" over six questions.
5. **Row 6.** One curious press puts a child on the parent follow-up list.
6. **Row 33.** The standards page cannot show two standards on a laptop.
7. **Row 38.** A formal paper whose later pages name nobody.
8. **Row 32.** One class chosen, every class's lessons listed, half of it 0%.
9. **Row 23.** A bright button on the student's page that seems dead.
10. **Row 12.** The same, in the Gradebook.

## What was walked

- **Build:** `main` `df50a21a8c9c`, which was still the newest `main` at the end.
- **The school:** `main`'s own teacher test school (`tests/browser/teacherWorkflow/`, address `?reset=1&weeklyPath=ok&gradeExport=scale&conduct=1&p3StartMin=20`), on its school clock: a Wednesday in December, 11:00. It is the real app with stand-ins for the database and the server functions, not the emulators. The files of the preview's demo school were not used.
- **Sign-in, row 37, and a look at an empty class:** the real build of the same commit on the emulators, with one made-up teacher, one class and nine students.
- **Sealed:** the shared rig at `ea9fbd901`, proved, and its alarm proved, before any page opened. Its log holds only the proof's own twelve refusals: nothing in the walk asked for an outside address.
- **Fonts:** CI's. Pictures are at twice the screen's dots; the fault has a pink outline. Every name in them is made up.
- **Views:** Classic and the new teacher view, 1366 by 768 and 390 by 844. "Both" in a row means seen in both, or drawn by one shared file and seen in one: rows 4, 10 to 13, 23 and 34 were tried in both.

**Limits of the data.** Rows 4, 5, 14, 15, 20, 28, 32 and 33 show numbers from the test school. The fault is in the app, but the figures were not checked on the preview's own build, so look there before showing one to the owner as what a visitor sees.

## The rows

### Sign-in

**1. Sign-in → I'm a teacher → Use email and password instead**

- View and width: before sign-in; 1366, 390
- What it does: The teacher's password box has no "Show". The student's PIN box beside it has one.
- A visitor would think: "I cannot check what I typed, but a student can."
- Embarrassing in a demo: **no**
- File: `src/LoginScreen.jsx:321`
- Made-up data: made-up teacher Pat Sample
- [Picture](pictures/01-no-show-on-teacher-password.png)

**2. The same, a wrong password, Enter**

- View and width: before sign-in; 1366
- What it does: The message is good, but it pushes the form down: "Sign in" is now below the edge of a 768-pixel window (its top at 790). It was in view before. "Reset password", the thing now wanted, is below it.
- A visitor would think: "Where did the button go?" (Row 410 has the message itself out of view, in a 633-pixel window)
- Embarrassing in a demo: **no**
- File: `src/LoginScreen.jsx`
- Made-up data: Pat Sample
- [Picture](pictures/02-sign-in-button-pushed-off.png)

### Teacher Home

**3. Home, a class in session; then the foot of the page**

- View and width: new; 1366
- What it does: At the top, in red: "23 need you". At the foot, under the heading "Needs you": "No integrity review, family follow-up or question from a student is waiting. Students who are falling behind are not checked on Home".
- A visitor would think: "Do 23 students need me, or none? And why does the first page not check who is behind?"
- Embarrassing in a demo: **yes**
- File: `src/platform/teacher/nextView/homeModel.js:347`
- Made-up data: Algebra II, Period 3
- [Picture](pictures/03-23-need-you-then-nothing-waiting.png)

**4. Home, the same class at the same minute, in the two views**

- View and width: both; 1366
- What it does: Classic: "4 of 26 present students working · 22 need a look". New: "3 working", "23 need you". The student who is stuck counts as working in one and as needing help in the other.
- A visitor would think: "Which one is right?" It shows as soon as somebody presses "Try the new teacher view".
- Embarrassing in a demo: **yes**
- File: `src/components/teacher/LiveClassMonitor.jsx:1169`; `src/platform/teacher/nextView/homeModel.js`
- Made-up data: Algebra II, Period 3
- [Picture](pictures/04-two-views-two-counts.png)

**5. Home → Live Class → Walkthrough**

- View and width: Classic; 1366
- What it does: "3 of 25 present students working", and a few lines down "26 present students monitored". One press earlier, on Room, it was "4 of 26". Nobody left the room.
- A visitor would think: "It cannot count the class." Most likely the top line leaves out a student who has another lesson open; it does not say so.
- Embarrassing in a demo: **yes**
- File: `src/components/teacher/LiveClassMonitor.jsx:1169, 1358`
- Made-up data: Algebra II, Period 3
- [Picture](pictures/05-present-25-and-26.png)

**6. Home → Live Class → a student's tile → Parent follow-up**

- View and width: Classic; 1366
- What it does: One press puts the student on the Parent Follow-Up list. Nothing is asked first and no way to take it back is shown. The card says it "Requires repeated teacher-confirmed productivity concerns", and under it stands the student with "0 confirmed days". The history says "Teacher reviewed / confirmed".
- A visitor would think: "I pressed it to see what it does, and a child now has a parent follow-up on record."
- Embarrassing in a demo: **yes**
- File: `src/components/teacher/StudentSupportDashboard.jsx:336`; `src/app/teacher/controls/attendanceExtensionControls.js:263`
- Made-up data: Arden Fernhill
- [Picture](pictures/06-one-press-parent-follow-up.png)

**7. Home, a class of 26 in session**

- View and width: Classic; 390
- What it does: The page is 14,873 pixels long, about 18 screens. Each student who has not started is a full red card with the same advice and six buttons. The new view's Home is 3,552.
- A visitor would think: "Nobody could use this in a classroom."
- Embarrassing in a demo: **yes**
- File: `src/components/teacher/LiveClassMonitor.jsx`
- Made-up data: Algebra II, Period 3
- [Picture](pictures/07-phone-home-in-nine-strips.png)

### Gradebook

**8. Grades, All classes**

- View and width: Classic; 1366, 390
- What it does: The bar says "Showing grades across all classes". The next box says "Grades are one class at a time", and no grade is shown.
- A visitor would think: "The page contradicts itself in two lines."
- Embarrassing in a demo: **yes**
- File: `src/app/screenScopes.js:35`; `src/components/teacher/GradebookAssignmentBar.jsx:35`
- Made-up data: whole school
- [Picture](pictures/08-one-class-or-all.png)

**9. Grading → Gradebook, All classes**

- View and width: new; 1366, 390
- What it does: "The class you pick stays chosen across Home, Classes, Grades and Grade Export." The new view has no place called Classes, Grades or Grade Export.
- A visitor would think: "Where are those?"
- Embarrassing in a demo: **no**
- File: `src/components/teacher/GradebookAssignmentBar.jsx:35`
- Made-up data: whole school
- [Picture](pictures/09-names-places-not-there.png)

**10. Gradebook: choose a lesson and open a student. Go to Students or to Export grades, then come back to the Gradebook**

- View and width: both; 1366
- What it does: The Gradebook is on another lesson and the student is closed. "Linear Functions — Review" had become "Nth Roots (M3 T3 L2)". Nothing says it changed.
- A visitor would think: "I was reading one lesson's grades and I am now reading another's." In a real class somebody could act on the wrong column.
- Embarrassing in a demo: **yes**
- File: `src/app/teacher/TeacherWorkspace.jsx:1000 to 1013 (the lesson is cleared on every move)`
- Made-up data: Algebra II, Period 3, Oakley Garza
- [Picture](pictures/10-lesson-changed-by-itself.png)

**11. Gradebook, a lesson, press a number that is 0 ("0 In progress")**

- View and width: both; 1366, 390
- What it does: The table keeps its headings and has no row and no word under them.
- A visitor would think: "Is it still loading, or broken?"
- Embarrassing in a demo: **yes**
- File: `src/app/teacher/gradebookTabView.jsx`
- Made-up data: Algebra II, Period 3
- [Picture](pictures/11-empty-table.png)

**12. Gradebook, a finished lesson, Check delivered rigor**

- View and width: both; 1366, 390
- What it does: Pressed, nothing changes: the same words and the same button, no message. This is a lesson with no delivery record. (Row 375 is the other case, where it answers and is wrong).
- A visitor would think: "The button is dead." It is the only button beside a grey "RIGOR UNKNOWN".
- Embarrassing in a demo: **yes**
- File: `src/app/teacher/gradebookTabView.jsx:195 to 208`
- Made-up data: Algebra II, Period 3
- [Picture](pictures/12-check-does-nothing.png)

**13. Gradebook, a lesson, Details for a student low in the list**

- View and width: both; 1366, 390
- What it does: The student's page opens part-way down: only question cards show. The name, the score and "Back to class list" are above the window (1366: 392 pixels above in the new view, 667 in Classic; 390: 1,292 and 1,797).
- A visitor would think: "Whose work is this?" On a phone it takes two screens of scrolling to find out.
- Embarrassing in a demo: **yes**
- File: `src/app/teacher/gradebookTabView.jsx:167, 247`
- Made-up data: Reese Sato
- [Picture](pictures/13-details-land-low.png)

**14. Gradebook, Details, "What this student was given"**

- View and width: both; 1366
- What it does: "All 9 questions were delivered exactly as authored", above six question cards. It counts every try: 1 + 1 + 3 + 2 + 1 + 1. (Row 466 is the same slip on another screen; its patch should be checked against this one).
- A visitor would think: "There are six. Can I trust the other numbers?"
- Embarrassing in a demo: **yes**
- File: `src/platform/teacher/gradeEvidence.js:341 to 356`
- Made-up data: Oakley Garza
- [Picture](pictures/14-nine-questions-of-six.png)

**15. Gradebook, Details, top**

- View and width: both; 1366
- What it does: "Engagement time not recorded", with each question below it showing its own time ("Time: 40s", "1m 30s").
- A visitor would think: "It says it has no time, and then lists it."
- Embarrassing in a demo: **no**
- File: `src/app/teacher/gradebookTabView.jsx:247`
- Made-up data: Oakley Garza
- [Picture](pictures/15-time-not-recorded.png)

**16. Gradebook, Details, Inspect Response / Override Grade**

- View and width: both; 1366
- What it does: "Saved Workspace is the latest server-backed graded-session workspace. Submitted Snapshot is immutable when available. Legacy values are historical grader-recorded fields and are not claimed as exact snapshots." Above it: "Warm-Up · warmup · Question a-lastweek-w1".
- A visitor would think: "This was written by programmers for programmers." It is the window where a grade is changed.
- Embarrassing in a demo: **yes**
- File: `src/components/teacher/StudentResponseInspector.jsx:46`
- Made-up data: Oakley Garza
- [Picture](pictures/16-inspector-words.png)

**17. Gradebook, Details, any question card**

- View and width: both; 1366
- What it does: "Inspect Response / Override Grade" sits 8 pixels to the right of "View Student Work" above it, and its label breaks over two lines, on every card.
- A visitor would think: Small, and repeated on every card.
- Embarrassing in a demo: **no**
- File: `src/app/teacher/gradebookTabView.jsx:247`
- Made-up data: Oakley Garza
- [Picture](pictures/17-button-out-of-line.png)

**18. Gradebook, Weekly learning path grade**

- View and width: both; 1366
- What it does: "week of 2026-12-14"; students as "Nico Ashdown". The table above it on the same page has "Ashdown, Nico" and "Dec 9, 2026".
- A visitor would think: "Two people wrote this page."
- Embarrassing in a demo: **no**
- File: `src/components/teacher/WeeklyPathGradePanel.jsx:83`
- Made-up data: Algebra II, Period 3
- [Picture](pictures/18-week-date-and-names.png)

**19. Gradebook, Marking periods, nothing left to file**

- View and width: both; 1366
- What it does: "No assignments match this search and filter", though nothing was searched; "0 using default current period"; "1st Marking Period — explicit only (9)".
- A visitor would think: "What did I do wrong?" It means that everything is filed.
- Embarrassing in a demo: **no**
- File: `src/components/teacher/MarkingPeriodSettings.jsx:263, 286, 319`
- Made-up data: whole school
- [Picture](pictures/19-filing-words.png)

### A student's page and Learning Profile

**20. Students → a student → Open full student record**

- View and width: both; 1366, 390
- What it does: The "full" record opens on four short facts and an empty page, two of them "Establishing Baseline" and one "No evidence yet". The panel it was opened from showed 40 lessons with grades. No grade, average or recent work here.
- A visitor would think: "This is the full record?" It is the page to show a parent.
- Embarrassing in a demo: **yes**
- File: `src/components/teacher/StudentsRoster.jsx:313`
- Made-up data: Oakley Garza
- [Picture](pictures/20-full-record-is-nearly-empty.png)

**21. A student → Learning Profile, "Planned from today's evidence"**

- View and width: both; 1366
- What it does: The four skills are codes only: "A2.5A", "A2.8A", "A2.2A", "A2.3A". My Math Path, two tabs away, gives the same four their names.
- A visitor would think: "I would have to look these up." Another state's visitor cannot.
- Embarrassing in a demo: **yes**
- File: `src/components/teacher/StudentLearningProfileView.jsx`
- Made-up data: Oakley Garza
- [Picture](pictures/21-codes-without-names.png)

**22. A student → Progress**

- View and width: both; 1366
- What it does: The whole tab: "Domain readiness. Advanced is evidence-driven by domain and never changes this student's Standard/Honors enrollment. Not enough tagged evidence yet.".
- A visitor would think: "I pressed Progress to see progress." No sentence here is for a teacher.
- Embarrassing in a demo: **yes**
- File: `src/components/teacher/StudentsRoster.jsx:332`
- Made-up data: Oakley Garza
- [Picture](pictures/22-domain-readiness.png)

**23. A student → My Math Path (the teacher's read-only view) → Start quick practice**

- View and width: both; 1366
- What it does: A bright blue button that seems dead. The answer, "Teacher view is read-only…", appears above the window (522 pixels up in the new view, 337 in Classic).
- A visitor would think: "It does nothing." A view that cannot start practice should not offer to.
- Embarrassing in a demo: **yes**
- File: `src/components/student/MyMathPathApp.jsx:266`; `src/platform/path/pathSessionLaunch.js:116`
- Made-up data: Oakley Garza
- [Picture](pictures/23-start-does-nothing.png)

**24. The same, the key beside the wheel**

- View and width: both; 1366
- What it does: "What the colours mean": British spelling.
- A visitor would think: A Texas reader notices.
- Embarrassing in a demo: **no**
- File: `src/components/student/MyMathPathDashboard.jsx:160`
- Made-up data: Oakley Garza
- [Picture](pictures/24-colours.png)

### Case review

**25. Case review, heading of every tab and first lines of the printed page**

- View and width: both; 1366, 390
- What it does: "2026-10-12 to 2026-12-16", with "Built Dec 16, 11:14 AM" on the next line.
- A visitor would think: "Computer dates on a formal document."
- Embarrassing in a demo: **no**
- File: `src/components/teacher/caseReview/StudentCaseReviewView.jsx`; `src/components/teacher/caseReview/CasePrintView.jsx`
- Made-up data: Oakley Garza
- [Picture](pictures/25-computer-dates.png)

**26. Case review → DOL vs instruction**

- View and width: both; 1366
- What it does: "Supports recorded by the Student Support Evidence system are on the Support evidence tab." The tab is called "Supports".
- A visitor would think: "There is no such tab."
- Embarrassing in a demo: **no**
- File: `src/components/teacher/caseReview/CaseDolTab.jsx:49`
- Made-up data: Oakley Garza
- [Picture](pictures/26-support-evidence-tab.png)

**27. Case review → Work-pattern signals, a student with none**

- View and width: both; 1366
- What it does: "Work-pattern signals (0)", then six dense bullets of what the records cannot show, to explain an empty list.
- A visitor would think: "All this to say there is nothing?"
- Embarrassing in a demo: **no**
- File: `src/components/teacher/caseReview/CaseSignalsTab.jsx:155`
- Made-up data: Oakley Garza
- [Picture](pictures/27-signals-empty.png)

**28. Case review → Timeline, a whole marking period**

- View and width: both; 1366, 390
- What it does: 59 closed bars that say only a date and "1 event". What happened is hidden until each is opened, or "Expand every day" is found.
- A visitor would think: "I can see that something happened on 59 days, and not what."
- Embarrassing in a demo: **yes**
- File: `src/components/teacher/caseReview/CaseTimelineTab.jsx:50`
- Made-up data: Oakley Garza
- [Picture](pictures/28-timeline-closed.png)

**29. Case review → Grades → press a lesson**

- View and width: both; 1366
- What it does: A column headed TYPE that says "freeResponse" on every line (listed for other screens, not for this one).
- A visitor would think: "A program word in a file meant for a parent meeting."
- Embarrassing in a demo: **yes**
- File: `src/components/teacher/caseReview/CaseQuestionsTab.jsx:95`
- Made-up data: Oakley Garza
- [Picture](pictures/29-type-freeResponse.png)

**30. Case review → Skills**

- View and width: both; 1366
- What it does: It opens with "persistent errors when ≥ 2 questions and ≥ 40% end not correct; improvement after retries when ≥ 2 and ≥ 30% are corrected later", then "(teacher-reviewable; not a TEA claim)".
- A visitor would think: "I came for the student's skills and got the rules of the software."
- Embarrassing in a demo: **yes**
- File: `src/components/teacher/caseReview/CaseSkillsTab.jsx:50`
- Made-up data: Oakley Garza
- [Picture](pictures/30-skill-rules.png)

**31. Case review, any tab**

- View and width: both; 390
- What it does: The heading, three buttons and fourteen tabs on five lines stay at the top of every tab. What was asked for starts half way down the screen (413 of 844).
- A visitor would think: "Not made for a phone."
- Embarrassing in a demo: **yes**
- File: `src/components/teacher/caseReview/caseReview.css`
- Made-up data: Oakley Garza
- [Picture](pictures/31-tabs-fill-half.png)

### TEKS and Mastery

**32. Mastery → Item Analysis, with one class chosen in the top bar**

- View and width: both; 1366
- What it does: The first lines are a lesson given to no class. All of the school's lessons are listed, not the class's: 474 lines, 240 of them "0%" and "Not enough data"; the page is 35,620 pixels long.
- A visitor would think: "I chose Period 3. Why is Algebra I here, and why is everything 0%?"
- Embarrassing in a demo: **yes**
- File: `src/TexasStandardsDashboard.jsx:176 to 179 (all assignments are passed, not the class's)`
- Made-up data: Algebra II, Period 3
- [Picture](pictures/32-other-classes-items.png)

**33. Mastery → Student Matrix**

- View and width: both; 1366
- What it does: Only two standards have results, and the second is cut in half at the table's edge ("71%" shows as "7"). The space beside it goes to a panel about one student. Nothing says the table slides. (Row 446 is the phone).
- A visitor would think: "It cannot fit two columns on a laptop." It is the first thing on the standards page.
- Embarrassing in a demo: **yes**
- File: `src/TexasStandardsDashboard.jsx`
- Made-up data: Algebra II, Period 3
- [Picture](pictures/33-second-standard-cut.png)

**34. Mastery → Student Matrix, press a name low in the list**

- View and width: both; 1366, 390
- What it does: The line turns blue and nothing else is seen to happen. The panel for that student is out of view: 663 pixels up in the new view, 1,225 in Classic; on a phone it is below the table.
- A visitor would think: "Pressing a name does nothing."
- Embarrassing in a demo: **yes**
- File: `src/TexasStandardsDashboard.jsx`
- Made-up data: Reese Sato
- [Picture](pictures/34-pressing-a-name.png)

**35. Mastery → CCMR Readiness, a class with no exam-style work**

- View and width: both; 1366
- What it does: "…no conclusion should be drawn from their absence from the lists above." There are no lists above.
- A visitor would think: "What lists?"
- Embarrassing in a demo: **no**
- File: `src/platform/teacher/ccmrReadiness.js:207`
- Made-up data: Algebra II, Period 3
- [Picture](pictures/35-lists-above.png)

**36. Grading → Mastery**

- View and width: new; 390
- What it does: The tab the visitor is on is off the screen: the strip shows "M". It does not slide to the chosen tab.
- A visitor would think: "Where am I?"
- Embarrassing in a demo: **no**
- File: `src/components/teacher/next/TeacherTopBar.jsx:85`
- Made-up data: whole school
- [Picture](pictures/36-chosen-tab-off-screen.png)

### Two more

**37. Gradebook, a class with no lessons yet (the real app on the emulators)**

- View and width: new; 1366
- What it does: "Choose an assignment…" opens to nothing, and no sentence says that the class has no lessons or where to make one.
- A visitor would think: "I am stuck on the first page." This is every new teacher's gradebook.
- Embarrassing in a demo: **yes**
- File: `src/components/teacher/GradebookAssignmentBar.jsx`
- Made-up data: Algebra I, Period 1, made-up
- [Picture](pictures/37-no-lessons-no-word.png)

**38. Case review → Print & export → Print / Save PDF**

- View and width: both; paper
- What it does: Ten pages. Pages 2 to 10 carry no student's name, no page number and no title.
- A visitor would think: "If page 6 is dropped in the hallway, nobody knows whose it is." It is a file for a formal meeting.
- Embarrassing in a demo: **yes**
- File: `src/components/teacher/caseReview/CasePrintView.jsx`; `src/components/teacher/caseReview/caseReview.css:204`
- Made-up data: Oakley Garza
- [Picture](pictures/38-printed-pages-without-a-name.png)

## Already listed, but worse than the list says

- **Row 108.** The disagreement is inside the teacher's own screens too. Home says "Not started", in red, for 22 students; press one and the panel says "In progress · 1/6 answered · 17%" for the lesson in session. Both views.
- **Row 568.** On that panel the student's own name is centred over details that start at the left, in both views and at both widths.
- **Row 333.** "Why was this marked wrong?" on a right answer is still there.
- **The centred and left-hand titles (P17).** "Gradebook and Evidence" moves on one page of the new view: centred, then left once a class table shows, then centred again for a student.

## Seen and not counted

- My Math Path, Practice History, shows a green "0% ✓". The test school's records hold no score, so this is most likely the stand-in and not the app. Worth one look on real records.
- "Completed on: —" throughout the case review: the test school does not date most answers.
- An empty press of "Sign in" gives its message late here (over half a second); not looked into.
- Dark theme: sign-in, Gradebook and Mastery were looked at, at both widths. Nothing new.

## Not reached

- Google sign-in (its script is outside), a wrong student PIN, a student's first sign-in to the end, an administrator, a coordinator's own account (there is none).
- **Not every control was pressed.** Left alone: opening and closing sections, giving extra time or attempts, applying or restoring a zero, changing a grade, awarding points, moving lessons between marking periods, Mark uploaded. "Teach This Lesson" stays grey until a lesson is chosen; it was not started.
- The four Mastery downloads and the six case-review downloads were not opened. No gradebook file was imported into the case review.
- The printed case review was made with the browser's own PDF writer; the print window itself, which can add a header of its own, was not seen. No other page was printed.
- Mastery has no Goals view on `main`. Class page, To review, Tests, Readiness, TEAMS, Families, Plan and Setup are outside this job.
- Home and Case review in the dark theme; case-review tabs other than Summary, Grades, Timeline and What needs attention at 390, and in Classic.
- Slow answers: only sign-in was slowed. The page says "Finishing sign in…" and nothing else (row 365).
- Firefox, Safari, a real phone, a screen reader.
