# Memberships as records: the end of "one class per student, one teacher per class"

**Date:** 2026-12-10
**Status:** design, **decided by the lead, 2026-12-10** (below). Step 0's guard is built as tests only (`tests/platform/singleClassGuard.test.mjs`); nothing else is built. **Nothing in it changes what the current district sees**, at any step, until a step says so and the owner has said go.

## Decided by the lead, 2026-12-10

| # | Decision | Reason | The option not taken, and its cost |
| --- | --- | --- | --- |
| M1 | **C is the way** (`classId` and `assignedTeacherEmail` stay as the student's primary class and its teacher, with the lists beside them), **B is the shape** (lists on the record, checked with `hasAny`), **enrolment records (D) are deferred** | The only path on which the current district sees nothing at any step; the rules keep reading the record being listed | A alone cannot be authorized by the rules (ten-lookup cap); B in one change touches about a hundred files and the rules at once; D is a collection nothing needs until a roster is applied |
| M2 | **One grade, two sections: the grade goes to the primary class's section, unless the assignment was given only to the other class. Decided provisionally**; on the owner's list to confirm before the first district with a student in two math sections (none exists today) | It is what a teacher sees in the gradebook, so the owner confirms it; until a student is in two classes nothing depends on it | Both sections: one grade counted twice in the district's gradebook |
| M3 | **Step 0's guard is built now, in this lane, as tests only**: two counts that may only go down. It is merged only after the lead has told the lanes | It fails closed for every lane and every open pull request | Waiting: new code keeps deepening the single-class shape meanwhile |

Questions 2, 3, 6 and 7 below were not answered and stay open, with the recommendations given.
**Reads with:** the strategy, area 2 ("the largest gap between the current shape and what a roster feed delivers … new code should stop deepening it"); the connectors design section 3.4 (the gap, and how the roster contract fences it); `functions/shared/rosterMembership.mjs` (the two functions that already answer with a list); `functions/shared/classModel.mjs` (`membershipFieldsFor`, `studentsInClass`); `functions/shared/authorizationContext.mjs` (why authorization must be readable from the record queried); the schools design of the same date (a student's `school` is one value, not a list).

## The question

Today a student's record (`grades/{studentId}`) names exactly one class (`classId`), the period of that class (`classPeriod`) and the teacher of that class (`assignedTeacherEmail`). A class (`classes/{classId}`) names exactly one teacher (`teacherOfRecord`). Every roster feed instead sends **enrolments**: a student in a class and a lab, a section with a co-teacher, a special-education teacher who supports a student in someone else's section. How should MathMaster hold "who is in which class, and who teaches it" so that all of that fits, without breaking the security rules, the gradebook sync and the roster screens, and without the current district noticing anything?

## The size of it, measured on 2026-12-10 (at `2f46d89d`), two ways

**Method 1, text:** every whole-word occurrence in the tracked `.js`, `.mjs`, `.cjs` and `.jsx` files under `functions/` and `src/`, comment lines removed; then the forms that read a field (`x.classId`, `x?.classId`, `'classId'` in quotes, `{ classId } = …` on one line).
**Method 2, syntax tree:** every file parsed with the TypeScript compiler (2,242 files, none failed to parse), and each occurrence classified as a property read, a property write, a destructuring read, a string (a query's field name, a field list), an object key (building a record) or a local variable's name. Comments are never counted.

| Field | Where | Files that mention it (text / tree) | Reads (text / tree) | Files that read it (text / tree) |
| --- | --- | --- | --- | --- |
| `assignedTeacherEmail` | `functions/` | 25 / 25 | 46 / 47 | 23 / 24 |
| | `src/` | 7 / 7 | 17 / 17 | 7 / 7 |
| `classPeriod` | `functions/` | 40 / 40 | 97 / 117 | 30 / 36 |
| | `src/` | 117 / 117 | 223 / 277 | 79 / 97 |
| `classId` | `functions/` | 99 / 99 | 610 / 728 | 81 / 99 |
| | `src/` | 230 / 230 | 980 / 1,172 | 170 / 222 |

**How to read it.** The two methods agree exactly on which files mention each field. They differ on reads because the text method sees destructuring only when it fits on one line (the tree found 159 destructurings of `classId` in `functions/` alone, many over several lines), and counts a quoted name inside a template only when it is quoted. The tree's numbers are the better ones; the text method is the check that the tree missed nothing (it found no file the tree did not).

**`classId` is not only the student's class.** It is also the id of the class record itself, a field copied onto assignments' overrides, checkpoints, Class Points, rewards and Late Pass records, and the name of many local variables (the tree found 612 local names in `functions/` and 614 in `src/`, not counted as reads above). Of the property reads of `.classId`, the ones read off something named for a student or the signed-in user (`student`, `user`, `gradeData`, `studentData`, `studentRecord`, `profileDrawerStudent`) are 277 of 1,407, about one in five. **So the honest size of "code that reads a student's class" is: every read of `assignedTeacherEmail` (64 reads in 31 files), most reads of `classPeriod`, and roughly a fifth of the reads of `classId`, about 280 to 400 reads in perhaps 100 files.** Not every one of them would change; most read "the class this screen is about", which stays one class.

**The places that matter most are fewer, and were counted exactly (both methods agree):**

| | Count |
| --- | --- |
| Queries of the student records (`grades`) filtered by one of the three fields, server | 29 (22 by `classId`, 5 by `assignedTeacherEmail`, 2 by `classPeriod`) |
| The same, browser | 1 (the teacher's roster: `grades` where `assignedTeacherEmail` is the teacher; `src/App.jsx`) |
| Lines of `firestore.rules` (comments removed) naming `classId` / `classPeriod` / `assignedTeacherEmail` / `teacherOfRecord` | 62 / 5 / 10 / 8 |
| Rules that fetch the student's record to decide (`get(…/grades/$(…))`) | 19 |
| Functions that write the three fields onto a student | 1 (`membershipFieldsFor`), called from 4 places |

The method-1 script and the method-2 program are short and were run from a scratch folder; they are described above well enough to repeat, and the numbers will move as the code does.

## Why this is harder than adding a list

The security rules are the constraint. Firestore's rules can look up another document, but at most ten per request, so **a teacher's roster query over more than ten students cannot be authorized by looking up each student's class**. That is why `assignedTeacherEmail` exists: it is a copy of the class's teacher, written onto the student, so the rule can read it from the very record being listed (`teachesStudent()` in the rules; the explanation is in `classModel.mjs` and `authorizationContext.mjs`). Whatever replaces "one class" must keep that property: **who may read a student must be written on the student.**

The platform has already solved the list form of this once. Records about a student's work (evidence, checkpoints, support events) carry `authorizedTeacherEmails`, a list, and the rules check it with `hasAny([the teacher's email])`, which works for a teacher's list query that uses `array-contains`. The rules carry a comment recording that the `in` operator looked right and failed for list queries. It is used in 23 lines of the rules and 39 program files.

## The options

### A. An enrolments collection, and nothing on the student

`enrolments/{id}`: one record per person, class and role (student or teacher), with its begin and end dates, whether it is primary, its school, and its outside id (through the outside-ids lookup). The student's record no longer names a class.

- **For:** the standard's own shape, one to one. History comes free (a record with an end date says when a student left a class). A co-teacher is just another enrolment.
- **Against: it breaks the rules.** A teacher's roster query lists student records; the rule for each one can no longer find the teacher on the record, and cannot look up the enrolments (ten-lookup cap). The 19 rules that fetch the student's record to check a child record have nothing to compare with. Every one of the 30 roster queries becomes two queries and a join in code. The gradebook sync, Grade Export, family messages, Live Challenge, test cycles and the browser's roster all change at once. **Option A alone is not workable; it needs a list on the student record anyway**, for the rules.

### B. Lists on the student record, and on the class

The student record carries `classIds` (every class they are in) and `teacherEmails` (every teacher of those classes); the class carries `teacherEmails` beside `teacherOfRecord`. A small map, `memberships`, keyed by class id, carries what a list cannot: `{ role, primary, since, id }` per class, where `id` is a platform-made membership id that an outside enrolment id can point at.

- **For:** the rules keep reading the record being listed, with `hasAny`, the pattern already proven here. A roster query becomes `array-contains` instead of `==`, one query as now. The gradebook sync's "students of this class" is one query as now. No new collection, no join.
- **Against:** a query may use only one `array-contains` (or `array-contains-any`, up to 30 values) at a time. One query of the student records today uses `classId in [up to 30 classes]` (family messages, `functions/lib/familyMessageOutbox.js`); it becomes `array-contains-any` on `classIds`, which cannot be combined with a second list filter in the same query (none of the 30 roster queries has one). Two other `classId in` queries read collections that keep their own copy of the class id (secure exam sessions, students' assignment controls) and do not change. History is not kept: a student leaving a class removes the entry. Every change to a class's teachers rewrites `teacherEmails` on every student of the class, as a handover rewrites `assignedTeacherEmail` today.

### C. Keep the single fields as "the primary class", and add the lists beside them

`classId`, `classPeriod` and `assignedTeacherEmail` stay, meaning the student's **primary** class, its period and its teacher. `classIds`, `teacherEmails` and `memberships` (option B) are added beside them, and always include the primary.

- **For:** **every one of the ~100 files that reads the single fields keeps working, unchanged, and keeps meaning something true.** Readers move to the lists one at a time, each in its own reviewed change, through `rosterMembership.mjs`. The rules gain an `||` beside each check rather than being rewritten. For a student in one class, which is every student of the current district, the lists say exactly what the single fields say, so nothing visible can change.
- **Against:** two ways of saying the same thing, kept in step by one function (`membershipFieldsFor`, already the only writer). A reader that should look at all classes and still reads `classId` is quietly wrong for a student in two classes; that is what the guard in "the smallest first step" is for.

### D. Enrolment records as the history, lists on the student as the authorization copy (A and B together, reached through C)

The full answer for a district that applies a roster feed: an `enrolments` collection keeps the standard's records with their dates, and the lists on the student are written from them in the same transaction, exactly as `assignedTeacherEmail` is written from the class today.

- **For:** history, dates and co-teaching held properly; the rules unchanged from B.
- **Against:** two stores kept in step; a new collection, rules block, inventory entry. Worth it only when something needs the history.

## Recommendation

**C now, as the way there; B as the shape; D only when a district applies a roster feed and something needs enrolment history.**

- C is the only option under which the current district sees nothing at any step, because for a student in one class the lists equal the single fields.
- B is where C ends when the last reader of the single fields has moved; the single fields can then be kept as the "primary" (a roster marks a primary teacher, and Grade Export needs one section per student per gradebook), or retired. That is a decision for then.
- A alone does not work with the rules, and D costs a collection that nothing needs until a feed is applied (the owner has said report-only for now).

## What each choice does to the rules, the gradebook sync and the roster screens

| | Rules | Gradebook sync and Grade Export | Roster screens |
| --- | --- | --- | --- |
| **A** | `teachesStudent()` and the 19 rules that fetch the student's record lose their answer; a teacher's roster query cannot be authorized | "Students of this class" becomes a query of enrolments and a fetch of each student | The browser's roster becomes two queries and a join; every screen that groups by class changes |
| **B** | `teachesStudent()` becomes `hasAny` on `teacherEmails`; the 19 lookups compare with `classIds`; `rosterAuthorizationUnchanged` pins the lists too | `grades where classId ==` becomes `grades where classIds array-contains`; the "students the teacher holds" check (for district numbers two students share) becomes `teacherEmails array-contains` | The roster query becomes `teacherEmails array-contains`; a student in two of a teacher's classes appears once in "all classes" and once in each class |
| **C** | Each check keeps its single-field branch and gains a list branch (`… == email \|\| teacherEmails.hasAny([email])`); nothing is refused that was allowed, and for a one-class student both branches give the same answer | Unchanged until it is moved; moved, as B | Unchanged until moved; moved, as B |

**One question for the gradebook that no option answers by itself.** Grades are kept per student and per assignment (`gradesByAssignment`), not per class. If a student is in two classes and one assignment is given to both, today's sync would send that one grade to both sections. Whether that is right depends on the two sections (a class and its lab: probably not; two separate courses: the assignment would not be shared). The recommendation: a grade goes to the section of the student's **primary** class unless the assignment was given to only the other class. **Decided provisionally by the lead, 2026-12-10 (M2)**, and on the owner's list to confirm before the first district with a student in two math sections.

## The migration that changes nothing visible for the current district

Every step is its own reviewed change. Steps 1 to 3 write nothing to production.

| Step | What | Visible | Writes to production |
| --- | --- | --- | --- |
| 0 | **The smallest first step** (next section) | No | No |
| 1 | `rosterMembership.mjs` gains what readers need, each answering from the single fields today: `classIdsOfStudent` (built), `teachersOfClass` (built), `teacherEmailsOfStudent`, `studentIsInClass`, `primaryClassOf`. The browser's `src/platform/student/rosterMembership.js` asks them instead of reading the fields | No | No |
| 2 | `membershipFieldsFor` also writes `classIds: [classId]`, `teacherEmails: [assignedTeacherEmail]` and `memberships` for every student it writes; `saveClass` also writes the class's `teacherEmails: [teacherOfRecord]`. Behind a switch, off as shipped. The rules list the new fields as server-owned (pinned against the browser, as `rosterAuthorizationUnchanged` pins the three today) | No | No (switch off) |
| 3 | The rules gain the list branch beside each single-field check, with emulator cases: a one-class student is allowed and refused exactly as before; a two-class student is readable by both teachers | No | A rules deploy, no data |
| 4 | **The owner's go-ahead:** the switch on, then one pass over `classes` and `grades` writing the lists from the single fields (the backfill tool's shape: one collection per run, dry run first, conditional writes, a report) | **No**: every list equals its single field | Yes |
| 5 | Readers move from the single fields to `rosterMembership.mjs`, one area at a time (the 30 roster queries first, then the gradebook sync, then the screens), each change proven by a test that a one-class student gives the same answer before and after | No | No |
| 6 | Only now can a student be put in a second class (a person, or an applied roster). The first district that needs it is the first that sees anything | For that district only | Yes |

The current district never reaches step 6 unless it asks for students in two classes.

## The smallest first step: stop new code deepening the assumption

Before any data changes, three things, each small:

1. **A guard test that may only go down. Built (2026-12-10, decided by the lead, M3): `tests/platform/singleClassGuard.test.mjs`, with its scan in `tests/platform/helpers/singleClassScan.mjs`,** in the style of the Texas-logic guard. Two ratchets, both read with comments left out (`executableSource`):
   - **(a)** the program files under `src/` and `functions/` whose code names `assignedTeacherEmail` or `classPeriod`: **171** on the spine at `2f46d89d`, a checked-in list. A new file naming either fails, with a message naming `functions/shared/rosterMembership.mjs` and this design. A listed file that stops naming both must leave the list, so the list cannot sit above the truth. The list counts every mention, write or read, because a file that builds the single-class shape depends on it as much as one that reads it. `classId` is not guarded by name: it is too common (it is every class record's id).
   - **(b)** queries of the `grades` collection filtered by `classId`, `classPeriod` or `assignedTeacherEmail`: **30 in 16 files** (29 on the server, 1 in the browser), per file, may only go down. This is the same number the text and syntax-tree methods above found.
   - **Mutation-checked:** 19 deliberate breaks, each red (a new file naming either field; a new grades query in a new file and in a listed one; a file dropped from or added to the list; a count above the truth; the total not the sum or above where it started; comments read as code, in each of the three places; the word boundary on either side, which needed a test sample added after the first run let it through; the browser's `query(collection(db, 'grades'), where(…))` form; a filter after another filter; the browser not scanned).
   - **Against `origin/main`** (`2b3f604c`): the query table is identical; the file list is 169, two fewer, because the spine moved the discipline form's field list (which names `classPeriod`) into `districtProfile.mjs` and `districtProfileData.mjs` (decision D5). The list belongs to the spine and travels with it.
   - **Open pull requests on 2026-12-10:** none of #755, #761, #766, #773, #775, #776 changes either count. #766 (a draft) edits three listed files (`TeacherWorkspace.jsx`, `newViewScreens.jsx`, `teacherPlaces.js`) without changing whether they name the fields.
2. **The three missing helpers** in `rosterMembership.mjs` (step 1 above), so that the guard's message has somewhere to send people.
3. **A line in `AGENTS.md`** under the existing guidance: a student may be in more than one class and a class may have more than one teacher; ask `rosterMembership.mjs`, write for a list.

This costs about a day, changes no behaviour, and is the step the strategy asked for ("new code asks 'which classes is this student in' through one function, which today answers with one").

## Costs

| | Build | Running |
| --- | --- | --- |
| Step 0 (the guard, the helpers, the guidance) | About a day | None |
| Steps 1 to 4 (the fields, the switch, the rules, the pass) | About a week and a half, mostly tests; the rules change needs the full emulator suite | One write per student and class for the pass; then nothing, since the lists are written in the same writes as today |
| Step 5 (moving readers) | The large part: the 30 queries are a few days; the gradebook sync and Grade Export a week; the screens weeks, area by area, each slow because many are pinned by tests that read their source | A teacher who teaches a student in two classes sees them in both; no extra reads |
| D, if ever | A collection, rules, inventory and a writer kept in step with the lists: about a week | One write per enrolment change |

## If this is declined

- **If A is chosen:** the rules need a different authorization shape for every student-facing collection; this design does not know one that scales past ten students, and recommends against it.
- **If B is chosen without C** (replace the single fields in one change): it touches about a hundred files and the rules at once, in one release, on live data. Possible, and the riskiest way to get to the same place.
- **If nothing is done:** the roster contract already fences the gap (the report says "in more than one class; MathMaster holds one"), so a roster feed can still be read. Applying one could not put a student in two classes. Step 0 is still recommended, because it costs a day and stops the count growing.

---

## Questions for the lead

**Answered by the lead on 2026-12-10** (see "Decided by the lead" at the top): 1 yes (M1); 4 provisionally, and the owner confirms (M2); 5 the guard is built as tests and merged after the lanes are told (M3). Questions 2, 3, 6 and 7 stay open.

1. **C as the way, B as the shape, D deferred.** Agree?
2. **The field names:** `classIds`, `teacherEmails` (student and class), `memberships` (a map by class id). `teacherEmails` is a list of emails because the rules compare with the sign-in's email; it is not a key, so decision Q7 is kept. When teachers get opaque ids, it changes with them. Agree, or should the list hold teacher ids from the start (and the rules read an id claim)?
3. **The meaning of the single fields after the migration:** keep `classId` / `assignedTeacherEmail` as "the primary class and its teacher" for good (Grade Export needs one section per student), or retire them once no reader is left?
4. **One grade, two sections** (above): send a grade to the primary class's section unless the assignment was given only to the other class. Agree, or is this one for the owner (it is what a teacher sees in the gradebook)?
5. **The guard of step 0** fails a new file that reads `assignedTeacherEmail` or `classPeriod`. That will stop other lanes' work that is in flight; the failing message says what to do. Turn it on now, or after telling the lanes?
6. **Step 4's pass** is a write to every student record, like the district backfill. Same tool, its own run, after the district backfill and the school pass of `grades`? (The order matters only for the number of trigger starts.)
7. **A membership's own id** (in `memberships.{classId}.id`) is what an outside enrolment id points at (`{ kind: 'membership', id }`). Platform-made, `m-` and 20 letters and digits. Agree?

## What stays the owner's

- **The pass over existing records (step 4)**, which writes to every student and class. Recommendation: yes, after the district backfill of the same collections, outside class hours, as for the backfill.
- **Putting any student in a second class (step 6)**, for any district. Recommendation: not for the current district unless a teacher asks for it; for a new district, only through an applied roster, which is itself the owner's go-ahead (report-only for now).
- **Whether a teacher should see a student who is in two of their classes in both class views.** Recommendation: yes; that is what the student's timetable says.
- **One grade, two sections (M2, decided provisionally by the lead):** a student's grade goes to their primary class's section, unless the assignment was given only to the other class. The owner should confirm this before the first district with a student in two math sections; none exists today. Recommendation: confirm it.
