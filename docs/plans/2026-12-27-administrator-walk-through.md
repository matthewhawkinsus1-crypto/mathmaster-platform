# The administrator's demo school: a ten-minute walk

**For:** showing MathMaster's administrator and teacher screens to someone who works in a school.
**What it is:** MathMaster's own administrator and teacher screens over a made-up district: 3 schools, 8 teachers, 13 classes, 240 students, eight weeks of MathMaster's own lessons. It runs entirely in the browser. It cannot reach any MathMaster project, and nothing typed in it is sent anywhere. The people and schools are invented; any match with a real one is chance. The administrator is "Renata Solis".

> Main has **one** administrator role, the *root administrator*, and the screen says so at the top. There is no coordinator, school administrator or district administrator role. **Analytics is empty** here because it is empty on the live site too: see "Open work", number 1.

## Start it

On your laptop, or in Cloud Shell (set up as in `docs/plans/2026-12-12-demo-school.md`), on the branch `claude/lane-demo-school-administrator`:

```
npm run demo:administrator
```

Open the address it prints. In Cloud Shell: Web Preview → Preview on port 8080. The first opening takes about half a minute; after that, 10 to 15 seconds.

- **Open it within five minutes of using it.** The school is built around the moment it opens: one class starts then and runs 50 minutes, with its Warm-Up open for the first ten.
- Opening the address again puts everything back. Nothing is kept between openings.
- `npm run demo:administrator -- --production` opens in about 10 seconds and is quicker to click through. It takes a few minutes to build first.
- `npm run demo:administrator -- --your-school` adds the "Your school" tab. That tab is **switched off in what is shipped**.

## The screens an administrator has on main

"For a coordinator" is whether the screen is of use to an instructional coordinator today.

### In Administration

| Screen | As shipped | For a coordinator |
| --- | --- | --- |
| Classes & rosters (opens first) | On | No. Failure counts and repair tools come before the classes. |
| Accounts & sign-in | On | In part: the teacher list and the record of changes. |
| Path content coverage | On | In part: the counts by standard. The words around them are being made plainer. |
| Assignment AI health | On | No. |
| Pre-production reset | Hidden on the live site, and here | No. |
| Your school | **Behind a switch, off** | Perhaps, once it is on. |
| Paste a class list; teaching settings | **Behind switches, off** | Perhaps, once they are on. |

### In Teacher View (the root administrator sees every teacher's classes)

| Screen | For a coordinator |
| --- | --- |
| Home, Classes, Grades | Yes. |
| TEKS & Mastery: Student Matrix, Item Analysis, TEKS Registry | **Yes. The strongest screens for a coordinator.** |
| Weekly Path | Yes, to look at. |
| TEKS & Mastery: Demand & Complexity, CCMR Readiness | Not yet: empty (number 1 below). |
| Analytics | Not yet: empty (number 1 below). |
| Students | In part: the Mastery column says "Not enough work yet" for everyone (number 1 below). |
| Curriculum Pacing | Not yet: it follows one district's own calendar. |
| Library, Assignments | If asked what a lesson looks like. |
| Live Challenge, Math Tools Lab | If asked. They are a teacher's. |
| Action Center, Attendance History, Parent Contacts, Discipline Tracker, Grade Export, Google Classroom, Student Access, Class & Bell Schedule | No. A teacher's daily work. |

## The ten minutes

Screenshots are in [`2026-12-27-administrator-walk-through/`](2026-12-27-administrator-walk-through/), 1366 wide.

**0:00 Before anything.** Say: *"Everything you'll see is made up: the schools, the teachers, the students, the numbers. The screens are the real product."*

**0:30 Home** ([01](2026-12-27-administrator-walk-through/01-home.jpg)). Say: *"Thirteen classes at three schools today. This one is meeting now: the Warm-Up is open and closes by itself, and the exit ticket opens by itself before the bell."*

**1:30 Classes → Quillfen · Algebra II, Period 3** ([02](2026-12-27-administrator-walk-through/02-classes.jpg), [03](2026-12-27-administrator-walk-through/03-class.jpg)). Say: *"Who is working right now, and what today's lesson is."*

**2:30 All Classes → Tarnwick · Algebra I, Period 2 → View Full Gradebook** ([04](2026-12-27-administrator-walk-through/04-grades.jpg)). In **Assignment**, choose **Multi-Step Equations, Part 2** ([05](2026-12-27-administrator-walk-through/05-grades-lesson.jpg)). Say: *"One lesson from November: who finished, who did not start, and the class's average. Warm-Up, classwork, practice and exit ticket are separate columns, so a zero on the exit ticket does not hide behind good classwork."*

**4:00 TEKS & Mastery** ([06](2026-12-27-administrator-walk-through/06-teks-matrix.jpg)). Say: *"The same class by state standard, from work already graded. No extra test was given. A dash means the student has not answered a question on that standard; it is not a zero."* Slide the table sideways. Click a student.

