# Row 55 over the integrator's trial, adding nothing to the first load

The fifteen patches of row 55 and one more, 00, to go on after the trial. Cut again on 30 December so that no page's first load grows.

- **Base:** `claude/lane-after-release-set` at `d84b42b9a5e7bb441d4e40fc95458497e3290438`, then its `slice-patches/launch-trial-other-side/` 02 to 32, without 26 and 27 (01 is on the line). Tree `57992107ffcf11e1ed9a727b4e12bca005d0d482`.
- **End tree:** `f25fe079539cbdb0d2a6d448c529ce9d908be90d` (`1f098af687f5` before 16). `git apply --index` each file in name order. Checksums: `SHA256SUMS`.
- **The same files as before:** 01 to 06, 08, 10, 14, 15. **Ledger records only:** 12, 13. **Code changed:** 07 (it sits on 00; its own lines are the same), 09 and 11. **New:** 00, and 16, a joined ledger record.
- **16** joins `LoginScreen.jsx.json` so the ledger is 0 in one step from main's `9c9f13f819e7`. One record cannot serve two bases: to check from the trial instead, use `joined-from-the-trial/16-ledger-joined.patch` in its place (tree `a8ebc216393a`). Without 16 each patch alone is 0, and one step from the trial is 1 from 07 on. An earlier version of this page said 0 in one step; my script printed the wrong exit code.

## First load

| Compressed bytes against the trial alone | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| `measure.mjs` | **-144** | **-140** | **-101** |
| Really fetched in the 12 seconds after opening, on the rig | **-159** | **-30** | **-43** |

The trial measures 133,820 / 628,908 / 758,421, and really fetches 622,783 / 2,335,510 / 2,336,034: once a Home is open, the app fetches its other screens by itself. Counted with `docs/handoffs/lanes/review-teacher-first-hour/bytes-fetched-at-opening.mjs`; the number of files is the same before and after.

**It is less as a set, not piece by piece.** 00 takes off about 405 bytes on each page, and the other patches spend most of it: 08 costs 116, 09 costs 102, 04 to 07 cost 47 together. Take the set whole. What the rig shows and the measure cannot: the student's Grades screen is 119 bytes bigger (15), and two files of the teacher's late answers 67 (01).

**08 stays in the first load.** It was tried as a late file. "Finishing sign in…" shows for a moment on every opening, so every browser fetched it. Kept in, it also works when the connection drops during the wait.

**The teacher Home's extra** (the 122 in the lead's question) was patch 11 (+118) and patch 12 (+28), with 13 giving back 25. Holding a late import moved 11's host file into another of the teacher's joined files. 11 has no import there now.

## What changed

- **00, new.** "Connect your account" and "Your account is not added yet" move from `LoginScreen.jsx` to `src/auth/AccountNotConnected.jsx`, loaded when shown. The same words, boxes and buttons. **One difference:** the panel under the title comes a moment after it, once its file arrives. If the file does not arrive, the app's own page for a late screen shows: "MathMaster was just updated" with a button, or, with no connection, "MathMaster could not load this screen".
- **09.** The stand-in for a refused storage, and its sentence, are fetched only by a browser that refuses storage, before the page opens. If the file does not arrive, the page opens as it does today.
- **11.** The check comes with the bell schedule's own screen (`ClassScheduleSettings.jsx`), the only place its Save button is, instead of being fetched when Save is pressed.
- No sentence is changed. The baseline is not raised.

## Checked

Ledger in one step 0 from each base with its own 16; order test 0; lint 0. **READY, checks finished 12:54 UTC, 30 December, all on `f25fe079539c`:**

- Whole unit suite, server packages installed: four shards, each exit 0. 25,743 tests, 25,741 pass, 0 fail, 2 skipped.
- `tests/tools` 2,165 of 2,165; lint 0; build 0. Of 22 plain checks 21 at 0; `ledger:switches` exits 1 measured from today's main, and does so on the bare line too.
- Sign-in walk on the sealed rig: 102 of 102, exit 0.
- Browser jobs: 1 asked, 1 run, 1 pass (`student-teacher-journeys/app-urls`).
- Audit three, 11:27 UTC: CONFIRMED, TAKE.

Take all seventeen or none: the bytes hold only for the whole set. The merge needs the owner's yes.
