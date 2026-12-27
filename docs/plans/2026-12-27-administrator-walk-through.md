# The administrator's walk: ten minutes with a coordinator

**For:** the owner, on a call with an instructional coordinator or a teacher from another district, from 15 January 2027.
**What it is:** MathMaster's own administrator and teacher screens over a made-up district: 3 schools, 8 teachers, 13 classes, 240 students, eight weeks of MathMaster's own lessons. It runs entirely in the browser. It cannot reach any MathMaster project, and nothing typed in it is sent anywhere. Every name is invented. The administrator is "Renata Solis".

> **Read this first.** Main has **one** administrator role, the *root administrator*, and the screen says so at the top. There is no coordinator role, no school administrator and no district administrator on main. **Analytics is empty** in this demo because it is empty on the live site too: see "What looked weak", number 1. The walk leaves it out.

## Start it

On your laptop, or in Cloud Shell (set up as in `docs/plans/2026-12-12-demo-school.md`), on the branch `claude/lane-demo-school-administrator`:

```
npm run demo:administrator
```

Open the address it prints. In Cloud Shell: Web Preview → Preview on port 8080. The first opening takes about half a minute; after that, 10 to 15 seconds.

- **Open it within five minutes of the call.** The school is built around the moment it opens: one class starts then and runs 50 minutes, with its Warm-Up open for the first ten.
- Opening the address again puts everything back. Nothing is kept between openings.
- `npm run demo:administrator -- --production` opens in about 10 seconds and is quicker to click through. It takes a few minutes to build first.
- `npm run demo:administrator -- --your-school` adds the "Your school" tab. That tab is **switched off in what is shipped**. If you show it, say so.

## The screens an administrator has on main

"Coordinator?" is whether the screen makes sense to one today.

### In Administration

| Screen | As shipped | Coordinator? |
| --- | --- | --- |
| Classes & rosters (opens first) | On | No. Failure counts and repair tools come before the classes. |
| Accounts & sign-in | On | In part: the teacher list and the record of changes. |
| Path content coverage | On | In part: the counts by standard. The words around them are for the people who build it. |
| Assignment AI health | On | No. |
| Pre-production reset | Hidden on the live site, and here | No. |
| Your school | **Behind a switch, off** | Perhaps, once it is on. |
| Paste a class list; teaching settings | **Behind switches, off** | Perhaps, once they are on. |

### In Teacher View (the root administrator sees every teacher's classes)

| Screen | Coordinator? |
| --- | --- |
| Home, Classes, Grades | Yes. |
| TEKS & Mastery: Student Matrix, Item Analysis, TEKS Registry | **Yes. The strongest screens for a coordinator.** |
| Weekly Path | Yes, to look at. |
| TEKS & Mastery: Demand & Complexity, CCMR Readiness | Not yet: empty (number 1 below). |
| Analytics | Not yet: empty (number 1 below). |
| Students | In part: the Mastery column says "Establishing Baseline" for everyone (number 1 below). |
| Curriculum Pacing | Not yet: it follows one district's own calendar. |
| Library, Assignments | If asked what a lesson looks like. |
| Live Challenge, Math Tools Lab | If asked. They are a teacher's. |
| Action Center, Attendance History, Parent Contacts, Discipline Tracker, Grade Export, Google Classroom, Student Access, Class & Bell Schedule | No. A teacher's daily work. |

## The ten minutes

Screenshots are in [`2026-12-27-administrator-walk-through/`](2026-12-27-administrator-walk-through/), 1366 wide.

**0:00 Before anything.** Say: *"Everything you'll see is made up: the schools, the teachers, the students, the numbers. The screens are the real product."*

**0:30 Home** ([01](2026-12-27-administrator-walk-through/01-home.jpg)). Say: *"Thirteen classes at three schools today. This one is meeting now: the Warm-Up is open and closes by itself, and the exit ticket opens by itself before the bell."*
Do not claim: that a coordinator can sign in to this. The account is the platform's own administrator.

**1:30 Classes → Juniper Ridge · Algebra II, Period 3** ([02](2026-12-27-administrator-walk-through/02-classes.jpg), [03](2026-12-27-administrator-walk-through/03-class.jpg)). Say: *"Who is working right now, and what today's lesson is."*
Do not claim: that MathMaster knows which school a class is in. The school is only in the name someone typed. Nothing adds up by school.

