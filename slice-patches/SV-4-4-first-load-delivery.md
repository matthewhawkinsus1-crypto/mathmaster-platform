# Delivery: the new student Home under the first-load ceiling (SV-4-4)

**Gated. Audit eleven: take, nothing owed, with `SV-4-5` (below), the test it asked for.** Behind `NEW_STUDENT_VIEW`, off. Needs `FL-1` first. The cut to land is the places lane's `slice-patches/landing/91-SV-4-4-first-load.patch` (group 9, sha256 `701e66af09ac…`): this patch with its ledger records joined on `main` `2e9ff54b9`. The earlier cut, without `FL-1`, is `8d28565b`, in this file's history at `f6710b8f2`.

With the switch on, the student Home downloaded 720.9 KB first; the ceiling is 693.0 KB (the 685.0 KB baseline and its 8 KB allowance). With `FL-1` and this patch it is **684.7 KB**. With Shapes and Plane Space on as well (the tester's +4.9 KB) it comes to about **689.5 KB**, by adding up: that build was not made. Nothing is changed in what a student sees; two moments come slightly differently, below.

| | |
| --- | --- |
| File | `slice-patches/SV-4-4-first-load.patch` |
| sha256 | `1bff40b81537fc137297459cf367954ffc8ec44d59f6a1fc62a7556cad08da02` |
| Goes on | tree `ac338dfcdea4`: the places lane's copy `e5d551e61` (without `slice-patches/` and its page) with `FL-1`. Last in the stack |
| Tree after | `9894ddab943b4b1f5929d817a2139196c41b6611`. On `main` `e9327740c` only ledger records need joining |
| Shared files | `lazyScreens.js`, `useStudentScreenPrefetch.js`, `vite.config.js`. `App.jsx` is not touched |

## What each cut saves

Student Home as `scripts/check-first-load-budget.mjs` measures it, switch on.

| | Home | Saves |
| --- | --- | --- |
| Before either patch (tree `e68f578cb116`) | 720.9 KB | |
| With `FL-1` (tree `ac338dfcdea4`) | 714.1 KB | 6.8 KB |
| **With this patch too** | **684.7 KB, 208 files** | **29.4 KB** |

What each cut in this patch saved, built one after another on the first cut:

| Cut | Saves |
| --- | --- |
| The open assignment's screen is its own file, fetched as soon as Home is on the page | 16.8 KB |
| Late Pass words, the TEAMS grade, class celebrations and the build stamp come just after Home is drawn | 8.6 KB |
| The Recovery panel comes with the assignment's page; the page's own words, the tabs and the Late Pass window are split from what Home uses | 4.0 KB |

As written, with `FL-1`: 2,232,522 bytes before, 2,140,590 after.

## Where the new view's bytes are

Compressed, by share of file, before this patch: the new Home and its words 10.3 KB, the Late Pass rules 5.3 KB, the frame 6.2 KB, the two style sheets 5.7 KB, TEAMS 3.3 KB, the rest small. Leaving at the switch: today's Home and what only it used, about 11 KB.

## Left alone

- **The code that saves an answer, 61 KB**, is the biggest single piece. The owner has ruled it stays in the first load (`firstLoadStudentScreens.test.mjs`). It has not moved, and a test here holds that.
- The question frame's slot, about 0.9 KB, is the question lane's.
- My Math Path's choices, about 12 KB: teacher screens share them. Not needed to get under.
- With the switch off, the first cut would save today's Home about 17 KB too. That could be noticed (below), so it is not in `FL-1`.

## What is different to a student

- **Pressing Continue in the same instant Home appears**, before the assignment's file is here: the assignment's frame comes later (table). From 0.7 s on the frame comes as fast as before.
- **The bottom of Home** (class celebrations, build number), an open Late Pass and the TEAMS number come once Home is drawn. The last two already waited for the server. On the way back to Home all are there at once.
- If the file with those later parts cannot load, Home is whole without them. If the assignment's file cannot load, the app says so where it did for the question's file. The assignment page keeps its Try again.
- A teacher's first View as Student waits for the assignment's file, as it did for the question's.

From the press on "Continue", production harness builds of this cut, processor slowed four times, 5 Mbps and 60 ms, medians of five runs, in milliseconds:

| Pressed | Frame, before | Frame, now | Question, before | Question, now |
| --- | --- | --- | --- | --- |
| As Home appears | 223 | 571 | 2,607 | 2,716 |
| 0.7 s later | 206 | 210 | 2,406 | 2,446 |
| 2 s later | 203 | 212 | 1,121 | 1,158 |

The question comes 40 to 110 ms later. Home itself came at 4,967 to 4,941 ms with the patch, and 5,014 to 5,054 without.

My first version of cut 2 made that press 0.4 to 0.6 s slower. The cause was that the file, though here, was still waited for. That is fixed and a test holds it.

## Checks

- Switch off: 783 files, 0 differ from the build without this patch.
- Switch ledger 0. Lint 0.
- **Firestore reads:** no new read. Home asks for its Late Pass uses and the TEAMS answer as before. The places lane's check counts them.
- **The cut before, `e2e29aa2`, did not pass.** On `main` `e9327740c` with every other patch, the places lane's full suite had 1 failure in 22,330: `listenerLifecycleGuard` could not follow how Home hands its TEAMS subscription's release to React. Nothing leaked. The code now returns it plainly; the guard is untouched. This lane had not run that test: its related set was chosen by file name.
- On this cut (tree `9894ddab943b`): every test file that scans the source or names the new view's files, 2,971 tests, 0 fail, that guard among them. The places lane has it on `main` `2e9ff54b9` with `FL-1` and the eight groups (tree `2cd4cd15d759`): **full suite 22,336 tests, 22,334 pass, 0 fail, 2 skipped, exit 0; browser checks 480 of 480, exit 0**; switched off, 0 of 784 files differ.
- The timings, the screens walk and all but three of the planted faults were run on `e2e29aa2`, which differs only in those lines. The three about TEAMS and Home's later parts were run again on this cut.
- Planted faults: 20 of 20 caught. One, the assignment mounted again on each draw, is caught by the test file stopping, not by a named check.
- Tests that read source lines were changed to follow the new lines, none loosened: `appShellSplit`, `classworkExampleCoverage`, `studentGradeCenterRouting`, `newStudentViewFold`, and the shared reader `helpers/newStudentScreens.mjs`, which now knows one more folded shape and still checks that its off side is today's line.
- This lane's screens walk: exit 0, on `e2e29aa2`.
- The earlier cut `8d28565b` passed the places lane's 480 browser checks, with Firestore reads the same as today's.
- Not checked: a real Chromebook, the real server, a screen reader, a build with every switch on.

`tests/browser/teacherWorkflow/newStudentView.vite.config.mjs` makes every swap now. Any other config that turns the switch on, such as the places lane's `time-to-home.config.mjs`, should use `NEW_STUDENT_VIEW_ON_DEMAND` in place of `STUDENT_HOME_ON_DEMAND`; with only the old one it still works, but measures the larger Home.

## SV-4-5: the test audit eleven asked for

`slice-patches/SV-4-5-never-mounted-again.patch`, sha256 `23a800ab2fca3dca0b32dac41e3e588053edd205197723be11c315d4edd548c2`. Goes on the landing set's end tree `86cdc22228d8`; tree after `b65914de8d586d12e013cd180b47a9233304b6a3`. One test file, no `src` change, so no build changes.

- **What it holds:** the open assignment's screen is chosen once for each visit. With `const Screen = here || Later` instead, the student's input is mounted again, empty. The test was red 6 times of 6 with that line and green 6 of 6 with the real one.
- **Why nothing was red before:** React usually begins a held draw again once the code is here, and both lines then choose the same thing. It goes on with the draw it had begun only when the code arrives while the browser is too busy to continue. The test makes that moment with React's own scheduler.
- **Can a student meet it today, if the line were changed?** By reading React 19.2.8: no. Only its development build marks the arrived file in the way that lets the draw go on. The production build begins again. The line guards against a later React.
- Checks: 87 tests of the new view's files, 0 fail; ledger 0; lint 0. The full suite was not run with it.
