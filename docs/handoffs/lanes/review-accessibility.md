# Review lane: accessibility on the ten most-used screens

First findings page, 22 December 2026, 11:21 UTC. Product at `dc3ce32802823e1727639e0058195e7dbb2de0bf` (main). Read-only on
product code. Emulated data only: the in-memory app harness and the stubbed harness pages, in Chromium. No Firestore
emulator was needed. No screen reader was used.

Second part added 22 December 2026, 11:40 UTC: "Second part" below (Live Challenge results and graph games, the STAAR
view, the new teacher view, and the lead's two questions). F3 is corrected there and in its row.

Third part added 22 December 2026, 12:21 UTC: the STAAR view in every colour choice, and two patches for it. It
corrects two things said before: the two-line fix for F21, and that no text fails on a lesson.

Fourth part added 22 December 2026, 12:31 UTC: phones. It adds F30, which is on laptops too, and F31.

Fifth part added 22 December 2026, 12:55 UTC: the calculators, Work View, Line Reader, Submit Test and a choose-two question in every
colour choice. It adds F32 to F35; **the first two colour patches do not finish the colour choices**.

Sixth part added 22 December 2026, 13:36 UTC: a third colour patch that does, and one test that reads every pair in every choice. F32 is
less than I said; F36 is new.

Ninth part added 22 December 2026, 16:49 UTC: the new student view, Live Challenge, grades and reports. It adds F44 to F48, all MINOR.

Tenth part added 22 December 2026, 17:11 UTC: supports and more question types in the new student view, and a whole Live Challenge on the real server code.
It adds F49 to F52 and **corrects F38**: the invisible letters are there for every student, not only with High contrast.

Eleventh part added 22 December 2026, 17:25 UTC: the support ticks a teacher is likeliest to use, in the new student view. It adds F53 and explains F52.

**The STAAR set on main `e9327740ce0d`** (23 December 2026, 04:51 UTC): the four files of the current delivery below still apply as they are, each ledger exit 0. Trees: `8bf42c8150cbe9d336d54a6a5cac88e52e754e8e`, `2f949482f47e5a53dc7d77334e87a47377b533ad`,
`2edd539055a4a81d9963ed6a1fe7017a7bcdd70a`, `c4a143554432c39ba904a794f66bbfbbfde92046`. Their tests were not run again on this main.

## Current delivery (23 December 2026, 01:22 UTC)

**Base: main `5f52032a5c5c39744a0ab0a6c81463e450dfc3f5`.** Nothing is applied to main. In this order, each on top of the one before:

| # | `slice-patches/` | sha256 of the file | Tree after it | Ledger against its parent |
| --- | --- | --- | --- | --- |
| first | `STAAR-REFERENCES-WINDOW-FITS-ALONE.patch` (box d, unchanged) | `8fc692281bf8e60621bdf18ed123f213e253756268351983bf4d7c401000aa86` | `8f372881b24a5d20b9e97189adafefb202459da6` | exit 0 |
| 1 | `STAAR-COLOUR-CHOICES-INPUT-CONTRAST-AFTER-REFERENCES.patch` (box a) | `4f10b0706e7f04a04ea77396fdf2067a809215d210577f2d298ee25cc106880e` | `b94a7cd54eb51f7d1cf6faf879dd42b377f43195` | exit 0 |
| 2 | `STAAR-COLOUR-CHOICES-LABELS-AND-DIALOGS-AFTER-REFERENCES.patch` (box a) | `bfa406e26754c533452e43226bbb183cbf4f2b50432b51b417c4ad61aeaaf0ac` | `9ad23cde22c54b5c33253ca20a77427545409091` | exit 0 |
| 3 | `STAAR-COLOUR-CHOICES-COMPLETE-AFTER-CALCULATOR-AFTER-REFERENCES.patch` (box a) | `98977331eca1cf3a30a9505ec1d081e98aa93fe041a7ccd19c0e777a4b999b8a` | `a09ffb5744b841bc6f945e15e6a8d26e18407d9c` | exit 0 |

**None of the three is byte for byte the file the audit read; what differs is one ledger record.** In each, only the hunk of `docs/plans/switch-ledger/src/components/staar/StaarShell.css.json` changed (patch 1 adds a line to that file and no longer
makes it), with git's own index lines. Every added entry says the same words under the same key. No line of product code, test or note changed. The finished stylesheet and the finished record are the same, blob for blob, as after the four stacked
patches the audit confirmed (`08f56963d`, `d90b3d12c`). Patches 1 to 3 still wait for the owner (Q225).

On the final tree: the complete colour test exits 0 (22,960 pairs, 0 failing, 31 listed); the set's other three browser tests and `assignmentGraphingCalculator.mjs` exit 0; ledger for the set against main, lint, theme-colour audit and 145 STAAR and
calculator platform tests exit 0. The full platform suite and the build were not run here on this base.

**These browser runs were blocked and logged.** They ran in a network namespace with only this machine in it, behind the `block.mjs` of the lane `safari-firefox-walk`: 65 pages' contexts, no outside request tried. The rig was proved first (three outside
addresses and one web socket refused and logged; with the first block taken away, no network at all).

**My earlier browser runs, plainly: not all were blocked.**

