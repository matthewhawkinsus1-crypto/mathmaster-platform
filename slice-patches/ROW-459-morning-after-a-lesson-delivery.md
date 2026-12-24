# ROW-459: Home, the morning after a lesson

> **Cut again, 24 December, on main `df50a21a8`**, after "Your school" (tree `8acaf4d3a5475b568b7af8ad0085c5ab4b741376`). Sha256 `c11f62e07a88139bfbf5e8b93dfa850f78e809e07a5d4c1f21c5f1d7e411c6ae`, tree `74b56d01578ff3b31b9f0dfea462a3c24a4721ca`. It replaces `8adb03727faf`. Still waits for the owner's yes.
>
> **What a teacher sees today:** the class has no lesson open, but Home shows students in red. Some still show yesterday's lesson and "Disconnected", because they shut their laptop on it. The others say "Not started" and "Check the device and the sign-in". The top says "8 need a look", or "8 need you" in the new view.
>
> **What they see after:** plain tiles that say "No assignment open", no red and no advice. The count is 0, and the new view says "Nobody needs you right now". When a lesson opens, "Not started" is back as before. A raised hand still counts.
>
> **Pictures:** `ROW-459-shots/`, taken again on this cut: `before-` and `after-`, both views, laptop (1366) and phone (390).
>
> - Neither LEFT-THE-LESSON nor POLISH-48 is on main, so this is the cut without them. `JOIN-1` and `JOIN-2` are for the older main and no longer apply.
> - **First load, downloaded: teacher Home +282 bytes** (it was +436 in the cut before), **student Home and sign-in nothing** (-9 and +1). The rule now lives in `liveAttendance.js`, which both Homes already fetch, instead of a file of its own.
> - **It cannot load after Home.** It decides what Home first draws. Loaded later, the red tiles would show first and then go.
> - **A student's name on a phone** is 25 pixels tall to press, as on main. The cut before made it 23.
> - `morningAfterJourneys.mjs` 44 of 44, now with the name's height; without the change, 32 findings; without the height, 2. `walkthroughJourneys.mjs` 34 of 34. 1,858 related tests pass. Ledger 0, lint 0.
> - Audit eleven on this cut: **take, when the full suite on tree `74b56d01578f` is clean and with the owner's yes.** It did not repeat its keyboard check on this cut.
> - For the owner to know: "No assignment open" also shows beside a lesson that is closed but still open for practice.
> - **Correction, a class sitting a Test:** while a Test is open for the class, this patch leaves the tiles as they are on main. They are red, say "Not started", "No assignment open" and "Check the device", and count under "need a look". Seen in the browser, in both views, before and after. The students who are testing send Home no live record. The wrong words are main's; this patch neither makes them nor mends them. Not built: what the tiles should say instead, which waits for the owner.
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