**6:00 Item Analysis** ([07](2026-12-27-administrator-walk-through/07-teks-items.jpg)). Say: *"Every question with its standard, its DOK level, and how many got it on the first try. This is what a planning meeting can use on Monday: which question did the class miss, and what was it asking?"* Leave room for questions.

**7:30 Weekly Path** ([08](2026-12-27-administrator-walk-through/08-weekly-path.jpg)). Say: *"Each student has a few short practice sessions a week. The grade is mostly for doing them. The teacher can change how many, and which skills."* The class's teacher normally sets these. The administrator's account can change them too, so do not press the controls here.

**8:30 Administration → Accounts & sign-in.** Scroll to **Teacher accounts** ([10](2026-12-27-administrator-walk-through/10-teachers.jpg)). It is a long way down, past every student: type a name such as *Adeyemi* in the student search first ([11](2026-12-27-administrator-walk-through/11-student-accounts.jpg)) and it is one screen away. Say: *"A teacher is given access here and it can be taken away here. Below it is a record of who changed what."*

**9:30 Close.** Say: *"What would you need to see on this in your first month?"* Write down the answer.

**If asked "is every standard covered?"** Administration → Path content coverage → **Algebra I**, and scroll to the green box ([09](2026-12-27-administrator-walk-through/09-coverage.jpg)). These counts are real: the shipped question bank, counted by the server's own code. Algebra I 49 of 49, Algebra II 48 of 48, Grade 6 45 of 52, Grade 7 40 of 43, Grade 8 43 of 45. The same box says that 32 of Algebra I's 49 are at the full quality mark.

## Not in the product today

- A sign-in for a coordinator, a school administrator or a district administrator.
- A report by school or a district total: a class's school is not recorded, so here it is only in the class's name.
- One place to set calendars, bell times or marking periods for a district.

The numbers are made up. They are not results from any school.

## Open work, most serious first

1. **Analytics is empty after eight weeks of work** ([14](2026-12-27-administrator-walk-through/14-analytics-left-out.jpg)). So are the Mastery column on Students, Weekly Path's "Academic profile", and Demand & Complexity ([15](2026-12-27-administrator-walk-through/15-demand-left-out.jpg)). On main only TEKS & Mastery's matrix and items read lessons in today's format. `EV-1` and `EV-2` fill the rest, with one level for a student on every screen, and are switched off ([results](2026-12-27-one-level-on-every-screen.md)).
2. **Administration opens on repair tools** ([12](2026-12-27-administrator-walk-through/12-classes-and-rosters.jpg)), before the classes.
3. **"ROOT ADMINISTRATOR"** is program wording.
4. **Nothing by school.**
5. **Weekly Path says "On Track"** for a student with 1 of 4 sessions done and 40%. The word is about the week not being over.
6. **Teacher accounts come after every student account**, and by email address, not by name.
7. **"Permanently delete" on every student row**, as plain to press as "Edit name".
8. **"RIGOR UNKNOWN"** at the top of the gradebook, on every lesson here.
9. **Item Analysis shows program words**: "guidedPractice", "representationMatch", "B2".
10. **Path content coverage shows program words**: "Wheel standards", "crosswalk relationships", "pathQuestionBank". Its table breaks words in half ("Prod-uctio-n").
11. **Curriculum Pacing says "2026-27 district calendar is active"** for every class. It is the first district's own calendar.
12. **"Instructor Dashboard … eight class periods … inclusion supports"** heads every page, administrator or not.
13. **Library says "onTime"** and "Content V1" on lesson cards.
14. **Action Center lists 79 rows**, nearly all "Prepare grade export", when it is every teacher's at once.
15. **Large lists are slow.** Students, TEKS & Mastery and Accounts show every row at once.

Which of these have a patch, with pictures: [the small patches](2026-12-27-administrator-small-patches.md).

## What is the platform's and what is made up

- **Real:** every screen; the lessons (below); the question bank's counts; how a grade, a completion, an exit ticket and a week's Path goal are worked out (the shipped functions do it).
- **Made up:** who got which question right, on which try, and when. A fixed rule decides it, so the school is the same each time. What a student typed is not kept for the added lessons, so open one student's answers only for Elena Navarro's lesson *Two-Step Equations on the Balance* (Quillfen · Algebra I, Period 1).
- **Answered in the page, not by a server:** giving a teacher access, moving a student, changing a class, making an account. They follow the server's checks and its wording, and show on the next screen. Nobody is signed in or out by them. "Run AI connection check" says it is not connected.

## The lessons shown

Only MathMaster's own lessons are shown here: eight written from the state standards (`demoOwnLessons.js`), each in two parts, and the two-step balance lesson.

## Checking it

`npm run test:demo-administrator` drives the walk by these clicks while the demo is running (`SHOTS=<folder>` retakes the pictures). It fails on an error, a test word, a real district's name, a call with no answer, or a screen missing what it is shown for. It also fails when Analytics starts to fill: then put Analytics in the walk. `tests/platform/demoSchoolAdministrator.test.mjs` checks the people and the data. The browser check is run by hand, as the demo school's is.
