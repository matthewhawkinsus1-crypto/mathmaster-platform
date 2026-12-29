# A coordinator's own role

**Date:** 29 December 2026. **Lane:** `claude/lane-company-sign-in-design`.
**Status:** design only, for audit one and then the owner. Nothing here is built. It follows the owner's Q689.
**Read from:** commit `9c9f13f819e7`, with the district rules on. What the code does today was read, not run; section 11 lists the tests that would prove the design.

## In short

An instructional coordinator gets a role of their own. They see how each class in their district is doing, with no student's name, and they can put lessons in the Library for the district's teachers. They can change nothing else. The numbers are counted by the server at set times and stored as counts, with no student in them, and a class too small to hide a child in is not shown. The main choice is the same as for the company's visit: this sign-in never reaches the database. It asks the server, and the server answers a short, fixed list of questions. So "no student names" does not depend on hiding a column: no answer has a field for a name, and the text that teachers type is left out of the results. The district's own administrator appoints a coordinator and takes the role away. Someone who also teaches keeps their teacher sign-in and gains one more page.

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
> How each class in your district is doing. Students are not named.
> Counted on Sunday, 10 January. The next count is on Sunday, 17 January.
> *Not shown* means fewer than ten students, or the same result for everyone.

Under it, the district's classes, grouped by course, then by level and period, never in order of results:

| Shown for each class | Example |
| --- | --- |
| Course, level, period, and the class's number | Algebra I · Standard · Period 3 · Class 14 |
| Its school, once classes carry one | |
| Students, to the nearest 5 | about 25 |
| Active this week: students | 80% |
| Assigned work finished: pieces of work, not students | 67% (about 50 of 75) |

**The class's number** is given by the server and stays the same. The name a teacher or administrator typed is not shown (question 2): it often holds the teacher's name, and could hold anything. A coordinator who needs to know which class is number 14 asks their administrator, whose Classes page shows the number.

Pressing a class opens it:

- the two figures above, week by week;
- each lesson that has been counted, called by its standards and its last day, not its title: the share who finished, and of those, the share at the district's passing score;
- each standard, with the share of students who are Secure or Mastered, as it stood at the end of the last marking period.

**Never on it:** a student, a teacher's name (question 1), a class's or lesson's typed name, an average or a highest or lowest score, a ranking, red and green colors, a goal, a support plan, discipline, attendance, a typed answer, or a Test the teacher has not released.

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

**The database refuses this sign-in everything.** The company design puts one label on a sign-in that says until when it may use the database. A coordinator's says "never", as a visit's does. Audit one ran that in the rules emulator, and nobody carrying it was let in anywhere. The full rules suite passed with it, 612 of 612, on commit `c7d76ab2144f`.

**The server refuses it everything but these.** All 256 functions a page can call run inside one wrapper. For a coordinator's sign-in, the wrapper asks for the function's name on this list and refuses the rest before they start. A function added next year is refused until someone puts it on the list.

| What a coordinator may ask | What comes back |
| --- | --- |
| **Who am I?** (at sign-in) | Their role and their address |
| **Class results: the classes** | Section 2's list, from the stored counts |
| **Class results: one class** | The same, for one class of their district |
| **Library: the list** | Each lesson no class has: title, course, standards. And their own lessons, with "in the Library" or "in use by a class" |
| **Library: one lesson** no class has | Its questions, answers and settings. **Never** the parts of a lesson that can name a student: who was excused, given it again, given more tries, or added to a Test by name. Each field that may be sent is listed by name, so a new one is left out until added |
| **Library: save, change or delete their own lesson** | Done, or why not |
| Report a crash; which version is running | As for everyone |

**Typed text, said plainly.** A lesson's title and its questions are written by teachers, and nothing can stop a teacher from typing a name into one. A coordinator sees that text in the Library, and so does everyone the lesson is given to. That is the one place. Folder names are typed too, so they are not sent. A lesson that a class has is not listed (question 3): it is a teacher's work with their own students.

**The numbers cannot name anyone either:**

- The answer has no field for a name, a student number or an account. A list fixes every field it may have. None of them is text a person typed: courses, levels, standards and dates come from fixed lists, and the class number from the server. (A school's name, when classes carry one, is typed by MathMaster's operator or in setup.)
- The page's answer comes from **stored counts**, not from students' records. The function that answers does not read a student's record at all. Only the counting job does, and no page can start it.
- The stored counts hold no student, and no list of students.

**When a number would describe a child.** These are the pilot report's rules, already tested by six audits:

