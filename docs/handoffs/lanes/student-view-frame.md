# Lane: the new student view's frame (slices 1c, 2a, 2b, 2c, 2d)

Branch `claude/lane-student-view-frame`. This lane owns the frame's files (rail, bars, More, the routing inside the new view).
Other lanes ask for frame changes through the integrator.

Everything is behind `NEW_STUDENT_VIEW`, off. Nothing here is deployed and nothing writes to production data. **With the switch
off, the build after every slice is `main` + TV-1 to the byte** (1c, 2a, 2b, 2c and 2d, 783 files each, `diff -r`). TV-1 is the one change
today's students see, and the owner said yes to it.

## First, on `main` 4d3a1e29f, before every other slice

| Patch | sha256 | Resulting tree |
| --- | --- | --- |
| `SV-0-secure-test-takes-the-frame-away.patch` | `52fde61b878072761c9ddbb1f050f3f19f75a4d45002a1b6cd00be05703180b7` | `5557e42eefdddf5746804c6cc79cdee031ab4b94` |
| `TV-1-no-places-over-a-practice-test.patch` | `6a615e9457ff2eff25a45fcac855305ab68723b55added2d5aecb69f5dd04e39` | `cffb636a980224618d22b890b3a5bdaaaf16a5cc` |
| `T-1-secure-navigation-check.patch` | `8ae4454d87a8cdbb3ec200829966e37e9312ee5c2e49cf907988d9b2633a4bb8` | `1bfecd043809972d7dd50f004882b4ad2c0a8be6` |

SV-0 and TV-1 have the audit's TAKE, and apply to `main` 32a5b9bb4 too. T-1 is with the audit.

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

- **T-1 changes one browser check only** (`secureExamNavigation.mjs`), no `src/`. The check failed on `main` in two places: it could not
  change the size of a window in full screen, and its focus question had stopped looking at an answer box. It now changes the width the
  page is given, and also asks over the typed question. The whole file: 610 passed, 0 failed. The old layout fault put back
  (`fd0c093bc`): 2 red. T-1 alone on `main` 4d3a1e29f gives `27fb767f80d09a8cd5dd567cceaeee8fd2e3f1d5`.
- **Full platform suite:** SV-0 22,091 passed, 0 failed, 2 skipped. TV-1 the same, run by the audit.

## State, 22 December, evening

**1c, 2a, 2b, 2c and 2d are cut again on `main` 32a5b9bb4. They are WORKING, NOT GATED:** the full suite is running on 1c. Browser
drivers so far: Grades 89 of 89 on this 2d, frame 100 of 100 on the 2d before it (only Grades has changed since). The secure test, bar text,
screens and question drivers are still running. Done on every slice: lint 0, switch ledger exit 0, exact builds,
this lane's node tests, planted faults.

**One test fails on 2b to 2d, as meant:** `studentNextGradeHidden.test.mjs`, the screens lane's guard, until their screens read
`useGradesHidden`. With their join (`SV-2b-join-hide.patch`, `7dcd9c13`) it passes; the join applies on 2b and on 2d. Land it beside 2b.

The `src/` on this branch is the first cut of these slices, on an older `main`. **The patches are the delivery.**

## The patches

Under `slice-patches/`, in the integrator's landing order. Under 1c, in this order: SV-0, TV-1, T-1; the screens lane's SV-3-1, 3-2,
3-3, 3-4 and SV-4-1, 4-2, 4-2b; the question lane's 05-A on SV-4 (`83cf6c71`) and 05-C (`45c92eba`). That gives the tree
`35261e67ff3bfc3d31b75a075ef60c33c4f49d8b`. Then, each checked in a clean worktree with `git apply --index`:

| Slice | Patch | sha256 | Resulting tree |
| --- | --- | --- | --- |
| 1c | `SV-1c-frame-top-bar-more-full-screen.patch` | `3e066bd02fe809c05a831acd4f8b8c4acef77efb2b24c563f20c7ffeec26eebf` | `7bf8028aaa3b725c38f390d54c6bc00dd969bb41` |
| 2a | `SV-2a-late-pass-for-the-new-view.patch` | `4fd14e1d6347543452546d42a36ce7bf3cfa6b783edefe422bbff45054b4987a` | `7638a32fbbb95f1b05d91f988b5881b9492aadfc` |
| 2b | `SV-2b-grades.patch` | `3389430fc966407c92f64b9a8b82a94c81a7fdc92878faabd34ad4c97ddc1437` | `957cd9931f5d7ff688f24cccaffc99107f6690d3` |
| 2c | `SV-2c-late-passes.patch` | `8b4a2ac0c5484c1603a15172812396e8ac16e9e0786b1a71f11346ae0d61ecd4` | `d4ff578b73631da542e3453421fc6ac605baf6d9` |
| 2d | `SV-2d-hand-over-the-way-out.patch` | `622e48ec75389ac35a5afe56cbfb77d62b352f77a8d108868ede673fb6069412` | `1bc6ee95997c212db7a2e3c96e991a91db0faeed` |

