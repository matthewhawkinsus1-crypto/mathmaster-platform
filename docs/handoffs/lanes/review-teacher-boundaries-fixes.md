# Fixes: a teacher and the classes of other teachers

For findings 1 and 2 of `review-teacher-boundaries.md` and finding 1 of `review-teacher-first-hour.md`. Four separate changes, five patches in
`slice-patches/`, each cut alone on main `dc3ce3280282`; each also applies on main `c874fbe1d87f`, and all together there. Nothing is merged or
deployed, and no real project was read or written. The tests that showed the faults are turned around inside each patch.

| | Patch | Rules deploy? | What it does | What people see |
|---|---|---|---|---|
| 1c | `TEACHER-SEES-OWN-CLASSES` | no, browser | Home and the class pickers show a teacher the classes they teach; Home says when its controls are not for the class chosen | **Visible. Needs the owner's yes** |
| 1a | `ASSIGNMENT-CLASSES-OWNER` (and `-880` for the draft district rules) | **YES** | Only a teacher of one of a lesson's classes can change it | Another teacher's change is refused. **Needs the owner's yes** |
| 1b | `TEST-CYCLE-RECORDS-OWNER` | no, functions | A Test is opened by whoever teaches the students whose work it holds, not by its class list alone | Nothing, in ordinary use |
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
Test's current classes, nothing changes. When some do not, the class of the **oldest** record decides, and a teacher of another class is refused:
"This Test has the work of students in a class you do not teach. Ask your MathMaster administrator to check which classes it is assigned to."
So names, scores, grades, release and passing score stay closed after a re-pointing. What it cannot do:

- It does not give the Test back to its real teacher: the class list no longer names their class. Only 1a prevents that.
- A Test nobody has started has no records, so its class list still decides.
- Record of creation (`createdBy`) is not usable: no assignment carries one that a browser cannot write.
- Rarely it refuses wrongly: the oldest record names no class, and that student has since moved to another teacher. The administrator can still open the Test.

As today, a Test assigned to two teachers' classes is managed only by the administrator: the functions ask for every class.

## 2: the monitor

A row is kept only if the student's present class is one the caller teaches. The count of waiting pushes follows the same rule. The filter
comes before the newest 500 are taken, so another teacher's rows no longer push one's own off the list. The root administrator still sees every row of their
own posts. A student who moves takes their rows to the new teacher's view only if that teacher has a post for the lesson. Cost: one read per class and one
per student taught, each time the monitor opens. "Retry all" is unchanged: it can still re-send another teacher's student's failed row on one's own post, but names nobody.

## 1c: what to know before saying yes

- **"Select all"** in a new lesson's review picks only the teacher's own classes, because only those are offered.
- **The class bar** no longer sends an ordinary teacher to an Administration screen they do not have: "Ask your administrator to create a class so rosters, pacing and grades have somewhere to live."
- **For everyone, the administrator too:** Home follows the class in session. With another class chosen in the bar it now says "These controls and the live room are for Algebra II — Period 3, not Algebra I — Period 5, the class you chose."
- Two more sentences still name Administration to every teacher, and are not changed here: a student's profile (`StudentProfileDrawer.jsx:190`), and the review with no class to offer, which says to create or restore one (`LessonPreflightModal.jsx`).
- Otherwise the root administrator sees no change. A class with **no teacher of record** disappears for every other teacher, and a district administrator who is not root sees only the classes they teach.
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

**Still running: the full platform suite on all four together, on main `c874fbe1d87f`. Until it is recorded here, these patches are not gated.**

- **1c:** the existing teacher journeys pass at both widths, first load is within its baseline, and so do browser journeys C1 to C7, as two teachers and the administrator (in-memory teacher screens, not the first-hour lane's real-emulator rig, which was not rerun); removing the hiding, and giving the saves the short class list, were each caught. Giving the Library's controls the short list was **not** caught: the save works the classes out again from the full list, so nothing goes wrong. Four mutations of the three later items were each caught.
- **1a, whole rules suite:** 446 on main's rules, 454 on the draft rules, no failures. Two tests added afterwards (a live correction of 180 students at once; the ten shared lessons) pass on both: that file is 28 of 28.
- **1a, tests:** another teacher of the school, the second class's teacher, the older `admin` label, a district administrator at home and elsewhere, root, an unverified address, create versus update, removing the last class, six and more classes. Fourteen mutations of the condition were each caught, before the last two tests were added.
- **1a, pinned values changed on purpose:** six cells of the district isolation table and one with the switch on (an assignment update by someone who teaches none of its classes is now refused); the count of administrator exceptions, 58 to 59; the district administrator's own-district cells, 96 to 97, and the open cells in another district, 110 to 108.
- **1b, whole functions emulator suite (`test:challenge-finish`'s files):** 673, no failures; callable boundaries 80, no failures; six mutations caught.
- **2, the same suite:** 671, no failures; callable boundaries 80, no failures; three mutations caught. Two older test files gave their students no class; they now do.
- **Callable isolation, all four together:** exit 0, no failures.
- **Ledger** clean on each and on all four together. **Lint** clean on 1b, 2 and 1c.

| Patch | sha256 | Tree on `dc3ce3280282` (`-880`: on `7f193d5c404e`) |
|---|---|---|
| `TEACHER-SEES-OWN-CLASSES` | `685018cf494491d83d7473619cb127c2a1670b8cc0ae93ddb0ae01fb49b571f0` | `4f5797f8eb2411cfcf8c8dc931bfa92dbc23e178` |
| `ASSIGNMENT-CLASSES-OWNER` | `69c08ace332d235c7b4c9487b21dbac89a03fcc0c1b344e64dcdd6743ef42554` | `17d1b2212e0cc859bcc2cf1dff22f13ee49a4414` |
| `ASSIGNMENT-CLASSES-OWNER-880` | `cc4a5d0a397900ef3d980b394210ea72195206677eaa54daf989fe89ae285a5f` | `79602bd25065c45b225dbc43e1d8c73fd501b226` |
| `TEST-CYCLE-RECORDS-OWNER` | `8c69a8a43061558c26cc1fe3a8ff62a4a15d46f0e882047496e43bc84d80adf2` | `b3e2839e905c3f0748530e94eb6ad64d1b9a190b` |
| `GRADE-MONITOR-OWN-CLASSES` | `4670c2de7feac618f781720c01d052e451fa34e474992e8aa6434390e896cc45` | `58a74ad5eb6a4e2cb1de05e0da8b15f7f5f4e839` |
