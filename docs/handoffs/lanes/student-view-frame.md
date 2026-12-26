# Lane: the new student view's frame (slices 1c, 2a, 2b, 2c, 2d)

Branch `claude/lane-student-view-frame`. This lane owns the frame's files (rail, bars, More, the routing inside the new view).
Other lanes ask for frame changes through the integrator.

Everything is behind `NEW_STUDENT_VIEW`, off. Nothing here is deployed and nothing writes to production data. **With the switch
off, the build after every slice is `main` + TV-1 to the byte** (1c, 2a, 2b, 2c and 2d, 783 files each, `diff -r`). TV-1 is the one change
today's students see, and the owner said yes to it.

## Also in this lane, 23 December

- **Design note, no code:** `docs/plans/2026-12-23-administrator-address-out-of-the-code.md`. Read from `main` 5083a3cd6; nothing in it was run.
- **A former teacher keeps access to some of a student's records:** eleven files in `slice-patches/former-teacher/`, on `main` df50a21a8. Audited: take, all eleven. The eleventh is one line of test support, as the class rewards browser check failed on #988. Pull request #988: merged, and #993 (tests only) after it.
- **25 December: #974 and administrator files 2 and 3 are on `main`,** with #1013 (the owner's yes: Q409, Q536; audited, take).
- **25 December: a teacher's saved copy of student records is deleted from the browser when they sign out, or when a student leaves them** (the owner's yes: Q545, merge only).
  `slice-patches/browser-copies/BROWSER-COPIES-on-1013.patch`, sha256 `4a6f4fcdbb25d41edf18a6f775e03becfcecd2508fb3d6eea3701999b3df105d`, on #1013's head 3ddc815015ae: tree `8866a1ccf4c0801ad812c987f86d986c0029d16e`.
  Ledger 0, lint 0, `polish-screens` 58 of 58, its real-browser check and 1,543 related platform tests pass there. Audited (seven) on that tree: take.
- **The browser uses the server's answer for Administration:** audited, take, file 1 in `slice-patches/administrator-address/`; pull request #974, final read: take. Joins for the coming order are in the same folder. Full suite with #961: 23,260 tests, 0 failures. Not merged.
- **The server knows the administrator by a fingerprint, and the documents no longer name the address:** files 2 and 3 in `slice-patches/administrator-address/`, cut again on 24 December for the firm base; one full run for the two, results on that page. For audit seven to read. They follow #974. Not merged.
- **Test addresses to example.com: audited, take.** `slice-patches/administrator-address/` (55 files, tests and two certification scripts only).
- **Larger text grows once in the new view (SV-2e): in the landing set,** file 67 in `slice-patches/landing/` on the places lane's branch, the same lines as this lane's patch. With audit eleven, as a pair with 05-G. It must be on `main` before the new view is turned on.
- **25 December, SV-2h: the new Grades says when late answers wait for the teacher.** `slice-patches/SV-2h-late-answers-on-grades.patch`, sha256 `c96c8f1c17de1e10ea9c6ed85bcb0da03ea49c74d27d322a6a08f1a5c65567c2`, on landing file 92 (tree `f3b77b7868c7`, places lane 20ead4e02): tree `50727c59072ee32195d1ffdf9d2a1d3c97249abe`. Audit eleven: TAKE.
  Closed work with nothing recorded says "Waiting for your teacher" on its row; the open grade says how many wait. Today's words, no new ones. A new test draws both Grades from the same data and holds them to the same words; six planted faults, six caught.
  Ledger 0, lint 0, browser checks 139 of 139 (50 are new). Switch off: the build is byte-identical to the one under it. Switch on: Home's first load 4 bytes more as written, 36 as downloaded. No full run. Six tests of the AI provider fail in this container with and without it.
- **Two tests on `main` asked the live project; the fix is cut, tests only.** `slice-patches/TESTS-REACH-OUT.patch`, sha256 `6cfef640d6f7972c3966a286730827c7abd82e4e7401c12d7a6204f60a72b022`, on main `e079f93ece87`: tree `0039479faa90f0527131f3d6ca69186f645cc51a`. Audit ten: TAKE.
  `lateAnswersOnResults` (the My Math Path index; the TEAMS grades function) and `studentNextScreens` (the late-answers listener) now load the stand-in other screen tests use. No request was signed in. No assertion changed, 0 test names removed.
  Under #977's guard: 31 of 33 and 13 of 15 before, all pass after. All of `tests/platform` on main under it (24,445): no other file reaches out. `tests/tools` (2,165) is clean. Third set `07714767a`, its 66 changed test files and these two: 896 pass. The emulator folders were not run under it.
  The six AI provider failures above are this container's: its `functions/node_modules` lacks a package main needs.

## First, on `main` 4d3a1e29f, before every other slice

