# Lessons due before a student joined: step 2, design

Teacher view lane, 24 December 2026. **The server half (2a), the rules line and the screen (2b) are built. The sign-in-off part is built too, after the owner's yes (Q475): [sign-in-off/](sign-in-off/README.md). Audit eleven has read the design and their points are in.** It follows [DESIGN.md](DESIGN.md) and the owner's answers there (Q444, Q445, Q446). Read from main `df50a21a8` with the eight Home patches and step 1.

## What it does

"Not finishing enough work" stops counting lessons a student could not have done. A lesson due before they joined is left out. A lesson their old class was also given still counts after a move.

## Why the joining date is not enough

Every move saves a new date over the old one. A student who changes period in November would have October's lessons left out, though both classes were given them. The admin log holds every move, but no browser may read it (`firestore.rules`, `adminAuditLog`).

## The proposal: the server also keeps the class a student left

When `setStudentClass` takes a student out of a class, it adds one entry to a list on the student's row: `pastClasses`, each `{ classId, from, to }`. `from` is the joining date being replaced, or empty when there was none; `to` is now.

- One more field in a write that already happens. No new collection, index, server function or read.
- It is written for a move and for a removal, not when the class stays the same.
- Only the server may write it. A student already cannot. A teacher's or administrator's browser could, so the rules must refuse it when a row is changed and when one is created, as they do for `classJoinedAt`. **The rules line must be live before the screen (2b).** The server half need not wait.
- `to` and the new joining date are one and the same time, taken once from the server's own clock. (Firestore's server-time marker cannot stand inside a list, and two clocks could fall on either side of midnight.) This replaces the marker step 1 uses in `setStudentClass`.
- The read and the write become one transaction, so two presses cannot lose an entry. The list keeps its newest 20.
- It holds class ids and dates, no names, and is erased with the row.

## The rule on the screen

In `lessonIsDueFor` (`unfinishedDueWork.js`), after today's tests. "Day" is the school's day in the district's time zone (`districtSetting('timeZone')`), and "due" is the date for that student, extensions included. A lesson counts when either is true:

1. it is due on a day **after** the day they joined this class, or there is no joining date;
2. a class in `pastClasses` was given the same lesson, and it is due after the day they joined that class (or that date is empty), up to and including the day they left it.

| Case | October's lesson, given to both classes |
|---|---|
| Joined the school in January | Left out |
| Moved from period 2 to period 5 in November | Counts |
| Moved by mistake and put back the same day | Counts |
| Removed in September, back in November | Left out: they were in neither class |
| In the class since before this was released | Counts, as today |
| Had a period and no class, then given a class in Accounts | Counts, as today (see below) |

If only the new class was given the lesson, it is left out for a student who came later. A teacher's separate copy for each class is two lessons here, so the new class's copy is left out too. That is the safer answer: work done on the old copy does not show on the new one, so today such a student is named for work they may have finished.

**A student with a period and no class.** Every screen shows them in the class that has that period, so they were already there. Step 1 as built saves today's date when they are given a class, which would leave out all their earlier lessons. 2a changes that: no date is saved for a student who had a period and no class and is given a class **of that same period**, as the migration already does. Given a class of another period, they did join it: the date is saved, and the class their old period showed them in is kept as the one they left. A student removed from a class is "Unassigned", not in a period, so their return is still dated.

## A student switched off and on again (one question for the owner)

Turning sign-in back on clears the date it was turned off, so nothing on the row says they were away. After two months off they can be named for lessons due while they could not sign in.

**Should lessons due while a student's sign-in was off be left out? I recommend yes.** `setStudentAccountStatus` would add `{ from, to }` to a list `signInOff` when it turns sign-in back on. A lesson due on a day from `from` to `to`, both included, is left out. If no, this part is dropped and the rest stands.

## What it does not fix

- **Moves made before this is live.** No entry was saved for them. The joining date is not saved today either, so for those students nothing changes: every lesson counts.
- **A student with a period but no class.** `assignStudentToTeacher` changes the period, and a class with that period then shows them. No date and no history are saved, so every lesson counts, as today. Their first move after they are given a class starts the record.
- **Two accounts combined.** The kept account keeps its own dates and list. The retired account's are not added.
- **Other places that count old work**, such as the gradebook and Home.

## Order

- **2a, server:** the list or lists above, on top of step 1. It should go out **in the same functions release as step 1.** Between the two releases a move would save a new date and lose the old class for good, except in the admin log.
- **The rules line**, with a rules release, before 2b.
- **2b, screen:** the rule above. Merged only when 2a and the rules line are live. With step 1 live and 2a not, it would drop students who had only changed period, which is what Q445 rules out.

Each has its own audit and its own yes.

## Checks when it is built

