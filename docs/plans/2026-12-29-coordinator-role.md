# A coordinator's own role

**Date:** 29 December 2026. **Lane:** `claude/lane-company-sign-in-design`.
**Status:** design only, for audit one and then the owner. Nothing here is built. It follows the owner's Q689.
**Read from:** commit `9c9f13f819e7`, with the district rules on. What the code does today was read, not run; section 11 lists the tests that would prove the design.

## In short

An instructional coordinator gets a role of their own. They see how each class in their district is doing, with no student's name, and they can put lessons in the Library for the district's teachers. They can change nothing else. The numbers are counted once a week by the server and stored as rounded counts, and a class too small to hide a child in is not shown. The main choice is the same as for the company's visit: this sign-in never reaches the database. It asks the server, and the server answers a short, fixed list of questions. So "no student names" does not depend on hiding a column: no answer has a name in it to hide. The district's own administrator appoints a coordinator and takes the role away. Someone who also teaches keeps their teacher sign-in and gains one more page.

## 1. What is settled already

Nothing below is designed twice.

| Settled by | What | Used here as |
| --- | --- | --- |
| **Q689** | A read-only role: class results, no student names | This design |
| **The walk of 29 December** | A coordinator today is a teacher with no class. They see nothing of the district; their Library lessons do reach its teachers | The starting point. Its two wording patches are the integrator's |
| **The coordinator reports design** (22 December) | A coordinator is not an administrator and gets counts only; the five questions they ask; what must never be built | Followed, but for one thing (below) |
| **The pilot report** (11 to 13 December, audited six times; not on `main`) | How a class number is printed so that it does not describe a child; weeks counted once and stored | Its rules are taken whole, with one made stricter |
| **The school administrators' design** (18 December, approved; built, off, not merged) | How a person who works for a school but teaches no class signs in | The same way of signing in |
| **The company sign-in design** (today) | The database closed by one line, and a short list on the server | The same two locks |
| **The two "first hour" walks** and the coordinator and administrator walk | What a visitor finds wrong on a teacher's or administrator's screens | Not repeated. Their patches stand |

**One thing changes.** The reports design advised against showing a coordinator any single class, and on 13 December the owner kept the pilot's class-by-class report, which has teachers' names in it, to the root administrator. Q689 is newer, and asks for results per class. So classes are shown here, **without the teacher's name** (question 1). The pilot report itself stays as it was ruled.

**Still waiting, as the owner said:** results by school and for the whole district. The made-up "District view" built for the demo (off, not merged) is that later piece.

## 2. What a coordinator sees first

A page called **Class results**.

> **Class results**
> How each class in your district is doing. No student is named here, or anywhere you can go.
> Counted on Sunday, 10 January. The next count is on Sunday, 17 January.

Under it, the district's classes, grouped by course, in name order, never in order of results:

| Shown for each class | Example |
| --- | --- |
| Its name, course and level, and period | Algebra I, Room 14 · Standard · Period 3 |
| Its school, once classes carry one | |
| Students, to the nearest 5 | about 25 |
| Active this week | 80% |
| Assigned work finished | 65% |

Pressing a class opens it: the same two figures week by week, each standard with the share of students who are Secure or Mastered, and each lesson with the share who finished and the share of those at the district's passing score.

**Never on it:** a student, a teacher's name (question 1), an average or a highest or lowest score, a ranking, red and green colors, a goal, a support plan, discipline, attendance, a typed answer, or a Test the teacher has not released.

**The menu has five places:** Class results, Library, Standards, Math Tools Lab, Demo Experience.

**The first day.** With nothing counted yet: "The first count is on Sunday, 17 January. Until then, look at the Library or the Demo Experience." Both are links.

## 3. Which screens serve them

