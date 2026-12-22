# Lane: the new student view's frame (slices 1c, 2a, 2b, 2c, 2d)

Branch `claude/lane-student-view-frame`. This lane owns the frame's files (rail, bars, More, the routing inside the new view).
Other lanes ask for frame changes through the integrator.

Everything is behind `NEW_STUDENT_VIEW`, off. Nothing here is deployed and nothing writes to production data. With the switch
off, two exact builds are identical by `diff -r`: `main` and 1c; 2a and 2b; 2b and 2c; 2c and 2d. 2a is a move, so its file names
change (its row below); today's teachers and students see no change from it.

## First, on `main` 4d3a1e29f, before every other slice

| Patch | sha256 | Resulting tree |
| --- | --- | --- |
| `SV-0-secure-test-takes-the-frame-away.patch` | `52fde61b878072761c9ddbb1f050f3f19f75a4d45002a1b6cd00be05703180b7` | `5557e42eefdddf5746804c6cc79cdee031ab4b94` |
| `TV-1-no-places-over-a-practice-test.patch` | `6a615e9457ff2eff25a45fcac855305ab68723b55added2d5aecb69f5dd04e39` | `cffb636a980224618d22b890b3a5bdaaaf16a5cc` |

- **SV-0 blocks a release** (finding 24 of the Chromebook review). With the new view's link, `main` keeps the rail, the bar and "All
  work saved" over a secure Test, and a press leaves it. The fault is slice 1b's (`b07615478`), which is not in the live release. The
  fix is one condition, in a file the switch-off build does not have: that build is `main`'s by `diff -r` (783 files).
- **TV-1 changes today's view; the owner said yes to Q189 on 22 December.** A SAT, ACT, TSIA2 or ASVAB practice test has today's
  navigation above it, and a press on Grades leaves the test with nothing asked and no integrity event. It has been so since
  `5b3c74387` (7 October) and is in the live release. TV-1 does not draw the navigation while the test runs. It
  stays hidden during a teacher's pause (the integrator's ruling) and returns when the test is turned in. Student first load: +5 bytes as
  written, 9 fewer as downloaded. A
  course Test opened from its card never had it. Before and after: `slice-patches/pictures/TV-1/`.
- **Can a student turn the new view on in the middle of a Test?** Not without leaving it. Which view a page draws is decided once a
  load, and typing the address makes the browser ask first; No stays. Yes reloads the page, which leaves the Test as a reload
  does today; opened again from its card, the Test has no frame. The driver tries the link in the address, and a typed address answered No.
- **Checked by** `tests/browser/newStudentViewSecureTest.mjs`: 156 checks on SV-0, 192 on TV-1. It is real presses in the real app
  against the secure-exam sandbox, not the real server. The first fault put back turns 20 checks red (1366 only); the second, 8.
- **Over #916** (Next waits for the newest answer) both patches apply and the driver is 192 of 192.
- **Not changed: Log Out** stays in the bar during a test, as today.

**The patches below are out of date** (since 17:00): 1c takes SV-0 as its base, hides the live chip on phone Home, and gets a new
05-A under it; 2a is being cut again so that the switch-off build is `main`'s.

## State, 22 December

**Every patch here is WORKING, NOT GATED.** Passed: lint (at 2d), the switch ledger (exit 0 with each slice checked out), the exact
builds, this lane's node tests, and the Grades browser driver (87 checks). The frame driver passes all but one check, which looked
for the Live Challenge banner on a question where slice 5 has moved it to the strip's button; the check is corrected and is being
run again. The question, screens and bar-text drivers and the full platform suite are still running on this stack.

**One test fails on 2b to 2d, as meant:** `studentNextGradeHidden.test.mjs`, the screens lane's guard, until their screens read
`useGradesHidden`. Their join lands with 2b.

The `src/` on this branch is the first cut of these slices, on an older `main`. **The patches are the delivery.** They replace the
ones in b199454be and 24d50061d; the old 1d is now part of 1c.

## The patches

Under `slice-patches/`, on `main` `53cb8403c`, in the integrator's landing order. Checked in a clean worktree with
`git apply --index`. SV-3 and SV-4 are the screens lane's, at aba73e250.

