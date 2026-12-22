# Fixes: a teacher and the classes of other teachers

For findings 1 and 2 of `review-teacher-boundaries.md` and finding 1 of `review-teacher-first-hour.md`. Four separate changes, five patches in
`slice-patches/`. 1c is cut on main `d542afea7b2f`, because #894 added a ledger file it also adds (it keeps both sets of entries); the others are
cut on main `dc3ce3280282`. All apply together on `53cb8403cfd7`. Nothing is merged or
deployed, and no real project was read or written. The tests that showed the faults are turned around inside each patch.

| | Patch | Rules deploy? | What it does | What people see |
|---|---|---|---|---|
| 1c | `TEACHER-SEES-OWN-CLASSES` | no, browser | Home and the class pickers show a teacher the classes they teach; Home says when its controls are not for the class chosen | **Visible. Needs the owner's yes** |
| 1a | `ASSIGNMENT-CLASSES-OWNER` (and `-880` for the draft district rules) | **YES** | Only a teacher of one of a lesson's classes can change it | Another teacher's change is refused. **Needs the owner's yes** |
| 1b | `TEST-CYCLE-RECORDS-OWNER` | no, functions | A Test is opened, and archived, by whoever teaches the students whose work it holds, not by its class list alone | Nothing, in ordinary use |
| 2 | `GRADE-MONITOR-OWN-CLASSES` | no, functions | The grade monitor lists only the caller's own students | On a shared lesson, the other teacher's students leave the list |

**Which to choose.** 1c stops the accident and rides an ordinary release, but hides without forbidding. 1b and 2 close what another teacher could
*read, grade or release*, without a rules deploy. Only 1a stops the change itself: without it a teacher can still lose a lesson that someone re-points.

## 1a, in a teacher's words

- **Your own lesson:** nothing changes.
- **A lesson only another teacher's classes have:** you can still open it, copy it and file it in a folder. You cannot change its dates, questions, Warm-Up, exit ticket or marking period.
- **A lesson you share** (first assigned to their class, also to yours): you can both change its dates, questions, open or close its parts, and set its
  marking period, and each change counts for both classes, as today. **Only the teacher of the first class can change which classes have it.** You
  cannot take your own class off it; ask them.
- **Adding a class** to a lesson through Dates & Classes opens a separate copy, as today, so it still works for everyone.
- **A lesson with no class yet:** any teacher may edit and assign it, as today. If the first teacher removes the last class, it becomes one of these.
- **Creating a lesson:** unchanged.

**Teacher of record and co-teachers.** A class has one teacher, `teacherOfRecord`. No field records a co-teacher, so there is none to let in: a person
who works in the class without being its teacher of record **is locked out** of its lessons. The server already refuses them the class's Tests.

**Administrators.** The root administrator is never refused. A district administrator is let in for their own district. An account
that carries only the older `admin` label, without root, gets no exception: it is a teacher here.

**A class handed to another teacher** takes its lessons with it. **A deleted first class** does not stop the second class's teacher editing the
lesson, but then only an administrator can change its class list.

### Every browser write to an assignment

| Write | Who makes it | After 1a |
|---|---|---|
| Create, copy, import (`workspaceAssignmentActions.js:513, 534, 1249`) | any teacher | unchanged |
| Edit setup, dates and classes, questions, live correction, content repair (`:888, 1506, 1196, 1010, 1342`) | from the lesson's own screens | a teacher of one of its classes; the class list, the first class's teacher |
| Exit ticket, Warm-Up, open or close a part (`dolClassControls.js`, `warmupSectionControls.js`) | the teacher in the room | a teacher of one of its classes |
| File in a folder, rename a folder (`assignmentLibraryControls.js:37, 59`) | any teacher | unchanged. A rename moves everyone's lessons in one batch, so refusing one would refuse all |
| Marking period for a selection (`:134`) | any teacher | **refused whole if the selection holds one lesson of a class they do not teach**: "Bulk update failed" |
| Link or decide a warm-up challenge (`:268`, `liveChallengeService.js:67`) | the lesson's teacher | a teacher of one of its classes |
| Question seats for a class (`useTeacherRosterData.js:150`) | automatic, for the teacher's own students | unchanged for them |
| Display repair (`assignmentRuntimeRepairPersistenceStore.js:73`) | automatic when any teacher opens the Library, on any lesson | saved when the lesson's own teacher opens it. For others it is refused silently; the repair still shows on their screen |

Two limits. **More than six classes on one lesson:** its ordinary edits stay open to any teacher, as today, because a rule may look up only so many
documents; its class list is still protected. **One batch over lessons shared with many other teachers** may look up twenty documents in all;
ten lessons whose first class is each another teacher's went through with every switch on. More than that was not measured.