| Screen | Serves as it is? | Why |
| --- | --- | --- |
| **Demo Experience** | Yes | Made-up people only. The walk called it the best thing to show a coordinator |
| **Math Tools Lab** | Yes | Reads nobody's record |
| **Standards list** (the "TEKS Registry" part) | Yes, taken out of its page | The rest of that page is about named students |
| **Library** | The list and its look, yes. It is given its lessons by the server, and its buttons are fewer | Today's page reads and saves straight to the database |
| **Lesson review**, before a lesson is saved | The look, yes. Saving goes to the server | The same |
| **Class results** | **New** | No screen has it |
| Path Simulator | Not at first | It works from the lessons and question bank, which this sign-in cannot read. It can be added later as its own question to the server |
| Home, Students, Grades, Grade Export, Analytics, Mastery by student, Action Center, Parent Contacts, Discipline, Attendance, Weekly Path, Secure Exams, Live Challenge, Google Classroom, Student Access, Administration | **No** | They are about a teacher's own students, or about running a district |
| Class & Bell Schedule, Curriculum Pacing, folders | **No** | Saving there changes settings for others. Seeing the calendar waits for the calendar of each district |

None of the unused pages is loaded for a coordinator. Hiding them is tidiness. Section 4 is what refuses.

## 4. How "no student names" is held

**The database refuses this sign-in everything.** The company design adds a line to the check that every open rule passes through. One more condition is added there: a sign-in whose role is coordinator is answered no. Audit one has run that line for a company visit, and every try was refused. This new condition has not been run.

**The server refuses it everything but these.** All 256 functions a page can call run inside one wrapper. For a coordinator's sign-in, the wrapper asks for the function's name on this list and refuses the rest before they start. A function added next year is refused until someone puts it on the list.

| What a coordinator may ask | What comes back |
| --- | --- |
| **Who am I?** (at sign-in) | Their role and their address |
| **Class results: the classes** | Section 2's list, from stored weekly counts |
| **Class results: one class** | The same, for one class of their district |
| **Library: the list** | Each lesson's title, course, standards, folder, and "in the Library" or "given to a class" |
| **Library: one lesson** | Its questions, answers and settings. **Never** the parts of a lesson that can name a student: who was excused, given it again, given more tries, or added to a Test by name. Each field that may be sent is listed by name, so a new one is left out until added |
| **Library: save, change or delete their own lesson** | Done, or why not |
| Report a crash; which version is running | As for everyone |

**The numbers cannot name anyone either:**

- The answer has no field for a name, a student number or an account. A list fixes every field it may have.
- The page's answer comes from **stored counts**, not from students' records. The function that answers does not read a student's record at all. Only the weekly count does, and no page can start it.
- The stored counts hold no student, and no list of students.

**When a number would describe a child.** These are the pilot report's rules, already tested by six audits:

