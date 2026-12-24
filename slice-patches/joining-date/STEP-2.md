# Lessons due before a student joined: step 2, design

Teacher view lane, 24 December 2026. **Design only; nothing is built.** It follows [DESIGN.md](DESIGN.md) and the owner's answers there (Q444, Q445, Q446). Read from main `df50a21a8` with the eight Home patches and step 1.

## What it does

"Not finishing enough work" stops counting lessons a student could not have done. A lesson due before they joined is left out. A lesson their old class was also given still counts after a move.

## Why the joining date is not enough

Every move saves a new date over the old one. A student who changes period in November would have October's lessons left out, though both classes were given them. The admin log holds every move, but no browser may read it (`firestore.rules`, `adminAuditLog`).

## The proposal: the server also keeps the class a student left

When `setStudentClass` takes a student out of a class, it adds one entry to a list on the student's row: `pastClasses`, each `{ classId, from, to }`. `from` is the joining date being replaced, or empty when there was none; `to` is now.

- One more field in a write that already happens. No new collection, index, server function or read.
- It is written for a move and for a removal, not when the class stays the same.
- A student cannot change it: the rules let them change named fields only, and this is not one. A teacher's browser could, on a student they teach. What it could change is that student's line in this list. I would add the field to the server-only rule beside `classJoinedAt`, with the next rules release; step 2 need not wait for it.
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

If only the new class was given the lesson, it is left out for a student who came later.

## A student switched off and on again (one question for the owner)

Turning sign-in back on clears the date it was turned off, so nothing on the row says they were away. After two months off they can be named for lessons due while they could not sign in.

**Should lessons due while a student's sign-in was off be left out? I recommend yes.** `setStudentAccountStatus` would add `{ from, to }` to a list `signInOff` when it turns sign-in back on. A lesson due on a day from `from` to `to`, both included, is left out. If no, this part is dropped and the rest stands.

## What it does not fix

- **Moves made before this is live.** No entry was saved for them. The joining date is not saved today either, so for those students nothing changes: every lesson counts.
- **A student with a period but no class.** `assignStudentToTeacher` changes the period, and a class with that period then shows them. No date and no history are saved, so every lesson counts, as today. Giving the student a class in Accounts starts the record.
- **Two accounts combined.** The kept account keeps its own dates and list. The retired account's are not added.
- **Other places that count old work**, such as the gradebook and Home.

## Order

- **2a, server:** the list or lists above, on top of step 1. It should go out **in the same functions release as step 1.** Between the two releases a move would save a new date and lose the old class for good, except in the admin log.
- **2b, screen:** the rule above. Merged only when 2a is live. With step 1 live and 2a not, it would drop students who had only changed period, which is what Q445 rules out.

Each has its own audit and its own yes.

## Checks when it is built

- 2a: the two functions run as written (`serverCallableHarness`): a move, a removal, a return, the same class again, a first placement; off and on, on when already on. Account merge and its undo on the emulator. Demo-people writer. Data map, ledger.
- 2b: one test per row of the table; due before, on and after the joining day and the leaving day; late evening, where the day differs between UTC and the district; an extension past the joining day; lists missing or malformed. Each broken on purpose once. First load byte for byte.