- 2a: the two functions run as written (`serverCallableHarness`): a move, a removal, a return, the same class again, a first placement, a student with a period and no class, two moves at once, the 21st move; off and on, on when already on. Account merge and its undo on the emulator. Demo-people writer. Data map, ledger.
- The rules: no browser adds, changes or removes either list, or creates a row holding one, in `firestore.rules` and the district draft.
- 2b: one test per row of the table; due before, on and after the joining day and the leaving day; late evening, where the day differs between UTC and the district; a move a minute before midnight; an extension past the joining day; lists missing or malformed. Each broken on purpose once. First load byte for byte.

## 2a and the rules line as built

| Patch | Goes on | Tree after | sha256 (first 16) |
|---|---|---|---|
| `step-2a-server-keeps-the-class-left.patch` | main `df50a21a8` with step 1 | `b56afc440c20` | `6e07e59183dd24ed` |
| `after-988-steps-1-and-2a.patch` (both steps in one) | #988 at `36cde31e2` (tree `b679dce0442e`) | `c1f8f828ebd7` | `16be996060f3da43` |
| `rules-only-the-server-writes-past-classes.patch` | main, alone | `53aad7303c47` | `69f179ab919c2726` |

Step 1 then 2a also apply after the eight Home patches, and after #928 with or without them.

**#988 needs its own cut.** It moves the write in `setStudentClass` into `commitRosterMove`, which also queues the student's records to follow them. In that cut `commitRosterMove` can be given the row as it stands, read in the same transaction. #990 does not touch these lines; only ledger records meet.

**What is stored:** `pastClasses` on the student's row in `grades`: class ids and times, no names. The data map says so. The row is deleted with the student, and the deletion suite's made-up student now has the field.

Checked:

- Tests written first. The rules test was seen red before the rule. 2a's test file could not load before the code was there, so its proof is the next sentence. Eleven parts of 2a taken out one at a time; each turns a test red.
- Emulator, on main: account merge and its way back 15 passed, student deletion 75, 0 failed. One of them makes two moves at once on a real database.
- On #988's cut: 395 related tests, account merge 16, a moved student's Test 14, 0 failed. On #990 with 2a: 68 related tests, student deletion 77, 0 failed.
- Ledger 0 and lint 0 on both cuts of 2a. First load: 0 bytes on main and on #988, as written and as downloaded.
- One test of step 1 changed with it: a move's joining time now comes from the server's own clock, not Firestore's marker, so that both times are one.
- The rules line: the whole rules suite 482 passed, and 1,061 platform tests that read the rules, 0 failed. **Audit eleven: take.**
- **Audit eleven on 2a: take, when the related tests and the full suite are clean.** The related tests are: 5,565 passed, 0 failed. The full suite is too, on the cut for main after #954 (tree `a41c7066f9b5`): 25,065 passed, 0 failed, 2 skipped.
- **Once #954 is on main, use the files in [after-954/](after-954/README.md). They land after polish set A: use [after-set-a/](after-set-a/README.md).**

## 2b as built

`step-2b-screen-leaves-out-earlier-lessons.patch`, sha256 `0f5b79bf343be6d7`. It goes in after Home patch 6 and step 2a. On main after #988 with steps 1 and 2a and all eight Home patches (tree `f3853d73bb58`) it gives `853861c9aa8b39ec8178d6eede862ed908a65884`.

**It needs its own yes from the owner (box (a)), and goes in only when 2a and the rules line are live.**

What a teacher sees: in Grading, To review, "Not finishing enough work" can name fewer students, or show smaller numbers. No words or layout change. Nothing changes for a student with no saved joining date, which is every student until 2a is live. Classic does not have this list.

- The rule is the one above: every row of the table has a test, and so have the joining and leaving days to the last moment of the day at school, late evening, a student's own later date, two moves, and history that is missing or malformed.
- History that cannot be read is dropped, so a lesson is left out and nobody is named on a guess. A joining date that cannot be read counts as none.
- Tests first: 9 of the 12 new ones seen red (the other 3 describe what already held). Fifteen parts taken out one at a time: eleven turned a test red. Of the other four, one showed a missing test, now added; one was a needless check, now removed; two make no difference to any answer.
- One class of 200 students who have each moved 20 times, with 150 lessons: about 0.3 seconds in all, was 0.1, still done in short turns.
- First load: 0 bytes, as written and as downloaded, on the sign-in, student and teacher pages. Ledger 0, lint 0, build 0.
- **Audit eleven: take, when the full suite is clean.** They put eleven faults back; each turned a test red. **The full suite on that tree is clean: 25163 passed, 0 failed, 2 skipped.** Not looked at in a browser with a moved student: nothing new is drawn.
- For the owner to know, none a fault: a lesson given to one student alone, due on or before the day they joined, is left out when they have no earlier class; a joining date that is there but cannot be read counts every lesson; students moved before step 1 is live have no date, so nothing changes for them.

**Not in it:** lessons due while a student's sign-in was off. That is its own piece: [sign-in-off/](sign-in-off/README.md).