- **Nothing is shown with fewer than 10 students behind it.** That goes for each figure, not only the class: a standard only 7 students have enough work on says "not shown".
- **A class under 10 shows no numbers.** It is listed, with "Too few students to show results". If a class drops under 10, it stops from that week on, even if it grows again. Nothing is stored for such a week but the fact that it is not shown.
- **Student counts are rounded to the nearest 5,** and each share is worked out from the rounded counts.
- **A share that comes to none or all is not shown.** It would say something about every student in the class. (This one is stricter than the pilot's.)
- **Each week is counted once, after it ends, and never again.** A student who joins, leaves or is deleted does not change a week already counted.
- **No totals.** No line adds the classes together, so nothing can be worked out by taking one from another.
- **No choosing** dates, groups of students or supports.

What this gives is a coarse number about at least ten students. It does not promise that someone who already knows a class well could never guess more.

**Where the numbers come from**

| Number | Record it is counted from |
| --- | --- |
| Active this week | An answered question that week, for the students on the roster |
| Assigned work finished | The gradebook's own meaning of finished, for lessons due that week, as it stood when the week was counted. Work finished later is not added |
| Secure or Mastered, by standard | Each student's mastery record, leaving out those without enough work. The page says so |
| A lesson finished, and at the passing score | The lesson's recorded results, once every part that needs a teacher's release has it |

## 5. The Library

**As now, for them:** they can bring in a lesson file, review it, and save it to the Library. The district's teachers find it and give it to their classes.

| They want to | Answer |
| --- | --- |
| Save a new lesson to the Library | Yes. It can never be saved straight to a class |
| Change or delete **their own** lesson while no class has it | Yes |
| Change it once a teacher has given it to a class | No. It is that teacher's now, as today. They can save a new copy |
| Change, date, file, delete or give a **teacher's** lesson | No |
| Change another coordinator's lesson | No |

- **The server remembers whose it is** in a record of its own that no browser reads or writes. The lesson does not carry the coordinator's address.
- **A teacher may still change a Library lesson that no class has,** as today. The coordinator then sees "Changed by a teacher".
- **The server runs the same checks on the lesson that the page runs,** and saves only a Library lesson.
- **Not at first:** making a lesson with the built-in AI, turning in a PDF, and making folders. They may choose an existing folder.

## 6. A school, or the district

**A coordinator belongs to the district.** One person, one district, as decided on 9 December. At launch they see every class in it.

**A district with several schools** needs two things more. Both wait for a class to record its school. That is built in the school administrators' patches, and is not merged.

1. **The list shows each class's school,** and can be grouped by it, in name order.
2. **A coordinator may be kept to some schools.** Their staff record then lists them. The server shows those schools' classes only. A class with no school recorded is not shown to them, and an administrator is told how many there are.

The record always says which it is, "the whole district" or a list. An empty list means no classes, never all of them.

There is no number for a school here. That is one of the reports that wait. A school with one Algebra I class still shows that class as a class, and nothing as a school.

## 7. Who appoints one, and who takes it away

**The district's own administrator,** on the Accounts page, beside "Add a teacher": **Add a coordinator**. It asks for the Google address, and whether they also teach a class. This gives less than adding a teacher does, which an administrator may already do.

- Until that role is live, an operator does it at the owner's terminal, with the same checks. In the current district it is today's root administrator.
- **The company account cannot appoint one,** in setup or after. A coordinator cannot appoint anyone.
- **Refused:** an address on another district's staff, one linked to a student's account, one on the company list.
- **A teacher who still has classes** cannot be made a coordinator who does not teach. Their classes are given to someone first.
- Both acts are written in the district's log, with who did it.

**Taking it away**

| | How fast |
| --- | --- |
| Any question to the server | The next one is refused. The staff record is read fresh each time, not trusted from the sign-in |
| Results already on an open page | They stay until the page asks for something, at most a minute, and then clear. They name no student |
| Reaching the database directly | Never possible |
| Signing in again | A person who does not teach is turned off, so they do not come back as an ordinary teacher. A person who teaches stays a teacher |
| Their lessons in the Library | They stay. Teachers may be using them |

**Changing a teacher into a coordinator** signs them out everywhere, so that they come back with the new role.

## 8. Beside the other roles

| | Student names | Results | Changes |
| --- | --- | --- | --- |
| **Teacher** | Their own classes | Their own, exact | Their own classes and lessons |
| **District administrator** | All, in accounts | None by this design | People and classes |
| **School administrator** (built, off) | Hall passes at their school | None | None |
| **Coordinator** | **None** | **Every class, rounded** | **Their own Library lessons** |
| **Company visit** | The list; one record with a reason | Only in that one record | None |

- **Nothing is borrowed.** The coordinator's sign-in carries the role "coordinator" and the district, and nothing else. It is not a teacher's with things hidden. Everything that asks "is this a teacher?" or "an administrator?" answers no.
- **Nobody gains by it.** Class results do not appear for a district administrator or in a company visit. Either would be its own yes from the owner.
- **They cannot be given a class.** The check for a class's teacher says no. So the harm the walk found, a class taken from its teacher so that a coordinator could look at it, cannot happen.
- **Not two such roles at once.** Someone who teaches nothing is a school administrator or a coordinator, not both, at launch.

## 9. Someone who teaches and is a coordinator

One person, one sign-in, one district.

- **They sign in as a teacher, as today.** Their classes, students and grades are unchanged.
- **They gain one place in the menu: Class results,** with the same rounded numbers and the same rules. The server gives it because their staff record says coordinator, and reads that record each time.
- **Their own class** appears there like any other, rounded. Its exact numbers are on their own pages.
- **They see no other teacher's students,** and no name in Class results.
- **They keep what every teacher can do,** the Library and the shared settings included. The two locks of section 4 are for a coordinator who does not teach. For this person, what protects other classes' students is what protects them from any teacher today, and that Class results has no names in it.
- **If they stop teaching,** the administrator marks it, once their classes are given to someone. From the next sign-in they are a coordinator only.

## 10. What it needs outside the website

Nobody writes these yet. The lanes lead names them on the board for the integrator.

| # | Where | What | Why |
| --- | --- | --- | --- |
| **K1** | `functions/shared/platformRoles.mjs` | The role `coordinator` for a staff record; the switch `ROLE_SWITCHES.coordinators`, off; the list of functions it may call | One place that says what the role is |
| **K2** | sign-in label: `resolveSignedInRole` and `signInRoleClaims` | A staff record marked coordinator, who does not teach, signs in as `{ role: 'coordinator', district }`, before the teacher check. Never without the district | Not a teacher's sign-in. As the school administrators' S-2 |
| **K3** | `functions/lib/districtRequest.js`, the wrapper | A coordinator's sign-in: refuse a function not on the list; read the staff record fresh; refuse if the role is off or the district differs | Section 4, and removal at the next request. The same place as the company's C2 |
| **K4** | `functions/shared/districtTenancy.mjs` | Where a coordinator's own record is: the staff list, by verified address | Their district is read from it, as a teacher's is |
| **K5** | `isAuthorizedTeacher`, `functions/accountsFunctions.js:94` | No, for a staff record that does not teach | They cannot be given a class. The school administrators' S-6 does the same: one change for both |
| **K6** | `functions/`, new | `coordinatorResults`: the list and one class, from stored counts | Section 2 |
| **K7** | `functions/`, new weekly job, and a shared file for the counting | Counts each class's week once, after it ends, in each district with the feature on. Uses the pilot report's counting and printing rules | A page must never cause students' records to be read. The pilot's code is not on `main`; it must land, or its rules file must |
| **K8** | `functions/`, new | `coordinatorLibrary`: list, open, save, change, delete | Section 5 |
| **K9** | `functions/`, new | `setCoordinator`: add, take away, say whether they teach. Uses the company design's checks on an address (C6) | Section 7. Needs piece 1's X1 for a district administrator |
| **K10** | `districtTenancy.mjs`' lists, the tenancy inventory, the data map, the export and the deletion | Two new collections, both the district's own: `classWeekResults` (counts only) and `coordinatorLessons` (whose lesson it is) | They leave with the district and are deleted with it |
| **K11** | `functions/shared/districtFeatures.mjs` | A feature, `coordinatorResults`, off for every district. No existing setting may need it | A district is not counted until it is turned on for it |
| **K12** | `scripts/` | The operator's form of K9; a readiness line | Until an administrator can do it on screen |
| **R4** | `firestore.rules`, `signedIn()` | A third condition, beside the company's R1 and R3: a sign-in whose role is coordinator is not "signed in" | The database refuses it everything |
| **R5** | `firestore.rules` | The two new collections: no browser reads or writes them | Said outright |
| **I2** | `firestore.indexes.json` | `classWeekResults` by district and week | The list is one question, not one for each class |

- **R1, R3 and R4 are one line** and should be measured together, heaviest requests included.
- **A difference from the school administrators' design,** which stays as approved: its sign-in may read a few things any student can read, and waits for two settings. With R4 a coordinator reads none of them and waits for neither.
- **The website:** the pages above, loaded only for this role, so nobody's first page grows. The start of the app must ask the server again for this role, as it does for a teacher.
- **Order:** K1 to K5 and R4, R5 off; the index; the counting for one made-up district; K6 to K9; the pages; then the role and the feature, each on the owner's yes. The demo district first.
- **Way back:** the feature off, or the role's switch off. The people become nobody until it is on again, not teachers: with the switch off, a staff record marked as not teaching must be refused.

## 11. The tests that would prove it

Each is broken once on purpose, to see it fail.

| Rule | Test |
| --- | --- |
| The database refuses a coordinator everything | Rules emulator: read, list, create, change and delete in every collection, district rules on and off. All refused. A new collection must join |
| R4 changes nobody else | The existing rules suites, unchanged, heaviest saves included |
| The server refuses what is not listed | A list made from the code: every function, called as a coordinator, is refused before it starts, but for the named few |
| No name in any answer | A made-up district whose names, ID numbers, addresses and typed answers are all marked words. None is in any answer, under any field. The fields are fixed by name |
| The page reads no student | `coordinatorResults` runs with students' records made unreadable, and still answers |
| The printing rule | Hundreds of made-up districts, worked out again by separate code: no figure on fewer than 10, no count that is not a multiple of 5, no 0% or 100% |
| A small class | Classes of 1, 9 and 10; one that drops to 9 and grows again; a class of 25 where 7 have work on a standard |
| A week is counted once | A student leaves, moves or is deleted: every earlier week is the same. The count run twice stores once |
| Nothing unreleased | A finished Test not yet released is in no figure |
| One district | Two districts: neither coordinator sees the other's class, lesson or week, by list or by id |
| Some schools only | Sees those; not another school's; not a class with none; an empty list sees nothing |
| The Library | Their own lesson: saved, changed, deleted. Given to a class: refused. A teacher's: refused. Straight to a class: refused. A lesson that names students in its settings is opened: none of it comes back |
| No class for them | Made a class's teacher: refused. A teacher with classes made a coordinator who does not teach: refused |
| Taking it away | The next question is refused. Their next sign-in is refused, not a teacher's |
| A teacher who coordinates | Every teacher answer as before; Class results answers, with no names; after the role is taken, it is refused and the rest is unchanged |
| Who may appoint | A district administrator, own district: yes. A teacher, a coordinator, a company visit, another district's administrator: refused |
| No one else gains | Class results asked as a teacher, administrator, student and company visit: refused |
| Off means off | Switches off: today's answers from every function, the same built website, nothing counted |
| In a browser | The first day, a normal week, a small class, the Library, the role taken away; laptop, Chromebook and phone |

## 12. What is not in it

- **Results by school and for the whole district,** and the made-up District view. After launch, as the owner said.
- **Any student, by name or by number.** There is no reason box here, as there is for the company. A coordinator who needs a student's record asks the teacher.
- **A teacher's name, a list of teachers, or a comparison of teachers.**
- **Goals, supports, discipline, attendance,** or counts of any of them.
- **"Growth", and predicted test scores.** Mastery rises with practice alone.
- **A download or a printed page.** What leaves the screen is a question of its own, later.
- **Question-by-question results of a Test.** Built for a Test's own teacher and off.
- **The calendar for each district, and the two lesson wordings.** The integrator's.
- **Who may save the district's course list and bell times.** Left open by the walk; this role cannot.
- **A coordinator's button on the front page.** They sign in with Google under "I'm a teacher", as staff do today. The sign-in screens are the integrator's.

## 13. Questions for the owner

Each is yes or no. The design is written as if each answer is yes.

1. **Should the teacher's name be left off each class?** Recommended: yes. The class's own name and period are enough to find it. A coordinator will often know whose it is, but the page should be about the class, and not read as a rating of the teacher.
2. **Should a class with fewer than 10 students show no numbers at all?** Recommended: yes. It is the rule you accepted for the pilot report. The cost: small classes stay blank.
3. **May the server count each class once a week and keep those counts, with no student in them?** Recommended: yes. It is new stored information, and it is what keeps one student's leaving from showing.
4. **Should those weekly counts be kept as long as the district is with MathMaster, then deleted with its other records 30 days after its contract ends?** Recommended: yes.
5. **May a district's own administrator appoint a coordinator and take the role away, without asking MathMaster?** Recommended: yes. They can already add teachers, who see names. Every change is in their log.
6. **At launch, should a coordinator see every class in the district, with "only some schools" added once classes record their school?** Recommended: yes.
7. **Should a district's administrator, and MathMaster's own visit, stay without these class results for now?** Recommended: yes. You have not said they may see them.
8. **Should results be on the screen only at launch, with no download and no print button?** Recommended: yes. A page that leaves the screen is hard to take back.

Already decided and not asked: a role of its own, read-only, class results without student names, the Library as now (Q689); one person, one district; reports by school and district wait.
