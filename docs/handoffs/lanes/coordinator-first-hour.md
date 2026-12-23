# Lane: a visiting coordinator's first hour

Branch `claude/lane-coordinator-first-hour`, from `main` at `5f52032a5`. Reports to the lanes lead. Newest first. Findings only: no product code was changed.

## 23 December 2026: the second pass

**Result: nine more findings (32 to 40), and all of the first ten are still there in the preview school.** One is softer there. The secure Test and Live Challenge are the two best things to show a visitor, and the demo school can show neither.

### The first ten again, in the preview school

The lanes lead said this school has 27 finished lessons. **It has 13 lessons, and not all of them are finished.** The evidence lane's correction, passed on by the lanes lead: the "23" people quote is 23 of 30 students who finished one lesson, not 23 lessons.

| Rank | In the preview school |
| --- | --- |
| 1. No door for a coordinator | **Softer.** Its first page says it is a made-up school and offers a teacher and a student. Still nothing for a coordinator, and no school's name |
| 2. Find knows nothing | The same six words fail in today's view |
| 3. One student, two answers | The same. "Masters", "High" beside "0 of 12" |
| 4. Standards page opens on the wrong course | The same: Algebra I, 51 students. The new view's buttons are tidy, and "Active Texas course registry" now says "Course" |
| 5. Texas only, unsaid | The same |
| 6. Pressing a lesson in the Library | The same in both views: the list of 13, and nothing opens |
| 7. "0 working, 30 not signed in" | The same, while Home says 22 of 30 |
| 8. My Math Path refuses to start | The same, in today's student view and the new one |
| 9. The trace shows another standard | The same: A.1A in the box, A2.4F underneath |
| 10. How students get in | The same: four "none yet" |

More finished work does not cure ranks 3, 4 or 11: "Never asked of this class" and "Not placed" for all 51 students are still there. So are "0.8" tries (rank 16), "On Track" at zero (rank 13) and the test tool's red text (rank 12). In the new view the Library no longer opens with the Repair Center box (rank 21); a small button is left.

### What I finished this time

- **A question, start to finish.** 4x + 7 = 31 on the balance. The board tipped when I moved one side only, then let me put it right. "Correct!", "See why it works", and the way on. In the preview school the teacher then sees both steps in order. In my copy of `main` that part was missing; the two copies' demo files differ, and I did not find out whether that is the reason.
- **Create & Assign, to the end.** One press after the review, and the lesson was on the student's Home.
- **A secure Test**, from the Review to the Retest, on the emulator with the real server code. A student may skip and come back, is told which questions are blank before submitting, and can reload without losing an answer. The teacher releases the scores. A Retest can only raise a grade, up to 70%. The repository's own check passed all 81 of its points.
- **A Live Challenge**, five rounds, six players, projector and student screens, on the emulator with the real server code. A worked solution after the round, invented player names, and nobody shown as last. The worked solution I read was right: −12. The check reported four faults, all one font file refused because of how I had linked my copy; I count none against the product.

### The first ten minutes in the new views

**New teacher view, laptop:** calmer. Eight places, clean Home, tidy standards page. **On the phone:** the pages I opened (Home, Mastery, Readiness, Class, Library) fit without sliding sideways. Library is under "More", then "Plan".

**New student view, laptop:** the best first screen in the product. What to do next, what is due, my grade, how to raise it. **On the phone:** the same, but the pop-up "Warm-Up is active" lies over the student's grade, and on Grades a second one, "You have 2 new Late Passes", joins it (row 19).

**Today's views on the phone:** the teacher's Home is 12,864 pixels tall, about 15 screens, and the first screen is mostly title. The student's pop-up covers the menu (row 19).

### The new findings

