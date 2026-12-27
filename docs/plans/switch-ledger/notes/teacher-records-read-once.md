# A teacher's page reads again only the student who answered (lane: demo school administrator)

Box **d**: a repair, for every teacher, with no switch. No screen, word, number or read of the database changes.

A grades snapshot carries every student, whoever's record changed, and `data()` builds a whole record again each time it is asked. The page asked up to four times for every student at every answer. Now each changed record is read once, and the rest are kept as they were last read (`useTeacherRosterData.js`). `profile` is still made again for everyone each time, because a support plan can begin or end with the date.

It lasts as long as the listener: a new one starts from its own first snapshot. Held by `teacherRecordsReadOnce.test.mjs`.
