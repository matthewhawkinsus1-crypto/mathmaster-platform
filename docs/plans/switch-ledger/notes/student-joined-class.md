# The server saves when a student joined their class

Decision 65 ("new joiners count from the next week") and Q444. This is the saving part only; the rules that protect the field were already on `main`.

- `classJoinedAt` on `grades/{studentId}` is the server's time when it put the student into a class they were not in: a new account placed in a class (`createStudentAccount`), or a move (`setStudentClass`).
- Unchanged by: the same class again, being taken out of a class, a class's own new period or teacher (`saveClass`), an account merge, and the period-to-class migration.
- No saved time means the student joined before everything: nothing is left out for them.
- A move in a school still on periods (`assignStudentToTeacher`) has no class, so it saves no time.
- Nothing reads the field yet. Each reader is its own change, with its own yes.
- Nothing is saved until those two functions are released.

## The class a student left (Q445)

A lesson both classes were given still counts after a move, and a move saves its time over the old joining time. So `setStudentClass` also keeps the class that was left: `pastClasses` on the same row, `[{ classId, from, to }]`, newest last, the newest 20.

- Written by a move and by a removal; not when the class stays the same.
- `from` is the joining time that was replaced, empty when there was none. `to` and the new `classJoinedAt` are one time, from the server's own clock, because Firestore's server-time marker cannot stand in a list.
- A student with a period and no class is shown in the one class of that period. Given that class, they were already in it: nothing is saved. Given another, they joined it, and the class their period showed them in is the one they left.
- The row is read and written in one transaction, so two moves at once lose nothing.
- An account merge and its way back add nothing to it. It goes with the row when the student is deleted.
- **To be released together with the joining time above.** Released apart, a move in between loses the class that was left.
- Before any screen reads it, `firestore.rules` must refuse it from every browser, as it does `classJoinedAt`.

## When a student's sign-in was off (Q475)

A lesson due while a student's sign-in was off is left out of "Not finishing enough work". Turning sign-in back on clears `deactivatedAt`, so `setStudentAccountStatus` keeps the time away: `signInOff` on the same row, `[{ from, to }]`, newest last, the newest 20.

- Written only when sign-in is turned back on, and only when the day it was turned off is known. No day is guessed.
- Turning it off when it is off already now keeps the first day. It used to save a new one.
- The row is read and written in one transaction. A row deleted meanwhile is not made again; the administrator is told the student is not there.
- Before the screen reads it, `firestore.rules` must refuse it from every browser, as it does the two fields above.
- A combined account's way back turns its sign-in on, which would keep a time away that was only the merge's. The undo record holds the old list, and the last step puts it back, as for the joining time.