| Slice | Patch | sha256 | Resulting tree |
| --- | --- | --- | --- |
| 3 | `SV-3-1-screens.patch` | `3623197e666b2eaa3b85220c8d197b204ccf100fe536bd1b355e969a755609da` | `0964ee39d35707de5c150630f1fd7aa8e54ec986` |
| 3 | `SV-3-2-mount.patch` | `196ebec0a67415ecfc9cd574f08278d71ce93b7942ca01652b4ab0972d118ccb` | `3fb4198a956d9b0c20c05bc90c3a4d8b93f00ec4` |
| 3 | `SV-3-3-hide-guard.patch` | `f4905ae2d725813eb7c549995258100c63d5fd9cc662b95e8c4dbf6d0e8d24f3` | `de195f5b376a3580bc16251352d36d640c36e83c` |
| 4 | `SV-4-1-screen.patch` | `615ba8089487d1904e868878ed51106fb58e3ee5299eeed71a0ba127a76ef1ed` | `7d2ebdfe321001371c54f62966573885a9ec1838` |
| 4 | `SV-4-2-mount.patch` | `d0ad905ecb474f10c79c2678110bb24ece909231b7d346adeff3471047db16ad` | `9b299e3271659b449effa1b86c6161f94654d441` |
| 5 | `base-05-A-on-SV-4.patch` | `311404978d0cfac0c17fe3f4fe73bd5de5d7c53dd5c5d44b3adfe81d5aebe7a7` | `68d8b5cd5a43101065d59de29481375b2bc8cdba` |
| 5 | `base-05-C-on-SV-4.patch` | `6db9311b079d93befb12f2ad329be24dad0cae8e9b268b3a31f1660c05d4d53d` | `9c6d01d20bf52c194accc73bd5e2383a8bf288ac` |
| 1c | `SV-1c-frame-top-bar-more-full-screen.patch` | `e5616351c6e3f54dc19a0f85f4c12ddad57139bc4d178ff298995cb205cf16ab` | `3568beb5c94a4625a20f65b7d0007b731f31c86b` |
| 2a | `SV-2a-late-pass-move.patch` | `10fc7e224b0092b406b58a59775f0b711dc82f3d15c30cd4151137a4cb817732` | `a146d42dbd3f87285b4d936606effc5932d054cf` |
| 2b | `SV-2b-grades.patch` | `6b6a68deb7bdd42b67650f011c9cd2e0397610004ff8fbf51d6c458558fb562e` | `99732e7a9c2e93832d6a3fc8a606c2f6bbed75ef` |
| 2c | `SV-2c-late-passes.patch` | `874df9658d3c7ae69f7f5753a8d6a91bcbf357f97d5d2039f767d8dffcda8268` | `a4d973132d5e409096e666bd263ebaa897f80b54` |
| 2d | `SV-2d-hand-over-the-way-out.patch` | `c794b803616be2ed078f2c41de49297335fdb0319801a033c1319c5e23e5acc2` | `9435612b1d830ec9524fa96e4f4fb777cc879f5e` |

The two `base-` patches are the question lane's 05-A (`c9d6fd21`) and 05-C (`45c92eba`) with neighbouring rows kept, screens first;
they are here only so that this stack can be made again. 05-A is not final: if it changes, this stack is cut again.

The trees leave out `slice-patches/` and this page. Pictures: `slice-patches/pictures/SV-1c/`, `SV-2b/`, `SV-2c/` (laptop and phone,
light and dark), taken before the stack was cut again. 2a and 2d change no screen.

## What a student sees with the switch on

- **1c:** one top bar (Up, breadcrumb, the open Warm-Up or exit ticket and its time, save status, points, full screen, account). A
  phone's bar ends in More, which has Rewards and Tests, as the design has it. One notice row. Up on a question also leaves full
  screen; the saved choice stays.
- **2a:** nothing new. The list of open Late Passes moved to its own file.
- **2b:** Grades. A laptop has a table with a column per section, the three numbers and the ways to raise the grade beside it; a
  press opens one grade in the side panel. A phone has a list and three segments. A grade the teacher holds shows no number
  anywhere. "Hide grade" covers every number on every tab.
- **2c:** Late Passes: how many are left, what is open now, what one could reopen. A tab on a laptop, a section of Raise my grade on
  a phone. The confirm step is today's.
- **2d:** nothing yet. A screen with its own way out (a Test Cycle card, Corrections, a Recovery run) can hand it to the Up place.

A fault already on `main`, switch on only: the rail was drawn during a secure exam. 1c fixes it, and its test names every part of
the frame.

## First load, in bytes (as written / gzip)

| | signIn | studentHome | teacherHome |
| --- | --- | --- | --- |
| Off, `main` and 1c | 431,517 / 136,885 | 2,173,760 / 707,549 | 2,520,352 / 821,236 |
| Off, 2a to 2d | 431,517 / 136,885 | 2,173,760 / 707,529 | 2,520,352 / 821,216 |
| On, `main` | 431,924 / 137,056 | 2,176,592 / 708,744 | 2,523,184 / 822,458 |
| On, slices 3, 4 and 5 | 432,231 / 137,183 | 2,182,103 / 712,040 | 2,528,695 / 825,740 |
| On, 1c | 432,231 / 137,181 | 2,182,455 / 712,138 | 2,529,047 / 825,837 |
| On, 2b | 432,231 / 137,185 | 2,182,974 / 712,354 | 2,529,566 / 826,063 |
| On, 2d | 432,231 / 137,184 | 2,183,051 / 712,350 | 2,529,643 / 826,042 |

Off, every row has 19, 193 and 232 files. On, this lane's slices add no file (19, 200 and 239 with slices 3 to 5 under them).

## For the lanes that build slices 3 to 5

- **Putting a new screen in today's place:** the screens lane's `withNextScreen` (`src/app/student/next/studentNextScreen.js`), in the
  folded block of `src/app/lazyScreens.js`. This lane's own helper is deleted.
- **"Hide grade":** any screen that draws a grade reads `useGradesHidden(studentId)` (`studentGradeHidden.js`).
- **Full screen:** `src/platform/student/nextView/studentFullScreen.js` owns it. `useStudentFullScreen({ studentId, blocked })` gives
  `{ offered, on, toggle, leave }`; any screen may call it. `leave({ keep: true })` leaves and keeps the saved choice.
- **A level below a place** (one assignment open): `useTellFrameInside` (`studentFrameInside.js`); the frame draws Up and the breadcrumb.
  `upLabel` names where Up goes when that is not the place (2d).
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