The trees leave out `slice-patches/` and this page. Pictures: `slice-patches/pictures/SV-1c/`, `SV-2b/`, `SV-2c/` (laptop and phone,
light and dark), of this cut. 2a and 2d change no screen.

## What a student sees with the switch on

- **1c:** "Skip to main content" is the first Tab stop, and every place opens at its top. One top bar (Up, breadcrumb, the open Warm-Up or exit ticket and its time, save status, points, full screen, account). A
  phone's bar ends in More, which has Rewards and Tests, as the design has it. One notice row. Up on a question also leaves full
  screen; the saved choice stays.
- **2a:** nothing yet. The new view gets its own copy of My Rewards' open Late Passes; My Rewards is not touched. A test draws both and
  presses them side by side, so neither can change alone.
- **2b:** Grades. A laptop has a table with a column per section, the three numbers and the ways to raise the grade beside it; a
  press opens one grade in the side panel. A phone has a list and three segments. A grade the teacher holds shows no number
  anywhere. "Hide grade" covers every number on every tab.
- **2c:** Late Passes: how many are left, what is open now, what one could reopen. A tab on a laptop, a section of Raise my grade on
  a phone. The confirm step is today's. A student whose support plan hides countdowns reads when a pass ends, not the hours left.
- **2d:** nothing yet. A screen with its own way out (a Test Cycle card, Corrections, a Recovery run) can hand it to the Up place.

A fault already on `main`, switch on only: the rail was drawn during a secure exam. 1c fixes it, and its test names every part of
the frame.

## First load, in bytes (as written / gzip)

| | signIn | studentHome | teacherHome |
| --- | --- | --- | --- |
| Off, `main` 32a5b9bb4 | 431,517 / 136,884 | 2,173,760 / 707,552 | 2,520,352 / 821,251 |
| Off, TV-1 and every slice after it | 431,517 / 136,876 | 2,173,765 / 707,528 | 2,520,357 / 821,227 |
| On, slices 3, 4 and 5 | 432,269 / 137,203 | 2,182,578 / 712,252 | 2,529,170 / 825,931 |
| On, 1c | 432,269 / 137,210 | 2,182,930 / 712,430 | 2,529,522 / 826,131 |
| On, 2b | 432,269 / 137,209 | 2,183,449 / 712,584 | 2,530,041 / 826,300 |
| On, 2d | 432,269 / 137,202 | 2,183,546 / 712,563 | 2,530,138 / 826,262 |

Off, every row has 19, 193 and 232 files. On, 19, 201 and 240: this lane's slices add no file.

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
- One grade's panel has no "Open the assignment" button and no Google Classroom number.
- Work open on a Late Pass is not in "Raise my grade", where the design puts it first. It has a chip in the list and its own tab.
- On a phone a grade's sections are a table, not four cards. Under the line of three numbers there is one more line, "Projected is an
  estimate, not your grade", because today's Grades never shows that number without it.

## Polish notes

Raised only, not fixed.

| Screen, and how to reach it | What a person sees | Why it reads as unfinished | Who meets it |
| --- | --- | --- | --- |
| Present work in Spotlight, then leave that assignment | "Presenting to class" disappears without a word | Nothing says the class can no longer see the work | Students, both views |
| New view, Grades on a laptop, open one assignment, press the browser's Back | The page behind Grades opens; the side panel does not close | Back does not undo the last thing pressed | Students, new view |
| New view, any question on a laptop | A full-screen button in the top bar and another in the question's strip | Two controls for one thing | Students, new view, once slice 5 is in |
| Grades and My Rewards, a student with a Late Pass | "They end in 8 days", with no date | A student must count the days | Students, both views |
| Phone, the Warm-Up opens while a question is up | The "Warm-Up is active" pop-up covers the section strip | It hides the control it speaks of | Students, both views |