## 1b: does a functions-only check close finding 1 without a rules deploy?

**The harm, yes; the change, no.** Test records are written only by the server. When every record belongs to a student of the
Test's current classes, nothing changes. When some do not, the class of the **oldest record that names one** decides, and a teacher of another class is refused:
"This Test has the work of students in a class you do not teach. Your MathMaster administrator can open it, and can check which classes it is assigned to."
So names, scores, grades, release and passing score stay closed after a re-pointing. What it cannot do:

- It does not give the Test back to its real teacher: the class list no longer names their class. Only 1a prevents that.
- A Test nobody has started has no records, so its class list still decides.
- Record of creation (`createdBy`) is not usable: no assignment carries one that a browser cannot write.
- After a class is handed over, the teacher's remaining class must have work on the Test. If that class has not begun, or last year's Test is used again after its old class went to a colleague, the teacher is refused until one of their students begins or the administrator opens it.
- A record from before this change that names no class, whose student moves and then starts the Test from the new class, names the new class and can decide. The Test must be open to that student in the new class; the administrator can open it. Audit six agreed to leave it.
- It can still refuse wrongly, and the administrator can then open the Test: when no record names a class (only Tests from before this change) and the student who came first has since moved to another teacher.

Three cases audit six asked about, each now a test:

- **A record made before the student began** (Review waived, extra time, fewer items) named no class, so that student's moving away cost the teacher the Test. The server now writes the student's class on a record when it first makes it (`openedInClassId`), and a record that names a class speaks before one that does not. A record made before this change is never given a class later: its student may have moved since, and the first cut then named the colleague's class on it.
- **A Test for two of a teacher's classes, the first then handed to a colleague and taken off the list.** The remaining teacher keeps it if the server's own log of class changes (`adminAuditLog`) says they taught the first class when that work began, **and** a student of a class they still have has work on it. The colleague who now has the first class does not get it unless its class is on the list. A class changed by some other way than the class screen has no such log entry; then the administrator opens the Test.
- **A Test whose class list was emptied** could be archived by any teacher. Its records are now asked there too.

As today, a Test assigned to two teachers' classes is managed only by the administrator: the functions ask for every class.

## 2: the monitor

A row is kept only if the student's present class is one the caller teaches. The count of waiting pushes follows the same rule. The filter
comes before the newest 500 are taken, so another teacher's rows no longer push one's own off the list. The root administrator still sees every row of their
own posts. A student who moves takes their rows to the new teacher's view only if that teacher has a post for the lesson. Cost: one read per class taught and one
per student on the teacher's own rows, each time the monitor opens. "Retry all" is unchanged: it can still re-send another teacher's student's failed row on one's own post, but names nobody.

## 1c: what to know before saying yes

- **"Select all"** in a new lesson's review picks only the teacher's own classes, because only those are offered.
- **The class bar** no longer sends an ordinary teacher to an Administration screen they do not have: "Ask your administrator to create a class so rosters, pacing and grades have somewhere to live."
- **For everyone, the administrator too:** Home follows the class in session. With another class chosen in the bar it now says "These controls and the live room are for Algebra II — Period 3, not Algebra I — Period 5, the class you chose."
- **No one but the root administrator is sent to Administration any more**: a student's page and the review with no class to offer now say to ask the administrator.
- **A refused save says so.** After 1a, a save under Dates & Classes that the rules refuse says "Only the teacher of this lesson’s first class can change which classes have it. Nothing was saved. To change only the dates, put the classes back as they were." and the editor stays open; "Review / Edit Setup" does the same. Without this, 1a would refuse in silence, so **1c must be released before 1a's rules**.
- **A lesson keeps its classes in order.** Unticking a class and ticking it again, or "Select all", used to be able to put the other teacher's class first, and so hand them the class list under 1a.
- **A student with no class record**, in a period a colleague teaches too, is still named in the bar as on no class roster, and is put on no teacher's roster, as today.
- **"Release Feedback" on a Quiz or Test two teachers share** now says that the other teacher's class could not be checked, by the class's name. Today it says every assigned student has finished, without having looked at that class.
- **The new teacher view** gets the same short list: checked in a browser. No file under `src/components/teacher/next` is changed.
- Otherwise the root administrator sees no change. **Before the release, look in Administration for any live class with no teacher of record**: such a class disappears for every other teacher, and a district administrator who is not root sees only the classes they teach.
- A teacher with no class sees a plain message in place of the class screens.
- When a teacher edits a shared lesson, the other teacher's classes are named and kept.
- It hides; it does not forbid. The Library still lists other teachers' lessons with their buttons.

