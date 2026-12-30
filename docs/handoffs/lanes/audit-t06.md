# Audit, track 6: closed days, bell times and the course list per district and school

Branch `claude/lane-audit-t06`. The lane: `claude/lane-t06-district-calendar`.

## Where it stands (30 December 2026)

- Read: the brief, the auditors' section and the lane rules.
- Launch line read at `ad2e1ba374aa` (tree `e0e6a530627c`). The trial folder is not on it.
- The lane's branch was not on the remote when I looked. Nothing audited yet.
- `npm ci` at the root and in `functions/`: both clean.
- Shared sealed rig (`8590bdb9345e`) on that commit: started, last line "proved" (chromium), then stopped.

## What the code does today (read at `ad2e1ba374aa`)

| Part | Where it is kept | Per district today | Per school today |
| --- | --- | --- | --- |
| Closed days | one checked-in list, `functions/shared/schoolYearCalendar.mjs` | no | no |
| Bell times | the settings document `classSchedule`, with a district's own copy | yes | no |
| Teaching calendars | `functions/shared/pacingCalendars.mjs`, by district, switch off as shipped | written, off | no |
| Course list | checked-in lists: `COURSES` (`functions/shared/classModel.mjs`, five) and `COURSE_OPTIONS` (`src/platform/rigor/courseProfiles.js`, two) | no | no |

Three server modules work the closed days out once, when they load: `supportDeadline.mjs`, `latePoints.mjs`,
`disciplineTracker.mjs`. One running server answers many districts, so a district's list must be handed to each
call and never kept from the call before.

In the browser the list is read by `schoolCalendarKeys.js`, `LiveClassMonitor.jsx`, `askTeacher.js`,
`studentControlsMigration.js`, `classTimeFact.js` and the two course calendars. All of them, and the server, must
change together, or a due date on screen and the server's differ.

## What I will check on every piece, besides the common list

1. The current district: every closed day, due date, late-point count, bell window and course choice is the same on
   the base and on the patched tree, for every day of the school year and the days either side, not a sample.
2. A person with no district on their sign-in, and a record with no label, read what they read today.
3. A second district with nothing set gets its own empty answer, never the current district's days or times.
4. Two districts asked in turn, and at the same moment, on one running server: neither gets the other's.
5. The same for two schools of one district.
6. Reads and saves under the district rules on the emulator: another district's, another school's, a student's and a
   signed-out one are refused.
7. The screen and the server give the same due date for the same district and school.
8. A bad value (a wrong date, an end before its start, an unknown course) is refused, not read as "no closed days".
