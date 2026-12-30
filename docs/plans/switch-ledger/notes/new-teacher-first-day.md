# A new teacher's first day: why each hunk has its box

Lane `claude/lane-new-teacher-first-day`. The design is `docs/plans/2026-12-29-new-teacher-first-day.md` (on that branch);
the order is Q684, piece 2. No server function, rule, index or stored record is new or changed.

## The switch

`TEACHER_FIRST_DAY` (`src/platform/teacher/firstDay/firstDaySwitch.js`), **false**. `vite.config.js` defines
`globalThis.__TEACHER_FIRST_DAY__` from it. Turning it on is the owner's decision.

## Every hunk is (b)

Each change to a screen stands behind that constant, and the new files are fetched only from behind it. **What proves off
changes nothing:** two exact builds (the same commit stamp and time), the base and this patch. Every file is the same but
one: `NewTeacherHome`, fetched after the first load and only in the new view, is 3 characters longer (a `false` that draws
nothing). The three first loads are the same, byte for byte once file names are held still.
`tests/platform/teacherFirstDay.test.mjs` holds the switch off and each screen as before with it off.

`TeacherHome` reads its new props from `arguments[0]` and not from its list of props: a name in that list stays in
every teacher's first load (91 bytes for the two, measured), whatever the switch says.
