# Lane: the places without a lane of their own, in the new student view (slices 6 and 7)

Branch `claude/lane-student-view-places`. My Path and its sessions, Recovery, the Test Cycle with its Corrections and reviews,
Tests, and My Rewards. The patches are the delivery. The rest of this branch is the
**combined copy** below.

Everything is behind `NEW_STUDENT_VIEW`, off. Nothing here is deployed and nothing reads or writes production data.

## State, 24 December

**Groups 2 to 4 are complete on the firm base: files 21 to 47, tree `9d543f05f046`.** The question-frame lane's calculator focus fix (46) and its `05-I` (47) are in; ledger, switched-off build, lint and all four student-view browser checks pass. Audit eight takes 46 and 47 (24 December). **Waiting for:** place 10 in the landing order. **A known clash:** the accessibility groups (place 6) land first and touch `tests/browser/newStudentViewBarText.mjs` and the ledger records of `assignmentWorkspaceView.jsx` and `StudentDashboardView.jsx` (audit eight). So this set is cut again on the real `main` when its turn nears; the full suite is worth running only on that cut. No full suite until the lead asks for it by name.

**Focus hidden behind the "Your task" card in the new view (raised by the Plane Space lane): already fixed in groups 2 to 4,** by file 31's rule, with file 41 taking the old 72 px padding out. Checked with Plane Space's eight patches on tree `1a39e4fe77a2`, both kinds of question, Tab and Shift+Tab: nothing focused is fully hidden at 1366 x 768, 1024 x 600 or 390 wide. With 72 px put back at the two larger sizes, 26 stops are. Not checked: other tools at their tallest, dark, larger text, controls only partly covered. On the firm base without these groups the fault is still there.