| No. | Screen, and how I got there | The words, and what I saw | Kind | Why a coordinator stops | Already a row? | Picture | File |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 32 | A student finishes one question right; the teacher opens that answer | The board caught a one-sided move while the student worked: "Balance not restored". The teacher sees two correct steps and nothing about the slip. | dead end | The mistake is what I would want my teachers to see. | **NEW** as a row (the demo school's own notes say it) | [picture](coordinator-first-hour/26-teacher-sees-steps.jpg) | `src/components/teacher/ResponseInspectorFieldView.jsx:224` |
| 33 | The same screen, a correct answer | "Why was this marked wrong?", "Recorded grader response (legacy)", "responses recorded by the historical grader", and the lesson's database id. | confusing word | It was marked right. | Row 333, and the lanes lead's page | [picture](coordinator-first-hour/26-teacher-sees-steps.jpg) | `src/components/teacher/StudentResponseInspector.jsx:45`, `:50` |
| 34 | TEKS & Mastery beside the new view's Class grid, one student | Mastery: "Meets", confidence "High". Class grid, the lesson most of that rests on: a red 26. The grade counts what was left blank, the mastery does not, and neither screen says so. | confusing word | Which one do I believe? | **NEW** | [picture](coordinator-first-hour/30-preview-class-grid.jpg) | not looked up |
| 35 | Administration, Manage roster | Each student has "Move to", "Remove from class" and "Deactivate". No search, no "add a student", no file. "Add a teacher under Sign-in access" names a tab that is called "Accounts & sign-in". | dead end | Confirms rank 10: I still did not find how a school's students get in. | **NEW** | [picture](coordinator-first-hour/28-manage-roster.jpg) | `src/app/teacher/administrationView.jsx` (the tab) |
| 36 | Right after Create & Assign | "MathMaster assignment published; Classroom needs a mapping" above "Published". The lesson did reach the student's Home at once, but the student's "What changed" list does not name it. | confusing word | It worked, and it reads as a fault. | Rows 115 and 194. **NEW**: "What changed" | [picture](coordinator-first-hour/27-just-assigned.jpg) | `src/app/teacher/workspaceAssignmentActions.js:642` |
| 37 | Live Challenge, a student after round 1, six players | "You tied for 1st of 4" in large type, "of 4 this round" in small. Four had answered; six were playing. | confusing word | Small, but a student will ask. | **NEW** | [picture](coordinator-first-hour/35-live-challenge-student.jpg) | not looked up |
| 38 | Live Challenge, the projector | Two unexplained marks beside the question, "6.2A" and "4", on a function composition question in an Algebra I game. The question may come from the test's own setup; I did not trace it. | confusing word | If 6.2A is a grade 6 standard, it is the wrong one. | **NEW**, not confirmed | [picture](coordinator-first-hour/34-live-challenge-round.jpg) | not looked up |
| 39 | Preview school, Home | It opens on Algebra I, Period 1: "0 working", "12 not started". The class with 22 at work is one press away. Three classes read "Now" for one teacher. | empty screen | The first thing I see is a class doing nothing. | **NEW** (demo data) | [picture](coordinator-first-hour/29-preview-new-teacher-home.jpg) | demo school's own data; file not looked up |
| 40 | Preview school, Class grid, Algebra II | Its columns include "One-Step Equations" and "Variables on Both Sides", which are Algebra I lessons. | untrue | A mathematics person sees that in a second. | **NEW** (demo data) | [picture](coordinator-first-hour/30-preview-class-grid.jpg) | demo school's own data; file not looked up |

More pictures: [the one-sided move](coordinator-first-hour/25-one-sided-move.jpg), [the new student Home](coordinator-first-hour/31-preview-new-student-home.jpg), [and on a phone](coordinator-first-hour/32-preview-new-student-phone.jpg), [the standards page in the preview school](coordinator-first-hour/33-preview-standards.jpg), [a Test before submitting](coordinator-first-hour/36-test-before-submitting.jpg).

### Which copies, and what was blocked

- **`main`:** the same copy as in the first pass (below).
- **Preview:** `claude/preview-new-student-view` at `adf44521d`, whole, nothing laid over it, built with its own `--new-student-view`. It is not `main` plus a switch: it has 23 commits `main` does not, and lacks 38 of `main`'s.
- **Test and Live Challenge:** the repository's own drivers (`testCycleLifecycleQa.mjs`, `liveChallengeShellQa.mjs`, the "classic" game), Firestore emulator, screens and functions of `main`. They show the Test and game screens by themselves, without the menus around them.
- **Outside requests:** every page was opened behind a block and log of non-local requests; none was attempted; websockets were not covered in the first pass. The first pass's block was proved only afterwards. The second pass used the block from `claude/lane-safari-firefox-walk`, proved first, websockets included.

### Still not done

- **Live Challenge** was played by a script with six made-up players, not by hand. Sound was not heard. Solver Race and the other games were not played.
- **The Test's own questions** were the check's placeholders ("compute 78 + 78"), so I can say nothing about the mathematics of a real Test.
- **In "Manage roster"** I moved and removed nobody.
- **Most Math Tools,** the dark theme, a tablet, and a real sign-in were not looked at.
- **Beyond the first ten minutes,** the new views were not walked.

## 23 December 2026: the walk is done

**Result: 31 findings, ranked. 12 are new** (ranks 5, 6, 7, 9, 16, 17, 18, 19, 20, 22, 23, 28); some others add something new to a row that exists. The visit would most likely end at one of the first five.

**No coordinator's view exists.** A visitor can be a teacher or a student. An administrator's screen exists, but only by adding a word to the address. A coordinator is shown one teacher's four classes.

## What a coordinator would say in the car on the way home

"The mathematics is the real thing. I opened a system of equations as a student, and it asked me which variable I wanted to eliminate, then took me through it one step at a time. It has three planes you can turn. It says a hint never lowers a grade. I could look at a lesson as a student sees it, once I found where that was hidden. Whoever made this has taught.

"They are honest, too. The standards page says its estimates are not official STAAR scores. The gradebook says unanswered questions are 'missing evidence, not wrong evidence'. I liked that.

"But I went to see my schools, and there were no schools. I got one teacher's day. Nobody had told me that was what I would see.

"Then I asked whether I could trust the numbers. One page said a student had mastered the course. Another said it knew nothing about the same student. One panel said 22 students were working, and the same panel, opened from another page, said none. After that I stopped reading numbers.

"I wanted to read a lesson. I pressed its title, and it put me on a different page without the lesson. I tried the practice that adapts to each child, and it refused to start.

"I looked for help, for privacy and for a person to write to. I found none of them. I still do not know how my students get in, what a teacher does in a normal week, or which courses I can have. If I worked in another state, I would not know whether it is for me at all.

"I would go back, if somebody sat beside me. I would not send the link to my teachers yet."

### The five things that most need to be true before a visit

1. **The visitor knows what they are looking at.** One sentence on the first screen: this is one teacher's classes at a made-up school, and the view across schools is still to come. (Rank 1)
2. **One student has one answer.** TEKS & Mastery, Analytics, Students and Demand & Complexity agree, and the lesson panel agrees with Home. (Ranks 3, 7, 11)
3. **Everything we invite them to press works.** A lesson opens when pressed. A My Math Path session starts. No red text from our test tools. (Ranks 6, 8, 12)
4. **There is a way to ask, and a privacy page.** (Rank 2)
5. **Three plain answers are written down:** how students get in, what a teacher's week takes, and which courses and states are covered. (Ranks 5, 10, 15, 19)

## The ranked list

Ranked by how early in the hour it is met and whether it would end the visit. "Row" means a row of `polish-walk.md` on `claude/lane-polish-walk`; "the lanes lead's page" is `polish-from-lanes-lead.md` on `claude/lanes-lead`; "finding" is one of the 58 of the teacher's first hour.

### The first ten, each with a cure

| Rank | Screen, and how I got there | The words, and what I saw | Kind | Why a coordinator stops | Already a row? | Cure | Picture | File |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Sign-in, then everywhere | "I'm a student", "I'm a teacher". No door for a coordinator. Inside, no teacher's screen lists other teachers or schools; the five screens I searched for a school's or district's name do not have one. | dead end | I came to see my schools. The product shows me one teacher's four classes. | Row 217 (no coordinator's view). New: no school's name | Until "District view" is built, say on the first screen: "You are looking at one teacher's classes at a made-up school" | [picture](coordinator-first-hour/01-sign-in.jpg) | `src/LoginScreen.jsx` |
| 2 | Any screen, the Find box (today's view), and the menu | "help", "privacy", "coordinator", "standards" and "export" each answer "Nothing matches that. Try a surname, a class name, or a TEKS code such as A.5C." No help, contact, privacy or terms link. | dead end | My first three questions have no answer, and nobody to ask. | Rows 17 and 18. New: "standards" and "export" fail too (the new view does find "standards") | A Help and a Privacy link on sign-in and in the menu; Find knows every menu name and its everyday words | [picture](coordinator-first-hour/02-first-screen.jpg) | not looked up |
| 3 | TEKS & Mastery (Algebra II), beside Analytics, Students and one student's page | For the same student: "Masters", confidence "High" on one; "0 of 12 pieces of classifying evidence", "No evidence yet" and "Establishing Baseline" on the others. | untrue | I asked "can I trust the numbers?" and the product answered no. | Row 37 | Decision 69 (B) or choice B of the evidence design, before any visit | [picture](coordinator-first-hour/11-one-student.jpg) | `src/masteryEngine.js`, `collectStudentEvidence` |
| 4 | TEKS & Mastery, first look | Opens on Algebra I with all 51 students, 34 of them in Algebra II. Row after row says "Insufficient". Grey, unstyled buttons above. | empty screen | This is the page I came for, and it looks as if nothing was learned. | Row 4 | Open on the course and class in session; list only students in that course | [picture](coordinator-first-hour/05-teks-opens.jpg) | `src/TexasStandardsDashboard.jsx:155` |
| 5 | TEKS & Mastery, all six tabs; Find "common core" | Only Texas standards. Nothing says whether another state's can be used. A search of `src/` and `functions/` for "Common Core" and "CCSS" finds none. | dead end | A coordinator from another state stops here. It would end their visit. | **NEW** | Say it plainly: "Texas standards today", and have an answer ready about other states | [picture](coordinator-first-hour/07-trace-shows-another-standard.jpg) | `functions/shared/texasStandards.mjs` |
| 6 | Library, press a lesson's title | I land on Assignments, at the top of the list of all six. The lesson does not open, is not marked, and nothing is said. The way to see it (Assignments, ⋮, "View as Student") is on another page, in a menu of 16. | dead end | I wanted to read the mathematics. I pressed the lesson and lost it. | **NEW**. (Row 27 is the "Assign to class" button; row 32 the menu) | Pressing a lesson opens it as a student sees it | [picture](coordinator-first-hour/04-library-lesson-pressed.jpg) | `src/AssignmentLibraryBase.jsx:377`, `:400` |
| 7 | Assignments, press the lesson in session | "0 working now", "30 not signed in". Home at the same moment: "22 of 30 present students working". The same panel opened from Home says 22 and 8. Still wrong after 18 seconds. | untrue | Two answers about one room, a minute apart. | **NEW** | Read who is working whenever this panel is open, or leave the four boxes out | [picture](coordinator-first-hour/09-nobody-working.jpg) | `src/app/teacher/useTeacherPresence.js:12` (reads only while the live grid is on screen); `src/components/teacher/AssignmentHub.jsx:425` |
| 8 | My Math Path (student) and Path Simulator, "Start session 1 of 4" | "does not have enough published course practice to start a full session". The Simulator adds "The secure Path bank is empty. Initialize it in Administration". | dead end | The part that adapts to each child is the part I cannot see working. | Row 26. The empty bank is the demo's; the refusal and the words are the product's | Put practice questions in the demo school; never recommend a session that cannot start | [picture](coordinator-first-hour/15-path-refused.jpg) | not looked up |
| 9 | TEKS & Mastery, TEKS Pathway, "Trace a TEKS vertically" | The box says **A.1A**. The cards under it trace **A2.4F**, "Solve quadratic and square root equations", as the "current instructional target" of Algebra I. After I choose a standard it is right, and good. | untrue | A standards person checks exactly this, and the first thing shown is wrong. | **NEW** | Start on the standard the box shows | [picture](coordinator-first-hour/07-trace-shows-another-standard.jpg) | `src/TexasStandardsDashboard.jsx:156` starts on an Algebra II code while `:155` starts on Algebra I |
| 10 | "How do we get our students in?": Student Access; Google Classroom; Administration | Teacher: join codes "none yet" four times, about 10,000 pixels of names. Google Classroom: "Not connected", steps 1 and 8. Administration, which a visitor is not shown: one student at a time. No screen explains the whole way in. | dead end | I have thousands of students. I saw a form for one. | Row 157 (the page's look). **NEW**: no answer to the question | One short page, "Getting your students in": who does it, from what file, how long | [picture](coordinator-first-hour/13-student-access.jpg) | `src/SignInAccess.jsx` |

### The rest

| Rank | Screen, and how I got there | The words, and what I saw | Kind | Why a coordinator stops | Already a row? | Picture | File |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 11 | TEKS & Mastery, Demand & Complexity | "Never asked of this class" for every depth (seen with Algebra I, all classes). Item Analysis lists questions at DOK 1, 2 and 3 that up to 30 students answered (seen with Algebra II). | untrue | Rigor is my job. This says there is none. | Same cause as row 37; listed on the lanes lead's page (from coordinator-reports-design) | [picture](coordinator-first-hour/06-demand-and-complexity.jpg) | `src/TexasStandardsDashboard.jsx:491` |
| 12 | Secure Exams; Parent Contacts, "Message a family"; Google Classroom, "Connection Check"; a student's Tests & Exams; Live Challenge, "Try it yourself first" | Four screens say "The teacher harness has no fake for the callable…". The fifth: "The dry run could not be started." | dead end | Red program text, or a refusal, on five buttons I was invited to press. | Row 344 (the Tests page). **NEW**: the other four | [picture](coordinator-first-hour/17-secure-exams.jpg) | `tests/browser/teacherWorkflow/fakeFunctions.js` (demo only) |
| 13 | Weekly Path, a class | "On Track" beside 0 sessions and 0%, for all 30 students. | untrue | A good word beside a zero. | Row 196 | [picture](coordinator-first-hour/21-weekly-path.jpg) | `src/platform/profile/studentLearningProfile.js:435` |
| 14 | Demo Experience, "Start Guided Presentation" | "Start with a real synthetic teacher identity"; "14 Live JSON assignments"; "1 students". | confusing word | This is the tour, and it speaks to engineers. It is the last item under Explore. | Row 143; P35 on the lanes lead's page | [picture](coordinator-first-hour/14-demo-experience.jpg) | `src/components/demo/DemoExperience.jsx` |
| 15 | "What does it cost my teachers in time?": Create and Assign | A plan to fill in, then "Copy Complete AI Build Request", "paste or upload a finished assignment from ChatGPT, Claude, or Gemini", "drag a .json file here". No screen says what a normal week takes. | confusing word | I read it as: teachers must build lessons with a chatbot. | Rows 136 and 137 (the words). **NEW**: nothing says what a week takes | [picture](coordinator-first-hour/19-create-and-assign.jpg) | `src/AssignmentIntakeBase.jsx` |
| 16 | TEKS & Mastery, Item Analysis, Algebra I | Average attempts "0.8" and "0.75". Nobody can answer in fewer than one try. Students who began but did not submit are counted as responses with 0 tries, which also pulls the percentages down ("80%" where all 8 who submitted were right). | untrue | One impossible number makes me doubt the column. | **NEW** | [picture](coordinator-first-hour/08-average-attempts-below-one.jpg) | `src/masteryEngine.js:405` to `:416` |
| 17 | A student's Grades | "2 graded" when one of the two is "In progress" and due tomorrow. The unfinished one counts at 29%, so a student with 100% on finished work reads 73%. | untrue | A parent would call me about this. | **NEW** | [picture](coordinator-first-hour/16-student-grade.jpg) | `src/platform/student/studentGradeCenterModel.js:331` |
| 18 | TEKS & Mastery, the three CSV files | Student ID and "Period 3" only: no student's name, teacher, school or class name. Two classes here meet in Period 3, so they cannot be told apart. The fourth file is program text ("Full JSON"). | dead end | I would take these to my desk. I could not combine two teachers. | **NEW**. ("Full JSON" is row 4) | [picture](coordinator-first-hour/06-demand-and-complexity.jpg) | `src/TexasStandardsDashboard.jsx:235`, `:269` |
| 19 | TEKS Pathway; Class & Bell Schedule | Geometry and Precalculus: "planned registry". Grades 6 to 8 are "loaded", but a class can only be Algebra I or Algebra II. | confusing word | I cover grades 6 to 12. Which courses can I have? No screen says. | **NEW** | [picture](coordinator-first-hour/07-trace-shows-another-standard.jpg) | `src/platform/rigor/courseProfiles.js:18`; `src/TexasStandardsDashboard.jsx:561` |
| 20 | Find, "report" | The only answers are two grade 6 standards about credit reports. | dead end | I asked for reports. | **NEW** (row 17 is "help") | [picture](coordinator-first-hour/12-find-report.jpg) | not looked up |
| 21 | Library, first look | "Library Repair Center" and "AI repair uploads" above six lessons. Each lesson says "Content V1" and "onTime". No standard, no length, no level. | confusing word | Lessons that need repair, and only six of them. | Rows 43 and 11. New: with six lessons, nothing says this is a sample | [picture](coordinator-first-hour/03-library.jpg) | `src/AssignmentLibrary.jsx:107` |
| 22 | Discipline Tracker; Grade Export | "the district's Campus Violation Tracker form"; "Final grades as Frontline TEAMS files". | confusing word | Whose form? We do not use TEAMS. Is this built for somebody else? | **NEW** as a visitor's question (row 163 is a district with them off) | [picture](coordinator-first-hour/24-discipline-tracker.jpg) | not looked up |
| 23 | Action Center | "No open actions match these filters." I had set no filter. Home says 9 students "need a look". | empty screen | Nothing to do, or did I do something wrong? | **NEW** | [picture](coordinator-first-hour/18-action-center.jpg) | `src/components/teacher/TeacherActionCenter.jsx` |
| 24 | Analytics | Three dashes, "n=0 evidence-qualified", and 51 students "Not placed". | empty screen | A readiness page with no readiness. | Row 154; cause, row 37 | [picture](coordinator-first-hour/10-analytics.jpg) | `src/components/analytics/TeacherAnalyticsDashboard.jsx:66` |
| 25 | A student's question, Warm-Up open | The Warm-Up band covers Previous and Next, the tool bar covers the work, and the three planes are cut off at the bottom. | dead end | The best thing here does not fit the laptop. | Rows 1, 5, 6 and 19 | [picture](coordinator-first-hour/20-student-question.jpg) | rows 5 and 6 give the files |
| 26 | Home | "class average 100%" beside "9 need a look" and 8 not started. | untrue | Nobody's class average is 100%. | Row 93 | none | `src/components/teacher/LiveClassMonitor.jsx:1173` |
| 27 | Curriculum Pacing | "2026-27 district calendar is active". The visitor's district gave no calendar. | untrue | Whose calendar? | Row 334 | none | `src/components/teacher/PacingControls.jsx:223` |
| 28 | Student Access | "NO PIN YET" for all 51 students, many with finished work. | untrue | How did they do the work? | **NEW** (demo data) | [picture](coordinator-first-hour/13-student-access.jpg) | demo school's own data; file not looked up |
| 29 | Assignments, press the main demo lesson, lower down | Recovery "not ready" for all four questions: "not a kind of question any certified Recovery family can recognize yet". | confusing word | The lesson chosen to show me is the one that cannot be made up. | Row 91 | none | not looked up |
| 30 | New teacher view: Class grid; the five TEAMS tabs | "Choose a class in the top bar." and nothing else; "not linked to TEAMS yet" for each class on four tabs. | empty screen | Five near-empty pages in a row. | TEAMS: finding 38 of the teacher's first hour, seen there with no classes. **NEW**: Class grid; TEAMS with four classes | [picture](coordinator-first-hour/23-new-view-home.jpg) | not looked up |
| 31 | Administration (only with a word added to the address) | Opens on "Failures, last 14 days" and "Run migration"; "Create class" is 3,384 pixels down; a tab offers "Pre-production reset". | confusing word | Kept for last because a visitor is not shown it. The nearest thing to a district's view is a repair room. | Row 161; finding 43 of the teacher's first hour | [picture](coordinator-first-hour/22-administration.jpg) | `src/app/teacher/administrationView.jsx` |

## The hour, minute by minute

A script pressed the buttons, so **the minutes are my estimate of a person's pace, not a measurement**. The order is the order I walked in, tidied where screens were opened side by side.

| Minute | Where | What I expected | What I got |
| --- | --- | --- | --- |
| 0 | Sign-in | A door for me | Student or teacher. I chose teacher |
| 1 | Home | My schools, or a tour | A class in progress: timers and buttons that close a class's work |
| 4 | Find: "coordinator", "help", "standards", "report" | A way in | Nothing, nothing, nothing, credit reports |
| 6 | TEKS & Mastery | How students are doing | Algebra I, and a wall of "Insufficient" |
| 9 | Algebra II, by hand | The same | Much better: real percentages and levels |
| 11 | Demand & Complexity | Rigor | "Never asked of this class" |
| 13 | Item Analysis | Which questions were hard | Useful, until "0.8" tries |
| 15 | TEKS Pathway | How standards build | A.1A in the box, A2.4F underneath. After choosing A.5C: right, and helpful |
| 18 | Analytics, then one student | The same story | "0 of 12", "No evidence yet" |
| 21 | Library | To read a lesson | Pressed one, and landed on another page |
| 24 | Assignments, the lesson's panel | The class at work | "30 not signed in" |
| 26 | "View as Student" | The student's screen | The best minutes of the hour |
| 32 | A student's own pages | Work, grades, practice | Clear; then "2 graded", and My Math Path refused |
| 38 | Assigning a lesson | A class, a date, done | It is that, after a red box and a long review |
| 42 | Create and Assign | Ready lessons | A request to give to an AI |
| 45 | Student Access, Google Classroom | How we bring students in | "none yet", "Not connected" |
| 49 | Secure Exams, Live Challenge, Message a family | A try | Red program text; a dry run that would not start |
| 53 | Demo Experience | The tour I wanted at minute 1 | "Synthetic", "JSON" |
| 56 | The new teacher view | More of the same | Calmer, and far fewer menu entries; the same pages underneath |
| 60 | The door | | No one to write to |

## What I liked

- A student's question goes step by step, and the student makes the choices.
- "Hints never lower your grade. Your teacher can see you used one."
- "View as Student" is safe and says so.
- The registry of standards holds the wording of each one, with readiness and supporting marks for Algebra I. I did not compare it with the state's own document.
- Item Analysis for a finished lesson: 30 students, question by question, with depth of knowledge.
- The new teacher view: eight places in place of 23.

## How it was walked

- **Screens:** `main` at `5f52032a5`, built the production way, in Chromium at 1366 by 768, with the clock set to Tuesday 12 January 2027, 10:05 Central.
- **The school:** the demo school is not on `main`. Its files came from `claude/district-platform-phase2` at `f5ce6a633` into a scratch copy, with the one helper file they need (`committedWorkSteps.js`). No screen came from that branch.
- **It runs in the browser on made-up data, not on the emulators.** So real server answers, real sign-in and wrong passwords were not tested here.
- **Six lessons, not 23.** The demo school now keeps only its own six; one is finished. Ranks 4 and 21 are partly about that.
- Nothing live was opened, read or written.

## What I did not open or check

(As of the first pass. The second pass, above, did several of these.)

- **Every menu entry was opened once in both teacher views, but not every item inside each page.** Of the 16 items in a lesson's menu I pressed three (View as Student, Print / Answer Key, Edit Questions). Nothing was saved, sent, deleted or posted.
- **Assigning was taken to the review window and stopped.** "Create & Assign" was not pressed.
- **No question was finished as a student.** I made the first choice in one and opened its hint, and looked at the planes. The mathematics of the other questions was not checked.
- **Math Tools:** the bench was opened, showing one tool. The other tools were not opened.
- **Live Challenge** was not played. **Secure tests** were not taken.
- **Administration:** its five tabs were opened. "Manage roster" was not, nor was any button that changes something. So "one student at a time" (rank 10) is what the account form shows. Code for reading roster files exists (`functions/shared/rosterFile.mjs`); I did not look at who can use it.
- **Google Classroom** was never connected.
- **The new student view, a phone and the dark theme** were not looked at.
- Every row number was found by searching the two polish pages for the words on the screen. A match written in other words could have been missed.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| 1. Sign-in, then everywhere | "I'm a student", "I'm a teacher". No door for a coordinator. Inside, no teacher's screen lists other teachers or schools; the five screens I searched for a school's or district's name do not have one. Kind: dead end. Row 217 (no coordinator's view). New: no school's name | yes | visitor | `src/LoginScreen.jsx` | demo school |
| 2. Any screen, the Find box (today's view), and the menu | "help", "privacy", "coordinator", "standards" and "export" each answer "Nothing matches that. Try a surname, a class name, or a TEKS code such as A.5C." No help, contact, privacy or terms link. Kind: dead end. Rows 17 and 18. New: "standards" and "export" fail too (the new view does find "standards") | yes | visitor, teacher | not looked up | demo school |
| 3. TEKS & Mastery (Algebra II), beside Analytics, Students and one student's page | For the same student: "Masters", confidence "High" on one; "0 of 12 pieces of classifying evidence", "No evidence yet" and "Establishing Baseline" on the others. Kind: untrue. Row 37 | yes | teacher, visitor | `src/masteryEngine.js`, `collectStudentEvidence` | demo school |
| 4. TEKS & Mastery, first look | Opens on Algebra I with all 51 students, 34 of them in Algebra II. Row after row says "Insufficient". Grey, unstyled buttons above. Kind: empty screen. Row 4 | yes | teacher, visitor | `src/TexasStandardsDashboard.jsx:155` | demo school |
| 5. TEKS & Mastery, all six tabs; Find "common core" | Only Texas standards. Nothing says whether another state's can be used. A search of `src/` and `functions/` for "Common Core" and "CCSS" finds none. Kind: dead end. **NEW** | yes | visitor | `functions/shared/texasStandards.mjs` | none needed |
| 6. Library, press a lesson's title | I land on Assignments, at the top of the list of all six. The lesson does not open, is not marked, and nothing is said. The way to see it (Assignments, ⋮, "View as Student") is on another page, in a menu of 16. Kind: dead end. **NEW**. (Row 27 is the "Assign to class" button; row 32 the menu) | yes | visitor, teacher | `src/AssignmentLibraryBase.jsx:377`, `:400` | demo school |
| 7. Assignments, press the lesson in session | "0 working now", "30 not signed in". Home at the same moment: "22 of 30 present students working". The same panel opened from Home says 22 and 8. Still wrong after 18 seconds. Kind: untrue. **NEW** | yes | teacher, visitor | `src/app/teacher/useTeacherPresence.js:12` (reads only while the live grid is on screen); `src/components/teacher/AssignmentHub.jsx:425` | demo school |
| 8. My Math Path (student) and Path Simulator, "Start session 1 of 4" | "does not have enough published course practice to start a full session". The Simulator adds "The secure Path bank is empty. Initialize it in Administration". Kind: dead end. Row 26. The empty bank is the demo's; the refusal and the words are the product's | yes | visitor, teacher, student | not looked up | demo school, empty bank |
| 9. TEKS & Mastery, TEKS Pathway, "Trace a TEKS vertically" | The box says **A.1A**. The cards under it trace **A2.4F**, "Solve quadratic and square root equations", as the "current instructional target" of Algebra I. After I choose a standard it is right, and good. Kind: untrue. **NEW** | yes | teacher, visitor | `src/TexasStandardsDashboard.jsx:156` starts on an Algebra II code while `:155` starts on Algebra I | demo school |
| 10. "How do we get our students in?": Student Access; Google Classroom; Administration | Teacher: join codes "none yet" four times, about 10,000 pixels of names. Google Classroom: "Not connected", steps 1 and 8. Administration, which a visitor is not shown: one student at a time. No screen explains the whole way in. Kind: dead end. Row 157 (the page's look). **NEW**: no answer to the question | yes | visitor, administrator | `src/SignInAccess.jsx` | demo school |
| 11. TEKS & Mastery, Demand & Complexity | "Never asked of this class" for every depth (seen with Algebra I, all classes). Item Analysis lists questions at DOK 1, 2 and 3 that up to 30 students answered (seen with Algebra II). Kind: untrue. Same cause as row 37; listed on the lanes lead's page (from coordinator-reports-design) | yes | teacher, visitor | `src/TexasStandardsDashboard.jsx:491` | demo school |
| 12. Secure Exams; Parent Contacts, "Message a family"; Google Classroom, "Connection Check"; a student's Tests & Exams; Live Challenge, "Try it yourself first" | Four screens say "The teacher harness has no fake for the callable…". The fifth: "The dry run could not be started." Kind: dead end. Row 344 (the Tests page). **NEW**: the other four | yes | visitor, teacher, student | `tests/browser/teacherWorkflow/fakeFunctions.js` (demo only) | demo school |
| 13. Weekly Path, a class | "On Track" beside 0 sessions and 0%, for all 30 students. Kind: untrue. Row 196 | yes | teacher, visitor | `src/platform/profile/studentLearningProfile.js:435` | demo school |
| 14. Demo Experience, "Start Guided Presentation" | "Start with a real synthetic teacher identity"; "14 Live JSON assignments"; "1 students". Kind: confusing word. Row 143; P35 on the lanes lead's page | yes | visitor | `src/components/demo/DemoExperience.jsx` | built-in demo |
| 15. "What does it cost my teachers in time?": Create and Assign | A plan to fill in, then "Copy Complete AI Build Request", "paste or upload a finished assignment from ChatGPT, Claude, or Gemini", "drag a .json file here". No screen says what a normal week takes. Kind: confusing word. Rows 136 and 137 (the words). **NEW**: nothing says what a week takes | yes | visitor, teacher | `src/AssignmentIntakeBase.jsx` | demo school |
| 16. TEKS & Mastery, Item Analysis, Algebra I | Average attempts "0.8" and "0.75". Nobody can answer in fewer than one try. Students who began but did not submit are counted as responses with 0 tries, which also pulls the percentages down ("80%" where all 8 who submitted were right). Kind: untrue. **NEW** | yes | teacher, visitor | `src/masteryEngine.js:405` to `:416` | demo school |
| 17. A student's Grades | "2 graded" when one of the two is "In progress" and due tomorrow. The unfinished one counts at 29%, so a student with 100% on finished work reads 73%. Kind: untrue. **NEW** | yes | student, visitor | `src/platform/student/studentGradeCenterModel.js:331` | demo school |
| 18. TEKS & Mastery, the three CSV files | Student ID and "Period 3" only: no student's name, teacher, school or class name. Two classes here meet in Period 3, so they cannot be told apart. The fourth file is program text ("Full JSON"). Kind: dead end. **NEW**. ("Full JSON" is row 4) | no | teacher, visitor | `src/TexasStandardsDashboard.jsx:235`, `:269` | demo school |
| 19. TEKS Pathway; Class & Bell Schedule | Geometry and Precalculus: "planned registry". Grades 6 to 8 are "loaded", but a class can only be Algebra I or Algebra II. Kind: confusing word. **NEW** | yes | visitor | `src/platform/rigor/courseProfiles.js:18`; `src/TexasStandardsDashboard.jsx:561` | none needed |
| 20. Find, "report" | The only answers are two grade 6 standards about credit reports. Kind: dead end. **NEW** (row 17 is "help") | yes | visitor, teacher | not looked up | demo school |
| 21. Library, first look | "Library Repair Center" and "AI repair uploads" above six lessons. Each lesson says "Content V1" and "onTime". No standard, no length, no level. Kind: confusing word. Rows 43 and 11. New: with six lessons, nothing says this is a sample | yes | visitor, teacher | `src/AssignmentLibrary.jsx:107` | demo school |
| 22. Discipline Tracker; Grade Export | "the district's Campus Violation Tracker form"; "Final grades as Frontline TEAMS files". Kind: confusing word. **NEW** as a visitor's question (row 163 is a district with them off) | yes | visitor | not looked up | demo school |
| 23. Action Center | "No open actions match these filters." I had set no filter. Home says 9 students "need a look". Kind: empty screen. **NEW** | no | teacher, visitor | `src/components/teacher/TeacherActionCenter.jsx` | demo school |
| 24. Analytics | Three dashes, "n=0 evidence-qualified", and 51 students "Not placed". Kind: empty screen. Row 154; cause, row 37 | yes | teacher, visitor | `src/components/analytics/TeacherAnalyticsDashboard.jsx:66` | demo school |
| 25. A student's question, Warm-Up open | The Warm-Up band covers Previous and Next, the tool bar covers the work, and the three planes are cut off at the bottom. Kind: dead end. Rows 1, 5, 6 and 19 | yes | student, visitor | rows 5 and 6 give the files | demo school |
| 26. Home | "class average 100%" beside "9 need a look" and 8 not started. Kind: untrue. Row 93 | yes | teacher, visitor | `src/components/teacher/LiveClassMonitor.jsx:1173` | demo school |
| 27. Curriculum Pacing | "2026-27 district calendar is active". The visitor's district gave no calendar. Kind: untrue. Row 334 | yes | teacher, visitor | `src/components/teacher/PacingControls.jsx:223` | demo school |
| 28. Student Access | "NO PIN YET" for all 51 students, many with finished work. Kind: untrue. **NEW** (demo data) | no | visitor, teacher | demo school's own data; file not looked up | demo school |
| 29. Assignments, press the main demo lesson, lower down | Recovery "not ready" for all four questions: "not a kind of question any certified Recovery family can recognize yet". Kind: confusing word. Row 91 | yes | teacher, visitor | not looked up | demo school |
| 30. New teacher view: Class grid; the five TEAMS tabs | "Choose a class in the top bar." and nothing else; "not linked to TEAMS yet" for each class on four tabs. Kind: empty screen. TEAMS: finding 38 of the teacher's first hour, seen there with no classes. **NEW**: Class grid; TEAMS with four classes | no | teacher, visitor | not looked up | demo school |
| 31. Administration (only with a word added to the address) | Opens on "Failures, last 14 days" and "Run migration"; "Create class" is 3,384 pixels down; a tab offers "Pre-production reset". Kind: confusing word. Row 161; finding 43 of the teacher's first hour | yes | administrator | `src/app/teacher/administrationView.jsx` | demo school |
| 32. A student finishes one question right; the teacher opens that answer | The board caught a one-sided move while the student worked: "Balance not restored". The teacher sees two correct steps and nothing about the slip. Kind: dead end. **NEW** as a row (the demo school's own notes say it) | no | teacher, visitor | `src/components/teacher/ResponseInspectorFieldView.jsx:224` | demo school, both copies |
| 33. The same screen, a correct answer | "Why was this marked wrong?", "Recorded grader response (legacy)", "responses recorded by the historical grader", and the lesson's database id. Kind: confusing word. Row 333, and the lanes lead's page | yes | teacher, visitor | `src/components/teacher/StudentResponseInspector.jsx:45`, `:50` | demo school, both copies |
| 34. TEKS & Mastery beside the new view's Class grid, one student | Mastery: "Meets", confidence "High". Class grid, the lesson most of that rests on: a red 26. The grade counts what was left blank, the mastery does not, and neither screen says so. Kind: confusing word. **NEW** | yes | teacher, visitor | not looked up | demo school |
| 35. Administration, Manage roster | Each student has "Move to", "Remove from class" and "Deactivate". No search, no "add a student", no file. "Add a teacher under Sign-in access" names a tab that is called "Accounts & sign-in". Kind: dead end. **NEW** | yes | administrator | `src/app/teacher/administrationView.jsx` (the tab) | demo school |
| 36. Right after Create & Assign | "MathMaster assignment published; Classroom needs a mapping" above "Published". The lesson did reach the student's Home at once, but the student's "What changed" list does not name it. Kind: confusing word. Rows 115 and 194. **NEW**: "What changed" | yes | teacher, student, visitor | `src/app/teacher/workspaceAssignmentActions.js:642` | demo school |
| 37. Live Challenge, a student after round 1, six players | "You tied for 1st of 4" in large type, "of 4 this round" in small. Four had answered; six were playing. Kind: confusing word. **NEW** | no | student, visitor | not looked up | emulator, invented players |
| 38. Live Challenge, the projector | Two unexplained marks beside the question, "6.2A" and "4", on a function composition question in an Algebra I game. The question may come from the test's own setup; I did not trace it. Kind: confusing word. **NEW**, not confirmed | no | visitor, teacher | not looked up | emulator, invented players |
| 39. Preview school, Home | It opens on Algebra I, Period 1: "0 working", "12 not started". The class with 22 at work is one press away. Three classes read "Now" for one teacher. Kind: empty screen. **NEW** (demo data) | yes | visitor | demo school's own data; file not looked up | preview school |
| 40. Preview school, Class grid, Algebra II | Its columns include "One-Step Equations" and "Variables on Both Sides", which are Algebra I lessons. Kind: untrue. **NEW** (demo data) | yes | visitor, teacher | demo school's own data; file not looked up | preview school |
