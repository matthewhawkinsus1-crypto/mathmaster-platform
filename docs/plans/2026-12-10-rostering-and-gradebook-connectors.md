# Rostering and gradebook connectors: the design

**Date:** 2026-12-10
**For:** the owner and the district-platform lead. Written to be read without an engineering background; the file names are for whoever builds next.
**Leans on:** `docs/architecture/district-plugins.md` (how connectors work), `docs/plans/2026-12-09-district-platform-decisions.md` (Q5, Q6, Q7, Q9, D3), `docs/plans/2026-12-09-district-platform-strategy.md` (areas 2, 3, 4, 6), `docs/plans/2026-12-08-district-platform-priorities.md` (items 20 and 23).
**Status of the code:** section 8 says what is built on this branch and what is only designed.

---

## The conclusion first

1. **A district without TEAMS can be given grade files.** A second gradebook connector, `csv-export`, fills the gradebook slot for a district that has no gradebook system, or has one MathMaster does not talk to yet. It is honest about what it is: it makes files a person carries. It does not write into a gradebook, read averages back, read attendance or email families, so every feature that needs one of those is refused for it.
2. **Building it showed three places where the gradebook contract was really "whatever TEAMS does".** They are fixed without changing anything the current district sees:
   - "MathMaster's grades reach the gradebook" was one yes or no. It is two different things: MathMaster makes grade files (TEAMS and the file export both do), and MathMaster itself writes the grades in (only TEAMS does).
   - Nothing tied a feature to the ability it needs. A connector could claim "students see their gradebook average" without being able to read a gradebook. Now each feature names the ability it rides on, and a connector that claims a feature without the ability is refused.
   - The contract held an operation whose answer only TEAMS could give (TEAMS's own list of what it accepts). It is gone from the contract and stays inside the TEAMS code. In its place is the one thing every gradebook connector can do: turn a list of final grades into a file.
3. **Rostering is designed once, in the industry standard's own words.** The standard is OneRoster. A roster, whoever sends it, is five lists: organisations (the district and its schools), people, classes, enrolments (which person is in which class, as a student or a teacher) and terms. Every rostering connector hands MathMaster those five lists in one shape. One piece of core code compares them with MathMaster's records and writes a report. So ClassLink, Clever and Edlink are each a translator into the same five lists, and none of them needs its own comparison logic.
4. **The largest gap between MathMaster and a roster feed is named and fenced.** Today a student is in exactly one class and a class has exactly one teacher. A feed sends enrolments: a student in several sections, a section with co-teachers. The contract keeps membership **only** as enrolments, core reads MathMaster's side through two small functions that already answer with a list, and where a feed says more than MathMaster can hold the report says so in plain words. Nothing is quietly dropped, and nothing new is built on "one class per student".
5. **Outside ids are looked up, never used as our keys.** One lookup, keyed by district, system, kind of thing and id, points at our record. No record of ours is ever named after an id another system issued. The lookup's own key is a fingerprint of those four parts, so a student's number never appears in a database path or a log line.
6. **The first rostering connector only reports.** `roster-file` reads a bundle of files in the standard's layout (or one simple spreadsheet) and says what would change: new students, moved students, missing ones, new classes, teacher changes. It writes nothing. Turning a report into changes is a later step that needs the owner's go-ahead, because it writes to live records.
7. **Three things need the owner now, and one later** (section 7): whether grade files may ever carry student names (recommended: no, as today); starting the partner conversations with ClassLink, Clever and Edlink, each of which has an approval step; and whether a new district gets the file export by default. Later: the go-ahead to turn a roster report into changes.

---

## 1. What this covers

Four questions were asked.

| | Question | Section |
| --- | --- | --- |
| (a) | What must the gradebook slot's contract be so a second vendor fits? What is common, what is TEAMS's own? | 2 |
| (b) | What is the rostering slot's contract in OneRoster's terms, how does it map to MathMaster's records, and how does it avoid deepening "one class per student, one teacher per class"? | 3 |
| (c) | How are outside ids looked up without ever becoming our keys? | 4 |
| (d) | How do ClassLink, Clever and Edlink each become a filling of the rostering slot? | 5 |

Words used here. A **slot** is a kind of outside system (gradebook, rostering). A **connector** is one way of filling a slot (TEAMS, a file export). A **contract** is the short list of things core code may ask any connector in a slot. **Core** is everything that is the same for every district.

The rule used to choose, as in the decision log: when two options were close, the one that keeps the most doors open won.

---

## 2. The gradebook slot

### 2.1 What two connectors have in common, and what is TEAMS's own

With one connector there is no way to tell the contract from the vendor. With two there is: whatever the second one cannot answer, or answers in a different shape, was the vendor's.

**Common to every gradebook connector (this is the contract, version 2):**

| What core may ask | In plain words | TEAMS | `csv-export` | none |
| --- | --- | --- | --- | --- |
| `gradeFiles` | MathMaster makes grade files in the form this gradebook takes, for a person to carry | yes | yes | no |
| `gradePassback` | MathMaster itself writes grades into the gradebook | yes | no | no |
| `gradeReadback` | The gradebook's own averages can be read back | yes | no | no |
| `attendanceRead` | Posted attendance can be read from it | yes | no | no |
| `familyEmail` | It can email a student's family | yes | no | no |
| `transport` | How MathMaster reaches it: `browser-extension`, `api`, `file` or `none`. A closed list. | browser-extension | file | none |
| `gradeFile(rows, section)` | Turn a list of (district student number, grade) into one file | TEAMS's import file | the district's layout | nothing |
| `attendanceCodes(section)` | The district's table of attendance codes | its table | empty | empty |
| `load()` | The connector's own code, for the screens written for that vendor | TEAMS modules | nothing | nothing |

Three things about a district's own facts are common too, and already were: the profile names the connector (`gradebook.adapter`), what teachers call their gradebook (`gradebook.name`), and one field, `gradebook.capabilities`, that holds "what this district's gradebook accepts". Core never reads inside that field. Each connector says what may be in it and checks it.

**TEAMS's own (stays in the TEAMS modules, never in the contract):**

- Provisional scores and how they are held, whether a cell can be cleared, extra-credit and category writes. These are what `gradebook.capabilities` holds for a TEAMS district.
- The sync itself: sections, the ledger, targets, read-backs, the mirror, routes, make-ups, the practice pass in TEAMS, and the browser extension that carries it.
- The exact layout of TEAMS's import file (two columns, no header row). It is TEAMS's answer to `gradeFile`.
- The shape of a TEAMS attendance code (a mark and a reason, such as `ABS-UN`).
- Failing-grade notices sent through TEAMS's own "email parents".

### 2.2 The three places the contract was TEAMS-shaped

**(i) One flag for two different things.** `gradePassback` meant "MathMaster's grades are written into the gradebook". For a file that is true only if a person uploads it. The options:

1. Call the file export a passback with `transport: file`. Rejected: every screen that offers an automatic sync asks `gradePassback`, and a file is not a sync.
2. Say the file export has no passback and nothing else. Rejected: then nothing in the contract says a district can get grade files at all, and "TEAMS can also make files" stays an accident of one screen.
3. **Chosen:** two flags. `gradeFiles`: MathMaster makes the files. `gradePassback`: MathMaster writes the grades in itself. TEAMS has both, the file export has the first, none has neither.

**(ii) A feature was not tied to the ability it needs.** A connector lists the optional features it can carry. Nothing checked the list against what the connector says it can do. With one connector that could do everything, the link was never written down. Now the contract says, for each feature that needs the gradebook, which ability it rides on:

| Feature | Needs |
| --- | --- |
| Send grades to the district gradebook (`gradebookSync`) | `gradePassback` |
| Students see their gradebook average (`studentGradebookView`) | `gradeReadback` |
| Read posted attendance (`attendanceMirror`) | `attendanceRead` |
| Failing-grade notices to families (`failureNotices`) | `familyEmail` |

A connector that claims a feature without the ability cannot be registered. The same rule is written for messaging (family messaging needs the ability to send a family a message). For the current district every answer is yes, so nothing changes.

**(iii) An operation only one vendor could answer.** The contract had `defaultCapabilities`: "what this district's gradebook accepts". For TEAMS the answer is TEAMS's own list (provisional mode, clear cells, extra credit, categories). For a file export the nearest thing is a file layout. Two answers of different shapes under one name is not something core can use, and no core code called it. The options:

1. Keep it and let each connector answer in its own shape. Rejected: it invites core code to look inside a vendor's answer.
2. Rename it to something neutral. Rejected for the same reason; a neutral name on a vendor-shaped answer hides the problem.
3. **Chosen:** remove it from the contract. TEAMS's code still reads TEAMS's list directly, as it always did. What replaced it is the operation every gradebook connector can answer in the same shape: `gradeFile`.

Also tightened: `transport` was any word; it is now one of four. And every slot's contract carries a version number, so that a document or a partner can say "gradebook contract, version 2".

**What did not change.** `attendanceCodes` stays: its answer (a code, what kind of absence it is, a label) is in MathMaster's own words, not a vendor's. `load` stays as the door to a vendor's own modules for the screens written for that vendor. It is the one part of the contract that reaches into our own code, which is right for our connectors and would be wrong for a partner's (strategy, area 6); it is left alone because nothing needs it changed today.

### 2.3 The `csv-export` connector

**Who it is for.** A district with no gradebook system, and a district whose gradebook MathMaster has no connector for yet (the inventory names Skyward, PowerSchool and Ascender). For the second kind it is a bridge: the teacher uploads the file by hand until a real connector exists.

**What it makes.** One file per lesson section: the same rows Grade Export already builds for a TEAMS file (the district's student number and the grade), written in the district's layout. The connector's writer and TEAMS's writer are the same kind of thing, so the day Grade Export asks the district's connector for its writer, the package around the files (one folder per lesson, a manifest) does not change. That last step is not done (2.4).

**The file.** By default a header row and two columns, the district's student number and the grade:

```
Student ID,Grade
1001,95
1002,70
```

A district's profile may change the layout in `gradebook.capabilities`, and nothing else:

| Option | Default | Allowed |
| --- | --- | --- |
| `header` | on | on or off |
| `columns` | student number, then grade | the same two in either order |
| `delimiter` | comma | comma or semicolon |
| `labels` | `Student ID`, `Grade` | the district's own words for the header row |

TEAMS's import file is the same writer with the header off. A test holds the two equal, byte for byte, for every valid list of grades, and holds that both refuse the same bad rows (a number that is not a district student number, a grade that is not a whole number from 0 to 100). That is what "proves the contract" means here: the old file is one setting of the new operation.

**What it never contains.** A student's name, or MathMaster's own account key. That is today's rule for TEAMS files and it is kept (see section 7, first question). A name that would be read by a spreadsheet as a formula cannot appear, because no free text from a student record is written at all.

**What a district with it is refused.** Gradebook sync, the student gradebook card, the attendance mirror and failure notices. A profile that names `csv-export` and switches one of them on does not validate, and the message says which feature and why.

**It is off for the current district.** A connector is used only when a district's profile names it. The current district's profile names TEAMS, and the platform default for a new district stays "no gradebook" (section 7, third question).

### 2.4 What is not done for a district on `csv-export`

Said plainly, so nobody assumes it:

- **The Grade Export screen still says "TEAMS" in its own text and in the manifest inside the zip**, and it and its packaging still call the TEAMS file writer directly. The connector can write the file; the screen does not ask it to yet. The inventory already lists that screen's wording as a large, mechanical job pinned by many tests. It is the next step for this slot (section 8).
- **Why no browser file was changed in this work.** The teacher's first load is within a few bytes of its limit on the base branch, and the measurement moves by tens of bytes whenever any lazily loaded file changes, because file names carry a fingerprint of their contents and the first load lists those names. A one-line change to Grade Export's packaging measured 38 bytes "larger" with no code added to the first load. Until there is real room under the limit, a browser change cannot be told from noise, so this work changes none. The lane's status file has the numbers.
- **A district is not usable on this deployment by adding a profile.** That is the tenancy work. What this makes possible today is the bridge the decision log describes (Q2): a district on its own copy of the platform, with its own profile naming `csv-export`.

---

## 3. The rostering slot

### 3.1 The standard, in plain words

OneRoster is the standard that student information systems use to send rosters to learning software. It is published by 1EdTech. There are two versions in use, 1.1 and 1.2, and two ways to deliver the same data: a set of spreadsheet files zipped together, or a web service. The data is the same either way. It has five parts that matter here (the names are the standard's own):

| The standard's name | What it is |
| --- | --- |
| `orgs` | Organisations: the district and each school. An org has a `type` (`district`, `school`, and others) and may have a parent. |
| `academicSessions` | Terms: a school year, a semester, a term, a grading period, each with a start and an end date. |
| `classes` | One section of a course: "Algebra I, period 3". A class belongs to a school, a course and one or more terms. |
| `users` | People: students, teachers, administrators, guardians. |
| `enrollments` | One person in one class in one role (`student`, `teacher`, `administrator`, `proctor`). A teacher's enrolment may be marked `primary`. |

There is also `courses` ("Algebra I" as a subject, with no teacher or students) and `demographics` (birth date, sex, race), which MathMaster does not read.

Every record in every list has a `sourcedId`: the id the sending system gave it. Other records point at it (`classSourcedId`, `userSourcedId`, `schoolSourcedId`). A person may also have an `identifier`: the number a human would recognise, such as a student number.

### 3.2 The contract: what a rostering connector hands core

A rostering connector does one job: it reads its source and hands core a **roster snapshot**, which is the five lists above (and courses) in the standard's own field names. It does not compare, match or change anything. Version 2 of the rostering contract:

| What core may ask | In plain words | `manual` | `roster-file` | none |
| --- | --- | --- | --- | --- |
| `automaticSync` | Rosters arrive on a schedule with nobody pressing a button | no | no | no |
| `externalIds` | Its records carry an outside system's own ids | no | yes | no |
| `canApply` | What it reports can be turned into changes. Off means report only. | no | no | no |
| `rosterAuthority(section)` | Who keeps the roster: people in MathMaster's own screens (`manual`), an outside system (`sync`), or nobody (`none`) | manual | manual | none |
| `readRoster(input, section)` | The roster as the source states it, as a snapshot, with a list of anything in the source that could not be read | nothing: there is no outside source | the files, read | nothing |

`roster-file` answers `manual` to "who keeps the roster" on purpose. It only reports, so people in MathMaster's own screens are still the ones who change a roster. The day a connector applies changes, its answer becomes `sync`, and the admin screens can stop a teacher renaming a student the district's system will rename back.

A district's profile may ask for `rostering.mode: apply` only from a connector that says it can apply. Today none can.

**The snapshot.** Field names are the standard's (section 6 says which were checked against the published specification).

| List | Fields MathMaster reads |
| --- | --- |
| `orgs` | `sourcedId`, `status`, `name`, `type`, `identifier`, `parentSourcedId` |
| `academicSessions` | `sourcedId`, `status`, `title`, `type`, `startDate`, `endDate`, `parentSourcedId`, `schoolYear` |
| `courses` | `sourcedId`, `status`, `title`, `courseCode`, `orgSourcedId` |
| `classes` | `sourcedId`, `status`, `title`, `classCode`, `classType`, `courseSourcedId`, `schoolSourcedId`, `termSourcedIds`, `periods` |
| `users` | `sourcedId`, `status`, `enabledUser`, `givenName`, `familyName`, `middleName`, `identifier`, `email`, `roles` (each a `role`, a `roleType` and an `orgSourcedId`) |
| `enrollments` | `sourcedId`, `status`, `classSourcedId`, `schoolSourcedId`, `userSourcedId`, `role`, `primary`, `beginDate`, `endDate` |

Two things about that table are decisions.

- **A person's roles are a list.** Version 1.1 of the standard gives a user one `role` and a list of orgs; version 1.2 replaces both with a list of roles, each at one org. The snapshot uses the 1.2 shape, and a 1.1 file is read into it (one role at each org). The newer shape can hold the older one; the reverse is not true.
- **What MathMaster does not read is left on the floor, not stored.** The whole `demographics` file, and a user's `password`, `sms`, `phone`, `username`, `userIds`, `agentSourcedIds` (the link to guardians) and `grades`. None of them is needed to say who is in which class. A field is added to the table above the day a feature needs it, and not before. This is a privacy position: a roster feed offers far more about a child than a math platform should hold.

### 3.3 How the standard's records map to MathMaster's

| The standard | MathMaster today | How it maps |
| --- | --- | --- |
| An org of type `district` | The district's profile (later, its record) | One per feed. Its id is ours (`tx-…`), never the feed's. |
| An org of type `school` | Nothing yet | The decision log (Q6) says every class and student carries its school from the day records are stamped. The report counts and names the schools; the lookup has a place for them. |
| An academic session | The school-year calendar and the grading periods | Read to answer one question: is this class running now? Not compared and not written in this version. |
| A course | One of MathMaster's courses (Grade 6 to Algebra II) and a level | A person maps each outside course once. Never guessed from a title: "Math 8 Adv" could be two things. |
| A class | A class record: name, course, level, period, teacher of record, active or archived | `title` to name, `periods` to period, the course through the mapping above. |
| A user who is a student | A student record: first and last name, the district's number, the class, active or disabled | `givenName` and `familyName` to the names; `identifier` to the district's number (`sisStudentId`); `sourcedId` to the lookup only. |
| A user who is a teacher | An entry in the teacher directory, which is kept by email address | Matched by email today; `sourcedId` to the lookup. |
| A student's enrolment | The one class on the student's record | **The gap.** See 3.4. |
| A teacher's enrolment marked `primary` | The one teacher of record on the class | **The gap.** See 3.4. |
| Any other enrolment (a second teacher, an administrator, a proctor) | Nothing | Reported. Never dropped without a line saying so. |
| `status` of `tobedeleted`, or a record missing from a full file | A student removed from a class, or an account disabled. These are two different acts in MathMaster, and neither is deletion. | The report says "missing" and why. A person decides which act it is. A feed never deletes a student's history. |
| `sourcedId`, on anything | Not a key, not a field anything searches by | One lookup entry (section 4). |

### 3.4 The gap, and how the contract avoids deepening it

**The gap.** A student's record holds exactly one class. A class's record holds exactly one teacher. Every roster feed sends enrolments: a student in two math sections (a class and a lab), a section with two teachers. MathMaster cannot hold either today. This is the largest difference between its records and what a feed delivers (strategy, area 2).

Closing the gap means changing how membership is stored, which touches the security rules and every roster query. That is not this lane's work and not this year's. What this design does is make sure that nothing built now has to be rebuilt then, and that nothing is lost in the meantime.

1. **In the contract, membership exists only as enrolments.** No field on a snapshot's user says which class they are in. No field on a snapshot's class says who teaches it. A connector for a system that nests them (Clever lists a section's students and teachers inside the section) must flatten them into enrolments. So no connector, now or later, is written against "one class per student".
2. **Core reads MathMaster's side through two functions that answer with a list.** `classIdsOfStudent(student)` and `teachersOfClass(classRecord)`. Today the first returns at most one class and the second at most one teacher, marked primary. The comparison is written set against set. The day memberships are stored as records, those two functions change and the comparison does not. This is the "one function that today answers with one" the strategy asks for.
3. **Where a feed says more than MathMaster can hold, the report says so.** A student enrolled in two classes that both match MathMaster classes gets a line: "in more than one class in the roster; MathMaster holds one". A class with two teachers gets a line naming the one marked primary and the others. The report never picks one quietly.
4. **The teacher of record is the enrolment the standard itself marks `primary`.** If a class has one teacher and no mark, that teacher is taken and the report says it was inferred. If it has several and none is marked, the report says so and names none.
5. **The lookup has a place for an enrolment's own id** (section 4), so the day a membership is a record it has its outside id from its first write.
6. **A rule for the later step that applies changes:** it never drops an enrolment silently. Until memberships are records, a student the feed puts in two MathMaster classes is held for a person to decide.

### 3.5 One comparison, for every connector

The comparison is core code. It takes a snapshot, MathMaster's current students, classes and teachers, and the lookup entries, and returns a report. It is a pure function: it reads nothing and writes nothing, so the same code can run in a script, on the server or in the browser.

**How a record in the snapshot is matched to one of ours.** In this order, and never by name:

| | First | Otherwise | Otherwise |
| --- | --- | --- | --- |
| A student | A lookup entry for the user's `sourcedId` | The user's `identifier` equals exactly one student's district number (leading zeros ignored, as everywhere else) | New |
| A teacher | A lookup entry | The user's `email` equals a teacher directory entry | New |
| A class | A lookup entry | For a class one of our teachers teaches, its students: more than half of the class's matched students, and at least two, are in one MathMaster class today | New |

Matching a class by its students is evidence, and the report shows it as evidence ("matched by its students: 24 of 26"). It is good enough to report on. The later step that applies changes acts only on a class a person has linked.

**Who is in a class does not say which class it is.** The first version of the comparison matched any class by its students, and a test on a made-up school showed the flaw at once: the same children sit together in English and in Algebra, so an English class "matched" the Algebra class. Who teaches a class is what tells them apart. So the evidence of students is asked only of a class that one of our teachers teaches. Two consequences, both deliberate:

- If two roster classes match one of ours, the one that holds more of our class's students is it. If they are level (a duplicated section), neither is matched, the report says so, and their students are **held**: not reported as moved, new or missing until a person links the right one.
- A class handed to a teacher MathMaster does not know is not looked at unless it is linked. The report does not guess; it lists our class as "not in the roster", which is the prompt for a person to add the teacher or link the class.

**Which classes are looked at.** A district's feed holds every class in the district, and almost none of them are math. So by default the report looks at classes that are already linked and classes taught by a person who is a MathMaster teacher. Everything else is counted and left out, and the report says how many and why (not taught by a MathMaster teacher, a homeroom, a term that has ended). A small file a district prepares by hand for MathMaster can be read with every class in scope.

**What the report says.**

| Finding | Meaning |
| --- | --- |
| New students | In a class in scope, and matched to no student of ours. |
| Moved students | A student of ours whom the roster puts in a different class from the one MathMaster holds. |
| Missing students | A student of ours in a matched class whom the roster no longer puts there. With why: enrolled nowhere in scope, not in the roster at all, or marked for deletion. |
| New classes | In scope and matched to no class of ours. |
| Undecided classes, and students held | Two roster classes match one of ours equally. Nothing is reported for their students until a person links one. |
| Names that differ | A student of ours whose name the roster spells differently. Capitals and spacing are not a difference. |
| Classes of ours the roster does not have | Listed, with no claim about their students. |
| Teacher changes | The roster's primary teacher is not our teacher of record; or is not a MathMaster teacher; or there are several teachers. |
| What could not be decided | Two students of ours with the same district number; two people in the roster with the same identifier, or two who match one student of ours; a student with no identifier and no lookup entry; a student of ours with no district number and no link (who cannot be matched, and is told as that, never as missing); an enrolment that points at a class or person the roster does not contain. |

A teacher's staff number is never read as a student's number, though the two may be the same digits: only a person the roster enrols or lists as a student is matched to a student.

Two more rules, each found by reading the comparison against a case it had got wrong:

- **A person the roster marks for deletion is not a second claimant.** A district that re-issues its ids sends the old person marked for deletion beside the new one, with the same number. That is one student, not two people sharing a number.
- **One class of ours may be several roster classes.** A person may link two sections to the one class MathMaster teaches them as. A student in either section is still in our class; "missing" is judged across all of them, and told once.

The report can also be read as sentences (counts only, with no student's name in them), and every report begins with its cautions: if rows of the source could not be read, or a list was sent as changes only, it says so before anything else, because a "missing" student may be one of the unread rows.

**Full files and change files.** The standard has two kinds of file. A full ("bulk") file lists everything, and a record that is absent is gone. A change ("delta") file lists only what changed, and a record that is absent is unchanged; removal is said with `status: tobedeleted`. The comparison respects the difference: from a change file, "missing" is reported only for what the file marks.

**Dates.** An enrolment counts today if its `beginDate` has come and its `endDate` has not (the standard says the end date is exclusive). A class counts if at least one of its terms has not ended.

### 3.6 The `roster-file` connector

It reads either of two things.

1. **A bundle in the standard's layout** (version 1.1 or 1.2): `manifest.csv` and the files it names. `orgs.csv`, `users.csv`, `classes.csv`, `enrollments.csv`, `academicSessions.csv` and `courses.csv` are read; version 1.2's `roles.csv` is read when present; the rest are never opened. It checks what the standard requires (the header row, the required columns, the allowed values) and reports each row it cannot read with its file and line, instead of stopping at the first. A file the manifest promises but that is missing, or that lacks a column it cannot be read without, makes that list "not sent" and never "sent and empty": an empty full list would say everyone is gone.
2. **One simple spreadsheet**, for a district that has nothing else: one row per student per class, with columns for the student's number, last name, first name, class, teacher's email and, optionally, period and school. It is turned into the same snapshot. The class and the teacher have no ids of their own in such a file, so their ids are made from the file's own values; a bundle in the standard's layout is better whenever a district can produce one.

It is given the text of the files. Unzipping and uploading are someone else's job (a script, a screen), which keeps the reader a pure function that can be tested on made-up files.

**Report mode only.** The connector says it cannot apply, and a profile that names it with `rostering.mode: apply` does not validate.

### 3.7 `manual`, re-expressed

`manual` (rosters kept by hand in MathMaster's own screens) is the filling of the slot for the current district, and stays so. Against version 2 of the contract it says: nothing arrives on a schedule, its records carry no outside ids, there is no outside source to read (`readRoster` answers nothing), and people keep the roster.

MathMaster's own hand-kept roster can also be **stated** in the standard's terms: each class, each student, each teacher, and one enrolment per student and per teacher of record. A test states a made-up roster that way and compares it with the records it came from; the report must say nothing would change. That is the check that the mapping in 3.3 loses nothing in either direction. It is also most of what an export of a district's roster in the standard's layout would need (decision log, Q11).

---

## 4. One lookup for outside ids

### 4.1 The rule

**An id another system issued is something we look up. It is never what our record is called.** (Decision log Q5; strategy, habit b.)

The platform has lived the other way once: a student's district number was used as the account's id, a mistyped number could not be corrected without orphaning the student's history, and a separate correctable field had to be added afterwards (`docs/STUDENT_DISTRICT_ID.md`). A roster feed brings six kinds of outside id. If each were handled where it is used, there would be six places to get this wrong.

So there is **one lookup**. An entry says: in this district, this system's id for this kind of thing means this record of ours.

### 4.2 What an entry is keyed by

Four parts.

| Part | What it is | Example |
| --- | --- | --- |
| district | Our id for the district | `tx-desoto` |
| system | Our own short label for the system that issued the id. A label we choose, never text the other system sent. | `sis`, `clever`, `google` |
| kind | What kind of thing the id names, in the standard's words: `org`, `academicSession`, `course`, `class`, `user`, `enrollment` | `user` |
| id | The outside id, exactly as issued | `9877728989-ABF-0001` |

**Why the kind is part of it.** The strategy document says "district, system and id". The standard only promises that an id is unique among records of its own kind ("unique across all users"). A user and a class may carry the same id. Without the kind, one could overwrite the other.

**Why the system is a label and not the connector's name.** A district that starts with files exported from its student information system and later moves to a web service that passes the same ids through has changed how the roster arrives, not who issued the ids. With one label for the issuer, every entry is still right after the move. By default the label is the connector's id; the district's profile can name another (`rostering.system`).

**The id is kept exactly as issued.** Not trimmed, not lower-cased. The standard says ids are case-sensitive, and guessing that two ids "really" match is how one child ends up with another's record. An id that is empty, longer than 255 characters (the standard's limit), or has spaces at its ends or control characters in it is refused, not cleaned.

### 4.3 The key of an entry: the options, and the choice

| | Option | For | Against |
| --- | --- | --- | --- |
| 1 | A random key, and find an entry by searching its fields | Nothing to design | Two syncs running at once can both create an entry for the same id. The lookup must be the one place where that cannot happen. |
| 2 | A readable key made of the four parts, joined | Easy to read in the console | The outside id sits in the path of a document, and paths are written to logs and error messages; in practice a student number is often used as the id although the standard says it should not be. The standard allows `/` in an id, which a key cannot hold, so the id would have to be encoded anyway. Ids issued in sequence sit next to each other, which is the pattern the database warns against for heavy writing. |
| 3 | **Chosen:** a fingerprint (SHA-256) of the four parts, with a version prefix | The same four parts always give the same key, so a second create fails instead of duplicating. Fixed length, safe characters, evenly spread. No outside id in any path. | Not readable by eye. Answered by keeping the four parts as plain fields of the entry, and by one function that turns parts into a key. |

So the sentence "never an outside id as a document key" is true everywhere, including in the lookup itself.

A key looks like `o1-` followed by 64 characters. The `1` is the version of the key format; if the format ever has to change, old and new keys can be told apart.

Nothing else in the program may build this key. One module does (section 8).

### 4.4 What an entry holds

```
district   tx-desoto
system     sis
kind       user
outsideId  9877728989-ABF-0001
record     { kind: student, id: s-4f0c… }      our record: its kind and its id
status     active | retired
linkedAt, linkedBy                              when, and by whom or by which sync
```

- **`record` names our record by kind and id, not by where it is stored.** Our kinds are `student`, `teacher`, `class`, `school`, `term`, `course`, `district` and `membership`. If student records move to another collection one day, no entry changes.
- **One outside id, one record of ours.** The key guarantees it.
- **One record of ours may have several outside ids** (two systems; an id the district re-issued). To find them, search by `record`. There is no second collection kept in step with the first.
- **An entry is retired, not deleted and not silently pointed elsewhere.** If a district's system re-issues ids, the old entries are retired with a date, so a report can still say what an old id meant. Pointing an entry at a different record is its own audited act. Combining two student accounts is the case that needs it.
- **It is a district's data** and the server's alone to read and write. It is exported and deleted with the district.

### 4.5 What is and is not in the lookup

- **In it:** every `sourcedId` from a roster, and later the subject of an outside sign-in. The strategy asks for an identity record "keyed by district, provider and subject"; that is this lookup with the sign-in provider as the system and `user` as the kind. One mechanism serves rostering, single sign-on and, later, an LMS launch.
- **Not in it:** the district's number for a student (`sisStudentId`). It is the number printed on a grade file, a person can read and correct it, and it stays an ordinary field of the student's record. In the standard's terms it is the `identifier`, not the `sourcedId`. Email addresses stay fields too.
- **For the identity work (priorities, item 15), a suggestion and not a decision:** signing in with a student number and PIN on a new-style account needs "this number, in this district, is this account". That could be an entry in this same lookup. It is that lane's to decide.

---

## 5. ClassLink, Clever and Edlink

Each becomes one connector that fills the rostering slot. Each does the same single job: read its source, hand core the snapshot of section 3.2. The comparison, the report, the lookup and the rule about enrolments are shared and already written. What differs is the translation and the paperwork.

Every statement below about a vendor is from that vendor's public documentation as read on 2026-12-10, unless it says "not verified".

### 5.1 ClassLink

- **What it is.** A sign-in and rostering service many districts already have. Its rostering product is understood to serve a district's roster in the OneRoster standard.
- **How it becomes a filling.** The smallest translation of the three: the snapshot is already in the standard's terms, so the connector fetches the standard's lists from ClassLink's service and passes them on. The `roster-file` reader and this connector would share everything except "the text comes from a file" and "the data comes from a web service".
- **Not verified, any of it.** ClassLink's developer pages could not be read on 2026-12-10 (the addresses redirected to a partner portal or returned "not found"). Which version of the standard it serves, how an application proves who it is, whether it can also deliver files, what approval a district and ClassLink each give, and whether the id ClassLink's sign-in gives for a person is the same as that person's `sourcedId` in the roster: all to be confirmed with ClassLink. The last one matters most. If the two ids are the same, one lookup entry serves both rostering and sign-in for a person.

### 5.2 Clever

- **What it is.** A sign-in and rostering service with its own interface, not the standard's. Its documentation describes districts, schools, terms, courses, sections and users, and does not mention OneRoster on the pages read.
- **The translation.**

  | Clever | The snapshot |
  | --- | --- |
  | district | an org of type `district` |
  | school | an org of type `school` |
  | term | an academic session |
  | course | a course |
  | section ("analogous to classes") | a class |
  | a section's list of `students` | one student enrolment each |
  | a section's `teacher` (documented as the primary teacher) | a teacher enrolment marked `primary` |
  | the others in a section's `teachers` list | teacher enrolments not marked primary |
  | user | a user; Clever's own `id` is the `sourcedId` |

  Clever nests a section's students and teachers inside the section. That is exactly the shape the contract refuses to carry (3.4, point 1), so this connector's main work is flattening it. An enrolment has no id of its own in Clever, so the connector makes one from the section's id and the person's.
- **Ids.** Clever's documentation says its ids are "globally unique and stable" and that keying off the Clever user id is best practice, with a district's own `sis_id` as a supplemental attribute. So the lookup's system is `clever` and the id is Clever's. Which of Clever's fields holds the number a teacher would recognise as the district's student number (`sis_id` is documented as guaranteed; `student_number` and `state_id` as not guaranteed) is a per-district fact to be checked with each district's data.
- **Keeping up to date.** An events feed lists what changed. It is documented as available only to its "Secure Sync" integrations, it reaches back 30 days, and Clever still recommends a periodic full sync. A change to who is in a section arrives as a change to the section, not to the person.
- **Proving who we are.** A token per district, created when a district authorises the application.
- **Paperwork.** The pages read carry a notice that a "Clever Complete" agreement is required, and Clever lists a certification guide for Secure Sync. Neither was read. Not verified: the terms, the cost and how long certification takes.

### 5.3 Edlink

- **What it is.** An aggregator: one interface in front of many student information systems and learning management systems, including some that sit behind ClassLink or Clever.
- **The translation.** Close to one for one. Edlink's documented model has a district, schools, sessions, courses, classes, people and enrolments, and it says a class's roster is read by listing its enrolments. So membership already arrives as enrolments.
- **Ids.** Edlink's documentation says it assigns its own id (a UUID) to every entity, derived from the source system's id, and that if a district's system regenerates its ids Edlink treats the records as new. So the lookup's system is `edlink` and the id is Edlink's. Not verified: whether Edlink also passes through the source system's own id or the district's student number, and under what field. That decides how a student is matched the first time.
- **Keeping up to date.** An events feed of changes that reaches back 30 days; a full read is recommended first, and again if the feed's place is lost.
- **Proving who we are.** A token per district integration; one request cannot read two districts.
- **Why it matters commercially.** The strategy says the three vendors could be "three fillings of one slot, or one filling if an aggregator is used". Edlink is that aggregator: one connector could reach districts on many systems. The price is a second company between a district's data and ours, which a privacy agreement must name. Not verified: Edlink's approval steps, and whether it offers an interface in the OneRoster standard as well as its own.

### 5.4 What all three need that is not built

- **A place to keep a district's key.** A secret goes in the secret store and the profile holds its name (already the rule).
- **The step that applies a report**, behind the owner's go-ahead.
- **The district's record and the caller's district**, from the tenancy work, so that a sync knows whose roster it is reading.
- **Sign-in is a separate connector in a separate slot.** A district may roster through one of these and sign in with Google. The lookup is what joins them.

---

## 6. What was checked against the published standard, and what was not

The field names in section 3 were checked on 2026-12-10 against these public pages of 1EdTech, the body that publishes the standard:

- OneRoster 1.1, the CSV tables (version 1.1.1, revised 22 August 2023): `imsglobal.org/oneroster-v11-final-csv-tables`
- OneRoster 1.1, the specification (release 2.0.1, 29 April 2022): `imsglobal.org/oneroster-v11-final-specification`
- OneRoster 1.2, the standard's overview (19 September 2022): `imsglobal.org/spec/oneroster/v1p2`
- OneRoster 1.2, the rostering information model: `imsglobal.org/spec/oneroster/v1p2/rostering/info/`
- OneRoster 1.2, the CSV binding (version 1.2.1, 22 August 2023): `imsglobal.org/spec/oneroster/v1p2/bind/csv/`

The pages were read by an automated page reader that quoted them. I did not read every page myself, character by character.

**Checked, quoted from the pages:**

- The files of a bundle and their column headers, in order, for both versions:
  - `manifest.csv`: two columns, `propertyName` and `value`. Rows include `manifest.version`, `oneroster.version` (which must be `1.1` or `1.2`), one `file.…` row per data file with the value `absent`, `bulk` or `delta`, and optionally `source.systemName` and `source.systemCode`.
  - `orgs.csv`: `sourcedId`, `status`, `dateLastModified`, `name`, `type`, `identifier`, `parentSourcedId`
  - `academicSessions.csv`: `sourcedId`, `status`, `dateLastModified`, `title`, `type`, `startDate`, `endDate`, `parentSourcedId`, `schoolYear`
  - `courses.csv`: `sourcedId`, `status`, `dateLastModified`, `schoolYearSourcedId`, `title`, `courseCode`, `grades`, `orgSourcedId`, `subjects`, `subjectCodes`
  - `classes.csv`: `sourcedId`, `status`, `dateLastModified`, `title`, `grades`, `courseSourcedId`, `classCode`, `classType`, `location`, `schoolSourcedId`, `termSourcedIds`, `subjects`, `subjectCodes`, `periods`
  - `enrollments.csv`: `sourcedId`, `status`, `dateLastModified`, `classSourcedId`, `schoolSourcedId`, `userSourcedId`, `role`, `primary`, `beginDate`, `endDate`
  - `users.csv` in 1.1: `sourcedId`, `status`, `dateLastModified`, `enabledUser`, `orgSourcedIds`, `role`, `username`, `userIds`, `givenName`, `familyName`, `middleName`, `identifier`, `email`, `sms`, `phone`, `agentSourcedIds`, `grades`, `password`
  - `users.csv` in 1.2: `orgSourcedIds` and `role` are removed; `userMasterIdentifier`, `preferredGivenName`, `preferredMiddleName`, `preferredFamilyName`, `primaryOrgSourcedId` and `pronouns` are added at the end.
  - `roles.csv`, new in 1.2: `sourcedId`, `status`, `dateLastModified`, `userSourcedId`, `roleType`, `role`, `beginDate`, `endDate`, `orgSourcedId`, `userProfileSourcedId`
- The header row is required, and header names and values are case-sensitive. Files are UTF-8, and a reader must tolerate a byte-order mark. A cell that holds a list is a comma-separated list inside quotation marks.
- In a full ("bulk") file `status` and `dateLastModified` must be empty; in a change ("delta") file they must be filled. `status` is `active` or `tobedeleted`. A record absent from a new full file should be treated as marked for deletion.
- An enrolment's `role` is one of `administrator`, `proctor`, `student`, `teacher`. `primary` is `true` or `false`, applies only to teachers, and only one teacher should be primary for a class. `beginDate` is inclusive and `endDate` exclusive, written `YYYY-MM-DD`.
- In 1.2 a user's role is one of `aide`, `counselor`, `districtAdministrator`, `guardian`, `parent`, `principal`, `proctor`, `relative`, `siteAdministrator`, `student`, `systemAdministrator`, `teacher`; a role's `roleType` is `primary` or `secondary`; an org's `type` is one of `department`, `school`, `district`, `local`, `state`, `national`; an academic session's `type` is one of `gradingPeriod`, `semester`, `schoolYear`, `term`; a class's `classType` is `homeroom` or `scheduled`. In 1.2 these lists may be extended by a sender, with values that begin `ext:`.
- A `sourcedId` is "some form of globally unique identifier" of fewer than 256 characters, not necessarily a UUID, and "should be treated as case-sensitive". The 1.1 tables describe it per kind ("must be unique across all users"). The specification says a `sourcedId` should never contain personal information. The 1.2.1 CSV binding limits its characters to letters, digits and `.`, `-`, `_`, `/`, `@`.
- A user's `identifier` is an "identifier for the user with a human readable meaning", with a student or teacher number as the example.

**Not verified, or weaker than a quotation:**

1. For version 1.1, the lists of allowed values for a user's `role` (`administrator`, `aide`, `guardian`, `parent`, `proctor`, `relative`, `student`, `teacher`), an org's `type`, an academic session's `type` and a class's `classType` came from the page reader's summary of that part of the 1.1 specification, not from a quotation. The 1.2 lists above were quoted, and agree with them except for a user's role, which 1.2 changed.
2. The sentence "a user may be enrolled on more than one class" was a summary, not a quotation. The structure says the same thing: enrolments are a separate list, and the `primary` flag exists because a class can have more than one teacher.
3. The standard's web service (addresses, paging, filtering, how an application proves who it is) was not checked. Only the files and the data model were. It matters for ClassLink, not for `roster-file`.
4. Everything about ClassLink (5.1).
5. For Clever: the pages for districts, schools, courses, terms and contacts were not read, nor the certification guide.
6. For Edlink: whether the source system's own ids are passed through, whether it offers the standard's interface, and its approval steps.
7. **What a real district's export actually contains.** The standard says which columns exist. It does not say a given system fills them. Whether `identifier` holds the student number teachers know, whether `primary` is set, whether terms and dates are filled, and which version a district's system exports can only be learned from a real file. The reader reports what it finds; the first real file from a district should be read in report mode and looked at by a person before anything is built on it. (This is the tenancy design's unverified point 6, still open.)
8. Two small oddities in the published pages, noted so nobody is surprised: the 1.2.1 CSV binding prints the allowed characters of a `sourcedId` as `0-1 | a-Z | A-Z`, which reads as a misprint for digits and letters; and its table of files spells one file name `courseResourses.csv` in one place. Neither file is read by MathMaster.

---

## 7. For the owner

None of these blocks the work. Each has a recommendation, and the code is built so that either answer is cheap.

| | Question | Recommendation | Built so either is cheap |
| --- | --- | --- | --- |
| 1 | **Privacy.** May a grade file ever carry a student's name? | **No, as today.** A grade file holds the district's student number and the grade. TEAMS files already work this way and the Grade Export screen says so to the teacher. A file with names is more useful to a district with no gradebook, and more harmful when it is emailed to the wrong person. | The file's columns are a short list. Adding a name column for one district is one entry in that list and a line in its profile. |
| 2 | **Commercial, and calendar time.** Start the partner conversations with ClassLink, Clever and Edlink. | **Start all three now; build none until a district asks.** Each has an approval step, and the pages read suggest a paid agreement for Clever. Ask each: what a district must approve, what it costs us, how long certification takes, and (ClassLink) whether the sign-in id is the roster id. Edlink deserves a real look as the single connector that could reach many systems, weighed against one more company handling student data. | All three are fillings of a slot that now exists. Whichever comes first is a translator and a profile entry. |
| 3 | **Commercial.** Does a new district get the file export without asking? | **Yes, once the Grade Export screen takes its words from the connector** (section 2.4). The decision log already lists a file export as included for every district. Until that screen is done, a new district's profile names `csv-export` explicitly. | The platform default is one word in one file. It is "no gradebook" today, so nothing changes for anyone until it is decided. |
| 4 | **Go-ahead, later.** The step that turns a roster report into changes. | **Not yet, and only for classes a person has linked.** It writes student and class records. It should follow the same discipline as the backfill: report first, smallest step first, the owner's go-ahead at each. | The connector says it cannot apply, and a profile that asks it to is refused. Turning it on is deliberate. |

---

## 8. What is built on this branch, and what is next

**Built** (each with tests; `docs/handoffs/lanes/connectors-rostering.md` has the current state and how to verify it):

| | What | Where |
| --- | --- | --- |
| 1 | This document | here |
| 2 | The `csv-export` gradebook connector and the grade file writer | `functions/shared/gradeExportFile.mjs`, `csvText.mjs`, `districtConnectorCatalog.mjs` |
| 3 | The gradebook contract, version 2 | `functions/shared/districtConnectors.mjs` |
| 4 | The rostering contract, version 2; the snapshot; the reader of roster files; the comparison and its report; the two functions that answer "which classes" and "which teachers" with a list; the `roster-file` connector | `functions/shared/rosterContract.mjs`, `rosterFile.mjs`, `rosterReport.mjs`, `rosterMembership.mjs` |
| 5 | The lookup for outside ids, as a pure module. No collection is written. | `functions/shared/outsideIds.mjs` |

All of it is pure code in `functions/shared`: no screen, no Cloud Function, no collection, no rule and no browser file was added or changed, and nothing new is switched on for the current district.

**Not built, in the order I would build it:**

1. **The Grade Export screen reads its file writer and its words from the district's gradebook connector.** Makes `csv-export` whole for a teacher. The screen's text is pinned by many tests that read it as text, so it is slow, careful work. It needs real room in the teacher's first load first (2.4): moving the manifest and the zip's naming out of the first-load module they sit in would make some, and is the natural first half of this step.
2. **A script that reads a real roster file and prints the report.** The reader and the comparison exist; what is missing is reading the district's current records, which needs the caller's district (priorities, item 29).
3. **Linking screens.** A person links an outside class to one of ours, and maps an outside course to a MathMaster course. This is the first thing that would write lookup entries, so it brings the collection, its rules and its place in the tenancy inventory.
4. **Schools as records** (decision log Q6), so a class and a student can carry their school.
5. **Applying a report**, behind the owner's go-ahead.
6. **Memberships as records**: the end of "one class per student". Large; it changes the security rules and every roster query. Nothing built here has to be redone when it happens.
7. **ClassLink, Clever or Edlink**, whichever a paying district needs first.