**Groups 2 to 4 of the landing set are cut on the integrator's firm base (tree `62ee00308b54`), 24 December; 5 to 9 are still the cut before.** The set: 27 patches in six pull requests, in `slice-patches/landing/`, with the list, checksums, trees and
**current status** in its `README.md`. Group 1 has landed (#942). **Groups 2 to 4 are now one pull request:** group 2 alone (#950) fails CI, because with the switch on a phone
loses its way to Tests until group 4. The cut before this one was gated on its end tree (`86cdc22228d8`: 22,384 pass, 0 fail, 2 skipped) and taken by audit eleven; the browser checks had not been run after each group, which is how this was missed.

**Slice 6 and Live Challenge's way out are GATED and TAKEN by audit eleven**, on the copy below: full platform suite 22,310 tests, 22,308 passed, 0 failed,
2 skipped, exit 0. Also lint, the switch ledger (exit 0), the exact build with the switch off, and all 480 checks of this lane's browser driver, at 1366 x 768
and 390 wide, light and dark, by keyboard. It rests on other lanes' patches; each says on its own page whether it is gated alone.

**Audit eleven, 22 December: `SV-6-3` TAKE; `SV-6-1` and `SV-6-2` TAKE WITH CHANGES** (read at 401b8d751). All are made, in the patches and the copy below.

| What was wrong | Now |
| --- | --- |
| A Recovery or Path question in full screen had no button to leave it, and the focus was lost | The top bar stays on a place's question. The button keeps the focus and says "Exit full screen" |
| Found while fixing it: at 200% zoom (683 x 384) such a question had no way out at all | The top bar stays there too |
| Two main headings in a Recovery question for a screen reader | One, today's. The driver now counts them on every place, against today's view |
| No check that Recovery's Previous reaches the phone's dock | The driver presses Next and Previous there |
| `SV-6-1` alone failed the switch ledger | Its ledger records are in it |

`SV-6-4` and `SV-6-5` as published: **TAKE**, together. The new `6-5` differs in ledger records, the new `6-4` in the driver around it.

Each was red before its change, or with the fault put back. On the copy: 474 of 474 browser checks, 198 node tests, lint 0, ledger 0 on `SV-6-1` and
`SV-6-2` each, switch off exact. 

Checksums are in the copy's table, rows 28, 29 and 31 to 33.

**New: Live Challenge hands its way out to the top bar** (`SV-6-4`, `SV-6-5`). In a lobby and in
a round the top bar's Up names where today's button goes, and presses it; today's button is not drawn a second time. A full-screen
round (Rush, Graph the Line) starts under the top bar and keeps its own Exit. A finished or cancelled game keeps its "Back to …" in the
page, beside Up. If the frame is absent, today's button is in view. Nothing else in the game is changed.

Checked by keyboard at both widths against today's view: the lobby, an ordinary round, a Rush, a cancelled game. This harness serves no
rush graphs, so the Rush was seen on its "Loading…"; a finished game and Graph the Line were not opened. The mark taken out and the
wrong place each turn it red. `liveChallengeStudentScreen.test.mjs` forbids the word "place" (a rank) in the game's header. It now
excuses this one mark, word for word; any other still fails.

**Slice 7 is not built:** it waits for question 2 below.

**Two faults of this lane, fixed in this cut:**

- **My Rewards opened by its address or a refresh** came up in today's look: its own card, "My Rewards" under "Rewards". It was
  drawn through the screen swap, which settles on today's look when the frame is not here yet. It is now chosen in a fold, like the
  other four. The driver checks that every place is in the new look; the old way turns that red.
- **"Start session" on a phone looked dead** when the skill had too few questions: the reason was above the screen. The message now
  stays under the top bar. Checked at 390 wide; without the rule the check is red.

**"Hide grade" now covers these places** (the owner's answers 181 and 198, as the lead passed them on). One choice, the frame lane's
`useGradesHidden`, for every place. Masked: "Grade so far" and "This week's grade" on My Path; on a Test Cycle page the sentence
("Your test was 52%") and every score row; on a test's results, from there or from Tests, the score, its count, and a practice
test's score estimate with what it says about a benchmark. The skill counts stay. The browser part `hide` presses it once on Grades
and names each place, at both widths, hidden and shown again. Each mark taken out turns it red.

**An older cut of this slice broke two tests** that read today's source lines (`studentOpenPaths`, `pathHorizontalViewportLock`):
its full run was stopped before them. They now read the line as it ships, with the switch off, and pass.

**One test fails on this stack before this slice, as meant:** `studentNextGradeHidden.test.mjs`, the screens lane's guard. It passes
in the combined copy, with the join.

## The patches

Under `slice-patches/`, on rows 1 to 27 of the combined copy below (tree `f5f785b76`). Checked in a clean worktree with
`git apply --index`.

| Slice | Patch | sha256 | Resulting tree |
| --- | --- | --- | --- |
| 6 | `SV-6-1-places.patch` | `defc8865f570b272ef05431189f661ac1a448164dc8288ac0e36b914a2a887da` | `394bea8d54aeef69abc331a7fde029d869fc084d` |
| 6 | `SV-6-2-mount.patch` | `85b03843a54b540fd089dc6ccc818875b2b38696bbb247b33b6113462ee99cf7` | `1767cef0bef59cf02ad9851c0227c00155b22170` |

`SV-6-3-first-load-check.patch` (`43f63a1d59320082fcf1aa0ae9eb0b6310a00b6abadee53fde7af91f356dbfde`) goes on row 30, `SV-4-3`, and needs it. With the switch on, the first-load check
counts the frame and the new Home, which it did not see. With the switch off its output is the same. Five planted faults red.

After it, `SV-6-4-live-challenge.patch` (`92277c8d04e19a569648885354ddab951a1fc440906095d6c67a57c0466b3aa5`): the place and its browser check. Then
`SV-6-5-live-challenge-mount.patch` (`f7cf36d7711c84112bd790c3e7fb1f09ed8e5a407df3c878957bbeede65a5a59`): one fold in `lazyScreens.js`, one mark in
`LiveChallengeStudent.jsx`, two tests and the ledger records.

`SV-6-1-places.patch` is new files only, with the two lists that run its browser check. `SV-6-2-mount.patch` is every line changed
in a file that already exists, with its ledger records. Pictures: `slice-patches/pictures/SV-6/`.

## The combined copy

This branch's files, apart from `slice-patches/` and this page, are `main` `06dfdc163` with every student-view lane's current patch
on it, in the integrator's landing order. Gated as a whole, not to be merged: it is for the preview and for finding clashes early. Made
again when lanes push. Tree without `slice-patches/` and this page: `c507ccb44813c33aa50a29bb7281caf8dc71a1b0`.

| # | Patch | From | sha256 | Tree after it | Conflicts |
| --- | --- | --- | --- | --- | --- |
| 1 | `SV-M-make-room.patch` | this lane | `516ae8eff65e5ba508582b9507432879a5862bef4b1d33d9e22675afc0cd557d` | `9b22b4820e19` | none |
| 2 | `SV-0-secure-test-takes-the-frame-away.patch` | frame `1c4efd438` | `52fde61b878072761c9ddbb1f050f3f19f75a4d45002a1b6cd00be05703180b7` | `e766e2900839` | none |
| 3 | `TV-1-no-places-over-a-practice-test.patch` | frame `1c4efd438` | `6a615e9457ff2eff25a45fcac855305ab68723b55added2d5aecb69f5dd04e39` | `2510d4a13b1d` | none |
| 4 | `T-1-secure-navigation-check.patch` | frame `1c4efd438` | `8ae4454d87a8cdbb3ec200829966e37e9312ee5c2e49cf907988d9b2633a4bb8` | `f6dcad5e879f` | none |
| 5 | `SV-3-1-screens.patch` | screens `4ab302d95` | `3623197e666b2eaa3b85220c8d197b204ccf100fe536bd1b355e969a755609da` | `4d8df75c6641` | none |
| 6 | `SV-3-2-mount-after-TV-1.patch` | screens `4ab302d95` | `444b57ede525078533ae1c7abe48bfcd723de718fa486bd40507fad6b4f98d43` | `80848b181f68` | none |
| 7 | `SV-3-3-hide-guard.patch` | screens `4ab302d95` | `f4905ae2d725813eb7c549995258100c63d5fd9cc662b95e8c4dbf6d0e8d24f3` | `7f9c693950b6` | none |
| 8 | `SV-3-4-audit.patch` | screens `4ab302d95` | `3780581b15c479eca7e1ddc7e8e144a2311a1c51c6c681066adfd37020e219ef` | `d7305b47daf4` | none |
| 9 | `SV-4-1-screen.patch` | screens `4ab302d95` | `615ba8089487d1904e868878ed51106fb58e3ee5299eeed71a0ba127a76ef1ed` | `0db0b9981c60` | none |
| 10 | `SV-4-2-mount-after-TV-1.patch` | screens `4ab302d95` | `075df44363b0cc49eaccb2685e7e3e8f997e78af0d51ffa9cdc959a33eaebae6` | `331048379d88` | none |
| 11 | `SV-4-2b-estimate.patch` | screens `4ab302d95` | `13806370ef9685dc36065020e9962df2b65860fbed3c5aa1917798a4046a0ead` | `bd963c8f0b5b` | none |
| 12 | `05-A-on-SV-4.patch` | question frame `7b0e1cd76` | `44420841e744a8694d8fd838db2a35756126f36ca0ddcdd94e8d4ffa63b311c5` | `fd7a889901e8` | none |
| 13 | `05-C-on-SV-4.patch` | question frame `7b0e1cd76` | `45e53d65a418c96e4ea05bf095b0af9014f2c757623201368fe80b07f0e8abeb` | `f7880342e7ef` | none |
| 14 | `SV-1c-on-05-C.patch` | question frame `7b0e1cd76` | `0213e3480fe8704a72841f863413ea2051ed9f0462b371cb47e0278d6d85b618` | `b788e8b1cf77` | none |
| 15 | `05-D-one-full-screen.patch` | question frame `7b0e1cd76` | `66bbe350fa56b6ae2313efdf147973bf0f75fa7f191c2ef1212ef5f88603774f` | `bd32c3319134` | none |
| 16 | `05-E-short-window.patch` | question frame `7b0e1cd76` | `880a2bc7560317782072cd4434805c0807b59ac059bccd5e62af2fa2700a8b55` | `492ea3c1bd0f` | none |
| 17 | `05-F-follow-ups.patch` | question frame `7b0e1cd76` | `13363c8f0505877c448cec5cfa870f5767e22693bf0b262a479fbd33397abfb9` | `94a23924a008` | none |
| 18 | `05-H-three-owed-checks.patch` | question frame `7b0e1cd76` | `9c54ef192b22330cfbab075883575f04d2af549c34e1d60f216d2fa718311aa3` | `cce532c07549` | none |
| 19 | `SV-2a-late-pass-for-the-new-view.patch` | frame `1c4efd438` | `8ee4b5e7bc0c4a796e835cc058e9013e9c03f77f09f101b4924b13ac81ef30ce` | `d0c6b1349eb5` | none |
| 20 | `SV-2b-grades.patch` | frame `1c4efd438` | `30e81351cde77c35c671a554c6f4aa478143c55f8ccc8befcc553bc57e693c5c` | `9d1acb0c46bd` | none |
| 21 | `SV-2b-join-hide.patch` | screens `4ab302d95` | `96080992f76fa1f6493951dc4fbadeba8b6c8bb35b061554f764aa3af86e0bd0` | `418a5c8a1c2b` | none |
| 22 | `SV-2c-late-passes.patch` | frame `1c4efd438` | `6278b01a885673bc298d115aba1aa48a11bf0b95117e848fd6dba076ed2d53fd` | `a029f6e90fb2` | none |
| 23 | `SV-2d-hand-over-the-way-out.patch` | frame `1c4efd438` | `57c25ea6fe0c1f25d6953091fcf682d18c72f892c29a4b25c093532cbd92b1a8` | `ed4968b606a0` | none |
| 24 | `SV-2f-under-a-live-round.patch` | frame `1c4efd438` | `cada5dadb33ed2ca8083886d1c5f89dd9a9acd9f932effdef395d538cd33fa1c` | `019b7711c17b` | none |
| 25 | `T-2-frame-tests.patch` | frame `1c4efd438` | `3f7b3f71cfcf16627f710baa434a9d02a5dedae7cf186f4cf25a38bf6b61a33e` | `144b49bd9f46` | none |
| 26 | `T-3-grades-tests.patch` | frame `1c4efd438` | `86133f85b36a8bfc60df7eeb047ffa545498568c1ee39da893f655b83d003030` | `9641edf16d56` | none |
| 27 | `SV-2g-full-screen-refused.patch` | frame `1c4efd438` | `46c7829e636c14fcc33a84ea9b3884bcaf81c8f21aebe43d6d11bcdf55a5b9f4` | `f5f785b7683d` | none |
| 28 | `SV-6-1-places.patch` | this lane | `defc8865f570b272ef05431189f661ac1a448164dc8288ac0e36b914a2a887da` | `394bea8d54ae` | none |
| 29 | `SV-6-2-mount.patch` | this lane | `85b03843a54b540fd089dc6ccc818875b2b38696bbb247b33b6113462ee99cf7` | `1767cef0bef5` | none |
| 30 | `SV-4-3-home-on-demand.patch` | screens `4ab302d95` | `ccafdc25c2e360d3da405814bb7124aae40480efbaaca7a54596dd519015a7b6` | `468f97435e2a` | none |
| 31 | `SV-6-3-first-load-check.patch` | this lane | `43f63a1d59320082fcf1aa0ae9eb0b6310a00b6abadee53fde7af91f356dbfde` | `44d93ef8032f` | none |
| 32 | `SV-6-4-live-challenge.patch` | this lane | `92277c8d04e19a569648885354ddab951a1fc440906095d6c67a57c0466b3aa5` | `220810ed8c7a` | none |
| 33 | `SV-6-5-live-challenge-mount.patch` | this lane | `f7cf36d7711c84112bd790c3e7fb1f09ed8e5a407df3c878957bbeede65a5a59` | `c507ccb44813` | none |

**Gated, 23 December, on this whole copy:** full platform suite 22,310 tests, **22,308 pass, 0 fail**, 2 skipped, exit 0; lint 0; the switch ledger exits 0; every part
of this lane's browser driver, 480 of 480. The other lanes' browser drivers were not run here.

**With the switch off, the copy is `main` + TV-1, byte for byte** (`diff -r`). TV-1 is the owner's yes to Q189: today's navigation is not drawn
over a running practice test. The one Rewards file that differed before no longer does.

**`SV-M-make-room`, first in the row,** moves two lines of `main`'s own: the teacher guides' row in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`
and its import in `vite.config.js`. That `main` had put them right beside ours, and seven patches clashed. The build stays `main`'s byte for byte, and every other patch
applies with the checksum its audit read.

**The first load and the timings below** were measured on the copy before this one (`6ce7e8f10`). Audit eleven measured this set's first load: 30,645 bytes more than today's, against 30,646 here.

**New in this copy:** the frame lane's `SV-2g`: a browser that refuses full screen keeps the button and says so.

**Next copy, 34 rows, tree `4e999ce6c4a3`:** `main` `44403d0d1`, which adds a row to the same switch list again; the 33 rows above; and last the screens lane's
`SV-4-4-first-load` (`8d28565b`), held until its lane calls it gated. All clean. `next/SV-M-make-room.patch` (`c7b807baf1d7a75002de0f369f1bc0eea80b59ce9aabe9f3057d8526ac412532`)
takes `SV-M`'s place on that `main`, and `slice-patches/make-room.mjs` cuts it again on any later one. Lint 0, ledger 0, switch off exact, 480 of 480 browser checks; the full suite is running.

**The first load, on that next copy: the new view downloads less than today's.** 702,408 bytes against 708,613, as downloaded; the check's limit is 709,627, and with the
switch on it passes. Measured here, on the screens lane's `SV-4-4`. The timings are not made again yet. `SV-2e` and `05-G` wait for `A11Y-M`.

**Audit eleven, final, 23 December: `SV-M` and `SV-6-1` to `SV-6-5`: TAKE.** Nothing owed. Its own full suite: 22,280 pass, 1 fail, `testsAffected.test.mjs`, which it saw
fail the same way on plain `main` in its shallow clone; it passes here. It had asked for one check. With the two rules that keep the top bar in its own column taken out,
a full-screen question was squeezed into a third of the window and nothing went red. The driver now measures the bar, the question and every control in it, in full
screen and at 200%; red with either rule out, for a Recovery, a practice and a Path question.

`latePassFinish.test.mjs` needs `functions/node_modules`. In a fresh container, `node --test tests/platform/latePassFinish.test.mjs`
stops with `ERR_MODULE_NOT_FOUND: Cannot find package 'firebase-admin'`; after `npm ci --prefix functions` it passes. Nobody's code.

**The goal panel, tried on top.** The goal lane's five student patches (63e0ee940) applied cleanly on the copy before this one, and their
`studentGoalNewView.mjs` passes, 76 of 76. The panel is in My Progress: slice 6 puts a box round `MyMathPathApp` and hands it App's
props as they are (a test holds that), so `myGoal` is not lost. They are not in the copy: goals are off for every district.

## How it works

**These screens stay today's screens.** The same component is drawn with the same props, so what it reads, saves and grades is
today's. Around it goes one element, which has a box and the new look only while the frame is on the page. Beside it a small part
tells the frame two things that today's screen marks:

- its own Back button. The top bar's Up names where that button goes, and presses it;
- the box round an open question. The question lane's frame lays it out: task, work and tools side by side on a laptop, the dock on
  a phone. Previous and Next are today's.

The box is a later file, fetched with the place. If it cannot load, the place opens as today's.

If the frame is absent (a secure Test in progress, a failed download, a teacher's preview), there is no box, no style and nothing
beside the screen, and today's Back button is in view. The screen is never mounted again when the frame comes or goes.

## What a student sees with the switch on

- **My Path:** its five tabs in one line under the top bar; the week's sessions two across on a laptop.
- **A Path session, a Recovery, Recovery practice:** the question frame, and one way out in the top bar.
- **Test Cycle:** Up goes from an answer review to Corrections or the Test's page, and from there to the list.
- **Tests, My Rewards:** the name is in the top bar once, and the cards use the page's width.

## Nothing else differs from today

| Rule | How it holds |
| --- | --- |
| Reads, listeners, server calls, writes | Counted for all eight places that open in the test school, against today's view: equal. One read fewer is not this slice's: today's Home reads Path coverage, and slice 4's Home does not |
| What an answer sends | A Path answer's whole message is compared with today's: equal, laptop and phone |
| Saved work | A Recovery answer is saved, and is there after leaving by Up and coming back |
| Grades 6 and 7 have no calculator | Driven in a Path session for both, on both kinds of question; Algebra I still has one |
| Held results | No number is added or moved: each result is drawn by today's code |

**A secure Test.** The screens it is taken on have no line changed (`SecureExamContainer`, `SecureExamQuestionPlayer`,
`SecureExamNavigator`, `SecureExamSubmitReview`, `StudentSecureExamDashboard`; a test holds it).

| Rule | How it holds |
| --- | --- |
| No way out that today does not have | Driven, both views side by side, 1366 and 390: see below |
| No new look reaches it | A test: every rule of the stylesheet needs the frame. Driven: every control and heading has today's place, size, colour and words at 1366 and 390 |
| Never mounted again, so its timer and answers stay | A test: one mount while the frame goes and comes back |
| Tab-leaving, copy and paste, pausing, the timer, autosave, submitting, releasing answers | Untouched files, and no call added. **Not driven again here** |

### Finding 24: the rail open during a Test

**On `main` with the switch on, a student can leave a running Test by the rail.** `StudentFrameChrome.js` compares the Test's id with
`true`, so the frame never stands down. The frame lane's 1c fixes it, and the fix, its test and its faults are theirs. This slice
needs 2d, which has 1c in it, so its driver never met the fault.

**What this page claimed, and what it had checked.** "A secure Test is as today" rested on a *practice* Test, on the 2d stack: the
same controls in the same places once started. It had not tried to leave, and had not started a class Test. Both are now driven
(`--part=leave`), from Home by the page's own buttons, in both views:

| Tried | Class Test | Practice Test |
| --- | --- | --- |
| Rail, bottom bar, More, any control named after a place | None on the page | None added; **today's own row of buttons is there, see below** |
| Tab and Shift+Tab, 45 presses | Reaches what it reaches today, and no place | The same |
| The browser's Back, twice | Stays, "Your test is still open" | The same |
| A typed address | The browser asks first, as today. A student who says yes has left, as today | The same |

With `main`'s comparison put back, the first row goes red for both kinds at both sizes. **Not driven:** the integrity events the
server records. The harness plays the Test in memory.

**Found in today's view, on `main` now, for every student.** A *practice* Test (ACT, SAT and the like, from Tests) runs under today's row of
coloured buttons (`App.jsx`, the `secureExams` screen). Pressing Grades leaves the running Test with nothing asked. Class Tests have no such
row. The new view keeps this as it is, because nothing may differ from today. Raised for the integrator and the owner.

One thing differs during a secure Test and is the frame's, not this slice's: the app uses the whole window (`#root`, slice 1b).

## First load: what a student downloads before Home draws

Measured on 23 December on the copy `6ce7e8f10`. Bytes as downloaded. The check used to count only the first line. With `SV-6-3` it
counts all of it when the switch is on, and then fails, as it should: 35.9 KB over the baseline, allowance 8.0 KB.

| Before Home draws | Today's view | New view |
| --- | --- | --- |
| The first load the check always counted | 707,501 | 698,084 |
| The frame (frame lane) | none | 12,211 |
| The new Home (screens lane) | none | 27,852 |
| **All of it** | **707,501** | **738,147: 30,646 more** |

As written: 2,173,784 today, 2,252,078 new. The check's limit is 709,627 (baseline 701,435 and 8,192): 28,520 over. An older copy on this page said
736,145. Today's Home left the new view's first load with the screens lane's `SV-4-3`.

**What Home does not need before it draws.** Sizes of the built files. None is built. The frame's was estimated here at 2,000 to 2,500: too high.

| Lane | What could wait | Saves about |
| --- | --- | --- |
| Screens | TEAMS grades (`myTeamsGrades`, `useMyTeamsGrades`) | 3,400 |
| Screens | Late Pass (`latePass`, `latePassCandidates`, its hook). `studentNextWork` takes one constant from it | 5,000 |
| Screens | `ClassPointsCelebrations`, `BuildStamp` | 900 |
| Frame | The More sheet, account panel, log-out: **left as it is**, confirmed by the integrator, so that Log Out never waits for a download | 0 (600 possible) |
| Question frame | Its slot, needed only in an assignment | 900 at most |

With the rest, about 10,200 less: some 727,900, still about 18,300 over the limit and 20,400 more than today. The rest is the new
Home and the frame themselves. The baseline is the owner's to decide; nothing here raises it.

**The integrator's ruling:** the screens lane defers Late Pass, the celebration and the build stamp; the question frame lane its
slot; each a small patch after its slices land. The rest, and a baseline for the new view, go to the owner at switch-on.

**Time until Home is drawn: the first work comes 0 to 0.2 seconds later, the whole Home 0.1 to 0.3.** 23 December, with group 9 (tree `800ecdd17540`: the
eight groups, `FL-1`, `SV-4-4` as `e2e29aa2`; the later cut changes one hook's form only) against `main` `e9327740c` as it is, without `FL-1`. Production builds of the test harness, nothing cached, processor slowed
four times, nine runs each, medians in milliseconds. "First work" is "Unit 4 Test", the first work a student can start. "Complete" is when "Second chances" is on screen.

| | Today's view | New view | Later by |
| --- | --- | --- | --- |
| Chromebook, first work | 2,328 | 2,324 | 4 sooner |
| Chromebook, complete | 2,827 | 3,001 | 174 |
| Phone, 390 wide, first work | 1,908 | 2,139 | 231 |
| Phone, complete | 2,465 | 2,702 | 237 |
| Chromebook, 5 Mbps and 60 ms added, first work | 5,446 | 5,567 | 121 |
| The same, complete | 6,007 | 6,146 | 139 |
| Phone, the same network, first work | 5,263 | 5,309 | 46 |
| The same, complete | 5,757 | 6,011 | 254 |

- One view's own Chromebook runs spread over 450 to 720 ms, so gaps this size are close to what the runs can tell apart.
- Without `SV-4-4` (copy `6ce7e8f10`, timed at another moment) the first work was 204, 99, 121 and 17 later. `SV-4-4` brings the bytes under the limit; it does not clearly bring Home sooner.
- The target, no later than today, is met only for the first work on a Chromebook without the network added.
- To repeat it: `slice-patches/time-to-home.mjs`; the build commands are at its top.
- Not measured: a real Chromebook, the real server.

## With the accessibility fixes

Tried on 22 December: all their patches (`A11Y-0` to `A11Y-S`, c57558e38, in their order) on the combined copy of bc4302155.

- **"Decluttered interface" on My Path (answer 191, their `A11Y-Q`): holds in the new view**, at 1366 and 390 wide. Gone: the class
  points, the reason lines, the count of skills mastered, "Also open to you" and "Coming up next". Kept: the four sessions with Start, days
  left, "Browse all topics", which opens the whole list from the keyboard. Support off again: all back. This lane adds nothing for it.
  Checked by hand with a temporary script; it becomes a part of this lane's browser driver once `A11Y-Q` is in the copy.
- **One sentence is then untrue**, on today's screen too: "MathMaster picked these for you and says why", with the why hidden.
  `WeeklyPathGoalPanel.jsx`; raised with the accessibility fixes lane.
- **Larger text (`A11Y-M`):** every text size in `studentPlaces.css` uses `--mm-px`; there is no large-text rule in it. Not tried on screen.
- **Landing together:** the code goes in without a clash. What clashes: one passage of a browser test, `newStudentViewBarText.mjs`
  (`A11Y-M`; keep its text size and the frame lane's "five places"), and ledger records from `A11Y-B` on. Whichever lands second is cut again.

## With the polish fixes

Their two Test patches (4d7e730f5) were tried on the copy; this slice draws neither part itself, so they need nothing here.

- **`START-TEST-CALM`:** on the new Test Cycle page, at 1366 and 390 wide, "Start Test" is the primary blue and "Secure" the grey label
  with a lock. Its ledger record for `TestCycleCard.jsx` clashes with slice 6's; the code does not. Whichever lands second is cut again.
- **`TEST-TOOL-DIRECTIONS-NAMED`:** goes on clean, records too. The button itself was not opened in a Test here.
- With both on, this driver's `secure` and `leave class` parts pass.

## Departures from the approved design

- **My Path, Tests, My Rewards and the Test Cycle page keep today's cards.** They are placed, sized and aligned for the frame, not
  redrawn. There is no mock-up of them.
- **A Path question the session draws itself, and a Corrections question,** keep their own card in place of the three columns. They
  have no task strip or tool column to lay out.
- **Live Challenge** keeps today's look inside the frame, as the design check says. Only its way out moves to the top bar.

## Questions for the owner

1. "Hide grade" on My Path, the Test Cycle and the practice estimate: answered yes (181, 198), built.
2. **Slice 7, the web manifest** (an icon on an iPhone's Home Screen opens MathMaster without Safari's bars). It cannot follow the
   switch: every student would get it. Recommended, as in the plan: when the new view goes on for the district, and after the
   platform's address (decision 66) is on `main`. The iPhone tip is true only with the manifest, so it waits with it.

## Raised for other lanes

- **Frame lane:** on a Test Cycle page the rail's "Assignments" does nothing when pressed: it counts as the place the student is on.
- **Frame, settled by `SV-2f`:** a full-screen Live Challenge round covered the rail and the bottom bar, and Tab still reached all six places.
  Checked here on a real round: Tab stays in the round and the top bar, and nothing of the page is drawn over the round. Without `SV-2f`
  the first of these is red.
- **Live Challenge, today's too:** the big 3-2-1 number is drawn over the "Your connection is slow" line. Seen once, with the test clock wrong,
  so it may not happen to a student.
- **Test Cycle, found by audit eleven:** the page is a narrow card in the middle of a wide page.
- **Question lane:** a question on a laptop shows two Full screen buttons, one in the top bar and one with the tools.
- **Frame, found by audit eleven:** over a full-screen Rush on a laptop there is an empty white corner where the rail was.
- **Frame:** a browser that refuses full screen takes the top bar's button away on the press, and the focus with it. With the lead.
- **Live Challenge, in the new view on a phone:** the "Recovery opportunities" notice covers the game's name and part of the round's bar.
- **Question frame:** drawn work as an answer is nobody's. Their page says it is a new way to answer, with its own storage and
  marking, so it is not built.

## Polish notes

Raised only, not fixed.

| Screen, and how to reach it | What a person sees | Why it reads as unfinished | Who meets it |
| --- | --- | --- | --- |
| My Path, a skill whose question bank is short, Start session | Start is offered, then refused (now said where the student is looking): "does not have enough published course practice" | A button that cannot work | Students, both views |
| My Rewards with fewer than 100 points | "Trade 100 points for a pass" looks pressable and is not | Disabled does not look disabled | Students, both views |
| A Path question | "TEKS A.5A" and "CCMR connection · 4 assessments" beside the title | A teacher's words on a student's page | Students, both views |
| A Recovery, with notices waiting | "2 Recovery opportunities" covers the tools or the Submit button | It hides the thing being used, to announce what is open | Students, both views |
| My Path on a phone | The five tabs take two rows | Looks wrapped by accident | Students, both views |
| A Path question before an answer is typed | "Check my answer" is white on pale grey | Hard to read | Students, both views |
| My Rewards, the Practice Pass card | Five sentences in one card | Reads as terms and conditions | Students, both views |
| My Path beside Recovery | Two different blues for the main button | Two products' buttons | Students, both views |
| Recovery on a phone | "Submit" and "Submit Exit ticket Recovery" one above the other | Two submits; the difference is not said | Students, new view |
| Rewards, and Grades' "Report card (TEAMS)" | "TEAMS" | The district's software, not a student's word | Students, both views |

**The lead's six points, on the combined copy.** Gone: the second row of coloured buttons, on Home and every other place; "All work saved" twice (the
bar says it once on a laptop; More says it on a phone); the tall headers on Home, where the first useful line is now about 106
pixels down; and one name for each place. An earlier version of this page said two names and a doubled heading were still there. That
was wrong for My Path and Tests, whose second heading is only for screen readers. It was true of My Rewards opened by its address,
and is fixed. Not this lane's: "TEAMS" on Grades.
