# Delivery: the new student Home under the first-load ceiling (SV-4-4)

**This page describes the first cut, `8d28565b` (at `f6710b8f2`). The patch file is now `e2e29aa2154d`, cut again on `FL-1`: 684.7 KB, not yet walked or run through the full suite. This page is brought up to date when it is.** Behind `NEW_STUDENT_VIEW`, off.

With the switch on, the student Home downloaded 720.9 KB first; the ceiling is 693.0 KB (the 685.0 KB baseline and its 8 KB allowance). With this patch it is **684.8 KB**. With Shapes and Plane Space on as well (the tester's +4.9 KB) it comes to about **689.6 KB**, by adding up: they are not on this tree, so that build was not made. Nothing is changed in what a student sees; two moments come slightly differently, below.

| | |
| --- | --- |
| File | `slice-patches/SV-4-4-first-load.patch` |
| sha256 | `8d28565bcb056204097bb8fad6d25b893139360e7c8aa189d398652d5c16191e` |
| Goes on | tree `e68f578cb116`: the places lane's copy `6ce7e8f10` (without `slice-patches/` and its page) with the newest `SV-4-3`, `ccafdc25`. After `SV-6-5`, last in the stack |
| Tree after | `fd28beda1e9aa48c06197418bd409da69a0ce108` |
| Shared files | `App.jsx` (one name in a folded line), `lazyScreens.js`, `useStudentScreenPrefetch.js`, `vite.config.js` |

## What each cut saves

Student Home as `scripts/check-first-load-budget.mjs` measures it, switch on, built after each cut.

| Cut | Home after it | Saves |
| --- | --- | --- |
| Before | 720.9 KB | |
| 1. Late Pass words, the TEAMS grade, class celebrations and the build stamp come just after Home is drawn | 712.3 KB | 8.6 KB |
| 2. The open assignment's screen is its own file, fetched as soon as Home is on the page | 695.5 KB | 16.8 KB |
| 3. "Practice this skill" is worked out with the assignment's page; the four exam names come without the exam registry | 688.8 KB | 6.7 KB |
| 4. The Recovery panel comes with that page; the page's own words, the tabs and the Late Pass window are split from what Home uses | 684.8 KB | 4.0 KB |
| **All** | **684.8 KB, 207 files** (was 214) | **36.1 KB** |

As written: 2,252,180 bytes before, 2,140,969 after.

## Where the new view's bytes are

Compressed, by share of file, before this patch: the new Home and its words 10.3 KB, the Late Pass rules 5.3 KB, the frame 6.2 KB, the two style sheets 5.7 KB, TEAMS 3.3 KB, the rest small. Leaving at the switch: today's Home and what only it used, about 11 KB.

## Left alone

- **The code that saves an answer, 61 KB**, is the biggest single piece. The owner has ruled it stays in the first load (`firstLoadStudentScreens.test.mjs`). It has not moved, and a test here holds that.
- The question frame's slot, about 0.9 KB, is the question lane's.
- My Math Path's choices, about 12 KB: teacher screens share them. Not needed to get under.
- With the switch off, cuts 2 and 3 would help today's Home by a similar amount. That changes today's build, so it is not done.

## What is different to a student

- **Pressing Continue in the same instant Home appears**, before the assignment's file is here: the assignment's frame comes later (table). From 0.7 s on there is no difference.
- **The bottom of Home** (class celebrations, build number), an open Late Pass and the TEAMS number come once Home is drawn. The last two already waited for the server. On the way back to Home all are there at once.
- If the file with those later parts cannot load, Home is whole without them. If the assignment's file cannot load, the app says so where it did for the question's file. The assignment page keeps its Try again.
- A teacher's first View as Student waits for the assignment's file, as it did for the question's.

From the press on "Continue", production harness builds, processor slowed four times, 5 Mbps and 60 ms, medians of three runs, in milliseconds:

| Pressed | Frame, before | Frame, now | Question, before | Question, now |
| --- | --- | --- | --- | --- |
| As Home appears | 270 | 748 | 2,815 | 2,872 |
| 0.7 s later | 249 | 226 | 2,575 | 2,656 |
| 2 s later | 335 | 273 | 1,571 | 1,491 |

My first version of cut 2 made that press 0.4 to 0.6 s slower. The cause was that the file, though here, was still waited for. That is fixed and a test holds it.

## Checks

- Switch off: 783 files, 0 differ from the build without this patch.
- Switch ledger 0. Lint 0.
- **Firestore reads:** no new read. Home asks for its Late Pass uses and the TEAMS answer as before. Counted by the places lane's check.
- Planted faults: 21 of 21 caught.
- Tests that read source lines were changed to follow the new lines, none loosened: `appShellSplit`, `classworkExampleCoverage`, `studentGradeCenterRouting`, `newStudentViewFold`, and the shared reader `helpers/newStudentScreens.mjs`, which now knows one more folded shape and still checks that its off side is today's line.
- Browser walks and `npm run test:platform`: running.
- Not checked: a real Chromebook, the real server, a screen reader, a build with every switch on.

`tests/browser/teacherWorkflow/newStudentView.vite.config.mjs` makes every swap now. Any other config that turns the switch on, such as the places lane's `time-to-home.config.mjs`, should use `NEW_STUDENT_VIEW_ON_DEMAND` in place of `STUDENT_HOME_ON_DEMAND`; with only the old one it still works, but measures the larger Home.