## 1d: the shared settings (`firestore.rules`, `teacherManagedSettingsDoc`)

Any teacher may write, or delete, all seven. Proposal only; no patch is cut.

| Record | Holds | Who should write it |
|---|---|---|
| `weeklyPathGoals` | the weekly Path goal, by class | the class's teacher, or an administrator |
| `classPacing` | how far each class has got, by class | the class's teacher, or an administrator |
| `skillOverrides` | skills opened or hidden; one list, each entry for a class **or, with no class, for everyone** | the class's teacher for their class; an administrator for everyone |
| `courseProfiles` | course and honors by period, only for students not yet in a class record | an administrator |
| `gradingPeriods` | the marking periods and the current one, for the whole school (rewards and Late Passes read it) | an administrator |
| `assignmentFolders` | the school's folder list | any teacher, as today |
| `classSchedule` | bell times and A/B days, one record for the whole school, by design today | **reported only, not changed** |

**A second fault in the first three (read in the code, not run).** The app reads them once, when it opens, and saves the **whole** record. A teacher who opened the app before
a colleague's change and then saves their own class puts the colleague's old setting back. No one is told.

**Why there is no rules patch for them.** The rules cannot look inside a whole-record save to find whose classes changed, and a stale screen would be refused for another
teacher's entry. The order would be: first the browser saves only its own class's entry (this alone ends the overwriting, no rules deploy); then a rule asks
that the entry's class is theirs. Taking `delete` away from teachers can be done at any time: no screen deletes these records.

## Two answers

- **Does `updateTestCycleAudience`'s `addStudentIds` need the same check on R4?** No check of its own: it already refuses any student, and any class, the caller does not teach. Its entrance trusted the class list, so R4 needs 1b's entrance check.
- **Is there a read-only query that shows whether a live assignment's classes were ever changed by someone other than its creator?** None was found, and none can be certain: a browser write records no author. One can be written that **lists the
  assignments to look at**. For each, it would compare `assignedClassIds` with what only the server writes: the class on Test records and exam sessions, the classes of students with work on it, the
  teacher of its Classroom posts, and `audienceHistory`. It reads all assignments, roster rows and classes, and the Test records. A lesson re-pointed and put back, or one with no work yet, would not show. Not written, not run.

## Checks

