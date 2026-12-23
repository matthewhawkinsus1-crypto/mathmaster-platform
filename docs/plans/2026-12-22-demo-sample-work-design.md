# Made-up student work for the demo school: design

**For:** the owner, the lanes lead and the integrator. **Status:** design only, 22 December 2026. No seed data is written. Nothing here touches production, and nothing in the plan ever does.

**The aim.** A visitor from another district opens any teacher screen and finds something true to look at.

## The short version

1. **The grades are good. Most other screens are not.** Last week's Algebra II lesson fills the Gradebook, the Class grid, the Mastery matrix and Item Analysis with work the real graders marked. Around it, about half the screens a visitor can open are empty.
2. **Four screens say something untrue**, and one shows our own test tool's error text (section 1, "Fix first").
3. **Made-up work alone cannot fill Students, Readiness, the Learning Profile, or Demand & Complexity.** They ignore every graded lesson, in the real product too. That is decision 69 (B), which is still the owner's (question 1).
4. **The rest can be filled honestly.** In a trial, the server's own files ran unchanged over the made-up school: mastery, goals, the goal report, practice tests and My Math Path sessions.
5. **The work should be made before the page opens, not in it.** A fresh school already takes 5 seconds to open here, and 24 seconds with the processor slowed four times.

## What was walked, and how

- **Which school:** the preview branch `claude/preview-new-student-view` at `11e828a6e`, built and served by `npm run demo:school -- --new-student-view`. It is the fullest copy, and the one the start page sends visitors to (`&states=1`). Home was also opened without `states=1`, which is the owner's video school.
- **How:** Chromium, 1366 by 768, mouse and keyboard, a fresh school, signed in as Elena Navarro, in both the new teacher view and today's.
- **Two clocks:** today's real date (Tuesday 22 December, in the winter break), which is what a visitor gets; and the school Wednesday that every existing demo test uses.
- **No emulator is behind these screens.** The demo school runs entirely in the browser. The emulator seeder on the integrator's branch (`tests/integration/demoDistrictSeed/`) is separate, and it has no screens.

**What already existed** (built on here, not redone):

| Piece | What it does |
| --- | --- |
| `DEMO-LIBRARY-TRUE`, `DEMO-SIX-LESSONS` | Six lessons, each with its own questions. In Remainder & Factor Theorems: 23 finished, 7 part done, 3 late, one Recovery, one support record. Confirmed on screen |
| `demoSchoolSeed.js`, `demoSchoolAlgebraTwo.js` | Every answer goes through the real board, envelope, grader and Recovery. A plan that the server would refuse stops the seed. **This is the standard to keep** |
| `demoSchoolStates.js` (preview only) | Seven more lessons, for the student view. Its grades **are** typed in by hand (`status: 'correct'`), so they do not meet that standard |
| `previewServer/` (preview only) | Runs the server's own Live Challenge file in the page. This design extends the idea |
| `claude/lane-demo-district-sample-work` | **Does not exist** on the remote. Nothing to build on |

## 1. Every screen, as a visitor finds it

"New" is the new teacher view; "today's" is the current one. Pictures are in [2026-12-22-demo-sample-work/](2026-12-22-demo-sample-work/).

### Fix first: untrue, or shows our own machinery