- **Nothing is shown with fewer than 10 students behind it.** That goes for each figure, not only the class: a standard only 7 students have enough work on says "not shown".
- **A class under 10 shows no numbers.** It is listed, and every figure says "not shown". If a class drops under 10, it stops from that week on, even if it grows again. Nothing is stored for such a week but the fact that it is not shown.
- **Counts are rounded to the nearest 5,** and each share is worked out from the rounded counts. So "active" for about 25 students can only be 20, 40, 60 or 80%. "Work finished" counts pieces of work, students times lessons, so it moves in smaller steps.
- **A share that comes to none or all is not shown.** It would say something about every student in the class. (This one is stricter than the pilot's.)
- **"Not shown" is the only word used,** whether it was too few, none or all, so the word itself says nothing. The stored record does not say which either.
- **Each thing is counted once, at a set time, and never again** (below). A student who joins, leaves or is deleted does not change what is already counted.
- **No totals across classes.** No line adds the classes together. The one total inside a class, work finished that week, is made only from lessons that are shown.
- **No choosing** dates, groups of students or supports.

What this gives is a coarse number about at least ten students. It does not promise that someone who already knows a class well could never guess more.

**What is counted, when, and what is kept**

| Number | Counted from | When | Kept |
| --- | --- | --- | --- |
| Active this week | Students on the roster with an answered question that week | Once, the Sunday the week ends | Every week |
| A lesson: finished, and at the passing score | The students it was given to, and the gradebook's own meaning of finished | Once, the first Sunday after its last day to turn in. If part of it waits for the teacher's release, the first Sunday after that; if that has not come in four weeks, never | Every lesson |
| Assigned work finished | The lessons counted that Sunday **that are shown**, added together. A lesson that is "not shown" is left out, and so is its work | The same Sunday | Every week |
| Secure or Mastered, by standard | Each student's mastery record, leaving out those without enough work. The page says so | Once, the Sunday after a marking period ends | **The latest only.** The one before is deleted |

- **Why standards are not weekly.** They are running totals: each week holds all the weeks before it. Two counts a week apart would differ by a few students' work. Two counts a marking period apart differ by the whole class's.
- **Work finished after a lesson is counted is not added.** The page says so.
- **A hidden lesson is not in the week's total either.** Otherwise it could be worked out from the total and the lessons shown. The page says: "Lessons that are not shown are not in this figure."
- **The pilot's audits covered weekly activity and finished work. They did not cover lessons one by one, or standards.** Those two are new here. The rules for them must be attacked by an audit, as the pilot's were, before anything is built on them. If they do not hold, the page opens with the first and third rows only.

## 5. The Library

**As now, for them:** they can bring in a lesson file, review it, and save it to the Library. The district's teachers find it and give it to their classes.

| They want to | Answer |
| --- | --- |
| Save a new lesson to the Library | Yes. It can never be saved straight to a class |
| Change or delete **their own** lesson, while no class has it and no teacher has changed it | Yes. The server checks both in the same step as the save or the delete |
| Change it once a teacher has given it to a class | No. It is that teacher's now, as today. They can save a new copy |
| Change, date, file, delete or give a **teacher's** lesson | No |
| Change another coordinator's lesson | No |

- **The server remembers whose it is** in a record of its own that no browser reads or writes. The lesson does not carry the coordinator's address.
- **A teacher may still change a Library lesson that no class has,** as today. From then on the coordinator cannot change or delete it. They see "Changed by a teacher" and can save a new copy of their own.
- **The server runs the same checks on the lesson that the page runs,** and saves only a Library lesson.
- **Not at first:** making a lesson with the built-in AI, turning in a PDF, and folders. Their lessons are saved in none, and a teacher may file them.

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

**Changing a teacher into a coordinator** takes an hour to be complete, and the page says so.

- Pressing it signs them out everywhere. But a pass their teacher sign-in already holds keeps working until it runs out, **up to an hour**, at the database and at the server's functions. In that hour it can do what a teacher with no class can do.
- So the new role starts an hour later. Until then they are told: "Your coordinator access starts at 3:40." They are never both at once.
- Someone new, who never signed in as a teacher, starts at once.

**How they are stored.** A coordinator who does not teach is kept on the staff list as **not active as a teacher**, with the role beside it. Every check of "is this a teacher?" already refuses a person who is not active, on this release and on older ones. The Accounts list shows them as a coordinator and does not offer "Restore", and the server refuses it: that button would make them a teacher.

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
- **"No teacher's name" is not held for this person.** Any teacher today can read which teacher has each class, and its typed name. So can they.
- **They keep what every teacher can do,** the Library and the shared settings included. The two locks of section 4 are for a coordinator who does not teach. For this person, what protects other classes' students is what protects them from any teacher today, and that Class results has no names in it.
- **If they stop teaching,** the administrator marks it, once their classes are given to someone. From the next sign-in they are a coordinator only.

## 10. What it needs outside the website

Nobody writes these yet. The lanes lead names them on the board for the integrator.

| # | Where | What | Why |
| --- | --- | --- | --- |
| **K1** | `functions/shared/platformRoles.mjs` | The role `coordinator` for a staff record; the list of functions it may call; the switch `ROLE_SWITCHES.coordinators`, off. **The switch only lets the role be given.** What refuses is never behind it | One place that says what the role is |
| **K2** | sign-in label: `resolveSignedInRole` and `signInRoleClaims` | A staff record that is not active as a teacher and holds the role signs in as `{ role: 'coordinator', district, rulesUntil: 0 }`, before the teacher check. Never without the district, and not before its starting time | Not a teacher's sign-in. As the school administrators' S-2 |
| **K3** | `functions/lib/districtRequest.js`, the wrapper | A coordinator's sign-in: refuse a function not on the list; read the staff record fresh; refuse if the role is off or the district differs | Section 4, and removal at the next request. The same place as the company's C2 |
| **K4** | `functions/shared/districtTenancy.mjs` | Where a coordinator's own record is: the staff list, by verified address | Their district is read from it, as a teacher's is |
| **K5** | `isAuthorizedTeacher` and `setTeacherAccess`, `functions/accountsFunctions.js` | The first needs no change: it already refuses a staff record that is not active, and a test holds that. The second refuses to turn on a record that holds this role | They cannot be given a class, or be made a teacher by "Restore" |
| **K6** | `functions/`, new | `coordinatorResults`: the list and one class, from stored counts | Section 2 |
| **K7** | `functions/`, new weekly job, and a shared file for the counting | Section 4's counts, each once, in each district with the feature on. Uses the pilot report's counting and printing rules, with the two new counts beside them | A page must never cause students' records to be read. The pilot's code is not on `main`; it must land, or its rules file must |
| **K8** | `functions/`, new | `coordinatorLibrary`: list, open, save, change, delete. "No class has it" and "no teacher has changed it" are checked in the same step as the save or delete | Section 5 |
| **K9** | `functions/`, new | `setCoordinator`: add, take away, say whether they teach, with the hour's wait for someone who was a teacher. Uses the company design's checks on an address (C6). It does not close the person's account, as turning a teacher off does | Section 7. Needs piece 1's X1 for a district administrator |
| **K10** | `districtTenancy.mjs`' lists, the tenancy inventory, the data map, the export and the deletion | Two new collections, both the district's own: `classResultCounts` (counts, and each class's number) and `coordinatorLessons` (whose lesson it is, and whether it is still as they saved it) | They leave with the district and are deleted with it |
| **K11** | `functions/shared/districtFeatures.mjs` | A feature, `coordinatorResults`, off for every district. No existing setting may need it | A district is not counted until it is turned on for it |
| **K12** | `scripts/` | The operator's form of K9; a readiness line | Until an administrator can do it on screen |
| **K13** | `listSignInAccess` and `listClasses`, `functions/accountsFunctions.js` | Send each class's number to an administrator of its own district, and to nobody else who asks these two. The counting job gives a class its number the first time it sees it, small classes too. Asking never writes anything | The administrator's Classes page shows it, so a coordinator can ask which class is number 14 |
| **R1** | `firestore.rules`, `signedIn()` | The company design's row, the same one: a sign-in whose `rulesUntil` has passed is not "signed in". A coordinator's is 0 | One label for a visit, a demo sign-in and a coordinator. A condition for each was too heavy |
| **R5** | `firestore.rules` | The two new collections: no browser reads or writes them | Said outright |
| **I2** | `firestore.indexes.json` | `classResultCounts` by district and date | The list is one question, not one for each class |

- **R1 was run by audit one:** with 0 nobody was let in anywhere; without the label, exactly today's answers; the heaviest requests passed both ways; the full rules suite passed, 612 of 612, on commit `c7d76ab2144f`. Run it again on the commit R1 lands on.
- **A difference from the school administrators' design,** which stays as approved: its sign-in may read a few things any student can read, and waits for two settings. With R1 a coordinator reads none of them and waits for neither.
- **The website:** the pages above, loaded only for this role, so nobody's first page grows. The start of the app must ask the server again for this role, as it does for a teacher.
- **Order:** K1 to K5 released off; R1 and R5 in a rules release; the index; the counting for one made-up district; K6 to K9; the pages; then the role and the feature, each on the owner's yes. The demo district first.
- **Way back, on the same release:** the feature off, and results stop. The switch off, and nobody new gets the role or signs in with it. Those who have it are nobody until it is on again. They do not become teachers, because they are not active as teachers.
- **Way back to an older release:** it does not know the role. A coordinator is refused as a person who is not active, and no page opens for them. But an older set of database rules does not know the label either. So before going back past R1, the role is taken from everyone who has it, their sign-ins are ended, and an hour is allowed to pass.
- **The one thing an older release could still do** is offer "Restore" on such a person. An administrator pressing it would make them a teacher.

## 11. The tests that would prove it

Each is broken once on purpose, to see it fail.

| Rule | Test |
| --- | --- |
| The database refuses a coordinator everything | Rules emulator, with the label at 0: read, list, create, change and delete in every collection, district rules on and off. All refused. A new collection must join |
| R1 changes nobody else | The whole rules suite, unchanged, with no label; and the heaviest saves with an open label |
| The server refuses what is not listed | A list made from the code: every function, called as a coordinator, is refused before it starts, but for the named few |
| No name in any answer | A made-up district whose names, ID numbers, addresses and typed answers are all marked words. None is in any answer, under any field. The fields are fixed by name. Class names, lesson titles and folder names are marked too, and none is in a result |
| The page reads no student | `coordinatorResults` runs with students' records made unreadable, and still answers |
| The printing rule | Hundreds of made-up districts, worked out again by separate code: no figure on fewer than 10, no count that is not a multiple of 5, no 0% or 100%. Too few, none and all give the same answer, and the same stored record |
| Nothing hidden can be worked out | In those made-up districts, everything on a class's page is taken together: the week's figure, every lesson, every earlier week. No lesson that is "not shown" can be worked out from the rest. A lesson given to 7 students is left out of the week's total |
| A small class | Classes of 1, 9 and 10; one that drops to 9 and grows again; a class of 25 where 7 have work on a standard |
| Each thing is counted once | A student leaves, moves or is deleted: every earlier week and lesson is the same. The count run twice stores once. Late work changes nothing. A lesson released in week 2 is counted then; one never released, never. A new standards count leaves none of the old one |
| Nothing unreleased | A finished Test not yet released is in no figure |
| One district | Two districts: neither coordinator sees the other's class, lesson or week, by list or by id |
| Some schools only | Sees those; not another school's; not a class with none; an empty list sees nothing |
| The Library | Their own lesson: saved, changed, deleted. Given to a class: refused. Changed by a teacher: refused. A teacher giving it to a class at the same moment as the save: one or the other, never both. A teacher's: refused. Straight to a class: refused. A lesson that a class has: not listed. A lesson that names students in its settings is opened: none of it comes back |
| No class for them | Made a class's teacher: refused. A teacher with classes made a coordinator who does not teach: refused |
| Taking it away | The next question is refused. Their next sign-in is refused, not a teacher's |
| Never a teacher by accident | Switch off: refused. "Restore": refused. The checks of the release before this one, given such a record: refused |
| From teacher to coordinator | A coordinator sign-in inside the hour: refused, with the time. After it: given |
| A teacher who coordinates | Every teacher answer as before; Class results answers, with no names; after the role is taken, it is refused and the rest is unchanged |
| The class's number | An administrator gets their own district's; a teacher, a student and another district's administrator get none. It never changes |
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

1. **Should the teacher's name be left off each class?** Recommended: yes. The page is about the class, and should not read as a rating of the teacher. A coordinator may still know whose it is.
2. **Should the name someone typed for a class be left off too, and a number shown in its place?** Recommended: yes. That name often holds the teacher's name. The cost: a coordinator asks their administrator which class is number 14.
3. **In the Library, should a coordinator see only lessons that no class has, and their own?** Recommended: yes. A lesson in use is a teacher's work with their students. The cost: they do not see what is being taught, only what is on the shelf. Today a teacher sees both.
4. **Should a class with fewer than 10 students show no numbers at all?** Recommended: yes. It is the rule you accepted for the pilot report. The cost: small classes stay blank.
5. **May the server count each class at set times and keep those counts, with no student in them?** Recommended: yes. It is new stored information, and it is what keeps one student's leaving from showing. The cost: results by standard are counted only when a marking period ends, so a new district sees nothing by standard for about nine weeks.
6. **Should those counts be kept as long as the district is with MathMaster, then deleted with its other records 30 days after its contract ends?** Recommended: yes. For standards, only the latest is kept.
7. **May a district's own administrator appoint a coordinator and take the role away, without asking MathMaster?** Recommended: yes. They can already add teachers, who see names. Every change is in their log.
8. **At launch, should a coordinator see every class in the district, with "only some schools" added once classes record their school?** Recommended: yes.
9. **Should a district's administrator, and MathMaster's own visit, stay without these class results for now?** Recommended: yes. You have not said they may see them.
10. **Should results be on the screen only at launch, with no download and no print button?** Recommended: yes. A page that leaves the screen is hard to take back.

Already decided and not asked: a role of its own, read-only, class results without student names, the Library as now (Q689); one person, one district; reports by school and district wait.
