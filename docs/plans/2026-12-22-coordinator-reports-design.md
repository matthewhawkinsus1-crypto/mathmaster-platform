# What a coordinator from another district sees first: design

**For the owner. Design only: nothing here is built or switched on.** Written 22 December 2026 by the coordinator reports lane.

Read on: `main` at `3c11bfcef` and the demo school's branch, `claude/district-platform-phase2`, at `bed2fbb92`. Pages and code named below that are not on `main` are on that branch, and are marked "(demo branch)".

## In short

1. **Today a coordinator has nothing of their own.** There is no coordinator sign-in and no screen that covers more than one teacher. They would be shown a teacher's screens, or the root administrator's, which open on repair tools.
2. **Build one screen, "District view".** It answers five questions with counts by course, standard and campus. It names no student and no teacher.
3. **Build it first on a made-up district, inside Demo Experience, behind a switch that is off.** It reads no student record and stores nothing. A visitor sees the finished idea, plainly labeled as a sample.
4. **Real numbers come second, and need three things from you:** a coordinator role, a campus on every class, and a yes to storing one set of weekly counts. The reason for the stored counts is privacy, explained in part 3.
5. **Your yes is asked in part 5,** seven questions, each with a recommendation. Only the first is needed to start.

![The first screen, drawn](../handoffs/lanes/coordinator-reports-design/shots/20-design-first-screen.png)

*A drawing at 1366 by 768, not a real screen. Every number is made up.*

---

## What a coordinator can open today

**How each picture was reached.** I ran the demo school on this machine (`npm run demo:school`, demo branch), with made-up people only, in Chromium at 1366 by 768. It is the real app with stand-ins for the database and server, so it shows what screens look like. It does not prove what the real server or rules allow.

