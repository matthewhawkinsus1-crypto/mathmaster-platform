# Lane: the new student view's frame (slices 1c, 1d, 2a, 2b, 2c)

Branch `claude/lane-student-view-frame`, cut from `main` `c874fbe1d87f`. This lane owns the frame's files (rail, bars, More, the
routing inside the new view). Other lanes ask for frame changes through the integrator.

Everything is behind `NEW_STUDENT_VIEW`, off. Nothing here is deployed, nothing writes to production data, and today's teachers
and students see no change: with the switch off, two exact builds are identical by `diff -r` for 1c (against `main`), 2b (against
2a) and 2c (against 2b). 2a is a move and is the one slice whose built files differ (see its row).

## State, 22 December

**Every patch here is WORKING, NOT GATED.** Lint, the switch ledger, the exact builds, the mutations and this lane's browser
checks pass. The full platform suite is running on 1c and has not run on the others.

Clashes with the other two lanes, tried in the auditor's order (1c, SV-3, SV-4, 05-A, 05-C): neighbouring rows in
`scripts/lib/ciAreas.mjs`, the every-switch-off doc and the browser-gates workflow; and 05-C in `StudentFrameChrome.js` and its
ledger record. 2b also meets SV-3-2 and SV-4-2 in `src/app/lazyScreens.js` and its and `App.jsx`'s ledger records: two separate
mounts, both needed.

## The patches

Under `slice-patches/`, applied in this order on `c874fbe1d87f` (checked in a clean worktree).

| Slice | Patch | sha256 | Resulting tree |
| --- | --- | --- | --- |
| 1c | `SV-1c-frame-top-bar-more-full-screen.patch` | `8595e76737af94c981bc49914156ee52c5e94e7fa191cdc08e26dcaa9ebbb948` | `0d6fff07ac259990084b5db97de8a4ef4ffbfd64` |
| 1d | `SV-1d-one-full-screen.patch` (needs only 1c; also applies after 2c) | `82521744c2b18db4ba9620ee5aeb755f483a3d7e20599188f66b530537e8da55` | on 1c `454fb5438505de6705ecefab346e1f1fc458cc93`, after 2c `60e2ba8cb8772c63a3f711bab08f5a1453d02db3` |
| 2a | `SV-2a-late-pass-move.patch` | `d10ffce94bbe1f5352cc8191fb13d6ccaa1c04b9508dcf0e01c94ef93737bf3e` | `942f1784972fd766346d1016a5a9edfe2b84bf9b` |
| 2b | `SV-2b-grades.patch` | `093aa9309a6ded5aa9df8d23e108e4d308a87661e02b07eda72d9ec02968a73f` | `be7df8d91518e57c0d7ece1c55cf43c156bff695` |
| 2c | `SV-2c-late-passes.patch` | `8d655389f849d4322c7f039aeb4e42a235267286613fc25a38ee69da83ab24b3` | `11d12c2287bb4581b0ee853b6b90df883ab29aae` |

The trees leave out `slice-patches/` and this page. Pictures: `slice-patches/pictures/SV-1c/`, `SV-2b/`, `SV-2c/` (laptop and phone, light and dark). 2a changes no screen.

## What a student sees with the switch on

- **1c:** one top bar (Up, breadcrumb, the open Warm-Up or exit ticket and its time, save status, points, full screen, account). A
  phone's bar ends in More. One notice row.
- **1d:** nothing new to see. Full screen has one saved choice, whichever button asked for it.
- **2a:** nothing new. The list of open Late Passes moved to its own file.
- **2b:** Grades. A laptop has a table with a column per section, the three numbers and the ways to raise the grade beside it; a
  press opens one grade in the side panel. A phone has a list and three segments. A grade the teacher holds shows no number
  anywhere. "Hide grade" covers every number on every tab.
- **2c:** Late Passes: how many are left, what is open now, what one could reopen. A tab on a laptop, a section of Raise my grade on
  a phone. The confirm step is today's.

## First load, in bytes (as written / gzip)