**2:30 All Classes → Cedar Hollow · Algebra I, Period 2 → View Full Gradebook** ([04](2026-12-27-administrator-walk-through/04-grades.jpg)). In **Assignment**, choose **Multi-Step Equations, Part 2** ([05](2026-12-27-administrator-walk-through/05-grades-lesson.jpg)). Say: *"One lesson from November: who finished, who did not start, and the class's average. Warm-Up, classwork, practice and exit ticket are separate columns, so a zero on the exit ticket does not hide behind good classwork."*
Do not claim: a side-by-side of teachers. There is none.

**4:00 TEKS & Mastery** ([06](2026-12-27-administrator-walk-through/06-teks-matrix.jpg)). Say: *"The same class by state standard, from work already graded. No extra test was given. A dash means the student has not answered a question on that standard; it is not a zero."* Slide the table sideways. Click a student.
Do not claim: that "Meets" or "Masters" predicts a STAAR score. The screen says "Estimates are not official STAAR scores"; read it aloud.

**6:00 Item Analysis** ([07](2026-12-27-administrator-walk-through/07-teks-items.jpg)). Say: *"Every question with its standard, its DOK level, and how many got it on the first try. This is what a planning meeting can use on Monday: which question did the class miss, and what was it asking?"* This is the best minute of the walk. Leave room for questions.

**7:30 Weekly Path** ([08](2026-12-27-administrator-walk-through/08-weekly-path.jpg)). Say: *"Each student has a few short practice sessions a week. The grade is mostly for doing them. The class's own teacher can change how many, and which skills."*
Do not claim: that an administrator sets it. Only the class's own teacher changes a class's Path, pacing and skills. **Do not press the controls here.** Skip the "Academic profile" column (number 1 below).

**8:30 Administration → Accounts & sign-in.** Scroll to **Teacher accounts** ([10](2026-12-27-administrator-walk-through/10-teachers.jpg)). It is a long way down, past every student: type a name such as *Adeyemi* in the student search first ([11](2026-12-27-administrator-walk-through/11-student-accounts.jpg)) and it is one screen away. Say: *"A teacher is given access here and it can be taken away here. Below it is a record of who changed what."*

**9:30 Close.** Say: *"What would you need to see on this in your first month?"* Write down the answer.

**If asked "is every standard covered?"** Administration → Path content coverage → **Algebra I**, and scroll to the green box ([09](2026-12-27-administrator-walk-through/09-coverage.jpg)). These counts are real: the shipped question bank, counted by the server's own code. Algebra I 49 of 49, Algebra II 48 of 48, Grade 6 45 of 52, Grade 7 40 of 43, Grade 8 43 of 45. Say "has practice questions", not "is finished": the same box says 32 of Algebra I's 49 are at the full quality mark.

## What not to claim, in one place

- **No coordinator, school administrator or district administrator sign-in.** Not on main.
- **No report by school, and no district total.** The product does not record a class's school.
- **Teachers' goals.** If goals come up: *"A goal belongs to the teacher. Administration neither sets it nor sees it unless the teacher shares it."* There is no goals screen here to show.
- **The numbers.** They are made up. They are not results from any school and say nothing about whether MathMaster works.
- **Readiness for STAAR, SAT, ACT or TSIA2.** Those screens are empty today.
- **Setting calendars, bell times or marking periods for a district.** A design, not built.

## What looked weak or wrong to a coordinator's eye, most serious first

