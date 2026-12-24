# ROW-459: Home, the morning after a lesson

> **Cut again, 24 December, on main `df50a21a8`**, after "Your school" (tree `8acaf4d3a5475b568b7af8ad0085c5ab4b741376`). Sha256 `8adb03727faff1e1879ec20166c925946eb8624b6e4c5b34facbf7f68b9ce24d`, tree `446f56012c30de4a7ab9868d72376f776cbb68c1`. Still waits for the owner's yes.
>
> - Neither LEFT-THE-LESSON nor POLISH-48 is on main, so this is the cut without them. `JOIN-1` and `JOIN-2` are for the older main and no longer apply.
> - The program change is the same. The browser check is now a CI step, and also looks as class begins. Once a lesson opens it asks for 8 in "need you" and 8 in "not started", which is how main now counts.
> - `morningAfterJourneys.mjs` 40 of 40; without the change, 32 findings. `walkthroughJourneys.mjs` 34 of 34. 349 related tests pass. Ledger 0, lint 0.
> - **First load, downloaded: student Home +18 bytes, teacher Home +436** (5,506 left). The owner has not been asked about these bytes.
> - Audit eleven: **take, when the full suite on this tree is clean and with the owner's yes.** Eleven faults put back, eleven caught. A record from earlier today still shows; a hand raised with nothing open still counts.
> - For the owner to know: "No assignment open" also shows for a class sitting a Test, and beside a lesson that is closed but still open for practice.
> - Small: on a phone the tile's name button is 23 pixels tall, 25 before.
> - Full platform suite: not run on this cut. The tables below are the earlier cut's.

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