**The roles that exist in the demo school:** signed out, student, teacher, and root administrator (the teacher's address plus `&rootAdmin=1`). The code also has a district administrator label, switched off, with no screen. No other staff role exists.

### As a teacher

Reached by opening the fresh school, then the left menu item named.

| Screen | Question it answers | What it cannot answer | Empty or wrong in the demo | What a coordinator asks next |
| --- | --- | --- | --- | --- |
| [Home](../handoffs/lanes/coordinator-reports-design/shots/02-teacher-home.jpg) | What is happening in my class now? | Anything past today, or another teacher's class | Nothing wrong. It is a teacher's cockpit, not a report | "And across the campus?" |
| [Grades](../handoffs/lanes/coordinator-reports-design/shots/03-grades.jpg) (a class, then an assignment) | Who finished this one assignment? | Completion over a week, a course or a campus | "0 complete, 21 in progress", since the lesson is live. A "Rigor unknown" banner | "What share of assigned work gets done?" |
| [TEKS & Mastery, Student Matrix](../handoffs/lanes/coordinator-reports-design/shots/04-standards-by-student.jpg) (choose Algebra II) | How is each student doing on each standard? | How the class or course is doing on a standard: there is no total row | Opens on Algebra I, where most rows say "Insufficient". Labels are "Masters" and "Meets", which are state test words | "So which standard is weak?" |
| [Item Analysis](../handoffs/lanes/coordinator-reports-design/shots/05-item-analysis.jpg) (same page) | How did students do on each question? | The same by standard. The results columns are cut off at the right at this size | Program words: "guidedPractice", "developing · B2". Questions nobody has reached show 0% | "Can I see the question itself?" |
| [Demand & Complexity](../handoffs/lanes/coordinator-reports-design/shots/06-demand-says-never-asked.jpg) (same page) | What kind of thinking was asked for? | Nothing, in the demo | **It says DOK 1, 2 and 3 were "Never asked of this class". Item Analysis shows about 30 students answering DOK 1, 2 and 3 questions in that class.** | "Which of these is true?" |
| [CCMR Readiness](../handoffs/lanes/coordinator-reports-design/shots/07-college-readiness-empty.jpg) (same page) | Can students do this in exam wording? | Nothing, in the demo | All 30 students "No exam-style evidence" | "Is this used?" |
| [TEKS Registry](../handoffs/lanes/coordinator-reports-design/shots/18-standards-list.jpg) (same page) | Which standards are loaded? | Which have lessons, or have been taught | Fine | "Which of these do you have lessons for?" |
| Analytics, [top](../handoffs/lanes/coordinator-reports-design/shots/08-analytics.jpg) and [groups](../handoffs/lanes/coordinator-reports-design/shots/09-analytics-groups.jpg) | Who needs which kind of help? | Nothing, in the demo | Three dashes for SAT, ACT and TSIA2. Every strand "Not enough evidence". All 51 students "Establishing baseline", though 30 have finished work | "Is this broken?" |
| [Weekly Path](../handoffs/lanes/coordinator-reports-design/shots/10-weekly-path.jpg) (a class) | Who did this week's practice? | Past weeks, or a class total | Every student has 0 of 4 and 0%, and reads "On Track" | "On track for what?" |
| [Curriculum Pacing](../handoffs/lanes/coordinator-reports-design/shots/11-pacing.jpg) (a class) | Where is this class in the calendar? | Whether work matched the calendar, or anything about their own district's calendar | **It says "2026-27 district calendar is active". That calendar is the first district's own.** | "Whose calendar is that?" |
| [One student](../handoffs/lanes/coordinator-reports-design/shots/12-one-student.jpg) (Students, a name) | How is this child doing? | Not a coordinator's question | "0 skills with evidence" beside an assignment marked 93% complete | None. A coordinator should not need this |
| [Demo Experience](../handoffs/lanes/coordinator-reports-design/shots/13-demo-experience.jpg) | What would a set-up classroom look like? | Anything about a district | 9 students in 4 classes, "1 students" | "Do you have one for a district?" |
| [New teacher view, Home](../handoffs/lanes/coordinator-reports-design/shots/17-new-teacher-home.jpg) ("Try the new teacher view") | What needs me now? | The same limits as Home | Cleaner. The standards report is a level down, a tab named "Mastery" (read in the code, not opened) | "Where are the reports?" |

Also opened, with nothing a coordinator would use: Action Center (empty), Attendance History, Discipline Tracker, Grade Export, Secure Exams, Path Simulator, Student Access, Assignments, Library. I did not open Parent Contacts, Live Challenge, Math Tools Lab, Class & Bell Schedule or Google Classroom.

### As the root administrator

Reached with `&rootAdmin=1`, then **Administration** at the top. The teacher screens look the same.

| Tab | What a visitor sees |
| --- | --- |
| [Classes & rosters](../handoffs/lanes/coordinator-reports-design/shots/14-administration-first-screen.jpg) (opens first) | "Failures, last 14 days", crash reporting, and a yellow "Roster migration check" with a **Run migration** button. The classes are below |
| [Accounts & sign-in](../handoffs/lanes/coordinator-reports-design/shots/15-administration-accounts.jpg) | Creating, moving and erasing student accounts |
| [Path content coverage](../handoffs/lanes/coordinator-reports-design/shots/16-administration-coverage.jpg) | Release names, and "Support gaps 48". This is the nearest thing to a content report, in program words |
| Assignment AI health; Pre-production reset | A connection test; a page about deleting everything |

**No report of any kind is here.** Do not open Administration in front of a visitor.

### Signed out and as a student

[Sign-in](../handoffs/lanes/coordinator-reports-design/shots/01-sign-in.jpg) offers "I'm a student" and "I'm a teacher", and nothing for a coordinator. [Student Home](../handoffs/lanes/coordinator-reports-design/shots/19-student-home.jpg) holds only that student's own work.

### What is already built and not visible

**The pilot results report (demo branch, not on `main`) already does the hardest part.** It counts weekly active students and finished work, for a group of classes, with no names. Audits attacked its privacy rules six times. It has no screen, its switch is off for every district, and it says nothing about standards. This design reuses its rules. Its design page is `docs/plans/2026-12-11-pilot-results-report-design.md` (demo branch).

---

## 1. Who a coordinator is, and what they may see

**No such role exists.** The nearest two are both wrong for this job:

- **Root administrator:** sees every student and can erase accounts.
- **District administrator** (built in part, off): a teacher with extra powers. They see all of the district's students by name and can reset PINs. The design page gives "a district's math coordinator" as its example. I recommend against that: someone who wants patterns should not have to be given children's accounts.

**So a coordinator should be a third, smaller role: counts only.** No student, no class, no teacher, and nothing they can change.

What your rulings already decide:

| Your ruling | What it means here |
| --- | --- |
| Staff access to student data is yours to decide | No coordinator sees real numbers until you say so (question 2) |
| An administrator does not see a teacher's goals unless the teacher shares them (Q125) | No goals on this screen, not even a count |
| Administrators' rounded district counts of goals are out of the plan (Q129) | The same. I have not brought them back in another form |
| Goals and evidence are the teacher's, never dictated by administration (Q49) | No "teachers using goals" figure, and no T-TESS wording on this screen |
| Only the root administrator sees the class-by-class report (13 December) | No class rows. A campus with one teacher of a course is one class report under another name, so it is not shown either |
| Small numbers are left out when they would describe every student | The printing rule below |

### The printing rule

Taken from the pilot report, with the last three lines added:

- Student counts are rounded to 5. Percentages are worked out from the rounded counts.
- Nothing is shown about fewer than 10 students.
- **Nothing is shown for a course at a campus unless at least 2 teachers there teach it.** Otherwise the figure is about one teacher.
- **A campus that is not shown is not in the total either.** Otherwise anyone could subtract to find it.
- **A share that rounds to none or all is not shown.** It would say something about every student. (The pilot report does print 0% and 100%. This screen would be stricter.)

**May see:** counts and shares by course, standard, campus and week.
**May not see:** a student, a class, a teacher, a goal, a support plan, a grade, a typed answer, or any of these in a download.
**Campuses are in name order, never in score order.**

---

## 2. The first screen

Five questions, one screen, no scrolling at 1366 by 768. The drawing is at the top of this page. Its numbers come from one made-up set of students put through the printing rule, except the content counts, the week and the "14 and 9", which I chose by hand.

### Where every number comes from

"Kept today" means the record exists now. No screen adds it up.

| Panel | Number | Record it comes from | Kept today? |
| --- | --- | --- | --- |
| **1. Are students doing the work?** | Active each week | An answered question that week: `grades/{student}/evidenceEvents`, by `occurredAt`. Out of students on the roster: `grades/{student}`, `classId` | Yes |
| | Assigned work finished | Each question's status in `grades/{student}`, `gradesByAssignment`, against that class's assignments in `assignments`, `assignedClassIds` and due date. "Finished" means what the gradebook means | Yes |
| **2. Which standards need another look?** | Secure or Mastered | `studentMasteryProfiles/{student}`, `profiles[standard].mastery.status` | Yes |
| | "Of those with enough work" | The same record, leaving out "Not Enough Evidence" | Yes |
| **3. Does the work match our standards?** | 49 standards and the five groups | The course list in `functions/shared/texasStandards.mjs`: 13, 11, 12, 8 and 5 | Yes |
| | Had work assigned | The standard recorded on each question of the course's assignments | Yes |
| | Scope and sequence | Nothing. The only calendars in the product are the first district's, written into the code | **No** |
| **4. What does a teacher's week look like?** | The example week | Fixed sample content. It reads no teacher's record | Not a report |
| **5. What evidence of growth is there?** | Start and end check | Two scores on the same standards. Designed for the pilots, not built | **No** |
| | Standards with enough work, now and 4 weeks ago | `studentMasteryHistory/{student}`, `weeks`, the middle student | Yes |
| **All panels** | Course | `classes/{class}`, `course` | Yes |
| | **Campus** | **Nothing yet.** A school record is defined, but saving a class does not record which campus it is on | **No** |
| | "At least 2 teachers" | `classes/{class}`, `teacherOfRecord`. Used to decide what to hide, never shown | Yes |

### What makes the screen honest

- **"Needs another look", not "failing".** The number is about students with enough work to judge, and says so.
- **Panel 3 does not claim alignment to their scope.** It says what was assigned and that their scope is not loaded.
- **Panel 4 is an example, not surveillance.** The true answer to "show me a teacher's week" is to walk through a made-up one.
- **Panel 5 says "None yet".** Practice raises our mastery numbers whether or not anyone learned more, so they are never called growth.
- **It names the standard, not the test.** The last STAAR is in spring 2027 (December 2027 for end of course), and the course standards do not change with the new test. No test is named, and "Meets" and "Masters" are not used. Source: `docs/research/texas-adoption/` on `claude/lane-texas-adoption-research`.

### On a real district's first day

![The first screen on day one, drawn](../handoffs/lanes/coordinator-reports-design/shots/21-design-day-one.png)

*A drawing. A new district starts with no work, so each panel says when its first number will appear.*

### Where it fits in the first hour

The marketing lane's first ten minutes stand: open with the turning planes, then a student's steps. Then:

| Minutes | What the visitor sees | Ready today? |
| --- | --- | --- |
| 0 to 10 | The mathematics and one student's steps | Yes, in the demo school |
| 10 to 20 | **District view, sample district:** the five questions | **This design** |
| 20 to 35 | The teacher's week, walked through from panel 4 | Yes, by hand |
| 35 to 45 | The standards list, and the questions behind one weak standard | Partly: Item Analysis, with its program words |
| 45 to 60 | Their questions: privacy, what we do not have yet, a pilot | On paper |

---

## 3. Three concepts, ranked, and the first slice

| Rank | Concept | For | Against |
| --- | --- | --- | --- |
| **1** | **District view:** one screen, five questions | Answers what they came to ask. Can be shown on made-up data without touching a student record | Real numbers need a role, campuses and weekly counts |
| **2** | **Standards book:** each standard, its lessons and its actual questions, and what was assigned | A coordinator checks content first. It needs no student data | Large: every standard needs its evidence gathered, and the texas-adoption research says that is thin today. Best as the page behind panel 3 |
| **3** | **One-page brief:** a printed summary to take to a principal | Easy to carry into a meeting. The pilot report already works out much of it | Says nothing until a pilot has run for weeks. Best as District view's Print button |

### The recommendation

**Build District view, starting with the sample district in Demo Experience.** It becomes the center of the first hour, and concepts 2 and 3 grow out of it later. The code that adds up the sample is the same code that would later add up real counts, so the demo cannot promise a number the product cannot make.

### Slice 1: the sample district, behind a switch, off

**What it does.** Demo Experience gets one more tab, "District". It shows the drawing above for a made-up district, always labeled as a sample.

**What it reads:** a made-up list of students shipped with the screen. No database, no server function, no rule, no index.
**What it stores:** nothing.
**Who can open it, once on:** anyone who can open Demo Experience, which is every teacher, including the current district's. That is why turning it on needs your yes.

**Files, as a list for the integrator:**

| File | Change |
| --- | --- |
| `functions/shared/coordinatorReport.mjs` | New. The calculation and the printing rule. Pure: no database. No server function loads it in this slice |
| `src/demo/demoDistrictSample.js` | New. The made-up district |
| `src/components/demo/DemoDistrictView.jsx`, `demoDistrictView.css` | New. The screen, fetched only when its tab is opened |
| `src/platform/demo/districtViewSwitch.js` | New. The switch, off |
| `src/components/demo/DemoExperience.jsx` | Changed. One tab, present only with the switch on |
| `vite.config.js` | Changed. One line, so that with the switch off the new code is left out of the build |
| `tests/browser/teacherWorkflow/vite.config.mjs`, `vite.production.config.mjs` | Changed. Lets the demo school be started with the switch on |
| `tests/platform/coordinatorReport.test.mjs`, `coordinatorReportPrintingRule.test.mjs`, `demoDistrictView.test.mjs` | New. The numbers, the printing rule over many made-up districts, no names, and no way to open it with the switch off |
| `docs/plans/switch-ledger/` | The record the ledger script writes |

None of these is on the integrator's reserved list as given to this lane, except that `docs/plans/switch-ledger/on-main/` stays the integrator's to file.

**Cost: less than one day of a lane's time.** Writing it is the small part. Most of the day is the full test suite, two builds compared byte for byte, and a browser check at 1366 by 768. The audit and the wait to merge come on top, and I cannot estimate those.

**Done means:** with the switch off, the built site is byte for byte `main`'s by content; with it on, nothing is added to the first load.

### Slice 2: real counts, only after your answers

| Needed | Why | Whose |
| --- | --- | --- |
| A coordinator role that sees counts only | None exists | You (question 2), then `functions/shared/platformRoles.mjs`, `functions/shared/districtTenancy.mjs` and the sign-in code: the integrator's |
| A campus on every class | Nothing records it | `functions/shared/classModel.mjs`, `functions/accountsFunctions.js`, and the class screens: the integrator's |
| Weekly counts, stored once | See below | You (question 3) |
| One server function to read them, and one weekly job to write them | The browser must never receive student records to add up | New functions, named for you before they are built; `functions/shared/districtFeatures.mjs` and `firestore.rules`: the integrator's |
| The pilot report's code on `main` | Its counting and printing rules are reused | You: it is waiting for your decision after January |

**Cost: about two days of a lane's time once those are answered,** a rough figure, plus an audit of the kind the pilot report had. That audit took six passes.

**Why store counts, when storing nothing would be simpler?** Because adding up live records leaks. If a coordinator looks on Monday, one student leaves, and they look again on Tuesday, the difference is that student. Rounding alone did not stop this; the pilot report's audits showed it. The fix was to count each week once, after it ends, and keep only the counts. A stored week holds no student and no name.

---

## 4. What must not be built

| Not this | Why |
| --- | --- |
| A list of teachers, ranked or not, or a filter by teacher | It turns a teaching tool into a rating. Teachers would stop using it honestly |
| A class-by-class view for coordinators | You kept that for the root administrator |
| Anything about goals, or "evidence for appraisal" | Q125, Q129 and your goal-setting ruling |
| A door from a count to the students behind it | Every privacy rule on the screen would be worth nothing |
| Counts for special education, 504, English learners or any other group | Groups are small, and the figure could point at one child |
| A predicted test score, or "on track to pass" | We have no evidence for it, and the test is changing |
| "Growth" from our mastery numbers | They rise with practice alone |
| "Aligned to your scope" before their scope is loaded | It would be untrue. Today it would show the first district's calendar |
| A check that a district requires of all students, offered as standard | From 2027–28 state law bars most of these in grades 3 to 8 and limits them in other grades. This is a point for your lawyer, not a legal opinion |
| A campus league table, or red and green coloring by campus | It invites blame, and small differences here mean little |
| Free choice of dates, periods or student groups | Enough choices let anyone subtract their way to one student |
| Showing the sample without its label | A visitor could take made-up numbers for results |

---

## 5. Questions for the owner

The integrator gives these their Q numbers. **Only CR1 is needed to start.**

**CR1. May we build slice 1: "District view" on a made-up district, inside Demo Experience, switched off?**
Recommended: **yes.** It touches no student record. Turning it on, opening a pull request and merging are each asked later.

**CR2. When real numbers come, should a coordinator be a new role that sees counts only, separate from the district administrator?**
Recommended: **yes.** They can do their job without any child's name or account. If no, the only way in is a role that sees every student.

**CR3. May the product store one set of counts per week for a district, with no student or teacher in it?**
Recommended: **yes, when slice 2 is built.** It is new stored data, but it is what keeps one student's leaving from showing.

**CR4. Should a campus be hidden for a course when only one teacher there teaches it?**
Recommended: **yes.** The cost is real: small campuses will often see "not shown". The other choice reports on one teacher under a campus's name.

**CR5. May campuses be shown side by side at all?**
Recommended: **yes, in name order, with no ranking or colors.** "Is this one campus or all of them?" is a question a coordinator truly has.

**CR6. Should the class record gain a campus before a second district's classes are made?**
Recommended: **yes.** It is one field, and filling it in later means going back over every class.

**CR7. Is District view part of the product for every district, or a paid extra?**
Your decision alone. My suggestion: **part of the product,** because every coordinator will ask for it in the first meeting.

---

## What I did not do

- I wrote no product code and ran no test suite, because nothing in the product changed.
- I did not open the real site, the emulators or any real record. What the server and rules allow is read from the code, not tested.
- I did not fix the disagreement between Demand & Complexity and Item Analysis. Traced since: it is a fault in the product, not the made-up data. The cause is on the [lane page](../handoffs/lanes/coordinator-reports-design.md).
- I have not asked a real coordinator. The five questions come from the lanes lead's brief and the marketing and Texas adoption pages.
