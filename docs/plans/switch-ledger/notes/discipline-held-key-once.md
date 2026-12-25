# A key held down on a violation button records once (lane: accessibility review, F62)

Box **a (waits for the owner's yes)**. No new words.

**Why it waits for the owner:** it decides how many violations go on a student's record. Today, holding Enter on "Tardy" records one tardy for every repeat of the key. On the emulators one press held for four repeats wrote five records for one student. Two of a kind in five school days puts a student on the principal's report.

**What changes:** Enter held down on a button in a student's row counts once, until it is let go. The same goes for that row's "Undo", which asked the server again on every repeat (nine calls for one held key; the record was marked undone once, so no harm was done).

**What does not change:** what one deliberate press records, when it is sent, what counts as a repeat offence. Two presses still record two. Mouse and touch are as they were. Space already counted once.

**Not here:** the attendance marks do not have this fault: their buttons switch off while the mark saves, so a held key records one mark.

Held by `tests/platform/disciplineHeldKeyOnce.test.mjs` (red without the change).