| Screen and how to reach it | What it says | Why |
| --- | --- | --- |
| **Tests** (new: Grading → Tests; today's: Secure Exams) [09](2026-12-22-demo-sample-work/09-tests-harness-words.jpg) | In red: *"The teacher harness has no fake for the callable "listProctorExamSessions"… Add one to tests/browser/teacherWorkflow/fakeFunctions.js"* | The stand-in for that server function was never written |
| **Failure notices** (Families → Failure notices) [06](2026-12-22-demo-sample-work/06-failure-notices.jpg) | *"Below 70 in TEAMS · 3 students"*: "Example, Avery", "Sample, Jordan", "Placeholder, Kai" | Three fixed names who are not in the school. It also says the class was read from TEAMS, while TEAMS → Sync says "Not linked" |
| **Goals** (Mastery → Goals) [10](2026-12-22-demo-sample-work/10-goals.jpg) | *"Goals: Algebra II — Period 3 · 12 students in the class"* (it has 30), and twelve names found nowhere else | One fixed class is returned whichever class is chosen. Checked on three classes |
| **Attendance** (Class → Attendance) [07](2026-12-22-demo-sample-work/07-attendance-in-the-break.jpg) | *"This class does not meet on Tuesday, December 22"*, while Home says the same class is in session now | The screen reads the real school calendar; Home reads the demo's own bell times |
| **Supports**, and the **Support evidence report** [24](2026-12-22-demo-sample-work/24-support-report.jpg) | *"IEP amendment (synthetic)"* | Left over from the test fixture |

### Empty or thin: seed work can fill these

| Screen and how to reach it | Today | What fills it |
| --- | --- | --- |
| **Home**, as it opens [01](2026-12-22-demo-sample-work/01-home.jpg) | Opens on Algebra I, Period 1: **0 working, 12 not started**. The full class (21 working) is one click away [02](2026-12-22-demo-sample-work/02-home-algebra-2.jpg) | Period 1 at work on its Warm-Up |
| **Class grid** (Grading → Class grid) [03](2026-12-22-demo-sample-work/03-class-grid.jpg) | One full column out of seven; one well started | Two earlier lessons for each course |
| **Weekly Path** (Plan → Weekly Path) [08](2026-12-22-demo-sample-work/08-weekly-path.jpg) | All 30: 0 of 4 sessions, 0% | Path sessions. The stand-in also has to stop answering "none" every time |
| **A student's My Math Path** (Students → a student → My Math Path) [22](2026-12-22-demo-sample-work/22-student-my-math-path.jpg) | 0 of 4, 0 of every skill mastered | The same sessions |
| **Tests** | "No secure exam sessions yet"; no Test Cycle exists to open | Practice tests, and one Test Cycle |
| **The inspector** (a student's work → Inspect Response) [11](2026-12-22-demo-sample-work/11-inspector-kept.jpg) | Very good for the 10 students whose answers are kept. For the other 20: *"An exact submitted snapshot was not retained"* [12](2026-12-22-demo-sample-work/12-inspector-not-kept.jpg) | Keep the answer for every student |
| **View Student Work** (the button beside it) [26](2026-12-22-demo-sample-work/26-student-work-kept.jpg) | *"No saved scratchpad is available"* on both students tried; the school holds no scratchpad at all | A few scratchpads, drawn on the real page |
| **To review** [05](2026-12-22-demo-sample-work/05-to-review.jpg) | Nothing waiting | Two questions from students |
| **Families → Contact** [20](2026-12-22-demo-sample-work/20-families-contact.jpg) | No contacts, nothing owed | Three contacts, one follow-up due |
| **Points & passes** [21](2026-12-22-demo-sample-work/21-points.jpg) | No points, rewards or passes used | A small reward list, some points, one Late Pass used |
| **Conduct** (Class → Conduct) | 0 violations | Question 5 |
| **Live Challenge** (Class → Live Challenge) [14](2026-12-22-demo-sample-work/14-live-challenge.jpg) | The set-up form. A game can be played, but no past game was found | One finished game, if the product has a place to reopen it (to check first) |
| **Case review** (today's: a student → Open case review → Build) | Real numbers, but *"A trend needs at least 4 dated values across two or more weeks"* and no server-timed minutes | Earlier lessons, and the minutes the page records |
| **Algebra I, Period 5** | 5 students and one lesson that nobody has started | Work on that lesson |
| **Algebra II Lab, Period 3** | 4 students, no lessons, at the same hour as the main class | Question 6 |

### Empty, and seed work cannot fill it: decision 69 (B)

| Screen | What it says beside 23 finished 29-question lessons |
| --- | --- |
| **Students** [13](2026-12-22-demo-sample-work/13-students.jpg) | "Establishing Baseline" for all 51 |
| **Readiness** [04](2026-12-22-demo-sample-work/04-readiness.jpg) | "0 of 12 pieces of classifying evidence" for each student; every group empty |
| **Learning Profile** [23](2026-12-22-demo-sample-work/23-student-learning-profile.jpg) | "0 of 12 usable pieces of evidence" |
| **Mastery → Demand & Complexity** [15](2026-12-22-demo-sample-work/15-demand.jpg) | "Never asked of this class", for every level |

**The cause is in the product, not the demo.** `src/masteryEngine.js` line 168 reads questions from an old flat list that today's lessons do not carry. Decision 69 (A) corrected the Mastery matrix and Item Analysis only.

I checked by giving the product's own profile rule the same made-up work with the questions read from the lessons: student 910101 comes out **On Level, on 33 pieces of evidence**. The screens say 0. A visitor who opens Mastery and then Readiness sees them disagree.

### Good as they are

- **Gradebook** [16](2026-12-22-demo-sample-work/16-gradebook.jpg), **Grade Export**, and the **Mastery** matrix [17](2026-12-22-demo-sample-work/17-mastery-matrix.jpg), once Algebra II is chosen (it opens on Algebra I, where Algebra II students are blank; already with the polish lanes).
- **Pacing** [18](2026-12-22-demo-sample-work/18-pacing.jpg) needs no student work. In the break it says "No instructional window is scheduled for today".
- **TEAMS** [19](2026-12-22-demo-sample-work/19-teams-sync.jpg) says "Not linked", which is true.
- Assignments, Library, Math Tools, Path Simulator and Setup need no student work.
- A student's list of graded questions [25](2026-12-22-demo-sample-work/25-view-student-work.jpg) is full.

## 2. The work that would fill them

**The rule: the plan says what a student did and when. The product decides everything else.** No grade, level, goal result, weekly grade or test score is typed. If the server refuses a step, or grades it differently from the plan, the seed stops.

| Work | Made by driving | The variety |
| --- | --- | --- |
| Two earlier lessons per course, over six weeks. Algebra I: Properties of Integer Exponents; Geometric Sequences and Exponential Functions (in place of Slopes of Perpendicular Lines, which asks for drawn graphs). Algebra II: Factoring Polynomials; Radical Expressions. All four are in `teacher-import-jsons/` and compile today | The page's envelope, then the server's ingestion and grading (as now) | Right first time, right on a retry, tries used up, part done, late, not started |
| Solving Linear Equations, for Period 5 | The same, and the balance board | Part done |
| Period 1 at work today | The same; the live room is then read from that work (as now) | 8 working, 2 stuck, 2 not started, Devon Hale left free |
| Mastery and its weekly history | `updateMyMathPathMasteryFromEvidence`, once per answer | Follows from the work |
| Goals | `suggestMyGoals` and `setMyGoal` as the student; `getMyGoal` settles them; `getGoalEvidenceReport` for the page | Reached, moved up, not yet, still running, and students with no goal. **The result is whatever the work earns** |
| My Math Path sessions, this week and three before | `resolveWeeklyPathGoalSnapshot`, `startMyMathPathSession`, `issueNextQuestion`, `submitPathResponse` | Four of four, part of the week, none |
| Practice tests and one Test Cycle | `createSecureExamSession`, start, answer, `finalizeSecureExam`; the Test Cycle's own callables | Released, in progress, not started; one student in corrections |
| Kept answers for all 30 | Already made by ingestion; the seed drops them today to save room | Every state above |
| Three supports in use | The student page's own support record | Read aloud, calculator, extra time |
| Points, rewards, a Late Pass, contacts, two questions to the teacher | The callable where there is one; otherwise the page's own record builder | A few of each |
| Scratchpads (three) | Drawn with a mouse on the real student page, once, and kept as files | One neat, one crossed out, one half finished |

### Four states other lanes asked for

| State | Can it be made truthfully? |
| --- | --- |
| A student inside a running secure test, so the proctor's buttons can be used | **Yes**, by starting a practice test as the student. Slice 4 |
| A Test Cycle with students to tick | **Yes**, through the Test Cycle's own callables. Slice 4 |
| An Action Center with many rows (18) | **As many as the work earns**: grade exports, follow-ups, retests. It will not be padded to a number |
| TEAMS Sync and Differences | **In part.** A teacher entering a section number is real, and Sync can show it. Differences compares with what TEAMS says, and there is no TEAMS to ask, so it stays empty (question 7) |

### Where the Algebra II work sits

**The demo school already has it.** Algebra II, Period 3 shows 42 Algebra II question records in TEKS & Mastery, each question with a TEKS and a DOK level. The report of "0 Algebra II question records" is true of the **plain test school** on `main` (no `&demo=1`), whose lessons are all Algebra I. That school is for tests, and this plan does not change it.

| Algebra II lesson | TEKS | State |
| --- | --- | --- |
| Remainder & Factor Theorems | A2.7D, A2.7E | In the demo now: 23 finished, 7 part done |
| 3×3 Systems: Planes & Elimination | A2.3A, A2.3B | In the demo now: today's lesson |
| Factoring Polynomials | A2.7E, A2.7B | **Slice 2** |
| Radical Expressions | A2.7G | **Slice 2** |

### Other states asked for by the teacher-data polish lane

| State | Where |
| --- | --- |
| 12 or more pieces of work, on 3 standards, from 2 kinds of work, for some students | Some Algebra II students have this now; slice 2 gives it to most. The screens show it only after decision 69 (B) |
| An answer whose grade a teacher changed twice | Slice 2, through the inspector's own grade change |
| A practice test in progress, and a locked one | Slice 4, by leaving the test window as the rules count it |
| Finished lessons not yet exported, in several classes | Slice 2: some lessons are left unexported |
| A Test Cycle with all its checks answered, and students at different stages | Slice 4 |

### Added to slice 2 from the evidence lane

The lane `claude/lane-demo-evidence-screens` (`0c257c87c16a`) walked the evidence screens and agrees with section 1. Its three additions:

| Addition | How | What it fills |
| --- | --- | --- |
| **Evidence events kept for all 30 students**, not only the inspector's answers | Ingestion already makes both; the seed keeps both for 10 students only | A student → Assignments → "What this student received", which says "No assignment evidence yet" for the other 20. It also feeds mastery and goals (slice 3), so the whole class has them |
| **One lesson with SAT-style questions**, answered by most of Algebra II, Period 3 | A short practice written for the demo with our own numbers, compiled like the demo's other lessons, graded by the server. In the import folder searched, only Honors lessons carry exam-style questions, nearly all of them one or two, so none suits a Standard class | CCMR Readiness, **but not yet**: the product drops the exam's name on the way to that screen. The evidence lane holds that fix until EV1 |
| **One Honors class. The owner said yes** (question 8) | Algebra I, Period 5 becomes Honors, in the preview school only. No new people. It gets Properties of Integer Exponents, Honors | The Honors mix in Setup, **but not yet**: that screen has the same fault as decision 69 (B), and needs the evidence lane's patch 3 |

**What slice 2 will not cure:** the Gradebook's "Rigor varied" after **Check delivered rigor**. It is a product fault, and the evidence lane has the fix.

### Two faults in the demo school's own files (raised, not fixed here)

Both are in files the integrator holds. They were found by together-tester two.

1. **With Plane Space on, the demo school does not open.** Two questions become Plane Space questions, and `demoResponse` in `demoSchoolAlgebraTwo.js` stops with "no way to answer a planeSpace question". It needs an answer writer for that tool. **Any tool that replaces a question type can do the same**, so the seed should be run with each new tool's switch on before that switch reaches the demo.
2. **`T1_L1_Solving_Linear_Equations.json` is missing from `DRIVER_LESSONS`** (`scripts/lib/ciAreas.mjs`). I ran that one test: it is red on the preview (`adf44521d`) and on the integrator's branch (`26175204c`). Slice 2's four lessons must be added to the same list.

### What the trial proved

In scratch, the server's files ran **unmodified** in Node over the preview's in-memory database, with a clock that can be set to the day of each event:

| Tried | Result |
| --- | --- |
| Mastery, from the 323 answers already kept | 10 profiles and 10 weekly histories, in about 0.15 seconds |
| `suggestMyGoals`, `setMyGoal` | Real suggestions; four goals set, starting at Secure or Developing as the work had earned |
| `getGoalEvidenceReport` | The true 30-student class, with 4 running goals |
| `createSecureExamSession` (SAT, TSIA2), `listProctorExamSessions` | Worked |
| `startMyMathPathSession`, `issueNextQuestion`, `getTeacherWeeklyPathCompletions` | Worked, with the repository's own question bank |

Two test stand-ins were needed: the server's own "as if this switch were on" helpers for goals, and a missing `.stream()` in the in-memory database.

**Not yet tried:** submitting a Path answer, taking and finishing a test, a Test Cycle from start to end, and a goal running its full four weeks. `awardClassPoints` refused my request because I sent the wrong fields. Any of these could need more stand-in work.

## 3. The made-up people

- **The same 51 students, the same teacher, the same ids. Nobody is added.** The twelve invented names on the Goals page and the three on Failure notices go away.
- No real school, district or person. The lesson files whose names carry the word "District" are not used.
- **Two gaps in today's name check, to close.** It reads only the names and titles in the seeded records. It missed "(synthetic)", which sits in a field it does not read, and "Sample, Jordan", which comes from a stand-in function. The new check reads **the rendered text of every screen**. It also adds the word "placeholder", which the list does not have.
- **The search for a PIN, passcode or hash passes today:** `npm run test:demo-district-seed:emulator` on the integrator's branch at `bed2fbb92`, 7 of 7, 50 seconds. This work writes no credential, and the same search will run over the new records.

## 4. Where it lives, how it runs, and what keeps it full

**Made when the school is started, not when the page opens.** The runner builds the school in Node before it says "running", and again on **Start fresh**. The page then loads finished records.

- Why not in the page: opening a fresh school is measured at 5.3 seconds here and 24 seconds with the processor slowed four times (1.4 and 2.5 seconds for a school already built). More work in the page would make that worse.
- Expected cost: 10 to 25 seconds more at start. **That is an estimate**; today's seed takes 3.8 seconds in Node, lessons included.
- Same school every time: the same people and the same answers. Only dates move. Ids the server draws at random will be fixed, which the trial did not do.

**Only the preview address gets it** (a new `&work=1`, added to the start page's links). The owner's video school, the emulator seeder and every existing journey keep the school they have.

### Files (nothing is under `src/` or `functions/`)

**New**

| File | Holds |
| --- | --- |
| `tests/browser/teacherWorkflow/demoWork/plan.js` | Who did what, and when |
| `tests/browser/teacherWorkflow/demoWork/server.mjs` | The server's own files over the in-memory school, with the clock |
| `tests/browser/teacherWorkflow/demoWork/lessons.js`, `path.js`, `goals.js`, `tests.js`, `classroom.js` | One kind of work each |
| `tests/browser/teacherWorkflow/demoWork/build.mjs` | Plays the plan; returns the school |
| `tests/browser/teacherWorkflow/demoWork/scratchpads/` | Three drawings |
| `tests/browser/teacherWorkflow/demoEveryScreen.mjs` | The browser check of each screen |
| `tests/platform/demoSchoolWork.test.mjs` | The Node checks |

**Changed**

| File | Why |
| --- | --- |
| `scripts/demo-school.mjs`, `scripts/lib/demoSchoolPreviewPage.mjs` | Build the work at start; add `&work=1`; correct the start page's words about Goals. **Under `scripts/`: needs the integrator's word** |
| `scripts/lib/ciAreas.mjs` | Slice 2's four lessons join `DRIVER_LESSONS`. **Under `scripts/`: needs the integrator's word** |
| `tests/browser/teacherWorkflow/fakeFirestore.js` | Load the finished school |
| `tests/browser/teacherWorkflow/fakeFunctions.js`, `goalFunctions.js`, `previewFunctions.js`, `fakeAdminScreens.js`, `fakeTestCycleService.js` | Answer from the school instead of from fixed lists; answer `listProctorExamSessions` |
| `tests/browser/teacherWorkflow/previewServer/firebase.js` | Add `.stream()` |
| `tests/browser/teacherWorkflow/demoSchoolStates.js` | Its hand-typed grades go through the grader |
| `tests/browser/teacherWorkflow/demoSchoolAlgebraTwo.js` | Keep every student's answers when asked |
| `tests/browser/teacherWorkflow/demoSchool.js`, `fixture.js` | The word list; the "(synthetic)" labels |
| `package.json` | One line to run the browser check |
| `docs/preview/README.md`, `docs/plans/2026-12-12-demo-school.md` | What is in the school |

**Base.** None of these files is on `main` except the general harness, so a patch cannot be cut on a `main` commit. They are cut on the preview branch at a stated commit (the lanes lead's ruling, 22 December).

### A test for each screen

`demoEveryScreen.mjs` opens **every** place in the teacher's navigation, read from the app's own list, so a new screen with no entry fails the check. For each it asserts:

1. **It shows its content:** a named fact with a least amount (Weekly Path: at least 15 students with a session done; Tests: at least one released), never just "not empty".
2. **It says nothing it must not:** no forbidden word, no error, no student who is not in the school.
3. **Screens agree:** the Goals page's class size is the roster's; a class in session on Home meets on Attendance.

`demoSchoolWork.test.mjs` checks the same facts in the records, that every grade carries the server's mark, and that a wrong plan stops the seed. Each test will be shown red with its piece removed.

**No workflow runs the browser check until the integrator adds it** (`.github/` is his). Until then it is run by hand before each preview update. If one of the server's functions changes its answer, the Node test, which CI does run, fails first.

### Order

| Slice | What | Needs |
| --- | --- | --- |
| 1 | The five "fix first" screens, and the every-screen check | Question 2 for Attendance |
| 2 | The start-time builder; earlier lessons; Period 1 and Period 5 at work; answers **and evidence events** kept for all; one SAT-style practice | The integrator's word on `scripts/`; question 8 for the Honors class |
| 3 | Mastery, goals, My Math Path sessions | Slice 2 |
| 4 | Practice tests, one Test Cycle | Slice 2 |
| 5 | Contacts, points, questions, scratchpads | Slice 2; question 5 for Conduct |

Slice 1 is worth having alone.

## 5. What will not be faked

- **Anything from TEAMS or Google Classroom.** No "read" average, no gradebook copy, no sent email. At most, a section number a teacher typed (question 7). Failure notices will list no averages.
- **Levels on Students, Readiness, the Learning Profile and Demand & Complexity.** No record will be shaped to get round decision 69 (B). They stay as the product makes them.
- **A goal's result, a mastery level, a weekly grade or a test score.** If the plan's work does not reach a goal, the goal is not reached.
- **Real SAT, ACT, TSIA or STAAR results, or any claim that MathMaster raised a score.** The page will not say the work shows anything about real students.
- **A disability or a diagnosis.** Supports are named by what they are (read aloud), never by a condition.
- **An integrity finding** against a made-up student. The empty state is a fair thing to show.

## 6. Questions for the owner

**All answered on 23 December 2026:** question 1, yes for teachers' screens only; questions 2 to 8, yes as recommended, in the preview school only.

1. **Decision 69 (B): may graded lessons count on Students, Readiness, the Learning Profile and Demand & Complexity?** Until they do, these four tell a visitor there is no evidence, however much work the demo holds. **Recommended: yes, behind its own switch, off, and turned on in the demo first.** The same change feeds the student's own bands and My Math Path's choice of skill, so the live district would wait for its own yes.
2. **The demo during a school break: should it always open on an ordinary school day?** Today it opens on the real date, and Attendance says class does not meet. **Recommended: yes.** It would open on the most recent school Wednesday, as our tests do, and the start page would say so.
3. **May the Goals page show the demo's own students** in place of the twelve invented names? **Recommended: yes.** Some goals will read "not yet", because the results are earned.
4. **Should the demo show a student with a support plan by name, as it does now (Oakley Garza)?** **Recommended: yes**, with the supports named and no condition.
5. **Conduct: empty, or two or three tardies?** **Recommended: two tardies and nothing else.** A list of violations is a poor first impression.
6. **The Algebra II Lab class** has four students, no lessons, and meets at the same hour as the main class, so Home shows one teacher in three rooms at once. **Recommended: remove it from the preview school only.** Periods 1 and 3 would still meet together there, on purpose: a visitor can then try a student from each.
7. **TEAMS: may one class show a section number that the teacher has typed, with nothing read back from TEAMS?** **Recommended: yes**, so Sync shows its next step. Differences stays empty, because its numbers would have to be invented.
8. **May Algebra I, Period 5 become an Honors class, in the preview school only?** Today no class is Honors, so a visitor cannot see how Honors differs. **Recommended: yes.** The same five students, and nothing changes in the owner's video school. **Slice 2 goes ahead without it until he answers.**

## What was not done

- No seed data, no patch, no switch record, no first-load measure: there is nothing to measure yet.
- Phones and dark theme were not walked, nor Administration, which a teacher does not see.
- Live Challenge was opened, not played. No Test Cycle screen was seen, because the demo has none.
- The full platform suite was not run. What ran: the three demo test files on the preview (20 of 20) and the seeder's emulator suite (7 of 7).