1. **Analytics says "Establishing baseline" for all 240 students, after eight weeks of work** ([14](2026-12-27-administrator-walk-through/14-analytics-left-out.jpg)). So do the Mastery column on Students and Weekly Path's "Academic profile". Demand & Complexity says "Never asked of this class" ([15](2026-12-27-administrator-walk-through/15-demand-left-out.jpg)), beside an Item Analysis full of DOK 2 and 3 questions. This is the live product, not the demo: only TEKS & Mastery's matrix and items read lessons in today's format (decision 69 (A)). The rest is decision 69 (B), which the owner had built behind an off switch; it is not on main. The demo was not made to hide it. **Corrected after trying it:** its first patch, `EV-1`, fills Students and Demand & Complexity. Analytics needs `EV-2`, which nobody has built, and some of the levels are wrong ([what I saw](2026-12-27-evidence-switch-on.md)). **This is the one thing worth fixing before 15 January.** A coordinator will click Analytics.
2. **Administration opens on repair tools** ([12](2026-12-27-administrator-walk-through/12-classes-and-rosters.jpg)): "Failures, last 14 days", then yellow boxes offering "Run migration" and "Backfill record access". It reads as a system in trouble. Do not leave this tab on screen.
3. **"ROOT ADMINISTRATOR" at the top**, over a screen shown to a school person.
4. **Nothing by school.** With three schools the only sign of one is the class name.
5. **Weekly Path says "On Track" for a student with 1 of 4 sessions done and 40%.** The word is about the week not being over. It does not read that way.
6. **Teacher accounts come after every student account**, some 60,000 pixels down with 240 students. Teachers appear by email address, not by name.
7. **"Permanently delete" on every student row**, as plain to press as "Edit name".
8. **"RIGOR UNKNOWN"** at the top of the gradebook, on every lesson here.
9. **Item Analysis shows program words**: "guidedPractice", "representationMatch", "B2".
10. **Path content coverage is written for its builders**: "Wheel standards", "crosswalk relationships", "pathQuestionBank". Its table breaks words in half ("Prod-uctio-n").
11. **Curriculum Pacing says "2026-27 district calendar is active"** for every class. It is the first district's own calendar.
12. **"Instructor Dashboard … eight class periods … inclusion supports"** heads every page, administrator or not.
13. **Library says "onTime"** and "Content V1" on lesson cards.
14. **Action Center lists 79 rows**, nearly all "Prepare grade export", when it is every teacher's at once.
15. **Large lists are slow.** Students, TEKS & Mastery and Accounts show every row at once. With 240 students the page takes a moment; a real district has thousands.

Which of these already have a patch, and five patches with pictures: [the small patches](2026-12-27-administrator-small-patches.md).

Most of these were found before by the coordinator-walk lane, and several have patches waiting on the owner. Nothing in `src/` or `functions/` was changed here.

## What is the platform's and what is made up

- **Real:** every screen; the lessons (below); the question bank's counts; how a grade, a completion, an exit ticket and a week's Path goal are worked out (the shipped functions do it).
- **Made up:** who got which question right, on which try, and when. A fixed rule decides it, so the school is the same each time. What a student typed is not kept for the added lessons, so open one student's answers only for Elena Navarro's lesson *Two-Step Equations on the Balance* (Juniper Ridge · Algebra I, Period 1).
- **Answered in the page, not by a server:** giving a teacher access, moving a student, changing a class, making an account. They follow the server's checks and its wording, and show on the next screen. Nobody is signed in or out by them. "Run AI connection check" says it is not connected.

## The lessons shown

Only MathMaster's own. On 24 December the owner ruled (Q359) that lessons resting on other people's material stay out of anything shown to another district. So this page uses the eight lessons written new for the demo school from the state standards (`demoOwnLessons.js`, from the demo lane's audited set, not yet on main), each in two parts, and the two-step balance lesson. The page takes out the video demo's other lessons.

**The teacher's and student's demo (`npm run demo:school`; on this branch, not on main) still shows three lessons that the demo lane marked for swapping:** 3×3 Systems, Solving Linear Equations, and Remainder & Factor Theorems. The demo lane's swap is not in this branch. Do not show that demo to another district until it is. Its school is called "Bluebonnet Ridge", and Bluebonnet is the name of the state's own lessons, so here that school is Juniper Ridge.

## Checking it

`npm run test:demo-administrator` drives the walk by these clicks while the demo is running (`SHOTS=<folder>` retakes the pictures). It fails on an error, a test word, a real district's name, a call with no answer, or a screen missing what it is shown for. It also fails when Analytics starts to fill: then put Analytics in the walk. `tests/platform/demoSchoolAdministrator.test.mjs` checks the people and the data. The browser check is run by hand, as the demo school's is.
