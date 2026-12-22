# Lane: the new student view's frame (slices 1c, 2a, 2b, 2c)

Branch `claude/lane-student-view-frame`, cut from `main` `c874fbe1d87f`. This lane owns the frame's files (rail, bars, More, the
routing inside the new view). Other lanes ask for frame changes through the integrator.

Everything is behind `NEW_STUDENT_VIEW`, off. Nothing here is deployed, nothing writes to production data, and today's teachers
and students see no change: with the switch off, two exact builds are identical by `diff -r` for 1c (against `main`), 2b (against
2a) and 2c (against 2b). 2a is a move and is the one slice whose built files differ (see its row).

## The patches

Under `slice-patches/`, applied in this order on `c874fbe1d87f` (checked in a clean worktree).

| Slice | Patch | sha256 | Resulting tree |
| --- | --- | --- | --- |
| 1c | `SV-1c-frame-top-bar-more-full-screen.patch` | `8595e76737af94c981bc49914156ee52c5e94e7fa191cdc08e26dcaa9ebbb948` | `0d6fff07ac259990084b5db97de8a4ef4ffbfd64` |
| 2a | `SV-2a-late-pass-move.patch` | `d10ffce94bbe1f5352cc8191fb13d6ccaa1c04b9508dcf0e01c94ef93737bf3e` | `942f1784972fd766346d1016a5a9edfe2b84bf9b` |
| 2b | `SV-2b-grades.patch` | `093aa9309a6ded5aa9df8d23e108e4d308a87661e02b07eda72d9ec02968a73f` | `be7df8d91518e57c0d7ece1c55cf43c156bff695` |
| 2c | `SV-2c-late-passes.patch` | `8d655389f849d4322c7f039aeb4e42a235267286613fc25a38ee69da83ab24b3` | `11d12c2287bb4581b0ee853b6b90df883ab29aae` |

Pictures: `slice-patches/pictures/SV-1c/`, `SV-2b/`, `SV-2c/` (laptop and phone, light and dark). 2a changes no screen.

## What a student sees with the switch on

- **1c:** one top bar (Up, breadcrumb, the open Warm-Up or exit ticket and its time, save status, points, full screen, account). A
  phone's bar ends in More. One notice row.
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
- **A level below a place** (one assignment open): `useTellFrameInside` (`studentFrameInside.js`); the frame draws Up and the breadcrumb.
- **Hand functions over, do not import them,** when the first load already has their module: an import from a later file can split a
  first-load file in two. Compare a switch-on build before and after.
- In node tests, never hand a `minimalDom` element to `assert.equal`: a failure prints the whole page and can take 12 GB.

## Open questions (built the first way, waiting for an answer)

1. Full screen, remembered: the browser allows it only on a press, so after a reload it comes back on the first press. Keep?
2. Should Up leave full screen everywhere, or only from a question (recommended)?
3. For a student who declutters, which one notice shows first: presenting, a Spotlight request, a Live Challenge, pack-up (this order)?
4. Does "Hide grade" survive a reload? Built: it lasts the visit, as today (recommended).