- **One run had no block at all.** `tests/browser/assignmentGraphingCalculator.mjs` (the repository's own test) refuses nothing, and its page loads the real `src/firebase.js` and `src/firebaseApp.js`, which hold the production project's settings. I
  ran it to the end once on 22 December about 19:12 UTC, on a machine with a way out. It signs nobody in. Run again behind the rig, with every attempt logged, the same test tried **no** outside address. So I believe nothing reached production, but
  for that first run it is an inference, not a record.
- Every other run of mine, by my own scripts and this set's tests, refused each outside http and https request, but **wrote no log and did not cover web sockets**. They used the in-memory stand-in for Firebase or the local emulator.
- From now on every page I open is behind the rig.

**Superseded:** the forms of patches 1 to 3 without `-AFTER-REFERENCES`, and `STAAR-REFERENCES-WINDOW-FITS.patch` (stacked), once the alone form is on main. **No patch here stands on accessibility group 1 (#928)**: they share no file.

## Delivery on main 3c11bfce (22 December 2026, 21:19 UTC)

**Base: main `3c11bfcefb1f3108f362378d71496c258b475c64`** (tree `ea6e56bc51e647ce90790fb5f3c47aa49bab9f8b`). Nothing is applied to main.

**Patch 4 alone: `slice-patches/STAAR-REFERENCES-WINDOW-FITS-ALONE.patch`**, box d, needs no owner's yes. sha256 `8fc692281bf8e60621bdf18ed123f213e253756268351983bf4d7c401000aa86`, tree `9ac5e0bebfc88ae3d04cae0dbc127037b962fde5`, ledger against main exit 0. **The
audit has CONFIRMED it** (told to me by 21:34 UTC): only the `StaarShell.css` record differs from the stacked form, and the landing-order warning below is right. The lanes lead's full run is queued.

- **What depended on patches 1 to 3:** only the switch-ledger record for `StaarShell.css`. Patch 1 makes that file and the stacked form added a line to it; alone, the file is made here with that one line, the same key and words. The one CSS
  declaration, the note and both tests are the same as in the stacked form.
- Its browser test: exit 0, 0 misses; on main without it, 6 misses, exit 1. The three platform files that name this stylesheet or window: 14 pass, 0 fail; its own platform test is red on main. Lint and the theme-colour audit exit 0. The full
  platform suite was not run here.
- First load, by content: both built, and compared with the hashes in file names taken out. The same 739 files; the only product difference is that declaration in `StaarSection.css`, which is not in any first load. (Four other files differ in the
  build's time and commit; the manifest in the order of one entry.) The budget exits 0.
- **If it lands first, patches 1, 2 and 3 stop applying as they are, for that ledger record only.** With the record left out, all three apply on top. They would be cut again for it, and the stacked patch 4 dropped.

**The stacked set on this main**, every file unchanged, confirms the lanes lead's trees; each ledger against its parent exits 0: 1 `bc71df1d8693ba3d5b645d2b10215c7b2c06db99`, 2 `bf96b9aa822d2439fbf819d9d847182e5d9d3d50`, 3
`4976e82b0ae707695a4d1a885ba8a9e4ab282730`, 4 `c8ae222560aaa983084902ac022dab828165c39d`. The colour test was not run again on this base. Patches 1 to 3 are with the owner as Q225.

## Delivery on main 32a5b9bb (22 December 2026, 19:09 UTC)

**Base: main `32a5b9bb41f4809e9dcc977dc7a7a56eb9b48ea9`** (tree `11bdb4bc84fed81828827eacea83b30c60db3623`), which has the calculator fix (#900). All four files apply as they are, in this order; none was changed. Nothing is applied to main.
Patches 1 to 3 still wait for the owner's yes.

| # | `slice-patches/` | Box | sha256 of the file | Tree after it | Ledger against its parent |
| --- | --- | --- | --- | --- | --- |
| 1 | `STAAR-COLOUR-CHOICES-INPUT-CONTRAST.patch` | a | `075318aec14c128a43e70a0846b8d3bfc458058e32b30ca55ba7ec4de522beb7` | `fcd20cd1c440f3b93dde499156026608d3aecae5` | exit 0 |
| 2 | `STAAR-COLOUR-CHOICES-LABELS-AND-DIALOGS.patch` | a | `ccd2459f595cd3eea0e8593ecf8a21eea5432f01a568016d1509825bf75a7d32` | `b7c1f975bf19c2f4d30af699669cab73b8ec584e` | exit 0 |
| 3 | `STAAR-COLOUR-CHOICES-COMPLETE-AFTER-CALCULATOR.patch` | a | `8470733a236a89c00ad6060f739d301a5fbe58d69d677ac98af89eff71464296` | `11cfe70bdd3537b7a6c0f29339f58254b13a4864` | exit 0 |
| 4 | `STAAR-REFERENCES-WINDOW-FITS.patch` | d | `25fc9a6186ad7f2476967dd5398f9e0f5fe0704bb1be312e1def7d601f8892a5` | `36a149d5fa75c0fc0e7e77eddfc852880f552c81` | exit 0 |

On the final tree: the complete colour test exits 0 (22,960 pairs, 0 failing, 31 listed, 0 broken); the other three browser tests of the set and `assignmentGraphingCalculator.mjs` exit 0; the ledger for the whole set against main, lint, the
theme-colour audit, 145 STAAR and calculator platform tests, the build and the first-load budget exit 0. The full platform suite was not run here on this base.

**`STAAR-COLOUR-CHOICES-COMPLETE.patch`, the plain form of patch 3, is RETIRED.** It was for a main without the calculator fix. Do not use it.

## Delivery on the earlier main, for the record (22 December 2026, 15:50 UTC)

**The lanes lead's audit:** patch 4 **TAKE**. Patches 1, 2 and 3 **TAKE once the owner says yes** to how they look. It rebuilt every tree and ran
the colour test itself. It also found that the test's list of allowed failures was not exact; patch 3 is cut again for that (below).
**The new cut is CONFIRMED in both forms** (22 December 2026, told to me by 17:11 UTC): 22,960 pairs, 0 failing, 31 listed, and the audit's own breaks all fail the test.
The calculator fix is open as held draft #900, so **the after-calculator form of patch 3 is the one that will be offered**.
Nothing is applied to main.

On main `d542afea7b2f53310f8ef1a89ff5cc770d803e9f` (tree `58fd74dea5f81d77a36475875465f2cf422d4ed8`), each applies as is.

| # | `slice-patches/` | Box | sha256 of the file | Tree after it |
| --- | --- | --- | --- | --- |
| 1 | `STAAR-COLOUR-CHOICES-INPUT-CONTRAST.patch` | a | `075318aec14c128a43e70a0846b8d3bfc458058e32b30ca55ba7ec4de522beb7` | `bbec59d7a71d66de360ae8d48d86910cf34d4f59` |
| 2 | `STAAR-COLOUR-CHOICES-LABELS-AND-DIALOGS.patch` | a | `ccd2459f595cd3eea0e8593ecf8a21eea5432f01a568016d1509825bf75a7d32` | `a2e46ebc79552ca2275ddf75f99b7ea40a627364` |
| 3 (RETIRED) | `STAAR-COLOUR-CHOICES-COMPLETE.patch` | a | `8b683ebc7264f3c9fbb3440021a3f43c47a19d640593095966db81703b384e67` | `d182911d5b33642f550822082e97585b4ccae532` |
| 4 | `STAAR-REFERENCES-WINDOW-FITS.patch` | d | `25fc9a6186ad7f2476967dd5398f9e0f5fe0704bb1be312e1def7d601f8892a5` | `8206db6d85615ea7d5f51682a38811d9ab4d6847` |

**If `GRAPH-CALCULATOR-REDRAWS-ON-REOPEN` lands first** (another lane's, sha256 `bc2c7d32…25aac489`), patch 3 above does **not** apply: both make
the same new ledger record. No code collides. Use `STAAR-COLOUR-CHOICES-COMPLETE-AFTER-CALCULATOR.patch` in its place (sha256
`8470733a236a89c00ad6060f739d301a5fbe58d69d677ac98af89eff71464296`): the same product code, with its row put beside the other lane's; since the third cut its test also checks the reopened calculator (below). Trees in that order: calculator
`57911b8a8fddd465ba33f73af4cd92c66490b317`, 1 `a0cb7d55b0a8e01706216cb8fbc950c7a4199913`, 2 `8523ed2d7348097ae651658c24942ae1bf4b6996`, 3
`540739b85d7341f78cdc77393331d2209354aee9`, 4 `3e187866fcdcc07df0f2f32a5647123d367f6b91`.

**The after-calculator form, cut again at 18:41 UTC; test and note only, no product code.** Its test said that a reopened calculator "does not draw its line until the row is edited" and typed a digit to get round it. With the calculator
fix in, that is untrue, and the fault could have come back unseen. The test now types nothing, waits for the line, and says so if it does not come. With the calculator fix's one line taken out, it exits 1 in both themes ("the
calculator, closed and opened again, did not draw its line (nothing was typed)"). With it in, the complete test exits 0: 22,960 pairs, 0 failing, 31 listed. The ledger against its parent, lint and 109 platform tests exit 0; patch 4
applies on top. **The audit has CONFIRMED this cut** (`8470733a…464296`, told to me by 19:04 UTC): only the browser test and its note differ from `9ef056f2…`, nothing is loosened, the graphing part is green (1,980 pairs), and it is red in both themes with the calculator
fix's product change removed. **It must land after the calculator patch (#900), never alone.** It stands on main `d542afea`, to be put on the new main when the lanes lead sends it. The plain form of patch 3 is unchanged: it
must not be used once the calculator fix is on main.

Both ways, on the final tree (the after-calculator form as first cut): the complete colour test (22,960 pairs, 0 failing, 31 left), each ledger against its parent, lint and the STAAR platform
tests exit 0.

**What changed in the colour test this time** (no product code):

- The allowed failures are listed one by one, by theme, choice and item, each with its ratio as a floor. A new one, a worse one or a
  mended one fails the test. The audit's own case, a line at 1.02:1 on Black on White, now exits 1; so do a listed line made worse and a listed axis mended.
- **There are 31, not 25.** Writing them out showed that the test never measured a graph's axes: a straight line has no width, and it skipped
  anything under 2 px. White on Red's axes are 2.22:1 on three surfaces in both themes. The figure was already in the owner sheet; the test had missed it.
- Hint, More, Vocabulary, Read aloud and Ask my teacher are opened and read: 37 surfaces now. All pass.

**Not looked at, by this lane or the audit:** the on-screen maths keyboard, Step Algebra and the other Work View tools, and pop-up
messages, in a colour choice.

**Earlier cuts, for the record.**

**Patch 3 was cut twice more; no product code changed.** First its words, to say no more of the released test than is known.
Then (22 December 2026, 14:52 UTC) its browser test. The count had moved between runs (22,361 and 22,362) because the test read some
surfaces too early: "Draft saved." and "Last Saved" come a few seconds after a point is plotted, so in Default and the first
choices they were **never read**; nor, in Default, were an enabled Undo and the hint about arrow keys. The test now settles each surface
first, pins the number of pairs on each of the 33 surfaces, and fails if any choice shows other words. The newly read pairs pass. Five
runs, 22,380 pairs each time, exit 0; it exits 1 with the wait taken out, and with one control hidden.

On the final tree of that cut: ledger (each patch against its parent, and the set against main), lint, the 44 STAAR platform
tests and the complete colour test, exit 0 each. Theme audit, build and budget are from before these two changes, which touch only a
note and a hand-run test.

Full `npm run test:platform`, all four together on `0bf98dfbd146714b244d99870e03b50a7e7a0ad4`: **exit 0 on all
four shards** (reported 22 December 2026, 14:11 UTC).

| Shard | Tests | Pass | Fail | Skipped | Exit |
| --- | --- | --- | --- | --- | --- |
| 1 | 5,479 | 5,479 | 0 | 0 | 0 |
| 2 | 5,590 | 5,590 | 0 | 0 | 0 |
| 3 | 5,439 | 5,437 | 0 | 2 | 0 |
| 4 | 5,556 | 5,556 | 0 | 0 | 0 |

The two skipped are the repository's own (two "real callable" grade tests), and were skipped in every run here. F30's patch by
itself on the same commit, before its ledger row was moved: exit 0 on all four. The first two colour patches by themselves on `89f122214`:
shard 4 exit 1, an environment failure (third part). It is not counted as a pass.

Under `src/`, that run's tree and the one above differ only by main's own `CombineAccountsDialog.jsx`.

## Polish notes

For the owner's standing instruction (22 December 2026): what lacks commercial polish, in looks or in function, on any screen passed. **Raised only; nothing here is fixed by this lane.** Newest at the top. "F" numbers are findings on
this page; "P" numbers never change. Made-up data and local builds only.

**Which build each row was seen on** (the lanes lead's rule of 23 December, 06:03 UTC). P1 to P56: the repository's plain test school. P57 to P59: the preview's own build (`claude/preview-new-student-view` at `19a69d6ac`, started by its own `demo-school.mjs --new-student-view`). The older rows
that rest on the school's data were opened again on the preview's build, 23 December 2026, 06:35 UTC:

| Row | On the preview's build |
| --- | --- |
| P36 | **Changed:** no student is "Name unavailable" there (0 found). That part of the row falls; the looks and the missing title stand |
| P46 (F58) | **Stands:** the button says "Give Class Points to Avery Price", the window "Award this student, Name unavailable · ID 910025" |
| P47 | Stands: "stepAlgebra", "gradeLevel · B3", "guidedPractice" |
| P48 | **Not seen there:** the preview's buttons are already styled, by patches main does not have. Stands for main |
| P49 (F56) | Stands, and is wider: "Distributing to Solve" and "Remainder & Factor Theorems" were not on the page that opened |
| P51 | **Narrower:** the classic view only. In the new teacher view the headings have room |

P20 and P21 were also seen to be gone on the preview (no "Content V1", no large "Library Repair Center"); they stand for main.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| P77. Late answers, the class changed while a decision is being saved | The last class's late answers are drawn under the new class. Seen once, new view. Part 41. | yes | teacher | src/components/teacher/LateAnswersPanel.jsx | teacher test harness, made-up class |
| P76. Late answers, "Count them", then a slow second click | **Another student's answer is counted.** The list closes up and the next "Count them" is under the still mouse. No undo. Found by audit three; on main in both views, at every decision after the first. Part 41. | yes, wrong marking | teacher | src/components/teacher/LateAnswersPanel.jsx | teacher test harness, made-up class |
| P75. Attendance marks by keyboard, on the firm base (set A), not on main | **Seen, 15:34 UTC.** One press of Enter held for 3 seconds on "Late" records the mark 5 or 6 times when a save takes half a second, and up to 59 times when it is quick. On main it is recorded once. The live room in both views, and classic Attendance History. Part 41. | yes | teacher | src/components/teacher/LiveAttendancePanel.jsx, AttendanceHistoryPanel.jsx | teacher test harness, made-up class |
| P74. Late answers, after any decision (new with #991) | The page jumps up to the message above the list, by mouse too: on the new view 756 px at 1366 and 1,527 at 390 for row 11 of 12. The next student's row is out of sight. | yes | teacher, administrator |  |  |
| P73. Live Challenge at 200% text | Podium on a 1366 projector: "Clever Pa…", and "Play Again" sits on top of second place. Student's results on a phone: "Clev…", "Nim…". The console during a round on a phone runs off the right side, 457 px in 390. WCAG 1.4.4, 1.4.10. Older than #956; see also F46. | yes | teacher, student, visitor | src/components/liveChallenge/LiveChallengeArenaProjector.jsx | Live Challenge on the local emulator with the real server functions, made-up class |
| P72. The same standings, the "Practice Pass" label | Hard to read: 2.38:1 in the dark theme, 4.11:1 in the light one. 4.5:1 is needed. WCAG 1.4.3. Older than #956. | yes | teacher | src/components/liveChallenge/ChallengeShellParts.jsx:32 | Live Challenge on the local emulator with the real server functions, made-up class |
| P71. Live Challenge, the teacher's console on a phone, Final standings | **The winners have no names.** The "Practice Pass" label takes the whole space: the name is 0 px wide at 360 and 390, and 5 px at 412. At 600 and wider it shows. Older than #956. | yes | teacher, visitor | src/components/liveChallenge/LiveChallengeTeacher.jsx | Live Challenge on the local emulator with the real server functions, made-up class |
| P70. Live Challenge, Pace Race, the last five seconds, heard | The student's screen shows "Round closes in 0:04", but nothing is spoken until "Time is up!". The big clock reads "Elapsed: 0:07" while its spoken name says "4 seconds left", so the two disagree. WCAG 4.1.3. The spoken name came with #956; the silence is older. | no | student | src/components/liveChallenge/LiveChallengeStudent.jsx:648-664 | Live Challenge on the local emulator with the real server functions, made-up class |
| P69. Transformations lab, "match the graph", heard | The graph's whole name is "Coordinate plane". Nothing says where the target or the student's own curve is, before or after a number changes, so the task cannot be done by ear. WCAG 1.1.1. Older than #968. | no | student | src/tools/transformations/TransformationsLab.jsx:235 | question harness, made-up question |
| P68. Transformations lab at 200% text | **The graph gets smaller when the text gets bigger:** 413 px wide becomes 340 on a 1366 laptop, because its size is what the pinned bars leave, and they grow. Its axis numbers do not grow, nor do the graphing calculator's. WCAG 1.4.4. The size rule came with #968. | no | student | src/tools/transformations/labPlaneShape.js:36-46 | question harness, made-up question |
| P67. Graphing calculator at 200% text, Graph settings | The settings box scrolls sideways as well as down: 323 px of content in 248 on a phone, in 211 on a laptop. "Largest x" is cut to "Large". WCAG 1.4.10. Older than #969. | no | student | src/components/assessment/GraphingCalculatorPanel.jsx:1684 | question harness, made-up question |
| P66. Graphing calculator in a secure Test, on a small phone | **The calculator's own keypad covers the line being typed.** At 360 x 740 and 375 x 667, normal text, none of line 1 shows: the student types blind. At 375 x 667 the button that puts the keypad away is out of sight too. At 390 x 844 the line shows, but not at 200% text. The same calculator in a lesson shows the line. WCAG 2.4.11 (2.2), 1.4.4. Older than #969. | yes | student | src/components/assessment/GraphingCalculatorPanel.jsx | secure Test harness, made-up Test |
| P65. Graphing calculator in a lesson, Graph settings (the wrench) | Escape or "Done" from inside the settings closes them and drops the keyboard to the top of the page, not back on the wrench. The calculator stays open. The settings also come after the zoom buttons in the Tab order. WCAG 2.4.3. Older than #969. | no | student | src/components/assessment/GraphingCalculatorPanel.jsx:1106, 1718 | question harness, made-up question |
| P64. The same list, looks | At 390 on classic Home the list touches the card under it, with no gap. At 1366 the two buttons are stacked with a ragged edge, in both views. Each row is one run of text with three full dates. New with #958. | yes | teacher, visitor | src/components/teacher/LateAnswersPanel.jsx | teacher test harness, made-up class |
| P63. The same list, heard or listed | Every row's buttons have the same two names, "Count them" and "Do not count", with no student. "This cannot be undone here." is shown and never spoken. "Count them" asks nothing and does not say whether it can be taken back. WCAG 2.4.6, 4.1.3. New with #958. | no | teacher | src/components/teacher/LateAnswersPanel.jsx:97-107 | teacher test harness, made-up class |
| P62. The same list, by keyboard | The keyboard falls off the page after Cancel, while "Saving…" shows, after a save that failed, and after every decision. The next Tab went back to a button in the list each time it was pressed. WCAG 2.4.3. New with #958. | no | teacher | src/components/teacher/LateAnswersPanel.jsx:97-107 | teacher test harness, made-up class |
| P61 (**fixed on main by #991**, part 41). Classic Home, and Grading, To review: "Answers that arrived after the close", "Do not count" | **A double press makes the final decision.** The first press swaps in "This cannot be undone here. / Yes, do not count / Cancel" and the keyboard is already on "Yes, do not count". Enter twice, or held down: the answers are discarded, both views, 1366 and 390. A double click does the same where the new button comes up under the pointer, which depends on the length of the row's words and on the part of the button pressed (corrected 07:42 UTC; audit three saw it in both views). WCAG 3.3.4. New with #958. | yes | teacher | src/components/teacher/LateAnswersPanel.jsx:97 | teacher test harness, made-up class; the decision itself was a stand-in |
| P60. Attendance History, or Home, Live Classroom, Attendance: mark a student | A message covers the attendance buttons of students further down. It is 420 px wide and about 99 px tall at the bottom right (at 390: 366 by 96 at the top), and stays 5 seconds. **Marks made one after another stack:** four in three seconds cover half or more of the buttons of all five students in view at 1366, so the teacher must wait or close them one by one ([picture](review-accessibility/f63-four-marks-in-a-row.png)). At 820 one message covers nothing; four do | yes | teacher | `src/ui/Toast.jsx:23`, `src/ui/uiKit.css:15`; not fixed, every screen uses it (F63) | the repository's plain test school, main `480698680928` |
| P57. New teacher view, Families, Points & passes, "Add a reward" | The new form opens already showing a red error, "Give the reward a name.", before anything is typed, and the button that was pressed slides out of sight below (F61). Held patch: `ADD-A-REWARD-NOT-IN-ERROR.patch`. | yes | teacher, visitor | src/components/rewards/ClassRewardCatalogEditor.jsx:248 | the made-up demo school, the preview's own build |
| P58. New teacher view, Class, Attendance, the first mark of the day | "Attendance correction saved. The prior mark stays in the record; any earned extension was reconciled." There was no prior mark: the student was "Not marked". It comes up for every student marked. Held patch, waiting for the owner's words: `ATTENDANCE-FIRST-MARK-WORDS.patch`. | yes | teacher, visitor | src/app/teacher/controls/attendanceExtensionControls.js:253-256 | the made-up demo school, the preview's own build |
| P59. Class page and TEAMS, Files (CSV) | A column of buttons that all read the same: "View Grades" for each of 12 students, "Open grades" for each of 17 lessons. | no | teacher | src/ClassesWorkspace.jsx:281; src/components/teacher/GradeTransferCenter.jsx:194 | the made-up demo school, the preview's own build |
| P46. New teacher view, Home, the class in session, "+ Points" beside a student | The window says "Award this student" and "Name unavailable · ID 910003", though the button pressed was "Give Class Points to Val Jensen" (F58). The teacher cannot check who gets the points. The classic Home says "Award Gray Ellis". | yes | teacher, visitor | src/components/teacher/next/NewTeacherHome.jsx:323 passes the student without `name`; StudentPageParts.jsx:44 is written the same way, not opened | made-up school of the test harness |
| P47. TEKS & Mastery (new view: Grading, Mastery), view Item Analysis | A table of the program's own code words on every row: "freeResponse", "gradeLevel · B3", "guidedPractice". | yes | teacher, administrator, visitor | src/TexasStandardsDashboard.jsx:513, 516, 517 | made-up school of the test harness |
| P48. TEKS & Mastery, the top of the screen | The four export buttons and the six view buttons are the browser's bare grey bevelled buttons, beside styled rounded ones. "Full JSON" is offered to a teacher. | yes | teacher, administrator, visitor | src/TexasStandardsDashboard.jsx:346-349, 363 | made-up school of the test harness |
| P49. Library, a lesson's title ("Open Quadratics — Lesson 1 in Assignments") | It opens the Assignments list, not the lesson. For Quadratics the lesson is not in sight: it is inside a closed group, "Library copies" (F56). | yes | teacher, visitor | src/AssignmentLibraryBase.jsx:399-400 (it is given the folder, not the lesson) | made-up school of the test harness |
| P50. Sign-in on a short laptop screen (1366 by 633), any failed try | The message is above the top of the window. The person presses Sign in and sees nothing change (F4, again on the real build). Draft #928 has a fix for it. | yes | student, teacher, visitor | src/LoginScreen.jsx:487 | made-up school of the test harness |
| P51. Gradebook, the score table at 1366 wide | Headings run into each other, "ClassworkPracticeDOL"; the badge "0/6 answered" breaks onto two lines in its pill. | yes | teacher, visitor | src/app/teacher/gradebookTabView.jsx:213 | made-up school of the test harness |
| P52. TEKS & Mastery, under the course buttons | "56 TEKS expectations loaded · current STAAR readiness/supporting metadata available"; for other courses "tracked without inventing Algebra I STAAR readiness/supporting labels". Notes to a developer. | yes | teacher, administrator, visitor | src/TexasStandardsDashboard.jsx:357-358 | made-up school of the test harness |
| P53. TEKS & Mastery, TEKS Pathway | "TEKS loaded", "planned registry", "Auto-differentiation may change generator band…". The program talks about itself. | yes | teacher, administrator, visitor | src/TexasStandardsDashboard.jsx:561, 598 | made-up school of the test harness |
| P54. Step-by-step algebra, "Start over" | The browser's own plain question box, not the product's. | no | student | src/StepByStepAlgebraCore.jsx:1592 | made-up school of the test harness |
| P55. Library, the folder list | A folder with no folders inside has a tiny "·" button beside it that does nothing, and that is its whole name to a screen reader. | no | teacher | src/AssignmentLibraryBase.jsx:84 | made-up school of the test harness |
| P56. Student Access, class join codes | Four buttons all named "Create code"; heard or listed, they do not say which class. | no | teacher | src/SignInAccess.jsx:375 | made-up school of the test harness |
| P45. STAAR view with a colour choice such as Yellow on Blue: Calculator, Graphing, type y = 2x + 1 | "Tap a gray point on line 1 to see its coordinates", and the points are yellow (F54). The instruction names something that is not there. | yes | student | src/platform/assessment/graphingCalculatorPoints.js:210 | test harness, STAAR practice lesson, made-up student |
| P44. My Math Path, any question with choices, light theme | An empty circle beside each choice; its letter, A to D, is white on white and shows only once the choice is picked (F49). Looks as if something did not load. | yes | student, visitor | src/components/student/PathResponseFields.jsx:154 | two questions from the product's own seed bank, made-up students |
| P43. "Support tools" on a lesson | A list of sentences ("Use Calculator when a question allows it"), nothing in it can be pressed. Looks like a menu, is a note. | no | student | src/components/student/StudentSupportTools.jsx:25 | teacher test harness, made-up class |
| P42. "Directions broken into short steps", question "Words to symbols. Write each statement…" | Step 1 is "Words to symbols.", the question's title. A step with nothing to do. | no | student | not known | teacher test harness, made-up class |
| P41. My Math Path, two bank questions as the generator fills them | "f(x) = (x − (1))² + 5", "√(x − (5))"; another begins with a small letter, "cold drink sales and…". Looks machine-made. | yes | student, visitor | functions/seeds/pathQuestionBank/algebra1_… and algebra2_… (`mm_A_4B_v2_confounder-season`, `mm_A2_2C_v2_left-quadratic-branch`) | two questions from the product's own seed bank, made-up students |
| P40. New student view with "Larger text" | "Assignments" is wider than its place on the rail and touches both edges. Cramped. | no | student | src/components/student/next/studentNext.css:147 | teacher test harness, made-up class |
| P39. A lesson while the Warm-Up is open | A yellow bar says "Warm-Up active, 9:36 remaining" and a pop-up says the same again, over the question, for about ten seconds on each page load. Said twice, and in the way (F52). | yes | student | src/app/student/useTimedSectionReminders.js:147 | teacher test harness, made-up class |
| P38. Live Challenge, round results | The "T-1st" medal wraps to two lines and spills out of its circle. Overflowing badge. | yes | student | not known | Live Challenge on the local emulator, made-up class |
| P37. Live Challenge, a wrong answer | The student is told "0% credit +0 points", never that the answer is not right. Cold, and unclear beside "Correct! +1146 points". | yes | student | src/components/liveChallenge/LiveChallengeStudent.jsx:504 | Live Challenge on the local emulator, made-up class |
| P36. New teacher view, Grading, Readiness | Row names and explanations are centred under left-aligned headings; the page has no "Readiness" title as the other tabs do; two students are "Name unavailable" (this may be the harness's data). Reads like an older screen. | yes | teacher, administrator, visitor | src/components/analytics/TeacherAnalyticsDashboard.jsx:66; DistrictAnalyticsView.jsx | teacher test harness, made-up class |
| P35. New teacher view, Families, Contact | Labels centred over left-aligned boxes; the follow-up date box is square and runs past the card's edge. Unstyled beside its neighbours. | yes | teacher | src/components/teacher/ParentContactCenter.jsx:166 | teacher test harness, made-up class |
| P34. Live Challenge projector, text at 150% | The title is cut: "Period 3 Warm-Up C…" with room below it. Cut in front of the class. | yes | teacher, student | src/components/liveChallenge/LiveChallengeArenaProjector.jsx:1165 | teacher test harness, made-up class |
| P33. Student question, window at 200% zoom | "More" in the question bar is cut to "M…" or "Mo". A button with half a word. | yes | student | not known | teacher test harness, made-up class |
| P32. New student view, after choosing Assignments or Grades by the rail; the current view's first hint | A black box is drawn round the page heading, or round the hint. It is the browser's own focus outline, not the product's blue ring; it looks like a mistake. | yes | student | not known | teacher test harness, made-up class |
| P31. New student view, browser text at 200% | The top of the "M" mark is cut off. Clipped logo. | no | student | src/components/student/next/studentNext.css (`.sv-rail__mark`) | teacher test harness, made-up class |
| P30. New student view, Home | "All work saved" twice, in the top bar and under the coloured buttons. Repeated. | yes | student, visitor | src/app/student/next/StudentFrameChrome.js; src/platform/student/saveStatusModel.js | teacher test harness, made-up class |
| P29. New student view, the places | The rail says "My Path", "Rewards", "Tests"; the coloured buttons and the page titles say "My Math Path", "My Rewards", "Tests & Exams". The same place under two names on one screen. | no | student, visitor | not known | teacher test harness, made-up class |
| P28. New teacher view, a lesson's "More actions" | Sixteen choices in one list, "Delete" last after "Archive". Long, ungrouped. | no | teacher | src/AssignmentCardMenu.jsx; src/app/teacher/assignmentsTabView.jsx:252 | teacher test harness, made-up class |
| P27. New teacher view, Plan, the first screen | Making a new lesson is a closed grey row, "Create and Assign", with no button. The main job of the page is easy to miss. | no | teacher, visitor | src/app/teacher/assignmentsTabView.jsx:109 | teacher test harness, made-up class |
| P26. Create and Assign, step 1 | "NO CODE REQUIRED", "one complete AI build request", "CCMR fidelity requirements". Talks about how it is made, not what the teacher gets. | yes | teacher | src/AssignmentIntakeBase.jsx:339 | teacher test harness, made-up class |
| P25. Create and Assign, Build with nothing filled in | "…before copying the AI build request" though Build was pressed (F41). Another button's words. | yes | teacher | src/components/teacher/assignmentCreatorPlan.js:125 | teacher test harness, made-up class |
| P24. Create and Assign, "Paste AI Assignment" with the browser's clipboard blocked | "Failed to execute 'readText' on 'Clipboard': Read permission denied.". A programmer's message shown to a teacher. | yes | teacher | src/AssignmentIntakeBase.jsx:86 | teacher test harness, made-up class |
| P23. The same form | The date boxes are plain, square and in a typewriter font beside rounded, styled controls. Unstyled. | no | teacher | not known | teacher test harness, made-up class |
| P22. New teacher view, Plan, Library, "Assign to class" | The page jumps to another tab and scrolls down, then a notice covers part of the form (F39). Feels like something went wrong. | yes | teacher | not known | teacher test harness, made-up class |
| P21. New teacher view, Plan, Library | "Library Repair Center" is the first and largest thing, above the lessons. It opens a new product by offering to repair it. | yes | teacher, visitor | src/AssignmentLibrary.jsx:107 | teacher test harness, made-up class |
| P20. New teacher view, Plan and Library, each lesson | Labels "Content V1" and "ONTIME" (in Library, "onTime"). The program's own codes, not a teacher's words. | yes | teacher | functions/shared/assignmentContentVersion.mjs:28 ("Content V") | teacher test harness, made-up class |
| P19. Live Challenge lobby | A dot beside "players in" pulses without end (F11). Movement that means nothing. | no | student | not known | teacher test harness, made-up class |
| P18. Teacher sidebar with wider text spacing | Five names cut with "…" though there is room for a second line (F19). Names cut in the main menu. | no | teacher | src/TeacherSidebar.jsx | teacher test harness, made-up class |
| P17. Pre-Flight, the adaptive preview; the gradebook table | 17 buttons that say only "Why" (F18); eight that say only "Details" (F16). A wall of identical buttons. | no | teacher | src/app/teacher/gradebookTabView.jsx ("Details") | teacher test harness, made-up class |
| P16. Pre-Flight, no class chosen | "Ready to create. These reviewed choices are what MathMaster will publish." and "No classes selected. The assignment is saved unassigned, with no due date.". "Publish" and "saved unassigned" disagree about what the button does. | yes | teacher | src/platform/grading/gradingContract.js:42 | teacher test harness, made-up class |
| P15. Pre-Flight on a phone | The four tab names sit at the top of tall, half-empty tabs. Misaligned. | no | teacher | not known | teacher test harness, made-up class |
| P14. Teacher dashboard, the header | "Assignments, eight class periods, DOL schedules, inclusion supports, and evidence reports" under "Instructor Dashboard". A list of features where a finished product shows the day. | no | teacher, visitor | src/app/teacher/TeacherWorkspace.jsx:1042 | teacher test harness, made-up class |
| P13. Teacher view, the first visit to a screen | "Loading your MathMaster workspace…" replaces the page (F23). The page goes away and comes back instead of filling in. | yes | teacher | src/app/shell/SessionGate.jsx:33 | teacher test harness, made-up class |
| P12. STAAR view, a graph on a dark page | The grid is brighter than the student's own line (F28). The least important thing stands out most. | no | student | not known | test harness, STAAR practice lesson, made-up student |
| P11. STAAR view on a phone, held sideways, scrolling | The keypad and "Open Work View" slide over the question's header (F31). Layers in the wrong order. | yes | student | not known | test harness, STAAR practice lesson, made-up student |
| P10. STAAR view, References in a window under 714 px tall | The last formula runs off the bottom (F30; patch 4 of the set). A window that does not fit its screen. Patch ready, waiting to land. | no | student | src/components/staar/StaarShell.css (`.staar-floating`) | test harness, STAAR practice lesson, made-up student |
| P9. STAAR view, the review page with nothing answered | "Congratulations, you reached the end of the test!" above nine unanswered questions. Praise for an empty test. If the wording follows the state's test, that is the owner's call. | yes | student | src/platform/staar/staarTestModel.js:135 | test harness, STAAR practice lesson, made-up student |
| P8. STAAR view, the same question at 1366 by 768 | The bar with Undo, Notes and Hint lies over the question's Submit and the line under it. The main button is half hidden until the student scrolls. | yes | student | not known | test harness, STAAR practice lesson, made-up student |
| P7. STAAR view, a "Select TWO" question | A chip reading "Multiselect" (others: "Drag and drop") beside the heading. An author's word, not a student's. | no | student | functions/shared/toolMath/responseFormats/responseFormatsModel.mjs (the kind's name) | test harness, STAAR practice lesson, made-up student |
| P6. The same question, answered wrong | "Check this", then "Not quite. You have 2 tries left.", then "Focus on: w.". Three messages for one mistake; "Focus on: w." says nothing when w is the only box. | no | student | not known | teacher test harness, made-up class |
| P5. A question with one number answer, before typing | The box shows "-2" in grey, under "For example -2.". It looks already answered, and the example is given twice. | yes | student | not known | teacher test harness, made-up class |
| P4. A lesson on a phone, held sideways | The "More" button reads "Mo…". A four-letter word cut short. | no | student | not known | teacher test harness, made-up class |
| P3. A lesson on a phone, held upright, with a fraction in the task | The bottom of the fraction touches and is cut by the Vocabulary button. Two things drawn on top of each other. | yes | student | not known | teacher test harness, made-up class |
| P2. Exit ticket, while already in it | A notice, "Exit ticket (DOL) is open — start now", over the question, and over the countdown on a phone (F9). It tells the student to do what they are doing. | yes | student | src/app/student/useTimedSectionReminders.js:66 | teacher test harness, made-up class |
| P1. Graphing calculator: type a line, close it, open it again (seen on the STAAR screen) | The equation is in its row, but no line is drawn until the row is edited. It looks broken, and a student may think the line is wrong. With the student Chromebook lane. **Mended on main since 32a5b9bb (#900).** | yes | student | not known | test harness, STAAR practice lesson, made-up student |

## The answer first

- **Three BLOCKERS, for students who use the STAAR view's colour choices (F21, F27, F33).** F33 (dark theme, a light choice: ticked
  and empty boxes look alike) has a patch too (sixth part). In the light theme with "Yellow
  on Blue", "White on Black" or "White on Red", the answer they type is **1.01 to 1.61:1**, and System Settings, the
  "not answered" warning and Help are blank cards (**1 to 1.07:1**). F21 and F27 have a patch (third part). Those colours are
  there for students who need them.
- On the ten screens there is no BLOCKER. Every task tried could be finished with the keyboard alone: sign in, open a
  lesson, type a math answer, submit, sit a secure test, answer a Live Challenge round, answer a Path question, read
  a grade, review a lesson before assigning it.
- **Twenty-three SERIOUS findings, 40 MINOR**, all parts together. The automated rules find none of those on the ten screens: axe reports 0 failures on all the
  scenes re-run here. They appear only when a key is pressed, a colour is compared with what is behind it, or the
  page is zoomed.
- **The conformance report draft overclaims at the level on six criteria** (2.4.3, 2.4.7, 3.2.2, 3.3.1, 1.4.4 and
  1.4.12), and in the detail on 1.3.1, 1.4.3, 1.4.11, 4.1.2 and 2.4.11. Its largest gap is 2.4.7: it says every keyboard stop "changed visibly", and one stop is
  1:1 against its background.
- **The three cheapest fixes help the most people:** F1 (one line, every math answer), F2 (one token and three
  declarations, every text box in the product) and F3 (one property, every Path question).

## The ten screens, and why

Chosen from the routes, the student navigation (Home, Assignments, Grades, My Rewards, My Math Path, Tests & Exams)
and the teacher sidebar. No usage figures were looked at (that would be production data), so "most used" is a
judgement about the school day, not a measurement.

| | Screen | Why |
| --- | --- | --- |
| S1 | Sign-in, student and teacher | Everyone, every day, on shared devices |
| S2 | Student Home | Where a student lands |
| S3 | A lesson question with a typed math answer | Where a student spends the period |
| S4 | Exit ticket (DOL), and a secure test question | Timed and graded |
| S5 | Results: Grades, then "See results" | What a student checks |
| S6 | Teacher Home with Live Class (classic view) | Open all day; the classic view is the default |
| S7 | Grades: one assignment's table, and a student's details | The teacher's record |
| S8 | Assignments, then the Pre-Flight review | How work reaches a class |
| S9 | Live Challenge, the player's screen | Whole class, timed, animated |
| S10 | My Math Path, and a Path question | The weekly graded practice |

## Findings

SHOWN = driven in the browser. READ = from the code only. "200%" means a window of 683 by 384 CSS pixels, which is
what a 1366 by 768 screen gives at 200% browser zoom, ignoring the browser's own bars (so the real space is less).
P1 to P7 are the probes in the patch described below.

### SERIOUS

| # | Screen | WCAG 2.1 | How it is known | Who is affected | Smallest fix |
| --- | --- | --- | --- | --- | --- |
| F1 | S3, S4, S10: every math answer box | 1.4.11, 2.4.7 | **SHOWN (P1).** Tab to the answer box. The ring is `3px solid` at 35% strength: `#afcef7` on `#ffffff`, **1.62:1** (3:1 needed); dark theme `#4c5970` on `#1b1e25`, **2.36:1**. The box's border does not change on focus, so the pale ring and the text caret are the only signs. Cause: `math-field:focus-within` in `src/index.css:267-270`. The strong ring two rules later needs `:focus-visible`, which a focused math box does not match (`matches(':focus-visible')` is `false`). | Low-vision keyboard users, on the most-used input in the product | Draw that rule's ring in plain `var(--mm-focus)`: 4.51:1 in light |
| F2 | S1, S3, S4, S5, S6, S7, S8: text boxes and choosers | 1.4.11 | **SHOWN (P6).** The edge is the only thing that marks the box, and it is `#dadce0` on `#ffffff`, **1.37:1**; dark `#3a404c` on `#161b24`, **1.66:1**. Seen on Student ID, PIN, "Search assignments", "Marking period", "Choose a question", the secure test's "Equation", "Gradebook assignment" and every Pre-Flight field. The assignment creator's fields are `#aecbfa` on `#ffffff`, 1.65:1. `src/theme/tokens.css:35` says control edges use `--mm-control-border`, "at least 3:1"; the light value of that token is `#dadce0`, and `src/index.css:147`, `:200` and `:340` apply `--mm-border` instead. The existing test checks the token in the dark theme only (`darkModeArchitecture.test.mjs:70`). | Low vision, older projectors, sunlit rooms | Light token `#80868b` and use `--mm-control-border` in those three rules: measured 3.68:1 light, 4.41:1 dark. The look changes slightly, so it is the owner's to approve |
| F3 | S10: a Path question | 3.3.1 in effect; 2.4.11 in WCAG 2.2 | **SHOWN (P3), corrected in the second part.** After a wrong answer focus goes to "Not yet. Try again.", but the page does not scroll, and the sticky "Check my answer" can lie over the message. It depends on the window height, the question's length and **how far the student has scrolled**. On the student's own screen, a typed question answered by keyboard without scrolling: 100% hidden at window heights of 616 to 681. Table and screenshot under "F3 at the district's screen size". `PathSessionPlayer.jsx:764` | Every sighted student it happens to, most of all those with low vision or attention needs: the button looks as if it did nothing, while a try is used | `scrollMarginBottom: 76` on the message: 0% covered at the eight heights tried on the test page |
| F4 | S1: sign-in at 200% | 3.3.1 | **SHOWN (P4).** Type an ID and a wrong PIN, press Enter. The error is drawn from y = -247 to y = -119, above the screen; focus stays in PIN and nothing visible changes. The "The two PINs do not match" message likewise: y = -266 to -199. At 100% the wrong-PIN error is in view. It is announced (`role="alert"`), so a screen reader hears it. `src/LoginScreen.jsx:485`. | Low-vision users at zoom. The server counts these attempts toward "a short lockout" (`accountsFunctions.js:545`) | Scroll the alert into view when it appears |
| F5 | S3, S4: "Choose a question" | 3.2.2 | **SHOWN (P5).** Tab to the chooser and press the down arrow once. The question changes and focus jumps into the new question's answer box ("Slope"); the next arrow goes to the math box. A keyboard user cannot read down the list, and nothing warns them. `assignmentWorkspaceView.jsx:1147` and `:1259` act on every `change`. The numbered buttons and Next do the same job, so nobody is stuck. Chromium on Linux; a Mac opens the list on the arrow instead, and a Chromebook was not tried. | Keyboard and screen-reader students | Move on Enter or on a pointer's choice, not on each arrow. If that is too much, leave focus in the chooser |
| F6 | S3, S4: a question at 200% | 1.4.4 (the clipped words); usability for the rest | **SHOWN.** Below 500 px of height a laptop is given the sideways-phone layout (`MobileViewportContainer.jsx:37` and `:46` test size only). Lesson: the bars take the top 258 of 384 px, and the task and the answer become two side-by-side scrolling panes **112 px** high holding 557 and 458 px. Submit is at the bottom of the narrow left pane. Exit ticket: the answer pane is 123 px high. At 250% (546 by 307) it is **29 px**. "More" is cut to "M…" (56 of 65 px), and "Question 1 of 1" is overlapped by Previous. It still works by scrolling and by Tab. | Low-vision students at zoom, on graded and timed work | Use the phone layout only for a touch device (`pointer: coarse`), or at least let the bars scroll away under 500 px. "Focus view" already helps, but the student has to find it |
| F7 | S7: a student's details from the gradebook | 2.4.3, 4.1.3 | **SHOWN.** Press "Details" on a row. The table is replaced, focus falls to `body`, and nothing is announced. Press "Back to class list": focus falls to `body` again, not to the row. `gradebookTabView.jsx:166`. The drawer that opens from the student's name does it right. | Screen-reader and keyboard teachers, once per student checked | Move focus to the details heading, and back to the row's button |

### MINOR

| # | Screen | WCAG 2.1 | How it is known | Who is affected | Smallest fix |
| --- | --- | --- | --- | --- | --- |
| F8 | S8: Pre-Flight's Close (✕) | 2.4.7 | **SHOWN (P2).** Light theme: the ring is `#1a73e8` on the header's `#1a73e8`, **1:1**, invisible. Dark: `#a8c7fa` on `#1a73e8`, 2.62:1. A plain failure of the criterion, but one control, and Escape also closes. `LessonPreflightModal.jsx:2678` | Keyboard teachers | A white ring there (`'--mm-focus': '#fff'` on the button): 4.51:1 |
| F9 | S4: exit ticket notice | none at 100% (2.4.11 in 2.2) | **SHOWN.** "Exit ticket (DOL) is open — start now" is shown to a student already in the exit ticket. At 1366 it covers the right end of the answer box; at 200% it covers x 245-665, y 124-240, over the countdown and the top of the answer pane | Students at zoom, during timed work | Do not show it to a student who is already in the exit ticket |
| F10 | S9: a classic round | 4.1.3 | **SHOWN and READ.** With 9 seconds left the banner turns red and pulses; nothing is announced. The two graph games do say it (`GraphFeatureRushRound.jsx:249`). "Time is up! The results are coming." arrives as a new live region that already holds its words, which this codebase itself calls "not reliably read" (`SectionTimeLeft.jsx`); the point result is built the same way (`LiveChallengeStudent.jsx:759`, `:764`). Focus falls to `body` when the choices are disabled | Blind students in a race | Reuse the graph games' spoken warning; keep one live region mounted and change its words |
| F11 | S9: the "players in" dot | 2.2.2 | **SHOWN.** `mmShellPulse` runs without end beside the waiting text, with no way to stop it in the page. Off under reduced motion | Students distracted by movement | Stop after three pulses (`challengeShellCss.js:36`) |
| F12 | S9: "Read aloud" | 1.4.11 | **SHOWN.** Focus ring `#1a73e8` on `#23248d`, **2.73:1**, light theme | Low-vision keyboard users, on a support control | A light ring on the round's banner |
| F13 | S4: after a secure test is submitted | 2.4.3 | **SHOWN.** After "Submit test", and when time runs out, focus is on `body`. "Test submitted…" is announced | Keyboard students | Focus the "Test submitted" heading |
| F14 | S1: teacher, "Use email and password instead" | 2.4.3 | **SHOWN.** The pressed button is removed and focus falls to `body`. The matching student step ("First time here?") moves focus correctly. `LoginScreen.jsx:292` | Keyboard teachers | Focus the Email box |
| F15 | S1 and S8: which field is wrong | 3.3.1, 1.3.1 | **SHOWN.** Mismatched PINs, or an empty title and a late date before the due date: the words are announced and say what is wrong, but no field gets `aria-invalid` or `aria-describedby`. In Pre-Flight, Save is simply disabled and the footer says "2 things still to fix." | Screen-reader users who return to the field | Mark the field and point it at the message |
| F16 | S7: the score table | 1.3.1 | **SHOWN.** Student names are plain cells, not row headers, so reading down "Classwork" does not say whose score it is. The table has eight buttons all named "Details". `gradebookTabView.jsx:213`. The TEAMS mirror table already uses `scope="row"` | Blind teachers | `<th scope="row">` for the name; the student's name in each button's name |
| F17 | S7: the progress filters | 4.1.3 | **SHOWN.** "3 In progress" filters the table; nothing is announced (the button's own pressed state is correct) | Blind teachers | A status line: "Showing 3 students" |
| F18 | S8: the adaptive preview | 2.4.6 | **SHOWN.** 17 buttons named only "Why". `AdaptivePreview.jsx:121` | Screen-reader and voice-control users | "Why, question 4" |
| F19 | S6, S7, S8: the sidebar | 1.4.12 | **SHOWN.** With the criterion's text spacing at 1366, five labels are cut with "…": "Curriculum Pacing" needs 155 px and has 135; also Attendance History, Discipline Tracker, Demo Experience, Google Classroom. A pointer sees the full name in the `title`. `TeacherSidebar.jsx:230` | Teachers who widen spacing | Let the label wrap |
| F20 | S10: skills on the path | 1.3.1, 2.4.6 | **SHOWN.** Each skill's title is bold text, not a heading, so a screen reader cannot jump from skill to skill. The levels above are right (1, 2, 3) | Screen-reader students | Make them level-4 headings |

Pre-Flight at 200% also leaves about 120 px for the form between its header and footer (read from a screenshot). It
is usable, and it is not counted above.

### Seen on the way, not accessibility

**Path Simulator, teacher only: the page froze three times out of three.** (Cause found: see the second part.) Start a fresh student, start session 1, press a key in the
answer box: the page stops responding (over 20 seconds) and the console repeats "Could not load weekly Path
completions: Error: Maximum update depth exceeded" from `MyMathPathApp.jsx:446`. The demo's Path session and the
student's session player did not freeze. This was in the harness; whether it happens in production is not known. It needs an owner
in another lane.

## What was measured, and passed

- **Keyboard walk** at 1366 by 768 and at 200%: S1 to S10, 24 walks. Every stop was named and on screen when
  focused; no trap; dialogs hold focus. The date boxes' last stop is the browser's own calendar button.
- **Focus-ring contrast**, both themes, up to 45 stops on ten scenes: only F1, F8 and F12 are below 3:1.
- **Text contrast**, before an answer is marked (F29 is after): axe 4.11.4 found 0 failures on 16 scenes in light and dark (32 readings). My own pass found nothing beyond
  decorative marks. Text on the sign-in panel's gradient, which axe cannot decide, was read from the pixels: 5.3:1
  at worst for the headline and paragraph.
- **Reflow** at 320 px, 11 scenes: no page scrolls sideways. **At 200%**: none scrolls sideways either; the score
  table and the teacher's navigation strip scroll in their own boxes.
- **Existing keyboard and reader checks** (`keyboardAndReaderChecks.mjs`, K4 and K6 to K9, re-run): 12 pass, 1 note, 0 fail. An
  earlier full run under load was cut off by my own time limit with one failed check and four not run; run alone, those checks passed.

# Second part, 22 December 2026, 11:40 UTC

Main is now `89f122214` (#888, a server-side check that changes no screen), merged into this branch.

## The lead's two questions

**1. Does the freeze reach a real student? Not reproduced.** SHOWN: the student's own app, My Math Path, "Start
session 1 of 4", with the three session calls answered by a stand-in. Ten keys typed into a number box and into a
text box, and a choice made, then "Check my answer" pressed: under 0.2 s, every character kept, 0 "Maximum update depth" errors.

The cause is in the Simulator. `resolveSimulatedNow` (`simulationSlots.js:162`) returns a new `Date.now()` on every
render unless the teacher has set a date. That makes a new practice history each time
(`SimulatedStudentExperience.jsx:157-186`), which restarts the weekly-completions effect
(`MyMathPathApp.jsx:434-472`), which renders again. With that clock held still, the same key presses
work (one such error is still logged). The student's page keeps its history in state, so it does not have the
loop. Smallest fix: read the clock once per simulated session.

**2. F3 at the district's screen size.** The window heights below assume, and I have not measured on a Chromebook:
768, less 48 for the shelf, less 87 for Chrome's tabs and address bar = **633**; about **600** with the bookmarks bar; about **681**
with the shelf hidden. Please check one real device. Measured on the student's own screen at 1366 wide, "hidden" meaning the words themselves:

| Window height | Typed answer, keyboard, page not scrolled | Typed answer: scroll positions where it is hidden | Four choices, keyboard | Four choices: scroll positions where it is hidden |
| --- | --- | --- | --- | --- |
| 584 | visible | 30 to 110 of 188 px | visible | 140 to 210 of 294 px |
| 600 (bookmarks bar) | visible | 20 to 90 of 172 px | visible | 120 to 200 of 278 px |
| 616 | **100% hidden** | 0 to 70 of 156 px | visible | 110 to 180 of 262 px |
| **633 (assumed usual)** | **100% hidden** | 0 to 60 of 139 px | visible | 90 to 160 of 245 px |
| 648 | **100% hidden** | 0 to 40 of 124 px | visible | 80 to 150 of 230 px |
| 664 | **100% hidden** | 0 to 30 of 108 px | visible | 60 to 130 of 214 px |
| 681 (shelf hidden) | **100% hidden** | 0 to 10 of 91 px | visible | 40 to 110 of 197 px |
| 768 (full screen) | visible | none | **100% hidden** | 0 to 30 of 110 px |

At the bottom of the page the message is always visible. So this is common, not constant: about half the
scroll positions at 633 for a typed answer. The percentages in the first part came from a bare test page and
overstated how regular it is. Screenshot, 1366 by 633, typed answer, keyboard only, "2 tries left" and no message to
be seen: `docs/handoffs/lanes/review-accessibility/f3-typed-answer-1366x633.png`.

## New findings

| # | Severity | Screen | WCAG 2.1 | How it is known | Who is affected | Smallest fix |
| --- | --- | --- | --- | --- | --- | --- |
| F21 | **BLOCKER** for these students | STAAR view, answer box | 1.4.3 | **SHOWN (P7).** A Practice in the STAAR view, light theme. System Settings, "Color Choices", pick a dark choice, type 11. The typed answer stays `#202124`: on Yellow on Blue `#000080`, **1.01:1**; White on Black `#000000`, **1.3:1**; White on Red `#8b0000`, **1.61:1**. The student cannot check what they typed before spending a try. The box turns dark because its surface is recoloured, but `--mm-input-text` is not in the list (`StaarShell.css:68-86`). In the dark theme, Light Yellow leaves a dark box (readable, 13.5:1). Screenshot: `review-accessibility/f21-staar-yellow-on-blue.png` | Low-vision and light-sensitive students, on graded practice. Only sections a teacher marks for the STAAR view | **Corrected in the third part:** the two tokens first proposed here make other states worse; six are needed. Patch: `STAAR-COLOUR-CHOICES-INPUT-CONTRAST.patch` |
| F22 | SERIOUS | STAAR view, the same colour choices | 1.4.3 | **SHOWN.** Twelve pieces of text, among them "Hide task", "Open Work View", "Vocabulary", "Read aloud", "Hint" and "More", stay `#174ea6`: **1.28:1** on White on Red, 2.04:1 on Yellow on Blue, 2.68:1 on White on Black. "The Warm-Up is open. It closes at 11:10 AM." and the Help "?" are white on white, **1:1**, or yellow on white, 1.07:1. In the dark theme Light Yellow has the same trouble (1.26 to 1.67:1). Smaller: the student's name tab is `#666666` in every choice (4.14:1 on Light Magenta), and the scroll arrow is 3.36:1 in all, the default included | The same students; the Hint and Read aloud buttons are supports | Patch: `STAAR-COLOUR-CHOICES-LABELS-AND-DIALOGS.patch` (third part) |
| F23 | MINOR (first called SERIOUS; corrected in the eighth part) | Teacher navigation, classic and new view | 2.4.3, 4.1.3 | **SHOWN.** Choose a screen from the sidebar for the first time in a visit. The whole workspace is replaced by "Loading your MathMaster workspace…", focus falls to `body`, and nothing is announced. Seen for Grades, Students and Assignments (classic) and Grading, Students, Plan, Class and the Mastery tab (new). A second visit to the same screen keeps focus. A screen-reader teacher hears nothing and is back at the top of the page. | Screen-reader and keyboard teachers, on each screen's first opening | Keep the navigation mounted while a screen loads, or focus the new screen's heading as the student's side does |
| F24 | MINOR | Live Challenge, game over | 4.1.3 | **SHOWN.** "Challenge complete", the student's place and the final standings appear with nothing announced, and focus is on `body`. Each round's results are in a live region | Blind students | The same live region for the final card (`ChallengeStudentShell.jsx:243`) |
| F25 | MINOR | STAAR view, References | 2.4.3 | **SHOWN.** Escape closes the reference sheet and focus falls to `body`. The calculator and notepad return it to their buttons | Keyboard students | Return focus as the calculator does |
| F26 | MINOR | New teacher view at 200% | none failed (1.4.10 names width) | **SHOWN.** At 683 by 384 the top bar and screen tabs end at 109 px and the bottom rail starts at 315: **206 of 384 px** are left for content. Nothing is cut and nothing scrolls sideways | Low-vision teachers | Let the tabs scroll away at small heights |

F2 (faint box edges) also holds throughout the new teacher view (`#dadce0` on `#ffffff`, 1.37:1, 125 readings) and for
the STAAR view's "Choose a question". F7 also holds in the new view's gradebook.

## What was checked and is sound

- **Graph Feature Rush and Graph the Line** (as the teacher's practice round, which is the student's screen). Playable
  by keyboard, and the best-described graphs in the product. Focus goes to the graph at the start. Arrows move a visible pointer that is read out ("Pointer
  at (1.5, 0.5). The curve is at y −1.5."; "Point placed at (6, 1). Now place a second point."). A miss is said ("Not
  the vertex — try again."), and so are "30 seconds left" and "10 seconds left". No failing text.
- **Live Challenge results.** The round's result is put in a live region ("You placed 1st of 6 +940 points this round…"). Places are
  read as words. With motion allowed, first place gets 28 pieces of confetti and a trophy pop; with reduced motion on,
  nothing moves. Results fit at 200%.
- **STAAR view.** Tools are a named toolbar; the "not answered" warning is a real alert dialog that holds focus,
  closes on Escape and gives focus back; at 200% the bars fold into "Tools" and leave 236 of 384 px. The choices with
  a light background pass in the light theme for the question's own text.
- **New teacher view.** 86 of 93 readings (31 screens; light, dark and 200%). No failing text found, no
  sideways page scroll, nothing cut. Focus rings on Home at 3:1 or better in both themes; at 200% none of Home's 39 stops is hidden.
  Three lines on Setup's Math Tools sit on a gradient and were not decided here.

# Third part, 22 December 2026, 12:21 UTC: the STAAR view in every colour choice

Driven in the real app, each choice picked in System Settings, in both themes: a typed answer (empty, typed, marked
wrong, marked right), three graph questions, the review page, and the dialogs. 120 page readings and 40 of marked answers.

## Contrast as the product is today

Ratios against what each thing is drawn on. **Bold is under 3:1**; words need 4.5:1, the rest 3:1. "Lowest words" is
the typed-answer page before marking, with the scroll arrow (3.36:1 everywhere) left out.

| Theme | Choice | Background | Typed | Placeholder | Caret | Focus ring | Box edge | Lowest words on the page | Graph axis | Line and points |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| light | Default | `#ffffff` | 16.1 | 4.83 | 4.51 | **1.62** | 4.51 | 4.5 or more | 4.5 | 7.03 |
| light | Black on White | `#ffffff` | 16.1 | 4.83 | 4.51 | **1.62** | 4.51 | 4.5 or more | 4.5 | 7.03 |
| light | Gray on Green | `#ccffcc` | 14.37 | 4.31 | 4.02 | **1.57** | 4.02 | 4.5 or more | 4.02 | 6.28 |
| light | Light Blue | `#c6e2f5` | 11.96 | 3.59 | 3.35 | **1.49** | 3.35 | 4.26 | 3.34 | 5.22 |
| light | Light Magenta | `#f7cff0` | 11.61 | 3.49 | 3.25 | **1.51** | 3.25 | 4.14 | 3.24 | 5.07 |
| light | Light Yellow | `#ffffcc` | 15.66 | 4.7 | 4.38 | **1.62** | 4.38 | 4.5 or more | 4.38 | 6.84 |
| light | Red on White | `#ffffff` | 16.1 | 4.83 | 4.51 | **1.62** | 4.51 | 4.5 or more | 4.5 | 7.03 |
| light | White on Black | `#000000` | **1.3** | 4.34 | 4.66 | **1.44** | 4.66 | **1** | 4.67 | **2.99** |
| light | White on Red | `#8b0000` | **1.61** | **2.07** | **2.22** | **1.07** | **2.22** | **1** | **2.22** | **1.42** |
| light | Yellow on Blue | `#000080` | **1.01** | 3.31 | 3.55 | **1.42** | 3.55 | **1.06** | 3.56 | **2.28** |
| dark | Default | `#1b1e25` | 13.51 | 6.73 | 8.57 | **2.36** | **1.6** | 4.03 | 3.71 | **2.37** |
| dark | Black on White | `#ffffff` | 13.51 | 6.73 | 8.57 | **1.2** | 21 | **1.26** | 4.5 | 7.03 |
| dark | Gray on Green | `#ccffcc` | 13.51 | 6.73 | 8.57 | **1.16** | 10.15 | **1.3** | 4.02 | 6.28 |
| dark | Light Blue | `#c6e2f5` | 13.51 | 6.73 | 8.57 | **1.09** | 15.6 | **1.26** | 3.34 | 5.22 |
| dark | Light Magenta | `#f7cff0` | 13.51 | 6.73 | 8.57 | **1.08** | 15.14 | **1.24** | 3.24 | 5.07 |
| dark | Light Yellow | `#ffffcc` | 13.51 | 6.73 | 8.57 | **1.19** | 20.43 | **1.26** | 4.38 | 6.84 |
| dark | Red on White | `#ffffff` | 13.51 | 6.73 | 8.57 | **1.2** | 7.38 | **1.72** | 4.5 | 7.03 |
| dark | White on Black | `#000000` | 13.51 | 6.73 | 8.57 | **2.19** | 21 | **2.39** | 4.67 | **2.99** |
| dark | White on Red | `#8b0000` | 13.51 | 6.73 | 8.57 | **1.57** | 10.01 | **1.38** | **2.22** | **1.42** |
| dark | Yellow on Blue | `#000080` | 13.51 | 6.73 | 8.57 | **2.01** | 14.91 | **1.07** | 3.56 | **2.28** |

In the dark theme the box keeps its dark surface (`#242832`) in every choice, which is why its text reads the same in
all nine: readable, but not the choice the student made.

| State or place | Light theme | Dark theme |
| --- | --- | --- |
| Answer marked wrong, the typed text | 15.35 in every choice (dark on a pale tint) | 13.51 |
| Answer marked right (dimmed by the product) | 6.21 | 7.72 |
| "Not quite. You have 2 tries left." | 4.05 in every choice, Default included (F29) | 4.5 or more |
| Labels in a box marked wrong ("Write a single number") | **1.02 to 1.05** in the three dark choices | **1.24 to 2.29** in the six light ones |
| System Settings, the warning, Help, the question menu, the Items strip | **1 to 1.07** in the three dark choices | **1.26 to 2** in the six light ones |
| Review page (question numbers; on Yellow on Blue "Submit Test" too) | **1 to 1.07** in the three dark choices | **1.26 to 2** in the six light ones |
| Graph questions, words | as "lowest words"; the axis's "0" is the axis's magenta, 2.22 on White on Red | the same |
| Selected state (the pressed "Hide constraint" buttons) on White on Red | an edge of 10:1, no fill | not read |

## New findings

| # | Severity | WCAG 2.1 | How it is known | Who is affected | Smallest fix |
| --- | --- | --- | --- | --- | --- |
| F27 | **BLOCKER** for these students | 1.4.3 | **SHOWN.** Light theme, White on Black or White on Red: System Settings, the "You have not answered…" warning, Help, the question menu and the Items strip are white words on white, **1:1**; Yellow on Blue is **1.07:1**. In System Settings only the colour samples and round buttons can be seen. In the dark theme the six light choices fail the other way round, 1.26 to 2:1. Screenshot: `review-accessibility/f27-staar-system-settings-white-on-black.png` | Students who need the colours: they cannot read the warning before leaving a question unanswered, or the names of the choices that would take them back | The labels patch below |
| F28 | SERIOUS | 1.4.11 | **SHOWN.** The student's line and points are `#1e6264` in every choice: **1.42:1** on White on Red, 2.28:1 on Yellow on Blue, 2.99:1 on White on Black, and 2.37:1 in the dark theme's **Default**. The axes, `#e41674`, are 2.22:1 on White on Red | Low-vision students reading their own graph | Draw line and points in the choice's text colour there, and a lighter teal in the dark Default. No patch: the test's magenta and teal were chosen on purpose, so it is the owner's call |
| F29 | MINOR, but everywhere | 1.4.3 | **SHOWN**, on an ordinary lesson too. "Not quite. You have 2 tries left." and "Focus on: …" are `#d93025` on `#fce8e6`, 16 px bold, **4.05:1** in the light theme (6.32:1 in the dark). `QuestionEngine.jsx:3625` | Low-vision students, on a very common message | Use `--mm-error-text` (`#a50e0e`) for those words |

## Two patches, neither applied

**Both change what a student sees, both need the owner's yes, and neither has it yet.** Both are ledger box **a**
(owner-approved visible change); the first was first filed as box d, a fix, which was wrong to rely on.

Cut again 22 December 2026, 12:34 UTC against main `0bf98dfbd146714b244d99870e03b50a7e7a0ad4`; the second goes on top of the
first. Run again there: both platform and both browser tests, the ledger and lint, all exit 0; without the change, 2 of the
first patch's 3 platform tests fail. The build comparison, budget and long test lists below were run at
`89f122214128a06d3b49b8eff931e8a13355f97d`; between the two, `src/` is the same and only `functions/accountsFunctions.js`,
its test and its ledger entry differ.

**1. `slice-patches/STAAR-COLOUR-CHOICES-INPUT-CONTRAST.patch` (F21).** One hunk in `StaarShell.css`: six tokens, not
the two I first proposed. **The two alone must not ship.** They fail 25 of the test's 90 readings, where today's code
fails 10. A marked answer in the three dark choices would fall from 15.35:1 (wrong) and 6.21:1 (right) to between
**1.02 and 1.05:1**, and the dark theme's caret from 8.57:1 to 1.24:1.

| Lowest over the nine choices, both themes | Today | Two tokens | The patch |
| --- | --- | --- | --- |
| Typed answer | 1.01 | 7.38 | 7.38 |
| Placeholder | 2.07 | 1.58 | 7.38 |
| Caret | 2.22 | 1.24 | 7.38 |
| Marked wrong | 13.51 | 1.02 | 7.38 |
| Marked right | 6.21 | 1.03 | 4.6 |

**2. `slice-patches/STAAR-COLOUR-CHOICES-LABELS-AND-DIALOGS.patch` (F22, F27).** Other tokens, so a file of its own.
It gives the dialogs, menus, notices, labels and messages the choice's two colours. It changes how those choices look,
so its ledger row is box **a** and it waits for the owner. The bars at the top keep the theme's colours.

| Gate | Patch 1 | Patches 1 and 2 |
| --- | --- | --- |
| Platform test, without / with | 2 of 3 fail / pass; also red with any one of the six tokens removed | 2 of 2 fail / pass |
| Browser test, without / with | exit 1 (10 of 90) / exit 0 | exit 1 (68 places) / exit 0 (1,674 words) |
| `node scripts/switch-ledger.mjs` | **exit 1 without a row, exit 0 with it**: a CSS-only change under `src/` does need one. Box a | exit 0 |
| `npm run lint` | exit 0 | exit 0 |
| `npm run build` | exit 0 with a fixed stamp (`vite build`) | exit 0 |
| First-load budget | exit 0 | exit 0 |
| Related platform tests | 1,600 pass, 0 fail | 385 pass, 0 fail (a shorter list) |
| Full `npm run test:platform` | not run on patch 1 alone | At `89f122214`, before the line was taken out: shards 1 to 3 exit 0; **shard 4 exit 1, one test of 5,566**: `testsAffected.test.mjs` reads past pull requests, and this clone held too few of them. Untouched main failed it here the same way. With more history fetched, that file passes on main and on the patches (exit 0); the shard was not run again. The sixth part has the run on all four |

**Built files.** 783 files, built before and after with the same fixed time and commit. With the fingerprints in file
names masked, **781 are byte for byte the same**. The other two are `assets/StaarSection-*.css` (20,142 bytes; 20,340
with patch 1) and the manifest, whose entries are the same in another order. No STAAR file is on a first-load path.
First-load files do get new names, because a file's name follows the names it refers to; their code does not change.

The browser tests are run by hand, not in CI. Adding them there touches `.github/`, which this lane may not edit.

## Not covered in this part

The calculators, reference sheet body, Line Reader and Work View in each choice; the "Submit Test" confirmation;
choice (radio) questions; phones (fourth part).

# Fourth part: phones (22 December 2026, 12:31 UTC)

Chromium imitating a touch phone, 390 by 844 upright and 844 by 390 sideways, light theme, product code as at main
`89f122214128a06d3b49b8eff931e8a13355f97d`. No real phone, no
Safari, and no on-screen system keyboard, which would cover part of the page while a student types.

**Upright, the student screens hold up.** All eight student scenes and the teacher's Home, gradebook and Pre-Flight fit
the width; no target is under 24 by 24 without room around it on the student scenes; wrong PIN, wrong lesson answer and
wrong Path answer each showed their message on screen. **Sideways is where things get lost**, for the reason F4 and
F6 give: the height.

| Tried by touch | Upright | Sideways |
| --- | --- | --- |
| Wrong PIN, with a message of the usual length | On screen (y 242 to 288) | **Off screen** (y -241 to -194): F4 reaches phones |
| Wrong answer in a lesson | "Not quite…" fully shown | First lines shown, the rest below the edge |
| Wrong answer on My Math Path | Fully shown | Fully shown (F3 needs other scroll positions; none was searched for here) |
| Exit ticket notice while already in the exit ticket (F9) | **Covers the row of buttons and most of the countdown** (y 47 to 163) | Covers part of the countdown and the pane's top (x 406 to 826, y 101 to 217) |
| Lesson: height left for work | about 340 of 844 px | about 165 of 390 px (F6) |
| STAAR view, tools and settings | Behind "Tools"; settings fit; References is a sheet that scrolls to its end | Settings scroll to Close; **References does not reach its end** (F30) |

## New findings

| # | Severity | WCAG 2.1 | How it is known | Who is affected | Smallest fix |
| --- | --- | --- | --- | --- | --- |
| F30 | SERIOUS | 2.1.1 (the only way round is to drag; 2.5.7 in 2.2) | **SHOWN**, and on laptops too. The STAAR view's References window starts 110 px down and is up to 604 px tall, so it ends at y 714 whatever the window's height. In a 1366 by 633 window it runs **81 px** off the bottom: scrolled to its end, the denominator of "Axis of symmetry" is still cut, and the source line is never seen. Sideways phone: 86 px. Dragging the title bar brings it back; no key moves it. At 1366 by 768 nothing is cut. Picture: `review-accessibility/f30-staar-references-1366x633.png` (633 px is an assumed Chromebook height; any window under 714 px is affected) | Anyone in a short window; keyboard-only and switch users have no way round | `StaarShell.css`, `.staar-floating:not(.is-sheet)`: `height: min(604px, calc(100dvh - 118px))`. Patch below |
| F31 | MINOR | none failed | **SHOWN**, STAAR view sideways only. While scrolling, "Open Work View" (z-index 50) and the answer keypad (24) are drawn over the sticky question header (5), hiding its line and name. Not at 1366 by 768 or 1366 by 633 | Students on a sideways phone | Raise the header above them, or keep them inside their pane |

Also seen, not counted: sideways, a lesson's "More" button shows as "Mo…" (its spoken name is whole).

## A patch for F30, not applied

`slice-patches/STAAR-REFERENCES-WINDOW-FITS.patch`, cut 22 December 2026, 12:42 UTC on main `0bf98dfbd146714b244d99870e03b50a7e7a0ad4`,
where it applied alone; since cut again to go on after the colour patches (Delivery). One declaration in `StaarShell.css`; ledger box **d (a fix)**. From 722 px of window height up,
and on the phone sheet, nothing changes.

| Gate | Result |
| --- | --- |
| Browser test, keyboard only, 1366 wide by 560, 633, 768 and 900 | exit 1 without (6 misses, at 560 and 633) / exit 0 with |
| Platform test, every height from 560 to 1600 | exit 1 without / exit 0 with |
| Ledger | exit 1 without a row / exit 0 with it |
| Lint; build; first-load budget | exit 0 each |
| Existing STAAR journeys (`staarModeJourneys.mjs`) | exit 0 |
| Built files, fingerprints masked | 781 of 783 the same; the STAAR stylesheet and the manifest (same entries, other order) differ. No first-load file's content |
| Full `npm run test:platform` | exit 0 on all four shards |

**Keyboard.** Tab reaches the text and End reaches its end in Chromium with this rule alone, because Chromium lets Tab
stop on a scrolling box. Safari may not; that would take `tabIndex={0}` and a name on the box in `StaarShell.jsx`. Not
in the patch, not tested. The formulas are drawn as they scroll into view, so End may need pressing more than once.

**With the colour patches:** no line of code collides, and the ledger row is folded in (Delivery).

**Against the conformance report:** 1.3.4 Orientation is **supported as claimed**: every scene worked both ways round.
2.5.8 Target Size is **supported as claimed** on the student scenes and one STAAR question; the teacher screens' own
targets were not measured again. 1.4.10 stays as claimed. 2.1.1 (student) says "Partially Supports", so F30 is an
addition to it, not a contradiction. The STAAR view is not one of the scenes the report's sweep names.

**Not covered on phones:** a real device; the system keyboard; Safari; VoiceOver and TalkBack; the dark theme;
drawing on graphs by touch; pinch zoom; Live Challenge results; the new teacher view.

# Fifth part: the STAAR parts not read before, in every colour choice (22 December 2026, 12:55 UTC)

Read at 1366 by 768 in both themes, as the product is today and again with both colour patches on. The lowest contrast
is given; "dark choices" are White on Black, White on Red and Yellow on Blue, the other six are the light choices. In the
light theme the light choices pass everywhere here except in Work View; the dark choices fail. In the dark theme it is the other way round.

| Part | Today | With both patches |
| --- | --- | --- |
| Keypad calculator: the number it shows | light theme, dark choices: **1.01 to 1.61** (F21's cause) | passes |
| Keypad calculator: its Close "✕" | **1 to 2.1** (either mismatch) | **the same** (F34) |
| Graphing calculator: numbers on its axes | **1.05 to 2.01**, light theme; **1.01 to 1.38**, dark theme (F32) | **the same** |
| "Choose a Calculator": its title | 1.07 to 2.39 in the dark choices; 3.66 in the dark theme's Default | **the same** (F34) |
| Line Reader: its bar and buttons | pass | pass |
| Submit Test confirmation, all its words | **1 to 1.07**, light theme; **1.3 to 2**, dark theme (F27's cause) | passes, light theme; dark theme not read |
| Work View: labels and buttons | 1.28 to 4.38, light theme; 1.24 to 1.72, dark theme (F22's cause) | "Task", "Help", "Language tools": **2.22 to 4.38**, light theme; **1.52 to 2.11**, dark theme (F34) |
| Choose-two question: labels and buttons | 1.28 to 2.68, light theme | passes, light theme |
| Choose-two question, dark theme: "Select TWO correct answers", and the tick | words **1.13** in four choices, 1.63 on Gray on Green, 2.52 on Red on White; tick **1.13** on Light Yellow (F33) | **the same** |

| # | Severity | WCAG 2.1 | How it is known | Who is affected | Smallest fix |
| --- | --- | --- | --- | --- | --- |
| F32 | MINOR (first called SERIOUS; corrected in the sixth part) | 1.4.3 | **SHOWN**, but only when the choice is changed **while the calculator is open**: its axis numbers stay in the old colour, so the graph has no readable scale. Opened after the choice, it is right | Students using a colour choice who graph on the calculator | Give the axis numbers the choice's text colour, as the graph questions' labels already get |
| F33 | **BLOCKER** for these students | 1.4.11, 1.4.3 | **SHOWN**, dark theme with a light choice. In a "Select TWO" question every box is near-black (`#111318`) and a tick is black on it, **1.13:1** at its widest (measured on Light Yellow). A student cannot see which answers they ticked, nor read how many to choose. "w = 11" is ticked in the picture: `review-accessibility/f33-staar-ticked-box-light-yellow-dark-theme.png` | Students on the dark theme with a light colour choice | `ResponseFormats.css` takes its own `--rf-*` colours from the theme; in a colour choice they should come from the choice |
| F34 | SERIOUS | 1.4.3 | **SHOWN.** What the second patch leaves: the keypad calculator's Close, the chooser's title, and Work View's "Task", "Help" and "Language tools" | The same students | The same two colours there |
| F35 | MINOR | 1.4.3 | **SHOWN**, no colour choice needed. Dark theme: "Yes, submit" on the Submit Test confirmation, 4.03:1; "Choose a Calculator", 3.66:1. Light theme: the keypad's "C", 4.05:1 (F29's colours) | Low-vision students | The matching text tokens |

**What this means for the two patches.** They are still worth having: they fix the number on the keypad, the Submit Test
confirmation and most labels. They do **not** finish the colour choices; the third patch does (sixth part).

Read on a stand-in question for "Select TWO", put into the harness's STAAR lesson. **Not read:** single-choice, dropdown, tile and table questions; an expression typed
into the graphing calculator; the Notepad and drawing tools' own controls; phones in a colour choice.

# Sixth part: the colour choices, finished (22 December 2026, 13:36 UTC)

`slice-patches/STAAR-COLOUR-CHOICES-COMPLETE.patch` goes on top of the other two colour patches, on main
`0bf98dfbd146714b244d99870e03b50a7e7a0ad4`. **Ledger box a: it needs the owner's yes and does not have it yet.** Not applied.

**The test.** `tests/browser/staarColourChoicesComplete.mjs` picks each of the ten choices in System Settings, in both themes,
and reads 37 surfaces: every visible word, icon, box edge, focus ring, caret, tick, round button and graph part. It prints a table and
every failing pair, and is run by hand (about five minutes).

| | Pairs measured | Failing | Left for the owner | Exit |
| --- | --- | --- | --- | --- |
| Main | 22,960 | **3,530** | 31 | 1 |
| The three colour patches | 22,960 | **0** | 31 | 0 |

The table for main: `review-accessibility/colour-choices-on-main.md`.

**What it changes**, on the STAAR screen only:

- F33: a ticked box is filled and has a tick, an empty one is an outline, in every choice and theme: shape, not colour alone.
- F34, and more of the same that the test found: focus rings, box edges, drop-downs, tiles and tables in every choice. A
  ring on a window's title bar was 1:1 in most choices.
- F32: a choice picked with the calculator open reaches its graph, and nothing the student typed is lost.
- F35, **in Default too**: darker red for "Not quite" and the keypad's C, a lighter teal in the dark theme, grey edges on the boxes a
  student types in, and the graph's 0 no longer magenta. On ordinary lessons F2 and F29 are as they were.

The owner's sheet, with pictures: `review-accessibility/owner-sheet.md`.

**Left, for the owner**, named in the test with the reasons. It fails if one of them stops failing, so the list stays true.

| # | What | Lowest | The decision |
| --- | --- | --- | --- |
| F28 | A graph's teal line and points and its magenta axes | 1.42:1 | They copy the released STAAR test's light page. Readable on a dark page, or the same teal everywhere? A system's second line, purple, fails there too (1.24 to 2.61:1, worked out, not drawn by the test) |
| F36 (new, MINOR) | In Default, a tile already placed is faded to 35%, its focus ring too | 1.62:1 | The notes on the released test say a used tile fades, not by how much: **the 35% is ours**. I first said it was copied. In a colour choice the patch gives it a dashed edge instead |

**Corrections to what I said before.** F32 was overstated: I had changed the choice with the calculator open and did not say so. And
the second patch, as first published, **failed `npm run audit:theme-colors`** over one redundant line; I had not run that
check. The line is gone and the check passes on all four patches.

## All four patches together

The two earlier colour patches, this one, and F30's, on `0bf98dfbd`. F30's ledger row was added by hand for this run; the patch now carries it (Delivery).

| Gate | Result |
| --- | --- |
| Ledger; lint; `audit:theme-colors`; build; first-load budget | exit 0 each |
| The four hand-run browser tests; the existing STAAR journeys | exit 0 each; the complete test, as it was then, measured 22,362 pairs, 0 failing, 25 left |
| Built files, fingerprints masked | 779 of 783 the same. The STAAR stylesheet, the graphing calculator's script and stylesheet, and the manifest differ. The three first-load totals are unchanged |
| Full `npm run test:platform` | exit 0 on all four shards (Delivery) |

**Not an accessibility finding, for another lane.** On main, close the graphing calculator and open it again: the equation is
still in its row but its line is not drawn until the row is edited. Seen on the STAAR screen; not tried elsewhere.

**Not covered:** phones in a colour choice; an unusual window size; the tile and table questions after marking; graph lines other than the
calculator's first colour.

# Seventh part: two supports that do not do what they say (22 December 2026, 16:13 UTC)

Main `53cb8403cfd7`. In-memory harness, made-up students. "Larger text" was ticked on the teacher's support profile editor, and "Inclusion / support status" by itself in a second run.
Shared by the current and new student views unless their code differs: the question runtime is the same.

| # | Severity | WCAG 2.1 | How it is known | Who is affected | Smallest fix |
| --- | --- | --- | --- | --- | --- |
| F37 | SERIOUS | none by itself (browser zoom still works, 1.4.4) | **SHOWN.** "Larger text" does not enlarge the question. Classwork, practice, Warm-Up, exit ticket, STAAR view: task 17 px without and with it, answer box 24 and 24, Submit 16 and 16, choices 16 and 16. The toolbar goes 13.3 to 25.9 px (two 120% wrappers nest). Secure test: nothing changes. My Math Path: the card's base goes 18 to 21.24 px and no word changes. **The support evidence report still says "Larger text — provided", "Recorded by MathMaster"** for the assignment. At 125% in a 1366 by 633 window the bigger toolbar covers 30% of the exit ticket's answer box as it opens; without the support it covers none. Picture: `review-accessibility/f37-larger-text-off-above-on-below.png` (off above, on below) | Students whose plan has larger text, and every student marked inclusion; teachers who rely on the report | Scale `--mm-px` itself on the wrapper (`App.css:353`; `PathSupportBar.jsx:42` for My Math Path), once and not nested, and give the secure test the same wrapper. A guess at the fix, not tried |
| F38 | SERIOUS | 1.4.3 | **SHOWN**, light theme. **Corrected: the letters are F49 and do not come from this support; the rest stands.** My Math Path with "High contrast": the card is painted black and its inherited text white, but its inner boxes stay white. The letters **A, B, C, D on the choices are white on white, 1:1**; the label above the answer is `#3c4043` on black, 2.01:1; "Language tools" 3.47:1. The dark theme has none of these. The supports were given to the page as the server names them, not through the teacher's editor. Picture: `review-accessibility/f38-path-high-contrast-letters-gone.png` | Students whose plan has high contrast, and every student marked inclusion, on My Math Path | Set the colour tokens inside the card, not `background` and `color` alone (`PathSupportBar.jsx:49-53`) |

**F37, the method and the numbers.** As the teacher: Students, Dunn Harper, support profile, tick "Larger text" ("Applied automatically", "Applies to: All activities, Warm-Up,
Classwork, Practice, DOL, Quiz, Test"), save. Then as that student, each question's own address, before and after, at 1366 by 768. Computed font size in px of every visible word;
nothing scrolled by the script. Inclusion alone was repeated on the Warm-Up, classwork and practice: the same sizes.

| Page | Task | Answer box or choices | Submit | Toolbar | Also grew |
| --- | --- | --- | --- | --- | --- |
| Classwork, a fraction | 17, 17 | 24, 24 | 16, 16 | 13.3, 25.9 | the box's label 18, 25.9 |
| Classwork, four choices | 17, 17 | 16, 16 | 16, 16 | 13.3, 25.9 | the prompt line above the choices 18, 25.9 |
| Practice, an ordered pair | 17, 17 | 24, 24 | 16, 16 | 13.3, 25.9 | |
| Exit ticket | 17, 17 | 24, 24 | 16, 16 | 13.3, 25.9 | |
| Warm-Up, already completed | 17, 17 | 24, 24 | not shown | 13.3, 25.9 | the button to Classwork 14, 25.9 |
| STAAR view | 17, 17 | 24, 24 | 16, 16 | 13.3, 20.4 | the box's label 17, 20.4 |
| My Math Path | 17, 17 | 24, 24; choices 16, 16 | 16, 16 | none | nothing |
| Secure test | 27, 27 | 17, 17 | 13.3, 13.3 (its buttons) | none | nothing |

Cause: `App.css:353` sets 120% on a wrapper; only words with no size of their own, or a size in em, follow it, and the question's are written against `--mm-px`, which comes from the
page root. The toolbar grows more because two such wrappers nest (21.6, then 25.92 px). The secure test has neither. **Browser zoom still enlarges everything compared**: at 200% the task
is 32 px and the box 48; with the browser's text size at 200% every word matched grew at least 1.9 times.

Limits: the secure test is the repository's stand-in page with one question, given the profile with supports confirmed in a scratch copy; Read aloud, in the same profile, did appear there. On My Math
Path the support was given to the page as the server names it. Zoom was imitated by window size.

Not checked: high contrast elsewhere; Live Challenge; phones; other question types.

# Eighth part: what a visiting coordinator or teacher meets first (22 December 2026, 16:22 UTC)

Main `53cb8403cfd7`, in the in-memory harness: sign-in, then the **new teacher view**, every place and tab in it (Home, Class, Grading, TEAMS, Families, Students,
Plan, Setup). Keyboard only; contrast in light and dark; the browser's text size at 200%; and the accessibility tree of Home and of building a lesson, in
order. No screen reader was run. Everything below is **new view** unless it says otherwise.

**It holds up well.** In both themes no text falls under its floor. Every Tab stop has a name, is in view, and has a ring of 3:1 or better (the walk stops at
130 on Pacing). At 200% text nothing scrolls sideways and only Home cuts anything. Home reads in a sensible order: places, class picker, title, today's
classes, the class in session, daily jobs, what needs you.

| # | Severity | WCAG 2.1 | How it is known | Who is affected | Smallest fix |
| --- | --- | --- | --- | --- | --- |
| F39 | MINOR (first called SERIOUS; corrected) | 2.4.3 | **SHOWN, corrected.** Plan, Library, "Assign to class", in both views: the page changes tab and scrolls to a form in the lesson's card. Focus is on `body`, with no ring, but **the next Tab goes to that card**, not to the top of the page as I first wrote; the notice "Choose the class and dates" is announced politely. The form can be filled in and Save Dates pressed by keyboard alone (the harness's lesson then fails Pre-Flight for want of standards, so the assigning itself was not seen). In the new view the notice covers most of one class box, Algebra I — Period 5; in the classic view none. **With one class picked first, the form is not drawn at all**: another lane's `assign-to-class-dead-end.patch` mends that, and changes nothing about focus. Picture: `review-accessibility/f39-assign-to-class.png` | Keyboard and screen-reader teachers; anyone assigning to that class | `assignmentsTabView.jsx`: `autoFocus` on the "Regular due" box. Tried on top of that patch: focus lands there in both views, from the Library and from "Dates & Classes". The notice's cover is not in that file |
| F40 | MINOR | 1.3.1, 2.4.6 | **SHOWN.** Create and Assign: steps 1 and 4 are headings, steps 2 and 3 are bold text, so a screen reader's heading list jumps from 1 to 4. Six number boxes are all named "Questions" and six lists "Student version", with nothing tying them to Warm-Up, Classwork and so on. Shared with the classic view | Screen-reader teachers | Make 2 and 3 headings; put each section in a named group |
| F41 | MINOR | 3.3.1, 3.3.3 | **SHOWN.** "Build Assignment in MathMaster" with nothing filled in: a notice in the corner says "Describe the lesson/topic before **copying** the AI build request" (another button's words). The empty box is not marked, focus stays on the button and the box is off screen above. The notice is announced, and it stays after the mistake is mended. Picture: `review-accessibility/f41-build-with-nothing-filled-in.png`. Shared with the classic view (`assignmentCreatorPlan.js:125`) | Every teacher who misses the box | Go to the box, mark it, say it beside it |
| F42 | MINOR | 2.4.6 | **SHOWN.** Home, the lesson controls: buttons named only "Close", "Details", "Open now", "Open today" and "+1 attempt" repeat for each lesson (four "Details", four "+1 attempt"). A list of buttons does not say which lesson, or that "Close" closes the Warm-Up. "Close Classwork" beside it does say | Screen-reader and voice-control teachers | Add the section and lesson to each name |
| F43 | MINOR | 1.4.4 | **SHOWN.** Home at 200% text: today's classes are cut to "Algebra II — Perio…" and "Algebra II Lab — P…", so two classes meeting now are told apart by half a name. The conformance report says nothing is cut in the new view | Low-vision teachers | Let the name wrap |

**Seen again, still true here.** F23: the first visit to a place drops focus to `body` with nothing announced. That is 6 of the 8 places and 2 of Plan's 4 tabs; the second visit is
right, and **a visitor's visits are all first visits**. **Corrected:** the next Tab carries on from the button that was pressed, so nobody starts again from the top. What is lost is the ring and any word
to a screen reader. I had not pressed Tab after it, and called it SERIOUS; it is MINOR. F7 was checked again for the same mistake: after "Details" the next Tab is right ("Back to class list"), but
after "Back" it lands above the table, not at the student's row, so F7 stands for that half. F2: the edges of boxes and lists are 1.3 to 1.8:1 on every screen here with a form. F4: the wrong-PIN message is above the screen at
200% zoom. F14: "Use email and password instead" loses focus.

**Not covered:** a lesson built by the AI, or pasted or uploaded, and its review on the new view (the harness has no AI; Pre-Flight itself was read in the first part); the
teacher's wrong-password message (the harness accepts any); reading order beyond Home and Create and Assign; phones; the new student view (now in the ninth part).

# Ninth part: the new student view, a first Live Challenge, grades and reports (22 December 2026, 16:49 UTC)

Main `53cb8403cfd7`, emulated data, Chromium, no screen reader.

**The new student view** was opened behind its switch and compared with the current view where a fault showed: the rail, Home, Assignments, Grades, My Path, Rewards, Tests,
a fraction question with its hint, scratchpad, calculator, More, Overview, Show progress and Work View, a wrong and a right answer, and a result page.

**It holds up well.** No text falls under its floor in light or dark except what is already listed (F29, F35). Every Tab stop on every place has a name and is in view.
Choosing a place on the rail with Enter **moves focus to the new page's heading, changes the page title and marks the place**, on the first visit too: better than the new teacher view (F23).
Wrong and right answers are announced, and focus stays on Submit or goes to "Next question". Scratchpad, Calculator and More give focus back when closed with Esc. A half-written
answer survives "Show progress". Two known points from another lane are not repeated here (the open rail in a secure Test; two navigations on Home).

**A first Live Challenge** (teacher: set-up, lobby, round, projector, round results, game over; student: lobby, round), **grades and reports** (gradebook, grade export with its review
and district IDs, a student's six detail tabs, analytics; in the new teacher view every tab of Grading, TEAMS and Families), and **Student Access and Administration** (its
Classes tab holds "Student privacy on assignments"): no text fails, every Tab stop is named and in view, nothing scrolls sideways at 200% text. Box edges are F2 throughout.

**Help, district and privacy pages: there are none to test in the product.** I searched `src/` and the repository's HTML pages. Help is the student's Hint and "Ask my teacher", and "How this works" on
the teacher's screens; district is the ID editor; the privacy texts are drafts under `docs/commercial/`. If a visitor will be shown such pages elsewhere, someone must say where.

| # | Severity | WCAG 2.1 | How it is known | Who is affected | Smallest fix |
| --- | --- | --- | --- | --- | --- |
| F44 | MINOR, new view | 2.4.1 | **SHOWN.** "Skip to main content" is the seventh Tab stop, after the six places on the rail, so it skips only "Log Out". On a lesson the student passes the whole rail on every page load. Landmarks and headings are there for a screen reader; a keyboard-only student has no such way round. **The conformance report draft must change, or the view.** `docs/accessibility/accessibility-conformance-report-draft.md`, line 82, row 2.4.1 Bypass Blocks (Supports, Supports), says: "Every signed-in screen starts with a "Skip to main content" link that works, and has one main landmark (99 of 99 whole pages read)." In the new student view the link works but the screen does not start with it | Keyboard-only students | Put the skip link before the rail in the page |
| F45 | MINOR | 1.4.10, 2.4.7 | **SHOWN.** The question bar does not wrap in a short, narrow window. "Show progress" ends 28 px past a 683 px window (**200% zoom, new view only**: the rail takes the room; the current view fits). At 250% zoom **both views** cut it by half; at 300% it is wholly off the page and "Overview" is cut. The page does not scroll sideways and Tab does not bring it in, so focus goes off the screen. The question chooser, Previous and Next stay. At 200% in the new view, "Open Work View" covers the end of "Your answer", and the rail's last place, Tests, is cut through its name because the rail does not scroll | Students who zoom | Let the bar wrap, as it does with progress showing; let the rail scroll |
| F46 | MINOR | 1.4.4, 1.4.10 | **SHOWN.** Projector during a round, browser text at 200%: the question is cut after its first line and the clock and standings are out of sight, in a 250 px strip that holds 993 px and must be scrolled. The strip is not a Tab stop itself. At 150% the question and clock fit | A class whose teacher enlarges text, as they watch the screen | Shorten the lower bar's sentence at large text, and keep the clock with the question |
| F47 | MINOR | 1.4.11 | **SHOWN.** Student pages, light theme: the focus ring on "Log Out" is `#1a73e8` on the navy bar `#17365d`, **2.71:1**. Dark passes. In both student views. Administration's two view buttons measure 2.32:1 against the black bar, but the ring stands beside a white button there and is easy to see, so I do not count them | Low-vision keyboard students | The light ring colour on the navy bar |
| F48 | MINOR | 2.4.6 | **SHOWN.** TEAMS, Sync: "Send now", "Save sections", "Details and TEAMS sections" and the box "TEAMS section(s)" repeat for each class with no class in the name. Sending one class's grades and another's sound the same. Same kind as F16, F18, F42. New teacher view | Screen-reader and voice-control teachers | Add the class to each name |

**Smaller, both student views:** opening Hint announces nothing and the next Tab goes to "Read", though the hint panel is above; the button does say it is expanded. After "Show a hint" focus goes to
the hint, which is right, and the line under it is announced twice.

**Not covered:** other question types in the new student view; its large-text and high-contrast supports; phones in it (above 200% zoom it turns into a bar at the bottom with four places, the
other two under More on Home); a full Live Challenge pressed through from Create Lobby (each stage was staged in the harness's store, so what is said between stages was not judged); whether
a sync, a notice or an export succeeds and how that is announced; four Setup tabs, where the scene script stopped after a reload (the eighth part read them). At 200% text the bars on a question leave about 230 of 768 px; I did not compare that with the current view.

# Tenth part: supports and more question types in the new student view; a whole Live Challenge (22 December 2026, 17:11 UTC)

Main `53cb8403cfd7`, Chromium, made-up students, no screen reader. The supports were ticked on the teacher's support profile editor, one at a time (on My Math Path they were given to the page as the
server names them). The Live Challenge ran from "Create Lobby" to the podium with the repository's own `liveChallengeShellQa.mjs`, scenario `classic`: the real console, projector and student
screens, the real server code, the local emulator. A scratch copy wrote down every announcement and every move of focus. That script ended with exit 1 on four checks, all the same: fonts refused
(403) because my scratch copy links to `node_modules` elsewhere. Every other check of the game passed.

| # | Severity | WCAG 2.1 | How it is known | Who is affected | Smallest fix |
| --- | --- | --- | --- | --- | --- |
| F49 | SERIOUS, both views | 1.4.3 | **SHOWN.** My Math Path, multiple choice, **light theme, no support on**: the letters A, B, C, D stand in empty-looking circles, `#ffffff` on `#ffffff`, **1:1**. The circle turns blue, and its letter shows, only on the choice already picked. The dark theme is fine. The letter has been white since the file's first version (20 August); I first blamed High contrast (F38). The choices can still be read and picked, and a screen reader is not told the letters. Picture: `review-accessibility/f49-path-choice-letters-invisible.png` | Every student on a Path choice question, whenever anyone says "look at B" | `PathResponseFields.jsx:154`: white only when picked, otherwise `var(--mm-text-strong)`. Not tried |
| F50 | SERIOUS, both views | none by itself (the words stay readable) | **SHOWN.** "High contrast" in the **dark theme** makes the edges of buttons weaker, not stronger. Previous, Next, Overview, Show progress, Vocabulary, Read aloud, Calculator, Hint, Hide grade and See results go from 1.46 to 1.6:1 down to **1.26:1**; the two math keys go from a visible blue edge to 1.29:1. In the light theme the support does what it says. Picture: `review-accessibility/f50-high-contrast-dark-black-edges.png` | Students whose plan has high contrast, and every student marked inclusion, in the dark theme | `App.css`, `.mathmaster-support-high-contrast button`: the edge is fixed as `#000`. Use `var(--mm-text-strong)`, as the new rail does. Not tried |
| F51 | MINOR | 4.1.3, 2.4.3 | **SHOWN.** The teacher's side of a game says almost nothing aloud: on the projector "Get ready… 3, 2, 1", and at the end "The report is ready, under After the game". Nothing says that the lobby opened, a round closed, or results are up. Focus falls to `body` after Create Lobby, Start Challenge and Next Round, and after End Game is confirmed. **I pressed Tab each time: it goes to a nearby control** (Mute, Projector View, Enable Audio), not to the top of the page | Blind teachers | Use the announcer that is already there (`LiveChallengeTeacher.jsx:766`) for "Round 1 is closed. Results are up." |
| F52 | MINOR, both views | 2.4.11 (2.2) | **SHOWN.** At 1366 by 768 the pop-up "Warm-Up is active" wholly covers the control that has keyboard focus: Open Work View on matrices, dividing and radicals; Factor and Zero-product property too, and Start over in the new view. It goes after about ten seconds, or with its ×. At 200% text the pop-up, the yellow bar and the toolbar leave only scraps of the question | Keyboard students; students who enlarge text | **Explained in the eleventh part:** the product means not to show it inside the lesson; it slips through when the lesson is opened by its own address or reloaded. Take it down when the lesson opens |

**F49, confirmed on main `4d3a1e29f206e00da8dab731974c29b3e0c84c76`** (22 December 2026, 17:14 UTC). Two real questions from the product's own Path question banks, filled in by its own generator: Algebra I
(`mm_A_4B_v2_confounder-season`, a Period 1 student) and Algebra II (`mm_A2_2C_v2_left-quadratic-branch`, a Period 3 student). The harness signs the student in and hands the question to the page; the screen is the product's.

| Theme | As the page opens | After choosing B |
| --- | --- | --- |
| Light | every letter **1:1, cannot be seen** | B shows, white on blue, 4.51:1; the others still cannot be seen |
| Dark | every letter 16.68:1, seen | B 4.51:1, the others 16.68:1 |

The same in both courses and in both student views. How often it is met: in the seed banks, 6 of 245 Algebra I questions and 93 of 240 Algebra II questions have choices to pick; every one of the 136 ACT, 200 TSIA2 and 1,176 ASVAB
questions does. Picture (current view: Algebra I and Algebra II as they open in light; Algebra I with B picked; Algebra II in dark): `review-accessibility/f49-confirmed-two-courses.png`

**F37 is the same in the new view.** With "Larger text" the rail grows (11.5 to 14 px), and so do the bar's page name (18 to 21.5) and the toolbar (13.3 to 25.9). The task (17), the answer box (24) and Submit (16) do not.
On Home, Assignments, Grades and Rewards the student's own lessons, dates and grades do not grow either. A choice on My Math Path stays at 16 px.

**F38 in the new view:** the same black card with white boxes inside, "Answer" at 2.01:1 and "Language tools" at 3.47:1, light theme only.

**Read aloud works.** With that support on, "Read aloud" by keyboard speaks the task, then the choices, or the name of the answer box, in words ("3 times the quantity x plus 2 end quantity minus x").
I read the words handed to the browser's voice; I did not hear them.

**More question types, sound in both themes:** matrices, radicals, dividing polynomials, systems and inequalities on graphs, step algebra, slope, choices, and questions in parts: 32 questions, each read in light, in dark and at
200% text, and walked with Tab in light. No text fails, every stop is named, nothing scrolls sideways. At 200% text the math keys `|x|`, `a⁄b` and "move out →" measure slightly wider than their buttons. The only new fault is F52.

**The student's side of Live Challenge is the best-spoken part of the product I have read.** The count, "Go!", "Your answer is locked in", the points, the place, the total and "Time is up! The results are coming." are all announced, and
focus goes to "Your answer is locked in". Two gaps: F24 is confirmed on the real server (Final Standings appear with nothing said), and after "Go!" the question itself is neither announced nor given focus, so a screen-reader
student must find it while the clock runs.

**Not covered:** the other ticks on the support editor (about 45); supports in the STAAR view, a secure Test and Live Challenge in the new view; how fast a blind student reaches the question in a round; phones, except that the
game itself had one phone and one tablet.

# Eleventh part: the likeliest support ticks, in the new student view (22 December 2026, 17:25 UTC)

Main `4d3a1e29f206`, light theme, 1366 by 768, one made-up student. Each support was ticked **by itself** on the teacher's support profile editor and saved; then four questions were opened as that student (a question in four
parts, a choice, an equation to solve step by step, a system on a graph) and compared, word for word, with the same pages without it. Tab was walked on each. Vocabulary, Directions broken into short steps, Decluttered interface, Chunked
presentation, See every part at once, Calculator, Sentence frames, Highlighted materials and Reduced answer choices were done this way. Graph read-out, Graph paper, Study sheet, Graphic organizer, Keyboard access and First step prefilled
were ticked together and looked at on one question only. Countdown clocks hidden, and Inclusion by itself, were looked at on an exit ticket in its last three minutes.

| # | Severity | WCAG 2.1 | How it is known | Who is affected | Smallest fix |
| --- | --- | --- | --- | --- | --- |
| F53 | SERIOUS | none by itself | **SHOWN.** "Countdown clocks hidden" takes the clock off the exit ticket's bar and the Warm-Up's yellow bar, but **a pop-up still tells the student "The timer is running and 2m remains"** ("the Warm-Up is open now and 9m remains"). The same with Inclusion alone, which includes this support. The code repeats the pop-up every two minutes while the student is elsewhere in the product, and never looks at the support. Both student views share it. Picture: `review-accessibility/f53-countdown-hidden-but-said.png` | Students whose plan removes countdowns, and every student marked inclusion | `useTimedSectionReminders.js`: with the support on, leave the time out of both messages ("The Warm-Up is open now."), and "timer is running" out of the Warm-Up reminder's title. Not tried |

**F52, why it happens.** The product already means to keep these pop-ups away once the student is in that lesson (`useTimedSectionReminders.js`, `dolReminder.js`). They get through when the page is opened at the lesson's own address, or
reloaded: the pop-up starts before the lesson is on screen, and stays about ten seconds. On an exit ticket it covers the right half of the answer box, and says "open the exit ticket now" to a student who has it open. I opened every
lesson by its address, so I saw it each time; a student who goes in from Home was not tested.

**What works.** No support tried makes any text fail, and every Tab stop stays named and in view. "See every part at once" shows all four parts side by side. "Directions broken into short steps" adds the steps, open, with a button to hide
them. Read aloud adds "Read" to the toolbar. "Support tools" opens by keyboard, keeps focus, and says it is open.

**To know, not findings.**

- "Directions broken into short steps" changed one of the four questions: the other three have one-sentence directions. "Support tools" still tells the student "Directions are shown as short steps under **each** question."
- Decluttered, Chunked, Highlighted and Reduced answer choices changed no words on these four questions. For the last two that is as designed: the catalogue lists them as things staff do and record. The first two act only on
  screens these questions did not reach (a tries strip, guided mode).
- With Inclusion alone, Larger text and High contrast come together: "Assignments" touches both edges of its box on the rail (P40), and the bigger toolbar covers "Language tools" as the question opens (F37).

**Not covered:** the supports in the dark theme beyond F50; in a secure Test, the STAAR view, My Math Path or Live Challenge; extra time and extra attempts; what the support evidence report says about each; whether Graph read-out reads well.

## Added 18:41 UTC: the calculator's "gray point"

| # | Severity | WCAG 2.1 | How it is known | Who is affected | Smallest fix |
| --- | --- | --- | --- | --- | --- |
| F54 | MINOR | 1.3.3, 1.4.1 | **SHOWN**, on main `4d3a1e29f206` and with the patches alike. STAAR view, graphing calculator, `y = 2x + 1`: under the graph it says "Tap a **gray** point on line 1 to see its coordinates." The points take the colour choice's own colour, so the words are wrong in 8 of the 10 choices (table). Another tester lane saw it first. Picture (main, Yellow on Blue): `review-accessibility/f54-gray-point-is-yellow.png` | Students who use a colour choice; anyone who cannot tell gray from the line's colour | `src/platform/assessment/graphingCalculatorPoints.js:210`: "Tap a point on line 1 to see its coordinates." It is true in every choice, so no choice needs words of its own. Two platform tests pin the old words (`graphingCalculatorPoints.test.mjs:270`, `graphingCalculatorSolutionHints.test.mjs:134`). Nothing cut |

| Colour choice | The points are | "Gray" is |
| --- | --- | --- |
| Default, light theme and dark | gray | true |
| Gray on Green | dark gray, `#3a3a3a` | true |
| Black on White, Light Blue, Light Magenta, Light Yellow | black | wrong |
| Red on White | dark red, `#b00000` | wrong |
| White on Black, White on Red | white | wrong |
| Yellow on Blue | yellow, `#ffff00` | wrong |

Both themes were read; only Default differs between them, and it is gray in both. The same word is in one of the calculator lessons' coaching lines, which I did not see on screen ("choose the gray point where they cross",
`functions/shared/calculatorTechniques/solveByGraphingEachSide.mjs:44`).

# Twelfth part: by keyboard and by name, the screens a visitor opens first (23 December 2026, 04:51 UTC)

Main `e9327740ce0d4e8ab2805dd6f0a304740c2a7eb0`, Chromium, 1366 by 768. Every page was opened in the shared sealed rig of the lane `safari-firefox-walk`, proved first; nothing outside answered.
The screens are the real app on the made-up school with stand-in Firebase modules; sign-in was also done on the real build against the emulators. No screen reader was run.

**Read:** sign-in (student and teacher); teacher Home, Assignments, Gradebook, TEKS & Mastery (six views), Student Access, Path Simulator (three modes), and the same places in the new teacher view; a student's Home, four lessons and
five Practice questions. On each: every control's name as the browser computes it; headings, tables and landmarks; text contrast and focus rings in light and dark; the Tab walk forward and, in light, back. Then **418 buttons were pressed with
Enter, one at a time from a fresh page**, noting where focus went, where the next Tab went, what was announced, and whether a dialog held focus, closed with Escape and gave focus back.

**What holds.** No control lacks a name. No keyboard trap. Headings do not skip a level. Every Tab stop is in view but for the pop-up of F52. The order follows the page. Text passes in both themes, except the small emoji beside the chosen place in the classic
menu, which is a picture. Every focus ring is 3:1 or better but for F1 (the answer box) and F47 (Log Out). Every dialog met holds focus and gives it back; Class Points does not close with Escape, on purpose in the code, and has Cancel.

| # | Severity | WCAG 2.1 | How it is known | Who is affected | Smallest fix |
| --- | --- | --- | --- | --- | --- |
| F55 | MINOR | 4.1.2, 4.1.3 | **SHOWN.** Which one is chosen is told by colour alone, and nothing is announced when it changes: the six views and five courses of TEKS & Mastery, and the eight filters of the Library (Today, Upcoming, …) | Blind teachers and coordinators | `aria-pressed` on each: `TexasStandardsDashboard.jsx:363` and `:74`, `AssignmentLibraryBase.jsx:296`; a polite "7 lessons" when a filter changes |
| F56 | MINOR | 2.4.3 | **SHOWN.** Focus falls to `body` and the next Tab lands somewhere unrelated: Library, a lesson's title (next Tab: "Create and Assign" at the top of another page); TEKS Pathway, choosing a standard (next Tab: another standard, since the cards are drawn anew) | Keyboard teachers | Move focus to the lesson's own card; to the chosen standard's card |
| F57 | MINOR, both student views | 2.4.3, 3.2.5 | **SHOWN** three times out of three. A student who starts to Tab while the question is still loading is on "Choose a question" or "Back to Home" when the answer box takes focus, about a second after the page appears; the next key goes into the answer. The code means to give way to a student's key, but counts only keys pressed after the question is drawn | Keyboard and screen-reader students | `QuestionEngine.jsx:1284`: do not take focus when it is already on a control |
| F58 | SERIOUS | 3.3.4 in spirit | **SHOWN.** New teacher view, Home: P46. The points go to the right student; the window does not name them. Picture: `review-accessibility/f58-award-without-a-name.png` | Every teacher who gives points there | Pass the name with the student, as `LiveClassMonitor.jsx:1095` does |

**Seen again, still on this main:** F4 and the lost focus on "Use email and password instead" (real build); F7 and F16 in the Gradebook; F23 in both teacher views; F40; F42. Draft #928 changes the sign-in and Gradebook files.

**Checked and not a finding:** the Warm-Up bar is an alert whose clock changes each second, but the clock itself is marked silent. Whether every screen reader keeps quiet about it was not tested.

**Not covered:** a real screen reader; what comes after a button's first press; more than the first 40 different buttons on the classic Home; the date box of the Path Simulator going backwards; Weekly Path, Class, Families and TEAMS; phones.

## Three patches for TEKS & Mastery, held (23 December 2026, 05:08 UTC)

Base: main `e9327740ce0d4e8ab2805dd6f0a304740c2a7eb0`. Each stands alone on it. Cut at the lanes lead's request; nothing is applied to main.

| `slice-patches/` | Box | What | sha256 of the file | Tree on the base |
| --- | --- | --- | --- | --- |
| `TEKS-COURSE-CHOSEN-SAID.patch` | d | F55, the courses: `aria-pressed` on the five course buttons and the course cards of TEKS Pathway | `d3225ff5109e838e5f1bde4f8df271bff07ee846e1e3c144f88b8725ecbfa9eb` | `dbda51517163f73128f88aedc64d2ff5c4f8b892` |
| `TEKS-PATHWAY-KEEPS-PLACE.patch` | d | F56, TEKS Pathway: focus goes to the card just chosen | `25802e7d832a06ab1097c999d78bdaf488123c48c87d20afc082f53ed6240ed3` | `b44d554e1d4123ca4e248c9c5ec3c0301dedd494` |
| `TEKS-PATHWAY-WORDS.patch` | a, for the owner | P53: TEKS Pathway in a teacher's words; the table for the owner is in its note | `6fbb15718fa95b09f080c2522dd8cc583a713e1e1eda407b0aedf586232566c0` | `98d68e82f467987ed186c7f6a88447b826c7902c` |

**The audit (23 December 2026):** `TEKS-COURSE-CHOSEN-SAID` TAKE; `TEKS-PATHWAY-KEEPS-PLACE` TAKE; `TEKS-PATHWAY-WORDS` TAKE with one change, once the owner says yes. The change is made in the file above: "Each card names the courses that come before it" was untrue
of Algebra II, and now reads "“After” on a card names the courses a student needs first." Only that sentence, its row in the note and its ledger key differ from `2a1f102a…`.

**Not cut, because the teacher-data lane already has them:** P47 and "Full JSON" (its `TEKS-WORDS`), P48 and the six views' half of F55 (its `TEKS-SCREEN-BUTTONS`). P52, the line under the courses, is in the STAAR wording lane's patch.
The Library's half of F55 and F56 went to that lane, and F57 to the student-screens lane.

- Each patch: its test is red without the product change; ledger against main, lint and the theme-colour audit exit 0; the platform tests that name this screen, and the guards, pass (`texasLogicGuard` too, count unchanged). ****
- **The full platform suite on the three together, as delivered, on that main: exit 0. 22,164 tests, 22,162 passed, 0 failed, 2 skipped** (tree `c2b5355a83f92743335a5917039916639466e76c`).
- **With the other lanes' patches:** the three together were tried before and after `TEKS-OPENS-ON-CLASS-COURSE` with `TEKS-PATHWAY-TEST` and `TEKS-SCREEN-BUTTONS`; `TEKS-WORDS`; `TEKS-COUNTS-SUBMITTED-WORK`; and `CCMR-COUNTS-LESSON-EXAM-QUESTIONS` (`8f80f5ac…`); and, asked for afterwards, `TEKS-ROW-4-BOTH` with `TEKS-ITEM-ANALYSIS-NO-FALSE-ZERO`. Every file applies
  and every test of the screen passes. **One thing collides, as it does among those lanes' own patches: the ledger record** `docs/plans/switch-ledger/src/TexasStandardsDashboard.jsx.json`, which each patch creates. Whichever lands second is cut again for it.
- First load, by content: 740 files with and without each; the only product file that differs is `TexasStandardsDashboard.js` (+48, +68 and −218 bytes), which is in no first load. The budget exits 0.
- In the sealed rig, all three on: after Enter on a card, focus is on that standard in the middle card, with its ring, and in view; before, it was on the page body. The computed names say "pressed: true" on one course only. Picture, before and after:
  `review-accessibility/teks-pathway-before-and-after.png`

# Thirteenth part: Class, Weekly Path, Families and TEAMS by keyboard (23 December 2026, 06:35 UTC)

Seen on **the preview's own build** (`claude/preview-new-student-view` at `19a69d6ac`; it holds patches main does not, and not all of main), new teacher view, 1366 by 768, in the sealed rig, proved first. The files named are main's `e9327740ce0d`.

**Read:** Class (Class page, Attendance, Conduct), Plan's Weekly Path, Families (Contact, Failure notices, Points & passes) and TEAMS (all six tabs); names, contrast in light and dark, focus rings, the Tab walk; and 120 buttons pressed with Enter, each from a fresh school.

**What holds.** On all of them: every control has a name, no text fails in either theme, every Tab stop is in view with its ring, nothing traps the keyboard, and the six TEAMS tabs and Weekly Path gave no finding of their own but the repeated names. Each student's marks in Attendance are a named group ("Mark for Ellis, Val"), and the count is announced after each mark.
Conduct names each button with its student.

| # | Severity | WCAG 2.1 | How it is known | Who is affected | Smallest fix |
| --- | --- | --- | --- | --- | --- |
| F59 | SERIOUS | 4.1.3, 3.3.4 | **SHOWN.** Class, Conduct: pressing "Tardy for Castillo, Yael" records a violation at once, to be sent to the district's form after class. **Nothing is announced**, and the button's name does not change, though it now shows "1". Pressing it again to check adds a second violation, and the student becomes a repeat offender, again in silence. "Undo" appears below, unannounced. Picture: `review-accessibility/f59-conduct-not-announced.png` | Blind teachers, and the student wrongly recorded | `DisciplineTracker.jsx:465`: a polite "Tardy recorded for Castillo, Yael, 11:00 AM. Undo is next.", and the count in the button's name |
| F60 | MINOR | 2.4.3 | **SHOWN**, three marks out of three. Attendance: after each mark the buttons are switched off while it saves, so focus falls to `body`. The next Tab goes to the next button in the same row, so roll can be taken, but the ring is gone each time | Keyboard teachers | `ClassAttendance.jsx:214`: `aria-disabled` while saving in place of `disabled` |
| F61 | MINOR | 2.4.3, 2.4.7, 4.1.3 | **SHOWN.** Points & passes: "Add a reward" puts the new form above the button. Focus stays on the button, now below the screen (at 812 of 768), and nothing is said. "Add" on a suggestion: focus falls to `body`, and nothing is said. Picture: `review-accessibility/p57-add-a-reward-opens-with-an-error.png` | Keyboard and blind teachers | `ClassRewardCatalogEditor.jsx`: move focus to "Reward name" in the new form |

**Seen again:** F23, focus lost on the first way into another screen ("View Full Gradebook", "Export grades", "Live view", "Failure notices"); the next Tab is near the top of the new screen.

**Not covered:** TEAMS with a class linked (none is in the demo school, so Differences, Routes, Outlook and the TEAMS gradebook showed only "Not linked to TEAMS"); sending or saving anything that needs the server; the classic view of these screens; phones; a screen reader.

# Fourteenth part: three held patches for a teacher's class (23 December 2026, 07:36 UTC)

**Base: main `2e9ff54b9927`.** Nothing is applied to main. Each stands alone, in any order.

**What one violation press writes, and where it goes** (read in the code, and seen on the emulators with the made-up school): it writes one `disciplineIncidents` record at once, with no confirm step: the student, class, violation, the server's time and the teacher; nothing else changes.
A few minutes after the class period ends the backend sends it to the district's own conduct form, where the district has one; Undo before then stops that and keeps the record marked undone. Families and the principal are written to only by the teacher's own press.

| Patch in `slice-patches/` | Fixes | Box | sha256 of the file | Tree on main |
| --- | --- | --- | --- | --- |
| `DISCIPLINE-PRESS-SAID.patch` (**replaced, see the fifteenth part**) | F59 | a | `14b3dc5bad071edb71eec679b3b609ddf1323c4c6be055aed28e5b820566c5ad` | `791d5cf0fa2740072a3b5f2df3b497744e8617c8` |
| `ATTENDANCE-FIRST-MARK-WORDS.patch` | P58 | a | `bf6d36f7ae73d79f42522013ed94b3b42c9d21054b028e5c96ef3519d597b6ec` | `ca82f9ac7d39e51fca8d42a7ed4ca5152524f618` |
| `ADD-A-REWARD-NOT-IN-ERROR.patch` | P57, and F61 for "Add a reward" | d | `2aa3e0ded34df20b2bcb7ec5e0de0d2be9a5278cad630ef08a9cd0461c878208` | `4c88669c2ea6d6fdafe61513df2ac6c55b2e0a8e` |

All three together: tree `346f1265e522bc79ff5c139248e540a68a74c925`.

**New words, for the owner's yes**

| Where | Words |
| --- | --- |
| Conduct, heard once a press is saved | "Tardy recorded for Ada Rivera at 8:05 AM. 1 today." |
| Conduct, the button's name after a press | "Tardy for Rivera, Ada, 1 today" |
| Conduct, every Undo's name (the word shown stays "Undo") | "Undo Tardy for Rivera, Ada at 8:05 AM" |
| Conduct, the next Tab stop after a press, seen only while it has the keyboard | "Undo" |
| Attendance, a day's first mark | **"Attendance recorded"**, **"Any earned extension was reconciled."** |
| Live Classroom, every attendance mark | "Attendance recorded" (as now), **"Any earned extension was reconciled."** It said "The prior mark stays in the record" on every mark, a first one too, and does not know whether there was one |
| Add a reward | none |

"Reconciled" is today's word. A plainer sentence, not built: "Any deadline this changes was updated."

**Seen after the patches, in the sealed rig.** Conduct on the real build and emulators: each press is announced, one Tab reaches Undo, Enter takes that violation back, and focus goes to the student's group; the same at 390 wide with nothing off the side.
Attendance and Add a reward on the repository's plain test school: the first mark says "Attendance recorded", the second "Attendance correction saved"; focus goes to "Reward name", and nothing moves when the sentence turns red. **Not seen on the preview's build.** No screen reader was used. Pictures: `f59-undo-next-after-the-patch.png`, `p57-after-the-patch.png`.

**Checked.** Each patch's test is red without it (6 of 7, 2 of 4, 3 of 3 tests fail; the others hold what must not change). 25 deliberate breaks of the code, 25 caught. Ledger 0, colours 0, lint 0. Full platform suite on the three together, run alone: exit 0, 22,179 tests, 22,177 pass, 0 fail, 2 skipped.
First load by content (built with and without): the same 740 files, sign-in 133.7 KB, no student file changed, teacher 803.6 KB both ways. Only `DisciplineTracker` (js and css), `ClassRewardCatalogEditor` and `teacherKit` (54 bytes before gzip) differ; the rest is the build stamp.

**Other lanes.** No patch in flight holds `ClassRewardCatalogEditor.jsx`. `P20-titles.patch` (teacher view standard) also changes `DisciplineTracker.jsx`, and `TEACHER-SEES-OWN-CLASSES.patch` (rules and reads) `attendanceExtensionControls.js`: the code goes together, but each pair makes the same ledger record file, so whichever lands second needs its record written again. None of the three is the integrator's file.

| # | Severity | WCAG 2.1 | How it is known | Who is affected | Smallest fix |
| --- | --- | --- | --- | --- | --- |
| F62 | SERIOUS | 3.3.4 | **SHOWN** on the emulators. Conduct: holding Enter on a violation button records one violation for every key repeat. One press held for four repeats wrote five records for one student. The district's form would get the category once, but two of a kind in five school days already put a student on the principal's report, and all five would be counted | Teachers who cannot let go of a key quickly, and the student wrongly recorded | **A question for the owner, not built:** should a held key count once? (`DisciplineTracker.jsx:465`: ignore a repeated key) |

**Is a confirm step needed?** Not in my view: Undo is one Tab away and works until the form is sent. The held key is the case a confirm would have caught, and counting it once is smaller.

**Still open:** the suggestions' own "Add" loses the keyboard's place (rest of F61); so does the Undo in the list below the buttons; F60 is the integrator's.

# Fifteenth part: the conduct patch re-cut, a held key, and two places kept (23 December 2026, 08:49 UTC)

**Base: main `2e9ff54b9927`.** Nothing is applied to main.

**`DISCIPLINE-PRESS-SAID` is cut again** after audit three (it replaces the hash in the fourteenth part):

1. *A mouse press lost.* With the keyboard on the new Undo, a mouse press on "Tardy" recorded nothing: Undo hid as the mouse went down, and "Tardy" moved from under it. The audit's `order: -1` cures it on a wide screen; at 390 wide the buttons still move and the press is still lost (seen in the same check). So Undo now takes no room: it lies beside the buttons, above them on a phone, and nothing moves at any width.
2. *The count one short* when two saves are answered together: cured with the audit's line.
3. *The test* now has a second student and a second class.
4. *A browser check* for all of it, in a file CI already runs (`tests/browser/teacherScreensA11ySweep.mjs`, screen `discipline`): the press is said, Tab reaches Undo, the mouse press counts, two answered together are both counted. At both sizes and in all three colour modes: exit 0. It goes red without the count line, with the first cut's style, and with `order: -1` (on the phone).

| Patch in `slice-patches/` | Fixes | Goes on | Box | sha256 of the file | Tree |
| --- | --- | --- | --- | --- | --- |
| `DISCIPLINE-PRESS-SAID.patch`, cut again | F59 | main | a | `69048cd170555de254d41289da1bc4a9c26fe9658a69cffea213b8262f339e51` | `c5a0e7e55b31cd060543e90dbb391a27a59adb62` |
| `DISCIPLINE-HELD-KEY-ONCE-AFTER-PRESS-SAID.patch` | F62 | `DISCIPLINE-PRESS-SAID` | a, **the owner's question** | `119397925e5807c1089a911ad7bf2c80a2fe783affb5638cef2e5034bae16ce5` | `17ae434cf148115a738fe16126959a67838b18ab` |
| `DISCIPLINE-UNDO-KEEPS-PLACE-AFTER-PRESS-SAID.patch` | the Undo in the list of violations | `DISCIPLINE-PRESS-SAID` | d | `42dd2d8aa7e7952e0fe52a33f88f855bc1be76953fa00b09a9864e63e58192d4` | `5560c5b93981c9c45398128d59168f6b5e4e00cf` |
| `REWARD-SUGGESTION-KEEPS-PLACE-AFTER-ADD-A-REWARD.patch` | the rest of F61 | `ADD-A-REWARD-NOT-IN-ERROR` | d | `f1b4933aff41984e9259f500b062d73135cfb4b1db1f00947f364394327b62c4` | `1b964c05a3702bfb59cdad9fb82397f1a5641a0a` |

No new words but the ones already listed. These, the two other patches of the fourteenth part and the three TEKS patches go together, the ledger records of shared files apart.

**A key held down, before and after** (records written; Conduct on the real build and emulators, attendance on the repository's plain test school)

| Where | Enter held, today | Space held, today | With the patch |
| --- | --- | --- | --- |
| A violation button (one press, four repeats) | **5** | 1 | 1 |
| Undo in the list (one press, eight repeats) | 1 record undone, 9 calls to the server | 1 record undone, 1 call | 1 record undone, 1 call |
| Attendance History, a mark (six repeats) | 1 | 1 | not needed: the buttons switch off while the mark saves |
| Live Classroom, a mark (six repeats) | 1 | 1 | not needed, the same |

Two separate presses still record two, by Enter, by Space and by mouse. The new view's Attendance (`ClassAttendance.jsx`, the integrator's) switches its buttons off the same way; read, not pressed.

**F60 is wider than its row says:** Attendance History and Live Classroom's attendance lose the keyboard's place after each mark too (focus on `body`), for the same reason: `AttendanceHistoryPanel.jsx:310`, `LiveAttendancePanel.jsx:56`.

**The keyboard's place.** Undo in the list goes to that student's group of buttons, never a violation button. "Add" on a suggestion goes to the next suggestion, in view each time, and to the heading after the last; held down, it adds one. Nothing says "added": that would need new words.

**Checked.** Each patch's test is red without it (3 of 4, 2 of 2, 4 of 4). Every deliberate break of the code was caught. Ledger, colours and lint 0. Full platform suite on the six before the conduct patch was cut again: exit 0, 22,189 tests, 22,187 pass, 0 fail, 2 skipped. **On the re-cut set: owed. CI's browser checks: running, owed.**
First load by content, measured before the re-cut: the same 740 files, budgets met; only `DisciplineTracker` (js, css), `ClassRewardCatalogEditor` and `teacherKit` differ. `ATTENDANCE-FIRST-MARK-WORDS` adds 7 compressed bytes to the teacher's Home by the audit's measure, 0 to sign-in and the student's Home. Not seen on the preview's build. No screen reader was used.

**After audit three** (both of the two "keeps place" patches cut again, the hashes above are the new ones): by mouse, moving focus also jumped the page. A mouse press now leaves the page where it is; each has a test line for mouse and for key.

**Landing.** `HELD-KEY-ONCE` and `UNDO-KEEPS-PLACE` each go on `PRESS-SAID`. The code of both goes together in either order, but both write to the same ledger record, so the second needs its record written again (`--write-pending --prune`).

# Sixteenth part: attendance keeps the keyboard's place (23 December 2026, 09:13 UTC)

**Base: main `2e9ff54b9927`.** F60, widened: held, one patch each, each alone on main. Nothing is applied to main.

| Patch in `slice-patches/` | Box | sha256 of the file | Tree |
| --- | --- | --- | --- |
| `LIVE-ATTENDANCE-KEEPS-PLACE.patch` | d | `db2e908eb59751e29aa97d58ece13c9412246a82e6056f09e59a53e627b65155` | `17b404b823d1a6749714a29d50ec20f5509923bd` |
| `ATTENDANCE-HISTORY-KEEPS-PLACE.patch` | d | `49d48fb20a98f8da593b2eeacd20aa47fc7b7953b270ccb015333ed887edbe0c` | `7a03020d4f86508fc81904011efb2f35e9f7a73f` |

**What changes.** The student's buttons say they are busy (`aria-disabled`) while a mark saves, in place of being switched off, so the one just pressed keeps the keyboard. They still take no second press. No new words; nothing recorded changes. One small difference to see: Attendance History's buttons no longer turn gray for the moment a mark saves.

**The held key had to be cured with it.** Switching the buttons off was also what kept a held Enter to one mark. With only the first change, one held press recorded more than one (seen in the browser check with the guard taken out). Both patches ignore a key's own repeats.

**Checked.** Each has a platform test, 2 of 2 red without the patch, and a scene in `tests/browser/teacherScreensA11ySweep.mjs`, which CI runs (`live-class/attendance`, `grade-export/attendance-history`): focus kept, a held key marks once, a mouse press marks once and the page does not move. On main's screens the scene is red for focus, desktop and phone. `P2-attendance.patch` (teacher view standard) also changes `AttendanceHistoryPanel.jsx`; the code goes together.

**All eleven of this lane's patches from the TEKS three on, together:** scratch tree `6cbf5af3597e665f0ef99e4f392f4ea9724edc46`, ledger, lint and colours 0. **Owed on it: CI's browser checks (running) and the full platform suite.**

**For the board, the integrator's file, read and not pressed:** `src/components/teacher/next/ClassAttendance.jsx` switches its buttons off the same way (line 126, line 214). If it is cured with `aria-disabled`, it needs the held-key guard too, or a held Enter will mark again after each save.

| # | Severity | WCAG 2.1 | How it is known | Who is affected | Smallest fix |
| --- | --- | --- | --- | --- | --- |
| F63 | **SERIOUS** (raised from MINOR, 23 December) | 2.4.11 (WCAG 2.2) | **SHOWN and measured on main `480698680928`.** The message after each mark lies over the page for five seconds: bottom right at 1366 and 820, over the top at 390. (This row first said "top right"; that was wrong.) One mark, at 1366: it covers 51% to 84% of two students' buttons on Attendance History, and all of one student's in Live Classroom; at 820, nothing; at 390, the menu at the top. **Four marks in three seconds stack four messages:** at 1366 they cover 51% to 100% of five students' buttons, at 820 76% to 100% of four students' on Attendance History | Any teacher taking attendance quickly, by mouse, touch or keyboard | Not cut: `src/ui/Toast.jsx` is every screen's. One message at a time for a repeated action, or none for a mark its own row already shows |

# Part 17: main moved to `c9734b4b6bbe` (23 December)

**All eleven held patches apply to `c9734b4b6bbe` unchanged. None needs a re-cut.** The merges changed 137 files since `2e9ff54b9927`; none is a file a patch here touches. The STAAR patches touch none of the 137 either, but were not applied again for this check.

| Patch | Applied on | Tree on `c9734b4b6bbe` |
|---|---|---|
| TEKS-COURSE-CHOSEN-SAID | main alone | `211d59cefa3b` |
| TEKS-PATHWAY-KEEPS-PLACE | main alone | `98b28fccdd2a` |
| TEKS-PATHWAY-WORDS | main alone | `72ec9db7bc39` |
| DISCIPLINE-PRESS-SAID | main alone | `ecbadc8551df` |
| DISCIPLINE-HELD-KEY-ONCE-AFTER-PRESS-SAID | after PRESS-SAID | `3a3659430cc7` |
| DISCIPLINE-UNDO-KEEPS-PLACE-AFTER-PRESS-SAID | after PRESS-SAID | `3562f276e7e6` |
| ATTENDANCE-FIRST-MARK-WORDS | main alone | `7a185649d9a2` |
| ADD-A-REWARD-NOT-IN-ERROR | main alone | `927a4bb23d45` |
| REWARD-SUGGESTION-KEEPS-PLACE-AFTER-ADD-A-REWARD | after ADD-A-REWARD | `ebeecc08e41e` |
| LIVE-ATTENDANCE-KEEPS-PLACE | main alone | `518c67e2eb6c` |
| ATTENDANCE-HISTORY-KEEPS-PLACE | main alone | `db28af841bf2` |

**All eleven together** on `c9734b4b6bbe`: tree `dabf73bac19f65664b58b370f0ede702ca6eb097`. `switch-ledger.mjs --base c9734b4b6bbe` exit 0, `npm run lint` exit 0, `audit-theme-colors.mjs` exit 0. When they go in together, the ledger's own record files collide for TEKS-PATHWAY-KEEPS-PLACE, TEKS-PATHWAY-WORDS and DISCIPLINE-UNDO-KEEPS-PLACE: the code applies, and the records are written again by the script.

**CI's browser jobs.** All 27 jobs chosen for these patches load a file that moved (traced through each check's imports: `App.jsx`, `TeacherWorkspace.jsx`, the shared graders or the switches file), so all 27 are owed again on `c9734b4b6bbe`. The run on `2e9ff54b9927` was stopped at 10:21 UTC, as the lanes lead asked, and the run on `c9734b4b6bbe` was started.

What had finished on `2e9ff54b9927` (tree `6cbf5af3597e`), evidence for that commit only: 8 of 27 passed, 0 failed, 2 stopped part way, 17 not started. Passed: accessibility ratchet; contrast and targets; contrast dark; keyboard and names; teacher large text 1, 2 and 3; teacher screens sweep 1.

**Still owed on `c9734b4b6bbe`, so no patch here is READY yet:** the 27 browser jobs, `tests/platform`, `tests/tools`, CI's other plain checks, and the first load by content.

**For the owner, with ATTENDANCE-HISTORY-KEEPS-PLACE:** on Attendance History, a student's buttons no longer turn gray for the moment a mark saves. They still take no second press until it is saved.

# Part 18: a question answered by the press that asked it (23 December)

Two held patches, on main `5e709c6d28ac`. **F64 waits for the integrator's word (`src/ui/Toast.jsx` is every screen's) and the owner's word on its bytes. F65 waits for the integrator's word on the file.** No words change, nothing looks different, nothing on the server.

| Patch in `slice-patches/` | Finding | sha256 | Tree |
|---|---|---|---|
| `QUESTION-TAKES-NO-EARLY-PRESS.patch` (third cut) | F64 | `6b7eff81b5ac1d5fd1f9a8b20e29d597405e7eedcc14bd434e958cd58a28241a` | `39996815c197` |
| `TEST-QUESTION-TAKES-NO-EARLY-PRESS-AFTER-QUESTION.patch`, on the one above | F65 | `024987bce24c013e9da85fbb89d6f05f0e2080ec6030893c3d3d616620c31c75` | on `0d0883f236ff`: `b940d306960b` (cut again, part 26) |

Two earlier cuts of F64 are withdrawn: `0361ca9c7f71` (more bytes) and `54c384f925ba`. **What was wrong with the second, found by audit three:** after one refused tap, tapping Cancel every 300 ms was refused again and again, because the browser went on counting one long double tap; it took 4 taps. Now only a mouse's count is read. The Test patch changed only because it sits on top.

| # | Severity | WCAG | How it is known | Who is affected | Fix |
|---|---|---|---|---|---|
| F64 | SERIOUS | 3.3.4 | **SHOWN** on main, real app. "Are you sure?" is answered yes by the double-click that asked it, when the button lies under its "yes". Found by audit three | Everyone, most of all people whose hands shake or who double-click by habit | The first patch |
| F65 | SERIOUS, the worst of these | 3.3.4 | **SHOWN** on main, real app, with nothing moved: one double-click on "Reset Test session" discards a passed student's released Test | Teachers, and the student whose Test it is | The second patch |
| F66 | SERIOUS | 3.3.4 | **SHOWN**: Live Challenge and family texts do the same on a phone, after scrolling alone. Not cut | Teachers | The same rule, in each file |

## F65: resetting a Test

Secure Exams, a student's Actions. The question is drawn in place of the buttons, so its "yes" lands on the button just pressed. How much of the button "yes" covers, measured on a stand-in page; the real teacher app agrees on which ones are covered:

| The student | Button | 1366 and 1440 | 820 (iPad) | 390 (phone) |
|---|---|---|---|---|
| Passed | Reset Test session | **34%** | 31% | 8% |
| Taking the retest, no home window set | Reset Retest session | **40%** | 36% | none |
| Ready for the retest, home window set | Reset Test session | **34%** | 31% | none on the stand-in; covered in the real app |
| Waiting for a result | Reset Test session | 5% | 26% | none |
| In the retest or ready for it | Close retest | none | none | 5% on the stand-in; none in the real app |

A double-click there sends the action. On most of the rest of the button it lands on Cancel, and the question goes unread. A held Enter also cancels it unread. A student in the middle of the Test itself: no overlap where I looked, but "yes" is taken if the button is brought under it.

Pictures (made-up students, 1366 wide): [before the press](review-accessibility/f65-reset-test-before-the-press.png), [where "yes" lands](review-accessibility/f65-reset-test-yes-lands-on-the-button.png).

**Can a teacher put a discarded score back? Not the Test. (Read in the code, not tried.)** No action on the screen undoes a reset: the score is cleared from the student's record, and they are given a new Test. The old session is marked `force_submitted` and kept on the server, and the reset is written in the record's history. A teacher who knows the number can use "Set this grade by hand" to record it as the grade, with a note; that does not bring back the Test or its answers, and the new Test stays open to the student.

## F64: the shared question, 27 places

| Kind | How many | Hard or impossible to undo |
|---|---|---|
| Question editor (`AssignmentQuestionEditorBase.jsx`) | 8 | **Remove a question for good.** Also: throw a question out, recalculate live grades, recalculate mastery reports, apply live repairs |
| Exit ticket (DOL) and Warm-Up: open, close, reopen, time, move the day | 4 | |
| **Grants:** one more exit-ticket attempt, for a class or for chosen students | 2 | **Yes** |
| Release feedback to students | 1 | **Yes:** what they have seen, they have seen |
| Library: archive, pause, the same for many at once | 3 | No, each has its opposite |
| Repair a lesson's damaged questions | 1 | Not checked |
| Close without keeping what you typed (Escape) | 3 | **Yes,** the typing is lost |
| Student: new problem, start fresh, start over | 3 | **Yes,** the work on screen is cleared |
| Student: submit anyway | 2 | **Yes** |

No question here deletes a whole assignment or a Test. Only the grant to one student was pressed; the other 26 share its component and were read, not tried.

## Every question that takes an early yes, worst first

Main `c9734b4b6bbe`, at 1366 with a mouse and 390 as a phone; the scrolling column also at 820. "By itself" means nothing moved, or by scrolling alone, on the pages I used; a longer real page may scroll further. In every one, a held Enter makes the question vanish unread.

| Question | Takes a double-click or double tap on "yes" | Finger already down (390) | Can it happen by itself? |
|---|---|---|---|
| **Reset a Test or Retest, close a retest** | yes | yes | **Yes, at every size, with nothing moved** |
| **The shared question** (27 places above) | yes | yes | **Yes, by scrolling** (audit three: 390 and 1366) |
| Text families, "Send 2 texts" | yes | yes | At 390, over 20% of the button. Not at 820 or 1366 |
| Live Challenge, "End Game" | yes | yes | At 390, over 12%. Not at 820 or 1366 |
| Live Challenge, "Cancel Session" (the lobby) | yes | yes | At 390, over 59%. Not at 820 or 1366 |
| Live Challenge, "End Round Now" | yes | yes | Only Cancel can be reached, at 390 |
| TEAMS notice, "Send" | yes | yes | Not seen |
| Log out with unsent work, today's view | yes | yes | Not seen: both are pinned to the top |
| Log out with unsent work, new student view | yes | yes | Only "Stay" can be reached, at every size |
| Whole-class Waive Review | yes, only when moved there | yes, only when moved there | No: the question opens below the button |
| Whole-class release of results | not settled: my moved button stayed on top | not settled | No, for the same reason |

A mouse button already down never answered yes in any of them. Not looked at: the scratchpad's "Discard", the assignment repair warnings, the STAAR and unchanged-answer questions, and the browser's own boxes. Deleting a Test asks for its title to be typed.

## What was chosen, and the bytes

A press is judged by what it is (`src/ui/confirmPress.js`): the later presses of a double-click, a held key, and any press that began before the question are not answers. A mouse press or a key of its own is taken at once.

| First load, compressed, by content with names held still | Sign-in | Student Home | Teacher Home | What it gives up |
|---|---|---|---|---|
| First form (`0361ca9c7f71`) | +339 | +339 | +339 | nothing found |
| **Smaller form (this one)** | **+133** | **+133** | **+133** | On a touch screen, a tap in the question's first half second is ignored anywhere on it, not only where the finger was. A tap after that counts, however fast they come |
| Smaller form **and the Test patch** | **+142** | **+147** | **+143** | nothing more: the Test patch adds 9, 14 and 10 |

Loading the rule only when a question is first drawn was not done: the press it must catch comes a tenth of a second later, before a file could be relied on to arrive. The two buttons are unchanged and no existing test was edited.

**Its limits.** Someone who knows the question and double-clicks on purpose must press once more. A screen reader that reports a click with no pointer may have to press twice. Chromium only: not tried in Safari, on an iPad, or in Firefox.

## Checked

- **Unit tests:** 7 and 1. 19 deliberate breaks of the code, all caught.
- **Real app, CI's private-controls file, two new journeys** (P7 the shared question, P8 the Test's), at 1440, 1366, 820 and 390. Patched, second cut: 138 checks, 0 findings. Third cut, P7 at 1366, 820 and 390: 50 checks, 0 findings; its new check, tapping Cancel every 300 ms, is red on the second cut (4 taps). Main's Test screen: red at all four sizes. Main's shared question: red at 1366 and 390 with the first form's journey; the finger rows were not run on main for that one.
- P8 needed three calls answered in the test app's stand-in (`fakeTestCycleService.js`), only when a page asks for them.
- **CI's private-controls job, whole, on `c9734b4b6bbe`:** main alone 872 checks, exit 0. Main with landing file 02: **exit 1, 4 findings**, the same four audit three saw. First form alone: 934 checks, exit 0. Second cut alone, on `5e709c6d28ac`: 934, exit 0.
- **First form only, on `c9734b4b6bbe`:** `tests/tools` 2,029 pass, 0 fail; CI's 20 plain checks exit 0.
- Switch ledger and lint on both patches: exit 0.

**Running now on `5e709c6d28ac`, third cut:** private-controls whole on the first patch, the first patch with landing file 02, and both patches. **Owed:** `tests/platform`, `tests/tools`, the plain checks, and the other browser jobs that open these questions.

**F63 is the same file as F64, another part:** the message (`ToastRow` and `uiKit.css`), not the question. One reader can read both; neither patch touches it.

# Part 19: main moved to `5e709c6d28ac` (23 December)

**The eleven earlier patches apply unchanged, and all thirteen go together:** tree `15a4aa4416e2258a19799f7b222641e8e6dadc83`, switch ledger, lint and theme colors exit 0. The browser run on `c9734b4b6bbe` for the eleven goes on and is labelled with that commit.

| Patch | Tree on `5e709c6d28ac` |
|---|---|
| TEKS-COURSE-CHOSEN-SAID | `b1f834949f0c` |
| TEKS-PATHWAY-KEEPS-PLACE | `550ea6fc3b6d` |
| TEKS-PATHWAY-WORDS | `81116e23e24c` |
| DISCIPLINE-PRESS-SAID | `da2b042f86f5` |
| DISCIPLINE-HELD-KEY-ONCE, after it | `60777ee01be4` |
| DISCIPLINE-UNDO-KEEPS-PLACE, after PRESS-SAID | `24c7fe96476e` |
| ATTENDANCE-FIRST-MARK-WORDS | `93ecd85f9954` |
| ADD-A-REWARD-NOT-IN-ERROR | `cf10dc52fa22` |
| REWARD-SUGGESTION-KEEPS-PLACE, after it | `5dde84d245a8` |
| LIVE-ATTENDANCE-KEEPS-PLACE | `fb9840802165` |
| ATTENDANCE-HISTORY-KEEPS-PLACE | `616eab410778` |

## Patches that share a file, in one pull request

Found by audit three: PRESS-SAID and UNDO-KEEPS-PLACE each leave the switch ledger at 0 alone, and at 1 together. The TEKS patches do the same. The code goes together; only the ledger's records clash. **If they land in one pull request, apply the join last.** Each join holds records only, and each was proved from nothing on `5e709c6d28ac`: applies, ledger exit 0.

| In this order | Then `slice-patches/records-joins/` | Tree | sha256 |
|---|---|---|---|
| DISCIPLINE-PRESS-SAID, UNDO-KEEPS-PLACE | `PRESS-SAID+UNDO.patch` | `afbfd78df39f` | `a23f24a083c76deda2bd4ea31fb5e6804e39f2086ea810ef682d9c7b43ac7a6e` |
| DISCIPLINE-PRESS-SAID, HELD-KEY-ONCE, UNDO-KEEPS-PLACE * | `PRESS-SAID+HELD-KEY+UNDO.patch` | `c543767399f0` | `f49d27329cc5b727beb6e2ec546da73de07d214d45c160db480be829ecf206bb` |
| TEKS-COURSE-CHOSEN-SAID, PATHWAY-KEEPS-PLACE * | `TEKS-COURSE+PLACE.patch` | `ee8707fbb1f0` | `e9e177faca473e4728feaf9202e8bc20e3408a59fd158a2d7a715e538379e7c3` |
| TEKS-COURSE-CHOSEN-SAID, PATHWAY-WORDS * | `TEKS-COURSE+WORDS.patch` | `bcae5f076ae6` | `ed0631b047e128720926a3af119613c2112beff7d236d89935c4495233237de3` |
| TEKS-PATHWAY-KEEPS-PLACE, PATHWAY-WORDS * | `TEKS-PLACE+WORDS.patch` | `c0365e5ac602` | `ce1d4781bc971c6a568e03d85b554ff5f468ef14fd81d79fbc999359ee87c68b` |
| TEKS-COURSE-CHOSEN-SAID, PATHWAY-KEEPS-PLACE *, PATHWAY-WORDS * | `TEKS-ALL-THREE.patch` | `fd618287caae` | `8a288c983cedc5f1bfd0581048e5a560d6cf7dd05b840b91cb04261f39872217` |

\* This one's own record file does not apply on top of the others. Apply it with `git apply --index "--exclude=docs/plans/switch-ledger/src/*"`; the join brings its records.

Two changes in the discipline joins mix words waiting for the owner (each Undo's spoken name) with the fix that keeps the keyboard's place, so they are in box a.

**All thirteen as one pull request,** with the patches' own records: `npm run ledger:switches` exit 1 with no join, **exit 0** with TEKS-ALL-THREE and PRESS-SAID+HELD-KEY+UNDO applied last. Tree `c9f90d10e0952197a5a8aadd2f8d397dad2a7e5d`, with the third cut of the QUESTION patches. It replaces tree `15a4aa4416e2` above, whose code is the same but whose records were placeholders for the checks.

**Audit three: all six joins TAKE,** on every group and on all thirteen (read at tree `f129c6637145`, before the third cut of the QUESTION patches). **For whoever lands them:** some records say "Waits for the owner's yes". Once the owner has said yes, change those words before landing.

**No join needed** (ledger exit 0 together): PRESS-SAID with HELD-KEY-ONCE; ADD-A-REWARD with REWARD-SUGGESTION; the two QUESTION patches.

# Part 20: main moved to `480698680928` (23 December)

**All thirteen apply unchanged; no re-cut.** Together with the two joins: tree `5bfaa1ce67bc7a5f9251c99850ebac1ae92e3dd0`, `npm run ledger:switches` exit 0. The merges changed nothing under `src/`, `tests/browser` or `.github`. My patches touch no file under `functions/` and no rules.

| Patch | Tree on `480698680928` |
|---|---|
| TEKS-COURSE-CHOSEN-SAID | `ff9a18698715` |
| TEKS-PATHWAY-KEEPS-PLACE | `e33ac8bb80a4` |
| TEKS-PATHWAY-WORDS | `99aaebda06ec` |
| DISCIPLINE-PRESS-SAID | `7cac92cde333` |
| DISCIPLINE-HELD-KEY-ONCE, after it | `2e25f850e097` |
| DISCIPLINE-UNDO-KEEPS-PLACE, after PRESS-SAID | `f2a66ae8e027` |
| ATTENDANCE-FIRST-MARK-WORDS | `884e15ad65ed` |
| ADD-A-REWARD-NOT-IN-ERROR | `6a1d2293dd52` |
| REWARD-SUGGESTION-KEEPS-PLACE, after it | `0da46615148f` |
| LIVE-ATTENDANCE-KEEPS-PLACE | `6c82534e2e5c` |
| ATTENDANCE-HISTORY-KEEPS-PLACE | `e04dde5dbb73` |
| QUESTION-TAKES-NO-EARLY-PRESS | `7b64801e4ef5` |
| TEST-QUESTION-TAKES-NO-EARLY-PRESS, after it | `151cc2a06c89` |

**CI's private-controls job, whole, at its four sizes:**

| What | On main | Result |
|---|---|---|
| Main alone | `c9734b4b6bbe` | exit 0, 872 checks |
| Main with landing file 02 | `c9734b4b6bbe` | exit 1, 4 findings, **in Inter only: see part 26** |
| The question patch alone (third cut) | `5e709c6d28ac` | exit 0, 936 checks |
| **The question patch with landing file 02** | `5e709c6d28ac` | **exit 0, 936 checks** |
| Both question patches | `5e709c6d28ac` | exit 0, 1,012 checks |

**One change on main that meets F65:** the server now refuses to reset a Test, or unlock a retest, whose questions are on hold (`assertTestIsNotOnHold`). For any other Test the finding stands.

**Queued on `480698680928`, all thirteen:** `tests/tools`, the plain checks, `tests/platform`, `test:rules`, `test:callable-isolation:emulator`, `test:test-cycle-certification`, then 17 of CI's browser jobs, the two emulator-backed Test Cycle jobs among them.

# Part 21: attendance messages no longer stack (23 December)

**`slice-patches/REPEATED-MESSAGE-REPLACES-THE-LAST-AFTER-QUESTIONS.patch`** (F63, box d). **HELD** for the integrator's word on `src/ui/Toast.jsx`, and the owner's on its bytes. It goes on top of the two question patches, on main `480698680928`.

sha256 `980fc0664d755b8becd028b82e1c85d44d1a2e09199206923fb2c65e0fbe16f4`, tree `459c2efc6335`. All fourteen held patches with the two joins: tree `7494ec038a24`, `ledger:switches` exit 0.

**What changes.** When the same success message comes again, it takes the place of the one already up, and its five seconds start over. No words change. The words are drawn again each time, so a screen reader is told again; the box and its close button stay, so a keyboard on the close button is not lost.

**What stays as it was:**
- **Errors, warnings and information messages still stack.** Two marks that fail give the same words without the student's name. Folded into one, the second failure would be hidden.
- **Different success messages still stack.** With `ATTENDANCE-FIRST-MARK-WORDS`, a first mark and a correction say different things, so **two can be up** when a teacher does one after the other: [seen with all fourteen patches](review-accessibility/f63-two-messages-with-the-first-mark-words.png). One small addition would cure it: let every plain "saved" message about attendance take the same place, whatever its words. Cut: part 25.
- **Every screen that repeats a success message gets this**, not only attendance.

**What one message still covers after the patch,** four marks in three seconds. 1366 wide: 51% to 84% of two students' buttons on Attendance History, all of one student's in Live Classroom. 820: nothing. 390: whatever is at the top of the page. [Before](review-accessibility/f63-four-marks-in-a-row.png), [after](review-accessibility/f63-four-marks-after-the-patch.png).

| First load, compressed, by content | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| This patch adds | +68 | +68 | +68 |
| With both question patches, against main | +210 | +215 | +211 |

**Checked.** Unit test 5 of 5; 12 deliberate breaks, all caught. New journey P9 in CI's private-controls file, at 1440, 1366, 820 and 390: without the patch four messages up at every size (exit 1), with it one (exit 0, 20 checks). Two more breaks caught there: words not drawn again, and the close button losing the keyboard. Ledger, lint and theme colors exit 0.

**A question for the owner, not cut: should a mark say anything at all when its own row already shows it?** When a teacher marks a student, the row itself changes: the badge says "Late" and the button is filled in (both pictures show it).
- **Keep the message** (as now, one at a time): the teacher is told it saved and that any extension was looked at. On a laptop it covers part of the page for five seconds.
- **No message when the save went through:** nothing is covered. The teacher relies on the row. A failure, or an extension that needs a look, would still be said. A screen reader would then need to hear the change from the row, which must be built with it.
- **If it is kept, a smaller question (audit three's):** the box no longer moves when the same message comes again, so a teacher watching it sees no sign of the second save. The words could fade in each time, except for people who ask for less motion. Not cut.

**Audit three: TAKE once the owner says yes** (tree `459c2efc6335` on `480698680928`), **but only together with part 25's patch.**

# Part 22: main moved to `474dd9eef5ed` (23 December)

**All fourteen apply unchanged; no re-cut.** Together with the two joins: tree `9b7ea2d2e10382950b81902908e710cb38ada82d`, `npm run ledger:switches` exit 0. None touches `src/App.jsx`, `src/app/lazyScreens.js` or `vite.config.js`.

| Patch | Tree on `474dd9eef5ed` |
|---|---|
| TEKS-COURSE-CHOSEN-SAID | `0eb5d12293a7` |
| TEKS-PATHWAY-KEEPS-PLACE | `86b0cb3af6ca` |
| TEKS-PATHWAY-WORDS | `8f35ba03e063` |
| DISCIPLINE-PRESS-SAID | `8e2252a531cb` |
| ATTENDANCE-FIRST-MARK-WORDS | `6995d56d26f6` |
| ADD-A-REWARD-NOT-IN-ERROR | `0fbb6b1fac34` |
| LIVE-ATTENDANCE-KEEPS-PLACE | `85c38304b511` |
| ATTENDANCE-HISTORY-KEEPS-PLACE | `e8ec51fbd15d` |
| QUESTION-TAKES-NO-EARLY-PRESS | `0b1925f74167` |
| DISCIPLINE-HELD-KEY-ONCE, after PRESS-SAID | `4f4564a1622c` |
| DISCIPLINE-UNDO-KEEPS-PLACE, after PRESS-SAID | `4e9f68f306a2` |
| REWARD-SUGGESTION-KEEPS-PLACE, after ADD-A-REWARD | `80e846a80ab8` |
| TEST-QUESTION, after QUESTION | `73753a155d98` |
| REPEATED-MESSAGE, after both QUESTION patches | `9431debdb189` |

**On `480698680928`, the first thirteen:** `tests/tools` 2,031 pass, 0 fail; CI's 20 plain checks and the ledger exit 0.

**CI's browser jobs, the eleven on `c9734b4b6bbe`:** 24 of 27 passed, 1 failed, 2 not counted.
- **Failed:** `student-teacher-journeys/pass3-student-journeys`, at `staarModeJourneys.mjs`, one finding: chromebook/dark, "question 4 draws a plane". Its nine other checks pass, and so does the same check on the phone. **Run again by itself: exit 0, 279 checks, twice with the eleven and once on main.** It failed only while several browsers and builds were running here. Load is the likely cause, not proved. The job as a whole was not run again.
- **Not counted:** `forced-colours/desktop` and `/phone`. Their first command is red at the known container result (`KNOWN-LOCAL-RESULTS.md`, `forcedColorsSelfTest.mjs`).

**Next on `474dd9eef5ed`, all fourteen:** `tests/platform`, the rules and emulator suites, `tests/tools`, the plain checks, first load by content, and 17 browser jobs.

# Part 23: main moved to `0d0883f236ff`; ending a student's test (23 December)

**All fourteen apply unchanged; no re-cut.** Together with the two joins: tree `d318b1e431758cf8bea02b4e87c872f451462de7`, `npm run ledger:switches` exit 0, lint exit 0.

| Patch | Tree on `0d0883f236ff` |
|---|---|
| TEKS-COURSE-CHOSEN-SAID | `d6016ce21625` |
| TEKS-PATHWAY-KEEPS-PLACE | `ab525b1f7359` |
| TEKS-PATHWAY-WORDS | `f6c0a8dbc155` |
| DISCIPLINE-PRESS-SAID | `a440001eab4b` |
| ATTENDANCE-FIRST-MARK-WORDS | `59849cb81619` |
| ADD-A-REWARD-NOT-IN-ERROR | `f61412ac2153` |
| LIVE-ATTENDANCE-KEEPS-PLACE | `90e8842e2d8d` |
| ATTENDANCE-HISTORY-KEEPS-PLACE | `153b44917942` |
| QUESTION-TAKES-NO-EARLY-PRESS | `1662eae00451` |
| DISCIPLINE-HELD-KEY-ONCE, after PRESS-SAID | `38c2fa16c755` |
| DISCIPLINE-UNDO-KEEPS-PLACE, after PRESS-SAID | `14571bede680` |
| REWARD-SUGGESTION-KEEPS-PLACE, after ADD-A-REWARD | `6a5d673afa1d` |
| TEST-QUESTION, after QUESTION | `5433775ecfc2` |
| REPEATED-MESSAGE, after both QUESTION patches | `40c458e3aeac` |

## F64 now reaches the end of a student's test

The newest main asks before the live proctor monitor submits a student's test (before, one press did it with no question). It asks through the shared question, so it has the shared fault: **"This ends the test now, and you cannot undo it" can be answered yes by the double press that asked it.** Unlinking a TEAMS class asks the same way. The 27 places are now **29**.

Seen in the real teacher app, classic view and new view, made-up students:

| Screen | "Submit the test" over the Submit button | Main `0d0883f236ff` | With the held patches |
|---|---|---|---|
| 390, eight tests in the list, double tap | **by scrolling alone, all of the button** | **the test is ended, unread** | still asks |
| 390, 820 and 1366, one test | only when the button is moved there | the test is ended, unread | still asks |

Under "Keep it open" the question goes unread on main; with the patches it still asks. At 1366 and 820 I found no way to bring "yes" there by scrolling. The unlink question was read, not pressed.

`QUESTION-TAKES-NO-EARLY-PRESS` cures it as it stands: nothing to cut.

# Part 24: measured again in CI's fonts (23 December)

**Everything on this page before this part was drawn in this container's font, Inter. CI draws text in DejaVu Sans, which is wider.** Found by the shared rig's lane; the rig is cured at `933dde7ac`. Below, "CI's fonts" means `tests/browser/support/ciFonts.conf`, and the browser was asked what it drew: DejaVu Sans for text, Liberation Sans for the Test screen's buttons, which name no font. Teachers' and students' own devices have neither font, so a share like 34% is a guide, not a promise.

**My measured faults all stand.** On main `0d0883f236ff`:

| Fault | In Inter | In CI's fonts |
|---|---|---|
| F65, real teacher app: "yes" over "Reset Test session", student passed | 34% at 1366 and 1440, 31% at 820, 12% at 390 | 34%, 31%, 8% |
| F65, "Reset Retest session", taking the retest | 40%, 36% at 820 | the same |
| F65, "Reset Test session", ready for the retest | 34%, 31%, 7% | the same |
| F65, "Reset Test session", waiting for a result | 21% at 1366 and 1440, 26% at 820 | **5%**, 26% |
| F66, by scrolling at 390: Cancel Session 59%, End Game 12%, Send texts 20% | as said | the same |
| F64, "Submit the test" over the monitor's Submit, 390, eight tests | all of it; the test is ended | the same |
| F63, four marks stack four messages; what they cover on Attendance History | as in its row | the same |

F65's earlier table came from a stand-in page; this one is the real app.

**What does not count as passed until it is run in CI's fonts:**
- Of the 27 browser jobs for the eleven on `c9734b4b6bbe`: accessibility ratchet, contrast and targets, contrast dark, keyboard and names, teacher large text 1 to 3, teacher screens sweep 1 to 3, math tools lab contrast, new teacher view, readability, both forced-colours jobs, Live Challenge, and any step of the journeys that measures a box.
- Every earlier layout check on this page by large text, text spacing, target size or clipping, F19 and P51 among them. **Not measured again yet.**

**Corrected by the lanes lead, 14:36 UTC:** Inter is not always the easier font. Text in "Segoe UI" is narrower on CI than in Inter, so a layout red seen in Inter may be false too. **Two held patches here were shaped by a layout red seen in Inter; each is looked at again in CI's fonts before it stands:**

| Patch | What was seen in Inter | Checked again |
|---|---|---|
| `DISCIPLINE-PRESS-SAID` | Undo is laid beside the buttons, above them on a phone, because with Undo in the row a mouse press was lost at 390 | its scene in the teacher screens sweep, among the 38 jobs now running |
| `STAAR-REFERENCES-WINDOW-FITS-ALONE` (F30) | the References window ended below a short screen. Its place and height are set in pixels, not by text | its own check, on main and with the patch, after the 38 jobs |

No patch of this lane was refused or withdrawn because of a layout red.

**What keeps its result, drawn in Inter:** private-controls (presses, requests and records; its P7 and P8 find the button's place each time, in whatever font); the STAAR graph rerun; every held-key, focus and saved-record check. `tests/platform`, `tests/tools`, the plain checks and the emulator suites draw nothing.

**Pictures** on this page are in Inter, except these, taken again in CI's fonts: the three of F63 and the two of F65 (now from the real teacher app, with a made-up student).

**Run on all fourteen, tree `d318b1e43175`, main `0d0883f236ff`:**

| Check | Result |
|---|---|
| `tests/platform` | **22,333 pass, 0 fail,** 2 skipped, exit 0. Not alone the whole time: a few short browser probes ran beside it |
| `test:rules` | 481 pass, exit 0 |
| `test:callable-isolation:emulator` | 5 pass, exit 0 |
| `test:test-cycle-certification` | 41 pass, exit 0 |
| `tests/tools`, plain checks, first load by content | running |
| 38 of CI's browser jobs, in CI's fonts (the 27 and the 17, joined) | queued |

The 38 run on the fourteen and today's main, not again on the eleven and `c9734b4b6bbe`: it is the tree that would land. A red will be split down to its patch and to main alone.

# Part 25: a first mark and a correction share one message (23 December)

**`slice-patches/ATTENDANCE-MARKS-SHARE-ONE-MESSAGE-AFTER-REPEATED-AND-FIRST-MARK.patch`** (F63, box a: it needs the first-mark words, which wait for the owner). **HELD**, for the integrator's word on `src/ui/Toast.jsx` too.

sha256 `6fa67f91f0073ca18e9585aadf4b7bd9653a660f4a44422fe1748de13b4945f5` (second cut; the first was `599561a5ff39`). On main `0d0883f236ff` with the two question patches, REPEATED-MESSAGE and ATTENDANCE-FIRST-MARK-WORDS under it: tree `c054fe843d82`. On all fourteen with the two joins: tree `fba3fabdb622ba30fece5cea6ceda40349a0f222`, `ledger:switches` exit 0.

**What the first cut got wrong, found by audit three:** two students who each have an extension that needs a look give the very same words, so the second message took the first one's place and a teacher could miss a student. The fault comes from REPEATED-MESSAGE (`980fc0664d75`); each such message now has a place of its own.

**So `980fc0664d75` must not land without this patch.** The two question patches, REPEATED-MESSAGE, ATTENDANCE-FIRST-MARK-WORDS and this one land together: the ledger is exit 0 for the five against main, and exit 1 for this one against its parent alone.

**What changes.** A plain "saved" message about attendance takes the place of the last one, whatever its words. **What keeps its own message:** a mark that failed to save, every time it fails, and every "1 extension would have shortened — review before changing", one for each mark, which no later mark pushes away.

**An existing test is edited, named here as the rule asks:** `tests/platform/attendanceFirstMarkWords.test.mjs` (this lane's own, from the patch under it), three expected values. The first mark, the correction and the Live Classroom mark each now also expect a third word, `'attendance'`, the place they share. The words a teacher reads are expected exactly as before, so it is stricter. Its old copy against this change is red at those three places and no other.

**Checked.** New unit test 5 of 5, through the app's own handler; the new one, two marks that each need a look, is red on the first cut. 12 deliberate breaks, all caught. Journey P9 has one check more, a first mark and then a correction: without the change two messages at 1440, 1366, 820 and 390 (exit 1), with it one (exit 0, 24 checks). Lint and theme colors exit 0.

| First load, compressed, by content | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| This patch adds | +20 | +20 | +33 |
| All fourteen | +210 | +215 | +218 |
| **All fifteen** | **+230** | **+235** | **+251** |

**Audit three: TAKE once the owner says yes** (`6fa67f91f007`, tree `c054fe843d82`). It measures the five that land together at +230, +235 and +251, the same as all fifteen, so the other ten add nothing to the first load. It runs the whole private-controls job on the five in CI's fonts.

After the 38 browser jobs on the fourteen, the jobs that load `Toast.jsx` or the attendance controls are run again with this one.

# Part 26: the Test patch's own check corrected (23 December)

**`TEST-QUESTION-TAKES-NO-EARLY-PRESS-AFTER-QUESTION.patch` is cut again: sha256 `024987bce24c013e9da85fbb89d6f05f0e2080ec6030893c3d3d616620c31c75`**, tree `b940d306960b` on main `0d0883f236ff` (was `2bece80ad579`). **Nothing in the app changes; only its check, P8.** Found by audit three in CI's fonts.

**What was wrong.** At 390, "Close retest" and "yes" overlap by 8 by 2 px at a rounded corner. P8 took that for "yes is under the button" and tapped it; the tap missed both. **An edit to the check, named:** `privateControlsJourneys.mjs`, `testQuestionJourney`: the overlap counts only if the button itself is what lies at that point; if not, the button is brought under "yes", as for the others. Every question is still pressed.

| P8, in CI's fonts, at 1440, 1366, 820 and 390 | Result |
|---|---|
| Old check, 390 | exit 1, that one line |
| Corrected check, with the patch | exit 0, 76 checks |
| Corrected check, main's Test screen | exit 1, 16 findings at every size |

The patches on top of it apply unchanged (REPEATED-MESSAGE: tree `8882342da072`). **All fifteen with the two joins: tree `cb0882fb269fdd66b00e4b50a026c487bc2c2dae`,** ledger and lint exit 0 (since then `fba3fabdb622`, part 25); it replaces `567bf9c701b6`, from which only P8's check differs. (For one commit, `141e7c2c7`, this line named the wrong tree, `b940d306960b`.)

**The 38 jobs run on the fourteen with the old check,** so private-controls is expected to be red there at that one line. It is run again on the fifteen.

**Three of the 38 were running when a script of this lane changed the folder they are named after (about 14:45). They are not run again,** as the lanes lead allowed if it could be shown that they read nothing from it:
- The runner builds each job from a recorded tree in git, not from the folder. All three logs open with `at d318b1e431758cf8bea02b4e87c872f451462de7`, 14:35:38 to 14:35:44.
- The two still running (ratchet; contrast and targets) were compared with that tree at 14:49: 0 differences in 9,243 files.
- A job cannot see the folder: its `/tmp`, where the folder lies, is its own. Looked up from inside a running job: no such directory.
- The one thing a job takes from the folder is `functions/node_modules`: no file in it is newer than 14:35.
- The third (contrast dark) had ended at 14:49, so its files were not compared; the other three points hold for it.

**A correction to parts 18 and 20: landing file 02 does not need the question patch.** Audit three: in CI's fonts, main with 02 passes private-controls by itself. The red both of us saw came from this container's font. The fault it led us to is real, on main, in CI's fonts too.

# Part 27: the math fonts in this lane's own runs (23 December)

**Yes, this lane is affected, in the checks it ran by hand; not in the 38 jobs.** Its worktrees shared one `node_modules` through a symlink. Asked today, the teacher test server refused a formula font there (403); with a real copy it serves it (200). The spare worktree now has a real copy (hard links), and every later hand run uses one.

| Result | Drawn with the right math fonts? | Standing |
|---|---|---|
| The 38 browser jobs through `ci.mjs` (and the 27 before them) | Yes: each job has the packages mounted as a real folder. The three running at 15:00 UTC were asked: each test server gave the formula font whole (200, 26,272 bytes). The others are made the same way and were not asked | not affected by this |
| P7, P8, P9, the proctor monitor, the attendance messages, Live Challenge's and family texts' questions, log out | No, but no formula is on what was measured or pressed | stand |
| `staarModeJourneys.mjs`, run by itself three times (part 23) | No | **waits**: it is a step of `pass3-student-journeys`, one of the 38 |
| Teacher screens sweep run by hand (parts 15 and 16) | No | **waits**: its three jobs are among the 38 |
| `STAAR-REFERENCES-WINDOW-FITS-ALONE`, its own check: it asks where the last formula ends | No | **waits**, run again with both kinds of font right after the 38 |
| Older layout rows about screens with math, seen on the test server and not on a built page (F30, F31, F45, F52 among them) | No | **not counted** until seen again |

Contrast, keyboard, names, focus and saved records do not depend on a formula's size and keep their results.

# Part 28: main moved to `dc8f618d28a3` (23 December)

**All fifteen apply unchanged, every sha256 the same.** No file they touch moved. The five that land together: tree `77e95a255ced`, ledger exit 0. All fifteen with the two joins: tree `206696f23ea48beccf670ebbadc191f07b107f48`, `ledger:switches` exit 0, lint exit 0.

| Patch | Tree on `dc8f618d28a3` |
|---|---|
| TEKS-COURSE-CHOSEN-SAID | `05f509a65c98` |
| TEKS-PATHWAY-KEEPS-PLACE | `f97a5b1da933` |
| TEKS-PATHWAY-WORDS | `b0767bf2aa94` |
| DISCIPLINE-PRESS-SAID | `73cd6f6bfe11` |
| ATTENDANCE-FIRST-MARK-WORDS | `ca637fc06aa3` |
| ADD-A-REWARD-NOT-IN-ERROR | `265ff42fe86a` |
| LIVE-ATTENDANCE-KEEPS-PLACE | `61cd9f239b8a` |
| ATTENDANCE-HISTORY-KEEPS-PLACE | `754061a5887f` |
| QUESTION-TAKES-NO-EARLY-PRESS | `abbc81663bf4` |
| DISCIPLINE-HELD-KEY-ONCE, after PRESS-SAID | `22ac1cc32999` |
| DISCIPLINE-UNDO-KEEPS-PLACE, after PRESS-SAID | `a24e771583ec` |
| REWARD-SUGGESTION-KEEPS-PLACE, after ADD-A-REWARD | `8d33e2336f98` |
| TEST-QUESTION, after QUESTION | `1dfff45cbb26` |
| REPEATED-MESSAGE, after both QUESTION patches | `4c2f6befa9df` |
| ATTENDANCE-MARKS-SHARE-ONE-MESSAGE, after those four | `77e95a255ced` |
| STAAR-REFERENCES-WINDOW-FITS-ALONE | `e0508acb145b` |

**The browser list on the fourteen was stopped at 10 of 38: 10 passed, 0 failed** (tree `d318b1e43175`, main `0d0883f236ff`, CI's fonts, math fonts right): accessibility ratchet; contrast and targets; contrast dark; keyboard and names; teacher large text 1 to 3; teacher screens sweep 1 to 3. The merge changed the answer checking that nearly every page is built with, so nearly every job would have had to run again. All 38 now run on the fifteen and `dc8f618d28a3`, two at a time.

**The two patches that waited for CI's fonts:**
- **`DISCIPLINE-PRESS-SAID` stands.** Its scene is in the teacher screens sweep, whose three jobs pass above.
- **`STAAR-REFERENCES-WINDOW-FITS-ALONE` stands** (same sha256, `8fc692281bf8`). Its own check on `dc8f618d28a3`, both kinds of font right, at 1366 wide and 560, 633, 768 and 900 tall. Main: exit 1, the last formula is cut at 560 and 633. With the patch: exit 0, in view at all four.

**Running on the fifteen:** `tests/tools`, the plain checks, first load by content, `tests/platform` by itself, then the 38 jobs.

# Part 29: main moved to `c31cb695c453` (23 December, 16:42 UTC)

**All fifteen apply unchanged, every sha256 the same.** The merge touches no file that a patch touches, and the fifteen make exactly the same change as before (same git patch id on both mains). No patch here touches the server files, the Path bank, a lesson file or `fakeServer.js`. The five that land together: tree `ae8232c1b5e0`, ledger exit 0. All fifteen with the two joins: tree `d9d1fb5622dc346c8fe5dc4453e4c781a9231aa2`, `ledger:switches` exit 0, lint exit 0.

| Patch | Tree on `c31cb695c453` |
|---|---|
| TEKS-COURSE-CHOSEN-SAID | `ee1940228d06` |
| TEKS-PATHWAY-KEEPS-PLACE | `0929c3ac6f69` |
| TEKS-PATHWAY-WORDS | `12222ab4e96b` |
| DISCIPLINE-PRESS-SAID | `69cb5c61cb3e` |
| ATTENDANCE-FIRST-MARK-WORDS | `14294faaadea` |
| ADD-A-REWARD-NOT-IN-ERROR | `cdf23acd16fc` |
| LIVE-ATTENDANCE-KEEPS-PLACE | `9104a0e041fa` |
| ATTENDANCE-HISTORY-KEEPS-PLACE | `eb4bcf018b6b` |
| QUESTION-TAKES-NO-EARLY-PRESS | `46794a60ff88` |
| DISCIPLINE-HELD-KEY-ONCE, after PRESS-SAID | `1855362bd319` |
| DISCIPLINE-UNDO-KEEPS-PLACE, after PRESS-SAID and with its records join | `5b7514b24168` |
| REWARD-SUGGESTION-KEEPS-PLACE, after ADD-A-REWARD | `cd64fb53afc3` |
| TEST-QUESTION, after QUESTION | `ce1ac953128e` |
| REPEATED-MESSAGE, after both QUESTION patches | `97e18b71e584` |
| ATTENDANCE-MARKS-SHARE-ONE-MESSAGE, after those four | `ae8232c1b5e0` |
| STAAR-REFERENCES-WINDOW-FITS-ALONE | `56f9dc64c701` |

The ledger exits 0 for every row. Undo after PRESS-SAID needs `records-joins/PRESS-SAID+UNDO.patch`; without it the tree is `6bcc9e80ff35` and the ledger exits 1. The other STAAR patches on this branch were not tried on this main.

**Results of the fifteen on `dc8f618d28a3`** (tree `206696f23ea4`), the main before this one:

| Check | Result |
|---|---|
| `tests/tools` | exit 0: 2,031 pass, 0 fail |
| CI's plain checks | every one exit 0, `ledger:switches` and lint among them |
| `tests/platform`, no other suite beside it | exit 0: 22,376 pass, 0 fail, 2 skipped |
| First load, gzip with names held still | sign-in +231, Student Home +236, Teacher Home +252 bytes |
| The 38 browser jobs, CI's fonts | running: 3 passed, 0 failed, 35 to come (16:42) |

First load is one byte more on each page than part 25 says (+230, +235, +251, on an older main). The patches did not change.

**All 38 browser jobs load a file this merge changed.** The app's own pages import `sectionDeadline.mjs`, `studentSubmissionDisposition.mjs` and `submissionIngestion.mjs` from `functions/shared`, so the change reaches the browser although nothing under `src/` but the Path manifest moved. Counted by following the imports of the 132 test pages: 110 reach a changed file, and every job opens at least one of them. The count follows import lines only and matches pages to jobs by name, so it may count a job too many.

# Part 30: the second run on `c31cb695c453`: which browser jobs need it (23 December)

**The lanes lead's call.** The goal lane built both mains and compared all 740 built files: only `assets/PathCoverageAudit.js` differs. So a job on built pages stands. After the running list ends, two kinds of job run again: (a) those that run the changed server code through `fakeServer.js`, and (b) those that open a screen the fifteen patches change. This narrows what part 29 says.

**No function that changed is called from `src/`.** They are `decideSubmissionIngestion`, `classifyCapturedSubmission` and the new `teacherHadWarmupOpenAt`. Outside `functions/`, only `tests/browser/teacherWorkflow/fakeServer.js` calls them (the first and the last; the second is called by the first). So part 29's 110 test pages load the changed text, and only pages served by `fakeServer.js` can run it.

| Runs again | Why |
|---|---|
| `teacher`, `teacher-case-review`, `teacher-drafts`, `district-id`, `honors-ccmr`, `radical-server-grading`, `private-controls`, `app-urls`, `student-grade-journeys`, `pass3-student-journeys` | (a) teacherWorkflow journeys, on `fakeServer.js`. `private-controls` is (b) too: Tests, attendance and the questions |
| `pass3-student-screens-2` | (a) three of its checks open the teacherWorkflow app: the new student view's bar and secure test, and the algebra step |
| `browser-teacher-a11y-sweep` 1 to 3 | (b) Conduct, live attendance and TEKS scenes; this lane's own scenes are in it |
| `browser-teacher-large-text` 1 to 3, `browser-accessibility-ratchet`, `browser-accessibility-contrast-and-targets`, `browser-accessibility-contrast-dark`, `forced-colours/desktop`, `forced-colours/phone` | (b) the certified teacher screens: Attendance History, Discipline Tracker, TEKS & Mastery with its pathway |
| `browser-accessibility-new-teacher-view` | (b) the same panels inside the new teacher view |
| `browser-accessibility-keyboard-and-names` | (b) its landmarks check opens Secure Exams with a Test in it |
| `browser-readability` | (b) opens Secure Exams. The weakest reason here: its school has no Test |
| `live-challenge-option-b/browser` | (b) the rewards list editor |
| `pass3-test-cycle-rich-tools`, `pass3-test-cycle-lifecycle` | (b) the Test controls |
| `student-runtime`, `student-runtime-4` | (c) `mathEntryContract.mjs` and `closedQuestionEnter.mjs` read lesson files that changed |

**(c) was added at the lead's second message: jobs that read a changed lesson file or the Path bank.** It also covers these (b) jobs, whose checks or the screen lists they share name the Path bank: the teacher sweep, large text, ratchet, both contrast jobs, keyboard and names, new teacher view, readability, forced colours, Live Challenge and both Test Cycle jobs. The one built file that differs, Administration's Path content coverage, is one of the certified teacher scenes (`accessibilityTeacherScreens.mjs`, line 449), so jobs that walk those scenes load it.

**Not run again (8); their results on `dc8f618d28a3` stand:** `student-runtime-2`, `student-runtime-3`, `pass3-student-screens`, `student`, `student-representations`, `accommodation-review`, `work-view-opener-cover`, `browser-accessibility-math-tools-lab-contrast-dark`. Most of their pages load the shared message box (`Toast.jsx`), which a patch changes, but the merge did not touch it. `work-view-opener-cover` opens the teacherWorkflow app only to measure where things are.

This was sorted by reading the checks and their imports, not by recording what each job calls. The list was checked against the runner: 30 jobs, 141 commands, tree `d9d1fb5622dc`.

**Changed at 16:55 UTC, on the lead's later rule: no job is run twice.** A job that has finished keeps its result on the tree it ran on; a job that had not started runs once, on the newest main. So the 38 rest on two trees, and the table above says only why a job needs the newest one:

| Jobs | Main | Tree of the fifteen | Rig |
|---|---|---|---|
| Finished before the change: `browser-accessibility-ratchet`, `-contrast-and-targets`, `-contrast-dark`, `-keyboard-and-names`, all four passed; and `browser-teacher-large-text` 1 and 2 if they pass (running at 16:55) | `dc8f618d28a3` | `206696f23ea4` | `0464cf0ad` |
| Every other job, the eight that did not need it among them | `c31cb695c453` | `d9d1fb5622dc` | `5b720c821` |

The newer rig cures a fault that could make a false red when two jobs run at once: they shared build caches. It cannot make a false pass. Any red on the older rig is run again on the newer one before it is believed.

# Part 31: main moved to `6cfea1a5890e`, and this lane's browser list was short (23 December, 17:19 UTC)

**All fifteen apply unchanged on `6cfea1a5890e`, every sha256 the same.** The merge changes `functions/authoringFunctions.js`, its ledger record, a ledger note and three platform tests; no patch here touches any of them. Those three tests pass on the fifteen: 29 of 29, exit 0. The ledger exits 0 for every row, and `ledger:switches` exits 0 on the whole stack.

| Patch | Tree on `6cfea1a5890e` |
|---|---|
| TEKS-COURSE-CHOSEN-SAID | `1c733cae1bcd` |
| TEKS-PATHWAY-KEEPS-PLACE | `5e6b3fe50455` |
| TEKS-PATHWAY-WORDS | `54a7d2162b38` |
| DISCIPLINE-PRESS-SAID | `3d1f1a6e109a` |
| ATTENDANCE-FIRST-MARK-WORDS | `87f9c8059178` |
| ADD-A-REWARD-NOT-IN-ERROR | `f6ee3d6cf9fb` |
| LIVE-ATTENDANCE-KEEPS-PLACE | `8aa82afb1cbb` |
| ATTENDANCE-HISTORY-KEEPS-PLACE | `f0c4252cd0ce` |
| QUESTION-TAKES-NO-EARLY-PRESS | `9f1d1c592dcf` |
| DISCIPLINE-HELD-KEY-ONCE, after PRESS-SAID | `bbdf2fef4a2a` |
| DISCIPLINE-UNDO-KEEPS-PLACE, after PRESS-SAID and with its records join | `a2ae3c21e0c2` |
| REWARD-SUGGESTION-KEEPS-PLACE, after ADD-A-REWARD | `f515569c4597` |
| TEST-QUESTION, after QUESTION | `cf823c816b61` |
| REPEATED-MESSAGE, after both QUESTION patches | `a469f68d45d0` |
| ATTENDANCE-MARKS-SHARE-ONE-MESSAGE, after those four (the five that land together) | `6177aae2cdad` |
| STAAR-REFERENCES-WINDOW-FITS-ALONE | `f9b19ecdd89b` |
| **All fifteen with the two joins** | `5390c786701181f724b51d566e4e14cb9b7825c4` |

**The list of 38 browser jobs was 34 short.** CI would run **72** browser jobs for these fifteen patches (the runner's list with no filter). The 38 were picked by hand, as the jobs whose checks open a changed screen. **So no patch here has passed every browser job CI would run, whatever an earlier part says of "the 38".** The 34 missing: `browser-accessibility-math-tools-lab`, `browser-accessibility-math-tools-lab-contrast`, `browser-focus-not-obscured`, `browser-keyboard-sweep/chromebook-1`, `browser-keyboard-sweep/chromebook-2`, `browser-keyboard-sweep/chromebook-3`, `browser-keyboard-sweep/phone-1`, `browser-keyboard-sweep/phone-2`, `browser-keyboard-sweep/phone-3`, `browser-large-text/1`, `browser-large-text/2`, `browser-large-text/3`, `certify/capabilities`, `pass3-graph-feature-rush`, `pass3-graph-the-line`, `pass3-live-challenge-shell`, `pass3-systems-rush-screens`, `pass3-secure-screens`, `radical-step-algebra/misses`, `radical-step-algebra/solves`, `radical-step-algebra/versions`, `radical-workshop`, `response-formats`, `every-question-renders`, `question-editor`, `restored-draft-focus`, `step-algebra-operand`, `student-replays`, `student-teaching`, `submit-and-finish`, `teams-family-emails`, `forced-colours-lab/desktop`, `forced-colours-lab/phone`, `work-view-matrix`.

They run on the fifteen after the present list, on the same main and tree (`c31cb695c453`, `d9d1fb5622dc`), each once.

**The emulator suites were short too.** `full-platform-suite.yml` runs 38 emulator commands besides the platform tests; this lane ran `test:rules` and `test:callable-isolation`, and `test-cycle-certification` by itself. By their imports, none of the 38 loads a file the fifteen change (all are screens, their styles and tests), so a red there would not come from them. The rest are run after the browser jobs, one at a time.

# Part 32: main moved to `716113f5d045` (23 December, 18:18 UTC)

**All fifteen apply unchanged, every sha256 the same.** The merge changes two marking files under `functions/shared`, their ledger records, a note and one new test; no patch here touches them. The new test passes on the fifteen: 8 of 8, exit 0. The ledger exits 0 for every row, and `ledger:switches` exits 0 on the whole stack (full tree `cff6f5a84561dee0cf7e00c2c3d2ff2c75347a4c`).

| Patch | Tree on `716113f5d045` |
|---|---|
| TEKS-COURSE-CHOSEN-SAID | `44bfddd1d8bf` |
| TEKS-PATHWAY-KEEPS-PLACE | `b05bb7421efc` |
| TEKS-PATHWAY-WORDS | `a41f2aa57e86` |
| DISCIPLINE-PRESS-SAID | `f29c9db0b2cb` |
| ATTENDANCE-FIRST-MARK-WORDS | `20125eed04de` |
| ADD-A-REWARD-NOT-IN-ERROR | `d5d598904d12` |
| LIVE-ATTENDANCE-KEEPS-PLACE | `8d9a7e130658` |
| ATTENDANCE-HISTORY-KEEPS-PLACE | `eb622a696179` |
| QUESTION-TAKES-NO-EARLY-PRESS | `f09f881b483b` |
| STAAR-REFERENCES-WINDOW-FITS-ALONE | `44d7c4bebc31` |
| DISCIPLINE-HELD-KEY-ONCE, after PRESS-SAID | `8b54f7541241` |
| DISCIPLINE-UNDO-KEEPS-PLACE, after PRESS-SAID and with its records join | `43de71680c7d` |
| REWARD-SUGGESTION-KEEPS-PLACE, after ADD-A-REWARD | `9e106ffd494e` |
| TEST-QUESTION, after QUESTION | `f4e5f13d4d96` |
| REPEATED-MESSAGE, after both QUESTION patches | `e37c94db313c` |
| ATTENDANCE-MARKS-SHARE-ONE-MESSAGE, after those four (the five that land together) | `9658116f353a` |
| **All fifteen with the two joins** | `cff6f5a84561` |

**Browser jobs: 21 of CI's 72 passed, 0 failed (18:18 UTC).** Six on `dc8f618d28a3` (part 30) and 15 on `c31cb695c453`, tree `d9d1fb5622dc`: `browser-teacher-large-text/3`, `browser-teacher-a11y-sweep` 1 to 3, `browser-accessibility-math-tools-lab-contrast-dark`, `browser-accessibility-new-teacher-view`, `live-challenge-option-b/browser`, both `pass3-test-cycle` jobs, `student-runtime` 1 to 4, `pass3-student-screens`, `accommodation-review`.

**Which jobs need this main, on the lead's ruling of 18:21 (18:22 UTC).** Eight lanes compared the builds: two built files differ, `stepAlgebraEquationVerdict.js` and `editorPreflightWorker.js`, neither in the first load. A job not yet started runs once on `716113f5d045`. A finished job stands, unless it marks a step-algebra or radical step, opens one of the named step tools, or runs the question editor's check or Pre-Flight.

| Finished on an older main, runs again on `716113f5d045` | Why |
|---|---|
| `browser-accessibility-ratchet`, `browser-accessibility-contrast-and-targets`, `browser-accessibility-contrast-dark`, `browser-teacher-large-text/1`, `browser-teacher-a11y-sweep/2` | walk the Pre-Flight review, its Check step too; the first two also open step algebra |
| `browser-accessibility-keyboard-and-names` | works the systems workspace by keyboard |
| `browser-accessibility-math-tools-lab-contrast-dark` | opens nearly every tool in the lab |
| `pass3-test-cycle-rich-tools` | works step algebra in a Test |
| `student-runtime` 1 to 4, `pass3-student-screens`, `pass3-student-screens-2` (still running when this was written) | step algebra, the Representation Bridge, the systems workspace |

**Five more run again (18:23 UTC), on the lead's addition: a job that cannot be placed runs again.** `browser-teacher-large-text` 2 is named by the lead. `browser-teacher-large-text` 3, `browser-teacher-a11y-sweep` 1 and 3 and `browser-accessibility-new-teacher-view` do not walk Pre-Flight, but they open Math Tools, the student simulator or the demo lesson, or may, and which tool those show was not settled.

**`teacher` runs again too:** its journeys draw the test school's own questions, and whether a step tool is among them was not settled. So it and `pass3-student-screens-2`, both running on `c31cb695c453`, were stopped at about 18:24 with no result, and start over on the new main.

**All 72 now run on `716113f5d045`, tree `cff6f5a84561` (18:25 UTC).** The lead turned the rule round: every finished job runs again unless a search of its driver, helpers and pages shows none of the step tools. Three were to stand (`live-challenge-option-b/browser`, `pass3-test-cycle-lifecycle`, `accommodation-review`). Their drivers and helpers were searched and are clean, but not the pages they open, and together they took about seven minutes, so they run again too, last. 69 started at 18:24; the three follow. The earlier passes stay on this page as evidence for their own mains.

# Part 33: main moved to `7ce89961f5ce` (23 December, 19:18 UTC)

**All fifteen apply unchanged, every sha256 the same.** The merge changes 18 files, step credit in the algebra tools among them; no patch here touches any of them or their ledger records. The ledger exits 0 for every row, and `ledger:switches` exits 0 on the whole stack (full tree `1ac33f7582e7965485a8161752759b58c899973a`).

| Patch | Tree on `7ce89961f5ce` |
|---|---|
| TEKS-COURSE-CHOSEN-SAID | `45b3b3a9e69d` |
| TEKS-PATHWAY-KEEPS-PLACE | `705a6cc22113` |
| TEKS-PATHWAY-WORDS | `bcb7960fbc9d` |
| DISCIPLINE-PRESS-SAID | `b98b18206973` |
| ATTENDANCE-FIRST-MARK-WORDS | `f8cf7440e869` |
| ADD-A-REWARD-NOT-IN-ERROR | `406a8d313626` |
| LIVE-ATTENDANCE-KEEPS-PLACE | `ac31a252b1d2` |
| ATTENDANCE-HISTORY-KEEPS-PLACE | `b59504b9f6b6` |
| QUESTION-TAKES-NO-EARLY-PRESS | `cfb904f4a514` |
| STAAR-REFERENCES-WINDOW-FITS-ALONE | `1a0f2561c4bb` |
| DISCIPLINE-HELD-KEY-ONCE, after PRESS-SAID | `98039db6106a` |
| DISCIPLINE-UNDO-KEEPS-PLACE, after PRESS-SAID and with its records join | `8b49bedb1cc8` |
| REWARD-SUGGESTION-KEEPS-PLACE, after ADD-A-REWARD | `5f49f0a7df0e` |
| TEST-QUESTION, after QUESTION | `0fb54de58b6a` |
| REPEATED-MESSAGE, after both QUESTION patches | `82d3a7e9c63c` |
| ATTENDANCE-MARKS-SHARE-ONE-MESSAGE, after those four (the five that land together) | `75ae28d5f93c` |
| **All fifteen with the two joins** | `1ac33f7582e7` |

**The browser list stays on `716113f5d045`, tree `cff6f5a84561`, until it ends.** At 19:18 UTC 7 of 72 had passed, 0 failed: `browser-accessibility-ratchet`, `-contrast-and-targets`, `-contrast-dark`, `-keyboard-and-names`, `browser-large-text` 1 to 3.

**Which jobs were moved (19:23 UTC).** Between the two mains three built files differ in what they do: the step solver, multi-relation algebra and the linear-intercepts screen. The lead granted that a job not yet started which opens one of these, or marks a step through a server, runs once, on the newest main, and not on `716113f5d045` first.

- **Finish on `716113f5d045`, tree `cff6f5a84561`, and stand:** `pass3-test-cycle-lifecycle`, `pass3-graph-feature-rush`, `pass3-systems-rush-screens`, `pass3-graph-the-line`, `accommodation-review`, `teams-family-emails`. Their drivers, helpers and pages under `tests/` were searched, ignoring case, for step algebra, step-by-step algebra, step solver, Solver Race, multi-relation, linear intercepts, `equationWorkspacePlanner` and `stepAlgebraDriver`: nothing, but for one comment in the shared touch helper.
- **Run on `7ce89961f5ce`, tree `1ac33f7582e7`: the other 66.** The search finds a step tool behind 54 of them. For 12 it finds none and they are moved for doubt: `teacher`, `teacher-drafts`, `question-editor`, `honors-ccmr`, `submit-and-finish`, `private-controls`, `restored-draft-focus`, `app-urls`, `every-question-renders`, `student-grade-journeys`, `pass3-student-journeys` (the test school's own lessons hold a Step Algebra question, or the check opens questions from data) and `capabilities` (its script is not under `tests/browser`).
- **Ten of the 66 ran, or are running, on `716113f5d045` too:** the seven above, and `browser-teacher-large-text` 1 (passed), 2 and 3 (running). Those results stay as evidence for that main.

**After the browser list:** `tests/platform` and the emulator suites once, on all fifteen, on the newest main.

# Part 34: main moved to `5083a3cd6aac`; two attendance patches cut again, records only (23 December, 19:46 UTC)

**Two patches did not apply as they were.** The merge gives `attendanceExtensionControls.js` its first ledger record; both patches had created that same file. Cut again from main's file, main's two entries untouched:

| Patch | Old sha256 | New sha256 |
|---|---|---|
| ATTENDANCE-FIRST-MARK-WORDS | `bf6d36f7ae73` | `22f7be631cf30aae310c93073411a563e5f6a4651b4bc61a4a4995a82db4f303` |
| ATTENDANCE-MARKS-SHARE-ONE-MESSAGE-AFTER-REPEATED-AND-FIRST-MARK | `6fa67f91f007` | `354c91e9128b6662fa947659a81e40eef840ba5fe2728ad5c825ffff71efe7d2` |

**Only that one record differs.** What the fifteen change under `src/` and `tests/` is the same change as on `7ce89961f5ce` (same git patch id). The merge also edits `attendanceExtensionControls.js` itself, two lines far from this lane's. The new files apply from `5083a3cd6aac` on, not on older mains. **Audit three confirmed both at 20:06 UTC:** same trees, ledger exit 0, only the record moved, 1,052 related tests pass. The owner's yes is still needed.

**The other thirteen apply unchanged, same sha256.** On all fifteen: `ledger:switches` exit 0, lint exit 0, and 142 of 142 in the platform tests of attendance, messages, questions and the merge's own two (`teacherScreenClasses`, `feedbackReleaseHold`). Full tree `b0312991a5e545371eaadba19f661ad5281ca64f`.

| Patch | Tree on `5083a3cd6aac` |
|---|---|
| TEKS-COURSE-CHOSEN-SAID | `a325230e12c4` |
| TEKS-PATHWAY-KEEPS-PLACE | `5110d7bbb0f8` |
| TEKS-PATHWAY-WORDS | `e266d9279547` |
| DISCIPLINE-PRESS-SAID | `668b511f820c` |
| ATTENDANCE-FIRST-MARK-WORDS | `2a60a6f3cf19` |
| ADD-A-REWARD-NOT-IN-ERROR | `d3ffbf99c110` |
| LIVE-ATTENDANCE-KEEPS-PLACE | `ba90dbfb28ea` |
| ATTENDANCE-HISTORY-KEEPS-PLACE | `5cb3247cab97` |
| QUESTION-TAKES-NO-EARLY-PRESS | `4d544ea98340` |
| STAAR-REFERENCES-WINDOW-FITS-ALONE | `1013bf4d34fa` |
| DISCIPLINE-HELD-KEY-ONCE, after PRESS-SAID | `77f89ac505e0` |
| DISCIPLINE-UNDO-KEEPS-PLACE, after PRESS-SAID and with its records join | `fd004a87f206` |
| REWARD-SUGGESTION-KEEPS-PLACE, after ADD-A-REWARD | `402681e9fcb5` |
| TEST-QUESTION, after QUESTION | `078bebcfa5ee` |
| REPEATED-MESSAGE, after both QUESTION patches | `1ada2e759fd9` |
| ATTENDANCE-MARKS-SHARE-ONE-MESSAGE, after those four (the five that land together) | `1a1624c64d73` |
| **All fifteen with the two joins** | `b0312991a5e5` |

**The six jobs on `716113f5d045`: 5 passed, 1 red that is known.** `teams-family-emails` exits 1. Two of its three checks, `teamsEmailPage.mjs` and `teamsReportCardPage.mjs`, exit 9 with every line `ok` and the runner's `REACHED` warning; the third passes. That is exactly the row in the rig's `KNOWN-LOCAL-RESULTS.md`: the checks answer the outside address themselves, and nothing got out. It was not run again here on main alone.

**The browser list is split once more,** by what this merge truly reaches: the teacher test school (`fakeFirestore.js`, `fixture.js`), Teacher Home, the teacher workspace, the class bar, Pre-Flight and the student drawer. `classModel.mjs` changes only for a class marked `sharesPeriod`, which only teacher screens set, so no server job is added for it.

- **Stand on `716113f5d045` (6):** `pass3-test-cycle-lifecycle`, `pass3-graph-feature-rush`, `pass3-systems-rush-screens`, `pass3-graph-the-line`, `accommodation-review`, `teams-family-emails`.
- **Run on `7ce89961f5ce`, tree `1ac33f7582e7` (26):** `browser-keyboard-sweep/chromebook-1`, `browser-keyboard-sweep/chromebook-2`, `browser-keyboard-sweep/chromebook-3`, `browser-keyboard-sweep/phone-1`, `browser-keyboard-sweep/phone-2`, `browser-keyboard-sweep/phone-3`, `certify/capabilities`, `browser`, `pass3-test-cycle-rich-tools`, `pass3-live-challenge-shell`, `student-runtime`, `student-runtime-2`, `student-runtime-3`, `student-runtime-4`, `pass3-student-screens`, `radical-step-algebra/solves`, `radical-step-algebra/versions`, `radical-step-algebra/misses`, `radical-workshop`, `response-formats`, `every-question-renders`, `student`, `student-teaching`, `student-replays`, `student-representations`, `work-view-matrix`.
- **Run on `5083a3cd6aac`, tree `b0312991a5e5` (the other 40).** `pass3-student-journeys` has a new check there, `colleagueClassJourneys.mjs`.

This replaces the lists in part 33. `browser-accessibility-ratchet` and `browser-accessibility-contrast-and-targets` were running on `7ce89961f5ce` when main moved; they finish there and run again.

**Browser jobs at 21:46 UTC on `7ce89961f5ce`, tree `1ac33f7582e7`: 20 of 26 passed, 0 failed, 6 not finished.** The run was stopped by this machine's two-hour limit, not by a failure, and carries on from where it was. Not finished: `student`, `student-teaching`, `student-replays`, `every-question-renders`, `student-representations`, `work-view-matrix`. The 40 on `5083a3cd6aac` come after them; none has started.

**Browser jobs at 23:46 UTC: 39 passed, 0 failed, 27 to go.** On `7ce89961f5ce`, tree `1ac33f7582e7`, all 26 passed (exit 0). On `5083a3cd6aac`, tree `b0312991a5e5`, 13 of 40 passed: `browser-accessibility-ratchet`, `-contrast-and-targets`, `-contrast-dark`, `-keyboard-and-names`, `browser-large-text/1` to `/3`, `browser-teacher-large-text/1` to `/3` and `browser-teacher-a11y-sweep/1` to `/3`. The two-hour limit stopped the run again; the other 27 carry on from there.

# Part 35: the owner's yes to the eight groups (Q347), read against these patches (24 December, 00:52 UTC)

The yes is on `docs/commercial/owner-decisions.md` at `915c89bdc`; the page it answers is `owner-polish-eight-groups.md` at `dd806fbbd`. It is a yes to merge once checks are clean. It is not a release, a deploy or a switch. This lane's rows on that page: 226, 377, 469, 521, N78.

First-load bytes are by content with names held still, against main `5083a3cd6aac` (sign-in 135,432, student Home 696,162, teacher Home 807,163), in the order sign-in / student Home / teacher Home. Every tree below is on that main, ledger exit 0.

| Row | Patch | sha256 | Audit | Tree | Bytes | In the yes? |
|---|---|---|---|---|---|---|
| 469 | ATTENDANCE-FIRST-MARK-WORDS | `22f7be631cf3` | three: CONFIRMED | `2a60a6f3cf19` | 0 / 0 / +5 | **Yes.** Can land alone |
| N78 | ADD-A-REWARD-NOT-IN-ERROR | `2aa3e0ded34d` | three: TAKE | `d3ffbf99c110` | 0 / 0 / 0 | **Yes.** Can land alone |
| 377 (part) | TEKS-PATHWAY-WORDS | `6fbb15718fa9` | three: CONFIRMED | `e266d9279547` | 0 / 0 / 0 | **Yes to the row; the new words are not on the page** (1 below) |
| 521 | REPEATED-MESSAGE, then ATTENDANCE-MARKS-SHARE-ONE-MESSAGE | `980fc0664d75`, `354c91e9128b` | three: TAKE, CONFIRMED | `1a1624c64d73`, all five | +232 / +240 / +258, all five | **Yes to the row, but it cannot land as cut** (2 below) |
| 510 | QUESTION- and TEST-QUESTION-TAKES-NO-EARLY-PRESS | `6b7eff81b5ac`, `024987bce24c` | three: TAKE, CONFIRMED | `078bebcfa5ee` | +143 / +151 / +150 | **No.** Row 510 is on the "still to answer" list |
| 226 | STAAR-COLOUR-CHOICES, three patches, after STAAR-REFERENCES-WINDOW-FITS-ALONE | `4f10b0706e7f`, `bfa406e26754`, `98977331eca1`, after `8fc692281bf8` | the lead's: TAKE on the earlier cuts; only one ledger record differs since | `748835d7062b` | 0 / 0 / 0 | **In part, and it clashes with row 491** (3 below) |

**The five that land together still wait.** Three of them are in the yes (469 and 521). The two for row 510 are not, and 521's first patch does not apply without them. The clash is in a ledger record and a browser test, not in the product code.

## What needs a new yes, or a ruling

1. **377, the words.** The page gives only the row's number, and the polish list gives only today's words. The owner may not have read the new ones, such as "Not available yet" for "planned registry". All of them are in `docs/plans/switch-ledger/notes/teks-pathway-words.md`, inside the patch.
2. **521 needs row 510, or a new cut.** Either the owner says yes to 510 and to the bytes of the five, and the audited patches land as they are; or 521 is cut again without 510, with a new audit and new runs. By subtraction, not by a build, that cut would add about +89 / +89 / +108. The bytes are on the long list under group 33, not on the page the owner answered. **Also not on the page:** `980fc0664d75` makes any success message that repeats word for word take its own place again, on every screen, not only in attendance.
3. **226 and 491 both mend the STAAR answer box in a colour choice, in the same lines.** `STAAR-ANSWER-BOX-COLOURS` (`3c7a8f2ddc20`, row 491, the question-screen lane) and this set do not apply together, in either order. One has to go, or be cut again on the other.
4. **226 changes more than its row says.** The row is about buttons that cannot be seen in a colour choice. The third patch also changes the **Default** look on the STAAR screen: a lighter teal with dark words in the dark theme, a darker red for "Not quite", grey edges on the boxes. In a colour choice, right and wrong lose some of their colour and keep their words. Q225 asked for the pictures to be brought before a merge.

## What ran, and what is owed

| Rows | Ran | Owed |
|---|---|---|
| 469, 521, 510, N78, 377 (inside all fifteen) | Platform suite 22,376 pass, 0 fail, tools 2,031 and plain checks exit 0, on `dc8f618d28a3`, tree `206696f23ea4`. Browser jobs: 26 of 26 on `7ce89961f5ce`, tree `1ac33f7582e7`; the 40 on `5083a3cd6aac`, tree `b0312991a5e5`, are running, none failed. Audit three ran `private-controls` whole on the five as first cut, on `0d0883f236ff`, tree `c054fe843d82`: exit 0 | The rest of the 40, `private-controls` among them; then platform, tools, plain checks and the 38 emulator suites once on the newest main |
| 226 | On `5083a3cd6aac`, tree `748835d7062b`: 89 STAAR platform tests pass. On `5f52032a5c5c`: the complete colour test, the set's three other browser tests and `assignmentGraphingCalculator.mjs`, exit 0 | The ruling in 3; then an audit's word on the cut that lands, the platform suite, and CI's browser jobs. It is not one of the fifteen, so the run now going does not cover it |

The ledger records of the patches in the yes still say "waits for the owner's yes". Rewording them changes the files' sha256, so it is left until the lead says which land.

**Main moved to `0a3b8d6fd52d` (#964) while this was written: no clash.** It shares no file and no ledger record with any patch here. Every patch applies with the same sha256, ledger exit 0. Trees there: 469 `78522564c5ed`; N78 `9d406ed4d448`; 377 `774efb5dc63c`; the two of 510 `84f1cfb16552`; the five that land together `14ae62fbf883`; the STAAR set `34f5b8a618f9`; all fifteen with the two joins `1e2595b1b39c`. The bytes above were not measured again on it. The 40 browser jobs stay on `5083a3cd6aac`; what the merge truly reaches runs once more at the end.

# Part 36: main moved to `498674247c56`; eight patches cut again; the STAAR answer box shared out (24 December, 01:04 UTC)

#925 and #926 changed files these patches touch. The lead's word on rows 510 and 521: **not cut again, records not reworded, until the owner answers.** Those five apply as they are.

**Apply unchanged on `498674247c56`, same sha256, ledger exit 0:**

| Patch | sha256 | Tree |
|---|---|---|
| ATTENDANCE-FIRST-MARK-WORDS (469) | `22f7be631cf3` | `8447a9f41454` |
| ADD-A-REWARD-NOT-IN-ERROR (N78) | `2aa3e0ded34d` | `befbe70dd6c6` |
| **469 and N78 together, nothing else** | both | `5d7ffedf5660` |
| REWARD-SUGGESTION, after ADD-A-REWARD | `f1b4933aff41` | `a5459c2d6eea` |
| The two of row 510 | `6b7eff81b5ac`, `024987bce24c` | `0d03ee39d889` |
| The five that land together | as in part 35 | `2d72c21740ec` |

**Cut again from main's files. Audit three CONFIRMED all eight, 24 December, 02:06 UTC (its page at `8e1953e92`), with the same trees:**

| Patch | sha256 | Was | Tree | What moved |
|---|---|---|---|---|
| TEKS-COURSE-CHOSEN-SAID | `d041a1a50094` | `d3225ff5109e` | `5add53b03492` | ledger record only |
| TEKS-PATHWAY-KEEPS-PLACE | `79ef6395d0bf` | `25802e7d832a` | `99d2efa51ffb` | ledger record only |
| TEKS-PATHWAY-WORDS (377) | `895788c09796` | `6fbb15718fa9` | `ef02adeb81b6` | ledger record only |
| DISCIPLINE-PRESS-SAID | `696b12980532` | `69048cd17055` | `0792a9171f91` | ledger record only |
| DISCIPLINE-HELD-KEY-ONCE, after PRESS-SAID | `838560a0e620` | `119397925e58` | `1a63438cdc53` | ledger record only |
| DISCIPLINE-UNDO-KEEPS-PLACE, after PRESS-SAID, with its join | `b59197a10948` | `42dd2d8aa7e7` | `474884073472` | ledger record only |
| LIVE-ATTENDANCE-KEEPS-PLACE | `8feb607943de` | `db2e908eb597` | `37baa9d0e8fe` | the record, and the lines around the change, which #926 reworded |
| ATTENDANCE-HISTORY-KEEPS-PLACE | `958c4ae38679` | `49d48fb20a98` | `05c56da5cad4` | the record, and one line of this patch's own test |

- **No product line this lane adds or takes out has changed**, compared line by line in all eight.
- **The one test line:** #926 put a chooser in front of Attendance History (the new teacher view or this screen). The test opened the chooser and found no buttons. It now opens this screen through it; every assertion is as it was, and both tests are red with main's screen put back.
- **The joins:** `TEKS-ALL-THREE` `cfca1ecb7d88`, `TEKS-COURSE+PLACE` `78b454e25124`, `TEKS-COURSE+WORDS` `951f3d2db468`, `TEKS-PLACE+WORDS` `9b8005a0f3d9`, `PRESS-SAID+UNDO` `10ca4d23c6c6`, `PRESS-SAID+HELD-KEY+UNDO` `b5a0f737243f`.
- **All fifteen with the two joins:** tree `888521871cec`, ledger 0, lint 0, theme-colour audit passes, 834 of 834 related platform tests pass.
- **Not cut again, on purpose:** `STAAR-REFERENCES-WINDOW-FITS-ALONE` and the three STAAR colour patches. They clash with main in the ledger record. Row 491's patch lands first and changes that record again, so they are cut once, after it.
- **The browser jobs still running are for `5083a3cd6aac`.** #925 and #926 reach many of them; what must run again is worked out when the list ends.

**F60 is still in the new teacher view on this main** (audit three asked, 01:14 UTC). `ClassAttendance.jsx:214` still switches the mark buttons off while a mark saves, and for every student, not only the one marked; lines 151, 219 and 220 do the same. Read in the code on `498674247c56`, not driven again; F60 was seen on screen on an earlier main. The file is the integrator's, so there is no patch from this lane. The two attendance patches here mend the screens teachers use today.

## Classic view, new view: what a teacher sees in each (driven, 24 December, 02:03 to 02:08 UTC)

Driven on `498674247c56` at 1366 by 768 and 390 by 844, made-up school, behind the rig ("proved"), with pictures, no page error. 469 and N78 on the tree of those two alone (`5d7ffedf5660`); the rest on all fifteen (`888521871cec`), so before row 521's new cut.

| Patch | Classic view | New view | Difference |
|---|---|---|---|
| ATTENDANCE-FIRST-MARK-WORDS (469) | "Attendance recorded", then "Attendance correction saved" for a second mark | The same words, on Class, Attendance | None |
| ADD-A-REWARD-NOT-IN-ERROR (N78) | On the class page: the sentence is grey as the form opens, red once the name is left empty | The same, on Families, Points & passes | None |
| REWARD-SUGGESTION-KEEPS-PLACE | The keyboard goes to the next suggestion | The same | None |
| The three TEKS patches | All the new words, the chosen course said, the keyboard on the card just chosen | The same, on Grading, Mastery | None. The screen's own heading, "Active Texas course registry", stays in the classic view as on main; it is not one of these patches' words |
| The three Discipline patches | The press is said, Undo is the next Tab stop and in view, a held key records once, the keyboard's place is kept | The same, on Class, Conduct | On a phone the hidden Undo is 32 px tall in the new view and 1 px in the classic one. It is clipped away in both, so nobody sees it or can touch it |
| ATTENDANCE-HISTORY-KEEPS-PLACE | The keyboard stays on the button pressed | **Not reached: after each mark the keyboard's place is lost** (`body`) | **Yes.** F60, seen again here; the integrator's file |
| LIVE-ATTENDANCE-KEEPS-PLACE | The keyboard stays | The same, in the live room | None |
| Row 521's new cut, with 469 (`2f67590ebfe2`) | One message at a time: a second mark's takes the first one's place. The same in the live room | The same, on Class, Attendance and in the live room | None |
| The two early-press patches (510) | not looked at | not looked at | Held, so not checked |

## The STAAR answer box: which patch owns which line (rows 491 and 226)

**Agreed with the question-screen lane, 24 December, 01:04 UTC, as written below.** Row 491's `STAAR-ANSWER-BOX-COLOURS` goes first. Its file on this main is `0f2e8ab1ca89`, tree `6b2a7ad2112a` (it was `3c7a8f2ddc20`; that lane says the product lines are the same). Row 226 is cut once on top of it, after the owner has answered on both looks.

| In a colour choice | Owner | What 226 does when cut on top |
|---|---|---|
| Typed words and the box's ground (`--mm-input-text`, `--mm-input-bg`) | 491 | drops its own copies, in its first and third patches |
| The example in an empty box (`--mm-input-placeholder`, 80% of the words colour) | 491 | drops its full-strength copies. This also answers part of the owner sheet's question 4 |
| The caret (`--caret-color`) | 491 | nothing |
| The ground of a box marked right or wrong, inside the box | 491 | nothing inside the box |
| The same pale fills outside the box: messages, chips, cards | 226 | keeps `--mm-error-subtle` and `--mm-success-subtle` for what is around the box |
| The focus ring (`--mm-focus`) | 226 | keeps it |
| The box's edge on White on Red | 226 | keeps it |
| The answer formats (tick boxes, tiles, drop-downs, tables), dialogs, menus, calculators | 226 | keeps them |
| The Default look | 226 | keeps it, only if the owner says yes to it |

**Row 492 is a second overlap.** `STAAR-EVERY-WORD-COLOURS` (`119ec289ae50`) sets most of the same colours as 226's second and third patches. It is on the "still to answer" list. Agreed with that lane: 226 goes first, and 492 is cut again with only what 226 leaves out, or dropped.

**Pictures.** Taken again on this main with 491 under 226: `review-accessibility/owner-sheet-498.md`. The older `owner-sheet.md` shows 226 without 491.

# Part 37: the owner's answers (Q356), and row 521 cut again without row 510 (24 December, 01:33 UTC)

Read on `docs/commercial/owner-decisions.md`, 24 December, about 01:06 UTC.

| Row | Answer | What it means here |
|---|---|---|
| 377 | Yes, as described | TEKS-PATHWAY-WORDS `895788c09796` lands once audit three confirms the second cut and its runs are clean |
| 510 | Not approved; row 521 is to go without it | QUESTION `6b7eff81b5ac` and TEST-QUESTION `024987bce24c` are held |
| 521 | Cut again: no button behaviour changes on other screens, nothing added to the first load | Done, below. **The old pair is retired:** REPEATED-MESSAGE `980fc0664d75` and SHARE-ONE-MESSAGE `354c91e9128b`. Do not use them |
| 226 | Held until the owner has seen pictures | **Taken, 02:17 UTC:** [review-accessibility/owner-sheet-498.md](review-accessibility/owner-sheet-498.md), on this main, with row 491's `0f2e8ab1ca89` under a draft of 226 (made for the pictures only) |
| 491 (question-screen lane) | Yes | Goes under 226. Its file is now `ffab5fb68a09`, or `4dcb61e2d01b` on that lane's approved nine; the older hashes are void. Only the order of its ledger record changed, so the pictures stand |

**`ATTENDANCE-MARKS-ONE-MESSAGE-AFTER-FIRST-MARK.patch`**, sha256 `a6896fb24a24`, box a, on row 469's patch. Tree on `498674247c56`: `92106f66e83d`, ledger against 469 exit 0. Landing in the same pull request as 469, add `records-joins/FIRST-MARK+ONE-MESSAGE.patch` `dac01e5fb5c1`: tree `2f67590ebfe2`, ledger against main exit 0. (`da85919f7356` was on this page for a few minutes and is replaced: two of main's own tests were red on it. The patch was changed, not the tests.)

**The two conditions**

| Condition | Met? | How it is known |
|---|---|---|
| No behaviour changes on any other screen | **Yes** | `src/ui/Toast.jsx`, where every screen's messages are drawn, is not touched, and neither is `App.jsx`. Only a saved attendance mark's own message is taken down. A test says the same words twice for another screen and still finds two messages |
| Nothing added to the first load | **Yes, by content** | Against main, 469 and this together, names held still: sign-in 0, student Home 0, teacher Home **10 fewer**. As built, where new file names move the sum by a few bytes either way: +1, +5, and 12 fewer |

**So the wider effect of the old cut is gone:** a repeated message on another screen stacks as it does today.

- **What a teacher sees:** one message for saved marks at a time, up for its own five seconds. A mark that failed keeps its own message, and so does each extension that would have shortened.
- **One new rule:** if the keyboard is on a message, the last mark's message stays and the next is added, so the keyboard's place is not lost.
- **Where:** Attendance History, the new view's Attendance, and the live room's attendance.
- **How:** the words moved into a file that is already fetched when a mark is saved. A first try with two small files of their own added 25 bytes to student Home, by their names alone, so it was dropped.
- **Tests on this tree:** 8 new ones, and five breaks each turn them red. 1,238 of 1,238 related platform tests pass, lint and the theme-colour audit pass. CI's `private-controls` gets journey P9, which has not run yet.
- **With the other patches:** LIVE-ATTENDANCE-KEEPS-PLACE `8feb607943de` meets it in the code of `LiveAttendancePanel.jsx`, and ATTENDANCE-HISTORY-KEEPS-PLACE `958c4ae38679` in the ledger record. Whichever lands second is cut again.
- **Audit three: TAKE,** 24 December, 02:20 UTC, trees as here, both conditions confirmed. It ran journey P9 and the whole `private-controls` job at four sizes (896 checks, exit 0), and drove four quick marks: four messages on main, one with this.
- **Not yet:** this lane's own run of `private-controls` and `teacher-new-view`, which is going, and the platform and emulator suites. It is not ready.

**Browser jobs on `5083a3cd6aac`, tree `b0312991a5e5`: the list is finished. 36 of 40 passed, 4 red for one known reason.** The four are the `forced-colours` jobs. Each exits 1 on one case, `math-fixed-colour` in `forcedColorsSelfTest.mjs`, the row already in the rig's `KNOWN-LOCAL-RESULTS.md`, and the real check in each, `forcedColorsCertification.mjs`, passes. They were not run here on this main alone; CI's own browser decides that case.

# Part 38: one tree and one pull request for rows 469, N78, 377 and 521 (24 December, 02:24 UTC)

The lanes lead's ruling, 02:23 UTC: one tree with all four, one run of the full suites, one pull request. All four are in the owner's yes (Q347, Q356).

**Main `498674247c56`. Tree with all five files: `9fa8830cb6f4`, ledger against main exit 0. Server functions touched: none.** In landing order:

| # | File in `slice-patches/` | Row | sha256 | Was | Tree after it |
|---|---|---|---|---|---|
| 1 | `ATTENDANCE-FIRST-MARK-WORDS.patch` | 469 | `fae199d92c6a` | `22f7be631cf3` | `cebca9f65f2f` |
| 2 | `ADD-A-REWARD-NOT-IN-ERROR.patch` | N78 | `2aa3e0ded34d` | the same | `b6c2bed93755` |
| 3 | `TEKS-PATHWAY-WORDS.patch` | 377 | `cb6d758ed898` | `895788c09796` | `b85f1b309458` |
| 4 | `ATTENDANCE-MARKS-ONE-MESSAGE-AFTER-FIRST-MARK.patch` | 521 | `e7651b238a60` | `a6896fb24a24` | `fda76566f4ca` |
| 5 | `records-joins/FIRST-MARK+ONE-MESSAGE.patch` | the records of 1 and 4 together | `629657519a40` | `dac01e5fb5c1` | `9fa8830cb6f4` |

**Why three hashes changed:** their notes and ledger records said "waits for the owner's yes". They now name the yes. No line of code or of a test changed. It was done before the suites, so that what is tested is what lands. **Audit three CONFIRMED all five, 24 December, 02:28 UTC** (its page at `f9909a1cc`), every tree the same.

**One risk, for the owner:** row 521 does one thing the owner has not read. If the keyboard is on a message, the last mark's message stays and the next is added. If the answer to that is no, the other three need a run of their own.

**The run, on this exact tree, one thing at a time:** both teacher views; the platform suite alone; tools and plain checks; first-load bytes; the 16 browser jobs that open attendance, rewards, or the teacher screens; the 38 emulator suites. Results go here as they come. **Not ready until they are in.** Both teacher views, 02:27 UTC: exit 0 at 1366 and 390 for marks, live room, rewards and standards, no difference between the views. The other browser jobs are left to CI on the pull request.

**Main moved to `60a4f37aa616` (#965, #966), 02:40 UTC: no clash.** Every patch applies with the same sha256, ledger exit 0. The run goes on: `498674247c56` is a green main (CI run 51477178190), and none of the four touches a file the merge changed or a screen that draws the calculator, sign-in or the deletion words. Trees on the new main:

| Patch | Tree |
|---|---|
| **The four, all five files** | `d9658d442a91` |
| 469 / N78 / 377, each alone | `59024b22bf3c` / `b532e92c9f2f` / `e0b969de38b9` |
| 469 and 521 with the join | `2034824e4eaa` |
| TEKS-COURSE-CHOSEN-SAID / TEKS-PATHWAY-KEEPS-PLACE | `2fd407bf0ea2` / `64218da36623` |
| DISCIPLINE-PRESS-SAID, then HELD-KEY, or then UNDO with its join | `fbc6ac09a035`, `03fcf688e686`, `f5f34664b5c7` |
| REWARD-SUGGESTION, after N78 | `6574ca3d5a27` |
| LIVE-ATTENDANCE / ATTENDANCE-HISTORY, each alone | `64d2b1cd3338` / `395296b292d5` |
| The two of row 510, held | `da3c1711a664` |
| The draft of 226 on 491, for the pictures | applies |

`tests/platform/switchLedger.test.mjs` passes on every tree in this table but the draft. It also checks the order of the records, which the ledger command does not (the question-screen lane's warning).

**Row 226, when it is cut:** it changes how the keypad calculator looks on the STAAR screen, and #965 changed `CalculatorPanel.jsx`. So it is cut on the newest main, and its runs include the calculator's own browser jobs.

**Results so far, tree `9fa8830cb6f4` on main `498674247c56`, 04:24 UTC. Nothing is red; it is not ready yet.**

- **Platform suite, run alone:** 22,565 tests, 22,563 passed, 0 failed, 2 skipped. The two are the real-callable tests that need an emulator.
- **Tools and plain checks:** all exit 0, both builds and lint among them.
- **First load against that main, by content with file names held still:** sign-in 0, student Home 0, teacher Home 10 bytes less. As built: +1, +15, +10, from file names only.
- **Browser jobs:** 8 passed of the 16; the rest are going.
- **Emulator suites:** not started. They come after the browser jobs.
- This lane's runner stopped at its two-hour limit at 04:24 UTC. It was started again on the same tree. Finished stages are kept, and the two jobs it cut off run again from their start.

`switchLedger.test.mjs` also passes on the five trees with a join, on `60a4f37aa616`.

**The four: READY, 06:07 UTC. Every stage on tree `9fa8830cb6f4`, main `498674247c56`, is in, and none is red.** With the results above:

- **Browser jobs:** 16 of 16 passed, `private-controls` with journey P9 and `teacher-new-view` among them.
- **Emulator suites:** 38 of 38 exit 0, one at a time, finished 05:57 UTC.
- **Server functions touched:** none.

**Main moved to `df50a21a8c9c` (nine merges, 539 files; its CI was not finished when this was written).** Every patch this lane holds applies with the same sha256, and `switchLedger.test.mjs` passes on every tree below. No held patch changes a file that the merges changed. `TeacherHome.jsx`, `App.jsx` and the teacher panel list did change, and they open these screens.

| Patch | Tree on `df50a21a8c9c` |
|---|---|
| **The four, all five files** | `f3010685b650` |
| 469 / N78 / 377, each alone | `f428cd6b6e5d` / `d59da7d69a77` / `962dffd38687` |
| 469 and 521 with the join | `79e27ccc2143` |
| TEKS-COURSE-CHOSEN-SAID / TEKS-PATHWAY-KEEPS-PLACE | `0a5264d7a2d9` / `48c532932c82` |
| TEKS joins: all three / course and place / course and words / place and words | `743f56ef3076` / `951238ed0478` / `dbab09fb04bb` / `3d60ffcfe816` |
| DISCIPLINE-PRESS-SAID, then HELD-KEY, or then UNDO with its join | `9b61688cba63`, `f1aaea1a0984`, `0b989d7c1af8` |
| All three Discipline patches with their join | `02a5c7b7e8ce` |
| REWARD-SUGGESTION, after N78 | `33b75fa6649d` |
| LIVE-ATTENDANCE / ATTENDANCE-HISTORY, each alone | `84ee894a1f1a` / `451c6efa5948` |
| The two of row 510, held | `b6befbcb32df` |

**The four on `df50a21a8c9c`, tree `f3010685b650`:** 5,896 related platform tests, 5,894 passed, 0 failed, 2 skipped. Lint and the theme-colour audit exit 0. First load against that main, by content: sign-in 0, student Home 0, teacher Home 10 bytes less. Both teacher views exit 0 with no difference, and `private-controls` and `teacher-new-view` pass on it (written 06:20 UTC). The whole suite was not run again on this main.

**Row 226's draft** applies to this main, but #969 changed `GraphingCalculatorPanel.jsx`, which the draft also changes. The pictures sent for the owner were taken before that.

# Part 39: what the nine merges put on main, walked (24 December, 06:50 UTC)

Asked for by the lanes lead, 06:22 UTC. Findings only, no patch. Main `df50a21a8c9c`, a local dev build of it, made-up school, the sealed rig, CI's fonts. Light and dark, 1366 and 390, by keyboard, and at 200% browser text (light only). **13 new rows, P61 to P73, in the Polish notes.** P61 to P64 are new with these merges, as are the size rule in P68 and the spoken clock in P70. The rest was there before.

| Walked | Result |
|---|---|
| Late answers (#958), classic Home and To review, both views | P61 to P64. The two views differ in one thing: the double click in P61. Text contrast passes, and nothing runs off the side |
| Live Challenge (#956), setup to podium, six student screens, then a Pace Race | P70 to P73. Two older findings are seen again: game over is not announced (F24), and the teacher's keyboard is lost after Start and Next Round (F51) |
| Graphing calculator, Escape (#969) | **Works as meant.** From line 1, or from its button in a lesson, it closes and the keyboard is on that button, at every size and in both themes. In a Test on a laptop, Escape on the button leaves the drawer open, as #969 says. P65 to P67 are beside it |
| The chosen option (#968) | Before marking, the choice has a tick as well as a colour, and Space and arrows work. **The red or green outline was not seen:** this harness never reaches the last try |
| The lab graph (#968) | Equal units at every size. P68, P69 |

**Not covered:** full screen in a Test; a screen reader itself (what is "spoken" here is what the page puts in its live regions and names); the server's own decision on a late answer; dark theme together with 200% text; Live Challenge opened from inside either teacher view (the console and the student screens were opened by the repository's own harness pages).

**P61, a DRAFT patch for the integrator: audit three: TAKE, 24 December, 09:34 UTC, on the second cut (09:20 UTC).** `slice-patches/LATE-ANSWERS-DOUBLE-PRESS.patch`, sha256 `6677932225af` (was `6f173dcdaf1f`, void), on main `df50a21a8c9c` (green), tree `aa78cfeb9831`; with the four on top `5e42c104ae04`. Ledger exit 0, ledger-order test green. Server functions touched: none.

- **What a teacher sees:** as in the first cut. "Do not count" opens the question on a line of its own under the row, the row does not move, the keyboard is on Cancel, and Cancel comes before "Yes, do not count". No word changes. [Before and after](review-accessibility/late-answers/before-and-after.jpg).
- **What audit three found in the first cut,** and this lane then saw too: a double click still decided when another row's question was open above, and at the foot of a classic window, where the page jumped by about 330 px and the second click **marked another row's answers**. The first cut brought that jump in.
- **What changed, as audit three proposed:** for 0.6 seconds after the question opens the whole list hears no click, and the keyboard goes to Cancel without the page jumping.
- **Its own browser check** now also holds a dozen rows: every order of two rows at three places on the button, and the button at the foot of four window heights. Rig `ea9fbd901`: **288 of 288 pass; 40 of the 288 fail on the first cut.** CI does not run this file; that needs a line in `.github/`, which is the integrator's.
- **A platform test CI does run,** `lateAnswersDoublePress.test.mjs`, 4 tests; seven breaks each turn it red.
- **The server's own decision, on the emulators, the real app and a real sign-in.** On main, Enter twice stores "teacher did not count", writes no grade, and the server answers "duplicate" when asked to count that answer later. The student's answer is kept whole, so an undo on the server could be built: for the owner and the integrator, not in this patch.
- **On the newest main, `96734c77e0d3`, the patch alone, tree `ee1fb3e7ea63`, rig `ea9fbd901`, no alarm (10:09 UTC):** its own browser check 288 of 288; `private-controls`, `teacher-new-view` and `browser-accessibility-new-teacher-view` pass. 
- **The whole platform suite, alone, on that tree (finished 11:01 UTC): 22,901 tests, 22,898 passed, 1 failed, 2 skipped** (the two real-callable tests that need an emulator). **The one failure is this lane's own leftover, not the patch:** `deploymentVouches.test.mjs` found `tests/browser/emulator/firestore-debug.log` in the checkout, written at 06:50 UTC by the Live Challenge walk. With the file there, main alone fails the same test; with it gone, main alone and the patch both pass that file, 13 of 13. The whole suite was then run once more in a new checkout, next line.
- **The whole platform suite with 0 failed: main `45f9341d7e24` (green, CI run 51573339698), the patch alone, tree `546d0e542c8b`, 11:20 to 12:14 UTC: 23,006 tests, 23,004 passed, 0 failed, 2 skipped** (the same two). A new checkout: before the start git listed nothing but the two `node_modules` folders, ignored files included, and no debug log was found. No file changed during it.
- **On `df50a21a8c9c`, tree `aa78cfeb9831`:** 1,351 related platform tests, `callable-boundaries` (132), lint and the colour audit pass. First load by content: 0, 0, 0 bytes. The real app with the server's own decision: Enter twice sends nothing, "Yes, do not count" and "Count them" still decide.
- **Left as it is:** a second press slower than 0.6 seconds is a new press, on whatever is there then. The keyboard is still lost after a decision (P62), and the buttons do not name the student (P63).

**Main moved to `96734c77e0d3` (#928, 44 files; its CI was not finished when this was written, 09:46 UTC).** Every patch this lane holds applies with the same sha256, and `switchLedger.test.mjs` passes on every tree below. The ledger command exits 0 for the four and for the late answers draft. No held patch changes a file that #928 changed; it did change `teacherWorkspace.css`, `TeacherWorkspace.jsx` and `App.jsx`, which draw or open these screens.

| Patch | Tree on `96734c77e0d3` |
|---|---|
| **The four, all five files** | `23368a2ec8a9` |
| **LATE-ANSWERS-DOUBLE-PRESS, draft (audit three: TAKE, 24 December)** / on top of the four | `ee1fb3e7ea63` / `6b25100c818d` |
| 469 / N78 / 377, each alone; 469 and 521 with the join | `c739305cf8d4` / `797b61302891` / `c1ea4c078708`; `4851e261d9cf` |
| TEKS-COURSE-CHOSEN-SAID / TEKS-PATHWAY-KEEPS-PLACE | `545c1c494698` / `69001559bd4c` |
| TEKS joins: all three / course and place / course and words / place and words | `e46221083007` / `7ea74021179a` / `48eb8535f9c3` / `f7e3b407148c` |
| DISCIPLINE-PRESS-SAID, then HELD-KEY, or then UNDO with its join; all three | `08dbc6efeaae`, `25d9cdeec00b`, `567258199081`; `448d64f9037c` |
| REWARD-SUGGESTION, after N78 | `9c92ed3eaf15` |
| LIVE-ATTENDANCE / ATTENDANCE-HISTORY, each alone | `665c0414e832` / `b9107398fdb4` |
| The two of row 510, held | `acbdb2db9fef` |
| The draft of 226 | applies |

**Main moved to `45f9341d7e24` (#954, 218 files; its CI was not finished when this was written, 11:30 UTC).** Each patch was tried with the ledger command, the ledger-order test and its own tests. All apply with the same sha256 **but the three TEKS patches,** row 377 of the four among them: #954 added one sentence and one ledger record to the same screen. They are cut again, **records only**: every line of code, test and note is the same as before, compared line by line. **Audit three CONFIRMED all three and the four joins, 24 December, 11:50 UTC,** every tree the same.

| Cut again | sha256 | Was | Tree on `45f9341d7e24` |
|---|---|---|---|
| **377, TEKS-PATHWAY-WORDS** (one of the four) | `df57ff899aef` | `cb6d758ed898` | `d67553d3a3bc` |
| TEKS-COURSE-CHOSEN-SAID | `dc81531373bc` | `d041a1a50094` | `6d158240f1f2` |
| TEKS-PATHWAY-KEEPS-PLACE | `3cc9a8fb5b41` | `79ef6395d0bf` | `35413cd7e60f` |
| Joins: all three / course and place / course and words / place and words | `2541b27fc9a7` / `b51e92cf6ffd` / `dba34f14a042` / `6b338e34452d` | `cfca1ecb7d88` / `78b454e25124` / `951f3d2db468` / `9b8005a0f3d9` | `7268be7274aa` / `ebd37acae0c1` / `42d493c7e28a` / `f9c0467d479c` |

| The same sha256 | Tree on `45f9341d7e24` |
|---|---|
| **LATE-ANSWERS-DOUBLE-PRESS** | `546d0e542c8b` |
| 469 / N78, each alone; 469 and 521 with the join | `38c2d26f9f13` / `e419973c17d6`; `420aaa6fdc98` |
| DISCIPLINE-PRESS-SAID, then HELD-KEY, or then UNDO with its join; all three | `1e28adc9e9b4`, `ef7c0eb1d3b4`, `157bd9827d91`; `7fc0a84a5f4c` |
| REWARD-SUGGESTION, after N78 | `6cfb931cdef9` |
| LIVE-ATTENDANCE / ATTENDANCE-HISTORY, each alone | `281701190c56` / `3d14cf7d6e7e` |
| The two of row 510, held | `71b82966449f` |
| The draft of 226 | applies |

**The four with 377's new cut: `5b84da956d71`; with the late answers draft on top: `39159ee41ac9`. Audit three CONFIRMED both, 24 December, 11:58 UTC.** Ledger 0, order test green, their 16 own tests pass.

**All together in the browser on `45f9341d7e24`, tree `39159ee41ac9`, rig `ea9fbd901`, no alarm (12:23 UTC):** the late answers check 288 of 288; both teacher views, 1366 and 390, give the same results for marks, live room, rewards and standards as on `498674247c56`. The CI browser jobs were not run again on this main.

**On `96734c77e0d3` before that, rig `ea9fbd901`, no alarm:**

- **The four, tree `23368a2ec8a9`:** `private-controls` and `teacher-new-view` pass; both teacher views give the same results as on `498674247c56`; first load by content 0, 0 and 10 bytes less.
- **The late answers draft, tree `ee1fb3e7ea63`:** `callable-boundaries` 132 of 132; the real app with the server's own decision as before; first load 0, 0, 0 bytes.

# Part 40: P62 and P63, a held patch on top of the late answers fix (24 December, 12:44 UTC)

Asked for by the lanes lead, 12:28 UTC. **HELD; its checks pass (13:11 UTC); audit three has not read it yet.** `slice-patches/LATE-ANSWERS-KEYBOARD-AND-NAMES-AFTER-DOUBLE-PRESS.patch`, sha256 `633e6ffa8271` (`9b470953bfe5` is void), on `LATE-ANSWERS-DOUBLE-PRESS` (tree `546d0e542c8b`) on main `45f9341d7e24`: tree `54c4f2690d5a`. Its ledger is right when the double press fix is already on main; to land both as one, the records must be cut again. Server functions touched: none.

- **By keyboard:** the button pressed keeps the keyboard while it says "Saving…". Then the keyboard is on the row that took the place of the one decided, or on the title when none is left. It is on the row and not on its "Count them", where one more Enter would decide for the next student.
- **By ear:** each button is named with the student and the lesson after its own words, and "Cancel" and "Yes, do not count" are read with "This cannot be undone here."
- **What is drawn:** no word changes. With the keyboard, a ring round the next row after a decision, the browser's own; today there is no ring at all then. With a mouse, nothing new. **A question for the owner:** is that ring all right? [Before and after](review-accessibility/late-answers/keyboard-before-and-after.jpg) ("today" is with the double press fix; main shows no ring either).
- **Its own browser check,** `lateAnswersKeyboard.mjs`, real keys and one mouse click, both teacher views, 1366 and 390: **72 of 72. On main's own panel 60 of the 72 fail.** The double press check still passes, 288 of 288. Rig `ea9fbd901`, no alarm. CI does not run either file yet.
- **A platform test CI does run,** `lateAnswersKeyboard.test.mjs`, 5 tests; six breaks each turn it red. It found one fault in this lane's own first form: the keyboard's new place depended on two updates being drawn together.
- **Also:** 1,303 related platform tests, lint and the colour audit pass. First load by content 0, 0, 0 bytes. `teacher-new-view` and `browser-accessibility-new-teacher-view` pass. These ran on tree `401f45469eed`; since then only the browser check file changed. The whole platform suite and the server run were not done.
- **Two files of the double press fix change with it:** its platform test gets a stand-in for the page, and its browser check finds the buttons by their first words, as their names are longer now.

**Main moved to `8397800f19fe` (#988, 168 files; its CI was not finished when this was written, 13:16 UTC).** Every patch was tried with the ledger command, the ledger-order test and its own tests. All apply with the same sha256 **but one, which stays held and is not cut again now:** the second patch of row 510, `TEST-QUESTION-TAKES-NO-EARLY-PRESS-AFTER-QUESTION`, which the owner did not approve. No other patch changes a file that #988 changed.

| Patch | Tree on `8397800f19fe` |
|---|---|
| **The four** / **LATE-ANSWERS-DOUBLE-PRESS** / both | `1c468d17e4ab` / `6805ea1b1cf9` / `446921d8bef4` |
| LATE-ANSWERS-KEYBOARD-AND-NAMES, on the double press fix | `d4f798d59989` |
| 469 / N78 / 377, each alone; 469 and 521 with the join | `32247a607205` / `429526bbbc1e` / `0cb44df08527`; `fbf187bb2ceb` |
| TEKS-COURSE-CHOSEN-SAID / TEKS-PATHWAY-KEEPS-PLACE | `45a30f84021b` / `fcb37a2081af` |
| TEKS joins: all three / course and place / course and words / place and words | `7fa2f27cc288` / `43c4d3f89792` / `7274842f276c` / `18a426615e14` |
| DISCIPLINE-PRESS-SAID, then HELD-KEY, or then UNDO with its join; all three | `a26c141d6ff1`, `4171b85e3507`, `4377d71e8c71`; `cf43e322ff6c` |
| REWARD-SUGGESTION, after N78 | `dd5e2f537103` |
| LIVE-ATTENDANCE / ATTENDANCE-HISTORY, each alone | `bea8d7525ef9` / `040bbcb09252` |
| The draft of 226 | applies |

# Part 41: the calculator that lost a Test on a small phone; the late answers panel after #991 (24 December, 15:24 UTC)

## The new cut after audit three (17:12 UTC): line 1b. **Audit three: TAKE, 17:30 UTC**

Audit three read the first cut (`684b6edb9c72`): **take with changes** (its page, `609df493cf`). It was right: the crash was gone, but after a turn the graph was often drawn for another size, and y=x too steep. This lane's check counted a line in the page, not one a student can see.

**The new cut:** `GRAPHING-CALCULATOR-NO-ROOM.patch`, sha256 `11b07af5167e`, on the firm base `0ebb7031917e`, tree `b3db4a03d279`. `684b6edb9c72` is VOID. The library's own watch on its size is off; the panel gives the graph each new size, and keeps the last size with room, so the scale comes back. That also mends what main does today after a turn in a lesson and after the calculator's corner is dragged on a Chromebook.

| Check | Result |
|---|---|
| `graphingCalculatorNoRoom.mjs`: now also the drawing's size, how steep y=x is, that it is in sight, and six corner drags at 1366 by 768 | 129 of 129. The first cut fails 45 |
| The step in `secureExamNavigation.mjs`: one check more, the size and the slope after the turn | passes; the first cut fails it, 13 times too steep |
| Seven breaks | the browser check catches all seven, the platform test six (not "the last size forgotten") |
| CI's calculator jobs, 2 of 2 | `pass3-secure-screens` 4 commands, `student-runtime-2` 8 commands, rig `ea9fbd901`, no alarm |
| Platform tests that name the calculator or the secure Test; lint; colours; ledger; order test | 695 of 695; all pass |
| First load by content, against the firm base | 0 bytes, all three pages |

Not run: the whole platform suite, the emulator suites, Safari and Firefox.

**P66 is cut again on top of it,** no line of its own change different: sha256 `58f5c0f75980`, tree `f2ee6f0ff706`; `f53f7a09d16c` and `51378a6acf6a` are VOID. Audit three, 17:30 UTC: take with changes once the owner says yes; it measured 1,024 sizes and nothing got worse. Its one change, a paragraph of the note, is in: a laptop does change when the window is short, for the better (1366 by 640: the line hidden today, in sight with the patch, the graph 88 px and not 150). Still HELD for the owner (O81). With it the check above still passes, 129 of 129, and the Test walk's calculator journey, 44 of 44.

## Typing on a small phone held sideways: the first cut, VOID (15:24 UTC)

**What happens on main:** in a Test on a phone held sideways (667 by 375, 640 by 360, 568 by 320), a line typed in the graphing calculator puts the app's error page in place of the question, the timer and Submit. The same if the line is typed upright and the phone is then turned. The toolbar and the keypad leave the graph no height, and drawing on a graph without height throws. In a lesson the same fault takes the calculator away, and leaves the page, on a lower screen (667 by 280, 568 by 232). The saved answers and the running Test are not harmed: the student can go back in without the teacher.

**The fix:** `slice-patches/GRAPHING-CALCULATOR-NO-ROOM.patch`, sha256 `684b6edb9c72`, on main `0949942742b6` (tree `73829b1849c9`). Only `GraphingCalculatorPanel.jsx` changes in the app: nothing is drawn while the graph has no size, and the lines are drawn when it has one again. No word on the screen changes. Held sideways there is still no room for the graph itself (P66, apart).

- **Its own browser check** (`graphingCalculatorNoRoom.mjs`, nine phone sizes, a Test and a lesson): 72 of 72. No workflow runs it yet.
- **CI's own Test walk** (`secureExamNavigation.mjs`) gets one step more; no step it had is changed. On main's own panel that step fails 3 checks; with the fix 40 of 40 in that journey. #961 changes the same file, so expect a join.
- **A platform test**, 5 tests, runs in CI.
- **Five breaks of the fix:** the browser check catches four. The fifth, taking out the look at the graph's size at the moment of drawing, is caught only by the platform test: the panel's own state covers the same case a step earlier.
- **The first form of this fix turned four of main's checks red**, because they hold the shape of the drawing code. The patch was changed and the checks were not.
- **CI's browser jobs with a driver that opens the graphing calculator, 2 of 2 pass:** `pass3-secure-screens` (4 commands) and `student-runtime-2` (8 commands). Rig `ea9fbd901`, no alarm.
- **Also:** 506 related platform tests, lint, the colour audit, the ledger and its order test pass. First load by content: 0 bytes. The whole platform suite and the emulator suites were not run on it. The jobs ran on tree `44cb2dee0d55`; since then one sentence of the note changed.

## Late answers on main `0949942742b6`, driven in both views (15:22 UTC)

#991 changed this panel. **`LATE-ANSWERS-DOUBLE-PRESS` (`6677932225af`) and `LATE-ANSWERS-KEYBOARD-AND-NAMES` (`633e6ffa8271`) are VOID.** Twelve rows, 1366 and 390 wide, rig `ea9fbd901`, no alarm:

| Looked at | Both views |
|---|---|
| "Do not count", double click, double tap, Enter twice | **Fixed by #991.** Nothing is decided |
| "Count them", double click, double tap | **Right.** Only that row is decided |
| The names of the buttons (P63) | **Still there.** 24 buttons, 2 names |
| The page after a decision (P74, new with #991) | **It jumps up to the message**, by mouse too. Row 11 decided: new view 756 px to the top at 1366, 1,527 at 390; classic 838 and 1,731. The next row is then out of sight, and the next Tab is the first row's "Count them" |

## The firm base (`0ebb7031917e`, tree `62ee00308b54`): the cheap check only

| Patch | There |
|---|---|
| **The crash fix** | same sha256, `ab909673689c` |
| 469 / N78 / REWARD-SUGGESTION after N78 / row 510's first | same sha256, `ce4493b3488e` / `c69cff4bcb5e` / `e421dc5c0938` / `f621ab6609a9` |
| 377, TEKS-COURSE, TEKS-PLACE, their joins; the three Discipline patches | the code applies and their own tests pass; **the ledger records need a new cut** |
| 521, and its join with 469 | **needs a new cut:** the first lines of the two attendance panels moved |
| LIVE-ATTENDANCE, ATTENDANCE-HISTORY | **not to be cut again:** set A already keeps the keyboard on the mark buttons. The guard against a held Enter is not in it (P75, below) |
| Row 510's second | clashes, as before; left |

## Enter held down on an attendance mark: the firm base against main (15:34 UTC)

Asked for by the lanes lead. "Late" has the keyboard and Enter is held for 3 seconds, as a slow hand does. New records in the made-up school's store, 1366 wide, rig `ea9fbd901`, no alarm; no patch of this lane's is in either tree.

| Where | Main `0949942742b6` | Firm base `0ebb7031917e`, a save takes 500 ms | Firm base, a save is instant |
|---|---|---|---|
| Live room, new view | 1 | **6** | **31 and 33** |
| Live room, classic | 1 | **5** | **41 and 42** |
| Attendance History, classic | 1 | **6** | **54 and 59** |

- **Why:** main switches the button off while a mark saves, so it loses the keyboard and a held key marks once. Set A keeps the keyboard there, which is right, and has no guard against a key held down. While one mark saves, more presses are refused; the next repeat after the save is a new mark.
- **What is wrong and what is not:** the mark that counts is the right one. The student's record gets the same mark many times over, each with its own message on the screen. Such records are kept, not replaced.
- **The new view's own Attendance page** is not touched by this, by reading: it ignores a press on the mark already set, and its buttons are switched off while a mark saves.
- **The half second** was put into the test school's stand-in store for this run only. The key repeats came from the test driver, about 20 a second; Space was not tried.
- Pictures, new view: [firm base](review-accessibility/attendance-held-enter/new-view-live-room-firm-base.png), [main](review-accessibility/attendance-held-enter/new-view-live-room-main.png).

## P66: the line being typed, out of sight on a small phone (15:45 UTC). HELD for the owner's yes

`slice-patches/GRAPHING-CALCULATOR-LINE-IN-SIGHT-AFTER-NO-ROOM.patch`, sha256 `f53f7a09d16c`, on top of the crash fix on the firm base (tree `b377c7ed3985`). It applies on main `0949942742b6` with the crash fix too, and the draft of 226 applies on top. Audit three has not read it.

In a Test on a small phone the graph kept 150 px and the keypad its own height, and the list between them had nothing. The change is one layout rule: with the keypad up, the list keeps its bar and one line, and the graph gives the room. Measured at 29 combinations of size, text and page, on the firm base with the crash fix, today against changed:

| Test, keypad up | Typed line in sight | Graph |
|---|---|---|
| 360 by 740 | none, now all of it | 150 px, now 79 |
| 375 by 667 | none, now all of it | 150 px, now 8 |
| 360 by 640 | none, now all of it | 150 px, now 8 |
| 200% text: the three above, and 390 by 844 | none, now all of it | 150 px, now 8 |
| 200% text, 412 by 915 | none, now all of it | 150 px, now 59 |

- **The same as today, to the pixel:** every Test with the keypad put away, 390 by 844 and 412 by 915 at normal text, laptop, tablet, and every lesson but one, which moves by 2 px (390 by 844, 200% text).
- **What it costs:** at 375 by 667 and 360 by 640 the graph is only a strip until the keypad is put away. The button for that is in sight now, and was not. At 360 by 640 the last row of keys still needs a scroll.
- **Pictures:** 360 by 740, [today](review-accessibility/calculator-small-phone/360x740-today.png) and [changed](review-accessibility/calculator-small-phone/360x740-changed.png); 375 by 667, [today](review-accessibility/calculator-small-phone/375x667-today.png) and [changed](review-accessibility/calculator-small-phone/375x667-changed.png).
- **Checks:** three more in the step this lane adds to `secureExamNavigation.mjs`; with today's layout all three fail. That journey: 43 of 43. A platform test, 2 tests. Four breaks (the rule gone, less room for the list, a graph that may go to 0, no scrolling) are each caught. The crash fix's own check still passes with it, 72 of 72. 459 related platform tests, lint, colours, ledger and order test pass. Rig `ea9fbd901`, no alarm.
- **Not run on it:** CI's two calculator jobs, whole; the whole platform suite; Safari and Firefox.

## Late answers: nothing moves under a still mouse (third cut, 24 December, 19:35 UTC). Ready to merge. **Audit three: TAKE once the owner says yes, 20:00 UTC**

**25 December, 03:16 UTC: applies unchanged on main `beb802c0ca0a`, tree `c53791334af1`.** Ledger 0; 174 related platform tests pass; the job `teacher-new-view` 1 of 1 (2 commands), its late journeys 12 of 12, rig `ea9fbd901`, no alarm. The lanes lead relays the owner's yes (Q515).

`slice-patches/LATE-ANSWERS-KEEP-PLACE.patch`, sha256 `84751ef6960f620c9a55355bb6abd471d7176e90134a56eaf252fc689bb785d1`, cut on main `2bd2bc82a449`, tree `b6ed93d768ea`; it applies on the firm base `0ebb7031917e` too. `7db8990c877d` and `d384a0c86f62` are VOID. The integrator asked for this cut and for audit seven's three points.

| Point, one slow second click (1 second) at the same spot | `d384a0c86f62` | This cut |
|---|---|---|
| 1. One decided first, then "Count them", or "Yes, do not count" | pass | **pass** |
| 2. "Do not count": "Yes" must not land there | **FAIL**: its own question answered (classic 1366, new view 1366 and 390), and once the next student counted | **pass** |
| 3. Classic Home, phone width, after "Yes, do not count" | pass | **pass** |

Each at five spots on the button, both views, 1366 and 390.

**What is on main today:** P76, a slow second click counts another student's answer (both views; 16 of 16 decisions after the first, 0 of 24 firsts). P77, a class changed during a save gets the last class's list. And point 2 is on main by reading: the question takes the buttons' place there as well.

**What changed in this cut:** the question opens on its own line under the row, and the row keeps its two buttons ([picture](review-accessibility/late-answers/keep-place-question.png)). What closes or goes leaves its room ([picture](review-accessibility/late-answers/keep-place-decided.png)). "Checking for late answers…" is not shown while the list is read again after a decision, as it pushed the list down. Rows were followed through seven actions with a slow server, both views and sizes: each ends within half a pixel of where it was, but for a question opening, which moves the rows below it down by 55 to 81 px. While a save is under way rows can move for a moment and come back.

- **What it costs:** a decided student's place stays as tall as it was, so the list does not get shorter until the class is changed or the page is left.
- **After a refused save** the message is under the row. Shift and Tab goes back to its buttons; Tab goes on to the next student.
- **As before:** row 11 of 12, both views and sizes, the page does not move; double click, double tap, Enter twice decide nothing by mistake; six students worked down, 0 of 40 wrong; refused, then tried again; the class changed during a save.
- **Checks:** the journeys `late`, `lateHome` and `lateAdmin`, 12 of 12; `late` has new steps for all this, red on `d384a0c86f62`, and its own steps are unchanged. Platform test, 5 tests, seven breaks each red. 971 related platform tests, lint, colours, ledger, order test pass. Rig `ea9fbd901`, no alarm.
- **The CI job `teacher-new-view`, whole, on this cut:** 1 of 1 passes, 2 commands, 20:08 UTC, no alarm. First load by content: 0 bytes, all three pages.
- **Left as on main (audit three):** with a slow server, a click between the save and the reload changes the words to "1 answer changed nothing: already decided". The answer stays as decided.
- **Not run on this cut:** the whole suite, Safari, Firefox, a screen reader.

# Part 42: the work order of 25 December: cuts on main's tip `bbd2fce5a9fd` (25 December, 15:50 UTC)

**On main now:** LATE-ANSWERS-KEEP-PLACE (#996), and the guard against a held Enter on attendance marks (P75), so P61, P63, P74, P76, P77 and P75 are closed.

**The calculator, both files unchanged, both apply as they are (#961 is in):**

| Patch | sha256 | Tree on `bbd2fce5a9fd` | State |
|---|---|---|---|
| GRAPHING-CALCULATOR-NO-ROOM | `11b07af5167e` | `fa2197099a18` | audit three: TAKE here, 15:50 UTC; **READY 16:20 UTC:** jobs 3 of 3 pass (`polish-screens` 54 commands, `pass3-secure-screens` 4, `student-runtime-2` 8), own check 129 of 129, rig `ea9fbd901`, no alarm |
| GRAPHING-CALCULATOR-LINE-IN-SIGHT, on top (P66) | `58f5c0f75980` | `6db98c03d49a` | owner's yes in the lanes lead's chat, 25 December, 16:00 UTC, group 4 (O81); audit three: TAKE here. **READY 17:00 UTC:** jobs 3 of 3 pass (`polish-screens` 54 commands, `pass3-secure-screens` 4, `student-runtime-2` 8), own check 129 of 129, first load 0 bytes, rig `ea9fbd901`, no alarm |

Ledger over the two in one step 0; 699 and 701 related platform tests pass; lint and colours pass.

**The four of the owner's yes (Q347, Q356), one stack in this order,** `slice-patches/on-main-bbd2fce5/`:

| File | Row | sha256 | What moved |
|---|---|---|---|
| `01-ATTENDANCE-FIRST-MARK-WORDS` | 469 | `fae199d92c6a` | nothing |
| `02-ADD-A-REWARD-NOT-IN-ERROR` | N78 | `2c47b79b1801` | nothing but git's own index line |
| `03-TEKS-PATHWAY-WORDS` | 377 | `5e02d0244cac` | ledger records only |
| `04-ATTENDANCE-MARKS-ONE-MESSAGE` | 521 | `a02ac66b017f` | import lines and a comment beside set A's, in the two attendance panels; records. It is cut on 01, so the old join file is not needed |

Tree of all four `5b55bb420995`. Ledger from main over the set 0 (22 owner-approved, 8 fixes); order test and their own tests 30 of 30; 582 related platform tests; lint. The jobs `polish-screens`, `private-controls` and `teacher-new-view` are queued.

**Three fixes on top of the four,** nobody's yes needed, no new words: `05-TEKS-COURSE-CHOSEN-SAID` (F55) `1d1a5d8eac69`, `06-TEKS-PATHWAY-KEEPS-PLACE` (F56) `bce39120ecd1`, `07-REWARD-SUGGESTION-KEEPS-PLACE` (F61) `e56f2f25f2a6`. Only ledger records moved. Tree of all seven `7833f41a34b6`; ledger from main 0; 301 related platform tests, lint. No browser job yet.

**The Discipline Tracker, its own stack on main.** File 1 has the owner's yes in the lanes lead's chat, 25 December, 16:08 UTC (O85: a held key is one violation, two separate presses still two). Files 2 and 3 are OWNER-GATED:

| File | sha256 | One-line question |
|---|---|---|
| `DISCIPLINE-1-HELD-KEY-ONCE` (F62), **now alone on main** | `eed0dcc1eab3` | When a teacher holds Enter down on a violation button, may it count once, and not once for every repeat of the key? |
| `DISCIPLINE-2-PRESS-SAID` (F59) | `73f316c9848d` | May a screen reader be told what a violation press recorded, for whom, and the count? |
| `DISCIPLINE-3-UNDO-KEEPS-PLACE` | `69faf1616c31` | none of its own; it needs 2 |

Each has ledger 0 from main, the order test and every Discipline platform test. (`680b6d1a8b56`, file 2 as pushed at 15:52 UTC, is VOID: a ledger record was empty. File 3 is the same file.) No browser job yet.

**On main, one held key writes one violation for each repeat** (shown on the emulators on an earlier main: five records from one press; the code on `bbd2fce5a9fd` still has no guard, by reading). Two of a kind in five school days puts a student on the principal's report.

**No longer needed:** LIVE-ATTENDANCE-KEEPS-PLACE and ATTENDANCE-HISTORY-KEEPS-PLACE (set A and its guard do it).

**Main moved to `ec2d0ec5700a` at about 17:00 UTC (#1006, five files, none that these patches change).** Every file applies there unchanged; ledger, order test and own tests pass:

| Set | Tree on `ec2d0ec5700a` |
|---|---|
| GRAPHING-CALCULATOR-NO-ROOM | `00b2f89b8939` |
| and GRAPHING-CALCULATOR-LINE-IN-SIGHT on top | `5a0af3fe1b58` |
| 01 to 07 | `38ecebcee78b` |
| DISCIPLINE-1-HELD-KEY-ONCE | `53da636e044c` |
| DISCIPLINE 1 to 3 | `491649bdc009` |
| all twelve files together | `095d9c01f8d2` |

**The held key on the Discipline Tracker, driven on main** (17:00 UTC, main `bbd2fce5a9fd`, new view, Class, Conduct, 1366 wide, made-up class): Enter held on "Tardy" for 3 seconds, the key sent 37 times, wrote **37 violations** for one student, each marked "Sends after class" ([main](review-accessibility/discipline-held-key/main-new-view.png)). With DISCIPLINE-1: the key sent 72 times, **1 violation**; two separate presses after it, 2 ([with the guard](review-accessibility/discipline-held-key/guard-new-view.png)). Rig `ea9fbd901`, no alarm.

## P78: Enter held down on the teacher's other buttons (walked on main `ec2d0ec5700a` with DISCIPLINE-1, 18:22 UTC)

285 buttons, one of each kind on 32 screens of the new teacher view, made-up school: Enter held for about a second. 17 saved or asked the server at every repeat. Rig `ea9fbd901`, no alarm. 16 buttons were not reached (14 in the Library); dialogs, a student's page and buttons that appear only later were not walked.

| Button | One press | Held: 12 repeats, then 13 | |
|---|---|---|---|
| Grading, Gradebook, "Close period" / "Reopen period" | 1 save | 13 and 14 saves; **ends closed, then ends OPEN** | **the wrong way by chance** |
| Gradebook, "Turn on automatic publishing" | on | 13 and 14 calls; **ends on, then ends OFF** | the same |
| Plan, Pacing: "Hide", "Open now", "Make priority", "Recommend" | 1 save | 13 and 14 saves of two different states | the same, by the saves |
| Setup, Accounts, "Create code" | 1 call | 13 and 14 calls | asks for a new class code each time |
| Grade files, "Export again" | not caught in the count | 24 calls | |
| Save buttons (settings, schedule, notices, goal), "Preview this week" | 1 | 13 | the same thing saved again: no harm |
| Live Challenge, "Create Lobby" | | 13 calls | not a fault: the test school has no such function; the real button switches off |

"Log as sent" on Conduct (found by audit three, by reading) was not reached: no draft waited in that made-up day.

**The fix, one for all:** `slice-patches/ONE-HOLD-IS-ONE-PRESS-TEACHER.patch`, sha256 `3ce4f99cabd5`, on the head of #1013 (`6a770f227557`), tree `e2b6c833addf`; it applies on Set A (`ab7ce67e4397`). A held Enter is one press on every button and fold of the teacher's screens, both views, and in the "Are you sure?" box; two presses are two. Administration is not covered.

- **It adds nothing to the first load:** 0 bytes on all three pages.
- **Driven, rig `308fa23a5` with its repair for #1013, no alarm:** the ten buttons above that change or ask something save or ask once, held for 12 repeats and for 13, and end where one press ends. The journey `heldEnter`, 1366 and 390, light and dark: 4 of 4; without the guard 0 of 4.
- **Three forms before this one are VOID.** `4a7b37ad0655` missed the "Are you sure?" box (audit three). The next, never pushed, sat in a file drawn only once Find is opened: **it stopped nothing, and the platform test passed all the same**; only the browser showed it. `3f89da27816e`, never pushed, worked, cost 93 bytes and broke two of main's checks, which were not edited.
- **Checks:** 1,493 related platform tests, ledger, order test, lint. CI jobs on this tree, 6 of 6 pass, 65 commands, no alarm (20:18 UTC): `polish-screens`, `teacher-new-view`, `private-controls`, `browser-teacher-a11y-sweep` 1 to 3.
- **Audit three: TAKE, 19:50 UTC,** driven in both views with the guard on and off.

# Part 43: SET A, faults (Q540), joined by this lane (25 December)

Delivered as 14 commits in `slice-patches/set-a/`, one file each; what it holds, what was shown and what was not run is in [its README](../../../slice-patches/set-a/README.md). Base: the head of #1013, `6a770f227557`. End tree `9a30a5d3f4f5`. **Audit three: TAKE as a whole, 19:44 UTC;** it also ran the emulator suites this lane had not (Recovery 34, rules 10, secure Test 17, district jobs 15), all pass.

## This lane's seven, on the head of #1013 (`6a770f227557`), 25 December, 19:46 UTC

`slice-patches/on-1013/`, one stack in number order; it replaces 01 to 07 in `on-main-bbd2fce5/`. Only ledger records moved: code and tests are the same by patch-id. End tree `f3f5c8f647ab`; ledger 0 after each; 424 related platform tests, order test, lint. All seven and ONE-HOLD-IS-ONE-PRESS-TEACHER apply together on Set A (`0b76e3b1b1d0`). DISCIPLINE 2 and 3 (`on-main-bbd2fce5/`) apply on Set A as they are. **Audit three: CONFIRMED, 19:50 UTC. 01 to 04 land together:** 04 rewrites a ledger line of 01's, so 04 alone against its own parent shows 1. No browser job on this base yet.

| File | sha256 |
|---|---|
| `01-ATTENDANCE-FIRST-MARK-WORDS` | `ea9999dbfab0` |
| `02-ADD-A-REWARD-NOT-IN-ERROR` | `9a0652aaaea7` |
| `03-TEKS-PATHWAY-WORDS` | `fd081a095e8c` |
| `04-ATTENDANCE-MARKS-ONE-MESSAGE` | `0ff027725f74` |
| `05-TEKS-COURSE-CHOSEN-SAID` | `7bd8f8e59aa0` |
| `06-TEKS-PATHWAY-KEEPS-PLACE` | `26be613021e9` |
| `07-REWARD-SUGGESTION-KEEPS-PLACE` | `1503d33237b3` |

## The base of 25 December, 20:00 UTC: the integrator's second joined set (`92c7fee40ce2`, tree `4332f4695177`)

It holds main (with #1013), Set A and more. Every open patch of this lane applies there unchanged, ledger 0:

| Patch | Tree there |
|---|---|
| ONE-HOLD-IS-ONE-PRESS-TEACHER | `0a95d3c049c8` |
| `on-1013/` 01 to 07 | `5f51928f6269` |
| both of these together | `b545db4d40b7`: 1,349 related platform tests, lint |
| DISCIPLINE 2 and 3 (`on-main-bbd2fce5/`), OWNER-GATED | `56015b0abdf8` |
| all of them | `e8f39e4407a2` |

The browser jobs for the first two ran once, on the tree with both (`b545db4d40b7`), 25 December, 20:51 UTC: asked 6, ran 6, passed 6, 66 commands, no alarm (polish-screens 59, teacher-new-view 3, private-controls 1, browser-teacher-a11y-sweep 1 to 3, one each). `on-1013/` 01 to 07 are on the ready list, row 34. They apply unchanged on `a76f6c2ec6d0` too, tree `f0908798b0d9`.

# Part 44: a held Enter on Submit used every try (25 December, 21:56 UTC)

**SECOND CUT, 25 December, 22:55 UTC. The first (`fc8fde116306`, and `c03a0d89f754` on the third set) is VOID: audit three found that it does not hold on a busy machine.** A real key reaches the page as two events, the key and then its character, and the button is pressed on the second. The first cut's mark was gone by then when the machine was busy: 8 of 8 real holds on a relation mapping used 2 or 3 tries, and 5 of 8 in an exit ticket's box used the only one. The browser test could not see it, as Playwright sends the two as one.

| For | File | sha256 | Tree |
|---|---|---|---|
| main `e079f93ece87` | `slice-patches/HELD-ENTER-ONE-SUBMIT.patch` | `6f1cf6c962efaf0c5e3c6e60fb2106dbdf838dd8f4ae561ebf8753eb585038de` | `a6b5e5d8e8df` |
| the third set `1d0c8fcc1c88` | `slice-patches/on-1015/HELD-ENTER-ONE-SUBMIT.patch` | `917bf5edc868d2b1fbd3ecc45883c5e8666f17c16acee18d0762cab011aca345` | `4ec853331d6f` |

What changed, as the audit proposed: a repeat counts as held for half a second, not for its own event; a new key, the mouse or a finger ends it at once. The browser test now sends the key and its character apart, 5 ms between: with this cut 6 of 6; with the first cut 5 of the 6 fail, the same as with no fix. Eight deliberate breaks, each turns a platform test red. Ledger 0. **Not ready: the audit's word on this cut, the browser jobs and the tools' table are open.** The table below is the FIRST cut's, with Playwright's own keyboard. Measured again on this cut with a key's two parts sent apart, on 25 December: every "after" number is the same.


**A fault on main, lost tries, both student views.** The browser presses a button again at every repeat of a held Enter. A tool with its own Submit sent the same answer at each repeat: one long press on a relation mapping used all three tries and closed the question. The Submit in Work View's list did the same. And Enter held in the last answer box moved to Submit and then pressed it: on an exit ticket that used the student's only try.

`slice-patches/HELD-ENTER-ONE-SUBMIT.patch`, sha256 `fc8fde11630680d9f4e8c4ee4ec957f5ee5bf4ad1b8e35a1e524c5b4373e92a3`, cut on `28507a816231`, tree `489dbbb4ea878f251d371ff0e42fc4be298299ee`. It applies unchanged on `a76f6c2ec6d0` (one test file further), tree `0ea3c6afc255`. **Not ready yet: the browser jobs are running and the audit has not read it.**

A repeat of a held Enter never submits. Two separate presses are two; Space, mouse, touch and every other button are as they were. No word on the screen changes. No grading code, no change to the number of tries.

Tries sent on `28507a816231`, each tool inside the real question engine on a page with no try limit, a hold being 15 repeats:

| Tool | One press | Held on Submit, before | after | Held on Work View's Submit, before | after | Held in the last answer box, before | after |
|---|---|---|---|---|---|---|---|
| dataModelingLab | 1 | 16 | 1 | 16 | 1 | 15 | 0 |
| inverseCompositionLab | 1 | 16 | 1 | 16 | 1 | 15 | 0 |
| functionOperationsLab | 1 | 16 | 1 | 16 | 1 | 15 | 0 |
| systemsWorkspace | 1 | 16 | 1 | 16 | 1 | 15 | 0 |
| parabolaGeometryLab | 1 | 16 | 1 | 16 | 1 | 15 | 0 |
| polynomialWorkshop | 1 | 16 | 1 | 16 | 1 | no typed box | no typed box |
| sequenceExplorer | 1 | 16 | 1 | 16 | 1 | 15 | 0 |
| complexPlaneLab | 1 | 16 | 1 | 16 | 1 | 15 | 0 |
| exponentialLogBridge | 1 | 16 | 1 | 16 | 1 | 15 | 0 |
| transformationsLab | 1 | 16 | 1 | 16 | 1 | no typed box | no typed box |
| representationMatch | 1 | 16 | 1 | 16 | 1 | no typed box | no typed box |
| functionInvestigation2 | 1 | 16 | 1 | 16 | 1 | no typed box | no typed box |
| graphing2 | 1 | 16 | 1 | 16 | 1 | no typed box | no typed box |
| intervalNumberLine | 1 | 16 | 1 | 16 | 1 | 15 | 0 |
| relationMapping | 1 | 16 | 1 | 16 | 1 | 15 | 0 |
| constraintFunctionBuilder | 1 | 16 | 1 | 16 | 1 | 15 | 0 |
| matrixLab | 1 | 16 | 1 | 16 | 1 | 15 | 0 |
| radicalWorkshop | 1 | 16 | 1 | 16 | 1 | 15 | 0 |

**Not shown either way** (the script could not fill them in, so nothing was sent): regressionCalculator, signSolutionAnalyzer, stepAlgebra2, solutionReview2, openSortBoard, linearTableWorkbench, expressionMeaning, representationBridge, responseFormats. They hand their answer to the same code.

The "after" runs were made on the same product files as this cut; only a browser test and a note changed since.

What ran: 2,688 related platform tests pass (before the last change to the browser test and the note; the 130 that read those pass again on the cut). Ledger 0. Six deliberate breaks of the fix, each turns a platform test red. `tests/browser/afterLastMiss.mjs` has a new part, "held Enter", 6 checks: all pass with the fix, 5 fail without it. First load, student Home and teacher Home: 0 bytes, no file changed.

# The base of 25 December, 22:38 UTC: the third set (`1d0c8fcc1c88`, tree `8ef06aa10ad9`)

Main is `e079f93ece87` (the second set merged). What this lane has open, tried on the third set:

| Patch | On `1d0c8fcc1c88` | Tree there |
|---|---|---|
| HELD-ENTER-ONE-SUBMIT | see Part 44: `917bf5edc868` (`c03a0d89f754` is VOID) | `4ec853331d6f` |
| The seven, 01 to 07 | cut again: `on-1015/`. Only 01 (`cee768f6f631`) and 04 (`69ac51e81315`) changed: their records, and one argument in each one's own test, as the base gave the attendance handler one more. No product line changed. 02, 03, 05, 06, 07 are the same files | `784b55404871` |
| ONE-HOLD-IS-ONE-PRESS-TEACHER | applies unchanged; waits for the owner (N33) | `0c2d7e109af2` |
| DISCIPLINE 2 and 3 | apply unchanged; OWNER-GATED | `1f3d9e676508` |

Each patch of the seven has ledger 0 in turn. Their own tests with the ledger's and the attendance screen's: 48 of 48.

# Part 45: High contrast on My Math Path's own pages, row 308 (26 December, 14:22 UTC). OWNER-GATED (N62)

`slice-patches/on-main-f92c3c21/PATH-PAGES-HIGH-CONTRAST.patch`, sha256 `2d057cb9e6d84ffcdd5387441434237988d39ed68ac42c9cc098113e8150d8ec`, on main `f92c3c2183ee`, tree `12fb3420822b`; the same file on the fourth set, tree `676f9846f105`. Ledger 0. **Audit three: TAKE once the owner says yes** (26 December; driven in both student views and in the teacher's view of a student).

A student whose plan has High contrast saw no change on Path, Mastery Overview, My Progress, CCMR and Practice History: `MyMathPathApp.jsx` never read the support. It now sets the colours a practice question already sets for it. In both student views, as the lead ruled: a plan support that was not given. Not in a session (the server says which supports apply there), not on a teacher's view of a student. **Corrected after the audit:** a student marked for inclusion gets it too, without High contrast in the plan, as on Home and Assignments; nobody else sees a change. The patch's own note still says only "High contrast": its words are put right at the next cut.

| With the support, all five pages | Before | After |
|---|---|---|
| The faintest plain word, light | 5.74:1 | 15.27:1 |
| The faintest plain word, dark | 8.6:1 | 14.94:1 |
| Faint card edges on a page, light | 11 to 48 | 0 |

Words and edges with a colour of their own (a link, a status, a filled button, the text inside an empty search box) are as they were, and are not in these numbers. Nothing moves on the page.

Pictures, before on the left, in the classic view: [Path, laptop](review-accessibility-pictures/row-308-light-path.png), [CCMR, dark](review-accessibility-pictures/row-308-dark-ccmr.png), [Path, phone](review-accessibility-pictures/row-308-phone-path.png).

What ran: `F38-pages`, new, passes with the patch and fails without it; the job browser-accessibility-ratchet passed with it on `1d0c8fcc1c88` (1 of 1, 3 commands). Its platform test 3 of 3, four deliberate breaks each turn it red. First load +0 on `1d0c8fcc1c88`.

# The base of 28 December: main `e621c17f0d0d` (tree `ed3346ee1ea3`), and the fourth set on it (`f80367512598`)

Re-based once, 01:12 UTC. Ledger 0 in one step from main for every tree. Own and near platform tests only; no browser job, as the lead asked.

| Patch | On main | On the fourth set | Tests |
|---|---|---|---|
| HELD-ENTER-ONE-SUBMIT, cut again: `on-main-e621c17f/`, sha256 `8a03ecc4083e`. Only the line numbers in five ledger records moved. `917bf5edc868` does not apply here | `0b78a6f48d1c` | `e56e4b2c3a8c` | 459 of 459 on main |
| The seven, unchanged | | `12192887600d` | 488 of 488 |
| PATH-PAGES-HIGH-CONTRAST, unchanged, waits for N62 | `858731d662cf` | `784e00cde443` | 436 of 436 on main |
| ONE-HOLD, `after-fourth-set/`, unchanged, waits for N33 | | `65cc7e1872ae` | 79 of 79 |
| DISCIPLINE 2 and 3, unchanged, wait for the owner | | `484682d32072` | 1,089 of 1,089 |

# The base of 26 December, 22:26 UTC: main `7205e19b49f0` (tree `3e2cb4993522`)

Re-based at 22:48 UTC: HELD-ENTER-ONE-SUBMIT `917bf5edc868` applies unchanged, tree `8cc130c7b90d`, ledger 0, 459 of 459 near platform tests. PATH-PAGES-HIGH-CONTRAST `2d057cb9e6d8` (waits for the owner) applies unchanged, tree `056c76f05dd4`, ledger 0, 436 of 436. No browser job, as the lead asked. 
On the fourth set as rejoined on this main (end tree `88e52fb3442d`), 22:50 UTC, every file unchanged, ledger 0 from main and from the set, no browser job:

| Patch | Tree | Own and near platform tests |
|---|---|---|
| The seven: `on-1015/` 01, 02, 04, 07 and `after-fourth-set/` 03, 05, 06 | `864f9f506bfc` | 488 of 488 |
| ONE-HOLD, `after-fourth-set/`, waits for N33 | `335e078a1224` | 65 of 65 |
| DISCIPLINE 2 and 3, `on-main-bbd2fce5/`, wait for the owner | `cbc65549594b` | 106 of 106 |
| HELD-ENTER-ONE-SUBMIT | `6066482bc9e4` | on bare main, above |
| PATH-PAGES-HIGH-CONTRAST | `1dca1445cd38` | on bare main, above |

# The base of 26 December: main `f92c3c2183ee` (tree `ad62c9cc72ec`), and the fourth set on it (tree `25d7b23ae8eb`)

Nothing of what follows was on main at 14:06 UTC. Files are in `slice-patches/on-1015/` unless said. Ledger 0 for each tree.

| Patch | On main | On the fourth set |
|---|---|---|
| HELD-ENTER-ONE-SUBMIT `917bf5edc868` | unchanged, `361109e41238` | unchanged, `b03a25b4d9d5` |
| The seven | unchanged, `3af5d7ebe4be` | `2c3284653a4e`: 03 `6cff75d198e8`, 05 `7e8aca1e97e8`, 06 `2df897ea6269` in `after-fourth-set/`, ledger records only; 01, 02, 04, 07 the same files |
| ONE-HOLD-IS-ONE-PRESS-TEACHER (waits: N33) | unchanged, `452451ec91e0` | `after-fourth-set/`, `b4f48ec36053`, tree `b6947805e5ca`: the same added lines, put beside the set's own journeys |
| DISCIPLINE 2 and 3 (wait for the owner) | unchanged, `2c467ed0644d` | unchanged, `40675daf00a7` |

**Held Enter, all tools, with a key's two parts sent apart:** 25 tools had the fault, each 16 tries for one hold without the patch and 1 with it. To the 18 in Part 44 add signSolutionAnalyzer, stepAlgebra2, responseFormats, regressionCalculator, linearTableWorkbench, representationBridge and expressionMeaning. openSortBoard did not have it (1 and 1); solutionReview2 has no Submit.

**Browser jobs of 26 December, no alarm.** Held Enter on main (`361109e41238`): asked 6, ran 6, passed 6, 71 commands. The seven on the fourth set (`2c3284653a4e`): asked 3, ran 3, passed 3, 63 commands (polish-screens 28, polish-screens-2 31, teacher-new-view 4). Platform: 3,453 of 3,453 related tests on main with both; 488 of 488 on the fourth set with the seven.

**Audit three:** HELD-ENTER TAKE, on main and on the fourth set; the seven CONFIRMED on both. 01 and 04 land together.

**Browser jobs of 25 December, on `cc82dca70527`** (held Enter and the seven on `1d0c8fcc1c88`): asked 8, ran 8, passed 8, 143 commands, no alarm. 3,090 related platform tests passed there. First load +0.

# Comparison, all parts

## The integrator's branch of 30 December (`7e54fc738c6c`, tree `6ccfa2fb7f2f`), written 08:50 UTC

Two cuts, in `slice-patches/on-tip-7e54fc73/`. Against the files before them, only switch-ledger records changed.

| Cut | Files | End tree | Ledger from the tip | Whole unit suite |
| --- | --- | --- | --- | --- |
| Held Enter | `HELD-ENTER-ONE-SUBMIT.patch` | `d1e7a7680207` | exit 0 | exit 0: 25,571 tests, 25,569 pass, 0 fail, 2 skipped |
| This lane's seven, in number order | `01` to `07` | `a8a66ba32971` | exit 0 after each | exit 0: 25,590 tests, 25,588 pass, 0 fail, 2 skipped |

- The seven: `03`, `05` and `06` are new files; `01`, `02`, `04` and `07` are the files of `slice-patches/on-1015/`, byte for byte.
- The two skipped tests are the "real callable" pair, the same two in both runs. Neither cut touches them.
- The branch has since moved to `b094128cc41d`. Both cuts apply there with ledger exit 0, each alone and both together
  (held Enter first, end tree `2ba2e8d4a7ef`). The whole suite was not run there, nor on the two together.
- No browser job was run on these cuts.

## Against the conformance report draft

`docs/accessibility/accessibility-conformance-report-draft.md`, as on main. It says it is a draft, that no screen
reader was used and that nobody has signed it; all still true. SUPPORTED AS CLAIMED means that nothing found here on the ten
screens contradicts the row. Where a row says "Partially Supports", findings that fit inside that are listed as additions to it. The new teacher view was opened in the second part.

### Level A

| Criterion | Draft (student / teacher) | Verdict | Finding or note |
| --- | --- | --- | --- |
| 1.1.1 Non-text Content | Partially / Partially | SUPPORTED AS CLAIMED | 12 question types: no raw LaTeX, 9 math boxes named, 11 graphs with text (K6, K7) |
| 1.2.1, 1.2.2, 1.2.3 Media | Not Applicable | NOT CHECKED | None seen; the source was not searched |
| 1.3.1 Info and Relationships | Partially / Partially | OVERCLAIMED in the detail | The level is right. The text lists only eight landmark details as "known and not fixed"; add F16, F15, F20 |
| 1.3.2 Meaningful Sequence | Supports / Supports | SUPPORTED AS CLAIMED | Tab order follows the page on all ten |
| 1.3.3 Sensory Characteristics | Partially / Not Evaluated | NOT CHECKED | |
| 1.4.1 Use of Color | Supports / Not Evaluated | NOT CHECKED | Right and wrong answers do carry words ("✗ Check this", "Correct!") |
| 1.4.2 Audio Control | Supports / Supports | NOT CHECKED | |
| 2.1.1 Keyboard | Partially / Supports | SUPPORTED AS CLAIMED | Add F30 (STAAR References in a short window) |
| 2.1.2 No Keyboard Trap | Supports / Supports | SUPPORTED AS CLAIMED | |
| 2.1.4 Character Key Shortcuts | Supports / Supports | NOT CHECKED | |
| 2.2.1 Timing Adjustable | Partially / Supports | SUPPORTED AS CLAIMED | Warnings at 2:00 and 0:30 announced on the exit ticket and the secure test; extra time is named |
| 2.2.2 Pause, Stop, Hide | Partially / Supports | SUPPORTED AS CLAIMED | Add F11 |
| 2.3.1 Three Flashes | Supports / Supports | NOT CHECKED | The one pulse seen in a round is about once a second |
| 2.4.1 Bypass Blocks | Supports / Supports | SUPPORTED AS CLAIMED | |
| 2.4.2 Page Titled | Supports / Supports | SUPPORTED AS CLAIMED | One nuance: a student's details keep the title "Grades – MathMaster" |
| 2.4.3 Focus Order | Supports / Supports | **OVERCLAIMED** | F7, F13, F14, F23, F25. The row's evidence is six dialogs; these are not dialogs |
| 2.4.4 Link Purpose | Supports / Supports | SUPPORTED AS CLAIMED | |
| 2.5.1 Pointer Gestures | Partially / Supports | NOT CHECKED | |
| 2.5.2 Pointer Cancellation | Supports / Supports | NOT CHECKED | |
| 2.5.3 Label in Name | Partially / Supports | SUPPORTED AS CLAIMED | On the trees read |
| 2.5.4 Motion Actuation | Not Applicable | NOT CHECKED | |
| 3.1.1 Language of Page | Supports / Supports | SUPPORTED AS CLAIMED | |
| 3.2.1 On Focus | Supports / Supports | SUPPORTED AS CLAIMED | |
| 3.2.2 On Input | Supports / Not Evaluated | **OVERCLAIMED** (student) | F5. The row says student screens change "only when a button is pressed" |
| 3.3.1 Error Identification | Supports / Not Evaluated | **OVERCLAIMED** (student) | F4, F3, F15. Lesson answers do meet it: the box gets `aria-invalid="true"` and a description. Teacher: F15 is first evidence for the empty cell |
| 3.3.2 Labels or Instructions | Partially / Supports | SUPPORTED AS CLAIMED | |
| 4.1.1 Parsing | Supports / Supports | NOT CHECKED | Obsolete |
| 4.1.2 Name, Role, Value | Supports / Supports | OVERCLAIMED in the detail | "Every one of 11,709 keyboard stops has a name" is true, but F16 and F18 show names that do not tell controls apart (that belongs under 2.4.6). The level stands |

### Level AA

| Criterion | Draft (student / teacher) | Verdict | Finding or note |
| --- | --- | --- | --- |
| 1.2.4, 1.2.5 Media | Not Applicable | NOT CHECKED | |
| 1.3.4 Orientation | Supports / Not Evaluated | SUPPORTED AS CLAIMED | Fourth part: every scene worked both ways round |
| 1.3.5 Identify Input Purpose | Supports / Supports | SUPPORTED AS CLAIMED | Read in `LoginScreen.jsx`. The sign-in "connect your account" ID box uses `autoComplete="off"` |
| 1.4.3 Contrast (Minimum) | Partially / Partially | OVERCLAIMED in the detail (student) | The level is right. The row says only graph labels remain open; add F21 and F22, the STAAR view's colour choices. Add F27, and F29 on an ordinary lesson: "In the light theme, no text fails on any screen read" does not hold once an answer is marked wrong. Graph labels were not re-measured |
| 1.4.4 Resize Text | Supports / Supports | **OVERCLAIMED** | F6: "More" cut to "M…", text overlapped. The draft measured 200% *text* size, not browser zoom at laptop size |
| 1.4.5 Images of Text | Supports / Supports | SUPPORTED AS CLAIMED | |
| 1.4.10 Reflow | Partially / Partially | SUPPORTED AS CLAIMED | F6 is a height problem that this criterion does not name |
| 1.4.11 Non-text Contrast | Partially / Not Evaluated | SUPPORTED AS CLAIMED, but one sentence is wrong | "Focus rings … are measured at 3:1 or better in both themes on student tools" is not true of the math answer box (F1) or "Read aloud" (F12). F2 decides the edges it calls unmeasured, student and teacher: they fail |
| 1.4.12 Text Spacing | Supports / Supports | **OVERCLAIMED** (teacher) | F19 |
| 1.4.13 Content on Hover or Focus | Partially / Not Evaluated | NOT CHECKED | |
| 2.4.5 Multiple Ways | Supports / Supports | SUPPORTED AS CLAIMED | |
| 2.4.6 Headings and Labels | Supports / Partially | SUPPORTED AS CLAIMED | Add F18, F20. The teacher text is out of date: it says one dialog starts at level 3 and the Math Tools Lab has two level-1 headings, which the audit records as fixed |
| 2.4.7 Focus Visible | Supports / Supports | **OVERCLAIMED** | F8 is 1:1. F1 is weak rather than absent, since the caret shows. The walk's test looks for a style change, not for one that can be seen |
| 3.1.2 Language of Parts | Partially / Not Applicable | NOT CHECKED | |
| 3.2.3 Consistent Navigation | Supports / Supports | SUPPORTED AS CLAIMED | |
| 3.2.4 Consistent Identification | Supports / Not Evaluated | NOT CHECKED | |
| 3.3.3 Error Suggestion | Partially / Not Evaluated | SUPPORTED AS CLAIMED | "Not quite. You have 2 tries left. Focus on: Fraction." Pre-Flight's messages also say what to do |
| 3.3.4 Error Prevention | Supports / Partially | SUPPORTED AS CLAIMED | The secure test has a review page: "After you submit, you can't change your answers." |
| 4.1.3 Status Messages | Partially / Not Evaluated | SUPPORTED AS CLAIMED | Add F10 and F24 (student). F7, F17 and F23 are first evidence for the teacher cell |

### The three WCAG 2.2 rows

| Criterion | Draft | Verdict | Note |
| --- | --- | --- | --- |
| 2.4.11 Focus Not Obscured | Partially / Partially | OVERCLAIMED in the detail | "No keyboard stop found hidden under a bar" on student screens: F3 is one, though focus is put there by the page, not by Tab |
| 2.5.7, 2.5.8 | Partially / Supports | 2.5.8 SUPPORTED AS CLAIMED (student); the rest NOT CHECKED | Fourth part; F30 needs a drag (2.5.7) |

## What is done well

- Mathematics is given to a screen reader as words: "If 2 times the quantity x minus 6 equals 10 , what is the value of x ?"
- Submitting a lesson answer: the result is announced, focus stays put, the box is marked invalid with a description,
  and the button says the cost ("Submit — uses 1 of 2 tries left").
- Exit ticket and secure test warn at 2:00 and 0:30 in an assertive region that is always mounted, and say what
  happens to unfinished work. No clock speaks every second. The secure test's clock can be hidden.
- Extra time is shown as such: "Exit ticket open · extra time".
- The secure test lists every question with its state in words, and its question list opens, closes on Escape and
  gives focus back.
- Live Challenge answers are real radio buttons with arrow keys, and the start is counted aloud ("Get ready… 3").
- Reduced motion: nothing was animating in any scene scanned with it on; the round's pulse and the lobby's dot both stop.
- A skip link, one main landmark and a page title everywhere. A student's page changes move focus to the heading (a
  teacher's do not: F23).
- The student profile drawer takes focus, closes on Escape and returns focus to the name that opened it.

## Tests-only patch

`slice-patches/review-accessibility-probes.patch` adds a hand-run browser driver, `accessibilityReviewProbes.mjs`,
and one harness page. It changes no product file and is not wired into CI.

| Run | P1 (F1) | P2 (F8) | P3 (F3) | P4 (F4) | P5 (F5) | P6 (F2) | Exit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Product as reviewed | FAIL | FAIL | FAIL | FAIL | FAIL | FAIL | 1 |
| Trial fixes for P1 to P3 only | PASS | PASS | PASS | FAIL | FAIL | FAIL | 1 |
| Trial fixes for all six | PASS | PASS | PASS | PASS | PASS | PASS | 0 |
| Fixes removed (P4 to P6 re-run) | | | | FAIL | FAIL | FAIL | 1 |

P7 (F21) was added in the second part: FAIL as reviewed (exit 1, with all seven red), PASS with a two-line trial fix (exit 0). P7 reads only an unmarked answer, so it did not see that the two lines break a marked one; the patch in the third part has a test of every state.

The trial fixes were made in the working tree only and removed; they are not in this branch. They show that the probes can pass, not
that those fixes are finished: they had no other test run against them.

## Not covered

- **No screen reader was run.** What is described is Chromium's accessibility tree and which live regions changed.
  Unverified, therefore: whether NVDA, JAWS, VoiceOver or ChromeVox speak those messages, in what order, and whether
  a focus move cuts them off; how MathLive's answer box reads and echoes typing; whether a graph's `application` role
  takes over the arrow keys sensibly; table reading; braille; and whether a blind student can finish a lesson.
- **Browser and device.** Chromium on Linux only. No Chromebook, Safari, Firefox, real browser zoom, magnifier, switch or voice
  control. Zoom was imitated by window size.
- **Screens and states.** Real phones, and what the fourth part lists; Windows contrast themes; Google sign-in; later stages of a secure test; a finished
  Path session; Spanish; the teacher's projector; in the graph games, a right answer, a finished set and the two other
  rush games; the STAAR view's review page, drawing tools and graph questions; seven of the new teacher view's 93
  readings (Setup and one Families screen, where my time limit cut the run), and most of that view's own dialogs.
  Reduced motion was measured on still scenes, a round's last seconds and the results; the rest was read in the code.
- **The moment an exit ticket closes.** Moving the page's clock past the end left "0:00" and an enabled Submit for
  6 seconds. That may be the harness, so it is a question, not a finding.
- **Graph questions** were checked for names and for keyboard reach by the repository's own script, not worked by hand.