| Patch | sha256 | Resulting tree |
| --- | --- | --- |
| `SV-0-secure-test-takes-the-frame-away.patch` | `52fde61b878072761c9ddbb1f050f3f19f75a4d45002a1b6cd00be05703180b7` | `5557e42eefdddf5746804c6cc79cdee031ab4b94` |
| `TV-1-no-places-over-a-practice-test.patch` | `6a615e9457ff2eff25a45fcac855305ab68723b55added2d5aecb69f5dd04e39` | `cffb636a980224618d22b890b3a5bdaaaf16a5cc` |
| `T-1-secure-navigation-check.patch` | `8ae4454d87a8cdbb3ec200829966e37e9312ee5c2e49cf907988d9b2633a4bb8` | `1bfecd043809972d7dd50f004882b4ad2c0a8be6` |

**SV-0 and TV-1 are on `main`** (pull request #924, 23 December; `main` e9327740c). The rest of the list has not been tried on that `main` yet.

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

**1c is GATED and with the audit.** Full platform suite: 22,183 tests, 22,180 passed, 1 failed, 2 skipped. The failure was the order of
rows in two ledger records (`App.jsx.json`, `GraphingCalculatorPanel.jsx.json`), where neighbouring patches meet; 1c now sorts them, and
that test file passes, 14 of 14, on 1c and every slice after it. Only those two records differ from the tree the suite ran on, and one
size filter in the frame's browser check. Browser checks on 1c: frame 100 of 100, secure test 193 of 193, bar text and screens exit 0.

**2a, 2b, 2c and 2d are GATED.** Full platform suite once, on 2d with the screens lane's `SV-2b-join-hide.patch`
(`7dcd9c13`): 22,221 tests, 22,219 passed, 0 failed, 2 skipped, exit 0. It was not run on 2a, 2b and 2c alone. Browser checks on 2d plus 2f: frame 110 of 110,
secure test 193 of 193, Grades 89 of 89. On the 2d before the phone's Grades line changed: bar text, screens, and the question check's answers 26, tools 61,
elements 40 and a11y 6, none failed. On every slice: lint 0, switch ledger exit 0, exact builds, node tests, planted faults.

**`SV-2f-under-a-live-round.patch`: GATED, on 2d.** sha256 `cada5dadb33ed2ca8083886d1c5f89dd9a9acd9f932effdef395d538cd33fa1c`, tree
`86821415e95b5bc27b00593b4a7083851fa416c0`. While a Live Challenge round covers the screen, Tab reached the places behind it, and the
account menu opened behind it, out of reach. The covered places are now hidden and the round sits under the top bar. Frame check 110 of 110 (10 new; the menu's fail
without the layer rule, Tab's failed before the fix); lint 0; ledger 0; switch-off build identical (783 files). The check puts a plain box with the game's own position rule on the
page, not a running game. Its full suite is the whole set's, below.

**Everything on the list from this lane is taken by the audit, 22 December: 1c, 2a, 2b, 2c, 2d, 2f, T-2 and T-3, nothing owed.** Its own full suite on the whole set on main
`3c11bfcef`: 22,232 passed, 0 failed, 2 skipped; browser 716 of 716. It says the set also applies on main `870b3d781`. **Still not checked by anyone: a real
Graph the Line round with the new view on.** Waiting: SV-2e.

**`SV-2g-full-screen-refused.patch`: GATED, lands after T-3. Audit eleven, 23 December: TAKE, its own full suite included, nothing owed.** (The owner's yes to Q239.)
sha256 `46c7829e636c14fcc33a84ea9b3884bcaf81c8f21aebe43d6d11bcdf55a5b9f4`, on the whole list below on main `3c11bfcef`, tree `372df11d` to `7b0bf399`. Main `870b3d781` does
not touch its files.

- When the browser refuses full screen, the top bar's button stays, keeps focus, and says "Full screen is not available here" just under itself. The words go when the student
  moves on. The next press asks again. A browser that has no full screen at all still gets no button. Pictures: `slice-patches/pictures/laptop-full-screen-refused-*.png`.
- Full suite 22,232 passed, 0 failed, 2 skipped, exit 0. (Its first run had one failure, the Log Out test: the button read itself from the press's event. Fixed in the button; the
  test is unchanged.) Lint 0, ledger 0. Frame check 124 of 124 (14 new, `--only=refused`), question check 263 of 263 (before that fix).
  Switch-off build identical with and without it, 783 files. Four planted faults caught.
- Not checked: a real device policy (the refusal is simulated), a screen reader. No check covers the line that focuses the button on a click for Safari.

- For the next cut of these files, not owed: a check that a click goes through the words to the card under them; Escape could take the words away (after a mouse click they stay
  until the student clicks elsewhere).

**A Live Challenge round in the ordinary page (audit eleven's note): 2f does not cover it, and no patch is owed; audit eleven agrees.** 2f hides the places only under the two full-screen games, which
cover them. In an ordinary round the places are on the screen, so Tab must reach them. Driven on the places lane's copy `cd2309bbf` at 1366x768: focus starts on the game's
heading, its own buttons come first, and the places only after Tab has gone round the page. Leaving by a place loses an answer picked but not locked in, as today's "Back to Grades" does;
Home, Grades and Assignments each show the way back in. Hiding the places during a round would be a design choice for the owner.

### The landing list

**On main `5f52032a5` (23 December) one patch goes first: the places lane's `SV-M-make-room.patch`** (`516ae8ef`, their branch at `aa4615606`). Main's new teacher-guides switch sits
beside ours in `vite.config.js` and in the list of switches, and without SV-M seven patches clash. SV-M moves main's two lines. Tried here: SV-M, then
the list below in its order, then SV-2g, all by plain `git apply --index`, no recut; tree `4af31f68`, ledger 0, lint 0. The full suite was not run here on that main; the
places lane reports its combined copy gated at `6ce7e8f10`, which I have not checked.

Checked 22 December: plain `git apply --index` takes all 23 in this order, on main `32a5b9bb4` (last tree `4991319e`) and on main `3c11bfcef`
(last tree `dbd3f7b8`).

1. SV-0, TV-1, T-1 (`slice-patches/`)
2. SV-3-1 to SV-4-2b: 01 to 07 in `slice-patches/base-under-1c/`
3. From the question lane's branch at `09ef50021`: `05-A-on-SV-4` (`44420841`), `05-C-on-SV-4` (`45e53d65`), `SV-1c-on-05-C` (`0213e348`), 05-D (`66bbe350`), 05-E (`880a2bc7`),
   05-F (`13363c8f`). Their SV-1c is SV-1c `d1007a09` without the sorting of two ledger records, which their new 05-A and 05-C now do.
4. SV-2a, SV-2b, the screens lane's `SV-2b-join-hide` (`96080992`, their branch at `d54b1b3a8`), SV-2c, SV-2d, SV-2f, T-2, and T-3 (cut after the 23 were checked, and it applies)

Not on the list yet, the lead's to say: the question lane's `05-H-three-owed-checks` (`9c54ef19`, their branch at `120aecb16`), one browser check file, right after 05-F. It also
applies on top of the whole set (tree `4a951e19` on main `3c11bfcef`), where the question check then passes 272 of 272. Audit eleven has not read it.

On the whole set on main `3c11bfcef`, 22 December:

- Full platform suite (without T-3, which has only tests): 22,231 tests, 22,229 passed, 0 failed, 2 skipped, exit 0. Ledger exit 0.
- Browser checks, T-3 included (tree `e07ea9ba`): frame 110 of 110, secure test 193 of 193, Grades 89 of 89, question 263 of 263, bar text exit 0.
  Screens exit 0 with the screens lane's new join `96080992`, which changes one line of that check and nothing else. The runs above had
  their join before it, `7dcd9c13`, on which the screens check failed on that line. With the new one and T-3 the last tree is `372df11d`.
- Switch-off build: every shipped file is the same as main's with SV-0 and TV-1 (782 files, and Vite's own manifest but for the folder names in it). Against main
  alone the difference is TV-1, the owner's yes to Q189.
- First load, switch off, main then the set, as written / as downloaded: sign-in 431,517 / 136,884 then 431,517 / 136,888; student home 2,173,881 / 707,594 then
  2,173,886 / 707,616; teacher home 2,520,494 / 821,323 then 2,520,499 / 821,341. The 5 bytes are TV-1's.

08 and 09 in `base-under-1c/` are the older 05-A and 05-C that `d1007a09` was read on.

**1c: audit TAKE, 22 December, landing with 05-D.** Its own full suite on 1c: 22,181 passed, 0 failed, 2 skipped.

**`T-2-frame-tests.patch`: tests only, on 2f.** sha256 `3f7b3f71cfcf16627f710baa434a9d02a5dedae7cf186f4cf25a38bf6b61a33e`, tree `4fcbe31347136c5fb8477c29059ca1dea971f6a4`. The four faults the audit
planted that nothing caught (a phone's save problem hidden; Log Out forgetting the full-screen choice; Log Out staying in full screen; the second
lock on full screen in a secure exam). Each now fails a test; the two files pass, 24 of 24; lint 0; ledger 0. Not run: the full suite on it.

**`T-3-grades-tests.patch`: tests only, after T-2.** sha256 `86133f85b36a8bfc60df7eeb047ffa545498568c1ee39da893f655b83d003030`, tree `ef288afe88988f8bd906ff730a07f12d1e55e97f`. Three more faults of the audit's in Grades: Continue
opening the assignment but not its question; a Late Pass offered on a past marking period's work; one student's open Late Pass shown to the next to sign in. Each now fails a
test; the two files pass, 33 of 33; lint 0. It also goes last on the landing list, on main `3c11bfcef` (tree `e07ea9ba`).

**`SV-2e-larger-text-once.patch`: WORKING, to be cut again when accessibility group 3 is on main** (the integrator's ruling, 22 December: larger text grows once
everywhere, the bar included). It goes in as a pair with the question lane's 05-G, and audit eleven reads the pair.
sha256 `a80313947dae2349ab4b820d322d63f5c9090107e366877f9fbc31c3ab3884cc`, cut for now on 2f with A11Y-0, A to L, S and M under it (tree `173fad87` to `3bab5bd4`).

- A11Y-M makes larger text 120% of the page's root. The frame, Home and Assignments, and Grades had sizes of their own for it, so their words grew twice. It takes out
  every one: `studentNext.css`, `studentNextScreens.css`, `studentGradesNext.css`. 05-G takes out `studentQuestion.css`'s.
- New browser check, `newStudentViewFrame.mjs --only=larger`: the same page for a student with the setting and one without. At 1366x768 a place's label goes 11.5 to 13.8,
  Up 16 to 19.2, the account 14 to 16.8, "Saved" 13 to 15.6, and Home's words 1.2 times too; the same at 360 wide. With the frame's rules back it fails with audit eleven's
  numbers (16.8, 22.8, 20.4, 18.6); with the screens' rules back it fails on Home's words.
- Lint 0, ledger 0, node tests pass but the Hide guard, whose join is not on that stack. Not run on this cut: the full suite, the other browser checks, the exact builds.
- An earlier line here said 279 pieces of text were 1.2 times. That measurement switched the setting off on one page, which leaves the classes the second growth hangs on, so
  it could not have seen words growing twice. The new check can.
- M clashes with 1c in one line of `newStudentViewBarText.mjs`: keep M's root size and 1c's `!== 5` count.

**The patches under 1c do not apply as their lanes cut them** (they meet in the ledger and the CI lists). Joined copies that apply
plainly are in `slice-patches/base-under-1c/`, with the rule used.

**1c has one known gap until the question lane's 05-D:** when the top bar loads after the question, both it and the question's strip
show a way out (2 of the 60 checks in the question check's frame part). Both work. 05-D removes the second; land it with 1c.

**The ledger's order test is red after SV-3 lands on TV-1, until 1c:** the two patches' rows meet in `App.jsx.json` out of order.
`node scripts/switch-ledger.mjs --base <base> --head HEAD --write-pending` sorts it, if SV-3 lands on its own first.

**One test fails on 2b to 2d, as meant:** `studentNextGradeHidden.test.mjs`, the screens lane's guard, until their screens read
`useGradesHidden`. With their join (`SV-2b-join-hide.patch`, `7dcd9c13`) it passes; the join applies on 2b and on 2d. Land it beside 2b.

The `src/` on this branch is the first cut of these slices, on an older `main`. **The patches are the delivery.**

## The patches

Under `slice-patches/`, in the integrator's landing order. Under 1c, in this order: SV-0, TV-1, T-1; the screens lane's SV-3-1, 3-2,
3-3, 3-4 and SV-4-1, 4-2, 4-2b; the question lane's 05-A on SV-4 (`83cf6c71`) and 05-C (`45c92eba`). That gives the tree
`35261e67ff3bfc3d31b75a075ef60c33c4f49d8b`. Then, each checked in a clean worktree with `git apply --index`:

| Slice | Patch | sha256 | Resulting tree |
| --- | --- | --- | --- |
| 1c | `SV-1c-frame-top-bar-more-full-screen.patch` | `d1007a0946558fa94a64f3da9d174c12fd624bdf537e85bd74e86de005279bfa` | `9d224385d6fd5288014d01627a1a97acde0ed2ca` |
| 2a | `SV-2a-late-pass-for-the-new-view.patch` | `8ee4b5e7bc0c4a796e835cc058e9013e9c03f77f09f101b4924b13ac81ef30ce` | `ffa10c5e0964d32a1ed66551f728b3fc36830198` |
| 2b | `SV-2b-grades.patch` | `30e81351cde77c35c671a554c6f4aa478143c55f8ccc8befcc553bc57e693c5c` | `a8212c810a25c58bb5e93d497c3486aa6833aeef` |
| 2c | `SV-2c-late-passes.patch` | `6278b01a885673bc298d115aba1aa48a11bf0b95117e848fd6dba076ed2d53fd` | `6b4c5d6891d8f09cb8a2e8c11f9ad6efd9d3c777` |
| 2d | `SV-2d-hand-over-the-way-out.patch` | `57c25ea6fe0c1f25d6953091fcf682d18c72f892c29a4b25c093532cbd92b1a8` | `9becfc4fb82a81e324a4a01cf7596fe88f672304` |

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