| | signIn | studentHome | teacherHome |
| --- | --- | --- | --- |
| Off, `main` and 1c | 431,525 / 136,885 | 2,173,768 / 707,522 | 2,520,360 / 821,217 |
| Off, 2a, 2b and 2c | 431,525 / 136,889 | 2,173,768 / 707,559 | 2,520,360 / 821,256 |
| On, `main` (slice 1b) | 431,932 / 137,062 | 2,176,600 / 708,732 | 2,523,192 / 822,431 |
| On, 1c | 431,932 / 137,066 | 2,177,033 / 708,870 | 2,523,625 / 822,567 |
| On, 2b | 431,932 / 137,062 | 2,178,504 / 709,064 | 2,525,097 / 822,746 |
| On, 2c | 431,932 / 137,060 | 2,178,604 / 709,102 | 2,525,197 / 822,793 |

Files on each path: 19, 193 and 232 in every row. 2a's +4, +37 and +39 come from changed file hashes in the names.

## For the lanes that build slices 3 to 5

- **Putting a new screen in today's place:** `newStudentScreen` in `src/app/student/next/studentScreenChoice.js`, called in a fold in
  `src/app/lazyScreens.js` in exactly Grades' shape. Tests that read that file go through `tests/platform/helpers/newStudentScreens.mjs`.
- **"Hide grade":** any screen that draws a grade reads `useGradesHidden(studentId)` (`studentGradeHidden.js`).
- **Full screen:** `src/platform/student/nextView/studentFullScreen.js` owns it. `useStudentFullScreen({ studentId, blocked })` gives
  `{ offered, on, toggle, leave }`; any screen may call it (1d). `leave({ keep: true })` leaves and keeps the saved choice.
- **A level below a place** (one assignment open): `useTellFrameInside` (`studentFrameInside.js`); the frame draws Up and the breadcrumb.
- **Hand functions over, do not import them,** when the first load already has their module: an import from a later file can split a
  first-load file in two. Compare a switch-on build before and after.
- In node tests, never hand a `minimalDom` element to `assert.equal`: a failure prints the whole page and can take 12 GB.

## Questions for the owner

1. Up leaves full screen everywhere (built, as the design is written). Should it leave only from a question? Going from Assignments
   to Home would then stay full screen, which a student who chose it probably expects. One line either way (`goUp`, `StudentFrameChrome.js`).
2. Does "Hide grade" survive a reload? Built and recommended: no, it lasts the visit.
3. The Late Passes tab shows only for a student who holds a pass or has one open, as My Rewards does. The mock-up always draws it.
   Recommended: keep it so.
4. Full screen on a question: the top bar has a button, and the question's strip has one. The question lane recommends only the
   strip's while a question is open, because the top bar scrolls away. Recommended: agree.

Settled by the integrator: a remembered full screen comes back on the first press after a reload; a student who declutters sees one
notice at a time, in the order presenting, Spotlight request, Live Challenge, pack-up line (pinned in `newStudentViewFrame.mjs`).

## Departures from the approved design

- The Report card tab is today's TEAMS card, not picture 10's table.
- Recoveries do not say "up to +N"; a Late Pass says what it could gain only when the TEAMS answer promises it.
- The side panel does not show the assignment's own TEAMS number.
- "What changed" and "Extra time" are under the list.
- The words "opens" and "closed" in a section's cell are not built.
- The browser's Back button does not close the side panel.
- The Late Passes tab: question 3 above.

## Polish notes

Raised only, not fixed.

| Screen, and how to reach it | What a person sees | Why it reads as unfinished | Who meets it |
| --- | --- | --- | --- |
| Present work in Spotlight, then leave that assignment | "Presenting to class" disappears without a word | Nothing says the class can no longer see the work | Students, both views |
| New view, Grades on a laptop, open one assignment, press the browser's Back | The page behind Grades opens; the side panel does not close | Back does not undo the last thing pressed | Students, new view |
| New view, any question on a laptop | A full-screen button in the top bar and another in the question's strip | Two controls for one thing | Students, new view, once slice 5 is in |
| Grades and My Rewards, a student with a Late Pass | "They end in 8 days", with no date | A student must count the days | Students, both views |