**All four together, as now cut, on main `53cb8403cfd7`:** functions suite 693 (`test:challenge-finish`'s files), callable boundaries 101, isolation 5, whole rules suite 467, no failures. This lane's own `test:platform` on exactly these four has not finished; on the cut before, which differed only in the order of one function's parameters, it gave 22,086 passes, 2 skipped and one failure, which that order fixed.

Audit six's own run of every main patch together on `53cb8403cfd7`: platform 22,102 tests, tools 2,029, functions 703, rules 481 (468 on PR #880), no failures. Its 22 teacher journeys passed on these four.

- **1c:** the existing teacher journeys pass at both widths, and first load is within its baseline. Browser journeys C1 to C12 pass, as two teachers and the administrator (in-memory teacher screens; the first-hour lane's real-emulator rig was not rerun). Each new part was undone on purpose and caught, the new view's list and the shared period included. Not opened in a browser: the refusal message of "Review / Edit Setup". Giving the Library's controls the short list was **not** caught: the save works the classes out again from the full list, so nothing goes wrong.
- **1a, whole rules suite:** 446 on main's rules, 454 on the draft rules, no failures. Two tests added afterwards (a live correction of 180 students at once; the ten shared lessons) pass on both: that file is 28 of 28.
- **1a, tests:** another teacher of the school, the second class's teacher, the older `admin` label, a district administrator at home and elsewhere, root, an unverified address, create versus update, removing the last class, six and more classes. Fourteen mutations of the condition were each caught, before the last two tests were added.
- **1a, pinned values changed on purpose:** six cells of the district isolation table and one with the switch on (an assignment update by someone who teaches none of its classes is now refused); the count of administrator exceptions, 58 to 59; the district administrator's own-district cells, 96 to 97, and the open cells in another district, 110 to 108.
- **1b:** its own fourteen tests pass; the mutations of the changed parts were each caught.
- **2:** the first version asked for students by class and turned the platform suite's one-class guard red (`singleClassGuard.test.mjs`; audit six found it). It now reads, by id, the students on the teacher's own rows, and the guard passes unraised. Its own five tests pass and five mutations were each caught. Two older test files gave their students no class; they now do.
- **Ledger** clean on each and on all four together. **Lint** clean on 1b, 2 and 1c.

| Patch | sha256 | Tree on `dc3ce3280282` (`-880`: on `7f193d5c404e`) |
|---|---|---|
| `TEACHER-SEES-OWN-CLASSES` | `e035f6088c4ccc639fc55fe41b8c6d40c9b7f9b6aac6f8d54b1bb916c1ff4301` | `6d29df0122674f37d45d47102ab40c54be96e26d` (on `d542afea7b2f`) |
| `ASSIGNMENT-CLASSES-OWNER` | `69c08ace332d235c7b4c9487b21dbac89a03fcc0c1b344e64dcdd6743ef42554` | `17d1b2212e0cc859bcc2cf1dff22f13ee49a4414` |
| `ASSIGNMENT-CLASSES-OWNER-880` | `cc4a5d0a397900ef3d980b394210ea72195206677eaa54daf989fe89ae285a5f` | `79602bd25065c45b225dbc43e1d8c73fd501b226` |
| `TEST-CYCLE-RECORDS-OWNER` | `41692d3e7bb21b49b85ca66455dd24afea8e4fb4245edcb60950177da718ee7f` | `d2c6eb0f45e72a647f5195299ed9193b3e8dc25f` |
| `GRADE-MONITOR-OWN-CLASSES` | `459468269ab0bdea7bb123841f2ddafcd187330f39594a9b4ffb06ac8ed6a9ee` | `87f8bc2617683f3be7a2791893742999417441da` |

## Polish notes

Raised only, not fixed. Seen in this lane's own browser runs (invented school, 1440 wide), or read in the code where marked. "Usual view" is the teacher view with the side menu.

| Screen, and how to reach it | What a person sees | Why it reads as unfinished | Who meets it |
|---|---|---|---|
| Usual view, Home, "Live classroom ready" | "Home is using the lightweight live roster so it does not keep every student's historical grade record in memory." | Explains the program's memory use to a teacher | Every teacher, every day |
| Usual view, page heading | "Assignments, eight class periods, DOL schedules, inclusion supports, and evidence reports" under "Instructor Dashboard" | A feature list, not a heading; "eight" is fixed whatever the teacher has | Every teacher |
| Usual view, side menu | "Class & Bell Sche…" cut off; section names centred over left-aligned items; emoji for icons | Looks unaligned; the new view has proper icons | Every teacher |
| Usual view, Assignments, any lesson | A "Content V1" chip; "ONTIME" as one word; "progress, grades and live activity in its details" wrapping one word to its own line on every card | Internal version, missing space, filler text | Every teacher |
| Assignments, three-dot menu, Dates & Classes | "Algebra II — Period 3 · Period 3": the period twice; date boxes in a typewriter font with a grey bevel; a small centred note under left-aligned chips | Repeated words, unstyled controls | Any teacher who names a class with its period |
| The same, "Save Dates" | The button also saves the classes, but its name says only dates | A teacher cannot tell what it saves | Every teacher |
| Assignments, Create and Assign, import a lesson, step 2 | "Assignments are targeted by MathMaster class ID. Period is derived from the selected class only for bell-schedule timing."; "Course rigor destinations"; "STANDARD: none" | Developer wording | Every teacher who creates a lesson |
| The same, step 3 | "You no longer need to choose a second Classwork/Practice designation here." | Explains a removed feature to people who never had it | The same |
| The same, step 2 | "Select all" and "Clear" are plain browser buttons beside a styled "Save to Library"; "Clear" is live with 0 selected | Two button styles in one window | The same |
| The same, on arrival | "MathMaster repaired 35 authoring details automatically. Review the assignment in Preflight." and it covers the end of the footer's text | Alarming number, internal word "Preflight" (the window is called "Review assignment"), overlap | The same |
| New teacher view, Home, teacher with no class | "No classes meet today.", "No more classes today", and a class chooser offering only "All classes" | Reads as a day off; the usual view says to ask the administrator | A new teacher's first day |
| Usual view, Home, teacher with no class | "No class is in session", then "Choose an active class above" with none above, an "All periods" filter over nothing, and "0 of 0 present students working" | Controls and instructions that cannot be followed | A new teacher's first day |
| Usual view, Home and Assignments, a refused change (read in the code) | Exit ticket, Warm-Up and marking-period failures show the database's own words, "Missing or insufficient permissions." | A raw error, with no next step | A teacher changing a lesson that is not theirs, once 1a is deployed; anyone whose sign-in lapsed |
| Assignments, Move to Folder, when the save fails (read in the code) | Nothing at all: the lesson stays where it was | A silent failure | A teacher on a poor connection |
| Weekly Path goals, Curriculum Pacing, skills opened or hidden (read in the code) | A teacher's save can put back a colleague's older setting, with no message | Settings that undo themselves | Two teachers working the same day |
