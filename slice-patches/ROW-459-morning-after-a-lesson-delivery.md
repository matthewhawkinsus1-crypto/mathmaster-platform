# ROW-459: Home, the morning after a lesson

Polish walk row 459. Waits for the owner's yes. No server change.

**For the owner:** when a class has nothing open, a teacher's Home no longer shows yesterday's lesson on the students' tiles or says that the students "need a look".

| | |
| --- | --- |
| Patch | `ROW-459-morning-after-a-lesson.patch` |
| sha256 | `2ab1ca744be41267f0e661c8360048142919563c37f43dddc75ec0ed94255b45` |
| Base | `main` `c9734b4b6bbe` |
| Resulting tree | `879ddb4e85bc32c230df7adcd232fc8df41d0663` |
| New file | `src/platform/teacher/nothingOpen.js` |
| Changed | `src/TeacherHome.jsx`, `LiveClassMonitor.jsx`, `NewTeacherHome.jsx`, `nextView/homeModel.js` |

## What a teacher sees (made-up school, eight students, every lesson closed yesterday)

| | main | with the patch |
| --- | --- | --- |
| Today's view | "8 need a look"; four tiles "Disconnected" on yesterday's lesson, four "Not started" in red | "0 of 8 present students working"; eight plain tiles, "No assignment open" |
| New view | 4 need you, 4 not started (after five minutes, all 8 need you) | 0 need you, 0 not started, "Nobody needs you right now"; all 8 under "all here" |

Pictures: `ROW-459-shots/` (before and after, both views, laptop and phone, light).

Once a lesson opens, "Not started" is what it was. A raised hand still counts. A record from earlier the same day still shows.

## Checks

- `tests/browser/teacherWorkflow/morningAfterJourneys.mjs`: passes, both views, both widths. The planted fault is main's own code: 20 findings.
- `tests/platform/nothingOpen.test.mjs`: 4 pass.
- `walkthroughJourneys.mjs` 34 of 34. `accessibilityTeacherLiveClassTabs.mjs` passed, before one last change to the tile's name line.
- Ledger exit 0, its test 14 of 14, lint 0.
- First load, compressed / written: student Home -8 / 0 bytes, teacher Home +180 / +475, sign-in -4 / 0.
- Full platform suite: 22,221 tests, 22,219 pass, 0 fail, 2 skipped (the two always skipped).
- Firestore reads added: none; the lists were already on the page.

## Meets other patches

- `LEFT-THE-LESSON` (row 406): conflicts in `TeacherHome.jsx`, `NewTeacherHome.jsx`, `homeModel.js` and three ledger records.
- `POLISH-48-SETTLING-IN`: conflicts in `LiveClassMonitor.jsx` and its ledger record.

Joined cuts: `JOIN-ROW-459-delivery.md`.

## Not checked, or not covered

- Dark mode pictures; a real server; a screen reader.
- In this file the browser driver is not in the CI workflow; in the joined cut it is.
- With no class in session, Home still counts every student of every period (close to row 276).
- A Warm-Up timer still runs on a closed lesson in the made-up school, on main too. Not looked into.
- A student device whose date is a day behind would read "Not started" where it read "Disconnected".
