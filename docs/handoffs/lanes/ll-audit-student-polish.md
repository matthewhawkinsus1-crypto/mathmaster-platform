# Audit of claude/lane-polish-student-screens

The audit lane for the student polish patches. It builds nothing and fixes nothing. Newest verdict on top.

## Verdicts

None yet: no batch has been sent.

## Status, 2026-12-23

- The rig is running and proved: 13 of 13 checks, Chromium 159, on main `e9327740ce0d4e8ab2805dd6f0a304740c2a7eb0`. The demo school is served on it too. Nothing outside answered.
- Read on that main as a student: Home, a lesson (Classwork 1), Practice, My Math Path, Grades, Assignments, My Rewards, Tests & Exams, at 1366 by 768 and 390 by 844. No screen scrolled sideways and no page threw an error.
- The demo school has no stand-in for some server functions. The red "teacher harness" text on Tests & Exams, and failures to send answers, come from that and are not rows below.
- Not looked at: the new student view (its build switch is off), an open Test, answering and submitting, dark mode, large text, Firefox and Safari.

## Polish notes

Seen on main `e9327740c`, in the demo school (`fullClass=1&demo=1&questions=real`), as the made-up student Oakley Garza.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Lesson on a phone, Home, Continue, Classwork 1 | The bottom of the fraction 6/8 in the task touches the Vocabulary button, and its foot is cut. [Picture](ll-audit-student-polish-pictures/phone-fraction-touches-vocabulary.png) | yes | student, visitor | the task panel: `src/components/student/MobileViewportContainer.jsx:533` (the rule that does it was not traced) | Systems of Equations, Lesson 3 |
| Lesson on a laptop, any typed answer | The blue glow round the answer box is missing on the left and top, because the box around it cuts it off | no | student | `src/MathInput.jsx:881` (that box has overflow hidden) | the same |
| My Math Path, laptop | In the "This week" box and the session cards, titles and sentences are centred while the labels above them are at the left; "Your path" below is all at the left | yes | student, visitor | `src/components/student/WeeklyPathGoalPanel.jsx`; centring comes from `src/index.css:82`. The new student view has a like row | the same school |
| My Math Path, phone | The page title sits hard against the blue bar, the buttons are pushed to the right in two rows, and the five tabs take two more rows, so the week starts half way down | yes | student, visitor | not looked up | the same school |
| My Math Path, "This week" | "0 of 4 done", "Finish 4 more sessions" and "0 of 4 weekly sessions done — 4 to go" say one thing three times; "Practising" is the British spelling | no | student | `src/components/student/WeeklyPathGoalPanel.jsx:438` | the same school |
| My Math Path, the skill cards | "Transformations of exponential and logarithmic graphs" says Start in session 1 and COMING SOON, "Practice for this skill is being prepared", lower on the same page. The demo's empty question bank probably causes it; not checked on a filled bank | yes | student, visitor | `src/platform/path/pathMap.js:200` | the same school |
| Grades | "What changed" and "Ways to raise your grade" are two boxes that touch, one title bold and one not. Already noted for the new student view; today's view has it too | yes | student, visitor | `src/components/student/WhatChangedList.jsx:65`, `src/components/student/StudentGradeCenter.jsx:226` | the same school |
| Grades, foot of the page | "Past Marking Periods" is centred while every other heading is at the left | no | student | `src/components/student/StudentGradeCenter.jsx:664` | the same school |
| Tests & Exams | The page title is at the left; "My Course Tests" and "College & Career Practice Tests" under it are centred, and the row of buttons starts further left than the title | yes | student, visitor | `src/components/assessment/StudentSecureExamDashboard.jsx:145` | the same school, no tests given |
| My Rewards, phone | The page has a different header from Grades and Assignments: the title is in a card above the buttons, and the student's name is said twice | no | student | not looked up | the same school |
