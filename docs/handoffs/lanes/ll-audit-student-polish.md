# Audit of claude/lane-polish-student-screens

The audit lane for the student polish patches. It builds nothing and fixes nothing. Newest verdict on top.

## Verdicts

### 31 December 2026, 08:45 UTC: ROW 30: ten files or nine depends on the landing; the TAKE covers both (board row 112)

Same bytes, same base `aba2c5f81edc` as the 02:03 entry below. **"All ten together" there is right only when they land in one step with track 3.** Counted here with `switch-ledger.mjs`:

| Landing | Take | End | Ledger, in one step |
| --- | --- | --- | --- |
| track 3 and these in ONE landing, counted from main `23f5bdcca` | all ten | `c255582ebd75` | 0 (1 between 26 and 29) |
| these AFTER track 3 is on main | **nine, 21 to 28; leave 29 out** | `114ac5bc9675` | 0 from `aba2c5f81edc`, and 0 after each of the nine; with 29 it is red (1 hunk with no box, 1 record gone) |
| the launch list on main first, then track 3 and these | not ready | | **red from `d2941fbe7e47`: 8 hunks with no box, 11 records gone. The same with these ten and without them, so it is track 3's own;** it needs a records file from track 3's lane |

- **TAKE on the nine, for the second row.** File 29 changes one ledger record and nothing else, so the app, the server and the tests are the same with and without it; what was run on `c255582ebd75` stands for `114ac5bc9675`. `switchLedger.test.mjs` on the nine: 14 of 14.
- **The counts hold for the records as they are on these trees.** If main holds something more when the day comes, count again first.
- **Not run again:** the 3,231 tests, as no file they read is different. Not run: the whole suite, any browser.

### 31 December 2026, 04:58 UTC: the integrator's question on linked `node_modules` and the math fonts: nothing to walk again

- **Today's trees are copies.** `w/y1`, where all of track 8's pages and Conduct and Restore were walked, holds the files themselves (`cp -al`). "outside of Vite" in its server's log: **0**. No server of mine is left running.
- **It did happen here once, on 23 December,** and was found and closed that day: my trees shared one folder by a link until 14:55 UTC, and the teacher-workflow harness drew formulas in a stand-in font. Its three logs still say so (36, 76 and 8 times). Every verdict that rested on a formula's size was run again with the real fonts, and the hold was lifted at 15:40 UTC; both notices are below, marked closed.
- **After that hour** I still made links in some trees, up to 24 December, for unit tests, builds, the ledger and the rig's own guard. By my commands' record, every tree a page was served from since then had a copy first, and no log kept since then holds the message. Logs that a later run wrote over cannot be asked.

### 31 December 2026, 04:18 UTC: Conduct and Restore on today's main `06614a7ee2e2`: both TAKEs stand, once the owner says yes; C8's suite is in

- **Conduct** `75bf83ade041` gives `857300c13f35`, **Restore** `841f023182ea` gives `40cf0cd4a26c`, both together `ef1afa64ed9e`. Same bytes as taken, plain `git am`, ledger 0 for each. Main did not touch either page's file since `666581f983f9`. With both: their unit tests and `switchLedger` 21 of 21. No browser was run on this main.
- **C8** `720f564d6b45` on `5bed55130ab3`, by the lane's word: `tests/platform` 25,715 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165. Its verdict stands: TAKE, with the integrator's word.

### 31 December 2026, 03:50 UTC: track 8, lane C, C7C cut again, ONE CLOCK for the laptop's page and the phone's (tests only): TAKE, after C7B and before lane A's workflow file

`claude/lane-t08c-teacher-phone-live` at `e8edb36a389b`, `C7C-ONE-CLOCK-TESTS-ONLY.patch`, sha256 `77fc1316f832`. Tree `e850f7bf7e9b` to `01b3812b344c`, ledger 0; C8 (`720f564d6b45`) on top: `a76cd8d5423a`. It takes the place of `4b80bf07282d`, withdrawn, below. Every line read: one helper, `teacherPhonePage.mjs`.

- **The checks ask no less than before.** No word, time or count is masked; the page's words are compared exactly. What changed is the clock the page is given: every page of a run opens at 11:00:00 and its date stays inside that minute.
- **The gap between the pages no longer matters,** really waited for on the sealed rig: 65 seconds before the phone's page, Class page 23, Files 39, and Setup and Families 85 (before its ninth phone page, Failure notices); 310 seconds, Class page 23 and Files 39. All pass.
- **A wrong time on the phone is still caught:** with the phone's clock alone set one minute wrong, the same three checks are red at 390 and at 360, and say which words differ.
- **As cut, with C8 on top:** Class page 23, Files 39, Setup and Families 85, Attendance and Conduct 54, Live Challenge 59, TEAMS 37, Live room 68, pages keeping their own layout 33. All pass.
- **Its limits.** After 15 seconds the page's date goes at a hundredth of its pace, so these checks do not see what a page says after minutes of being open; none of them asks that. A page open more than about 25 minutes would pass the half minute; the CI jobs stop at 20.

**So lane A's `fc8570e268e7` need wait no longer for the clock,** once this file is beneath it.

**Not run:** the four CI jobs again with it, the whole suites; the trees on the fourth step's end (`82cb396b9312` to `07841c3fab48`) are the lane's word.

### 31 December 2026, 02:51 UTC: track 8, lane C, C7C, the phone checks and the clock (tests only): WITHDRAWN by the lanes lead, do not place it

**`4b80bf07282d` is withdrawn (02:44 UTC): it made the checks ask less.** The message came while this read was running. A new cut comes, with one clock for the laptop's page and the phone's and nothing masked; it needs its own read. What follows is kept for the fault it shows: how to make it on purpose, and which three checks turn red.

`claude/lane-t08c-teacher-phone-live` at `b50eef2988bb`, `C7C-CLOCK-TESTS-ONLY.patch`, sha256 `4b80bf07282d`. One helper of the browser checks, `wordsOf`. Tree `e850f7bf7e9b` to `6e361f81fd5a`, ledger 0; C8 (`720f564d6b45`, unchanged) on top: `d7e43c8137cf`.

- **The fault, made on purpose** by setting the phone's clock ahead of the laptop's in a scratch copy, sealed rig. One minute ahead, old helper: Class page, Files and Failure notices red at 390 and at 360, "9:02 AM" against "9:01 AM". New helper: 23, 39 and 85, all pass; Attendance and Conduct 54, Live Challenge 59 and the Live room 68 with them.
- **Five minutes ahead** (a slow machine): Class page 23, Files 39, Setup and Families 85, Live room 68, all pass. With no shift: 23, 39, 85.
- **What it stops seeing: a wrong time of day, or a wrong count of minutes, on the phone alone.** That is safe here: a phone layout is a stylesheet and a change of order, which cannot write a different time. A time that is **missing** is still seen (its place in the words is gone), and one that is cut or hangs off the screen is held by another check, which reads the page itself. Every other word is compared as before.
- **It also answers a red the lane could not explain** (Failure notices at 360, once): that page says when TEAMS was read, to the minute.
- **Left:** `teacherPhoneStaysPutJourneys` has a guard of its own for "9:01" but none for "12 min". It measures its two pages within seconds of each other, so a red by the clock is possible and unlikely. Nothing asked now.

**Not run:** the four CI jobs again, the whole suites (no unit test reads this file's words).

### 31 December 2026, 02:16 UTC: the same test, two cures: TAKE lane B's 14; lane A's file is withdrawn

**THE LEAD'S LAST WORD, 02:17 UTC: lane B's 14, `bf6082d257c7`, is the cure, after its 13. Lane A's `3f27672cdb00` is withdrawn; do not place it.** The TAKE holds for that sum. Lane B had taken the file off its branch; it is back at `a80cd5f2d4`, the same sum, checked here.

They edit the same lines and do not go together (tried).

**TAKE:** `claude/lane-t08b-teacher-phone-assigning` at `a80cd5f2d4`, `14-OVERLAY-TEST-KNOWS-THE-LIVE-ROOM-TESTS-ONLY.patch`, sha256 `bf6082d257c7`, after lane B's 13. Tests only.

| | Lane B's 14 `bf6082d257c7` | Lane A's `3f27672cdb00` |
| --- | --- | --- |
| Before C8 lands | green | red |
| With C8 | green | green |
| My three breaks that slip past lane A's: a "not" before the switch, "true or" before it, the sheet asked for outside the loader | red, red, red | green, green, green |

- **Is it looser anywhere than the test it changes? No.** The line for every other screen is word for word the old one. For the Live room, each ask must stand inside the one loader, with its failure caught; the loader is named twice only and used only behind the switch. The early return, where the Live room asks for no sheet, hides nothing: a sheet that nobody asks for turns the last test red (tried).
- 11 breaks by hand with C8 there, 11 red. A true join of lanes A, B and C with C8, on `afc3f8d44`, with their checks and records (the joined list's own record was not remade, so no ledger count here): 4 of 4, and all the phone unit tests 12 of 12.
- Trees rebuilt here, as the lane gives them: `309d3aa3ec3d` to `58685fcfabfa`, `0c128b898c89` to `0ff98d6cd5ae`, `bbc86ef2c350` to `99b7a8fc0946`.
- The lane's page names its base `eb49e40c08`; no such commit is here. It is `eb49e40c0b33`, whose tree is the one it gives.
- **Not run:** the whole suites (the lane's is running on `0ff98d6cd5ae`), any browser (no page changes).

### 31 December 2026, 02:13 UTC: track 8, the phone sheets' test knows the Live room (tests only): WITHDRAWN by the lead's word, see the entry above

`claude/lane-t08-teacher-phone` at `fd6d4e6c58`, `slice-patches/t08-teacher-phone/workflow-for-the-live-room/TEST-ONLY-OVERLAY-SHEETS-KNOW-THE-LIVE-ROOM.patch`, sha256 `3f27672cdb00`. An independent read: another auditor and lane A wrote it.

- **An existing check is edited, and rightly.** With lane B's pieces and C8 together `teacherPhoneOverlaySheets.test.mjs` is red (2 of 3) though the app is right: the Live room asks for its sheet inside a loader. The rule for every other screen is word for word as it was.
- **Joined here** from lane A's 01 to 05, lane B's 06 to 13 (`8416df098b1b`), lane C's C1 to C8, on `afc3f8d44`: red before, 3 of 3 after, red again without C8. All the phone unit tests on it 11 of 11. The two workflow files were not beneath; this test reads only `src/`.
- **8 breaks by hand.** Five are red in this test. Three are green in it: a "not" before the switch, "true or" before the switch, and the sheet asked for outside the named loader. **All three are red in `teacherPhoneLiveRoom.test.mjs`,** which builds Home with the switch off and reads what is in it. So the two together ask no less than before, and that file must stay.
- **Offered, not asked:** `/drawnPanel\(globalThis\.__TEACHER_PHONE_LAYOUT__ \? roomInItsLayout : classicHome\b/` in the last line would catch the first two here as well.

**Not run:** the whole suites, any browser (no page changes).

### 31 December 2026, 02:03 UTC: ROW 30 (and row 50), THE TEN STUDENT SCREEN FILES, on track 3's end: TAKE, all ten together (board row 112)

`claude/lane-polish-student-screens` at `f385b9626986`, `slice-patches/student-screens/on-fifth-step-88ea35479521/`. **Base: track 3's end `aba2c5f81edcc58ab8735f674b4ef0b52805ee3e`. END: `c255582ebd75b23c408d7a765e70307709bc8354`.** Plain `git am`, in name order. The owner's yes to the work is Q710, by the lane's page; each merge and each release is its own yes. No switch: students see each once it is released.

| File | sha256 | Tree after | Ledger from main `23f5bdcca` |
| --- | --- | --- | --- |
| `21-WORDS-START-AT-THE-LEFT` | `863253d0be7d` | `32343b888f7a` | 0 |
| `22-ROW-210-ROUND-NOT-DRAWN` | `59badf4c630d` | `1e1b9e55e314` | 0 |
| `23-ROW-286-NO-GRAPH-PRAISED` | `417cd6067350` | `a3f913c33948` | 0 |
| `24-ROW-261-PHONE-DIGIT-PAD` | `c787fdda605d` | `27b681383d46` | 0 |
| `24b-ROW-50-HELD-ENTER-ONE-SUBMIT` | `01b48d46d68c` | `27e60c1a4d0a` | 0 |
| `25-ROW-514-UNCHANGED-ANSWER-ASKS` | `261744a97f7e` | `fe707464194e` | 0 |
| `26-ROW-531-ONE-WAY-BACK` | `0fa4e8884cd9` | `9d5783f21d64` | 1 |
| `27-ROW-209-SLOW-LINE-TIME-UP` | `49a3d30b4cb7` | `031175503781` | 1 |
| `28-ROW-528-OVERVIEW-BY-KEYBOARD` | `70e6d13493a3` | `114ac5bc9675` | 1 |
| `29-LEDGER-JOIN-ROW-30-AND-26-IN-ONE-LANDING` | `51bc6dbf5f5b` | `c255582ebd75` | 0 |

- **These are the bytes taken.** All ten are, byte for byte, the files of the 20:14 UTC entry of 30 December below, where every line outside the ledger was shown to be that of the cut read and taken at 10:49 UTC the same day.
- **Do not stop between 26 and 29:** the ledger is 1 there, and 0 again with 29.
- **Rebuilt here from the files:** the fourth step's end `d2941fbe7e47`, track 3's `48cb80b8d047`, its closing check `aba2c5f81edc`, then the ten. Every tree exact.
- **Against the end taken at 20:14 (`93ba2fa1faeb`), two test files differ and nothing else:** `gradesIndexExemptions.test.mjs` (one line) and `newTeacherViewParityJourneys.mjs`, both from the base. The app, the server and the build's own files are the same, so what ran in a browser there stands here.
- **Ran on this end:** the test files the ten touch and every test that reads the source folders, 320 files: **3,231 of 3,231.** The 15 reds of the 20:14 entry are gone.
- **Ran by this audit on the earlier cut of the same lines** (30 December, 10:49 UTC): 6,448 of 6,448 tests, ten browser checks, the ride 30 of 30.
- **Not run by this audit:** the whole unit suite and any browser on this end, the emulator suites, CI's full browser jobs, Safari, a real phone. The lane reports 13 browser jobs of 13 green on `93ba2fa1faeb`, one of them on its second run.

### 31 December 2026, 01:18 UTC: "Restore a student's saved work" follows the class at the top (NO SWITCH): TAKE once the owner says yes (CF2)

`claude/lane-t08c-teacher-phone-live` at `5a2b4898619b`, `RESTORE-CLASS-NOT-APPLIED.patch`, sha256 `841f023182ea`. Seven lines of `ToReview.jsx`; every line read.

- **Trees, the same file on all four:** main `666581f983f9` gives `e8cbc8e6764e`, the fourth step's end `d2941fbe7e47` gives `c48e6ec6dec7`; after Conduct's `75bf83ade041`, `516f7f97651c` and `33a572a25a31`. Ledger 0 on each.
- **Run on the last one, both cures on the fourth step's end** (the lane ran its browser check on main only): sealed rig, 6 of 6, and Conduct's 10 of 10 beside it; without the seven lines, 2 of the 6 are red. All tests that read either page: 219 of 219 there, and on main with both. 4 breaks by hand, 4 red.
- **(a) A recovery under way stays.** With an assignment chosen and another class chosen at the top, both boxes stand and the panel is the same one, not drawn anew, so what is typed in it stays. The panel sends its own class with every request, and names it in the box above it, so work cannot be restored to the class at the top by mistake.
- **(b) "All classes" empties the box** and closes the assignment box, as the page does when it opens on all classes. **(c)** A class chosen in the box gives way at the next change at the top, as long as no assignment is chosen. Both are what a teacher would expect; no change asked.
- **First load:** see the line on the byte in the entry below; only the two pages' own files differ in the build.

**Not run:** the whole suites (the lane's are queued), a recovery run to its end after the class was changed (no report was asked for in the made-up school), emulators, any browser but Chromium.

### 31 December 2026, 01:11 UTC: Conduct follows the class at the top, cut once more: TAKE stands, once the owner says yes

`CONDUCT-CLASS-NOT-APPLIED.patch`, sha256 `75bf83ade041` (`3a0a7de1dc6c`). `ec6ba908c79c` in the entry below is void; what that entry says of it holds here, as the page's lines are the same.

- **By program, one unit test is all that moved** (19 lines): the student search, the principal's details and the test students' IDs, half typed, stay when the class changes. Clearing any of the three turns it red, one by one.
- Main `666581f983f9` gives `7099c63d9fae`, the fourth step's end `d2941fbe7e47` gives `2883ab2a7710`; ledger 0 and 18 of 18 on both.
- **Typed by hand on the page** (sealed rig, laptop and phone width, as an administrator): "Ka" in the search, "half-typed@" as the principal's email, "9101, 91" as the test students' IDs, then three changes of class at the top. All three stood each time, and the page followed.
- **The +1 byte on student and teacher Home is the measuring tool's, not code.** With chunk names held still, one of the 645 script and style files differs, the Conduct page's own (81 characters longer), which Home does not load. The byte is how the changed chunk name compresses.
- **Not run again:** the browser check, as the page is the same. **Not run:** the whole suites; the lane's are running.

### 31 December 2026, 01:10 UTC: Conduct follows the class at the top (NO SWITCH): TAKE once the owner says yes

`claude/lane-t08c-teacher-phone-live` at `e5ce884bb3`, `CONDUCT-CLASS-NOT-APPLIED.patch`, sha256 `ec6ba908c79c`. It cures the fault found in the entry on lane C below. Every teacher gets it on release.

- **Trees, the same file on both:** main `666581f983f9` gives `b2c5e075fef7`; the fourth step's end `d2941fbe7e47` gives `1dc6f4fc1b02`. Ledger 0 on both. Every line read: six lines of the page, and tests.
- **The fault, seen in the store:** without it, Period 5 chosen at the top and "Tardy" pressed, the violation is stored on **Period 3's** student. With it, on Period 5's.
- **Its browser check, sealed rig, laptop and phone:** 10 of 10; without the six lines 6 of the 10 are red. Its unit test and all that read the page: 320 of 320 on the fourth step's end, 297 of 297 on main. 4 breaks by hand, 4 red.
- **The list cannot move by itself:** the class at the top changes only by the teacher's own act while this page is open. A violation still saving stays on its own class (unit test).
- **The lane's open points, looked at:** a name typed in "Find a student" stays, and the page then says "No student in Algebra I — Period 6 matches “Kai”"; the page's own class buttons do the same today. The day chosen stays. The two drafts on the page (names for the report, the sending switch) belong to the teacher, not to a class, so nothing typed goes to the wrong class.
- **First load:** 0 / +1 / +1 byte.

**Left as it is, for the owner to know:** the other way round is not cured. A class chosen with the page's **own** buttons does not move the bar at the top, so the two can still differ, by the teacher's own press: the bar says Period 6 and the page Period 3. The page's chosen button and its list are right, and that is where a violation goes. Choosing Period 6 again at the top then does nothing, as it is chosen there already.

**Not run:** the whole suites (the lane's are running), CI's other browser jobs, emulators, any browser but Chromium.

### 31 December 2026, 00:49 UTC: track 8, lane C: C8 the Live room TAKE; C7B the four checks TAKE. All of lane C is read

`claude/lane-t08c-teacher-phone-live` at `8884608ba22f`. C1, C3 to C7 and LC5 are the same bytes as in the entry below; their verdicts stand.

- **C7B** `a013f6c908f3` (tests only, after C7), tree `e850f7bf7e9b`: **TAKE.** The four checks proposed below; each was seen red here on its own break.
- **C8** `720f564d6b45` (after C7B), tree `5bed55130ab3`: **TAKE,** switched off, once the integrator says its files are free. By program it is the cured tree tested below, but for one ledger record. `teacherOfflineNotice`, the phone tests and `switchLedger` 27 of 27; ledger 0; off, the build is the launch line's byte for byte.
- **Not run again:** the browser checks (68 of 68 here on the same code, before the record). **Not run:** the whole suites on this tree; the lane's are running. LC5's browser check on `547c9fe29bd0` is the lane's word, 22 of 22.

### 31 December 2026, 00:24 UTC: track 8, lane C, everything cut again: C1 and C3 to C7 TAKE; C8 TAKE WITH ONE CHANGE; LC5 TAKE once the owner says yes

`claude/lane-t08c-teacher-phone-live` at `f94a50b40b73`, base tree `da09958ff70c`. Turning the layout on is the owner's (PH1, LC1, LC3, LC4). Takes the place of the entry on the first C1 and C2 below.

| Piece | sha256 | Verdict |
| --- | --- | --- |
| C1 Files, C3 Class page, C4 Attendance and Conduct, C5 Live Challenge, C6 TEAMS, C7 Setup and Families | `cf9a926cabcb`, `422d343d0f7d`, `4d501c6447a2`, `ce9693357b09`, `6f6852baa280`, `67877eb4b3cd` | **TAKE,** switched off |
| C8 the Live room | `a892d49750c0` | **TAKE WITH CHANGE:** it turns `teacherOfflineNotice.test.mjs` red (4 of 5; 5 of 5 on C7). One reshaped `return` in `src/TeacherHome.jsx` cures it with the test untouched: `T08C-C8-ONE-RETURN.patch`, `b36cb726f33b`. And the integrator's word |
| LC5, two faults, NO SWITCH | `1f00bab474c1` | **TAKE once the owner says yes to LC5.** Alone on `afc3f8d44` |

**All five points of the first audit are cured,** two of them better than proposed: the class now comes first in the page itself, so no browser needs `reading-flow`.

**Proved here**

- Seven trees rebuilt, exact, ledger 0, every moved line read. **Off: each of the seven builds is the launch line's byte for byte,** 744 files; with C8's change too.
- **First load off 0 / 0 / 0. ON, with all seven, the teacher's Home is +244 bytes;** the lane's page gives the figures for off only.
- Sealed rig, Chromium: 39, 23, 54, 59, 35, 85, 68 and 33, all pass. (The last is 35 on the lane's page; 33 checks ran here.)
- With a lesson ticked, 0 of 70 stops wholly under the bar, at 390 and 360, at 100% and 200% text. In a supported student's block the keyboard goes down only. The course table is still a table to a screen reader in Chromium's own tree: 18 rows, 64 cells, 8 headings, as before.
- **601, 768 and 1366 wide:** Files, Conduct, Attendance and the Live room stand the same with the switch on and off, each part. On the cuts before, no phone sheet touched any part of any of the 33 pages at those widths, Schedule at 601 with them.
- 25 breaks by hand of C1 and C3 to C8, on these cuts and the ones before, not counting LC5's: 21 red. The four that stayed green (one of them tried on both cuts) led to the checks that could not fail (below).
- 3,509 tests that read the source or name what changed: 3,508 pass, the one red is C8's.
- **LC5:** tree `d13fd5257e6d`, first load 0 / 0 / 0; its check finds 12 faults without it and none with it; 3 breaks, 3 red. On the fourth step's end `d2941fbe7e47` it gives `547c9fe29bd0`, ledger 0. Its rule reaches one bar only, that of Files.

**Four checks that could not fail.** What they mean to hold is true, seen here by other means; so they do not hold the pieces back. `T08C-FOUR-CHECKS-THAT-CAN-FAIL.patch`, `f53f0fdb7d28`, tests only, applies on C7's tree and on C8's. With it each goes red on its own break.

| Check | Why it could not fail |
| --- | --- |
| Conduct, 601: as it was | a row is a grid in both layouts |
| Conduct: the class chosen at the top is in sight | Conduct does not take the new class (below), so the old one was looked at |
| Files: a row slid by hand stays | the tap was on the count already chosen, so nothing was woken |
| TEAMS gradebook | the rule for the lessons' names (102px high in place of 148) had no check |

**Found on the page as it is today, no switch, any width. Not lane C's.** On **Conduct,** choosing another class at the top does not change the page: the bar says Period 6 and the list is still Period 3's 30 students, whose buttons still record for Period 3. It takes the class only when it opens. `DisciplineTracker.jsx:121`.

**Known and left:** with the sheet 2 seconds late the Live room's blocks shorten once after it is drawn (the class 354 to 266px down); the order no longer turns over.

**Closed:** the 15 reds in `gradesIndexExemptions.test.mjs` on the fourth step's end: 27 of 27 on `d2941fbe7e47`.

**Not run:** the whole suites (the lane's, on C7's tree: 25,713 pass, 0 fail, and 2,165 of 2,165, by its word), CI's other browser jobs, emulators, LC5's browser check on `547c9fe29bd0`, C8 and LC5 together, any browser but Chromium, a real phone, a lesson being taught live.

### 30 December 2026, 21:15 UTC: track 8, lane C, C1 (Files) and C2 (the Live room) on a phone: TAKE WITH CHANGES, both, once the owner says yes to turning them on

`claude/lane-t08c-teacher-phone-live` at `74bbf06fc1c1`: C1 `e8bf16a56eb2`, C2 `9a91297557f7`. Base: the launch line's `afc3f8d442e6` with lane A's 01 to 05. **Switched off, they change nothing. The changes below are for the phone layout itself.**

**Proved here**

- Every tree rebuilt from the files and exact: `da09958ff70c`, C1 `7305d5ff131c`, C2 `2122ceefcc98`; ledger 0 at each step. Every line read.
- **Off: the launch line's build byte for byte,** 744 files, after C1 and after C2. **First load 0 / 0 / 0, off and on.** Lint clean.
- Sealed rig, "proved", Chromium: the lane's checks 31 of 31 and 61 of 61. **At 601, 768 and 1366 wide, full-page pictures with the phone sheet and without it are the same** (one differed by the clock: 11:00 and 11:01).
- 16 breaks by hand, 16 red. The files that read the whole source, and those that name what changed: 3,229 tests, 0 fail.
- The made-up class does have a student with a support, "Inspect answer" and four more buttons. That block was looked at: whole, nothing over anything.

**To change**

| # | Piece | What a teacher meets | Without the piece | Change |
| --- | --- | --- | --- | --- |
| 1 | C1 | A lesson is ticked; going on by keyboard, **29 of 70 stops at 390 wide and 19 at 360 are wholly under the export bar** | 1 and 6 | in the patch below: 0 and 0 |
| 2 | C2 | In that student's block the keyboard goes from "+ Points" **up** to "Inspect answer", though the points stand last | the order was the eye's | in the patch: one property, and the order is right where the browser knows `reading-flow` |
| 3 | C2 | "← Home", the way out of the Live room, is 32px high. The lane's check does not look at it | the same | in the patch: 44px. The check should take it in |
| 4 | C1 | **The class that is chosen can be out of sight.** With the last class chosen its chip stands at 1,187px in a row that ends at 377, so no class looks chosen. At 360 the row also ends exactly on a chip, so nothing shows that more follow | all the classes were in sight | the lane's to choose. Wanted: the chosen chip in sight when the page opens and after the class is changed at the top, and a check that holds it. The same rule for "Today's classes" in the Live room |

Changes 1 to 3: `ll-audit-student-polish/T08C-C1-C2-THREE-SMALL-CHANGES.patch`, sha256 `c80593ca24eb`, on tree `2122ceefcc98`; five lines of two stylesheets, ledger records not in it. With it the lane's checks are still 31 and 61. For 4, a chip that sticks to the row's edge was tried and is NOT proposed: it lies over its neighbors, and the lane's own fault finder rightly turns red. That check must not be loosened for it.

**For the owner, with LC1**

- **In a browser that does not know `reading-flow`,** the keyboard and a screen reader meet the lesson controls before the class, though they stand 5,000px below it. Shown here by taking the property away; Safari itself was not seen. Everything can still be reached, in an order that makes sense.
- **On a slow line the Live room turns over once.** With the sheet 2 seconds late, the class went from 1,390px to 254px down after the page was drawn, and the lesson controls from 354px to 5,787px. It happens on the first opening of a visit. Better before it is turned on: ask for the sheet before the room is drawn, with a short limit.

**Not run:** the whole unit suite, CI's other browser jobs, the emulator suites, any browser but Chromium, a real phone, a raised hand, a lesson being taught live.

### 30 December 2026, 20:14 UTC: rows 30 and 50 on the launch list's fifth step: TAKE stands (ten files, land together)

`claude/lane-polish-student-screens` at `9fa06643e`, `slice-patches/student-screens/on-fifth-step-88ea35479521/`. **CONFIRMED by program: no line outside the ledger differs from the cut taken at 10:49 UTC.** The owner's yes for each merge and release stays as it was.

- **Both ends rebuilt from the files,** in this lane's own checkout: base `ae1bfe9d3e2f`, website end `aaa3f6f3f9c6`, step 2 `4877de328a7a`, server `3e8476dd1c5a`, track 3's end `88ea35479521`; then the ten by `git am`, each tree as the README says, end `93ba2fa1faeb`. All hashes match.
- **Compared two ways:** the files line by line, and the twenty commits against each other with 12 lines around each change. The same in all ten. (A control pair and 200 lines of context both show differences, so the comparison can fail.)
- **The ledger:** 21 to 24 and 29 are the same bytes. In 24b and 25 to 28 the records added and removed are also the same, all of them; only the neighboring records printed around them moved. From main `23f5bdcca`: 0 after 21 to 25, 1 after 26, 27 and 28, 0 with 29.
- **What the new base has under them** (`QuestionEngine.jsx`, `LiveChallengeStudent.jsx`, `WeeklyPathGoalPanel.jsx`), read: the "This question is not ready" screen, "Watch it" on a note card, the pace words, two calls of the new student view. None meets a line of the ten: the "not ready" screen mounts no tool and has nothing to submit, and 27 changes only the sentence for a slow connection.
- **Ran on the end:** the nine test files the ten change and every test that reads the source folders, 3,229 tests: 3,214 pass, **15 fail, all in `gradesIndexExemptions.test.mjs`, and none of them from these ten or from track 3.** See below.
- **Not run:** the whole unit suite, any browser, any emulator suite, a build, first load. The lane's suite and browser jobs are its own.

**RED ON THE FOURTH STEP'S END ITSELF, `ae1bfe9d3e2f`: 15 of 25 in `gradesIndexExemptions.test.mjs`.** The same 15 there, on track 3's end and on this end. The list's `53g-TEACHER-SETTINGS-AI-1-PROPOSES` adds a query on grades through the shared class filter in `functions/lib/teachingSettingsProposalRun.js`, and that test keeps an exact list of such places, each "a reviewed edit". The new place was not listed.

Proposed, one line in the test's list: `ll-audit-student-polish/GRADES-QUERY-LIST-ONE-SITE.patch`, sha256 `700ea41a198a`. It applies on `ae1bfe9d3e2f` and on `93ba2fa1faeb` (tree there `6a2752d0d2a7`, ledger 0). With it 27 of 27 pass. Not a loosening: the query is one equality on the class, the same as the seven listed; with the query changed to another field the file is red (23), with another argument red (17). For the integrator or 53g's lane to place, and 53g's auditor to read.

### 30 December 2026, 11:22 UTC: the demo line on the launch line, my part (1 to 6, 15, 16): TAKE

`claude/track-demo` at `115431802`, `slice-patches/track-demo-on-launch-line/`. 7 to 14, 17 and 18 are audit two's; I only built on them.

**What moved, read:**

- **1 `abec8afe04b1`:** its test helper now loads the menus with `SCREENS_FOLLOW_DISTRICT`, the launch line's own switch for a district's missing tools, in place of the one that is no longer there. **3 `20db2c51014c`:** the test on that asks more than before: exactly the two tabs that need a tool leave the menu, and Demo Experience is still second. Two breaks of mine (Demo Experience not moved, the tools not hidden) are each red. One comment in the menu's file; its ledger records made again.
- **2 `4e5113e7d1aa`, 4 `5f1c7644bbc8`, 5 `65a7bdd32471`:** the same added and removed lines as I took, at new places. 6, 15 and 16 are the same files. The four in `first-step-end/` have the same lines as their namesakes.

**Trees:** both bases built here from `af75ff2df5c7` and its trial list, `6b749e4c8a91` and `eb7a89040faf`, then all eighteen on each: all 36 trees are the README's, ends `65ccb558d583` and `bdfa8dcedba4`; ledger from `9c9f13f819e7` 0 after every one.

**The risk I looked for:** the student's guide draws the new student view's own screens, and the launch line's 34 to 45 have changed those. It still works: 1c's check 117 of 117 and 1a's walk 60 of 60 on `65ccb558d583`, sealed rig ("proved"); I saw Home and the question; and pressing 34 controls on Home, Assignments, Grades and the question on a laptop writes, reads, calls and keeps nothing.

**Ran on `65ccb558d583`:** 341 test files, those that read the source folders and those that name what the demo changes: 3,512 of 3,512. First load, measured here: off nothing on all three pages. On, both switches: +277 on student Home and +352 on teacher Home, where it was +2,018 and +2,062: track 4's splitting has made the demo cheap. The owner's yes to the bytes on is still to be asked with these numbers.

**For whoever joins it with track 3's re-cut** (tried on `10c7bb5e70b1`): 1 stops at the switches' table, 2 and 5 at `vite.config.js`, 3 at one ledger record. Neighbouring lines all; no screen's code meets.

**To do later, not before landing:** the guide shows the new Home and then today's Grades. The launch line now has the new view's own Grades (`StudentGradesNext.jsx`); when that view is the one students have, the guide should show it, or a client sees two looks in one minute. And "Literal Equations" stays over the question until track 3 is in.

**Not run by me:** the whole unit suite (running with the lane), CI's browser jobs, any browser on the first step's end.

### 30 December 2026, 10:49 UTC: 20c, 21 to 28 and row 50 on track 3's re-cut line: TAKE, all of them

`claude/lane-polish-student-screens` at `802588b014`, `slice-patches/student-screens/on-launch-line-recut/`. The owner's yes is on each: S6, S8, S4, N54 and Q710.

**No line of code, test or note moved,** by a comparison of my own: 21 `863253d0be7d`, 24 `c787fdda605d`, 25 `8a8e2cfa186c`, 26 `5802eaabac6a`, 27 `3198b5bc72c6`, 28 `53a41420951f` against the cuts I took; 20c `f799722c7a25`, 22 `59badf4c630d`, 23 `417cd6067350` and the records join 29 `51bc6dbf5f5b` are the same files. **24b `55578a8d2193`, row 50:** the lanes lead's board says to use `8a03ecc4083e` and not `917bf5edc868`, which this one is made from. The three, and `f6c56b396994` for the older tip, hold the same lines, so nothing is lost by it; that patch's own audits are two and three, and it was theirs to take.

**Trees, built here from the finisher's files at `db3265f19c`:** step 2's end `fcd18f39c50e`, then every one of the eleven as the README has it, end `076285297981`; with the server and workflow files `10c7bb5e70b1`. Ledger from `9c9f13f819e7` in one step 0 at both ends. First load 0 / 0 / 0.

**Where 24b, 25 and 26 meet row 60 in `QuestionEngine.jsx`, looked at hardest, on `10c7bb5e70b1`:** they touch different lines, and together they do what each promises. A probe of mine holds Enter for a second and a half on a question of two boxes, as practice and as classwork, before each try. With these patches no try is ever used by the hold, and the question "Your answers have not changed" does not come up by itself; pressed on purpose, it comes, and "Submit the same" uses one try. After the last one the question closes and row 60's result has the focus. On the line without them the same hold uses a try and brings the question up.

**Ran on `10c7bb5e70b1`:**

- 633 test files, those that read the source folders and those that name what these patches change: 6,448 of 6,448.
- On the sealed rig ("proved"), each exit 0: `afterLastMiss` 334 checks, `closedVerdictChip` 142, `submitAndFinishJourneys` 89, `feedbackTeaches` 158, `assignmentChromeJourneys` 266, `innerScreenBackJourneys` 172 (21's own), `mathKeypadToolbar`, `pathTopicBrowser`, `liveChallengeGame`; Gate Rider's ride at 844x390, 30 of 30.

**For whoever lands it:** 29 is needed only where row 30's 0088 and 26 land in one merge, as here. **Not run by me:** the whole unit suite on this end (the lane: 28,148 on the end just before, one red, since mended by the finisher and green here), the emulator suites, CI's jobs whole.

### 30 December 2026, 09:32 UTC: my part of track 3 on the launch line: TAKE, with student screens 20c landing with it

Read: `claude/lane-polish-fixes-assignments-library` at `e0056f813d`, `slice-patches/track-sleek-look-on-launch-line/`: rows 30 (0083 to 0091), 60 (0093 to 0097, SERVER-23), 583 (0099), SP1 to SP3 (0100 to 0102) and the keypad calculator (0103).

**No line of mine moved.** By a comparison of my own, file by file: every added and removed line outside the ledger is the one I took, in order, in all twenty and in `on-b094128cc/0088`. Every ledger sentence is there too.

**I rebuilt the whole line on both bases, and every tree is the lane's.** On `ef6131163379` with its trial list: base `3dcca99e9a0a`, website end `081eeb8a17ad`, step 2 `5dfd33d9f276`, full end `03906f8da25b`. On `b094128cc41d`: base `96a469fee9ce`, website end `ca2c2dca8910`, step 2 `3626f2f704b2`, full end `828eee887aad`. Ledger from `9c9f13f819e7` in one step 0 on the first base, its website end and both full ends.

**One thing is missing, and it is not the lane's fault: 20c must land with this.** Leaving out 0092 and SERVER-22 is right for "practice", but the launch line still says **"What the colours mean"** on My Math Path, and the test that guards the spelling is gone with SERVER-22. My words of this morning on 20c (`f799722c7a25`) were for the bare tip; it applies unchanged on both full ends: on the newer one `453406c8adc1`, ledger 0. The owner has said yes to it (S6). It is not in the README's list, nor in the trial list I built.

**Ran on `453406c8adc1`, the newer full end with 20c:**

- 531 test files, those that read the source folders and those that name what my part changes: 5,358 of 5,358.
- On the sealed rig ("proved"), CI's fonts, each exit 0: `studentHomeToday`, `studentWhatChanged`, `studentGradesRaise`, `ccmrPlanHub`, `myMathPathLandmarks`, `pathTopicBrowser`, `calculatorKeyboard`, `closedVerdictChip`, `bellSchedulePhone`; and `gateRiderApp.mjs`, RIDING at 844x390, 3 of 3, the check that was red with row 60's first B. (My first tries at that one failed at the first page: I had it on a port the rig uses. Not counted.)
- First load on the newer base: 133,820 / 628,908 / 758,448; website end 133,820 / 628,792 / 756,427; my part adds nothing to it.

**Not run by me:** the whole unit suite, the emulator suites, CI's jobs whole. The other rows of this line are the other audits'.

### 30 December 2026, 07:57 UTC: student screens 20c, "What the colors mean", on the launch line: TAKE

`20c-WHAT-THE-COLORS-MEAN.patch`, `f799722c7a25`, `claude/lane-polish-student-screens` at `dad83eb15`, under the owner's yes S6. Built here on the tip `7e54fc738c6c`: `f096d4bca822`, the lane's, ledger 0. That branch has moved since; on its head as I write, `6d31bab280fc`, the patch applies unchanged: `3117629b0bff`, ledger 0. No switch: students see it as soon as it lands.

**What it is:** one title on My Math Path, and a test that reads every sentence on the student's screens for "practise" and "colour". Five lines in four existing checks look for the new title in place of the old, named by the lane; nothing else in them moves, and each is as strict.

**Is anything of 20 and 20b lost? No.** I looked for every line those two add, code and tests, in the tip with 20c on it. All are there but one fingerprint in `assignmentAverageSecureAtMost.test.mjs` and its two lines of comment: that number is for track 3's other words and does not belong on this line, where the test is green as it stands. I also read every string in all 2,636 files of `src` and `functions`, teachers' screens too: no sentence a person reads says "practise" or "colour".

**Ran:** every test that reads the source folders or names a changed file, 3,551 of 3,551; `pathTopicBrowser.mjs` on the sealed rig ("proved"), all scenes; first load 0 / 0 / 0 against the tip. The old title put back: 5 tests red; "practised" put into another file's words: the new test is red.

**The lane's word:** its whole unit suite, 27,732 run, one red, `deploymentVouches`, from old emulator logs in its own folder, green with them gone. Its accessibility job, in at 07:54 UTC: 25 steps, 0 failed. Nothing more is owed to my word.

### 30 December 2026, 01:22 UTC: track 1c's sign-in card takes its names from the demo: TAKE. And a test of lane 1b's goes red by the date

**`4-SIGN-IN-NAMES-FROM-THE-DEMO.patch`, `a4b43298af73`, `claude/lane-demo-student-five-minutes` at `b921dc224`: TAKE.** Built here: the joined line's 15 to `2a98bc1cfdc7`, then this, `662a74952250`; ledger from `c7d76ab2144f` in one step 0 at both. The student, the class and the teacher on the card are now read from Demo Experience's own data; the guide's words do not change, and "Period 2" leaves the account menu, since the demo's class has no period. Off, the build is the one before it, byte for byte.

**Ran on `662a74952250`:** every test that reads the source folders or names a changed file, and the demo's own, 3,443 of 3,443; the browser check on the sealed rig ("proved") 117 of 117; I saw the card: "Alex Quillmere is a made-up student in Avery Daniels's class, Algebra I – Standard." Three breaks of mine (another teacher, the same teacher typed in, another class) each red. The lane's whole unit suite on this tree: 25,433 passed, 2 skipped, 1 red, below.

**The one red is not this patch's, and it is not chance.** `demoSchoolAdministrator.test.mjs`, "no two classes do alike", came with lane 1b's patches. It builds the school at a fixed time (20 January 2027), but the mastery score weighs work by its age on the real clock, and three of the thirteen classes have middle scores within a few tenths of one another, near 88. Which of them tie changes with the date. With the clock set, I see it red at 23:50 UTC on 29 December with and without this patch, at 1 of 32 times on 30 December, and on 1 February and 1 July 2027 at 15:00; **and at the page's own time only 11 of the 13 differ.** So once it lands it will stop CI on some days for everyone.

**For lane 1b and audit two, before track 1's line lands:** set the test's clock to its own time, and spread the work of those three classes so that they differ there. The first alone does not do it: I tried it, and the test is then always red, which is the truth about the data. Asking less of the test would loosen it. I have not tried a change to the data.

**Owed on the line:** CI's browser jobs.

### 29 December 2026, 23:17 UTC: student screens 33, new cut `0180bc608a75`: TAKE once the owner says yes

`claude/lane-polish-student-screens` at `6e00fcc36f`. Against `c7c1678d80f8`: my two lines in the browser check, and the note without its sentence on the teacher's view. No line of the app. Built here after row 60, 31 and 32: `54123633fa30`, ledger 0; the touch and ledger tests green. With it nothing is red that I know of in 31 to 33: the wide set had this one red and no other. The whole unit suite is owed.

### 29 December 2026, 23:16 UTC: track 1c's new cut: TAKE, and track 1's whole line stands. Student screens 33: my word is changed to TAKE WITH CHANGE

**Track 1c, `claude/lane-demo-student-five-minutes` at `071807a19`: 1 `11906abdc779`, 2 `6a6bfc725956`: TAKE.** What moved is my own change of 22:54, line for line, and the two ledger records it touches; no test is edited. Built here on 1a's 03 (`3e74f0161214`): `f069e23b7554`, `1298f8891019`; then 1a's 06 `3faf8d2f65ec` and 07 `1bfa6728027e`; ledger from `c7d76ab2144f` in one step 0 at each. So 1a's 06 stays TAKE, and 07 TAKE once the owner says yes (DM4).

**Ran on the line's end `1bfa6728027e`:** every test of `tests/platform` and `tests/tools` that reads the source folders, or names a changed file, 324 files: 3,361 of 3,361. The browser check on this cut is the lane's word (115 of 115). **Owed:** the whole unit suite on this end, CI's browser jobs.

**Student screens 33, `c7c1678d80f8`: TAKE WITH CHANGE, not TAKE as I wrote at 21:53.** I ran the same wide set on 31 to 33 after row 60 (`a04286fb5fc6`): 3,026 of 3,027. The one red is `touchSurvivesScreenshots.test.mjs`, from 33 on: its new line in `tests/browser/myMathPathLandmarks.mjs` takes a picture in a way that turns the phone into a laptop. Exact change, tried, green: import `screenshotKeepingTouch` from `./support/touchEmulation.mjs` and call `screenshotKeepingTouch(slow, { path: ... })` in place of `slow.screenshot({ path: ... })`. No line of the app moves. **31 `ccb33737428b` and 32 `79b2443437d3` stay TAKE once the owner says yes.**

### 29 December 2026, 22:52 UTC: track 1c: my TAKE of 21:55 is WITHDRAWN: TAKE WITH CHANGE. Track 1a's third cut: TAKE

**Two reds I missed, both in tests that read every source file.** Track 1a's 01 was red on `pxFontSizeRatchet` when I gave TAKE at 21:53; the lane's own whole suite found it. Track 1c's 04 is red on `singleClassGuard` and I gave TAKE at 21:55; I found it only now. Both times I had run the tests that name a changed file, and these two name none. From here I run every test that reads the source folders on a cut before I give TAKE.

**Track 1c, `e05962f27af9`: TAKE WITH CHANGE.** `singleClassGuard.test.mjs`, "no file outside the list names assignedTeacherEmail or classPeriod": `DemoStudentFirstFive.jsx` and `firstFiveStudent.js` name `classPeriod`. The test's own rule is not to add to its list. Exact change, in `ll-audit-student-polish/track-1c-class-period.diff` (it applies on `535bf9a1f815`): the made-up student's field is called `period`, and the screens are asked by class alone. What the screens are given is the same to the letter but for the clock; the guard, 1c's own test and the size ratchet are 23 of 23. Nothing a visitor sees moves. No test is edited. The ledger record is the lane's to cut again.

**Track 1a, `claude/track-demo` at `2ba67eb15`: TAKE for 01 `a5145971263d`, 02 `4263c75fc79c`, 03 `5bfe5f9542a2` and 06 `7451648cb0b8`; 07 `056bbebad7b4` once the owner says yes (DM4).** I read what moved: seven text sizes written in place with the same values, the page taken to its top on leaving, and a step in the walk that holds that. Trees built here, each the lane's: `0329dd3498ad`, `85612c44e72f`, `3e74f0161214`, `789b3f9c96f3`, `21a3b27f2dbf`, `b31f67a4dc4d`, end `535bf9a1f815`; ledger from the base in one step 0 at each of the seven. The walk on the end, sealed rig ("proved"): 60 of 60; with the scroll taken out, red in the classic view and on the phone. 06 and 07 sit on 1c's, so they move when 1c's is cut again.

**Ran on `535bf9a1f815`:** the 307 test files that read the source folders or name a changed file, 3,193 tests, 3,192 pass; the one red is 1c's above, green on 03 and before, red from 04 on.

**Owed:** the whole unit suite on the new end, CI's browser jobs.

### 29 December 2026, 22:14 UTC: polish row 66, the keypad calculator's look: TAKE once the owner says yes (CL1). And "Literal Equations" is already cured on track 3's line

**`FOUR-FUNCTION-CALCULATOR-LOOK.patch`, `a6b0c306aa29`**, on `claude/lane-polish-fixes-question-screen` at `e1c7b45e2d`. Trees rebuilt here, both the lane's: `23a3eb80edb3` on `c7d76ab2144f`, `998f821ecd60` on track 3's full end `fb27995c347f`; ledger 0 from the base in one step on each. First load 0 / 0 / 0 on both. **No switch:** it shows wherever the keypad calculator opens, a secure Test too, as soon as it lands.

**Read:** "=" fills the last row only where it stands alone in it; the scientific calculator's rows are full and do not change. The move handle is the graphing calculator's icon, hidden from a screen reader; its name, keys and dragging are as before. No calculation, key or rule of who gets a calculator is touched.

**Seen on `998f821ecd60`, sealed rig ("proved"), CI's fonts, at 1366 and at 390:** four-function and square-root, "=" is as wide as the keys and in a row of its own; scientific, "=" is the last of four, as before; the icon is 20 pixels in a button of 44; dark, seen on the four-function one, the icon takes the light ink; nothing in the panel scrolls. "=" pressed at its far right end gives the answer. `calculatorKeyboard.mjs` exit 0, `calculatorKeypadJourneys.mjs` 96 of 96.

**Its new checks, broken by me:** the rule taken out, the rule aimed at another place, and the old arrow put back are each red in the unit test and in the browser; "=" losing its name is red in the unit test. Existing checks: none changed, one browser file gains lines. Every test that names a changed file, 463 of 463.

**Not run by me:** the whole unit suite (the lane: 27,491 tests, 0 red, on the base's tree; none on track 3's end), the calculator inside a real secure Test or in the new student view's question screen, larger text, Safari.

**Correction to my entries of today on tracks 1a and 1c:** the heading "Literal Equations" is as I said on the base and on track 1's line, but row 39 on track 3's line already changes it to "Your answer". Nobody needs to build it: it is cured when track 3 lands.

### 29 December 2026, 22:04 UTC: the student guide's button in Demo Experience: 06 TAKE; 07 TAKE once the owner says yes (DM4)

`claude/track-demo` at `dd0858406e`: 06 `6a803f515032`, 07 `7516f0c95b63`, after 1c's two, which stand there as 04 and 05 with the bytes I took. Built here: `91dab990e601`, `13b3aac85276`; ledger from `c7d76ab2144f` in one step 0 at each.

**Read:** both places ask 1c's own switch and the guide is fetched only behind it; the last card of the teacher's guide changes only when there is something to offer. **Off:** the build differs from 1c's end in one file, the demo screen, by 3 bytes; first load 138,273 / 663,040 / 789,300. **On, both switches together:** +113 sign-in, +2,018 student Home, +2,062 teacher Home against that, for the owner's yes.

**Neither had been seen in a browser. I ran, on `13b3aac85276`, sealed rig ("proved"):** 1c's check 115 of 115, 1a's walk 57 of 57, and a drive of mine with both switches on, in the classic view, the new view and on a phone: through the teacher's guide to its last card with the lesson open, into the student's guide, to its question, and back. The teacher is returned to the last card with the focus on the button, nothing of the student's view is left, one button is filled, nothing runs off the side, no page error. The tests of the two guides, the ledger, blinking, the frame and the old demo: 66 of 66.

**One thing seen, 1a's, before its switch is turned on, not before landing:** "Look around on your own" pressed at the foot of the last card leaves the demo's page scrolled part-way down, so the line that everyone is made up and the student's button are above the screen. Proposed, in `DemoWithTour`: `onLeave={() => { window.scrollTo(0, 0); setTouring(false); }}`. Not tried here.

**Owed:** the whole unit suite on the line's end, CI's browser jobs.

### 29 December 2026, 21:55 UTC: track 1c's re-cut: TAKE, read right, checks owed (WITHDRAWN, see the entry at the top)

`claude/lane-demo-student-five-minutes` at `33bb28393`: 1 `e05962f27af9`, 2 `6a6bfc725956`, on 1a's end `7fca1392eefb`. Built here: `43759d59151e`, `e4b099de3eb3`, ledger 0 for each and from `c7d76ab2144f` in one step. The WORKFLOW file is the same `144e0aca1d24`.

I read only what moved: my four changes as I wrote them, the lane's note naming the one edited check, and one change of the lane's to its own new test. 1a's Demo Experience now draws itself, so the test leaves that file out and also asks who loads it. That is stricter than before: a student screen that draws Demo Experience, loads it late or imports it is red each way, and the gate taken out is still red. Off, the build is 1a's end byte for byte (`diff -r`), so no student's or teacher's screen changes. The seven test files that hold the two guides, the ledger, the blinking and the frame: 60 of 60.

The browser check on this cut (115 of 115, sealed rig) is the lane's word; the same check was green twice here on the cut before. **Owed:** the whole unit suite and tests/tools on the end that lands, CI's browser jobs, and the button, which 1a has still to place: I read that when it comes. What stands before the switch is turned on is as in the entry of 21:43: the bytes on every student's Home, the heading "Literal Equations", the owner's yes to the words.

### 29 December 2026, 21:53 UTC: track 1a's re-cut: TAKE. Rows 30 and 60 on track 3's line: TAKE stands. Three new student patches: TAKE once the owner says yes (33 CHANGED, see the entry at the top)

**Track 1a, `claude/track-demo` at `703fa6e37`: TAKE, read right, checks owed.** 01 `834558a8d917`, 02 `4263c75fc79c`, 03 `d4b7b765fba0`; built here on track 2's end `e5b67bb346d0`: `c9ea27e291f6`, `3986a6dedc34`, end `7fca1392eefb`, ledger 0 in one step. I read only what moved. The menu is reordered as each group is drawn, not by my splice: it holds for both of the sidebar's lists, touches no pinned line, and only `demo` leaves its group, which keeps three others. The row in the switches' table, the stricter walk and lane 1b's names are in. The menu, seam, ledger, guide and blink tests: 41 of 41, none edited. Off, the build differs from track 2's in the same two files as before; first load 138,273 / 663,040 / 789,298. Its walk on this cut, and the better scroll check, are the lane's word. **Owed:** the whole unit suite, CI's browser jobs. **On**, the lane now states +22 student Home and +64 teacher Home, for the owner's yes.

**If track 3 lands before track 1:** 03 stops at one ledger record (`teacherNext.css.json`) and nothing else; that record is then to be cut again.

**Rows 30 and 60, on track 3's line as it stands now** (`claude/lane-polish-fixes-assignments-library` at `bb9a4e8750`, `slice-patches/track-sleek-look/`). The line's order changed after the student screens lane wrote to me: the website's files first, the server's after. I built all of it on track 2 after 07: `963fba04c65b`, row 59 `20c4d83509cd`, row 39 `ca951fc7cd5f`, **row 30 `dae5fd6a8098`, row 60 `6b3a99816a7a`**, the server files `ec566e4ecc71`, all `fb27995c347f`. Every tree is the line's; ledger from `c7d76ab2144f` in one step 0 after rows 39, 30, 60, the server files and the end. Rows 59 and 39 are the other audits'; I only built on them.

- **Row 30 (0083 to 0092, and 20b as SERVER-22): TAKE stands.** All eleven: every added and removed line of code, test, note and record is the one I took; only places moved.
- **Row 60 (0093 to 0097, and SERVER-23): TAKE stands.** 0093, 0096 and 0097: the same lines. 0094: one check, that Gate Rider draws the name the scroll looks for, moved out to SERVER-23 because that file is not in the website's part; the same words there, nothing lost. 0095: the note and one ledger record joined with row 59's for the same heading row; no line of code differs. 0096: a record joins a file that now exists.
- **Row 583, late answers on a phone, `e1975e65bc69`: TAKE once the owner says yes (N94)**, the same lines as `f9eabcce2147`; after 0097 `b81324637155`, ledger 0.
- First load, measured here: after row 39 138,273 / 663,029 / 787,321; after row 30 138,273 / 662,953 / 787,247; after row 60 138,273 / 662,952 / 787,246. Student Home is smaller than on the base.
- **Owed:** the whole unit suite on `6b3a99816a7a` and `fb27995c347f`, and the 13 browser jobs, all the track's lanes'. My words of 28 December rested on runs on the old main; those do not count here.

**New, all three TAKE once the owner says yes**, `claude/lane-polish-student-screens` at `b1ab81741`: 31 `ccb33737428b`, 32 `79b2443437d3`, 33 `c7c1678d80f8`. The lane's trees are on the line's old order; after row 60 on the line as it is now they apply unchanged: `5300f75d1a87`, `9588a2ee32e0`, `a04286fb5fc6`, ledger 0. No switch: each shows to students as soon as it lands. First load 13 bytes smaller than row 60's end on student Home.

- **31, the boxes on Grades alike.** The one edited check (`studentWhatChanged.test.mjs`: old, the row holds `item.text`; new, that text, or the same without "New: " where the mark is) is named and as strict. The style lines dropped from the list are safe: the app sets `box-sizing` for everything, the box is a plain block that fills its row, and the button has a border and a background of its own. The badge's letters stand a third of a pixel closer: seen by nobody, but a change on Home too.
- **32, a closed skill offers nothing to start.** Only the words beside "Not available" go.
- **33, the reason a session cannot start stays in sight.** The lane had not looked at a teacher's screen: I did, in both teacher views, and a teacher's read-only Path has no button that brings the notice, so there is nothing to see there. The note's line "Also the teacher's read-only view" can go. In the new teacher view it would sit behind the top bar if it ever came.
- **Ran here:** 94 test files that name what these three and row 60's verdict change, 1,031 of 1,031; on the sealed rig ("proved"), `studentHomeToday`, `studentWhatChanged`, `studentGradesRaise`, `ccmrPlanHub` and `myMathPathLandmarks`, each exit 0. Three breaks of mine (the notice under the name bar, no space between the boxes, a closed skill offering a start) each red.
- **Not looked at:** dark, larger text, a phone held sideways, Safari. **Owed:** the whole unit suite.

### 29 December 2026, 21:43 UTC: track 1c, a student's guided five minutes in Demo Experience: TAKE WITH CHANGE

Read: `claude/lane-demo-student-five-minutes` at `961e9865b1`: 1 `22ae4d6c1cdc`, 2 `9bed4d129bfe`; WORKFLOW `144e0aca1d24` read, not run. Built here on `c7d76ab2144f`: `f82699a19432`, `3c8940846cd5`, each the lane's, ledger 0. With the button placed as its example says, my tree is `7ab6ca011c0c` (the lane's is `a97d7ef5b731`; I placed the lines by hand). `4150d7363530` is dropped.

**The two that mattered most hold.**

- **No real student ever sees it.** It opens only from Demo Experience, which only the teacher's workspace draws, and only behind the switch. Six breaks of mine are each red: the gate let anyone through, the page ignored the gate, the button asked no switch, a student screen imported it, a student screen drew Demo Experience, the screens were given a student's id. In the browser with the switch on, a made-up student who signs in meets and fetches none of it.
- **The secure Test is untouched.** No file on its path is in the patch, and off, the whole build is the base's byte for byte (`diff -r`, mine).

**Changes, exact, in `ll-audit-student-polish/track-1c-proposed.diff`:**

1. **`marksStopBlinking.test.mjs` is red:** the guide's ring pulses without end. Three times is enough (4.8 seconds, under the test's five).
2. **`studentQuestionFrame.test.mjs` is red:** it allows one importer of the question's frame, and the path is a second. The path needs the real frame, and off it is in no build, so this expectation may change, under the rule for editing a check. Named here: old, the workspace alone; new, the workspace and `FirstFiveQuestion.jsx`, those two and no other. It must be named in the lane's note too.
3. **"Nothing was saved" is too narrow.** It misses a cookie, IndexedDB, a record read and a server call, each planted by me. The harness can turn its 15-second refresh off (`presenceBeat=manual`), so the exception for simulated students goes, and the check also reads what the database and the server were asked. All four are then red, an ordinary key still is, and the clean path is green twice, 115 of 115.
4. **Cut it again on the line's end.** After track 2 and 1a it does not apply: `vite.config.js` and the switches' table, neighbouring lines only.

1 and 2 are red with patches 1 and 2 alone and green on the bare base. With the cures the two and the lane's own test are 30 of 30. I also ran every platform and tools test that names a changed file or reads the source folders: 3,304 of 3,306, the two reds being these.

**Tried and could not break:** I pressed every control on Home, Assignments, Grades and the question that I could reach, from both teacher views and on a phone. No record written or read, no server call, nothing kept on the device; what went out was the site's own math code and a key's sound. Closed on the laptop, no attribute, style or part of the student's view is left, and the teacher's page is back.

**Before the switch is turned on, not before landing:**

- **On, every student's Home is 2,018 bytes larger, and only teachers use this.** Sign-in +113, teacher Home +2,018. The lane says so and has tried to bring it down; I took the borrowed screens out one at a time and about half comes from Home and Assignments. The owner's yes, with that said, or track 4 first.
- The question is headed "Literal Equations" here too (`LiteralGrader.jsx:46`).
- On a phone the line "Nothing you do here is saved" and "Back to the demo" are hidden while a question is open, and the guide's card lies over the arrow back to Home: out is "Leave the guide", then the arrow. A choice of the lane's, not a fault.
- The words are the owner's.

**Not run by me:** the whole unit suite (the lane's run on its first cut will show the two reds), CI's browser jobs, the WORKFLOW patch, Safari and Firefox.

### 29 December 2026, 21:11 UTC: track 1a, Demo Experience in front and a teacher's five minutes: TAKE WITH CHANGE

Read: `claude/track-demo` at `232d07fb3714`: 01 `12aba4e36cc9`, 02 `4263c75fc79c`, 03 `39c1f30ce280`. All three trees are the lane's, rebuilt here (`c09fb081e811`, `382650e5732e`, `f27b2034fa4c`; 01 alone on the base `261eee55f918`).

**The end they were cut on is no longer track 2's end.** Track 2's line now ends at `e5b67bb346d0` (03, 04 cut again, 08 and 09 added). The three apply there unchanged: `c945f31a9732`, `d4c759ac3f15`, end `99e7899b89f0`; ledger 0 from the base in one step (03 as a step of its own exits 1, 0 with its neighbours). Everything below was run on that end.

**Three changes, exact, in `ll-audit-student-polish/track-1a-proposed.diff` (it applies on `99e7899b89f0`):**

1. **`districtGradebookSeam.test.mjs` is red with 03** (green on track 2's end without it). It reads the line `const DISTRICT_TAB_GROUPS = TAB_GROUPS`, which 03 renames. Keep that line and piece 3's as they are, and reorder the list in place: `if (globalThis.__DEMO_FRONT__) TAB_GROUPS.splice(0, TAB_GROUPS.length, ...withDemoInFront(TAB_GROUPS));`. No test is edited.
2. **`switchLedger.test.mjs` is red with 01**, on the bare base too: `DEMO_FRONT` has no row in the switches' table. Add the row, in 01.
3. **The walk's "nothing written, called or kept" misses five of nine leaks I planted in the guide:** a key on the device that holds the teacher's id (the check skips every key with "harness" in it, and the made-up teacher's id has that word), `sessionStorage`, IndexedDB, a cookie, and a plain web request. It does catch a record written, a record read, a server call and an ordinary key. The proposed check skips only the pretend database's own key and reads the other four: all five are then red, and the clean guide is green, 57 of 57. The guide itself leaks nothing by either check, and the question player keeps nothing where `draftKey` is null, as here.

With 1 and 2 in: every platform and tools test that names a changed file, 1,080 of 1,080 (1,078 without them). Its ledger records are the lane's to cut again.

**Holds as said.** Off: with names held still, the built files differ from track 2's in the demo screen (one unused parameter, 15 bytes) and the two unused rules of `teacherNext.css`; the guide is not in the build. First load off: 138,273 / 663,040 / 789,298 against 789,300 without the patches. The lane's walk on the sealed rig ("proved"), CI's fonts, both views and a phone: 57 of 57. Its own tests 9 of 9; six breaks of mine (guide always on, each menu always on, the order lost where tools are hidden, a draft kept, the switch on) each red. The rail with nine places fits at 1366 by 768, 657, 625 and 600.

**Before the switch is turned on, not before landing:**

- **On, student Home grows by 21 bytes and teacher Home by 75** (663,061 and 789,373). An addition needs the owner's yes; the README gives only the numbers for off.
- **The question the guide shows is headed "Literal Equations", and it is a system of equations.** The heading is fixed in `src/LiteralGrader.jsx:46` for every question of that player, in today's app too. A mathematics teacher sees it in the third minute of the demo. A request to the question screen's lane.
- The guide's words and the new place in the menu are the owner's to say yes to.

**Not run by me:** the whole unit suite, CI's browser jobs, Safari and Firefox. The lane's whole-suite run on `f27b2034fa4c` will show the two reds above. The suite and the jobs are owed on the end that lands, and the class's names will move 01 once more: I read that cut for what moved only.

### 29 December 2026, 20:25 UTC: the five tracks (Q691): what I read, and the measure on the new base

By the lanes lead's order I read tracks 1a and 1c, rows 30 and 60 cut again on track 3's line, and the new student-view polish. New base `c7d76ab2144f` (tree `eb25ffd68496`). No cut has come yet, so there is no verdict here.

**First load on the bare base, built and measured here with the integrator's `measure.mjs`:** sign-in 138,273, student Home 663,040, teacher Home 789,205: the lead's three numbers exactly. Each patch is measured against this build.

**What each patch must show me:** with its switch off, nothing changes; the three numbers before and after, student Home not larger; ledger 0 from the base in one step; each new test red with its fix taken out; the whole unit suite and the browser jobs stated, or named as owed. **For 1c first of all:** no real student ever sees the guide, and the secure Test is untouched.

My words of 28 December on rows 30 and 60 are for main `e621c17f0d0d` only. Eight files of row 30 and one of row 60 (records apart) have moved since, so both wait for their new cuts.

### 29 December 2026, 00:05 UTC: at rest; what is owed

**Owed: the browser jobs of the student walk's patch 17.** They are held by the lanes lead until the integrator names the base, and do not start on their own.

By the lead's word I stopped my watch on the student walk's and the Safari lane's branches. It looked for new patch files, not for browser jobs, and found none since 28 December, 03:07 UTC. From here a new cut reaches me only by message from its lane or the lead. Every word below stands on main `e621c17f0d0d`; nothing was rebuilt by me on `87c8d9fbd69a` or `37c44e455586`.

### 28 December 2026, 06:38 UTC: rows 30 and 60: the whole unit suite figure is in; nothing more is owed to my word

From the lanes lead's board (its entry of 02:38 UTC; not run by me): on the last tree of the order, `4abd8cddfc8c` (main `e621c17f0d0d` with rows 47, 59, 39, 30, 60 and 42), 27,522 tests, 27,520 pass, 0 fail, 2 skipped as on main. It proves the order together, not each tree between. With the ten green browser jobs below, **TAKE stands for rows 30 and 60**, and the board has both READY for the order. This closes the "still owed" line of the 04:36 entry.

One condition from the board: `pass3-student-screens-2` took 39 minutes on this tree and CI stops it at 35, so row 63 lands before or with these rows.

### 28 December 2026, 04:36 UTC: rows 39, 30 and 60: the ten browser jobs are green on the new end; TAKE stands

By the student screens lane's word and the table on its page (not run by me): on row 60's end tree `41c9f09ae224`, ten jobs asked, ten run, 10 green, 0 red, 153 steps, rig "proved". The riding check at 844x390, which was red with row 60's old B, is 3 of 3 with the new B `00cce05e09a5`. No patch moved, so there was nothing new to read. The other browser jobs are left to CI.

**Still owed before rows 30 and 60 can be called READY:** the whole unit suite. The lanes lead counts one run, on the later tree `4abd8cddfc8c`, for them all; I have not been sent its figure.

### 28 December 2026, 03:07 UTC: on main `e621c17f0d0d`, by their own pages, nothing moved in three more lanes

The student walk, the worksheet lane and the sheet's four (`5aec4bd0007f`) say every file I took applies with the same bytes on the new main and after the set, ledger 0. So there is nothing new to read, and my words stand. **Their trees were not rebuilt by me,** and the walk's and the worksheet lane's are after the set alone, not in the new order with row 47 and the eleven under them: each is to be tried once where it lands. The walk's 17 still owes its browser jobs.

### 28 December 2026, 02:09 UTC: student screens 28, 25 and 25a after row 47: only records moved; row 30's counts

28 `b431a81a1111` (was `df2c88b2d3e0`), 25a `45b1c8748b8e` (was `742353390b57`), 25 `3ccd8c0ddadd` (was `a4ce25c32c18`): one ledger record each; code, tests and notes the same. My words stand: TAKE once the owner says yes; 25 with 25a only after held-Enter `917bf5edc868` has its own audit's word. Built here after row 30's `75bb687a218d`: 21, 22, 23, 24, 26, 27, 26b, 28 `800f1c43f499`; held-Enter without its QuestionEngine record, then 25a, 25 `cfa5262901af`. Each the lane's, ledger 0 in one step from main.

**Row 30, by the lane's word:** on the end tree `75bb687a218d`, every test that names a file it changes, 4,284 of 4,284. The whole unit suite ran on the earlier tree `5f04b5f8527c` (the same eleven files): 27,361 tests, 27,358 pass, 2 skipped, 1 red, which was the fourth set's own `gradeExportReasonWords`, since mended and green on the new tree. The whole suite on `75bb687a218d` itself has not been run.

### 28 December 2026, 02:04 UTC: rows 30 and 60 in the new order (row 47 first): TAKE stands, only records moved

Built here, plain apply: main `e621c17f0d0d`, row 47 `b398cd51a4dc` (`1b57d754512e`), the fourth set with its 0060 mended (`79734f098976`), the eleven `c8f34c47dd21` (`34256a3192b9`). Rows 47 and 39 belong to the other audits; I only built on them.

- **Row 30:** eleven files, no byte moved. End tree `75bb687a218d`, the lane's, ledger 0.
- **Row 60:** L is `459f4b8e31a6` in place of `ee89545d6816`: only the QuestionEngine ledger record moved, row 47's entries kept beside its own; code, tests and note are the same. The other files keep their bytes. A `d29c7f3f0c60`, B `e0dfbd506987`, Bell `4f00b3302972`, L `2234f0401855`, Bar `41c9f09ae224` (end), late answers `88b57bea9eb6`: each the lane's. Ledger 0 at each step.
- Student screens 28, 25 and 25a are cut again for the records and are not pushed yet: read when they are.

**Owed on these end trees:** the whole unit suite and the browser jobs, on the lanes lead's word. None has been run on them.

### 28 December 2026, 01:18 UTC: rows 30 and 60 on the new main `e621c17f0d0d`: TAKE stands, no byte moved

Built here on the fourth set `f80367512598`, plain apply, every file the one I took:

- The eleven `116dc19acbfa`: `aaafa3b92db7`. **Row 30**, 11 to 20b: end tree `5f04b5f8527c`, the lane's. Ledger 0 in one step (18 alone is 1, and 0 with its neighbour, as before).
- **Row 60** after it, with B `00cce05e09a5`: A `d1558cc5fee3`, B `417cf3c5f3f5`, Bell `46601b83486a`, L `392e860dbf3b`, Bar `0a68cbcbf368` (end). Ledger 0 at each step. Late answers `68022000fd87`. These six trees are mine; the lane has not sent its own yet.
- Student screens 21 to 28, for the owner: `d0fcb409550c`, the lane's. **26b goes in only if row 30 and 26 land in one pull request.** With row 30 already in main, leave 26b out: then the ledger is 0, and with it 1. The held-Enter pair (25, 25a) was not built here.

**Owed again on these trees:** the whole unit suite (row 30's is running with its lane; row 60's `0a68cbcbf368` has not been run) and the browser jobs, on the lanes lead's word.

### 28 December 2026, 01:11 UTC: Safari's four on the new main `e621c17f0d0d`: TAKE stands, only records moved

DOWNLOAD was cut again, `b75ecf855e38` (on main, in place of `42eb71fdec0b`) and `cb51ed1052b9` (after the fourth set, in place of `8b2bedea2827`): code, tests and note are line for line what I took. DRAG `f3a7e49ea949`, NO-COUNTDOWN `2f2c7038df15` and BREAK-IT-DOWN `b57b802769e2` apply unchanged. Built here, each the lane's: all four on main `ab935d009c39`, after the set `2647438f5bb5`, ledger 0 at each step and whole. The new main adds no new place that lets a download go early. DOWNLOAD and DRAG: TAKE. NO-COUNTDOWN and BREAK-IT-DOWN: TAKE once the owner says yes. No tests and no browser run here on this base.

The fourth set was also rebuilt on this main: 82 files, `f80367512598`, the lead's, ledger 0.

### 27 December 2026, 15:19 UTC: row 60 with the new B `00cce05e09a5`: TAKE

The checks owed are green, all run by the lane, none by me. Order after row 30: A `b6ae5fd0eb64`, B `00cce05e09a5`, Bell `3fff83be75b5`, L `ee89545d6816`, Bar `18129a103fb5`; end tree `8575bec480e1`, rebuilt here. `88a72d299186` and `9247c2b076bc` must not land.

- The ride at 844x390, sealed rig: 3 of 3 on B's `29b26edbf94b`, 3 of 3 on the end tree (30 checks each). The old B was red 3 of 3 on the same check.
- On the end tree, once each: `pass3-student-screens-2` 22 of 22 steps (Gate Rider 829 checks, then 371 in the real app, 0 failed; this is the step that was red), polish-screens 28 of 28 and 31 of 31.
- Whole unit suite on the end tree: 24,965 and 2,201, together 27,166, one more than before (the new case): 27,164 pass, 0 fail, 2 skipped, as before.

**Not run on this end tree:** the other browser jobs that were green on the old end `dca25390fcb3`, which differs only in B's four files; and B's own `closedVerdictChip.mjs`, which CI runs on the pull request (it covers questions other than Gate Rider, where the new B's code does what the old one's did). Late answers `f9eabcce2147` (tree `49815227ff5c`) still waits for the owner.

### 27 December 2026, 13:27 UTC: row 60's B cut once more, `00cce05e09a5`: read right, checks owed

In place of `9247c2b076bc` (below), so neither that one nor `88a72d299186` lands. Only words and records moved: the cost is now written in the comment and the note. The code that runs and the test are the same, so what is said below stands. Trees built here after row 30's `75540ee679c3`, each the lane's: A `79b900449b2e`, B `29b26edbf94b`, Bell `2fbcf4b81034`, L `fb10d1b188f1`, Bar `8575bec480e1` (row 60's end), late answers `49815227ff5c`. Ledger 0 at each step. The checks owed are those listed below, on these trees.

### 27 December 2026, 13:25 UTC: row 60's new B, `9247c2b076bc`: read right, checks owed

In place of `88a72d299186`, which must not land. Against it, only the change I asked for moved: beside Gate Rider the closed card is revealed as before B (found by `[data-gate-rider]`, the same element I named by its class), with its reason, note, ledger record and one unit case. That case is red when I break it four ways: no stepping aside, a wrong name, the rule turned round, the tool renamed. 7 of 7 otherwise.

After row 30's `75540ee679c3`, built here, each the lane's: A `79b900449b2e`, B `7f194799db7a`, Bell `6c562dcfd48d`, L `22a28b8c3bb4`, Bar `0ed16419ec89` (row 60's new end), late answers `05bff73bd717`. Ledger 0 at each step. The other files keep their bytes and their word. The new end differs from the old `dca25390fcb3` in B's four files only.

**Owed, running with the lane:** RIDING at 844x390 on the new B and on the new end, `gateRider.mjs`, the whole unit suite on `0ed16419ec89`. It is TAKE when they are green. `gateRiderApp.mjs` whole and B's own browser jobs on the new end: on the lanes lead's word.

### 27 December 2026, 13:24 UTC: row 60's B `88a72d299186`: TAKE WITH CHANGE (the Gate Rider red is B's)

Settled by the student screens lane's run, not mine: `gateRiderApp.mjs`, RIDING at 844x390, three rounds, turn about. `c925e7689171`, `75540ee679c3` and `79b900449b2e`: green 3 of 3 each. B's `07d5a90a79cb`: red 3 of 3, always the same two checks. So rows 39 and 30 and row 60's A are clear of it. I looked at both pictures: before B the ride's picture is whole, with B the verdict and the tool's header take its place and three quarters of it is off the screen. My TAKE of B was given without this job having been run on it: my miss.

**The exact change,** in `closedVerdictFor` (`src/platform/mobile/mobileFocusViewport.js`): no verdict is kept in sight where the work holds Gate Rider, so its focus goes on as before B, and the ride keeps its own place.

```js
const closedVerdictFor = (target, scroller) => (
  target.matches?.(CLOSED_CARD) && !scroller.querySelector?.('.mm-gate-rider') ? scroller.querySelector?.(CLOSED_VERDICT) || null : null
);
```

With it: one case in `closedVerdictInSight.test.mjs` (a work box that holds Gate Rider moves as it did before B; it must fail without the change), the reason in the comment above and in B's note, and the ledger records. No check in `gateRiderApp.mjs` is touched. The cost, to be said in the note: on a phone, a closed Gate Rider question still goes on to its solution with "Almost" or "Incorrect" off the top, as today. The change is by reading; nothing was run with it here.

**Owed before row 60 is ready again:** Bell, L and Bar on the new B, the whole unit suite on the row's new end tree, and, on the lanes lead's word, `gateRiderApp.mjs` whole and the jobs that check B. What was built after row 60 has a new base.

### 27 December 2026, 12:31 UTC: a red in the browser jobs on `dca25390fcb3`; my TAKE on row 60's B `88a72d299186` is held until it is explained

Reported by the student screens lane: `gateRiderApp.mjs`, 2 of 371 checks, both on a phone on its side (844x390) after a last miss: the picture is 25% in view during the ride, and again when it stops. Seen once. Not run by me.

**By reading only, B is the first suspect, not proved.** It changes where the page goes when focus reaches the closed card, and that code runs at 844x390 too (the phone rule there is height 500 or less, width 1024 or less). It places the page by the verdict, at once, and ends any smooth scroll under way. Gate Rider places the page for its ride on that same focus, one frame later, so what it starts from has changed. L `ee89545d6816` adds a word to the last-try line and is a weaker suspect. Bar `18129a103fb5` is not one: that screen has no such bar. Row 30 and the eleven are not cleared by this.

**What would settle it,** when the lanes lead says so: the same file, `ONLY=RIDING SIZE=844x390`, three times each on row 30's end `75540ee679c3`, A's `79b900449b2e` and B's `07d5a90a79cb`. Red only from B on: B needs a change. Red on row 30's too: not row 60's.

A, Bell, L and Bar keep their word, but row 60 is not ready as a set.

### 27 December 2026, 10:15 UTC: the whole unit suite on rows 30 and 60 together, `dca25390fcb3`: 0 red

2,923 files, 27,165 tests: 27,163 pass, 0 fail, 2 skipped (two that call real server functions, in one part of the list; not run here). It is row 60's end tree. Row 30's own, `75540ee679c3`, by its lane's word: 2,918 files, 27,145 tests, 27,143 pass, 0 fail, 2 skipped. Also by its word, on the patches that wait for the owner (`10136be85c7a`), every test that reaches a changed file: 15,171 of 15,171. Browser jobs still wait for the lanes lead's word.

### 27 December 2026, 09:27 UTC: row 60 after row 30, L cut once more, `ee89545d6816`: TAKE

In place of `d0bbeadd6258` when row 30 has landed: only the one ledger record moved. Plain apply on row 30's `75540ee679c3`: A `79b900449b2e`, B `07d5a90a79cb`, Bell `98fc89f86510`, L `5a1b5a4dcd5a`, Bar `dca25390fcb3` (the joined tree below), late answers `22096ca92f4a`. Ledger 0 over each from row 30. So the order is row 30, then row 60, and no three-way apply is needed. The whole unit suite on `dca25390fcb3` is running here.

### 27 December 2026, 09:23 UTC: rows 30 and 60 cut for the final order (both answer repairs, the fourth set, the eleven: `c925e7689171`)

**Row 60: TAKE.** A `b6ae5fd0eb64` (in place of `fd29aef5e669`) and L `d0bbeadd6258` (in place of `fbef39a8718f`): only the ledger record moved, five entries added, none lost. Trees A, B, Bell, L, Bar, late answers: `081f9ad82d14`, `2111ece9089c`, `e424bbef0d4d`, `cb6b84695f30`, `cf0a29f9fc47`, `dc6100e969b9`, each the lane's. Ledger 0 at each step from that base. Late answers still waits for the owner.

**Row 30: TAKE.** 11 `445e2e4dbb4d` and 16 `124b960aba30`: only the ledger record moved. 20 `ef731e504018`: the change I asked for and nothing else, the edited check named in its note with old and new. The other eight are unchanged. End tree `75540ee679c3`, ledger 0.

**Student screens that wait for the owner,** 24 `9eb885c0dbb5` and 28 `df2c88b2d3e0`: only records moved; my words stand. 21 to 24, 26, 27, 26b, 28 after row 30: tree `10136be85c7a`, ledger 0 from main and from the eleven. 25a `742353390b57`: only records moved, its tree not built.

**One thing to know: rows 30 and 60 clash with each other.** Each is right alone on `c925e7689171`; with one landed, plain apply stops at one file of the other: L if row 30 is first, 16 if row 60 is first. Again it is one ledger record, no code. **Exact change:** the row that lands second is applied with `git am -3` (or its one file is cut again on the first): git joins the record by itself, and both orders give the same tree, `dca25390fcb3`, ledger 0 from the eleven.

**Not run by me:** the whole unit suite on each row's own end tree (the lanes' to run); it is running here once on `dca25390fcb3`, and the count goes on this page. No browser job, no emulator suite, no lint. Row 42's fourteen are not in any tree here; if they land before rows 30 or 60, both are to be tried again.

### 27 December 2026, 08:55 UTC: the new main `7205e19b49f0`, the rejoined fourth set `88e52fb3442d`, and the read after both answer repairs

**Nothing was cut again and nothing moved.** Every file keeps its sha256. Main changed no file under `src/`, and no file these patches touch. Built by me, each equal to its lane's figure: the fourth set; row 167's five `06e8a886ebf7` and 583 `ec2a288c4429`; the walk's seven `f7235784e207` and `f141909ccb7a`, with 16 `655208bb755e`, all of them `e1b107846463`, after the page-top patch `2a04ac352e32`; the student screens 20b `cda6c86e3b76` and 28 `d2e684dc8217`; Safari's four `6774062d59bb` and `4a1c11955a3c`; the worksheet lane's page top, grade card, ring and can-reopen, each alone on main. My words on them stand, but for the two below.

**1. Student screens 20 (ROW-212-PRACTICE-SPELLING, `1cefc7bcc2e6`), in row 30: TAKE WITH CHANGE. My earlier TAKE missed this.** It turns `tests/platform/assignmentAverageSecureAtMost.test.mjs` red, with the answer repairs or without. That test holds a fingerprint of what the screens say for 600 made-up students. Neither the lane nor I had run it. Three sentences change, "practise" to "practice", and with the old spelling put back the output is the same byte for byte: no score and no level moves. **Exact change:** in that test, `MAIN` from `d05b4b69c197a0703b23ff8a48295ed07112d2ee0d7f392bce0750d4a7d08ad8` to `8ea8843ed5194a060074dcade6b6077b0deb51583952e67419d4f0d9fdc0972a`, with a line above it saying why. As strict as before: with that change the file passes, and one letter wrong in one of the sentences turns it red again.

**2. After both answer repairs (`721e2925d01f`, `a228a77881dc`) and the fourth set (tree `fb404c0532aa`), the read owed on row 30.** Student screens 11 (`88f536f0345b`) and 16 (`e6202e9eb969`), and row 167's A (`fd29aef5e669`) and L (`fbef39a8718f`), **do not apply as they are.** Student screens 28 (`70990ed0158d`) needs the same join once 11 and 16 are in. All that clashes is one ledger record, `docs/plans/switch-ledger/src/QuestionEngine.jsx.json`: new entries beside each other. Their code lines fit, the repairs change other lines of that file, and none of the five touches what the repairs do. **Exact change:** each cut again for that record alone, both sides' entries kept, in key order. Cut once, when the landing order is final: the question screen lane's eleven write in the same record, and I have not built them here. The walk's fifteen files, patch 10 among them, apply unchanged there.

**Run on everything together** (repairs, set, the student screens but 25, row 167's six, the walk's seven, 16 and 10; tree `098e3243a11e`): the unit suite, 27,185 tests: 27,182 pass, 2 skipped, 1 red, which is point 1. Ledger 0 at every step but the student screens 18 and 26b and the walk's 9, which are 0 only with their neighbours, as before; in one step from main it exits 1 for the Bell Schedule only, as before.

**Not run:** any browser job on the new main, by the lanes lead's order; the emulator suites; lint; student screens 25 after the repairs; the Safari and worksheet files after the repairs. The browser jobs of the walk's 17 are still owed.

### 26 Dec 19:47 UTC: student screens 28, a question opened from Overview by keyboard, `70990ed0158d`: TAKE once the owner says yes

Row 528, today's view. Tree `2f5eefff1b91` on `3f66a1305426`, ledger 0. **Driven** with and without it: Enter on every question of a lesson with one of each answer format, at normal speed, on slow loads and on a machine slowed six times. It never took the keyboard from an answer box or a tool that asks for it, early or late. Where the keyboard was left on the page it is now on the question. On a very slow load it can give up, and the keyboard is where it is today. Enter on a closed question still goes on. No existing check is changed. **By the lane's word:** 3 of 3 browser jobs, 7,433 tests, first load 0. Nothing is owed.

### 26 Dec 18:48 UTC: student walk 17, nobody scored, no place: TAKE once the owner says yes

On 5: `0b617fe48b10`, tree `6f833259ec29`. On 5 and 13: `540860d34e41`, tree `9ddaf7cca463`. Both on `a03ea60b50c3` with the seven. It goes in one step with 5 (and 13): ledger 0 over the whole, 1 alone. Today's student view too. While nobody in the class has scored, no student reads "tied for 1st"; after that every place is said as before. Scores never go below 0 and more is always better, so 1st on 0 is never a real place. **Ran:** Live Challenge tests 2,901 of 2,901. **Owed:** its browser jobs. I did not open it in a browser.

**Student walk 16,** by the lane's word: 4 of 4 browser jobs, 3,187 tests, first load 0. Nothing is owed on it.

### 26 Dec 17:40 UTC: row 167's five and row 583, the owed job is in

By the lane's word `teacher-new-view` passed whole, 4 of 4, on `32786021760a` (the five) and on `5fb997d7371e` (with row 583, whose first load adds 0). The TAKE on the five stands with no job owed; their own first load is not measured on this base. Row 583 waits only for the owner.

### 26 Dec 17:27 UTC: row 583, how the late answers list looks `f9eabcce2147`: TAKE once the owner says yes

Teacher views, today's too. Tree `5fb997d7371e` after row 167's five, `1291ce2bfccc` on the fourth set alone, ledger 0. Looks only: the two buttons side by side, the three times under the student and the lesson, each whole. The code that decides, counts and moves the focus is not touched. I looked at the lane's pictures, phone and laptop; I did not open it myself. Its checks are added, none loosened; one made-up lesson has a longer name. **Owed:** `teacher-new-view`, whole, on `5fb997d7371e`, which also answers for the five; first load.

### 26 Dec 17:25 UTC: student walk 16 `710f1ce8f66b`: TAKE

In place of `9dd0532666e7`: the note now says how far the page moves, and two lines of CSS set the words under the due date. Tree `9b544afd50dc` on `a03ea60b50c3`. After the page-top patch R3 `5c56c57088d7`, tree `606e49b18988`, in one step with it. Ledger 0 over each. Driven again at six sizes. **Owed:** the lane's browser jobs and first load on `9b544afd50dc`.

### 26 Dec 17:16 UTC: student walk 16, the new view says when the connection is gone: TAKE WITH CHANGE

`9dd0532666e7`, tree `d87446e29e3e` on `a03ea60b50c3`; after the page-top patch `1c5c5b2cf72d`, tree `b30ce57329e9`. Ledger 0. New student view, switch off. **Driven,** network off and on, six sizes, two students, Home and a question: the words show once, whole, uncovered, and leave when the connection is back. **The change is one sentence of the note:** it says no row changes its height, and some do. When the connection drops, a phone's question strip grows 17 to 20px under a long due line, its top bar 33 to 38px on Home, and the top bar 48px at 820 with larger text. **Ran:** near tests 600 of 600. **Owed:** the lane's browser jobs and first load.

### 26 Dec 16:49 UTC: Bell Schedule `3fff83be75b5`: TAKE

In place of `52a0c4b53dbf`. My change is made: on a phone each box must start where its cell's contents start, or, for the tick box, where its word ends, within main's 4 pixels. The lane moved each kind of box on purpose and both turned the check red. No product line moved. Row 167's five end at `32786021760a` on `a03ea60b50c3`, ledger 0. **Owed:** `teacher-new-view`, the whole job, on that tree.

**Student walk's seven,** by the lane's word on `4423f655ceda`: 19 of 19 browser jobs, near tests 3,848 of 3,848. Nothing is owed on them.

### 26 Dec 16:39 UTC: Bell Schedule `52a0c4b53dbf`: TAKE WITH CHANGE (a correction)

I wrote below that its edited check is as strict as main's. It is not quite: on a phone it does not see a box moved inside its cell while its word stays at the left, and main's would. The lane named this itself. **The change:** each box starts where its cell's contents start, within main's 4 pixels, with one planted fault that turns it red. Test file only; the product lines are right.

**A page opens at its top, R3 `6c803a93f735`:** the counts are in, by the lane's word: `pass3-student-screens` 8 of 8 commands, near tests 856 of 856.

### 26 Dec 16:38 UTC: row 167's Bell Schedule again, and student screens 25

**Bell Schedule `52a0c4b53dbf`: TAKE,** in place of `95e6a8969b88`, which is void. I had passed that one without its browser job, and it turned `teacher-new-view` red. No product line moved. The new cut edits that check of main's and keeps it as strict: from 768 wide it is as it was; below, where the patch draws cards, it asks for each word, at the left, whole on the screen. The five end at `4d7dffe52d2d` on `a03ea60b50c3`, ledger 0. By the lane's word 6 of 7 jobs passed, and the seventh's failing check passes with this cut; the whole seventh job was not run again.

**Student screens 25, an unchanged answer asks before it uses a try, `a4ce25c32c18`, with its records join `10554cc9b7cf`: TAKE once the owner says yes,** and only after the held-Enter patch `917bf5edc868`, which has its own audit. Trees `f927da47358f` and `9ce6b7956f1f`, ledger 0. **Ran:** `submitAndFinishJourneys.mjs`, all 87 checks; near tests 2,846 of 2,846. How a try is counted does not change.

### 26 Dec 16:06 UTC: no countdown `2f2c7038df15`: TAKE once the owner says yes

In place of `09fc4f09b260`; app code changed. Trees `1e90eee55e8d` on main, `9cb236cf02bc` on `a03ea60b50c3`, ledger 0, 18 of 18. Two spare lines leave `DOLCountdown.jsx`; read, every clock draws the same. By the lane's word the first load no longer grows.

### 26 Dec 16:05 UTC: a page opens at its top, R3 `6c803a93f735`: TAKE

In place of R2. Trees `2a9a52325e65` on main and `a40d59ce3780` on `a03ea60b50c3`, ledger 0. A place is now kept for each visit: the Forward case below is right (500 for 500, and 1300 for the first visit). Driven at 390 and 1366, near tests 214 of 214. In a browser with no key for a history entry it goes by the page's name; the lane ran that case, I did not. **Owed:** the lane's whole job and suite.

### 26 Dec 15:52 UTC: a page opens at its top, R2 `507f804170fc`: TAKE

In place of `0be8d24bd73f`. Trees `c7e461c31d8c` on main and `57bc2e0e4406` on `a03ea60b50c3`, ledger 0. New student view, switch off. The frame now keeps the place itself, so Back from My Path and from Tests returns to it. **Driven** at four sizes, a list of 47: Back from Grades, an assignment, My Path and Tests to the pixel, also when pressed at once; a scroll by the student meanwhile wins; the keyboard works. **One small case is wrong, no blocker:** the place is kept per page, not per visit. A student who leaves the list, opens it again by a press, scrolls, goes Back and then FORWARD gets the first visit's place (1300 for 500). The first cut had this one right. **Not run by me:** the whole job and suite; the lane's are running.

### 26 Dec 15:38 UTC: no countdown, cut again; and the own tests on the new base

**No countdown `09fc4f09b260`** (test file only), tree `f034e6387680` on main: **TAKE once the owner says yes.** `bbc020ed2e0a` is void on main: its own test is red there, and I had confirmed it there without running it. The new test follows the new view's two clocks to the student's plan.

So I ran the own tests of all I confirmed today, joined on `a03ea60b50c3` (student screens, student walk without 15, row 167, Safari, the worksheet lane's four): 359 of 359, no code clash. Safari's four: `1f327a8931fb` on main, `ce350c3e1580` on that set.

### 26 Dec 15:35 UTC: the worksheet lane's four for the new student view (switch off)

| Patch | Verdict | On main `f92c3c2183ee` | On the fourth set `25d7b23ae8eb` |
| --- | --- | --- | --- |
| A page opens at its top `0be8d24bd73f` (new cut, code changed) | TAKE | `f5b7bc06fbb9` | `f6788b65d16f` |
| The grade card says it once `5dbf8648affb`; on the set `c88e6fcc0a6b` | TAKE | `7569081aa3bb` | `77cd568f8cff` |
| A heading wears our ring `372e0a1ec17b` | TAKE | `a6fe0075a239` | `9f9e7e22ff0e` |
| "Can reopen" needs a pass `582bdfe7555c` | TAKE once the owner says yes | `e8dec358215b` | `fe1bf1e05fb0` |

All four on `a03ea60b50c3`: `45d3fc2a21dd`, ledger 0, source-wide and near tests 3,349 of 3,349.

**A page opens at its top, driven on main and with it,** a list of 47 at four sizes: on main, Back from Grades or an assignment put the list at its top, on phones too. With it, Back and Forward return to the pixel, also when pressed at once, and every pressed page opens at 0. A half answered question keeps its answer at 820 and 1366. Its own check, 105 of 105. **Not seen:** the half answered question on a phone (my script stopped before it); the other three patches in a browser. **Open on both, not this patch's:** Back from My Path puts the list at its top.

### 26 Dec 14:51 UTC: on the rejoined fourth set, `a03ea60b50c3` (82 commits on main `f92c3c2183ee`, with student screens 01 in its new cut)

I built that tree from the lane's files. Ledger 0 over each set below.

| Lane, patches | Verdict | End tree there |
| --- | --- | --- |
| Student screens 01 `92c28f7d57e4`: one line of a browser check follows the box's new heading; as strict | TAKE | in the set |
| N96 `12a035401d5e` (context only); 02 to 09 unchanged | TAKE | on main: `8a246ee140a8` |
| 11 to 20b, unchanged | TAKE | `3f66a1305426` |
| 21 to 24, unchanged | TAKE once the owner says yes | `7a927ae03fc3` |
| 26, one button back to a skipped question `16b8e6abf25d` (after 16) | TAKE once the owner says yes; its browser job owed | `3421a7a4de97` |
| 27, the slow-line words when time is up `f1d56427b107` (after 14) | TAKE once the owner says yes; its browser job owed | with 26 and the records join `51bc6dbf5f5b`: `80ff2c933d8e` |
| Row 167, five: A `fd29aef5e669`, B `88a72d299186`, Bell `95e6a8969b88`, L `fbef39a8718f`, bar `18129a103fb5` | TAKE; browser jobs owed | `17870806cb88` |
| Safari, keeps the download `8b2bedea2827` (ledger records only) | TAKE | `98c6eb61ee1e` |

Row 167's sixth and the worksheet lane's larger-text patch are **withdrawn by their lanes**: the new view's own question screen on main lays that row out itself. **26:** the button and Enter go where they went; the card only says which question. **27:** the words follow the same flag that locks the answer, so they are true whenever they show. The edited checks of both are named, are as strict, and turn red on the old source. **Not run by me here:** any browser, the full suite.

### 26 Dec 14:27 UTC: Safari lane on main `f92c3c2183ee`

| Patch | Verdict | Tree |
| --- | --- | --- |
| Break it down in sight `b57b802769e2` (final cut) | TAKE once the owner says yes | `5bf63b4e193d` |
| Drag selects no words `f3a7e49ea949` (ledger records only) | TAKE | `ec4a1141ef31` |
| Keeps the download `42eb71fdec0b` | TAKE | `f6994ff600eb` |
| No countdown `bbc020ed2e0a` | TAKE once the owner says yes | `35a3a6c87c30` |

All four `b5ebfd75dacf`, ledger 0. **Break it down:** the card gives the keypad its room back 0.3 seconds after the tap. By the lane's counts, pressing at the worst moments on purpose, 5 of 135 first keys were wrong and 1 of 135 opening taps typed something; 0.2 and 0.5 seconds were worse. The owner's question has to say so, and that the answer box starts 71 to 162px lower. **Ran:** its tests, the touch test and the ledger test, 33 of 33; without the delay its own test is red. **Not run by me:** the browser on this last cut (I drove 0.5 seconds), the suite and the jobs; the lane's are running.

### 26 Dec 14:15 UTC: student walk on main `f92c3c2183ee`

The seven, unchanged, tree `4423f655ceda`: **TAKE**. 10 `fbe3dd49ea10` (ledger records only), 11, 12, 13 and 14 (unchanged): **TAKE once the owner says yes.** With 15, which audit two reads, all thirteen are `9e9eca06ae87`. Ledger 0 over each set. **Not run by me on this base:** tests and browser jobs; the lane's one run on `4423f655ceda` is going.

### 26 Dec 14:06 UTC: student walk 14, and the new base

**14, a Test's Calculator button off the card, `b6df64592b0a`; after the scratchpad patch `8df0f0ce6d70`: TAKE once the owner says yes.** Today's view. Trees `f89f8959fd52` and `93e8b18ea46c` on `07714767a9ef`, ledger 0. At 1366, 390 and 320 the button touched the card (0 pixels) and stands 14 clear with the patch; its size, its distance to the buttons below and the page's width are the same. I measured it crossed out; usable is held by the patch's own test. `secureExamNavigation.mjs` 700 of 700; source-wide and near tests 3,714 of 3,714. It still applies on the new base. 15 is read by audit two.

**The new base is main `f92c3c2183ee`** (tree `ad62c9cc72ec`). Nothing I passed is on it yet. My verdicts below stand for the cuts and bases they name; each lane shows its set on this base, and I compare the new cuts as they come. **Open:** Break it down (`fff11353f6e8`), waiting for the lane's comparison of three delays.

### 25 Dec 23:50 UTC: the state on the third set, `07714767a9ef` (tree `8ef84cfa0259`)

Every file below applies there unchanged; I built each tree myself, ledger 0 over each whole set. This entry replaces the rows of the one below it where they differ.

| Lane, patches | Verdict | End tree there |
| --- | --- | --- |
| Row 167, the six: A `fd29aef5e669`, B, Bell, L `fbef39a8718f`, bar, sixth `dc63cf64e4c1` | TAKE. My TAKE of the older sixth, `85e273ffdf0b`, was wrong and is withdrawn: it turned `touchSurvivesScreenshots` red. The new cut passes it | `5740f3456ec5` |
| Worksheet lane, the question row at larger browser text `eff158cdb04e`, then its join `c9e0228dff5d` | TAKE, in one step with the sixth | `4c3493de7a8b` |
| Worksheet lane, a page opens at its top `98b28ce663ed` | TAKE | `263ebf440c6e` |
| Student walk, the seven: 1 `842632059494`, 5 `bbdba141ac79`, the rest as before | TAKE | `2280bfe85550` |
| Student walk 10 `0ed0667bb98d`, 11 `1359e0b5453a`, 12 `35532248eafe`, 13 `ce36b42b0e65` | TAKE once the owner says yes. 13 rewrites a record of 5: one step with it | `9812b07fbfe8` |
| Student screens, 01 to 20b (`on-third-set/`) | TAKE | `6ace21531359` |
| Student screens 21 to 24 | TAKE once the owner says yes | `3311c8a900c1` |
| Safari: download `42eb71fdec0b`, drag `1e4860baa07a` | TAKE | with the next: `f9f08aadf535` |
| Safari: no countdown at the end of class `bbc020ed2e0a` | TAKE once the owner says yes | the same |
| Safari: Break it down in sight `71355b85b17a` | TAKE WITH CHANGE once the owner says yes (below) | not built: a new cut is owed |
| Secure-test lane: the sheet's four, joined `5aec4bd0007f` | TAKE | `beec948d6de1`, after the scratchpad patch |

**The question row at larger text.** 28 sizes for two students, with the patch and without: the label was under a button in 24 of 56, and is in none. A phone held upright is the same at every text size. Its cost: on a phone held sideways at 150% or 200% the row takes a second line, up to 57px.

**A page opens at its top.** A list of 47 left at its end: every page opened by a press starts at 0 (without it, up to 3044px down). Back and Forward return to the pixel, also when Back is pressed at once. A half answered question keeps its answer through Back, Forward and Grades.

**The one word in `weeklyPathGrade.mjs`** (20b): one word inside a sentence; no line a grade is computed from. Its tests before and after 1146 and 1148 (its own two are new), the emulator suite 53 and 53. Only the student's page makes the sentence, so the website alone shows it.

**No countdown.** A student with that support reads "The bell is soon." and no clock is left on the screen; every other student reads and sees the same as before.

**Break it down.** The fault is real and the cure works, but with the steps left open a student who typed lost the keypad: at 360 x 740, 18 of 25 keys in sight became 6. The change: while the keypad is open the card goes back to its quarter, half a second later. My first form of it had no delay and was wrong: the card shrank under the finger and the same tap typed a digit. With the delay the tap types nothing, in 20 of 20, and typing is as today or better. The cost for the owner's question: that student's answer box starts 71 to 162px lower, and on a phone about 667 high or less it can start out of sight.

**Ran:** the platform suite's own files over everything I had passed, joined on `28507a816231`: 24,485 passed, none failed, 2 skipped. On `1d0c8fcc1c88`, the row 167, larger-text, walk, Safari and page-top patches joined: 4,872 of 4,872 source-wide and near tests. No code clash between lanes. **Not run:** Safari's own engine, a real phone, the fourth set, and the student-screens and sheet recuts under the full suite there (their code is what I ran before). The nine red tests of the older base are mended.

### 25 Dec 21:13 UTC: student walk on `92c7fee40ce2`

| Patch | sha256 | Verdict |
| --- | --- | --- |
| 1, a phone row says when it is due | `842632059494` | TAKE. Its code meets the late-answers work: a row waiting for the teacher is unchanged, and only unfinished work gains the due words |
| 2, 4, 5, 6, 7, 9 | as before | TAKE. The seven end at `fbe36d0a7827` |
| 10, exit ticket | `ec9cc858a554` | TAKE once the owner says yes |
| 11, endpoint example | `1359e0b5453a` (ledger record only) | TAKE once the owner says yes |
| 12, keypad labels whole | `35532248eafe`; after row 261 `cdbe115b66a0` | TAKE once the owner says yes. Cuts `3a795f7d8e92`, `0a1fcdd020c5` and `6aed2accd15f` are dead |

All ten: tree `356a189222de`, ledger 0 over the whole. 9 rewrites a record of 6, so it goes in one step with 6.

**12, measured** on the base and with the patch: 120 keypads (six sizes from 1366 to 320, five kinds of box, both text sizes, inside a question and out of one). A key was cut in 54 before and in none after. Height, columns and which keys need scrolling are identical in all 120. No existing test is edited, so my earlier changes to it (a test line, a line about scrolling) fall away.

| Key | Before | After | Before, larger text | After, larger text |
| --- | --- | --- | --- | --- |
| "f⁻¹(x)" | 18px | 14px | 21.6px | 16.8px |
| "move out →" | 15px | 15px | 18px | 15.6px |
| the others | 18px | 18px | 21.6px | 21.6px |

I looked at both: readable, the raised −1 included. For the owner's question: with larger text on, "move out →" becomes only slightly bigger than without. **Broke its test:** the old key, a renamed key and growing columns each turn it red. `mathKeypadToolbar.mjs` passes. **Not run:** Safari's own engine, a real iPhone, the lane's CI jobs on the end tree (asked 17, none finished when it wrote).

### The base `92c7fee40ce2` has nine red tests of its own

With no lane patch on it. Two Polynomial lesson files left `teacher-import-jsons` and the grades 6 to 8 questions came in, and six test files count both: `answerKeyAnswersEveryQuestion` (1), `choiceBoxKeysAreOptions` (1), `worksheetDrawsEveryPart` (1), `worksheetPagesAsRead` (4), `worksheetPrintsCards` (1), `worksheetPrintsWhole` (1). With the count let through in a throwaway copy, the first passes whole; the second stops only at its counts. In the other seven the lines after the count have not run. The new numbers belong to whoever owns the join. I ran the source-wide and near tests, not the full suite, so there may be more.

### 25 Dec 20:04 UTC: row 167's six on the newest base `92c7fee40ce2`: TAKE

L is `1d0622f4e983`: only its ledger record moved; code, tests, note, keys, boxes and reasons are as I read them. The other five are the same files. End tree `544b0e45f5d4`, confirmed at each step. **Ran:** ledger 0 at each step and over the six; order test, own tests and the font-size scan, 72 of 72. **By the lane's word:** first load adds nothing; four of its ten jobs on `e0787f437bfe` have passed, none red. **Owed:** the other six jobs, `polish-screens` among them if it is not yet in.

**Student walk 12 is held by its lane,** and rightly: it also turns `pxFontSizeRatchet.test.mjs` red, which I missed for the second time, because my near tests are chosen by file name and that one reads every source file. From now on the tests that scan the whole source are in every near run of mine.

### 25 Dec 20:02 UTC: two keypad patches, and two new hashes, on `3ddc815015ae`

- **Student screens 14, ROW-261 recut, `8317c03542f3`: TAKE once the owner says yes.** It replaces `fc69cdbfaf5e`, and the line I asked for about a taller keypad falls away: digits in three rows with 0, the point and the comma at their side. All 24 in order: `da33c2e79d29`. I measured it inside a question on four phones, five kinds of keypad, at ordinary and larger text: the same height as the base in all 40, no key on another, and 0 in sight even at 320x568. My own miss: I had measured the first cut outside a question, where the keypad does not scroll, so I did not see that 0 fell below the edge there.
- **Student walk 12, KEYPAD-LABELS-WHOLE, `3a795f7d8e92`; after row 261 `0a1fcdd020c5`: TAKE WITH CHANGE, once the owner says yes.** The same 40 measures: up to three keys cut at ordinary text on the base and up to four with larger text; with the patch none.
  - **The change:** it turns the base's `tests/platform/inverseFunctionEquationAnswer.test.mjs` red at line 41, alone and after row 261. Old: `/repeat\(auto-fit, minmax\(48px, 1fr\)\)/`. New: `/repeat\(auto-fit, minmax\(calc\(48 \* var\(--mm-px\)\), 1fr\)\)/`. As strict as before; tried: green with the patch, red on the base's code. The lane names the edit in its note.
  - **One line for its note and for the owner's question:** for a student with larger text, most keypads get one row taller, two on the narrowest phone for some, and inside a question the keypad shows only a third of the screen before it scrolls. So more keys, "move out →" and the backspace among them, are reached by scrolling. At ordinary text nothing moves.
- **Student walk 11, `ea26427f58e0`: TAKE once the owner says yes.** Its note only: it says which phones it fits. The ten together: `6b44dbf71bdf`.

**Ran:** ledger 0 over the 24, over the ten, and over 14 with 12. `mathKeypadToolbar.mjs` green with 12, and with 14 and 12 together. Platform tests that name the answer box or its style sheet, on 14 with 12: 976 of 977, the one red being the change above. Rig `308fa23a5` with the cure, "proved" each time. **Not run by me:** `polish-screens`, any full suite, first load, anything on the newer base `92c7fee40ce2`.

### 25 Dec 19:40 UTC: the student screens lane whole, and two new from the student walk, on `3ddc815015ae`

Every patch here also needs its lane's browser jobs green on its end tree, `polish-screens` among them. #1013's head has moved to `6a770f227557` by one test line; both sets go on there too (`4919f94b5196` and `a902968584ea`; the walk's `fcd1624896af`).

#### Student screens, `fc5a49bceaee`, `slice-patches/student-screens/on-1013/`

Order: the eight READY and S6, N96 (the same files as before, tree `e5b00751a1b6`), then approved 01 to 10, end tree `008adc131e30`; then 11 to 14, end tree `092a42d59728`.

- **Approved 01 to 10: TAKE,** as one series.
  - **01, 02, 03, 05, 07, 09:** code, tests, notes, ledger keys, boxes and reasons are those I read.
  - **04 ROW-109:** the same new words, now set once, for the screen and for the line that is read out.
  - **06 ROW-23:** the same line taken out; its test's list is the base's.
  - **08 ROW-416:** the same code. Two ledger records became one, so its own step fails the ledger while the whole set passes: 07 and 08 have to land together.
  - **10 ROW-212, `a9a1d0946517`** (the first cut, `f3a492d3d4af`, is dead: my run too had it red at two tests): the same words, and #1003's own sentences. The three edited expectations change "practise" to "practice" and nothing else. No sentence a student reads on the end tree says "practise" but those its note names; a few teachers' screens still do.
- **11 WORDS-START, 12 ROW-210, 13 ROW-286:** as I read them; TAKE once the owner has said yes to what each waits for.
- **14 ROW-261, the phone keypad as a number pad: TAKE once the owner says yes, WITH ONE LINE ADDED** to its note and to his question: **on a phone, the keypad of a number box and of an interval box is one row taller (222px in place of 170).** The other five I measured are the same height. At 390, 360 and 320 wide no key lies on another; a phone held sideways is unchanged. `mathKeypadToolbar.mjs`, which its lane had not run: green with it, red on the base only at the new check.

#### Student walk, `8c6fe614e`

- **10-EXIT-TICKET-NOT-ALL-1, `ec9cc858a554`,** tree `4885dc0c79f8`: **TAKE once the owner says yes.**
- **11-ENDPOINT-EXAMPLE-FITS, `ef00e3b6f737`,** tree `f543e4d174c6`: **TAKE once the owner says yes.** Measured in the page: the example is whole at 390 and 360 wide. **At 320 it is still cut, by about 11px,** so the note should say which phones it fits. Its edited expectation asks for the new words as the box's example, which is stricter than before.
- With the seven: `ec9db60f166d`.

**Ran:** ledger from the base 0 over the approved, over all, and over the walk's nine. Student screens: 9,526 platform tests that name a changed file, 9,524 pass; the two reds are the ones 10's new cut mends, and with it that file is 7 of 7; no product line moved between the two cuts. Student walk: 1,051 of 1,051 near 10 and 11. Rig `308fa23a5` with the cure, "proved" each time. **Not run by me:** `polish-screens`, any full suite, first load.

### 25 Dec 19:18 UTC: row 167's five recut on `3ddc815015ae`, and one new patch: TAKE

`claude/lane-polish-row-167-action-center-phone` at `51753dbac4`, `slice-patches/`.

- **The five: TAKE.** A `04ab6a6cefc5` and L `fd6bce751797`: only their ledger record moved; code, tests, note, keys, boxes and reasons are as I read them. B `185975bf8859`, Bell Schedule `bf81076676f3` and the bar patch `039301c24a2d` are the same files. End tree `2aeb58497b34`.
- **NEW-VIEW-SAYS-WHERE-ON-A-QUESTION, `85e273ffdf0b`: TAKE** (new student view only, switch off; no new word). After the five, end tree `e0787f437bfe`.

Each still needs the lane's browser jobs green on `e0787f437bfe`, `polish-screens` among them.

**The new patch.** In the row over a question, the words saying where a student is ran under Previous. It changes one style sheet.

- **Its check, a CI job:** `newStudentViewBarText.mjs` passes 54 of 54 with the six, and is red on the base only in the rows about this. The long exit ticket name is written into the row by the check: that is fair, since only the length of the words decides the layout, and the row is the real one.
- **My own look** at 11 sizes for two students: the words are whole wherever the base covered them at ordinary text size, no button lies on another, nothing scrolls sideways, and a screen reader is still given the long words. For a student with larger text at 769 wide the row is 86px high in place of 57, because it now takes two lines.
- **One size it does not cure, no worse than the base:** a tablet held upright (820 wide) with the browser's own text at 150%. There the view uses its phone layout, which the patch leaves out, but the older style sheet's phone rules stop at 768px, so the words still run under Previous. Worth a row of its own; it does not hold this patch.

**Ran:** ledger 0 at each step and over the six; platform tests near the changed files 2,911 of 2,911. Rig `308fa23a5` with the cure, "proved", no call reached outside. **Not run by me:** `polish-screens`, any full suite, first load.

### 25 Dec 18:41 UTC: the shared rig's cure for the new base: TAKE

`RIG-MADE-UP-ADMINISTRATOR.patch`, sha256 `18a5faafce7ce7c3be8efdbc1692760182f3819dfab46a8e6c6e4d03286e957d`, `claude/lane-walk-new-student-view` at `224afacb6`, `slice-patches/rig-on-1013/`; on the rig at `308fa23a5`. Applied and run by me on a checkout of `3ddc815015ae` and on one of main `6542e086487e`.

- **The seal is as strong as before.** None of its files is changed, and the new file is loaded after the Node guard. With the patch in, on the new base: all 15 proof lines ok, "proved". Then my own tries at real Firebase hosts and at an outside address, from a page, from a program with the rig's guards, from one with both preloads as the emulators have, and from one with no guard at all: every one refused, and the page's were logged.
- **Nothing real is named or reached.** The only address in the patch is made up, on a reserved name. Every emulator process runs under the project `demo-browser-walk`. The logs of my run on the new base hold no address but made-up ones.
- **Only the emulators know the made-up administrator.** I read the settings of every process in the sealed network: the emulators have it, the proxy and the file server do not. A program run through `in.sh` does not take that address for the administrator.
- **No file of the checkout is written.** After `stop` both checkouts were clean.
- **Without the patch** the rig stops on the new base at "Sign in first", as the lane said. **On main,** which still names an address, it changes nothing: 15 of 15, "proved".

**Every lane:** run `npm ci` in `functions/` of the new base first. The last line of `start.sh` must still be "proved" each time. **Not run by me:** `PREVIEW`, `SCHOOL`, `DRIVERS`, Firefox, WebKit, and `ci.mjs`, which does not use this patch.

### 25 Dec 18:37 UTC: the student walk's seven on the new base `3ddc815015ae`: the TAKE stands

`claude/lane-walk-new-student-view` at `58cfce75967b`; the seven together `299b4841e9ba`.

- **1, 2, 4, 6, 7, 9:** the same files I read on `ec2d0ec5700a`.
- **5, `cacc4c27eff6`:** its ledger record joined with the base's; code, tests, note, keys, boxes and reasons are the same.
- **8 is withdrawn by its lane:** it says that on this base larger text is applied twice in the new student view, and that the frame lane's SV-2e is the cure. That is the lane's measure, not mine.
- **The base under them:** of the files the seven change, only `ChallengeStudentShell.jsx` is different here, in another part of the file (where the keyboard goes at the end of a game).

**Ran:** ledger from the base over the seven 0; the 116 platform test files that name a changed file, 1,344 of 1,344. **Not run by me:** any browser on this base, `polish-screens`, any full suite. **Owed by the lane:** its 17 CI jobs on `299b4841e9ba`, `polish-screens` among them.

### 25 Dec 18:33 UTC: Safari lane's six on the new base `3ddc815015ae` (#1013's head): all TAKE

`claude/lane-safari-firefox-new-views` at `a3d8476f4efe`, `slice-patches/on-1013/`; the six together `a76dcb98a92a`. These replace every earlier hash of the lane.

| | sha256 | Tree alone | Against what I read |
| --- | --- | --- | --- |
| SAFARI-ROW-PRESS | `301f8dabe6fd` | `7dc4069188af` | the same file |
| IPHONE-BOX-ZOOM | `ce50b362aa92` | `bb08d23e923a` | record only: same code, tests, note, keys, boxes, reasons |
| TEACHER-RAIL-SCROLLS; after the zoom | `934b743737b1`; `b1bf03565b5f` | `6676e5562018` | record only, both forms |
| ATTENDANCE-NO-DAY-TO-COME | `9179a1b2cc54` | `b8276f55afcb` | the same file |
| SAFARI-KEEPS-THE-DOWNLOAD | `39133cec7397` | `7a81fb9cf69e` | one more screen, below |
| SAFARI-DRAG-SELECTS-NO-WORDS | `3839cb28d70d` | `75885162629e` | two more components, below |

- **Download:** `SupportEvidenceReportView.jsx` keeps its file's address 40 seconds too. Its test's exception list is one name shorter. `PastedRosterDialog.jsx` is still left out, and named, because #885 holds it.
- **Drag:** the cancellation board of step-by-step algebra and the My Math Path wheel get Safari's word as well. The board holds only buttons, no box to type in, so nothing there stops taking typing. The exception list is gone, so the test now asks it of every component.

**Ran:** ledger from the base 0 for each and over the six; order test, own tests and those that name the three added files, 954 of 954. **Not run by me:** any browser on this base, `polish-screens`, any full suite. **Owed by the lane:** its 15 browser jobs, `polish-screens` among them, and its near tests.

### 25 Dec 18:26 UTC: row 167's five, the jobs are in; a new cut is owed

- **By the lane's word, on `22d5d217f3b9`:** browser jobs asked 10, ran 10, passed 10, `polish-screens` among them. Nothing was owed on that tree after this.
- **On main `6542e086487e`** the same five files give `3eba075b5a5f`: confirmed by me, apply only.
- **The base is now `3ddc815015ae`** (the head of #1013), by the lanes lead's order. There A and L clash in one ledger record, `QuestionEngine.jsx.json`; every line of code and test of the five goes on. So the set is TAKE as read, and needs one new cut for that record, which I then compare.

### 25 Dec 18:11 UTC: student screens' set three, read on `ec2d0ec5700a` and on main's newest `6542e086487e`

Branch `claude/lane-polish-student-screens`, commit `5c21917338a2`, `slice-patches/student-screens/set-three-ec2d0ec5/`, in number order. The same files go on both.

| | sha256 | Tree on `ec2d0ec5700a` | Tree on `6542e086487e` | Word |
| --- | --- | --- | --- | --- |
| 01 S6-PRACTICE-IN-RECOVERY | `49955366a1a4` | `2cd08ba66f47` | `accf038aafad` | **TAKE** (yes: group 14, S6) |
| 02 N96-SECTION-NAMES-WHOLE | `e4e4fb2c4c4a` | `3d1769bced0a` | `90cd77fec2af` | **TAKE** (switch off) |
| 03 ROW-286-NO-GRAPH-PRAISED | `20400fba0d10` | `f088a5145a9c` | `2217088669fe` | **TAKE once the owner says yes** |

All three also need `polish-screens` green on the end tree they land with.

- **01:** the four edited expectations change "practise" to "practice" and nothing else. No other place on main says "practise other skills".
- **03:** a question that asks for a graph keeps its words letter for letter. No mark changes: only the message is chosen differently.
- **Ran on `2217088669fe`:** ledger from main 0; order and own tests 45 of 45; the platform tests that name a changed file 1,340 of 1,340. Sealed rig `ea9fbd901`: `feedbackTeaches.mjs` 158 checks and `newStudentViewScreens.mjs` 49, both exit 0. With main's product code they are red at exactly the four Number Line checks, and at the section names at 1024 wide and at 200% text.
- **Not run by me:** `polish-screens`, any full suite.
- **Note:** `newStudentViewScreens.mjs` is in no CI job, so nothing in CI guards 02.

### 25 Dec 17:35 UTC: Safari lane, four of the six are ready, on main `ec2d0ec5700a`: TAKE

SAFARI-ROW-PRESS, IPHONE-BOX-ZOOM, the rail patch in its form after it (`2cb4ce1c83a0`), ATTENDANCE-NO-DAY-TO-COME; hashes in the table below. **The four by themselves: end tree `e94e7f76dbcb`.** The lane's jobs ran on the six (`fc25d0f2b513`), not on this tree; the two patches left out touch none of the four's files.

- **By the lane's word, on the six:** CI browser jobs asked 4, ran 4, passed 4, `polish-screens` among them, 78 commands; near platform tests 4,160 of 4,160; first load nothing added.
- **Ran by me on the four:** ledger from main 0; order and own tests 48 of 48.
- **SAFARI-KEEPS-THE-DOWNLOAD and SAFARI-DRAG-SELECTS-NO-WORDS** stay TAKE and wait for the lane's jobs that open their screens.

### 25 Dec 17:17 UTC: student walk, two debts paid; the eight stay TAKE

By the lane's word, on main `ec2d0ec5700a`; not run by me.

- **Patch 5's changed check:** main's own `liveChallengeShellQa.mjs` against the patched app is red at one place and nowhere else, a student with no points no longer told "You placed 4th of 4". The edited check passes on the same tree (`0be3629ca74d`, with ROW-109 first). That is what an edited expectation has to show.
- **`polish-screens`** on the eight (`0cf5fe98b98c`): asked 1, ran 1, passed 1, 54 of 54 commands.
- **Still running:** the lane's other 16 jobs on that tree.

### 25 Dec 17:08 UTC: student screens' READY set of eight, on main `ec2d0ec5700a`: TAKE

The nine I read, without 06 (ROW-210, held for an owner's question): the same eight files, end tree `7102028dccbe`. The `polish-screens` count this set owed is in, by the lane's word: asked 1, ran 1, passed 1 (54 commands) on this tree, and the same on both earlier end trees.

- **Ran by me:** ledger from main over the eight; order and own tests. Both clean.
- **Not run by me:** `polish-screens`, any browser on this tree, any full suite.

### 25 Dec 16:52 UTC: both walk lanes on main `ec2d0ec5700a` (#1006 landed): all TAKE

This replaces the hashes and trees of the entries below for these two lanes. Each set still needs its lane's CI jobs green on its end tree, `polish-screens` among them.

**Student walk,** `770b3b9ff788`, eight together `0cf5fe98b98c`: **TAKE.**

| | sha256 | Against what I read |
| --- | --- | --- |
| 1, 2, 4, 5, 7, 8 | `09fecf1f5c23`, `1d3ac150d3b2`, `8cfdbe3d084f`, `fae6647e4a57`, `ab80a1260384`, `d53a713f7e4e` | the same files |
| 6 | `cc13d114968f` | its note only: says what it leaves out |
| 9, on 6 | `c18077c2cdea` | the change I asked for, made by the lane before my word reached it; main's line-break test passes unedited |

27,887 bank texts drawn by main and by 9, half of them with breaks put after formulas: no word and no break differs, and no mark is left loose. Still owed by the lane: main's own `liveChallengeShellQa.mjs` against patch 5.

**Safari lane,** `159800b16ba3`, six together `fc25d0f2b513`: **TAKE.**

| | sha256 | Tree alone | Against what I read |
| --- | --- | --- | --- |
| SAFARI-ROW-PRESS | `301f8dabe6fd` | `92066f6044c8` | the same file |
| IPHONE-BOX-ZOOM | `25ab563ef4ec` | `ca97109a742b` | new shape, below |
| SAFARI-KEEPS-THE-DOWNLOAD | `88014b01e57d` | `494ad3f71c63` | the 40 seconds written in each of the seven screens, no shared file |
| TEACHER-RAIL-SCROLLS | `af6c6926e4df` | `530e5b8adc9c` | the same file; after the zoom patch, `2cb4ce1c83a0` |
| ATTENDANCE-NO-DAY-TO-COME | `9179a1b2cc54` | `8318137a7c52` | the same file |
| SAFARI-DRAG-SELECTS-NO-WORDS | `6d671893d12b` | `bb0e7a5a8069` | the same file |

- **The zoom patch now goes by the device's own name, not by width,** so it is exactly what the owner said yes to: an iPhone, and no iPad at any width. In Chromium under each device's name, one window size: an iPhone's boxes 16px, an iPad's as they were (14 and 13); on main, 14 and 13 on both. Its one limit is in its note: an iPhone asked for the desktop site calls itself a Mac and still zooms.
- `newTeacherViewWidths.mjs`: 0 findings with the patches, 4 on main (Plan and Setup out of reach on a phone held sideways).
- Still true: nobody has seen these in a real Safari.

**Ran:** ledger from main 0 for each patch and over each whole set. Platform tests that name a changed file or read the source folder: Safari set 4,086 of 4,086; student walk, those that name a changed file, 1,344 of 1,344. Rig `ea9fbd901`, no call reached outside. **Not run by me:** `polish-screens`, any full suite, first load (the lanes measured it: nothing added).

### 25 Dec 16:34 UTC: the student walk's patch 9, on main `bbd2fce5a9fd`: TAKE WITH CHANGE

`9-MARKS-STAY-IN-THE-QUESTION-ON-6`, sha256 `ee4eebf09b50`, `claude/lane-walk-new-student-view` at `36d2d68cbd09`; on patch 6 `2d44b906d552`, all eight together `a6521ab67892`. The owner's yes is S14. 8 and the new hash of 7 were read in the entry below: TAKE.

**The change.** The patch turns main's `tests/platform/promptLineBreaks.test.mjs` red ("QuestionPrompt breaks the line where the prose has one"; green on main): that test finds its place by the exact line `const fractionRuns = splitProseFractionRuns(segment);`. The app is right; the code can keep that line, so the test needs no edit. In `src/QuestionPrompt.jsx`:

```
      {segments.map((piece, index) => {
        // The full stop, comma or colon after a formula is drawn with it, below: it is not written twice.
        const segment = piece.slice(closingMarks(segments[index - 1], piece).length);
```

and `const fractionRuns = splitProseFractionRuns(segment);` as main has it. Tried: every test that names `QuestionPrompt` is green, 77 of 77, and 27,887 bank texts are drawn letter for letter as the lane's cut draws them.

**The two points the lane asked about.**
- *An author's line break right after a formula:* 23,608 texts, 6,000 of them with a break put right after a formula or its mark, drawn by main and by the patch. No word and no break differs.
- *A secure Test's question:* it is drawn by this same component. Not opened in a Test by me.

**On the page,** 1,500 bank sentences in the question card, sealed rig `ea9fbd901`: marks alone at the start of a line 5 to 0 at 358px wide, 19 to 0 at 300px. Nothing is wider than before.

**Ran:** ledger from main over the eight 0; order and own tests 65 of 65; the 88 platform test files that name the question text or formula code: 964 of 965, the one red being the change above. **Not run by me:** `polish-screens`, a Test, any full suite.

### 25 Dec 16:28 UTC: row 167's set of five, on main `bbd2fce5a9fd`: TAKE

A, B, Bell Schedule, L, then the bar patch AFTER-B (`039301c24a2d`, the same change as the bar patch `e8004ab9cb40` I passed: code, tests, note, keys, boxes and reasons). End tree `22d5d217f3b9`, confirmed. The owner's yes to O20 (the bar) and O21 (L, not C) is on the lanes lead's board; C is dropped. This replaces "L or C once the owner says yes" below. It still needs the lane's browser jobs green on this tree, `polish-screens` among them.

- **Ran:** ledger 0 at each step and from main over the five; order and own tests 59 of 59.
- **Land the bar patch with L, not after it.** The lane saw, on a tablet held upright in the new student view, the bottom bar cover the last-try line after a graph, on main too; with the bar patch it is clear. That is the lane's result, not mine.
- **Not run by me:** any browser on this tree, any full suite.

### 25 Dec 16:26 UTC: new cuts of both walk lanes, on main `bbd2fce5a9fd`: all TAKE

The owner's yes is recorded on the lanes lead's board: group 14 (S12 to S15) for the student walk's 4, 5, 6 and 7; O86 for the zoom patch; O87 for the attendance patch. So the rows below that waited for him no longer do. Each set still needs its lane's CI jobs green on its end tree.

**Student walk,** `c636e8e1f0eb`, seven together `143e95bacc39`: 1, 2, 4, 5, 6, 8 as read before. **7 is recut:** sha256 `ab80a1260384`, tree `01a8443d2bde`, only its note differs. It does a little less than line S15 says: tools whose details end in other words ("Points:") still show them. Still owed by the lane: main's own `liveChallengeShellQa.mjs` against patch 5.

**Safari lane,** `c75b35167e82`, six together `87f2604cb908`:

- **SAFARI-ROW-PRESS,** `301f8dabe6fd`, tree `1c324650b83e`: **TAKE.** My line 28 is in and named in the note. The Open button turns grey with its row again, so the small difference I named is gone (read, not looked at again in a browser).
- **IPHONE-BOX-ZOOM,** `afda5b0a293a`, tree `3d58fb11c069`: **TAKE.** 500px, and the words match. The size is now `calc(16 * var(--mm-px))`, which is 16px at ordinary text size in both of the app's base sizes. **I had missed** that the first cut turned `pxFontSizeRatchet.test.mjs` red; the lane found it, and it is green now.
- **TEACHER-RAIL-SCROLLS after it,** `25b866043440`: **TAKE.** The same change with the record moved.
- The other three are the files I read before.

**Ran:** ledger from main over each whole set 0; order and own tests 65 of 65 (student walk) and 55 of 55 (Safari, the font-size test among them). **Not run by me:** a browser on these new cuts, `polish-screens`, any full suite.

### 25 Dec 16:25 UTC: the student walk's patch 8, on main `bbd2fce5a9fd`: TAKE

`8-SIDE-MENU-AT-LARGER-TEXT`, sha256 `d53a713f7e4e`, `claude/lane-walk-new-student-view` at `c3911df70656`. Alone `eeedcbfb1d7c`; the seven together `3bcf5b0f7495`. Switch off: no school sees a change today. It still needs the lane's CI jobs green on the tree of seven.

- **Ran:** ledger from main over the seven 0; order and frame tests 44 of 44. `newStudentViewBarText.mjs`, which is a CI job, behind the sealed rig: 18 of 18 with the patch; with main's product code, red at the three laptop sizes for a student with larger text and nowhere else.
- **Read:** the menu's width is used in one place only, so the page moves over with it. The phone's bar is not touched. The widened check asks for all it asked before.
- **Not run by me:** `polish-screens`, any full suite.

### 25 Dec 16:21 UTC: the new student view walk (six) and the Safari lane (six), on main `bbd2fce5a9fd`

**In force for every row:** no full suite, no emulator suite and no `polish-screens` was run by me. Each verdict also needs its lane's CI jobs green on the end tree.

#### Safari lane, `claude/lane-safari-firefox-new-views` at `5a72275d42f2`; all six together `334f64194c07`

**What the evidence is.** Nobody has seen any of these in a real Safari. The proof is the documented behaviour, and Chromium made to copy it where it can be copied (the table row only).

| Patch | sha256 | Tree alone | Word |
| --- | --- | --- | --- |
| SAFARI-ROW-PRESS | `13e19b874827` | `42bd99180551` | **TAKE WITH CHANGE** 1: it turns a test of main's red |
| IPHONE-BOX-ZOOM | `5929f7f9b6bf` | `8ff413b7a396` | **TAKE WITH CHANGE** 2: it reaches further than the owner was told |
| SAFARI-KEEPS-THE-DOWNLOAD | `ad94485e3655` | `78008c69473a` | **TAKE** |
| TEACHER-RAIL-SCROLLS (or its form after the zoom patch, `fc1a032c6d15`) | `af6c6926e4df` | `7c243dda7e4a` | **TAKE** |
| ATTENDANCE-NO-DAY-TO-COME | `9179a1b2cc54` | `cff28e5c2183` | **TAKE once the owner says yes** |
| SAFARI-DRAG-SELECTS-NO-WORDS | `6d671893d12b` | `1d2aa8ca604f` | **TAKE** |

**Change 1.** `tests/platform/studentNextScreensStyles.test.mjs` line 28 is green on main and red with the patch, alone and in the set of six: it asks for at least two layered rules, and the patch rightly takes one away. Old: `assert.ok(layers.length >= 2);`. New, stricter, naming the one that is left:
`assert.deepEqual(layers.map((rule) => rule.selectors.join(', ')), ['.svn-dock']);`
Tried: green with the patch, red on main's own style sheet. It is an edited expectation, so the lane names it in its note.

**Change 2.** The rule covers any iPad window up to 760px wide, so an iPad mini held upright (744px) changes too. The note, the ledger record and the owner's question (O86, answered yes) all say an iPhone only. In `teacherNext.css`, `(max-width: 760px)` becomes `(max-width: 500px)`, and the same in `teacherNextPhoneFields.test.mjs`; the note and record say "an iPhone, or an iPad window as narrow as one". Not tried by me.

**Seen in Chromium.**
- Row press: the Assignments page at rest is the same to the pixel at 1366, light. A press on a row's title opens that row. With the row's place taken away as Safari does, main's last button lies over all four tabs, the search box and the period menu; with the patch, over nothing. One small difference to see: the Open button no longer turns grey when only its row is pointed at.
- Zoom: Chromium does not know the rule, so nothing changes there. With the rule forced on, at 390, 744 and 844 wide, no page scrolls sideways and no box leaves the screen; the words of four menus (Live Challenge, Pacing) are cut by 5 to 15px, by my own measure.
- Side menu: the same at 560, 600, 633, 681 and 768 high, with real scroll bars, and at 200% text. At 844x390 main cannot reach Plan and Setup; with the patch both open.
- Attendance: **the fault is on main.** I chose a day after today in main's own component and a mark was recorded under that day. With the patch no student is shown.
- Drag: the same property under Safari's name. None of the five holds a box to type in.

**Notes.** The row fault is WebKit bug 240961, reported against Safari 15; a comment on a related bug speaks of a fix in April 2026, so the newest Safari may be cured and older iPads not. The two browser files that hold the row and menu checks (`newStudentViewScreens.mjs`, `newTeacherViewWidths.mjs`) are in no CI job, so only the unit tests guard these. By the lane's own measure the first four patches add 21 bytes to student Home and 45 to teacher Home: the lanes lead's rule is nothing added.

#### New student view walk, `claude/lane-walk-new-student-view` at `043729e5e932`; the six together `84e165080602`

| Patch | sha256 | Tree alone | Word |
| --- | --- | --- | --- |
| 1 PHONE-ROW-SAYS-WHEN-DUE | `09fecf1f5c23` | `0f8b76ab9db9` | **TAKE** (switch off) |
| 2 CRUMB-SAYS-THIS-ASSIGNMENT | `1d3ac150d3b2` | `676e44251c82` | **TAKE** (switch off) |
| 3 TEST-NOT-TAKEN | `9d010bfc5630` | `bf5400ce000a` | withdrawn by its lane: ROW-266 is the same fix |
| 4 TEST-REVIEW-GO-ON-ONE-LINE | `8cfdbe3d084f` | `624563c88ee1` | **TAKE once the owner says yes** |
| 5 LIVE-ROUND-NO-POINTS | `fae6647e4a57` | `278a50739dc6` | **TAKE once the owner says yes**; read right, one check owed |
| 6 MARKS-STAY-WITH-THE-FORMULA | `d5bf9cac29ee` | `7338d4f9e069` | **TAKE once the owner says yes** |
| 7 SCRATCHPAD-SHOWS-THE-QUESTION | `c6310cd6e44c` | `425cf97c1db0` | **TAKE once the owner says yes** |

- **5, the changed check:** the new expectation still asks for one exact sentence, from the same model the card uses. Owed by the lane: main's own copy of `liveChallengeShellQa.mjs` against the patched app, red at that one place only.
- **6, on every screen:** I drew 1,500 sentences from the question bank, the 300 with the longest formulas among them, before and after. Marks alone at the start of a line: 67 to 0 at 300px wide, 112 to 0 at 180px. No word differs. Where a formula was already past the edge, its mark now sits past it too, by 8px at most.
- **7:** it takes off the last "Response:", "Responses:" or "Matches:" and what follows. No bank question has those words in its own text. Other tools end with other words ("Points:", for one) and still show them: not made worse, and not cured.
- **3:** 20,000 made-up grade records, old against new: only the reason shown for a Test not begun differs. No grade, average or count moves.

**Ran:** ledger 0 for each patch and over each whole set from main. Order and own tests: walk set 58 of 58; Safari set 49 of 50, the one red being change 1. Main's product code turns every new test red. The 110 platform test files that name a changed file of walk patches 1 to 6, the withdrawn 3 among them: 1,460 of 1,460. Rig `ea9fbd901`, no call reached outside.

### 25 Dec 15:55 UTC: row 167's new cuts on main `bbd2fce5a9fd`

Branch `claude/lane-polish-row-167-action-center-phone`, commit `cc5d508e2882`, `slice-patches/`.

- **A, B and Bell Schedule, end tree `69f24fe557d8`: TAKE** (approved), once the browser jobs the lane is running, `polish-screens` among them, are green on that tree.
- **L, or C, after A: TAKE once the owner says yes** (one of the two, not both), with the same jobs green on its end tree.

| | sha256 | Tree |
| --- | --- | --- |
| A | `93a52f511063` | `431f724af846` |
| B, same file as before | `185975bf8859` | alone `38d0fdcad667` |
| Bell Schedule | `bf81076676f3` | alone `a94c69640a7e` |
| L after A | `feba3ac3464c` | `5966dd64221e`; after A, B and Bell `ee8170640005` |
| C after A | `2817b7868fdb` | `f98d2b2fc4b1` |

**Read:** in each new cut the code, tests and note, and every ledger key, box and reason, are those of the cut I passed. Only main's rows round them moved.

**Against main's green "Correct"** (a right answer the student comes back to): I drew the question's HTML on the tree with A, B, Bell and L. The right answer keeps main's green ground, words and edge. "Incorrect" and "Almost" take A's colours. A question opened again, right or wrong, has no word added by L. C acts only when a result has just come and the closed card is there, so not on coming back. B still works only from the closed card. This is markup, not a picture of the screen.

**Bell Schedule** beside main's change (the times follow the day chosen for today): different lines, and the patch passes the same values on. Read, not seen on a screen.

**Ran:** ledger 0 at each step and from main over each whole set; order test and own tests, no failure on any of the five chains. **Not run by me:** any browser check, `polish-screens`, any full suite.

### 25 Dec 15:48 UTC: student screens' nine on main `bbd2fce5a9fd`

Branch `claude/lane-polish-student-screens`, commit `d1f246d872f8`, `slice-patches/student-screens/on-bbd2fce5/`, in number order.

- **01 to 03, end tree `018b28b2705a`: TAKE** (approved, Q347), once `polish-screens` is green on that tree.
- **04 to 09, end tree `f7863db3efda`: TAKE once the owner says yes,** and once `polish-screens` is green on that tree.

| | sha256 | Tree | Against the cut I passed |
| --- | --- | --- | --- |
| 01 ROW-24 | `8f0e85e6a60a` | `cd56f9eca670` | new cut: code, tests, note, ledger keys, boxes and reasons the same |
| 02 ROW-246 | `ba2384362427` | `fc8ef4b641fe` | same file |
| 03 INTERVAL | `b56985893d5c` | `018b28b2705a` | same file |
| 04 ROW-235 | `81375b6e1672` | `ee19d3dfd140` | same file |
| 05 ROW-266 | `74e09b6e5537` | `9a5983a075be` | same file |
| 06 ROW-210 | `8890af027824` | `232050eabcfb` | same file |
| 07 F57 | `48d8d8abd227` | `45082c2d549e` | same file |
| 08 BLANK-POWER | `b198799a048a` | `4db14d859921` | new cut: the same, as 01 |
| 09 REWARDS | `714d5f27a9a7` | `f7863db3efda` | new cut: the same, as 01 |

**Ran:** the ledger at each step, and from main over each whole set in one step: 0. Order test and own tests: 23 of 23 at 03, 96 of 96 at 09. With the fix taken out, 01's and 08's own tests go red. Behind the sealed rig `ea9fbd901`, in CI's fonts, on `f7863db3efda`: `submitAndFinishJourneys` exit 0, 63 checks; `findWorkJourneys` exit 0, 68 checks; no call reached outside.

**09 in dark, as asked:** main's new dark colours reach the waiting button. Measured in the page: 7.77:1 dark, 5.44:1 light, not faded.

**Not run by me:** `polish-screens` (the lane is running it), any browser check on `018b28b2705a` itself, the other patches' browser checks on this main, any full suite.

**Small:** the notes and ledger reasons of the approved three may still say they wait for the owner's yes, as 01's do. That is behind the decisions page, not ahead of it, so it stops nothing.

### 25 Dec 15:35 UTC: do they still go on main `bbd2fce5a9fd`? (apply only)

Whether each patch applies alone, and whether main already holds its lines. No ledger, order test, own test or browser job was run here. The lists of 24 Dec below hold on this main, with two changes:

- **ROW-368 now clashes in a test file too** (`tests/browser/showTheStep.mjs`), not by its record alone.
- **ROW-212 clashes in more ledger records.**

The same 18 apply unchanged. The label patch is in main. No other patch here is. A new cut of row 167 A, L or C is read against the green "Correct" for a right answer the student comes back to.

### 24 Dec 15:11 UTC: the cheap check on the firm base `0ebb70319` (tree `62ee00308b54`)

Each patch alone on the base: does it apply, the ledger against the base, the order test, the patch's own node tests. Not run: any suite, emulator set, browser job, or any chain of patches on this base. No earlier verdict changes, and the owner's yes is still needed wherever it was.

**The base itself.** Its order test passes, 14 of 14. Its own ledger check against main `0949942742b6` FAILS: one change has no box (`src/app/teacher/workspaceAssignmentActions.js` +658, the Classroom notice made a toastInfo) and three records in the same file are gone (+645, +658, +659). It does not touch the results below, which are measured against the base.

**Same sha256 applies; ledger 0; order test and own tests green (18):**

| Patch | sha256 | Tree on the base |
| --- | --- | --- |
| VERDICT-IN-SIGHT-ON-A-PHONE | `185975bf8859` | `5a469344632b` |
| bar2 | `e8004ab9cb40` | `f99cb30a932f` |
| ROW-168-ASSIGNMENTS-OPENS-ON-WORK | `cec584528d7d` | `da1ecd49fd58` |
| ROW-246-RADICAL-FACTORS | `ba2384362427` | `c71a39260416` |
| INTERVAL-KEEPS-BOTH-ENDS | `b56985893d5c` | `45098236c5ec` |
| ROW-235-PATH-COULD-NOT | `81375b6e1672` | `f7c30bc3056c` |
| ROW-55-DUE-TODAY-ONCE | `e4c29963408f` | `b889dcfe520e` |
| BLANK-POWER-RAISED | `1b405074d646` | `d21c6c99ba3e` |
| F57-TAB-WHILE-LOADING | `48d8d8abd227` | `8822ce3fe848` |
| HINT-LINES-AT-THE-LEFT | `af0b8277cd9b` | `826dd96270da` |
| HISTORY-NO-ANSWERS-YET | `72c1f0e9cbb2` | `2d73376de157` |
| PHONE-TASK-FRACTION | `da50cbf9746b` | `cae77cac264a` |
| ROW-109-LIVE-NOT-CORRECT | `713566990a65` | `0fc36487774c` |
| ROW-210-ROUND-NOT-DRAWN | `8890af027824` | `1a028a5fb959` |
| ROW-266-TEST-NOT-TAKEN | `74e09b6e5537` | `d911ba76cc6d` |
| t1 | `b5e6b8a6ec24` | `22c36b03a2b3` |
| open-on-older-safari.2 | `ee7f4fb78406` | `62332dadca76` |
| device-too-old-notice.2 | `2b702b345527` | `945268571c03` |

**New cut, ledger record only (the code goes on unchanged):**

| Patch | Record that clashes |
| --- | --- |
| Row 167 A (both forms), L and C; FOCUS-ON-ONE-BOX (both forms) | `src/QuestionEngine.jsx.json` |
| Bell Schedule | `src/components/teacher/ClassScheduleSettings.jsx.json` |
| ROW-368, ROW-180 (both forms) | `src/components/student/PathSessionPlayer.jsx.json` |
| PATH-MENU | `src/components/student/MyMathPathApp.jsx.json` |
| REWARDS-WAITING-BUTTON | `src/components/rewards/rewards.css.json` |
| WORDS-START-AT-THE-LEFT (both forms) | `StudentSecureExamDashboard.jsx.json`, `WeeklyPathGoalPanel.jsx.json` |
| GRADES-BOXES-APART | `src/components/student/StudentGradeCenter.jsx.json` |

**New cut, code as well:**

| Patch | What clashes |
| --- | --- |
| ROW-24 | `src/LiteralGrader.jsx`: the base now draws the formula box only when there is a formula, beside the heading this patch changes |
| ROW-23 | `closedQuestionEnter.js`, `submitAndFinish.test.mjs`, and the `QuestionEngine.jsx` record: the base removed the line next to the one this patch removes. Its journey file also sits on ROW-24 |
| ROW-212 | `weeklyPathChoice.js`: the base reworded a line beside the one this patch spells; four ledger records |
| FOUR-JOINED and the strip after it | `AssignmentReferenceSheet.jsx`: the base added one line to the Close button's style |
| Set one and set two, as joined files | they hold the patches above |

ROW-416 is cut to go after set one, so it waits for set one's new cut. Form 2, FILL-THE-WINDOW and POLISH-33 already owed new cuts.

**Already in the base:** the label patch, whole. The record of joined lists that went with it is not needed in its present form. No other patch here is in the base. ROW-23 looks close to the base's row 415 but is not the same: row 415 removed the "Next Question" card, ROW-23 removes the second Continue button on the finished-section card, which is still there.

**To read in the new cuts:** the base gives a right answer the student comes back to a green "Correct" in the same place as row 167's verdict. A, L and C were read before that existed, so their new cuts are to be read against it, not by record alone.

### Where this page stands, 2026-12-24, 15:00 UTC: stopped, waiting for the firm base

By the owner's priority list, no re-reading, new cut or long run is started here unless the lanes lead asks for it by name. **Cheap check on main `0949942742b6`** (its CI had not finished): every current patch applies with the same file; ledger 0, the order test and own platform tests green at every step.

| | Tree |
| --- | --- |
| row 167's three | `cf03248f743a` |
| set one on the joined label patch `47b4dea1de74`; row 167 on top | `b544057decb3`; `98c1c7548126` |
| ROW-416 on set one | `e9534b0875c3` |
| the four sheets, the strip, TEST-TOOLS | `76a3440805e8`, `e5e114fd69aa`, `a334aa9d9c13` |
| older Safari, its notice | `9f55bcb7ffdf`, `a92b365da942` |
| the bar patch; 167 L; C | `ecfdb881cb5f`; `4c76fa06ea2f`; `63b41dcf87d6` |

**Old view or new,** read in the code of `claude/preview-new-student-view`, not seen on a screen:

- **Old student view only,** because the new one has a Home, a list and Grades of its own: ROW-168, ROW-55, HINT-LINES, GRADES-BOXES-APART.
- **Both,** because the new view draws the same question inside its own frame: ROW-23, ROW-24, ROW-246, INTERVAL, FOCUS, BLANK-POWER, PHONE-TASK-FRACTION, F57, row 167 A, B, L, C, the bar patch, the sheets, the strip. How each looks in the new frame is not checked.
- **Both, older Safari and its notice:** the whole app.
- **One screen for both, no new one built yet:** My Math Path (ROW-235, ROW-368, ROW-416, PATH-MENU, most of ROW-212, WORDS, HISTORY), rewards (REWARDS), Live Challenge (ROW-109, ROW-180, ROW-210), secure Tests (TEST-TOOLS). ROW-266's file is read by the new Grades too.
- **Teacher views, both:** Bell Schedule.

**Open pull requests:** I found none of the 42 that fixes the same fault as a patch here. I compared file lists, and read the shared app files of #994, #986, #962, #960 and #950; the others that share a file I did not read. #994, #986, #962, #960, #950 and #947 touch files these patches also touch, so new cuts may be needed after they land.

### Every re-cut's ledger reasons compared, 2026-12-24, 13:40 UTC: none is wrong

**A gap in how I read re-cuts, now closed.** Until now I compared the code, tests and notes line by line, and ran the ledger and its order test, but I did not compare what each record SAYS. "Records only" was therefore more than I had checked. I have now compared all 28 re-cuts and joined files, old against new, by file, key, box and reason.

- **26 of 28:** the same entries, word for word. No row of main's is taken out or changed.
- **ROW-24 on the label patch:** one key is new, because its line moved into the label's box, as the lane said; the box and the reason are the same.
- **FOUR-JOINED:** four patches' records become one patch's, 11 in place of 24, with new reasons that cover all four. They say "waits for the owner's yes", which was true when it was cut, and claim nothing more.
- **Reasons that name an owner's decision:** none of the current patches names one by number. All say that the change needs, waits for or is for the owner's yes, or call it a fix (TEST-TOOLS). For patches approved since (set one, row 167's three, FOUR-JOINED) the reason is now behind the facts, not ahead of them.

From now on this comparison is part of every re-cut reading here.

### Every tree on main `8397800f19fe`, 2026-12-24, 13:25 UTC

Main moved by #988, 168 files, mostly server code; its CI has started. **Every current patch applies with the same file, no new cut is needed, and every verdict carries over.** Ledger 0 against the step before, the order test and each patch's own platform tests green at every step. No patch shares an app file with #988; ROW-212 shares one test file, `secureResultsWiring.test.mjs`, and it passes.

| In this order | Tree |
| --- | --- |
| 167 A `2f34fc6f…`, B, Bell Schedule `d73b96b07468…` | `4a4b4b7e1e24`, `54de8c9808de`, `a2c2f58eb581` |
| the label patch with its two lists joined, set one's nine | `8e40ce5139f4`, `fccefaa70166` (without ROW-235 `9c7a6f0e9a2d`) |
| then 167 A `69da9a6a…`, B, Bell Schedule | `bfe072b7d1a4`, `ecc0e918786b`, `2883b91b5522` |
| or, on the nine, ROW-416 | `7fbe327a8a46` |
| or, on the nine, set two's fourteen | `82445941d9da` |
| the bar patch alone | `de7e95d8f269` |
| 167 A then L `4dcfbd5cd9c4…`; 167 A then C | `3484eae6ef7f`; `261ca704f5ee` |
| the four sheets, the strip, TEST-TOOLS | `0eb59e94f0af`, `e09e2a9f29b1`, `0e25ffa03e20` |
| older Safari, its notice | `611e6fbb6433`, `8cb9cf87c96a` |

**Not run on this main:** a browser, the full suite, the emulator suites. Still waiting for a new cut: form 2, FILL-THE-WINDOW and POLISH-33.

### Student screens: the cuts for main `45f9341d7e24`, 2026-12-24, 12:50 UTC

Main is green. Files in `on-45f9341d/` at `61dc1cf8d`. **All are the patches I took: every code, test and note line is the same, ledger records only.** Ledger 0, the order test and their own platform tests green on each.

| Patch | Verdict |
| --- | --- |
| ROW-23 `a56d6a4004e5…`, ROW-55 `e4c29963408f…` | **TAKE carries over,** approved with set one |
| FOCUS-ON-ONE-BOX `0cb36922a47c…` on main; `99ffe364ad78…` after set one | **TAKE once the owner says yes,** each in its place |
| GRADES-BOXES-APART `2f63877cdf7b…` | **TAKE once the owner says yes** |

| Tree, built here from the parts | |
| --- | --- |
| set one, nine, on the joined label patch `94578a671e6b` | `48c376343227`; `SET-ONE-STACKED.patch` `6c4fb6feaf5b…` gives the same |
| the eight, without ROW-235 | `4c6b5ed644be` |
| ROW-416 on the nine | `7d7db34f0304` |
| the fourteen on the nine; on the eight | `15469b1d4837`; `f543f42b3be3`. `SET-TWO-STACKED.patch` `909b16d39bfc…` gives both, on set one only, not on main |
| the nine, then row 167's three | `9c7c14575475` |

**The two screens #954 changed, seen with everything on:** the nine, the fourteen and row 167's three, tree `141dd4ae305f`, at 1366 and 390, no page error.

- **A question closed after the last try:** on a phone the verdict and the student's own answer are in sight, with one Continue button. On a laptop the verdict stands behind the top bar, as on main today; 167 L or C is the held cure.
- **Grades with a TEAMS grade:** #954's words "MathMaster work only. The grade on your report card is your TEAMS grade, above." and the separate boxes stand together, nothing sideways.

**Browser on that tree, rig ea9fbd901, no alarm, all exit 0:** TEAMS grades 191, submit and finish 61, restored draft 171, Bell Schedule's seven, the closed verdict 142, feedback 154, raising a grade, the grade page on a phone 7, after the last miss 328, live challenge 46, My Math Path landmarks 25.

**Still owed by the lane:** the full suite on this main. All of it stays provisional on how the label patch lands.

### Row 167: Bell Schedule and L cut again for main `45f9341d7e24`, 2026-12-24, 12:00 UTC

| Patch | Tree | Verdict |
| --- | --- | --- |
| Bell Schedule `d73b96b07468…` | alone `a8631470c53d` | **The TAKE it had from the row 167 audit carries over,** and I found no fault. Approved (Q347) |
| L `4dcfbd5cd9c4…` | on A `d0510b4b103a` | **TAKE once the owner says yes,** carries over |
| A `2f34fc6f…`, B, Bell Schedule together | `4899edbb7a15` | the three approved ones |

Every changed line of code, tests and notes is the same as in the old cuts; only ledger records are joined. Ledger 0, the order test and their own platform tests green.

**On the screen, tree `4899edbb7a15`, rig ea9fbd901, no alarm:** the bell schedule check passed at all seven; the closed verdict 142; submit and finish 51; feedback 154.

**Bell Schedule with #954's new refusal,** classic view, at 390, at 360 with 200% text, and at 1366: a period with a start and no end is refused with "Not saved. Period 1 has no end time on A Day. Fix this, then save again." The words are whole, nothing runs sideways, and they go away once the time is filled in; Save then works.

**Not run by me on this main:** L in a browser, the new teacher view (the lane reports both views), the full suite, the emulator suites.

**The full suite is in,** as the lanes lead and the lane report, on `4899edbb7a15`: 23,011 run, 23,007 passed, 0 failed, 4 skipped. Two were skipped for missing history and then run, 77 of 77; two need an emulator.

### What applies on main `45f9341d7e24`, 2026-12-24, 11:30 UTC

Main moved by #954, 218 files; its CI is queued. **Six of the patches here stop applying, each in a ledger record only. The code, tests and notes of all six still go on.** Each needs one new cut, records only.

| Needs a new cut | The record |
| --- | --- |
| ROW-23-ONE-CONTINUE | `App.css`, `QuestionEngine.jsx` |
| ROW-55-DUE-TODAY-ONCE | `StudentDashboardView.jsx` |
| Bell Schedule `8c5e8caa…` | `ClassScheduleSettings.jsx` |
| 167 L `0c0d30b3…` | `QuestionEngine.jsx` |
| FOCUS-ON-ONE-BOX | `QuestionEngine.jsx` |
| GRADES-BOXES-APART | `StudentGradeCenter.jsx` |

So set one's stacked file stops too, and with it the forms cut to go on set one, ROW-416 among them, until set one is cut again.

| Applies with the same file | Tree |
| --- | --- |
| 167 A `2f34fc6f…`, B | `59b579567ab0`, `392375629f2c` |
| 167 A then C | `68052b211abe` |
| the label patch with its two lists joined | `94578a671e6b` |
| the bar patch alone | `06dee2eeba47` |
| the four sheets, the strip, TEST-TOOLS | `2369005195c0`, `ff2f3d52d09a`, `439d4d50d7ac` |
| older Safari, its notice | `d45ea7ad0874`, `3dcb8328c62b` |

Also unchanged: the seven other rows of set one, on the label patch, and the twelve others of set two, on main. For the patches in the table: ledger 0 against the step before, the order test and their own platform tests green. No browser run on this main.

**Where #954 changed the same screen, a look is owed on the new cut:** Bell Schedule (Save now refuses times that need fixing, and says so under the table); the closed question in `QuestionEngine.jsx` (167 A, L and C, ROW-23, FOCUS); a student's Grades (GRADES-BOXES-APART: new words when there is a TEAMS grade).

### Student screens, set two: six joined files and fourteen plain ones, 2026-12-24, 10:15 UTC

All fourteen wait for the owner. At `b80e8977e` on `claude/lane-polish-student-screens`; trees on main `96734c77e0d3`.

**The six joined files: TAKE, each only in its own place, once the owner says yes to that patch.** Every code, test and note line is that of the form I took; only a ledger record is joined. Ledger 0 and the order test green on each.

| Joined file | Goes on after | Tree |
| --- | --- | --- |
| ROW-180 `a3e5a2450d3b…` | set one | `1d2615b22252` |
| FOCUS-ON-ONE-BOX `4d1ed57e35f4…` | set one | `646f24e3fd99` |
| BLANK-POWER-RAISED `9cbee11dfac8…` | set one | `eea65bd749b6` |
| HINT-LINES `843ce8bcd24b…` | set one | `c5ff4cd95431` |
| ROW-210 `3cd342ec77f8…` | ROW-180 | `b68fa1f027c0` |
| WORDS-START-AT-THE-LEFT `4516768c5d5d…` | ROW-212 | `18acff0461b3` |

- **No other join is needed, whichever the owner picks.** I tried each of the fourteen on set one, and each after every other on main: only these meet. ROW-416 goes on set one with any of them.
- **The order is fixed for two pairs:** ROW-180 before ROW-210, and ROW-212 before WORDS. The other way round would need another cut.
- **All fourteen plain files** in `alone-on-df50a21a/` hold the same code, tests and notes as the forms I took. Their verdicts carry over: ROW-109, ROW-180, ROW-210, ROW-212, ROW-266, FOCUS, WORDS, F57, PHONE-TASK-FRACTION, GRADES-BOXES-APART, BLANK-POWER, HINT-LINES, HISTORY, REWARDS.
- **All fourteen on the nine,** built here from the files above: `1537431e1635`. Their own platform tests pass, with the order test.
- `SET-TWO-STACKED.patch` beside them is an older cut and does not apply on this main. Do not use it.

The lane reports the full suite on the fourteen with the nine, on `df50a21a8c9c`: 22,915 run, 0 failed, 2 skipped. Its twenty browser jobs are running.

### Every tree on main `96734c77e0d3`, 2026-12-24, 09:50 UTC

Main moved by #928, accessibility group 1, 44 files. **Every current patch applies with the same file; none shares a file with it; every verdict carries over.** Ledger 0 against the step before, and the order test green, at each.

| In this order | Tree |
| --- | --- |
| 167 A `2f34fc6f…`, B, Bell Schedule | `6540599af783`, `55a21775e102`, `8059a3aae4ce` |
| the label patch with its two lists joined, set one | `343eb741ad68`, `a84d2fe533e8` |
| then 167 A `69da9a6a…`, B, Bell Schedule | `539039f20756`, `ab8a75e32463`, `370a5bbf05a4` |
| or, on set one, ROW-416 | `7f8680f724c8` |
| ROW-109; ROW-212, each alone | `ecc7ba2efb7e`; `46f9373a6ecb` |
| the bar patch alone | `9bff609cbf6a` |
| 167 A then L; 167 A then C | `e7ed2148cedd`; `5b728a6a3d12` |
| the four sheets, the strip, TEST-TOOLS | `3fdac78a79f2`, `d70dbddf798d`, `41922f37e85c` |
| older Safari, its notice | `a0a793697ca2`, `791d61002792` |

Still waiting for a new cut: form 2, and the older ones named below. Run on these trees: the patches' own platform test files only.

### Student screens: ROW-109 and ROW-212 cut again, and ROW-416, 2026-12-24, 09:15 UTC

None has the owner's answer yet. Main `df50a21a8c9c`, which is green. Every browser run here: rig ea9fbd901, no alarm.

| Patch | Tree | Verdict |
| --- | --- | --- |
| ROW-109-LIVE-NOT-CORRECT `713566990a65…` | `402c4a37735e` | **TAKE once the owner says yes.** Line for line the form I took |
| ROW-212-PRACTICE-SPELLING `4f3ae57e3adf…` | `7de8dbd44521` | **TAKE once the owner says yes.** The same words; only ledger records and one line's place differ |
| ROW-416-PATH-TABS-ONE-ROW `01e38a1fd358…` | `9a08c198aa48`, on set one | **TAKE once the owner says yes** |

Ledger 0, the order test and lint pass on each.

**ROW-109 and ROW-212,** together on `b4281bf40a05`: Live Challenge by keyboard 44, the topic browser 22, after the last miss 328, Path progress 12, all exit 0; 778 platform test files, 9,328 of 9,330, 0 failed, 2 skipped. The old words put back: each red in its browser check. First load by content: ROW-109 0; ROW-212 +1 byte on student and teacher Home. "Practise" stays in Recovery's sentences, one line the server also uses, and most teacher screens, as the patch's note says.

**ROW-416,** a phone's five Path tabs, measured before and after:

| Width, text | Rows of tabs before, after | The week starts |
| --- | --- | --- |
| 390 and 360 | 2, 1 | 66 px higher |
| 390 at 200% | 2, 1 | 66 px higher |
| 320 | 3, 2 | 74 px higher |
| 195, a 390 phone zoomed to 200% | 5, 3 | 134 px higher |
| 641 and 768 | 1, 1, the names in full | 14 px higher |
| 1366 | 1, 1, the names in full | no change |
| a teacher's read-only page, 390 and 360, classic view | 3, 2 | 74 px higher |

- **To a screen reader** the five names are whole at 390: Path, Mastery Overview, My Progress, CCMR, Practice History. Each short word is part of its whole name, so speaking the word still finds the tab.
- **Keyboard:** the ring round a tab is whole, though the tabs now touch. Nothing is cut or runs off the side at any size; every tab is 44 px tall.
- **Checks:** its own, `myMathPathLandmarks`, 43; the teacher's student page 50; 579 nearby platform tests of 579. My fault, hiding the rest of each name from everyone: red on all three names.
- **Not looked at by me:** the new teacher view. First load is +0 as the lane reports.

**Main's own, seen on the way, not these patches':** the tabs' words do not grow when a student makes the text larger; and nothing tells a screen reader which tab is open, only its colour and underline do (`MyMathPathApp.jsx`).

**Owner's questions, with the lanes lead:** the ones for ROW-109 and ROW-212 are as before. For ROW-416: "On a phone, may My Math Path's tabs be one row with shorter names, Path, Mastery, Progress, CCMR, History, so the week starts higher up?"

**Set one on this main,** as the lane reports, tree `f5ed22fc5e45`, which I confirmed: platform suite 22,910 run, 0 failed, 2 skipped; 10 of 10 browser jobs on the old rig. Still provisional on how the label patch lands.

### Every tree on main `df50a21a8c9c`, 2026-12-24, 06:05 UTC

Main moved by nine merges, 539 files; its own CI has only started. The ledger is 0 against the step before at each, and the ledger's order test passes at each.

**New since the last table: two no longer apply and need one new cut each.**

- **Form 2, TEST-ONE-TOOL-FOR-LARGE-TEXT-AFTER-SHEETS `520a9775…`:** the ledger record of `GraphingCalculatorPanel.jsx`. Main changed that file too (#969, Escape), so its secure run is owed on the new cut.
- **ROW-109 `afe9c8e4…`:** the ledger record of `LiveChallengeStudent.jsx`, which main changed too (#956). Not yet put to the owner.

The older cuts that stopped before still stop.

| Applies with the same file, in this order | Tree |
| --- | --- |
| 167 A `2f34fc6f…`, B, Bell Schedule | `3901e7973c45`, `9aefa0d297a9`, `27344c6b10ff` |
| the label patch with its two lists joined, set one | `c4b25173d4aa`, `f5ed22fc5e45` |
| then 167 A `69da9a6a…`, B, Bell Schedule | `f1d87ee5631c`, `7e67b666caf7`, `c6095c3ab697` |
| the bar patch alone | `d11a7f5f811d` |
| 167 A then L; 167 A then C | `2e5097305981`; `98ed101bcc56` |
| the four sheets, the strip, TEST-TOOLS | `4331df03015b`, `2ce96a023480`, `c6839f7e9d54` |
| older Safari, its notice | `9860c80c5386`, `645155fdade1` |

**Meeting a merged change in the same file:** ROW-23, in a test file only (`submitAndFinish.test.mjs`). No other.

**All together on this main, tree `431968efad89`,** finished 07:00 UTC: set one, row 167 on it, the four sheets, the strip, TEST-TOOLS, older Safari and its notice. No failure of theirs.

- **Browser, sixteen checks, all exit 0, old rig, no alarm in any log:** submit and finish 59, finding the work 72, the label 16, Bell Schedule's seven, the calculator's keypad 96, restored draft 164, My Math Path landmarks 25, the closed verdict 142, the sheet's room 58, the strip 53, live challenge by keyboard 42, a Path session's end 14, Radical Workshop 188, show the step 153, student Home, spoken mathematics. The counts for restored draft and live challenge are lower than in older entries because F57, ROW-109 and ROW-180 are not on this tree.
- **Platform, 1,581 files:** 16,801 run, 16,799 passed, 0 failed, 2 skipped. I also ran seven sample files under `tests/platform/fixtures/` by mistake; they hold tests that fail on purpose, and the repository's own command leaves them out. This is not the full suite.
- **Older Safari again:** the real old JavaScriptCore reads 701 of 701 built files; 5,068,440 calls, 0 differences.
- **Not run:** the full suite, the emulator suites, first load, CI.

**What the student screens lane reports for set one** (its page at `718163026`; trees confirmed here): on `60a4f37aa616`, 38 of 38 emulator suites, 19 of 19 browser jobs, both teacher views without a difference. On `498674247c56`, the platform suite 22,562 run, 22,559 passed, 1 failed, 2 skipped; the one was its own leftover log file, and that quarter rerun is 5,671 of 5,671. First load -100 bytes on student and teacher Home. It is still provisional on how the label patch lands.

### Every tree on main `60a4f37aa616`, 2026-12-24, 02:55 UTC

Main moved by 54 files: deletion leftovers, and the calculator closes on Escape. **Every current patch applies with the same file, none shares a file with the move, and every verdict carries over.** The ledger is 0 against the step before at each. The older cuts that stopped at `498674247c56` still stop.

| On main, in this order | Tree |
| --- | --- |
| 167 A `2f34fc6f…`, B, Bell Schedule | `3dd98db1d2c5`, `a5e0a48b9611`, `b9353954a176` |
| the label patch with its two lists joined, set one | `854f8e30ed30`, `4d09c8b56c4c` |
| then 167 A `69da9a6a…`, B, Bell Schedule | `5ebc6844938b`, `f213df5e945f`, `e9d38735d7f7` |
| the bar patch alone | `2fb8b279fbca` |
| 167 A then L; 167 A then C | `cbf1ceec4a6a`; `62dfe6b16a96` |
| the four sheets, the strip, TEST-TOOLS, form 2 | `c8c2aef00f17`, `f3a26b305159`, `37c59f45385d`, `fdd7580dd5d7` |
| older Safari, its notice | `e63151d82af4`, `dd63498d839d` |

**The ledger's own test,** `switchLedger.test.mjs`, which also checks the order of the entries: 14 of 14 on plain main and on the steps in the table, second forms included, and with the one-pull-request ledger file on (`ed3a18fd03a7`). Two entries swapped on purpose turn it red. From now on I run it on every second form.

**The sheets beside the changed calculator,** on `f3a26b305159`: the sheet's room 58, the strip 53, the calculator's keypad 96, all exit 0; 49 platform test files 448 of 448. With both open, one Escape closes the calculator and leaves the sheet, and so does an Escape pressed at once after opening it: two calculators at three sizes, on the made-up page, not in a secure Test.

### Student screens, set one on main `498674247c56`, 2026-12-24, 02:35 UTC

Nine rows the owner approved, on the polish fixes lane's label patch with its two lists joined (`32f8985554d1`). `SET-ONE-STACKED.patch` `5e4c7c4c6870…`, tree `344495a4528b`; the same tree one by one. Without ROW-235: `d33be8746756`.

| Patch | Verdict |
| --- | --- |
| ROW-24-YOUR-ANSWER-AFTER-414 `9a4e192bd170…` | **TAKE.** The same words and tests; its line now stands in the label patch's box |
| ROW-23-ONE-CONTINUE `de313d828628…` | **TAKE.** Ledger record only |
| PATH-MENU-AT-THE-LEFT `3517b32ef530…` | **TAKE.** Ledger record only |
| LEDGER-IF-ONE-PULL-REQUEST `d79205c16b12…` | **TAKE,** only if the label patch and set one go in one pull request. With it the ledger is 0 against main |
| the other six, hashes unchanged | TAKE stands. ROW-235 is held by its lane for one sentence |

- **Seen by me,** six sizes and text at 200%: "Your answer" over the box, "Type your answer" in it, "y =" beside it on a laptop and above it on a phone; nothing pushes the page sideways. At 200% on a 390 wide phone the hint loses its last letter; main's hint is longer.
- **Browser, all exit 0:** My Math Path landmarks 25, which the lane had not yet run here; the label 16; submit and finish 59; finding the work 72; a Path session's end 14; Radical Workshop 188; show the step 153; student Home; spoken mathematics.
- **718 platform test files near these patches:** 7,214 of 7,214, 0 skipped. Lint 0.
- **Two faults planted in ROW-24's cut,** the old hint and the old heading: each red at both sizes, on its own line only.
- **Not run by me:** the full suite, the emulator suites, first load on this main, and either teacher view. The lane owes these before READY. The trees hold only if the integrator joins the two lists the same way.

**Main's own, not these patches':** an equation question with no formula shows an empty grey box over the answer (`src/LiteralGrader.jsx`, the formula's card is drawn whether or not there is one). Seen on a made-up lesson; whether a real lesson has such a question I have not checked.

### The student screens lane's browser list for the 26, 2026-12-24, 01:55 UTC: no red that is theirs

As the lane reports, `last-full-pass.md` at `c30b0a7c0`: 82 of 82 jobs ran, each with its main and tree, on trees I confirmed. 77 exit 0, 5 exit 1. I counted the table: 28 on `7ce89961f5ce`, the ones I cleared, and 54 on `5083a3cd6aac`.

- **`teams-family-emails`:** I ran this job on plain main `5083a3cd6aac` myself: red the same way, by the rig's false alarm, and it passes with the alarm's new form.
- **The four `forced-colours` jobs:** one planted case, which the runner lane saw red on main alone too. That is its report; I have not run it. Only CI, with its older Chromium, can clear these four.

**What this proves:** the 26 together, on two older mains. That is not what lands. Three are withdrawn, LABEL-BY-ITS-BOX, TIED-MEDAL and SHARES-ADD-TO-100, so my TAKE on them is of no use now. Set one, nine approved rows on `498674247c56`, needs its own suite and its short list of jobs.

### Row 167's tree, run here, 2026-12-24, 01:40 UTC: no failure

A `2f34fc6f…`, B and Bell Schedule on main `498674247c56`, tree `193c4b3c4707`:

- **498 platform test files near what they change:** 4,909 of 4,909, 0 skipped. This is not the full suite; the lane's, on this exact tree, is still owed.
- **Browser,** CI's text fonts and the math fonts, all exit 0: the closed verdict 142 of 142, dark 8.89 to 1 and readable; Bell Schedule at its seven sizes and themes; submit and finish 51 (61 before, with the student patches on, which add five checks at each of two sizes); main's new calculator keypad check 96; feedback 154.
- **Which view:** I saw Bell Schedule in the classic teacher view only. In the new view, as the lane reports: the same fault on main, cured by the patch, but the time boxes are 37 pixels high there, not 44, because that view's own style rule is stronger. It reports the lead's ruling: leave it, no new cut.

### What the owner's yes now covers, 2026-12-24, 01:30 UTC

Read on the decisions page (Q347, Q356), `claude/district-platform-phase2` at `3ae908d2b`. A yes lets a patch merge once its checks are clean and its TAKE stands. It is not a release.

- **Covered:** the assignment sheet on a small phone (rows 411, 495, 496) **with ASSIGNMENT-SHEET-FORMULAS-FIT**, so FOUR-JOINED `3294c5909dba…` as a whole; ROW-23, ROW-24 and ROW-235's sentences; the verdict kept in sight on a phone, in narrow windows too (row 476).
- **Not covered, so still "once the owner says yes":** the strip; row 408, older Safari, and its notice; the bar patch; 167 L and C.
- **Corrected 01:30 UTC:** I first wrote that FORMULAS-FIT had no yes. It has: the eight-groups page of Q347 says rows 411 and 495 go in with "a fix that keeps formulas inside their cards". My condition, the three sheets only together with it, is met by FOUR-JOINED.

### Second forms on main `498674247c56`, 2026-12-24, 01:25 UTC

**Row 408, older Safari,** at `bd9423b3e` on `claude/lane-safari-firefox-walk`:

| Patch | Tree, ledger | Verdict |
| --- | --- | --- |
| `open-on-older-safari.patch` `ee7f4fb78406…` | `66f27f737e51`, 0 | the app's files are the ones I read; one test line more, for "sticky", red when that is broken. **Read right, checks owed,** as below |
| `device-too-old-notice.patch` `2b702b345527…` | `4e2dc712ea52`, 0 with both | my three lines as written, and a test for them: red with the lines out, and with the `Object.hasOwn` condition out. **TAKE once the owner has written its words and a reader other than me has read those three lines** |

Done again on this main in the real old JavaScriptCore: all 697 built files are read; no look-behind left as a literal; 5,068,440 calls, 0 differences. Both test files 16 of 16. First load by content +114 on student and teacher Home. The lead's trees for the first forms, `2794564aedc8` and `efabb50eb4f6`, are confirmed; my change applies on the second, `ee3f11549493`. The full suite and the browser jobs are still owed.

The seven walk steps that fail on plain main too: the lane says its walk needs one fixed demo-school checkout, which I did not use. That fits; neither of us has proved it.

**Student screens, set one, and row 167 on top.** Rebuilt here from the parts, one by one and stacked:

| Step | Tree | Ledger against the step before |
| --- | --- | --- |
| LABEL-BESIDE-ITS-BOX `7cef6ad5f5bb`, with the lane's two joined lists | `32f8985554d1` | |
| set one, `5e4c7c4c6870…` | `344495a4528b` | 0 |
| 167 A `69da9a6ad96c…`, B, Bell Schedule | `d627fc2d9c7c` | 0 |

- **167 A after ROW-23, `69da9a6ad96c…`:** every changed line is that of `2f34fc6f…`. TAKE carries over.
- **ROW-23 `de313d828628…` and PATH-MENU `3517b32ef530…`:** only ledger records moved. TAKE carries over.
- **ROW-24 `9a4e192bd170…`, on the label patch:** the same words, the line now inside the label's box. By reading the same; its own browser check on this cut is still owed.
- **The other order clashes:** with row 167 landed first, set one stops at one ledger record, `QuestionEngine.jsx.json`. So set one first, or one more cut.
- LABEL-BESIDE-ITS-BOX is another lane's; I have not audited it. Set one's trees hold only if the integrator joins the two lists the same way.

### Main `498674247c56`, 2026-12-24, 01:30 UTC: what still applies

Main moved by three merges, 245 files. **None of the patches on this page is on main yet.**

- **167 A, second form `2f34fc6f6ddb…`: the same patch, TAKE carries over.** Every added and removed line is that of `2c66b6dc…`; only its place in main's own ledger record differs. A `ec5ec817755a`; with B `185975bf…` `527efcf34b0e`; with Bell Schedule `8c5e8caa…` `193c4b3c4707`. Ledger 0, lint 0, first load 0 / 0 / 0 by content against this main. Bell Schedule was audited by another audit, not by me.
- **167 L `0c0d30b3…` and C `f93cea25…`,** cut again: line for line the forms I read. Over A: `6bc4b72a2c5d` and `c819665a5c2e`.
- **No longer apply, and need one new cut each:**

| Patch | Where it clashes |
| --- | --- |
| ALL-26-STACKED `65a9933c…` | five new or changed ledger records, and `WeeklyPathGoalPanel.jsx` itself |
| ROW-212 | three ledger records, and `WeeklyPathGoalPanel.jsx` itself |
| WORDS-START-AT-THE-LEFT, ROW-23, FOCUS-ON-ONE-BOX, PATH-MENU, 167 B2 | ledger records only |

- **Everything else standing applies with the same file,** the bar patch, the three sheets and FOUR-JOINED among them. FILL-THE-WINDOW and POLISH-33 still need their cuts.

### Row 408, the app on Safari before 16.4, 2026-12-24, 01:20 UTC

Read at `71266e6b0` on `claude/lane-safari-firefox-walk`, base main `5083a3cd6aac`. Both files, hashes and trees as the lane states: tree `6bd5a373c28e`, then `cdfa6df8b503`. Ledger 0, lint 0.

| Patch | Verdict |
| --- | --- |
| `open-on-older-safari.patch`, `a0bbac88b485…` | **Read right, checks owed.** TAKE once the owner says yes AND the full suite and CI's browser jobs have passed on it. I found no fault. |
| `device-too-old-notice.patch`, `597c52a94c0c…` | **TAKE WITH CHANGE**, once the owner has written its words: [ll-audit-old-safari-notice-change.patch](ll-audit-old-safari-notice-change.patch), sha256 `a853c102dd9e…`, on top of both. |

**What a person on such a device sees.** Chromium made to copy it, real server functions on the emulators:

| Device | Today | With the cure | With the notice too |
| --- | --- | --- | --- |
| Safari 15.4 to 16.3 | Sign-in looks normal and accepts them. Then "Something went wrong on this screen. Reloading usually fixes this…". Reloading does not. Students and teachers alike | The app opens; student and teacher sign-in steps work | the same |
| Safari before 15.4 | Should fail as well; not tried on main | Sign-in shows, and the app then lacks other things | The notice in place of sign-in, no box to type in |
| Today's browsers | as now | as now; the stand-in is not asked for | as now |

**The change to the notice, and why.** If an old iPad that the cure can serve only fails to DOWNLOAD the stand-in, on weak Wi-Fi, the notice tells it "this device is too old", with nothing to press. I blocked that one file and saw it. With my three lines it gets sign-in and then the app's own "Reload", which is right; a device before 15.4 still gets the notice. The notice's test stays 7 of 7, so the lane must add a case for this.

**A real engine, not only a copy.** The lane had only Chromium pretending. An old release of the Bun program (0.1.7) carries JavaScriptCore, the engine inside Safari, from before it learned look-behind: it refuses one with Safari's own kind of message. It is that engine on Linux, not Safari and not an iPad. In it:

- **Today's build:** 25 of 693 script files are refused, "invalid group specifier name". **With the cure:** 0 of 693.
- **The stand-in gives the same answers as a browser's own look-behind.** 171 patterns, over 2,280 texts, in 13 ways of use: 5,068,440 calls, 0 differences, against both Node's engine and the new JavaScriptCore. A fault planted in the stand-in gives 53,644 differing rows, so the comparison can see one.
- **The patterns are every one in the BUILT files,** packages included, not only in the source. The lane's test missed none. Those put together while the app runs, 24 places, were tried with made-up values.

**What the build setting changes for today's browsers.** I compared both builds with look-behinds written the same way. The page's scripts and the styles are otherwise identical. The editor's background worker keeps 17 unused patterns, 1.3 kB. First load by content on this main: sign-in 0, student and teacher Home +114 bytes (the lane's +93 is from an older main). `index.html`: +108 bytes, +343 with the notice.

**Beyond look-behind.** I also took away what else Safari gained after 15.4, some 40 built-ins, and walked the demo school, 59 steps at 1024 by 768. 51 pass. Seven fail in the same place on plain main in today's Chromium, so they are the walk's, and show nothing either way: assign to the end, preview as a student, the balance board, a student's work, inspect an answer, and both prints. The eighth is the walk's own script using something I had removed. All 29 tool steps pass.

**Faults planted in the lane's tests:** 10; 9 red, one of them by never ending. Not seen: the stand-in ignoring the "sticky" setting. The app uses no such pattern today, and my own comparison covers it. Worth one line in the test. The notice's file and the 32 test files that name `index.html` or `vite.config`: 313 of 313.

**Only a real old iPad can answer:** whether the app is quick enough there; layout, since Safari 15 lacks container queries and `color-mix`; the math keyboard by touch; and Google sign-in. One consequence for secure Tests on those iPads: detail with the owner.

**Questions for the owner**

1. "Today people on an iPad older than iPadOS 16.4 can sign in and then only see an error. We can make the app open for iPadOS 15.4 and later. It adds about 220 bytes to the first page for everyone. Do you want these iPads supported?"
2. "What should MathMaster say to someone whose device is still too old?"

**Not run:** the full platform suite, CI's 48 browser jobs, the emulator and rules suites, Safari, any real device.

### The shared rig's alarm, two cuts, 2026-12-23: first TAKE WITH CHANGES, second TAKE

| Cut | sha256, commit | Verdict |
| --- | --- | --- |
| first | `f1e9af90…`, `4521b7338` | TAKE WITH CHANGES: it stayed quiet where the rig before it rang, and it did not cure the job it was written for, `teams-family-emails` |
| second | `018e55204241…`, `53bfe70de` | TAKE: the first with my change to `block.mjs`, byte for byte, and more proofs |

- **Tried:** 36 cases and a race, each in a sealed network, Chromium. The second cut's proofs: 27 of 27 here, and red when parts of the change were taken out. `teams-family-emails` passes with it.
- **I wrote part of the change,** so audit three read the final form as well.
- **In use since:** rig `ea9fbd901` holds all of my change, compared line by line, and more.
- **Not run by me:** Firefox, Safari, any other CI job with it on.

Detail with the lanes lead by message.

### The assignment's formula sheet and the strip: verdicts, 2026-12-23, 17:25 UTC

The lane's full suite is in, on the exact tree I confirmed, `5327278cb4ca` (main `c31cb695c453`, the landing order, the four sheets, the strip). As the lane reports, not run by me: platform 22,488 of 22,490, 0 failed, 2 skipped; `tests/tools` 2,031 of 2,031; 21 of 21 plain steps. With my own reading and measuring at 16:35 UTC, below:

| Patch | Verdict | Question for the owner |
| --- | --- | --- |
| ASSIGNMENT-SHEET-FORMULAS-FIT, `9722ae5fed55…`, landing as ASSIGNMENT-SHEET-FOUR-JOINED, `3294c5909dba…` | **TAKE, once the owner says yes** | When a student has made the text larger and a formula no longer fits its card, may it be drawn a little smaller so all of it can be read? At ordinary text nothing changes. |
| The strip, `8543a60dc9f3…`, landing as `c4eeaecd69c3…` | **TAKE, once the owner says yes** | On most iPhones and small Androids, may the reference sheet be a strip that shows one formula at a time, with arrows, so the question stays in sight? |

- **What the strip costs:** no two formulas side by side, no group headings, and at 200% text a formula can be as small as 18 pixels.
- **How they land:** the three sheet patches only together with FORMULAS-FIT, so as FOUR-JOINED. The strip after that, as a step of its own; in one pull request with them the ledger fails. The four stand without the strip. If the owner refuses it, form 2 needs one more cut.
- **On the newest main, `6cfea1a5890e`:** the four `dd941e705a38`, the strip `ac53e1a10fe1`, as the lane states too. That move changed no page file.
- **Still owed:** CI's browser jobs, running at the lane with no result yet. **Not run by me or reported:** the emulator and rules suites, Firefox, Safari, a real phone.

### The squeeze lane's files for landing, confirmed 2026-12-23, 16:55 UTC, on main `c31cb695c453` after L (`ff999f3812c1`)

| Step | File, sha256 | Tree | Ledger on the step |
| --- | --- | --- | --- |
| 1 | ASSIGNMENT-SHEET-FOUR-JOINED `3294c5909dbacb13854c0b22dbb0bce877ac5a236d61a1e6815a6c6628eaa2be` | `a1cb9750debb` | 0, and 0 against main |
| 2 | the strip after it `c4eeaecd69c3f783470fd2223a2ab1b8918d2dc84ae6b74613fa5a55b743b4a6`, if the owner chooses it | `5327278cb4ca` | 0 |
| 3 | TEST-TOOLS-ROOM-REMEASURED `b5e6b8a6…`, unchanged | `19e18dc07b04` | 0 |
| 4 | TEST-ONE-TOOL-FOR-LARGE-TEXT-AFTER-SHEETS `520a9775818a812e5603a7e7d8a287e1a286bc8a0584107c3eb3097b1a3519d4` | `ff3e3867ccae` | 0 |
| 5 | TEST-SCRATCHPAD-KEEPS-DRAWING-AFTER-SHEETS `0f75028bf9d4ece774cdbbc9dc3c2a1dc14702bc7427187fe3e0b7bf8c21176f` | `a9e769c7b3e3` | 0 |

- **1 and 2** differ from the files I read in one ledger record only. Step 1 cures the ledger trap: the three sheet patches and FORMULAS-FIT can now land as one pull request.
- **4 and 5:** every changed line under `src/` is the same as in form 2, `ba0cc3d8…`, and in the scratchpad patch, `3b2dc93e…`. They leave out test-page lines that an earlier step adds word for word. Step 4 also redoes one ledger record and carries the agreed edit to a check. **I have compared the scratchpad patch, not audited it.**
- **The edit in step 4,** `tests/browser/secureExamToolRoom.mjs`: it reads the strip's list where the sheet is a strip, the panel elsewhere. The size, 700 by 700, and what is expected stay. Broken three ways, red each time only where it should be: the strip forgets its place; the docked sheet forgets its place; the panel read in place of the list.
- **Its whole run here:** 356 passed, 2 missed. The two, 1366 by 768 and 1366 by 633 at 100%, never ran: this container's browser will not resize a window in full screen, a known limit of the rig. With the rig's still-window setting, which is not CI's condition: 380 of 380. Form 2's TAKE carries over, once the owner says yes.
- If the owner refuses the strip, step 4 needs one more cut.

**Platform tests near FORMULAS-FIT and the strip,** 317 files, on `dc8f618d28a3`: 3,229 of 3,229. Their verdict words still wait for the lane's full suite on `5327278cb4ca`.

### Every tree on main `5083a3cd6aac`, 2026-12-23, 19:40 UTC

Main moved: a teacher sees only their own classes (#901). App.jsx, TeacherHome, the teacher workspace and its controls, one shared server file, ledger records, the test school. **No patch of this page shares a file or a ledger record with it. Every standing patch applies with the same file, and every verdict carries over,** except FILL-THE-WINDOW and POLISH-33, as before.

| Step | Tree | Step | Tree |
| --- | --- | --- | --- |
| the 26, `65a9933c…` | `31a7c19c3bce` | the four sheets, `3294c590…` | `c00cac3c7c9e` |
| 167 A, `bdccc315…` | `35a9ffb5bfd7` | the strip, `c4eeaecd…` | `f65920f80845` |
| 167 B, `185975bf…` | `61ac553afdce` | TEST-TOOLS-ROOM-REMEASURED, `b5e6b8a6…` | `d66c883bd2a1` |
| the bar patch, `039301c2…` | `f16203369bb7` | form 2 after the sheets, `520a9775…` | `7045563f75b9` |
| 167 L, `b51a6fc9…` | `494627bb618f` | | |

The ledger is 0 against the step before at each; against main, 0 up to the four sheets and 1 from the strip on, as before. The two platform test files main changed, with all of them applied: 15 of 15. **Not run on this main:** the rest of the platform suite, the emulator and rules suites, CI.

**In the browser on tree `f65920f80845`,** the order through the strip on this main, 19:55 UTC, the cured rig, CI's text fonts and the math fonts. All exit 0:

- Main's new `colleagueClassJourneys.mjs`: C1 to C12 passed, and the same on main alone.
- My own checks, the same counts as before: the bar 12 of 12; the last-try line 35 of 35 at the three laptop sizes and 820x1180, 4 of 4 at both phones; submit and finish 61; restored draft 171; live challenge by keyboard 46; the reference strip 53. This is not CI's whole browser list.

**First load:** main's own grew with this move, by the runner lane's build: sign-in +24 bytes, student home +653, teacher home +970. The figures on this page are what each patch adds to the main named beside it, not totals on this one.

### Every tree on main `7ce89961f5ce`, 2026-12-23, 19:20 UTC

Main moved: step credit is now for progress toward the answer. Three step-algebra screens, two marking files, their ledger records and notes, six test files. **No patch shares a file or a ledger record with it. Every standing patch applies with the same file, and every verdict carries over,** except FILL-THE-WINDOW and POLISH-33, as before.

| Step | Tree | Step | Tree |
| --- | --- | --- | --- |
| the 26, `65a9933c…` | `cc74c092faba` | the four sheets, `3294c590…` | `082ceaef5895` |
| 167 A, `bdccc315…` | `da3d6c18a6ac` | the strip, `c4eeaecd…` | `1d73a31df128` |
| 167 B, `185975bf…` | `4eded399d4f1` | TEST-TOOLS-ROOM-REMEASURED, `b5e6b8a6…` | `ae9b51d44d18` |
| the bar patch, `039301c2…` | `10a4d60df6d2` | form 2 after the sheets, `520a9775…` | `18dd15745616` |
| 167 L, `b51a6fc9…` | `191d9e97daca` | | |

The ledger is 0 against the step before at each; against main, 0 up to the four sheets and 1 from the strip on, as before. The six test files main changed, with all of them applied: 126 of 126. **Not run on this main:** the rest of the platform suite, a build, the emulator and rules suites, CI.

**In the browser on tree `1d73a31df128`,** the order through the strip on this main, 19:34 UTC, the cured rig, CI's text fonts and the math fonts. All exit 0, the same counts as on the two mains before: the bar 12 of 12; the last-try line 35 of 35 at the three laptop sizes and 820x1180, 4 of 4 at both phones; submit and finish 61; restored draft 171; live challenge by keyboard 46; the reference strip 53. All six kinds of job were run, because a search of their helpers could not clear any of them. These are my own checks, not CI's whole browser list.

### Every tree on main `716113f5d045`, 2026-12-23, 18:25 UTC

Main moved by two marking files (odd root powers), their ledger records and note, and one new test. No patch touches them. **Every standing patch applies with the same file, and every verdict carries over,** except FILL-THE-WINDOW and POLISH-33, as before.

| Step | Tree | Step | Tree |
| --- | --- | --- | --- |
| the 26, `65a9933c…` | `f46272cc1fdf` | the four sheets, `3294c590…` | `eb464987df64` |
| 167 A, `bdccc315…` | `9464317acfc0` | the strip, `c4eeaecd…` | `3e9343563d63` |
| 167 B, `185975bf…` | `f43506dc5741` | TEST-TOOLS-ROOM-REMEASURED, `b5e6b8a6…` | `8f74735f4f4c` |
| the bar patch, `039301c2…` | `808b1e319688` | form 2 after the sheets, `520a9775…` | `229992404229` |
| 167 L, `b51a6fc9…` | `74b60151db11` | | |

The ledger is 0 against the step before at each. Against main it is 0 up to the four sheets and 1 from the strip on, so the strip still lands as its own step. The new test with all of them applied: 8 of 8.

**Both mains built, commit and time held still:** 784 files each. Two differ in content, `editorPreflightWorker` and `stepAlgebraEquationVerdict`; first load by content 0 / 0 / 0. **Not run on this main:** the rest of the platform suite, the emulator and rules suites, CI.

**In the browser on tree `3e9343563d63`,** the order through the strip on this main, 18:38 UTC, on the rig with its cure (`5b720c821`), in CI's text fonts and with the math fonts. All exit 0: the bar 12 of 12; the last-try line 35 of 35 at 1024x768, 1366x768, 1366x633 and 820x1180, 4 of 4 at 390x844 and 360x740; submit and finish 61; restored draft 171; live challenge by keyboard 46; the reference strip 53. The same counts as on `c31cb695c453`. These are my own checks, not CI's whole browser list.

### Every tree on main `6cfea1a5890e`, 2026-12-23, 17:20 UTC

Main moved by six files: Delete now counts the work of students who moved. One server file, its ledger record and note, and three tests. No patch touches any of them, and no page file changed, so the browser results below still hold. **Every standing patch applies with the same file, and every verdict carries over,** except FILL-THE-WINDOW and POLISH-33, which still need new cuts.

**The student screens lane's tree is confirmed:** ALL-26-STACKED `65a9933c70c3` gives `2e756e409ab7`. The 26 one by one, records joined by meaning, give the same product files and the same records.

| Step | Tree | Ledger against the step before | Ledger against main |
| --- | --- | --- | --- |
| the 26, `65a9933c…` | `2e756e409ab7` | 0 | 0 |
| 167 A, `bdccc315…` | `18657a99ec5e` | 0 | 0 |
| 167 B, `185975bf…` | `c7d284c25394` | 0 | 0 |
| the bar patch, `039301c2…` | `b22e849d9d10` | 0 | 0 |
| 167 L, `b51a6fc9…` | `715d8ecfe52f` | 0 | 0 |
| ASSIGNMENT-SHEET-FOUR-JOINED, `3294c590…` | `dd941e705a38` | 0 | 0 |
| the strip after it, `c4eeaecd…`, if the owner chooses it | `ac53e1a10fe1` | 0 | **1** |
| TEST-TOOLS-ROOM-REMEASURED, `b5e6b8a6…` | `4ad3936fc460` | 0 | 1 |
| form 2 after the sheets, `520a9775…` | `96fffb9c168e` | 0 | 1 |

**The strip must land as a step of its own.** Its records are written against the four sheets, so in one pull request with them the ledger fails: 8 hunks with no box, 22 records gone. The last two rows say 1 only because the strip is under them.

The three tests main changed: 29 of 29 with everything above applied. **Not run on this main:** the rest of the platform suite, a browser, the emulator and rules suites, CI. FORMULAS-FIT and the strip still wait for the lane's full suite before a verdict word.

### Every tree on main `c31cb695c453`, 2026-12-23, 16:40 UTC

Main moved again: 157 files, lesson content, answer checking and their tests. **Every patch applies with the same file, and every verdict carries over,** except FILL-THE-WINDOW and POLISH-33, which still need new cuts. The whole order, one step at a time, the ledger 0 at each:

| Step | Tree |
| --- | --- |
| the 26, `65a9933c…` | `b404ade08991` |
| 167 A, `bdccc315…` | `6245512d94f8` |
| 167 B, `185975bf…` | `aae83f9dfef0` |
| the bar patch, `039301c2…` | `7e9419baec97` |
| 167 L, `b51a6fc9…` | `ff999f3812c1` |
| ASSIGNMENT-SHEET-BESIDE-QUESTION | `98128386e982` |
| ASSIGNMENT-SHEET-ON-A-PHONE | `686b01c4d6c0` |
| ASSIGNMENT-SHEET-BESIDE-WORK-VIEW | `08eaa7dfe56f` |
| ASSIGNMENT-SHEET-FORMULAS-FIT | `9863644d6303` |
| the strip, if the owner chooses it | `4fbf57652c68` |

**Run on the last of these, `4fbf57652c68`, finished 17:14 UTC; no failure:**

- `tests/tools`: 2,031 of 2,031. The sixteen plain checks: each exit 0.
- The 573 platform test files near these patches: 5,667 of 5,667, 0 skipped. This is not the full suite.
- Browser, in CI's text fonts and with the math fonts: the bar 12 of 12; the last-try line 35 of 35 at 1024x768, 1366x768, 1366x633 and 820x1180, 4 of 4 at 390x844 and 360x740 (four is all it checks on a phone); submit and finish 61; restored draft 171; live challenge by keyboard 46; the reference strip 53. These ran on the rig from before `5b720c821`; none was red, so none needs a rerun for that fault.

**The squeeze lane's tree for all eight of its patches, `458b8924ecb7`, is confirmed.** It has now pushed the join, `9381f5a9…`, for checking only. On `dc8f618d28a3` it gives that tree, ledger 0. Against my own rebuild it differs in two ledger records and one named edit to form 2's hand-run check, `secureExamToolRoom.mjs`. The edit keeps the size, 700 by 700, and what is expected; it reads whichever element scrolls. It is as strict as before.

**Suites reported by the lanes on `dc8f618d28a3`:** the whole order through L, `20d09d1732c8`: 22,361 run, 22,359 passed, 0 failed, 2 skipped. The 26 alone, `a9f7a54f7263`: 22,343 run, 22,341 passed, 0 failed, 2 skipped. Browser jobs are still owed for both.

Trees, each patch alone unless said:

| Patch | Tree | Patch | Tree | Patch | Tree |
| --- | --- | --- | --- | --- | --- |
| ROW-24 | `119ea1a407ed` | ROW-168 | `f6d357a45eb6` | ROW-55 | `f24a2ffe9d1b` |
| ROW-246 | `e0c99faae429` | INTERVAL-KEEPS-BOTH-ENDS | `8a888ccad0d7` | ROW-368 | `76a319d21145` |
| ROW-180 | `5550ac00ec95` | ROW-109 | `3298f9398ad8` | ROW-235 | `748a4b800929` |
| TIED-MEDAL | `9045d30c7e72` | SHARES-ADD-TO-100 | `53f30215150f` | ROW-210 | `9988311fc062` |
| ROW-266 | `0822d451478e` | ROW-212 | `539bd69f0f51` | PHONE-TASK-FRACTION | `ab1a506b618a` |
| GRADES-BOXES-APART | `4f3ecc1275c4` | WORDS-START-AT-THE-LEFT | `6e294611cdab` | F57-TAB-WHILE-LOADING | `40221ab1a831` |
| BLANK-POWER-RAISED | `c14ebb552823` | GRADES-CAUGHT-UP | `ed0201e61cd3` | SHEET-BESIDE-QUESTION | `4083e5ea07f3` |
| SHEET-ON-A-PHONE, after the first | `e0ec61ab9378` | SHEET-BESIDE-WORK-VIEW, after the two | `a3f8093fbb0a` | BOXES, after CAUGHT-UP | `ee8d205685da` |
| ROW-23 | `99136f4d3b01` | FOCUS-ON-ONE-BOX | `74379f831dd7` | PATH-MENU-AT-THE-LEFT | `8125cf5c0ebb` |
| HINT-LINES-AT-THE-LEFT | `b0789ad1f34f` | REWARDS-WAITING-BUTTON | `1c05ea61c1b2` | LABEL-BY-ITS-BOX | `ad6fc2c1f654` |
| HISTORY, second cut | `267898f5640f` | LABEL, after ROW-24 | `8f7b69fa4b90` | 167 A | `85bfdca7df71` |
| 167 B | `a246549999fa` | 167 A, B | `86db55066046` | 167 B2 | `5bc489da0afa` |
| 167 A, B2 | `c9734c7b6c31` | 167 C | `b4e866503fe3` | 167 A, B, C | `1d01e4c8f8a9` |
| 167 A, B2, C | `2ec629ffa9f3` | 167 L | `b97ffac1ee4e` | 167 A, B, L | `ebdaeb41804c` |
| the bar patch | `25ba8095a545` | 167 B, bar | `35bf01c01d70` |  |  |

### ASSIGNMENT-SHEET-FORMULAS-FIT and the strip's fifth cut, read 2026-12-23, 16:35 UTC: no fault found. No verdict word until the lane's full suite is in, by the lead's request

**1. ASSIGNMENT-SHEET-FORMULAS-FIT `9722ae5fed551e0822f08e0eadc39e2ebf61cbdca49a261c321b795406f8f0a1`,** on the three sheet patches. Tree `3fd46b4a2708` on `dc8f618d28a3`, as stated. Ledger 0 on its step, lint 0. A formula too wide for its card is drawn smaller, to fit, and never under its ordinary 18 pixels.

**All sixteen formulas, measured by me** with CI's text fonts and the real math fonts, at 390 by 844, 360 by 640, 667 by 375, 844 by 390, 1366 by 768 and 1366 by 633, each at 100%, 150% and 200% text:

| | The three sheet patches alone | With this patch |
| --- | --- | --- |
| 390 by 844, 200% | 3 past their card, by 38 to 43 pixels | none; smallest 32px |
| 360 by 640, 200% | 8, by 3 to 73 | none; smallest 29px |
| 667 by 375, 150% | 3, by 3 to 7, into the card's own margin | none; smallest 26px |
| 667 by 375, 200% | 8, by 31 to 100 | none; smallest 26px |
| every other size and text | none | none, and none made smaller |

- **At ordinary text nothing moves:** place and size of all sixteen are the same to a tenth of a pixel at all six sizes.
- **What it cures is real, and on main too.** At 390 by 844 and 200% text the first formula reads "a² + 2ab + b² = (a + b)", with the square gone. [Above, without the patches of this entry; below, with both](ll-audit-student-polish-pictures/reference-formulas-fit.jpg).
- **No resize loop.** The patch writes inside a ResizeObserver, which the repository's own rule (`publishAfterResize.js`) warns against. I listened for the browser's loop error while opening, walking, changing the text and turning the phone, at three sizes: 0. My listener does fire on a loop planted on purpose. It writes nothing while idle.
- **Its check:** `assignmentReferenceSheetRoom.mjs` 58 of 58.
- **Four faults planted, all caught, but two only by hand:** no lower limit and never fitting turn the platform test red. A formula not watched, and an old value kept, turn only the hand-run browser check red. That check is in no workflow.

**2. The strip, fifth cut `8543a60dc9f3dcd0012cff2f10257dbb54e3bbce121deb551b025f4310a3c284`,** on top of it. Tree `6d2552d01fcf`, as stated. Ledger 0 on its step, lint 0.

- **The seven and eight formulas I counted cut at 150% are all whole,** and so is every other: 390 by 664, 390 by 844, 360 by 640 and 412 by 732, at up to 200%. The 125% on a 360 wide strip, which its check leaves out, I measured: none cut, smallest 21.6px.
- **The smallest is 18.04 pixels,** at 360 wide and 200% text. That is ordinary size, for a student who asked for double.
- **Its place is kept** when it is closed and opened: its check, 53 of 53, and red when I take that line out.
- **Four faults planted, three red** in the platform test. A long name's style lost stays green there.
- **What it costs, to be told to the owner:** at 200% text on a 390 by 844 phone the first formula is 21 pixels in the strip, where the fitted sheet draws it at 32.

**Both together:** first load by content 0 / 0 / 0.

**Where they sit in the landing order.** After L, one at a time, the ledger 0 at every step, on tree `20d09d1732c8`:

| Step | Tree |
| --- | --- |
| ASSIGNMENT-SHEET-BESIDE-QUESTION | `924230d7041d` |
| ASSIGNMENT-SHEET-ON-A-PHONE | `e0f6d80c0550` |
| ASSIGNMENT-SHEET-BESIDE-WORK-VIEW | `dd24eb2916aa` |
| ASSIGNMENT-SHEET-FORMULAS-FIT | `e8e3d0de6a03` |
| the strip, if the owner chooses it | `b90a20e99a3e` |

The first four belong together: ON-A-PHONE without FORMULAS-FIT cuts eight formulas on a sideways phone at 200%. As one pull request the ledger record has to be redone.

**The lane's tree for all eight, `458b8924ecb7`: since confirmed, see above. When this was written:** not rebuilt byte for byte. It holds a ledger record redone by hand and one edit to form 2's check, and is not pushed. What I can confirm: the eight files give the same code, tests and notes whether the secure-Test patches or the sheets go first. One ledger record needs joining by hand; the scratchpad patch needs `git apply --3way`.

### The landing order on main `dc8f618d28a3`, and the font hold lifted, 2026-12-23, 15:40 UTC

**The lead's order goes on from end to end,** with the ledger at 0 against the step before and against main at every step:

| Step | sha256 | Tree |
| --- | --- | --- |
| `ALL-26-STACKED`, new cut | `65a9933c70c3262115e5cdcb3ca8c2efca5e75a02c1663b84e247060a29194a6` | `a9f7a54f7263` |
| 167 A, for after the 26 | `bdccc3150c07…5377` | `2aa9aac2d580` |
| 167 B | `185975bf8859…2655` | `a3fc6f0a0f3b` |
| the bar patch, for after B | `039301c24a2d…3686` | `18494568e1eb` |
| 167 L, for after the 26 and A | `b51a6fc93602…dc06` | `20d09d1732c8` |

- **Main #936 clashed with two of the 26,** in the Live Challenge screen and its browser check, by neighbouring lines. **ROW-180 is now `c8644e357d89411885d84fa547077ce9240d5cc8c5bc49c6f18fa26acfc1a223`, ROW-109 `afe9c8e4297bd1587e4191b041f2d63b48168b4f36504076af86b96d66967e56`.** Both change the same product lines as the cuts I read: TAKE carries over. ROW-109's cut before this one, `ab6d088c…`, made its own check red: main now puts the student in the storage key, and the check still used the old key. One string cured it; with main's old words back it still goes red.
- **The new stack is confirmed as a join:** the 26 files in order, only ledger records joined, all 48 correct. The stacks `e388b4fb…` and `a44690d4…` are dead.
- **The bar patch `e8004ab9…` is TAKE, once the owner says yes.** The lane's full suite on the whole order, on `0d0883f236ff`: 22,323 run, 22,321 passed, 0 failed, 2 skipped.
- **The three sheet patches wait** for the patch that fits their formulas. FILL-THE-WINDOW and POLISH-33 still need new cuts.

**The whole order on this main, tree `20d09d1732c8`, run by me with the right fonts:** the Live Challenge check 46, the bar 12, the last-try line at 1366 by 633 35 and on a phone at 390 4, all exit 0; `tests/tools` 2,031 of 2,031; the sixteen plain checks each exit 0; first load by content 0 at sign-in, −74 on student Home, −74 on teacher Home. **Nobody has a full platform suite on this exact tree yet,** nor CI's browser jobs; the last full suite is on `0d0883f236ff`.

**The font hold is lifted,** for everything below. Each was run again by me with CI's text fonts and the real math fonts, on the whole landing order on `0d0883f236ff`:

| What | Result |
| --- | --- |
| 167 L, four laptop sizes and two phones | 35 of 35 each, 4 of 4 each |
| the bar patch | 12 of 12; main 5 of 12 red |
| 167 A and B, the verdict chip | 142 of 142 |
| the sheets' room | 36 of 36, but see the hold on the sheets below |
| PATH-MENU, my own measure against main | the menu starts at 21px (main: 99 at 390 wide, 69 at 360); the header is 16px taller on phones and at 820; nothing moves at 1366 |
| HINT-LINES, my own measure against main | both lines from centred to left at every size, dark, 200% |
| LABEL, my own measure against main | at 1366 "y =" stands 15px from its box (main 238); at 820 15px (main 85); on phones nothing moves; the box is in the same place at every size |
| the journeys and tools the 26 touch: the last miss 328, step by step 155, radicals 188, restored draft 171, back buttons 172, finding the work 78, submit and finish 61, Live Challenge 46, landmarks 25, My Math Path 18, session end 14, phone keyboard 9, LABEL 3, Home, Grades, spoken math | all exit 0 |

The student screens lane reports its own 16 checks in CI's fonts: each passes on the stack and is red on main at its own fault. The row 167 lane reports B2 110 of 110 and C 16 of 16. Pictures on this page made before 14:20 UTC are still in the old font.

**Trees on `dc8f618d28a3`,** each patch alone unless said, all with the files I read:

| Patch | Tree | Patch | Tree | Patch | Tree |
| --- | --- | --- | --- | --- | --- |
| ROW-24 | `249a77701e05` | ROW-168 | `290f6404e7b2` | ROW-55 | `515214bb654f` |
| ROW-246 | `7af3037be9e9` | INTERVAL-KEEPS-BOTH-ENDS | `708804cb2665` | ROW-368 | `2896a08c7485` |
| ROW-180, new cut | `2d6e5740837d` | ROW-109, third cut | `6b9e7c5f31da` | ROW-235 | `2c2ece82d6c9` |
| TIED-MEDAL | `31acb2239cc7` | SHARES-ADD-TO-100 | `3a528eb015da` | ROW-210 | `251218bb2950` |
| ROW-266 | `afdbb54f7e71` | ROW-212 | `6f2db76d9607` | PHONE-TASK-FRACTION | `d806fc5422f8` |
| GRADES-BOXES-APART | `6e3bf8f3d21f` | WORDS-START-AT-THE-LEFT | `d14b45810c6b` | F57-TAB-WHILE-LOADING | `2e023d67d7ef` |
| BLANK-POWER-RAISED | `b413988a755d` | GRADES-CAUGHT-UP | `5ce1070f63e1` | SHEET-BESIDE-QUESTION | `d081612432df` |
| SHEET-ON-A-PHONE, after the first | `59460c20c40e` | SHEET-BESIDE-WORK-VIEW, after the two | `a2043cbbcc5a` | BOXES, after CAUGHT-UP | `2052c4867f06` |
| ROW-23 | `f4a7cd6b4fc6` | FOCUS-ON-ONE-BOX | `de9a22fa09f3` | PATH-MENU-AT-THE-LEFT | `b480990ccbd2` |
| HINT-LINES-AT-THE-LEFT | `12a2a2e397a1` | REWARDS-WAITING-BUTTON | `1bb73c89fb90` | LABEL-BY-ITS-BOX | `ba6f854c6e8c` |
| HISTORY, second cut | `e09f1cc6a37d` | LABEL, after ROW-24 | `fd0d9eaaf133` | 167 A | `6d5f80121282` |
| 167 B | `640a097677a6` | 167 A, B | `84d0cf7d4ff8` | 167 B2 | `eff21939152a` |
| 167 A, B2 | `f1854679111f` | 167 C | `cbf849264c48` | 167 A, B, C | `d43c507f106d` |
| 167 A, B2, C | `dec39d0b14e3` | 167 L, fourth cut | `b71ca400d5df` | 167 A, B, L | `2e6e5a16b383` |
| the bar patch | `fc063006802d` | 167 B, bar | `77516158c1c2` |  |  |

### The three sheet patches, 2026-12-23: on hold until a patch that fits the formulas lands with them

**ASSIGNMENT-SHEET-ON-A-PHONE `0ee4b1bc…`: my TAKE missed a fault.** The squeeze lane found it and I have confirmed it, with CI's text fonts and the real math fonts: with a phone held sideways, 667 by 375, at 200% text, the sheet cuts eight of its sixteen formulas, by 18 to 88 pixels. Main cuts none there. The patch halves the sheet's width. At 100% and 150% nothing is cut.

The lane is making a small patch that draws such a formula smaller, so that it fits, in every shape of the sheet. **The three sheet patches should land only together with it.** Their files need not change. The strip's fourth cut, `6a685f7f…`, is stopped; a new one goes on top of the fitting patch.

### BAR-CLEAR-OF-THE-LAST-TRY-LINE, second cut `e8004ab9cb40c7c67995f328c12e935496488379d559ee67764600d0795fcbb5` (after B: `039301c24a2dea9e5f5e3a0bb9b8cfd328d9935a4cd2f2aea30f4b87fe7a3686`), 2026-12-23: TAKE, once the owner says yes

- **Read as a difference:** the function is now `keepActionBarHeight` in all three files. With the name put back, the three are the same as the first cut, line for line; only its ledger records change besides.
- **Trees on `0d0883f236ff`:** alone `61d4eb702c92`; the whole landing order, the 26, A, B, bar, L, `8d23f7e31d43`. Both as stated. Ledger 0, lint 0.
- **The guard that was red is green** on the whole order, with six other test files, 43 of 43. Four faults planted again, four red.
- Everything else found on the first cut holds, as the code is the same: see below. The question for the owner is there too.

### BAR-CLEAR-OF-THE-LAST-TRY-LINE, first cut, dead: `c926761feed10969a2d75f4478477bb1472cd89e31826a813befe680bf1bb303` (after B: `8c7cb3727c1b44544b0cc700d9c4e076b288628be0d6b3b4a07cf464718aefae`), 2026-12-23: TAKE WITH CHANGE, once the owner says yes

- **The change is a name.** Main's `listenerLifecycleGuard.test.mjs` goes red with it: the guard reads any function named `watch…` as a subscription that hands back its release. `watchActionBar` is asked on every commit, returns nothing and lets go by itself. The guard is right as it is; rename the function, for example `keepActionBarHeight`. Tried in the three files that name it: that guard and three other tests, its own among them, pass, 21 of 21. Nothing a student sees changes.
- **What it cures, on main too:** on a short laptop screen, after the last miss on a table, the bottom bar sometimes covers "That was your last try". The bar grows a second row as the question closes, and the page is scrolled with the old height. Now the bar's height is read again before the page is scrolled.
- **Trees on `0d0883f236ff`:** alone `5f7380ab6641`; with B `b96cfd064b6b`; in the landing order, before L, `d721305ac882`. All as stated. Ledger 0, lint 0, first load 0 / 0 / 0.
- **Its check in the real app, run by me:** in CI's fonts, on the whole landing order with the sheets and the strip, 12 of 12. In Inter: 12 of 12 with the patch, 5 of 12 red on main; main is being run again in CI's fonts. It holds the bar's own report back, so it does not depend on luck.
- **With L:** L's own check at 1366 by 633, the size where the red came and went, passed 6 times out of 6 with the bar patch in (in Inter), and once in CI's fonts.
- **How often it wakes,** which the lane had not measured: once as a question opens; not while typing 21 keys, scrolling or waiting 15 seconds; twice for two points and a 60-step drag on a graph. It is not a cost.
- **Ten faults planted, ten red.** The 480 platform test files near it, on the ruled order: 4,766 of 4,767; the one red is the name.
- **Not run:** Safari, CI. Its browser check is in no workflow.

*Question for the owner:* on a short laptop screen, may the bottom bar be kept from covering "That was your last try"? No words or colours change. I would say yes.

### Closed at 15:40 UTC, see the top. SECOND NOTICE, 2026-12-23, 14:55 UTC: my runs on the teacher-workflow harness also lacked the math fonts

My trees shared one `node_modules` through a link, and that harness refuses files outside its own folder (403). So the math fonts never loaded there, and formulas were drawn in a stand-in serif. Every run I made on that harness's dev server today is affected where a formula's size matters, the ones "in CI's fonts" included. Runs on the plain dev server and on built pages had the math fonts.

I found it because `innerScreenBackJourneys.mjs` counts that 403 as an error. The trees now hold the files themselves, and the fonts load. **These are being run again:** the last-try line, the bar, the strip, the sheets' room, the My Math Path landmarks, five longer journeys, and my own measurements. Until they are in, the hold below stands for them.

**Corrected already, for the strip's fourth cut:** with the real math fonts, at 390 by 664 seven formulas are cut at 150% text and nine at 200%; at 360 by 640 three at 125%, eight at 150% and thirteen at 200%. My entry's counts are too low, and "(a + b)²" does not lose only its square: it breaks off at "(a +". The change I ask for is the same, and it still fits all 16, at both widths, up to 200%.

### Closed at 15:40 UTC, see the top. NOTICE, 2026-12-23, 14:20 UTC: my browser results until now were drawn in the wrong font

These containers draw the app's text in Inter. CI draws it in DejaVu Sans, which is wider: one sentence measures 228 pixels here in Inter and 246 in CI's font. A word that wraps, clips or is covered on CI could fit in my runs. I had not set CI's fonts.

**On hold until run again in CI's fonts,** because the verdict rested partly on a box that was measured: row 167 A (its chip check), B, B2, C and L; the three sheet patches and the strip; PATH-MENU-AT-THE-LEFT, HINT-LINES-AT-THE-LEFT, LABEL-BY-ITS-BOX; and those of the earlier batches whose patch moves or fits something on the screen. Read "TAKE" on any of them below as "TAKE, on hold for CI's fonts".

**Not affected,** and labelled "drawn in Inter": words, marks and data read off a screen; contrast worked out from colours; counts; what a screen reader hears. Trees, the ledger, platform tests, `tests/tools`, plain checks and first load do not depend on a font.

**Every picture on this page so far is drawn in Inter.**

The runs in CI's fonts are going now, on the whole landing order. The results go above this notice.

### Row 167 "L", VERDICT-IN-THE-LAST-TRY-LINE, fourth cut `6d5d8b834fe74a92e37a304360484e63d608d847d6b1112e5a0a2844aa875978`, 2026-12-23: TAKE, once the owner says yes

**Its last two checks are in.** The lane's full suite on this cut, with A and B on `474dd9eef5ed`: 22,275 run, 22,273 passed, 0 failed, 2 skipped. And its layout check in CI's fonts, run by me on the whole landing order: 35 of 35 at each of the four laptop sizes, 4 of 4 on each phone.

It is instead of C, never with it. The first three cuts are dead. The cuts for the landing order are confirmed in the entry below: after the 26 and A `b51a6fc93602…dc06`, after the 26 without A `fbeff6a79a34…e4b5`.

- **Trees on `474dd9eef5ed`:** alone `6b3d66cfa527`, with A and B `0ec32f792984`, both as stated. Ledger 0, lint 0, first load 0 / 0 / 0.
- **What a student sees:** on the last miss the page stops where it stops today, and the red line there begins "Incorrect." or "Almost." [Main left, L right](ll-audit-student-polish-pictures/verdict-in-the-last-try-line.jpg) (picture from the first cut; the words and the place are the same).
- **How it is written now:** the word is part of the shared outcome words, so one live region says it once. It is added only while the question is closed, so a teacher's extra try does not leave "Incorrect." before "You have 1 try left". My Math Path and Recovery practice keep their own sentence.
- **In Spanish** the words are "Incorrecto." and "Casi.", added at my request: main keeps every outcome sentence translated, and the second cut had left these two out. `readAloudAndTranslate.test.mjs` gains one line that holds them. That is the only existing test it changes, and it only adds to it.
- **The real app, run by me:** 35 of 35 at each of 1024 by 768, 1366 by 768, 1366 by 633 and 820 by 1180, reduced clutter included; phones at 390 and 360 with A and B, 4 of 4 each.
- **Platform tests:** 444 files near it, with A and B on: 4,511 of 4,511.
- **Eight faults planted, eight red:** the word never drawn, the space lost, hidden from a screen reader, kept after an extra try, its own rule for "Almost", and the three cases where no word may be shown.
- **The red that came and went at 1366 by 633 is main's,** and BAR-CLEAR-OF-THE-LAST-TRY-LINE is for it. On one server, taking turns, main rested under the bar in 2 of 12 runs and L in 0 of 12.
- **Not run:** Safari, a real screen reader, CI. Its new browser check is in no workflow.

*Questions for the owner:*

1. On a laptop, when a student misses the last try, may the red line begin with "Incorrect." or "Almost."? I would say yes: of the three choices it is the one that names the verdict and still shows where the solution is.
2. After a short question the word is then on the screen twice. Is that fine? I would say yes.
3. Are "Incorrecto." and "Casi." the right words in Spanish?

### ASSIGNMENT-SHEET-STRIP-ON-A-SHORT-PHONE, third cut `23a65101a0bf7e6f25228459e516a4c1ee784015c5e8ca2511a429b9ef76265e`, 2026-12-23: WITHDRAWN by its lane, and my TAKE with it

**The fourth cut, `6a685f7f8d12b0f84b72c47a51878124d5a87709914ecb7c47b7b14714c02581`: TAKE WITH CHANGE.** What it adds is right: closed and opened again, the strip shows the formula it was left on. Tree `27c175e941bd` on `0d0883f236ff`, ledger 0, lint 0, its check 35 of 35 here in CI's fonts, and three faults planted on the new lines all red.

**The change is for a fault in every cut, which I had missed:** at 150% text the strip cuts a formula so that it reads as a different, wrong one. "a² + 2ab + b² = (a + b)²" is shown without the last square, and nothing says there is more. At 390 by 664 it cuts formulas 1, 2 and 3; at 360 by 640 formulas 1, 2, 3, 14 and 15; at 200% more. None at 125%. The taller sheet has room. **In the strip, a formula too wide for its room should be drawn smaller, just enough to fit, and never below its size at ordinary text;** only then should it go sideways. Tried by hand: at 390 and 360 wide, at 150% and 200%, all 16 fit, the smallest drawn at 20 pixels where ordinary text gives 18.

What follows is the entry for the third cut.

It lands after the three sheet patches. The first two cuts are dead.

- **Read as a difference from the second cut:** the two lines I asked for in its browser check, and nothing else. No product code changed. Tree `e861c29fb0b7` on `5e709c6d28ac`, `8c0b85025602` on `0d0883f236ff`, both as stated. Ledger 0 on its base. First load 0 / 0 / 0, as measured on the first cut; the one line added since is the gap, and the lane measured 0 with it.
- **Tests:** `harnessSchoolClock` and `referenceSheetShell` 14 of 14, and its browser check 34 of 34 with those same two lines, run by me. The lane reports the full platform suite on the exact tree, 22,221 run, 22,219 passed, 0 failed, 2 skipped, `tests/tools` 2,031 of 2,031, and all 21 plain CI steps exit 0. I ran the 312 platform test files near it: 3,206 of 3,206.
- What it does, what it costs and the faults I planted are in the earlier entry below.
- **Not run by either of us:** Safari, a real phone, a real screen reader.

*The question for the owner* is the one in that entry: on most iPhones, may the reference sheet be a strip, one formula at a time, so that the question stays in sight?

### The landing order rebuilt, and every tree on main `0d0883f236ff`, 2026-12-23

**The lead's order works from end to end.** On main `0d0883f236ff`, each put on after the one before, each with the ledger at 0 against the one before it, and the first four rows at 0 against main as well:

| Step | sha256 | Tree |
| --- | --- | --- |
| `ALL-26-STACKED` | `e388b4fbfbe0…` | `835fc339357f` |
| 167 A, cut for after the 26 | `bdccc3150c07…5377` | `9656ccbba07c` |
| 167 B, the same file as before | `185975bf8859…2655` | `262bfe43162e` |
| 167 L, fourth cut, for after the 26 and A | `b51a6fc93602…dc06` | `0fdccea3363f` |
| the three sheets, then the strip's third cut `23a65101a0bf…265e`, one after another | as before | |

167 L for after the 26 without A, `fbeff6a79a34…e4b5`: tree `6624edeb4215`.

**The three new cuts are confirmed.** Each adds and removes exactly the same lines as the cut I read, in every file, the ledger record's own rows included. Only the unchanged lines around them in that record differ.

**Every other verdict carries over.** Main has moved twice more, to `474dd9eef5ed` and then `0d0883f236ff`. Every patch applies on both with the same file. FILL-THE-WINDOW and POLISH-33 still need new cuts. Trees on `0d0883f236ff`, each patch alone unless said:

| Patch | Tree | Patch | Tree | Patch | Tree |
| --- | --- | --- | --- | --- | --- |
| ROW-24 | `1cdb84258c02` | ROW-168 | `03153a29b671` | ROW-55 | `67f5ab77f406` |
| ROW-246 | `146e94397c70` | INTERVAL-KEEPS-BOTH-ENDS | `5e3d810b0d11` | ROW-368 | `c68baadafadc` |
| ROW-180 | `84779e1e0305` | ROW-109 | `cb77dc880677` | ROW-235 | `fdce2818f69d` |
| TIED-MEDAL | `e1f5e8c77d50` | SHARES-ADD-TO-100 | `87cc826d6de5` | ROW-210 | `c63b4b05b262` |
| ROW-266 | `cfce2d6beca9` | ROW-212 | `c2259c9a3155` | PHONE-TASK-FRACTION | `0f7ef12aeefa` |
| GRADES-BOXES-APART | `11abc5f15ee4` | WORDS-START-AT-THE-LEFT | `83cec7d54cfb` | F57-TAB-WHILE-LOADING | `ca714702a879` |
| BLANK-POWER-RAISED | `73861a5d6b01` | GRADES-CAUGHT-UP | `3e3d5a3dbe59` | SHEET-BESIDE-QUESTION | `aa5a496f6775` |
| SHEET-ON-A-PHONE, after the first | `3e59f2b601fa` | SHEET-BESIDE-WORK-VIEW, after the two | `562f577c9000` | BOXES, after CAUGHT-UP | `2e644a66da43` |
| ROW-23 | `39e920038901` | FOCUS-ON-ONE-BOX | `561b6e186918` | PATH-MENU-AT-THE-LEFT | `0507a6ef4c47` |
| HINT-LINES-AT-THE-LEFT | `6d459cfba493` | REWARDS-WAITING-BUTTON | `9d39ac21a471` | LABEL-BY-ITS-BOX | `dfd598059ce6` |
| HISTORY, second cut | `ccd76489eb94` | LABEL, after ROW-24 | `23e8cf7050b6` | 167 A | `6ab4143ec051` |
| 167 B | `5dffde4def9e` | 167 A, B | `424260c41347` | 167 B2 | `33123c56bad2` |
| 167 A, B2 | `3b5ada898e4f` | 167 C | `30428299e163` | 167 A, B, C | `0507174fa947` |
| 167 A, B2, C | `3f84195389e0` | all four sheets, the strip third cut | `8c0b85025602` | the stack of 26 | `835fc339357f` |

**Checks with everything together** (the 26, A, B, L, the four sheets), on `474dd9eef5ed`:

- `tests/tools` 2,031 of 2,031; the sixteen plain checks each exit 0; `switchLedger.test.mjs` 14 of 14.
- First load by content: 0 at sign-in, −74 on student Home, −74 on teacher Home.
- 607 platform test files near these patches: 6,049 run, 6,049 passed, 0 failed, 0 skipped.

On `5e709c6d28ac` the same set, with the first cuts of L and the strip in it: `tests/tools` 2,031 of 2,031, plain checks 0, and 4,469 of 4,471 in the nearby platform tests. The two reds were those two first cuts, and both are cured.

**L's fourth cut and the strip's third cut** are in the entries above.

### Every tree on main `480698680928`, 2026-12-23: all verdicts carry over

Main moved a third time, at 12:49 UTC. 21 files changed: two server functions files, one new shared file, the rules, their records, and tests. Nothing under `src/`. No patch I hold a verdict on touches any of them, and every file is the one I read. FILL-THE-WINDOW and POLISH-33 still need new cuts. These are src-only patches, so I ran no emulator or rules suite again; the lanes run their own checks on this base. The lead reports CI green on `c9734b4b6bbe` (run 51305968648); there is no CI result yet for this main.

| Patch | Tree | Patch | Tree | Patch | Tree |
| --- | --- | --- | --- | --- | --- |
| ROW-24 | `24f7a802f866` | ROW-168 | `ee697abdc9aa` | ROW-55 | `aa93d4b92718` |
| ROW-246 | `5c637c5a9932` | INTERVAL-KEEPS-BOTH-ENDS | `4dca9461d048` | ROW-368 | `99e1d224fa52` |
| ROW-180 | `ba5450a5781c` | ROW-109 | `3bdd07fbced4` | ROW-235 | `0808a49a1042` |
| TIED-MEDAL | `101077df39f0` | SHARES-ADD-TO-100 | `b89ebbb7ce1d` | ROW-210 | `e50991c18eda` |
| ROW-266 | `5c68401d9081` | ROW-212 | `7e556487cdcf` | PHONE-TASK-FRACTION | `e8da97e5ed23` |
| GRADES-BOXES-APART | `6c1d159238d6` | WORDS-START-AT-THE-LEFT | `307b13dfcf26` | F57-TAB-WHILE-LOADING | `60ef32461137` |
| BLANK-POWER-RAISED | `fb8647f6b77a` | GRADES-CAUGHT-UP | `dbebd1a40bb5` | SHEET-BESIDE-QUESTION | `396dfc91f8ac` |
| SHEET-ON-A-PHONE | `5e2074bee692` | SHEET-BESIDE-WORK-VIEW | `2e14bdf886a3` | BOXES, after CAUGHT-UP | `a5ae050c29a9` |
| ROW-23 | `891c70b6c5e7` | FOCUS | `7891b95efa5a` | PATH-MENU-AT-THE-LEFT | `cb7d43efa68b` |
| HINT-LINES-AT-THE-LEFT | `44b79438b1c6` | REWARDS-WAITING-BUTTON | `6c95ec2b39c9` | LABEL-BY-ITS-BOX | `298df2844c1a` |
| HISTORY, second cut | `277e11c6fa83` | LABEL, after ROW-24 | `7bc091b0f529` | 167 A | `b0ec94d73f2b` |
| 167 B | `f4c6621dab72` | 167 A, B | `c67a41e587c6` | 167 B2 | `5ab8f7d7c39c` |
| 167 A, B2 | `2dda905c2d7b` | 167 C | `1a59b80db9d9` | 167 A, B, C | `9f1e3b509eff` |
| 167 A, B2, C | `2b0961502899` | 167 L, third cut | `53ebae35049b` | 167 A, B, L | `61e05c8a9c18` |
| the stack of 26 | `e7522e1be077` |  |  |  |  |

The reference strip and L are still being read; see below.

### DEMO-WRITTEN-WEEK `fdb9aaf068fba1be39e81403fad85ac5e0c032e9ebde2ead634608a2514dcbaa`, read 2026-12-23 as a second pair of eyes: TAKE, as the last of the sixteen

It is only for the preview's made-up school. No file under `src/`, `functions/`, the rules or the workflows changes: four files, all under `tests/`. No student or teacher in the district sees it, so it needs no yes from the owner beyond the preview's own.

- **Tree:** I rebuilt all sixteen on `58fc4d254`. Every tree matches the lane's table, the last `b9cef88c9c5c`. I read only this patch, not the fifteen before it, which the demo school audit read.
- **The skip is one student and one week.** I made the whole school with and without the patch and compared every record. Quinn Tran's two server-made sessions of this week are gone, with the ten answers behind them. Quinn's four sessions of last week stay. For everyone else all 178 sessions are the same, slot by slot, and so are the skill estimates and the goals; only ids, and the times goals were made, move. That is because ids are dealt in order.
- **On the screen:** "2 of 3" and a grade so far of 67.33, the same on the teacher's page and on Quinn's own. Without the patch it is 73.33.
- **The moved checks bite.** The server doing that week too: red. The sessions' old skill name: red. One written session lost: red. The two session files the checks now leave out are named one by one, so no others slip past.
- **`demoEveryScreen.mjs`, the edited list:** exit 0 with the patch, new teacher view. On the tree before it, exit 1, on "A student, My Math Path: shows its fact now, so take it out of WAITING" and nothing else. So the edit was due, and it is stricter: that tab may no longer be empty. The lane reports that it goes red on a build where the tab has the old fault; I did not run that one.
- **Demo tests:** 91 of 91 in the demo files and the weekly grade file. Before the patch 3 of the 12 in the two nearest files are red.

**A gap, not a reason to hold it:** no test notices the skip growing wider. I made it skip a second student, a whole class, and Quinn's last week too: all three stayed green. A line that every other student in the class still has the sessions dealt to them would hold it.

**One thing a visitor could find:** Quinn's two written sessions have no answers behind them, so they count in the week but bring nothing to Quinn's practice history. That is the price of the ruling to keep them, and it is the same for the preview without the set.

**Not run:** the full suite on this tree (the lane is running it), the classic teacher view, a phone, CI.

### Two new patches, the stack of 26 confirmed, and every tree on the newest main `5e709c6d28ac`, 2026-12-23

Main moved again at 11:21 UTC. Four files changed, all about dividing functions; none of the patches here touches them.

**1. ASSIGNMENT-SHEET-STRIP-ON-A-SHORT-PHONE, second cut `a4c127df89bd16fb47f3c2af350e6992556adbb36049def473b0ade605341040`: TAKE WITH CHANGE, once the owner says yes and its suite and CI list are in.**

- **The change, found after I first wrote "read right" here:** main's `harnessSchoolClock.test.mjs` goes red with either cut, because the new `referenceSheetStrip.mjs` opens the harness without the school clock. In that file, import `newSchoolContext` from `./teacherWorkflow/schoolClock.mjs`, and in `open()` call `newSchoolContext(browser, { …the same options })` in place of `browser.newContext({ … })`. Tried: that test and the strip's own pass, 14 of 14, and the browser check 34 of 34. No product code changes.

- Read as a difference: tree `dfff2c2b9302`, as stated; ledger 0 on its base. The product file changes by my one line and nothing else. The note now says most iPhones get it.
- Its browser check, run by me: 34 of 34, with a new line that every formula stands clear of its name. Its platform test now also holds the gap, the strip's two marks and the arrow's single step: six faults planted there, five red. The sixth, the list losing its keys and its scroll, is red in the browser check.

**The first cut, `1192af6ae3af099bd2281666fbe010d62c2f572b4fd8a6cbae12e5d76ba9c5d3`, was TAKE WITH CHANGE and is dead.** What I found on it:


- Tree on the new main and the three sheet patches `72071fbd54d1`, as stated. Ledger 0 on its own base, lint 0, first load 0 / 0 / 0.
- **The change.** In the strip the top of a fraction touches the name above it: "Slope", "Quadratic formula", "Axis of symmetry", "Quotient of powers", "Negative exponent"; "Rational exponent" is close too. [The sheet left, the strip right](ll-audit-student-polish-pictures/reference-strip-names-touch.jpg). The sheet has 4 pixels there and the strip has none, while about half its height is empty. In `STRIP_CSS`, in the rule for the stops, after `justify-items: start;` add `row-gap: 4px;`. Tried: the gap is 4 on all six I measured, the lane's browser check passes 33 of 33, 200% text included, and the platform test 11 of 11. No check holds the gap today; one should.
- **"A short phone" is nearly every iPhone.** The strip acts under 750 pixels of window height. In Playwright's device list, with Safari's own bars showing, iPhones 12 to 17 are 629 to 746 high, except the 16 and 17 Pro Max (763). Larger Android phones are mostly over 750. The note and the owner's question should say so.
- **What it gains** at 390 by 664, text at its usual size: 241 pixels of the work in sight, where the taller sheet leaves 66. [The sheet, the strip, and the strip while typing](ll-audit-student-polish-pictures/reference-strip.jpg). While typing, the answer box and Submit are both whole.
- **What I tried beyond its check:** 320 by 568, 390 by 664, 430 by 740; dark; 150% text; five fast taps on the arrow; four arrow keys; the height crossing 750 and back in mid-list. The place in the list was kept every time. If the height crosses 750 while the list itself has the keyboard's focus, the focus is lost. I do not hold it for that.
- **What it costs:** one formula at a time and no group headings. "Standard form" appears twice, 9 and 13, and only the formula tells them apart.
- **Faults:** ten in the platform test, six red. I ran the four it missed in the browser check: all four red. That check is run by hand and is in no workflow.
- **Checks edited:** none of main's; its own copy passes 7 of 7. The five lines reworded are the lane's own, from the two sheet patches before it, and they hold as much as before: one name still draws the sheet and makes its room.
- **Not run:** Safari, a real phone, a real screen reader, the full suite.

*Question for the owner:* on most iPhones, and on smaller Android phones, the open reference sheet leaves only two or three lines of the question in sight. May it be a strip instead, one formula at a time with arrows, so that the question stays in sight? The cost is that a student cannot see two formulas together. I would say yes.

**2. Row 167 "L", VERDICT-IN-THE-LAST-TRY-LINE: WITHDRAWN by its lane, and my "read right" is void.** Both hashes are dead: `56cf69a7…4bc7` (plain) and `7d769231…0412` (after A). With it, main's `attemptFeedbackAnnounced.test.mjs` goes red: it holds that the closed card announces one shared set of outcome words, and this cut put the verdict beside them. I have run that test on the patch and it is red. **I missed it.** I read that line, and called the patch right before I had run the other tests that read the same file. The lane's full suite found it. The lane's third cut, `04c2578aafe2f88518a21b1b1e9fe7054753d4449c3e7d9f522dffeca4ae6e79` (tree `d83e06ab4328`), is being read now; its second, `2850392c…`, had no Spanish for the two words and is withdrawn too. What follows was measured on the dead cut.

- Trees: alone `5a1f616f0a9f`; with A and B, both orders, `635d2d53d568`; both as stated. With A alone `2f07d2796c37`. Ledger 0, lint 0, first load 0 / 0 / 0.
- **What a student sees:** on the last miss the page stops where it stops today, and the line there now begins "Incorrect." or "Almost." [Main left, L right](ll-audit-student-polish-pictures/verdict-in-the-last-try-line.jpg).
- **Its real-app check, run by me:** 140 of 140 at the four sizes, with the reduced-clutter support too; 26 of 35 red on main at 1366 by 768. With A, B and L, phones at 390 and 360 pass 8 of 8. With L alone a phone still ends with no verdict in sight, so L does not replace B.
- **Where the word could be wrong, read in the code:** it needs the graded answer that closed the question, so none is shown on a right answer, on a try still left, on a refused answer, when a closed question is opened again, or where results are held. "Almost" is the same value the row above the work uses. My Math Path and Recovery practice send their own sentence and keep it.
- **Faults:** ten in the platform test, six red. The four it misses: the word never drawn, the space after it lost, the word hidden from a screen reader, and the 50% line moved to 40% (main's own rule). The first two would fail the real-app check, by its wording; I did not run them there. The third would pass both. A platform test that draws a question just closed would hold them. I do not hold the patch for this.
- **My view:** the best of the three laptop choices. It keeps today's place, names the verdict, and still shows where the solution is. This replaces my earlier advice to leave the laptop as it is.

*Question for the owner:* on a laptop, when a student misses the last try, may the red line begin with "Incorrect." or "Almost."? After a short question the word is then on the screen twice. I would say yes, and that twice is fine.

**3. `ALL-26-STACKED.patch` `e388b4fbfbe05c51c6ef8f280ab71fca6d89a8663128a6a185c7f4ab79f5026f`: CONFIRMED as a join.** On the new main it gives `69a88669b16e`. Checked my own way: all 26 files match by sha256 the ones I read; applied in order they give the same product, test and note files; and all 48 ledger records hold exactly the patches' rows, in key order. The only row taken out is `800ae670c6fbdf69`, by LABEL-BY-ITS-BOX-AFTER-ROW-24 itself. The lane reports its suite on `c9734b4b6bbe`: 22,236 run, 22,234 passed, 0 failed, 2 skipped. This changes no single verdict.

**4. A landing trap: the sheet patches as one pull request fail the ledger.** Each exits 0 on the one before it. The first two together, the first three, or all four, compared with main in one go, exit 1. The lead's rule is that they land together, so if that means one pull request, the record `AssignmentReferenceSheet.jsx.json` has to be redone first. One after another they pass as they are. My earlier verdicts gave only the first half of this.

**5. Every standing verdict carries over to `5e709c6d28ac`** with the same files and conditions, except FILL-THE-WINDOW and POLISH-33, which still need a new cut. Trees, each alone unless said:

| Patch | Tree | Patch | Tree | Patch | Tree |
| --- | --- | --- | --- | --- | --- |
| ROW-24 | `dc8f0ec793c6` | ROW-23 | `5a5b867f19be` | ROW-168 | `5e49800087e1` |
| ROW-55 | `59167fe16259` | ROW-246 | `c95ad7adfc2f` | INTERVAL | `f35b73084d75` |
| ROW-368 | `07923d02ee54` | ROW-180 | `882b7afc248c` | ROW-109 | `9e8039605916` |
| ROW-235 | `4f539501d413` | TIED-MEDAL | `e6c93913a384` | FOCUS-ON-ONE-BOX | `39f74c2119b0` |
| SHARES | `c211d0fd1b28` | ROW-210 | `600e8cd91b57` | ROW-266 | `7ed2b3888447` |
| ROW-212 | `c61cb4868e10` | PHONE-TASK-FRACTION | `3cd8212e0801` | GRADES-BOXES-APART | `07ff70a5dd08` |
| WORDS-START-AT-THE-LEFT | `5473ad41168f` | F57 | `c36257f988f8` | BLANK-POWER | `8a55c393e42d` |
| GRADES-CAUGHT-UP | `36c1cbbe4e26` | BOXES, after CAUGHT-UP | `d1197694e735` | HISTORY, second cut | `93205ffd5f41` |
| PATH-MENU | `268195b65029` | HINT-LINES | `6c010dcafc24` | REWARDS-WAITING-BUTTON | `be0c8a0cc793` |
| LABEL-BY-ITS-BOX | `73ea8de8bb15` | LABEL, after ROW-24 | `ba0393a147b2` | Sheet 1 | `4322717e09a2` |
| Sheets 1, 2 | `c4dd679d6aa4` | Sheets 1, 2, 3 | `64307424b1cc` | 167 A | `f59c2096c34e` |
| 167 B | `95117ebe1eb2` | 167 A, B | `d0543318e150` | 167 B2 | `dfc087355307` |
| 167 A, B2 | `e9ef709a9d6c` | 167 C | `f6a2ff598918` | 167 A, B, C | `9800276c1a3b` |
| 167 A, B2, C | `49beb249ca97` | | | | |

**Checks on that main:** the counts are in the newest entry.

### Batch 4 of the student screens, read 2026-12-23 on the new main `c9734b4b6bbe`: all five read right, checks owed

Each patch was applied alone to the new main. All five trees are as stated, the switch ledger and lint exit 0, and nothing outside each patch's row changed. The files are the ones at `76f48bd1a`, still the same at the lane's push `3b8645d9a`.

**HISTORY's first cut needed a change; its second cut has it. All five are TAKE once the owner says yes and the lane's full suite and CI list are in.**

**HISTORY-NO-ANSWERS-YET, second cut `72c1f0e9cbb2595ee66c664462c781e74dd090fcc9c6fc81dc9896bc22924df7`: read right, checks owed.** The first cut, `602bc31d…`, is set aside.

- Tree on the new main `5ecaf62c0366`, as stated. Ledger 0, lint 0, `texasLogicGuard` and the ledger's own tests 18 of 18. First load 0 / 0 / 0, measured on this exact cut.
- The product file is, byte for byte, the change I asked for below. The rest of the difference is the note, the ledger record, two more scenes, and "CORRECT 67%" added to an existing one. Nothing an existing check expects is taken away.
- Its browser check exits 0 with the patch and 1 with main's file in its place, at laptop and phone. **Six faults, six red:** the sentence back under the error; always the skill sentence; always the "yet" sentence; the "%" lost; "0%" for the dash; nothing said when a chosen skill has none. Both gaps I named are closed.
- As on main, and noted by the lane too: after a failed load the boxes still read "Answers 0" and "Independent 0". That is not true for a student who has answers. It is not this patch's fault, and I do not hold it for that.
- The question for the owner is the one below, unchanged.

| Patch | sha256 | Tree | First load, gzip, by content: sign-in / student Home / teacher Home | Faults planted | Verdict |
| --- | --- | --- | --- | --- | --- |
| HISTORY-NO-ANSWERS-YET | `602bc31db373…380f` | `b0884f44aaa0` | 0 / 0 / 0 | 3 red, 2 passed | first cut, set aside; see above for the second |
| PATH-MENU-AT-THE-LEFT | `8574f87aa588…c5ce` | `4f821fd91a8f` | 0 / 0 / 0 | 2, both red | read right, checks owed |
| HINT-LINES-AT-THE-LEFT | `af0b8277cd9b…84dc` | `6633f298c75f` | 0 / **+3** / **+3** | 2, both red | read right, checks owed |
| REWARDS-WAITING-BUTTON | `ac2ffb1cb496…ecba` | `02fbb066c569` | 0 / **+4** / **+4** | 2, both red | read right, checks owed |
| LABEL-BY-ITS-BOX | `4b7d4b60fa9f…3f26` | `6c24c752fbd6` | 0 / 0 / 0 | 1, red | read right, checks owed |
| the same, to go on after ROW-24 | `a3ddbd3c2ab6…d6ec` | `9cde9b15865a` | as above | as above | as above; one or the other |

**HISTORY-NO-ANSWERS-YET, first cut: three faults, one change.**

1. **It makes main's own platform suite red.** `tests/platform/texasLogicGuard.test.mjs`, "the table is a ratchet", exits 1 on the patch alone and 0 on plain main: the file "decides by a Texas word 2 times; its pinned count is 1". The new `teksFilter === 'all'` is the second. The count must not be raised.
2. **When history fails to load, the page contradicts itself.** It shows the red "Practice history is temporarily unavailable." and beneath it "No answers yet. Each answer you check appears here." That can be untrue for a student with months of answers. Main's words there, "No answers match this view yet", are vaguer but not false.
3. **With a skill chosen and only the latest 300 answers loaded,** "No answers for this skill yet." can be untrue. I read this in the code and did not see it on a screen.

The change, in `src/components/student/StudentPracticeHistory.jsx`:

- `{!report.totalEvents ? (` becomes `{!report.totalEvents ? !error && (`
- the sentence becomes `{evidenceEvents.length ? 'No answers for this skill in this list.' : 'No answers yet. Each answer you check appears here.'}`

I tried it in a scratch tree: the guard passes 4 of 4, the lane's browser check exits 0, lint 0, first load 0 / 0 / 0. The failed scene then shows only the red line, and the empty scene keeps its sentence. "In this list" is my suggestion; the words are the owner's.

**Its check has two gaps.** The skill sentence never being drawn passes, and so does the "%" being lost from the score (main's check does not hold the "%" either). A scene with a failed load and one with a skill chosen would hold them. A teacher's read-only view shows the same words.

*Question for the owner:* when a student has not answered anything yet, Practice History says "No answers match this view yet" and "0%". May it say "No answers yet. Each answer you check appears here." and "—" instead, and "No answers for this skill in this list." when a chosen skill has none?

**PATH-MENU-AT-THE-LEFT.** On a phone the menu starts 21px from the left edge, where it started at 115px, and the title has 8px above it. The note leaves out two things. **The header is 16px taller** (261px, was 245). **Tablets change too:** at 768 and 820 the header is 157px, was 141, with the menu and tabs at the same place across. At 1024 and 1366, light and dark, nothing moves. At 200% text nothing runs off the side.

*Question for the owner:* on a phone, may the My Math Path menu start at the left like every other student page, with a little space above the title? The header is 16px taller on phones and tablets.

**HINT-LINES-AT-THE-LEFT.** "Late work is still open…" on Home and "Active work…" on Assignments go from centred to the left, at every size, in the dark, and at 200% text. It adds a setting to a helper in `findWorkJourneys.mjs`; no expectation there changes.

*Question for the owner:* two grey lines on Home and Assignments are centred while everything round them starts at the left. May they start at the left too? It costs every student and teacher 3 bytes on first load.

**REWARDS-WAITING-BUTTON.** A button that cannot be pressed yet goes from faded purple to plain grey, the same size. **It reaches further than the student's "Trade" button:** the rule covers every disabled rewards button, teachers' screens and "Saving…" included. I measured all five kinds, in both themes:

| Disabled button | Contrast on main | With the patch |
| --- | --- | --- |
| Light: main, small, outlined, quiet, red | 3.10, 3.10, 3.10, 2.97, 2.74 | 5.44, all five |
| Dark: the same | 3.67, 3.67, 3.67, 4.60, 3.03 | 7.77, all five |

Buttons that can be pressed do not change. While a teacher's red "remove" button is working it now turns the same grey as the others. I drew these from the two stylesheets on a page of the app; I did not open the teacher's rewards screen itself.

*Question for the owner:* may a rewards button that cannot be pressed yet be plain grey, which is easier to read, on students' and teachers' screens? It costs 4 bytes on first load.

**LABEL-BY-ITS-BOX.** On a laptop "y =" sat 249px to the left of the answer box; it now sits beside it. [Main left, patch right, at 1366 by 768](ll-audit-student-polish-pictures/label-by-its-box.jpg). I compared the pictures pixel by pixel: at 1366 (light and dark) and at 820 only the label moves, and on phones (390, 360, and 390 at 200% text) not one pixel differs. The form that goes on after ROW-24 exits 0 in the ledger when compared with main; compared with main and ROW-24 together it exits 1, because the record holds both.

*Question for the owner:* on a laptop, may "y =" sit right beside the answer box? Nothing else moves.

**The bytes.** I tried several other ways of writing HINT and REWARDS; none came to 0. Their +3 and +4 are their own and lean on no other patch's saving. Whether that is allowed is for the lead and the owner.

**Checks I ran on the five together:** with the first cut of HISTORY in the set, `tests/tools` 2,029 of 2,029, exit 0; the sixteen plain checks each exit 0; and the 240 platform test files that scan the source tree, 2,419 of 2,420. The one red is `texasLogicGuard`, from HISTORY's first cut. I ran that guard on each patch alone: HISTORY red, the other four green. The second cut passes it. Their own browser checks (`myMathPathProgress`, `myMathPathLandmarks`, `literalAnswerRow`, `findWorkJourneys` for the glance and the waiting reward) all exit 0. All five only add to existing checks.

**Not run by me:** the whole platform suite on the five, CI, the emulator and rules suites, Firefox, Safari. The lane reports 19 of 19 plain checks at exit 0 on its stack of 26 and says itself that nothing is ready until the platform suite and browser jobs have run on this main. On its first stack of 26 the lane reports 22,236 run, 22,233 passed, 1 failed, 2 skipped; the one is HISTORY's first cut at the guard, so the other four brought no red. The suite on the rebuilt stack, tree `ba1a359a8459`, is running there.

### The standing patches on the new main `c9734b4b6bbe`, 2026-12-23: every verdict carries over except FILL-THE-WINDOW and POLISH-33, which need a new cut

**Unchanged file, applies clean, ledger 0, its own platform tests pass. The verdict carries over with the same conditions.** Trees are each patch alone on the new main, unless said.

| Patch | Tree | Patch | Tree |
| --- | --- | --- | --- |
| ROW-24 | `c6fc8857da53` | ROW-168 | `ec42dc15514c` |
| ROW-55 | `a834114b3c62` | ROW-246 | `827c15e9cf3d` |
| INTERVAL | `36bd85e14198` | ROW-368 | `3693def184fe` |
| ROW-180 | `2f377c8a1d3f` | ROW-109 | `eab2da1700a9` |
| ROW-235 | `974f5408b3ee` | TIED-MEDAL | `17f600ffaf35` |
| SHARES | `93f8740ccf0b` | ROW-210 | `72a9fc7d3251` |
| ROW-266 | `0622bc415e13` | ROW-212 | `817dd74fa436` |
| PHONE-TASK-FRACTION | `1b812939de7c` | GRADES-BOXES-APART | `128f7e6416b9` |
| WORDS-START-AT-THE-LEFT | `aca07bb88ed7` | F57 | `c734e157dd61` |
| BLANK-POWER | `1a50499cd743` | GRADES-CAUGHT-UP, third cut | `e2bd8c0cb07c` |
| BOXES second form, after CAUGHT-UP | `458a43c8a755` | Row 167 B | `4ee3bdd0bb15` |
| Sheet 1 | `39ab519297d6` | Sheets 1 and 2 | `b1859edc2fb7` |
| Sheets 1, 2 and 3 | `4af5c847e3aa` | | |

**Cut again, read as a difference.** The old files clash only in the ledger record of `QuestionEngine.jsx`. Each new cut has the same product code, note and tests as the one I read, and ledger 0. The verdict carries over to the new file.

| Patch | New sha256 | Tree |
| --- | --- | --- |
| ROW-23 | `a28a9fdc6688…7705` | `01cbfbb1d39c` |
| FOCUS-ON-ONE-BOX | `361e576e52fb…3a1d` | `d096ac80140a` |
| Row 167 A | `2c66b6dcf519…475f` | `9f32fbcd7d25`; with B `87cb8acb10c4` |
| Row 167 C, alone | `a84751ecc688…59a6` | `122c791d7466` |
| Row 167 C, after A | `94e9106a6075…9f9d` | with A and B `143fc967b332` |
| Row 167 B2, alone | `fb2c67c47a08…be08` | `06c528fd32f5` |
| Row 167 B2, after A | `8bbdaec448a9…8703` | `4b09bb4d8360` |
| Row 167 C, after A and B2 | `b373bc9cbab9…7951` | `198951d864cd` |

**Row 167 A and B on the new main, as the lane reports (tree `87cb8acb10c4`, the one I rebuilt):** `tests/platform` 22,224 run, 22,222 passed, 0 failed, 2 skipped; `tests/tools` 2,029 of 2,029; the other 21 commands of CI's audits-and-builds and switch-ledger jobs each exit 0. The browser jobs are still owed. The lane is also cutting a third choice for laptops, VERDICT-IN-THE-LAST-TRY-LINE, an alternative to C. It is read in the entry above.

**FILL-THE-WINDOW `b259d26e…a365` does not go on, and its verdict does not carry over.** Its base, POLISH-33 `7611b7ad…`, adds a ledger record for `TeacherWorkspace.jsx` that the new main already has. Its code and tests still go on clean. Both need cutting again; I have received neither.

**Which had `tests/tools` before now?** None that anyone told me of. I had not asked, and my verdicts did not say so. I have now run them, and the plain checks of `full-platform-suite.yml`, on all 29 together (tree `c60cdac02d9a`, without the ledger records) and on plain new main:

- `tests/tools`: 2,029 of 2,029 on both, exit 0.
- Sixteen plain checks, each exit 0 on both: release:path:verify; build-algebra-fidelity-v2 --check; audit-algebra1-path-release-authority --strict; audit-challenge-dok-difficulty-v2 --strict; audit-challenge-quality-v2 --strict; audit-algebra-challenge-dok-difficulty; build-digital-sat, build-act and build-tsia2 v2-1 --release --check; build-ccmr-v2-1 --check; build-tsia2-production-seed --check; validate:authoring-v5; audit:assignment-authoring-boundary; audit:legacy-assignment-source; audit:theme-colors; audit:answer-acceptance.
- The switch ledger was run on each patch by itself.
- **This is for the 29 together, not each alone.** The set has B and not B2, and one of the two forms of GRADES-BOXES-APART. The code and tests of FILL-THE-WINDOW and its base POLISH-33 are in it; only their ledger record will not go on.
- First load of the 29 together against the new main: −67 sign-in, −745 student Home, −752 teacher Home. Each patch's own bytes are in its own entry.
- The whole `tests/platform` on the 29 together: 22,260 run, 22,257 passed, 1 failed, 2 skipped, in 12 parts; 11 exit 0. **The one red was my checkout, not a patch:** `testsAffected.test.mjs`, "over past pull requests…", wants at least 100 samples from past pull requests, and my clone held too little history (38). It failed the same way on plain main. With the history fetched, that file exits 0 on main and on the 29.
- Not run: any emulator or rules suite, CI.

### Three small readings, 2026-12-23: an edited line in a secure Test patch, row 167's cuts for each landing order, and a correction

**1. TEST-ONE-TOOL-FOR-LARGE-TEXT ("form 2") `ba0cc3d8…ec1e`: its edited check is as strict as main's.** I read that line and what it holds, by the lead's request. I did not audit the whole patch again; its first audit is archived.

- **Where:** `tests/platform/examToolLayout.test.mjs:96` on main. It is the only line of an existing test the patch changes.
- **Main expects,** of the reference sheet and of the calculator, `examToolYieldsTo(TOOL, event?.detail?.tool, window.innerWidth)`. **The patch expects** the same call with `readTextScale()` as a fourth argument. The rest of the line is unchanged, word for word.
- **Main's own copy on the patched code** fails at line 96 and nowhere else.
- **Broken by itself, on each of the two tools, 12 faults, 12 red:** the fourth argument dropped; 1 in its place; 1.5 in its place; the tool compared with itself; another tool's name in place of its own; and closing without asking whether it is open. The patch also checks the rule itself at 100%, 150% and 80% text, and that the text size is read by its right name.
- **One gap, on main too:** a third file makes the same call, `AssignmentReferenceSheet.jsx`, the sheet of an ordinary assignment. The line checks only the two in a secure Test. With the fourth argument dropped there, all 27 tests in the three files that name it still pass. A line for that file would hold it. I do not hold the patch for this.

**2. Row 167's cuts for each landing order: confirmed as differences.** Each has the same product code, note and tests as the cut I read. Only the ledger record `docs/plans/switch-ledger/src/QuestionEngine.jsx.json`, its counts, and one line position in the third differ. My verdicts carry over, with the same conditions.

| Cut | sha256 | Goes on | Tree on main `2e9ff54b9` | Ledger |
| --- | --- | --- | --- | --- |
| C after A | `30ae07fbbfe6c30751e010c5940198ccafb5164185bc0e90527c0567aeab6be3` | A, with B before it, after it or not there | with A and B, both orders: `18d7faffef70` | 0 |
| B2 after A | `da4c9a8a3824103a03bb5393d7438343a8da32453e878763812aac9b2bef7b57` | A | `b6091425f9c2` | 0 |
| C after A and B2 | `eb01091afe93defb1bb4163e3097a4d7a5f1713df721684bae02b8292a35fb6e` | A, then B2 | `f09c2999514b` | 0 |

**On the landing set too,** rebuilt since: the eight files at `68f5a163b` (`claude/lane-polish-fixes`, the same files at its newest push, `bb00a15b6`), then the lane's two phone patches, then A. All eight trees the lane states match, among them: with B and C `129eb9981db4`, with B2 `3eda387a6c41`, with B2 and C `3ce997cba2c4`. I rebuilt these files to check the trees. I did not read or audit the eight landing files. **Their own README says "Do not land this cut":** they are to be cut again. When they are, these trees, and any full suite run on them, need doing again.

**3. A correction to my look-back, below.** It says 14 patches change a line that main holds. **It is 12.** For ASSIGNMENT-SHEET-ON-A-PHONE and ASSIGNMENT-SHEET-BESIDE-WORK-VIEW the changed line was added by the sheet patch before them, and is not on main. The squeeze lane pointed this out, and it is right: the three sheet patches change nothing main expects. The faults and the answer for those two lines stand.

**Suite for ASSIGNMENT-SHEET-BESIDE-WORK-VIEW `865cb9ee…6122`,** as the lane reports: 22,162 run, 22,160 passed, 0 failed, 2 skipped. CI's checks are still owed: 3 of the nearest 8 jobs are done and pass.

### Row 167 C, VERDICT-IN-SIGHT-ON-A-LAPTOP, read 2026-12-23: read right, checks owed. TAKE, only if the owner chooses it, once the lane's full suite is in

- sha256 read: `8f40878bf481fda086cda001ce33f994fa3007a6fba86db30fca1d9da0239c38`. Tree on main `2e9ff54b9`: `60b7128c0ab2855eb0ad99b3e0840d3f4001e0ee`, as stated. Ledger 0, lint 0, 0 first-load bytes by content on all three. `attemptResultsReveal.js` is untouched. No words, marks or server functions change.

**The lane's claims, tested in its real-app check, run by me at 1024 by 768, 1366 by 768, 1366 by 633 and 820 by 1180:**

| Claim | What I found |
| --- | --- |
| 10 of 16 red on main, 16 of 16 pass with C | yes |
| Where the verdict is in sight today nothing moves | yes. The choice question at three sizes and Work View at two are at the same pixel. Work View at 1366 by 768 came to rest at one of two places, 112px apart, on main and on C alike, so that is not the patch |
| Goes on in both orders with CORRECT-KEEPS-THE-WORK `2b894445…` | yes, the same tree, `547cb062a655` |
| With less motion asked for | a graph and a table stop at the same places, with no smooth scroll |

**With B as well**, on a phone after a graph, at 390 and 360 wide, with every tool and with reduced clutter: the verdict is on the screen in all four. That is also the graph question my B entry had not closed in the app.

**A clash the lane should know.** C goes on with B in either order, the same tree. It does **not** go on after A or after B2: all three write in the same ledger record, `docs/plans/switch-ledger/src/QuestionEngine.jsx.json`. The product code does not clash. The record needs putting together when the second of them lands.

**The cost, judged on the screens.** [Main left, C right: a graph at 1366 by 768, and a short question at 1366 by 633](ll-audit-student-polish-pictures/verdict-on-a-laptop.png).

- **What main shows after a miss:** the foot of the student's work, then in red "That was your last try (3 in all). The worked solution is below." The word "Incorrect" or "Almost" is off the top. So a student is not misled, and can see where the solution is. They do not see "Almost", so nothing on that screen says they earned half or more.
- **What C shows:** "Incorrect — review below" or "Almost — review below", then the top of their work. The red line and the solution are below the screen: at 1366 by 768 after a graph they start about 320px below it, after a table about 420px.
- **On a short Chromebook screen, 1366 by 633, after a short question** main already shows the answer and the red line together, and C pushes the red line off. There C loses more than it gains.
- **My view: this is a real choice, not a cure like B.** On a phone main drops the student past the solution's steps, and B puts that right. On a laptop main stops in a sensible place. I would land B and leave the laptop as it is, unless the owner wants both to work the same way.

**Tests and faults:** 9 of 9 platform tests. Faults planted: 7, all red. `closedVerdictReveal.js` works out where today's reveal will stop, and the stops I measured agree with it at every size. It depends on a second smooth scroll replacing the first, which I have seen in Chromium only, as has the lane. The new real-app check is in no workflow, so CI will not run it.

**Not run:** the whole suite (the lane owes it), CI, the rules suite, build:firebase, Firefox, Safari, 200% text, the dark theme.

**The question to put to the owner:** on a laptop, after a miss closes a question with a graph or a table, which should the student see first: (today) the end of their work and "That was your last try. The worked solution is below."; or (C) "Incorrect — review below" or "Almost — review below" and the start of their work, with the solution further down? I would leave it as it is today.

### GRADES-BOXES-APART, second form, read 2026-12-23: TAKE, only for landing after GRADES-CAUGHT-UP, once the owner says yes

- sha256 read: `eae5fe26e54a3a2ee7a300c7df303f2a10d2deb2b7bc41c6f875e1e02e933215`. On GRADES-CAUGHT-UP `6882617213ae` (tree `6fa8cc1ab264`) the tree after is `67f5e70230b69747ce94b55b90e26d647e1330e1`, as stated. Ledger 0, lint 0.
- **The difference from the first form is the ledger row, line positions and the title.** The one product line, the note and every test line are the same. Use one form, never both: `74da28d6…3134` if it lands first, this one if GRADES-CAUGHT-UP does.
- Run on the two together: 21 of 21 tests in the two files that hold them, and `studentGradesRaise` passes. With the gap taken out, both a platform test and the browser check go red.
- **Not run:** first-load bytes for this form (0 for the first form, the same product line), the whole suite, Firefox, Safari. The owner's question is the one under batch 3.

### LOOK-BACK: every patch I passed that edits an existing check, 2026-12-23

Asked for by the lead after GRADES-CAUGHT-UP. I took the 29 patches that hold a TAKE on this page, listed every line each one removes or changes in a test that was already there, and broke each changed check by itself.

**Result: no edited check is weaker than main's.** The only weaker one was GRADES-CAUGHT-UP's second cut, already replaced by the third. No patch touches `.github/` or a baseline.

- **14 patches change a line in an existing check,** 12 of them a line that is on main and 2 a line an earlier sheet patch added (corrected above). They are in the table. Line numbers are main's, but for those two.
- **15 only add to existing checks, or pass a new setting to a helper:** ROW-168, ROW-246, INTERVAL-KEEPS-BOTH-ENDS, ROW-368, ROW-180, TIED-MEDAL, FOCUS-ON-ONE-BOX, ROW-210, ROW-266, ASSIGNMENT-SHEET-BESIDE-QUESTION, PHONE-TASK-FRACTION, WORDS-START-AT-THE-LEFT, F57-TAB-WHILE-LOADING, BLANK-POWER-RAISED, VERDICT-READABLE-IN-DARK. Nothing main expected is gone from them.

| Patch | Check and line on main | Main expects | The patch expects | Broken by itself | As strict as main's? |
| --- | --- | --- | --- | --- | --- |
| ROW-24 | `literalWithoutSolveFor.test.mjs:52` | the box's hint names the variable, or "type your answer" | the hint is "Type your answer", and the heading too | 4 faults, 4 red | yes, stricter |
| ROW-23 | `sectionCompletionAchievement.test.mjs:54` | "Continue to …" is in the engine | that wording on the bar's one button, its action, and "Next: …" on the card | 3, 3 red | yes, stricter |
| ROW-23 | `submitAndFinish.test.mjs:557` | Enter leaves four kinds of button to their own press | three: the fourth button is gone | 2, 2 red, one of them the second button put back | yes: a new line fails if the card has any button |
| ROW-55 | `studentWorkAttention.test.mjs:408` | the exact line that draws the list | the same line with `nextAction` in it | 2, 2 red | yes |
| ROW-109 | `liveChallengeGameRender.test.mjs:72` | five numbers read safely, the score among them | four, and the score's words checked for six bad values | 2 on the score, 2 red | yes, stricter on the score |
| ROW-235 | `pathSessionEnd.mjs:173` | any error in the console fails | the same, but one named error is let through in the one scene that causes it | 3, 3 red: another error in that scene, that error in any other scene, the old words | yes |
| ROW-212 | 14 lines in 8 platform tests, 8 in 4 browser checks, 1 in `testCycleLifecycleQa.mjs:547` | the British spelling | the American, word for word | old spelling put back: all 12 files I ran went red. Lines a red file could hide, I broke alone: red | yes |
| SHARES-ADD-TO-100 | `studentGradeCenterActions.test.mjs:282` | the share printed as worked out | the share printed by the new rule, and the rule tried on every split of 0 to 12 | 2, 2 red | yes, stricter |
| ASSIGNMENT-SHEET-ON-A-PHONE | `referenceSheetShell.test.mjs`, one line of the patch before it, not on main | the room taken at the right, exactly | the same sum at either side | 3, 3 red | yes |
| ASSIGNMENT-SHEET-BESIDE-WORK-VIEW | `referenceSheetShell.test.mjs`, one line of the patch before it | half the width, sideways | half, or the new width in Work View | 1, red | yes |
| STUDENT-PAGES-FILL-THE-WINDOW, `b259d26e…a365` | `toolShellWideProfile.test.mjs:28`, `:30`, `:33` | a 1560px page for a wide tool | no page limit; the tool's own 1480px as before | 4, 4 red | yes, for the new design |
| GRADES-BOXES-APART | `studentGradeCenterActions.test.mjs:265` and the sample page `studentGradesRaiseMain.jsx:39` | the panel's place, with a stand-in panel | its place and its gap, with the real panel | 5, 5 red | yes, stricter |
| Row 167 B, and B2 with the same line | `closedVerdictChip.mjs:123` | no Work View button on any phone it tries | none under 768 wide, and there must be one on the wider screens it adds | 2 on B, 2 red | yes: main never tried the wider screens |
| GRADES-CAUGHT-UP, third cut | `studentGradesRaise.mjs:229`, `studentGradeCenterActions.test.mjs:247` | see its entry | see its entry | 5, 5 red | yes, stricter |

**Checked against the lane's own list.** The student screens lane has since listed every existing check its 26 patches edit (`edited-checks.md` at `1c68de61f`), with the exit code of main's own copy for each. For the 21 of them on this page it names the same changed lines as mine, and I missed none. That includes the two that take something out, ROW-109 and ROW-235, which I had already broken by themselves. Its other five are not on this page, because no one has sent them to me: HISTORY-NO-ANSWERS-YET, PATH-MENU-AT-THE-LEFT, HINT-LINES-AT-THE-LEFT, REWARDS-WAITING-BUTTON and LABEL-BY-ITS-BOX.

**Not run, only read:** `testCycleLifecycleQa.mjs`, because it needs the emulator. Its one change is the name of a button to press, "Start practicing", so it stops if the word is wrong. B2's copy of the opener line was broken on B only.

**One gap on main, not from any patch:** in `liveChallengeGameRender.test.mjs` the points are read safely in two places and the test is content with one, so taking the safety off one of them does not turn it red. The lead asked whether this gap is main's or comes from ROW-109 taking the score off that list. **It is main's, and about the points, not the score.** On plain main, one points reading made unsafe passes and both made unsafe go red; with ROW-109 it is the same. The score made unsafe goes red on main and with ROW-109 alike.

**ROW-212's two browser checks that stop at the first old spelling, read beyond the spelling lines.** In `afterLastMiss.mjs` the patch changes three button names and one comment, and in `testCycleLifecycleQa.mjs` one button name. Every other line is main's. So nothing after the first stop is looser. I ran the patch's copy of `afterLastMiss` to its end: 328 checks pass. `testCycleLifecycleQa` I could only read, because it needs the emulator: the steps after that button are main's, but I have not seen them run with the new spelling.

### GRADES-CAUGHT-UP, third cut (teacher first hour lane), read 2026-12-23: TAKE, once the owner says yes and the lane's full gates on this cut are in

- sha256 read: `6882617213aeed06465514bf8fdcdff1f8ca3bb7ee09593e27ea2be07e46a31f`. Tree on main `2e9ff54b9`: `6fa8cc1ab264b2c1f23e9ccab594a6830ff96f7d`, as stated. It replaces `370ca615…74b4`, next entry down. Ledger 0, lint 0.
- **The app's code is identical** to the cut I passed: no byte differs under `src/` or `functions/`. Only the note and the two files of the browser check moved. So first load stays 0, and what I found about the words and the stages of a Test stands.
- **It does what I asked for in the entry below**, which I wrote before this cut reached me: the open student's section is held word for word, and a second student with nothing open must still read "You're all caught up — nothing to make up right now."

**The edited check, `tests/browser/studentGradesRaise.mjs`, which CI runs.** The four exit codes, run by me, each at 1366 by 768 and 390 by 844:

| The check | The app | Exit code | Where it is red |
| --- | --- | --- | --- |
| main's copy | patched | 1 | that one sentence, nowhere else |
| new copy | patched | 0 | |
| main's copy | main | 0 | |
| new copy | main | 1 | that one sentence, nowhere else |

**Broken on purpose**, five ways. The browser check and the platform tests each went red on all five: the old sentence for everyone; the new sentence for everyone; the new sentence cut short; the sentence naming Grades instead of Assignments; and every lesson counted as open.

**It is stricter than main's copy**, which only looked for "all caught up" somewhere in the section. The other edited line, in `studentGradeCenterActions.test.mjs`, pins everything it did before and the new property too. The note now names both edits, with the exit codes.

**It clashes with GRADES-BOXES-APART** (`74da28d6…3134`, batch 3), which I also passed. Both change the same lines of `StudentGradeCenter.jsx` and both add the same ledger file, so whichever lands second must be cut again and read again.

**Not run:** the lane's full gates on this cut (it says they are queued), the whole suite, the rules suite, build:firebase, Firefox, Safari.

**The question to put to the owner** is unchanged: when nothing can be made up but a student still has open work, may Grades say "Nothing to make up right now. You still have open work in Assignments." instead of "You're all caught up"?

### REPLACED BY THE THIRD CUT ABOVE: GRADES-CAUGHT-UP `370ca615…74b4`, read again for its edited check, 2026-12-23: now TAKE WITH CHANGE, once the owner says yes

**My plain TAKE below does not stand.** The app's part of it does: nothing under `src/` needs to change. The change is to two test files.

- sha256 `370ca61537410a90c89f49e0406ad3999e1bf41a65b122d86b822eac8c9074b4`, tree `cae79d599c546e48633b364ea40bf9c1aa14d34e`, the same bytes as before.
- **Did I see the edit when I passed it?** Yes. The lane pointed it out, I read it, and I wrote under the first cut that the two edited tests are not looser. **For this one that was wrong.** I had not broken the edited check by itself, the recut's verdict did not name the edit, and I did not say that main's own copy of the check fails on the patched app.

**The edit, named.** `tests/browser/studentGradesRaise.mjs`, which CI runs (`student-runtime-browser-gates.yml:607`): one line, for a sample student with open lessons and an empty list. Main wants "all caught up". The patch wants "nothing to make up right now" and refuses "all caught up".

| The check | The app | Exit code |
| --- | --- | --- |
| main's own copy | patched | 1, on that sentence only, laptop and phone |
| the patch's copy | patched | 0 |
| the patch's copy | main | 1, on that sentence only, laptop and phone |

**Broken on purpose**, against the lead's three conditions:

| Fault put in the app | The edited check | With the change below | The patch's platform tests |
| --- | --- | --- | --- |
| the old sentence always | red | red | red |
| the new sentence always, so nobody is ever "all caught up" | **passes** | red | red |
| "You still have open work in Assignments." dropped | **passes** | red | red |
| the sentence names Grades, not Assignments | **passes** | red | red |

So the edited check meets one of the three conditions: it is red if the old sentence comes back. It does not hold the new sentence exactly, and nothing in it holds "all caught up" any more, which main's copy did. The patch as a whole does hold all three, in `tests/platform/gradesCaughtUp.test.mjs`, so no fault gets past the patch today. But the check that was edited is weaker than it was.

**The exact change.** I ran it: exit 0 on the patched app at both sizes, and red on all four faults.

```diff
diff --git a/tests/browser/studentGradesRaise.mjs b/tests/browser/studentGradesRaise.mjs
index 36d2cdcc0..5871b2217 100644
--- a/tests/browser/studentGradesRaise.mjs
+++ b/tests/browser/studentGradesRaise.mjs
@@ -226,9 +226,16 @@ for (const viewport of VIEWPORTS) {
   await page.evaluate(() => window.__mmGradesScene('gradesNothingToRaise'));
   await page.waitForTimeout(200);
   const empty = await page.evaluate(() => document.getElementById('ways-to-raise-heading')?.closest('section')?.innerText || '');
-  if (!/nothing to make up right now/i.test(empty) || /all caught up/i.test(empty)) fail('gradesNothingToRaise', `empty list reads "${empty}"`);
+  if (!empty.endsWith('Nothing to make up right now. You still have open work in Assignments.') || /all caught up/i.test(empty)) fail('gradesNothingToRaise', `empty list reads "${empty}"`);
   await layout('gradesNothingToRaise');
 
+  /* SCENE: nothing to raise and nothing open — the student is caught up. */
+  await page.evaluate(() => window.__mmGradesScene('gradesNothingOpen'));
+  await page.waitForTimeout(200);
+  const caughtUp = await page.evaluate(() => document.getElementById('ways-to-raise-heading')?.closest('section')?.innerText || '');
+  if (!caughtUp.endsWith("You're all caught up \u2014 nothing to make up right now.") || /open work/i.test(caughtUp)) fail('gradesNothingOpen', `empty list reads "${caughtUp}"`);
+  await layout('gradesNothingOpen');
+
   /* SCENE: not wired — no section at all. */
   await page.evaluate(() => window.__mmGradesScene('gradesNotWired'));
   await page.waitForTimeout(200);
diff --git a/tests/browser/studentGradesRaiseMain.jsx b/tests/browser/studentGradesRaiseMain.jsx
index 61e9296a8..342a43879 100644
--- a/tests/browser/studentGradesRaiseMain.jsx
+++ b/tests/browser/studentGradesRaiseMain.jsx
@@ -59,6 +59,7 @@ const screen = (props) => (
 const SCENES = {
   grades: () => screen({ waysToRaise, whatChangedPanel: whatChanged }),
   gradesNothingToRaise: () => screen({ waysToRaise: [] }),
+  gradesNothingOpen: () => screen({ waysToRaise: [], todayByAssignment: Object.fromEntries(gradeCenter.entries.map((entry) => [entry.assignmentId, { finished: true }])) }),
   gradesNotWired: () => screen({}),
 };
```

The recut has a new hash, and I need to read it. Its page should name the edit and both exit codes.

**It also clashes with GRADES-BOXES-APART** (`74da28d6…3134`, batch 3), which I passed. Both change the same lines of `StudentGradeCenter.jsx` and both add the same ledger file, so whichever lands second must be cut again. Nothing is wrong with either.

**Not run this time:** the lane reports the rest on this tree: lint, build, budget, build:firebase and `journeys.mjs` exit 0, and four shards with 22,165 passes and 2 skipped. The question for the owner is unchanged, below.

### ASSIGNMENT-SHEET-BESIDE-WORK-VIEW (secure Test squeeze lane), read 2026-12-23: read right, checks owed. TAKE, once the owner says yes and the lane's full suite and CI's checks are in

- sha256 read: `865cb9ee33998454b7b5ef1d3719f57a80ed9686403a6f2e295c0bee52b16122`. Tree after: `ce08054a60353e0b3f994f12ebbaea2908f07a33`, as stated. Ledger 0, lint 0. One file under `src/`, the same one as the other two. The lane measured 0 first-load bytes with all three on; I measured 0 for the first and the second and did not build the third for it.
- **The three go on together, in this order only:** ASSIGNMENT-SHEET-BESIDE-QUESTION `d64ab764…fd76`, then ASSIGNMENT-SHEET-ON-A-PHONE `0ee4b1bc…5091`, then this one. All three apply cleanly on `e9327740ce0d` and on main `2e9ff54b9`, where the trees are `882c5334fc4a`, `b13dfc502712` and `fa9ca9184dcecd23aaa1c99d9b23e1fd8d3cbd99`. The second does not apply without the first, nor the third without the second.

**It cures a real fault on a Chromebook.** On main, open the sheet and then Work View at 1366 by 768: the sheet lies on Close, on Submit and on every button beside the work. [Main above, the three patches below](ll-audit-student-polish-pictures/sheet-beside-work-view-1366.png).

I opened it on the real assignment screen of the made-up school, main beside all three patches:

| Window | Main, sheet open in Work View | With the three patches |
| --- | --- | --- |
| 1366 by 768 | Close and Submit covered | every button free; answer box as wide as before, 490px |
| 1024 by 768 | Close and Submit covered, answer box partly | every button free; answer box 228px |
| 768 by 1024 | Close covered; a press on the answer box refused | every button free; answer box 288px |
| 844 by 390 | Close and Submit covered, answer box partly | every button free; answer box 140px |
| 667 by 375 | Submit covered; a press on the answer box refused | every button free; answer box 140px |

An answer could be typed at all five. Turning the screen with both open keeps every button free. Closing the sheet gives Work View the whole window again. Nothing scrolls sideways.

- **Its limits:** at 140px the words "Type your answer" are cut in the empty box, and a long answer will scroll inside it.
- **Tests and faults:** 41 of 41 tests that touch this file; `assignmentReferenceSheetRoom` passes all 36 of its cases. Faults planted: 5, all red, one of them the screen-turning fault that nothing held in the second patch. The one check that was edited still holds the second patch's width outside Work View.

**Not run:** the whole suite and CI's checks (both owed by the lane), the rules suite, build:firebase, a real phone, Firefox, Safari, the dark theme, and a wide math tool in Work View by my own hand (the lane's check covers one).

**The question to put to the owner,** for the three together: when a student opens the reference sheet, may it sit beside the question, or below it on an upright phone, and beside Work View too, so that it no longer covers the answer box, Submit or Close? The question gets narrower while the sheet is open. On a small phone, or with very large text, only the task stays in sight, and the student closes the sheet to see their answer box.

### FINDING, for the lead: how long row 167 B's browser check takes, 2026-12-23

`tests/browser/closedVerdictChip.mjs` with B in it takes **117 seconds here; main's version takes 20.** All 138 checks pass.

- **What is slow:** B goes from 2 screen sizes to 8, one after another, and opens the page 22 times where main opens it 4 times. Opening it takes 53 seconds in all, about 2.4 each. Fixed waits written into the check take 58 seconds. Nothing is stuck, and no single check is slow.
- **CI's limit holds it.** The check is a step of `browser-accessibility-keyboard-and-names` in `accessibility-certification.yml`. The step has no limit of its own; the job has 30 minutes. On main's last three finished runs I looked at, the job took 14.3 to 17.3 minutes and this step 19 to 21 seconds, the same as here. So B should add about 1.6 minutes and leave the job near 19 of its 30.
- **If the lead wants it shorter:** the 8 sizes do not depend on each other, so three could run at once with every check kept. That is not needed to land B.

### Row 167, B and B2: two ways to keep the verdict in sight, one or the other, never both, read 2026-12-23

Read at `claude/lane-polish-row-167-action-center-phone` @ `986145b11`, rebuilt on main `2e9ff54b9`. Trees as stated. For each: ledger 0, lint 0, 0 first-load bytes by content. **The lane's full suite was still running on both.** (Since then, for A and B together on the landing tree `b5b848fc5182`, as the lane reports: 22,270 run, 22,268 passed, 0 failed, 2 skipped. B2's is still owed.) A, VERDICT-READABLE-IN-DARK `fdacc968…5415`, is unchanged and its TAKE stands.

| Patch | sha256 read | Tree | Verdict |
| --- | --- | --- | --- |
| **B**, VERDICT-IN-SIGHT-ON-A-PHONE, new cut | `185975bf8859f507db1720bf8a6db9e20f1dc683e265a6485d605c1d0bdf2655` | `d97a1e172a39813d0f200715da293ab9c4596129` | **TAKE**, once the owner says yes and the full suite is in. **The one I would choose** |
| **B2**, VERDICT-IN-THE-STRIP | `a6887fdc5f2ded8263f6aad8c06ac425fe2416919905e22c73a675fc8f83ed68` | `52cee66c675ed8b3870c5a4e41fed73516aa58a7` | **TAKE**, only instead of B, once the owner says yes and the full suite is in |

[Main, B and B2 at 390, just after the third miss](ll-audit-student-polish-pictures/verdict-two-ways-390.png).

**Why B.** On main the page stops at the foot of the solution, past its steps. B stops at the verdict, with the student's own answer marked and the solution starting below. B2 adds the word "Incorrect" to the strip, but leaves the page where main leaves it, so the student still lands past the steps, and touching the solution of a reopened question still jumps the page.

**B**, in the made-up school, three misses, reopened, scrolled and touched, at eight sizes:

- The change I asked for is in. A touch on the solution moves nothing, the first time or the second, at 360, 390, 768 and 844 wide.
- By the lead's ruling it now also works on a phone held sideways and on a tablet held upright: at 844 by 390 and 768 by 1024 the page stops at the verdict.
- At 1024, 1366 and 820 wide the page lands where it does with B2, which does not touch scrolling. At 1366 that is also where main lands.
- As before: at 360 by 740 and at 200% text the solution starts just below the work area, so only "review below" points to it. The note now says this for 360, and says it was seen in Chromium only.

**B2**, at the same sizes, and with a right answer at three phone sizes:

- The strip says "This question is closed · Incorrect" or "Question complete · Correct", in sight on a phone, on the same line and at the same height. "Almost" was seen in the tests only.
- At 200% text on a phone the word takes a second line and the work area loses 52px.
- **Where nothing was graded.** I read `endedByAGrade.js` against the engine. It names a verdict only when results may be shown, the question is closed or right, and there is a recorded total, a right answer, or a grade just returned. An exit ticket and a held result add nothing. In My Math Path this is held by a unit test and my reading, not by a browser run, as the lane says.

**Tests and faults**

- B: 383 of 383 tests in 47 related files; `closedVerdictChip` 138 of 138. Faults planted: 6, all red. One is the line I asked for taken out, which the lane had still to show: 7 checks go red.
- B2: 382 of 382 related tests; `closedVerdictChip` 110 of 110. Faults planted: 5, all red.
- No test is looser. B's `closedVerdictChip` takes over 90 seconds here, which matters if CI gives it a short limit.

**Not run:** the whole suite, CI's browser jobs, the rules suite, build:firebase, Firefox, Safari, a real phone, a graph question closed in the app, and a My Math Path question closed with nothing graded.

**The question to put to the owner:** on a phone, when a question closes on a miss, the page now runs past the worked solution and the words "Incorrect — review below" go out of sight. Which do you want: (B) the page stops where the student sees "Incorrect — review below" and their own answer, and they scroll down to the solution; or (B2) the page stops where it does today, and the bar above the work also says "Incorrect"? I would choose B.

### STUDENT-PAGES-FILL-THE-WINDOW, new cut (question screen lane, row 33, student half), read 2026-12-23: TAKE, once the owner says yes

- sha256 read: `b259d26e7eb0d02d4ff01f7d8443a6cd8ef791a1ec28c6e449e1c13e0434a365`. It stands on the teacher half, POLISH-33-PAGE-WIDTH `7611b7ad…09a5` (tree `7548b7816997` on main `2e9ff54b9`), and cannot land without it. Tree after: `ee097a6f5bedc820eb18c66f7af8f1a9dbbb2df3`, as stated. It replaces the withdrawn `a25556cb…4030`, further down.
- First load by content, its own bytes: **0 on sign-in, 27 fewer on each Home**. Ledger 0 against the teacher half, lint 0. Style rules only: no word, no grade, no server function.

**Both things I found are put right, by measurement.**

- **Phones and tablets do not move.** At 390 by 844 and 820 by 1180, not one item on any page moved or changed size.
- **A secure Test's question stays where it was.** With no tool, the sheet, the calculator, and both, at 1366, 1440 and 1920, the words are at the same places as before, to the pixel, in all twelve. The old cut moved the question about 240px at 1920.

**What I walked**, teacher half against this patch, on the made-up school: Home, Assignments, Grades, a result, My Rewards, Tests, My Math Path with its five tabs and browse, Warm-Up, Classwork and Practice questions, the Live Challenge lobby and a round, at 1366 by 768 light, dark and at 200% text, 1366 by 633, and 1920 by 1080; and a Recovery question at 390, 1366 and 1920.

- The page reaches both edges, nothing scrolls sideways, nothing is newly cut, and only a lesson question is wider, by 36px. At 200% text My Math Path is about 61px shorter, because its header needs fewer rows.
- A question with a wide tool, at 1366, 1440, 1500, 1700 and 1920: nothing scrolls sideways. At 1700 and 1920 the tool and its task are exactly where they were; at 1440 and 1500 the tool is 2px wider; at 1366 it is 36px wider and the page is 93px shorter.
- My Math Path's title still goes to the far left and its buttons to the far right on a very wide screen. The picture under the old cut still shows it.

**Tests and faults:** 796 of 796 tests in the 85 related files. In the browser: `pageFillsWindow` and `testColumnHeld` 16 of 16, `secureExamToolFocus` 79 of 79, and a course Test in the new student view beside today's at 1366, 84 of 84. Faults planted: 7, all red, among them the side lines coming back, which nothing held before. The changed tests are not looser: the names are still held exactly, and the 1560px page limit is replaced by a check that no limit returns. The lane reports the whole suite on this tree: 22,168 run, 22,166 passed, 0 failed, 2 skipped; I did not run it again.

**Not run:** the whole suite, the full list of CI browser jobs (the lane says they are queued), the STAAR journeys, the rules suite, build:firebase, Firefox, Safari, dark or 200% text on a phone with this cut, and My Math Path's session start page and the teacher's "View as Student" with this cut.

**The question to put to the owner** is unchanged: on a laptop or a large screen, may a student's pages fill the window from edge to edge, with no blank strip down each side? What is on the page stays in the middle at about today's width. On a very wide screen the My Math Path title and buttons move out to the two edges.

### ASSIGNMENT-SHEET-ON-A-PHONE (secure Test squeeze lane), read 2026-12-23: TAKE, once the owner says yes

**The three sheet patches land together**, by the lead's rule. This verdict is for the second. The third, ASSIGNMENT-SHEET-BESIDE-WORK-VIEW, is held by its lane and I have not read it, so nothing lands on this verdict alone.

- sha256 read: `0ee4b1bc550ce2ab482b3e5741269fb43a8f1ba70db0a207f12a03b94dd65091`. On `e9327740ce0d` plus ASSIGNMENT-SHEET-BESIDE-QUESTION (`d64ab764…fd76`, tree `e094a0e7ad41`, both unchanged) the tree is `bff415699a830fd7f3403ac70619a228670f9ab9`, as stated. The two also go on main `2e9ff54b9`: `b13dfc5027125ddb22861c1e5445976e3342521b`.
- First load by content: its own bytes are 0 on sign-in and both Homes. Ledger 0, lint 0. One file under `src/`. No secure Test uses it.

**What I saw**, on the real assignment screen of the made-up school, with a sheet put on a real question. [Main at 390, the patch at 390, the patch at 360 by 640](ll-audit-student-polish-pictures/reference-sheet-on-a-phone.png).

- On main, at six of the seven sizes I tried, the open sheet lies on the answer box and a press on it is refused. With the patch the task stays in sight beside the formulas, and an answer could be typed at all seven.
- 390 by 844 and 412 by 915 upright, 844 by 390 and 667 by 375 sideways, 768 by 1024: the answer box is in sight and free. 1366 by 768 is the same as main to the pixel.
- Turning the screen and back, then closing, gives the question its room again. Nothing scrolls sideways.
- The work bar can now be pressed while the sheet is open. The calculator, the scratchpad, a hint, Read and the menus all come up over the sheet, not under it.

**What the note does not say, and the owner should hear.** The note says the question gets the rest of the screen and scrolls there, with Submit in reach. On a small phone the header and the task use up nearly all of that rest:

| Phone, sheet open | Height left for the work | Answer box |
| --- | --- | --- |
| 390 by 844 | 197px | in sight |
| 390 by 700 | 114px | in sight once pressed |
| 360 by 740 | 43px | a strip |
| 375 by 667 | 19px | not in sight |
| 360 by 640 | 16px | not in sight |
| double text, all three upright phones I tried | 16px | not in sight; at 360 by 640 the sheet also covers most of Submit |

Making the task smaller helps at 390 and at 360 by 740; it does almost nothing at 375 by 667 and 360 by 640. A student there can read the task beside a formula, but must close the sheet to see what they type. That is no worse than main, where the sheet covers all of it, so I do not hold the patch. The lane should put these limits in the note, and could do it in the third patch, which goes on top.

**Tests and faults:** 40 of 40 tests that touch this file. `assignmentReferenceSheetRoom` passes all 20 of its cases. Faults planted: 8, and 7 went red (5 in the platform tests, 2 only in the browser check). The one that did not: the sheet no longer hearing the screen turn. It does work, I turned it by hand, but no test holds it. The changed test is not looser. The lane reports the whole suite: 22,161 run, 22,159 passed, 0 failed, 2 skipped; I did not run it again.

**Not run:** the whole suite, CI's browser checks (the lane owes them), the rules suite, build:firebase, a real phone with its own keyboard, Firefox, Safari, the dark theme, and Work View by my own hand (the lane's check covers its keypad there).

**The question to put to the owner:** on a phone, may the reference sheet take the lower part of the screen (the right half when held sideways) and leave the question in sight above it, where today it covers the whole question? On a small phone, or with very large text, only the task stays in sight, and the student closes the sheet to see their answer box.

### Row 167, two patches for a question that closes on a miss, read 2026-12-23

Read at `claude/lane-polish-row-167-action-center-phone` @ `dc2d556a2`, rebuilt on main `2e9ff54b9`. Trees as the lane states. Ledger 0, lint 0, and 0 first-load bytes by content for each. **The lane says neither is final:** its CI browser checks were running and its full suite had not run on these two.

| Patch | sha256 read | Tree | Verdict |
| --- | --- | --- | --- |
| VERDICT-READABLE-IN-DARK | `fdacc968d1bec5d8b0cf40819d26e78ac58cb9a83f293ce82098b224167c5415` | `c45f58e42fbbb7680cf97df17ce3bc20452e7e8f` | **TAKE**, once the owner says yes and the lane's full suite is in |
| VERDICT-IN-SIGHT-ON-A-PHONE | `003ec383f306ced09dd3482770f370a75f8a3904be4938ec1575f6000208cef6` | `5dc0792fcc1553747f33133c5ea945912ea85389` | **TAKE WITH CHANGE**, once the owner says yes. Replaced: see B above |

**Readable in dark.** Two colours in one place. "Incorrect — review below" goes from 1.34 to 1 to 8.89 to 1 in the dark theme, and stays at about 6.7 in the light one, measured from the drawn colours on the lane's test page. Both faults I planted went red.

**In sight on a phone: why a change is needed.** The patch acts once for each card, but a question that was already closed when it is opened has not used up its once, because opening it moves nothing. So a student who comes back to a closed question, scrolls down the solution and touches it is thrown back up to the verdict. The note says touching the solution later moves nothing.

| Reopened, read to the end, then touched | Main | The patch | With the change below |
| --- | --- | --- | --- |
| 390 by 844 | jumps up 501px, to the top of the solution | **jumps up 768px, to the verdict** | stays |
| 360 by 740 | jumps up 705px | **jumps up 972px; the solution is just under the work area** | stays |
| 844 by 390 and 768 by 1024 | jumps up | jumps up, as main | stays |

After a tall tool the jump would be longer still.

**The exact change**, in `src/components/student/MobileViewportContainer.jsx`, where a pressed drawing surface is already left alone:

```js
const pressedDrawing = target?.matches?.('.mathmaster-touch-surface, .mathmaster-closed-question-card')
```

I built it: the touch moves nothing at every size above, the first and the second time, and the page still stops at the verdict when a question closes. It costs 0 first-load bytes, `closedVerdictChip` passes, and so do 353 tests in the 43 files that name this code. It also cures the same jump on main at 768 wide and on a phone on its side, so the note's "768 and wider does not change" needs a word about that. The new test should reopen a closed question and touch the solution for the first time; today's check only touches it after the close.

**What I saw otherwise**, in the made-up school, Classwork 1, three misses, main beside the patch. [Picture at 390](ll-audit-student-polish-pictures/verdict-in-sight-390.png): main; the patch; reopened and scrolled; then touched.

- It is a real improvement. On main a student at 390 or 360 is left at the foot of the solution, past its steps and its answer. With the patch they see the verdict, their own answer marked, and at 390 the start of the solution.
- **The lane's first question, the solution further away.** At 360 the work area ends exactly where the solution begins, so only the words "review below" say it is there. At double text it is just under the area too. The keyboard's place is then on something off the screen until the next key. I would accept this, since "review below" says where to look, but the owner should know it.
- **The second question, a way back in that should act again:** none should. The one way back I found is the fault above.
- **The third, `scrollTo` ending a smooth scroll:** it holds in Chromium at every size. Firefox and Safari are not in this container, so it is not known there.
- At 768 by 1024, 844 by 390 and 1366 by 768 the page lands where main lands.

**Tests and faults:** 155 of 155 related tests pass with both patches in. `closedVerdictChip` has 72 checks, all passing; on main, 13 fail. Faults planted: 8, all red (6 and 2). The two patches go on together cleanly.

**Not run:** the whole suite, the rules suite, build:firebase, Firefox, Safari, a real phone, and a graph question closed in the app (the climb back from a tall tool was read in the code and in the lane's unit test only).

**The questions to put to the owner**

1. In the dark theme, may "Incorrect — review below" sit on a dark ground, so it can be read?
2. On a phone, when a question closes on a miss, may the page stay where "Incorrect — review below" can be seen, even though the student must then scroll down to the worked solution?

### Batch 3, five patches, read 2026-12-23: all TAKE, once the owner says yes

Read at `claude/lane-polish-student-screens` @ `5e4504be7`, rebuilt on main `2e9ff54b9`. Trees as the lane states. For each: ledger 0, lint 0, **0 bytes by content on sign-in and both Homes**, no server function, no grade, no words changed.

| Patch | sha256 read | Tree | Verdict |
| --- | --- | --- | --- |
| PHONE-TASK-FRACTION | `da50cbf9746b895ba650793d5199868a3e164e6c557e67eed1b290e898b28c7b` | `ce5d2269ec9744a24d5a5305897b4c3adb209bce` | **TAKE**, once the owner says yes |
| GRADES-BOXES-APART | `74da28d671f46539bfd01cef34a3fa27b624be936126502bf3e8e6e574583134` | `8d75dd459d5fef866bc0785e09df095b98bb616b` | **TAKE**, once the owner says yes |
| WORDS-START-AT-THE-LEFT | `283dccb7ef4f3b9dd150cd6b8f34ffb9d2796791bdca4a2b8e355af668e28181` | `3381a001027ad81ce511911d582e8d1b83674272` | **TAKE**, once the owner says yes |
| F57-TAB-WHILE-LOADING | `48d8d8abd227bf430bdd74655a9df2f97301ac818f4859db41aa063fb6da19bf` | `c29154341f650e11f789d27104c923625db270db` | **TAKE**, once the owner says yes |
| BLANK-POWER-RAISED | `1b405074d6461c59aae9deaba35924dfc965d153f8f8f82ce345d9bad99e1228` | `3a9c62d86ee8062c96aa33b800b13b7ea451ba97` | **TAKE**, once the owner says yes |

**What I saw**, main beside all five together, at 1366 by 768 light and dark, 390 by 844, and 390 by 844 at 200% text. Nothing scrolls sideways.

- **Phone fraction.** On main the 8 reaches 3px past the top of the Vocabulary button; with the patch it ends 5px above. The answer box starts 8px lower. This holds for any phone task with mathematics in it, not only a fraction. The laptop does not move.
- **Grades.** The gap goes from 0 to 18px, and the page is 18px taller. "Nothing new" gets the same room. [Phone, before and after](ll-audit-student-polish-pictures/batch-3-phone-fraction-and-grades.png).
- **Words at the left.** My Math Path goes from 34 centred lines to 1, with the page the same height. [Laptop, before and after](ll-audit-student-polish-pictures/batch-3-path-left.png). Still centred, and outside what the note claims: one line lower down, "Open whenever you want. Your 4 weekly sessions above…" (`MyMathPathApp.jsx:759`), the yellow notice when a session cannot start, and the red line on Tests & Exams when tests cannot load.
- **Tab while loading.** I compared where the cursor lands on main and with the patch, opening a question seven ways: Home's Continue by Enter and by mouse, Recovery by Enter, Next by Space, Next pressed with no key or mouse heard, and a practice test resumed by Enter at both sizes. Six are the same. **The one that differs:** after Tab to Next, a press that sends neither a key nor a mouse press leaves the student on Next, where main puts them in the answer box. I made that press by script. Some screen readers and switch devices may press this way; I could not try a real one. Main's own rule listens for the same events, so I do not hold the patch for it. A small later change would be to count a click too.
- **Raised question mark.** Measured level with the power beside it, at both sizes. LaTeX labels are untouched, and the wording read aloud is unchanged.

**Tests and faults**

- 1,525 of 1,526 tests in the files that touch these five pass (some files count for more than one patch). The one that does not is `testCycleCertification`, which needs the emulator and stops the same way on main.
- In the browser, all pass with the patches: `sides` 10, `loading`, every other scene of the focus race (window, echo, tab, quiet, press, keys, newer, typing, switch, workview, and `repeat`, which the lane had not run), the phone keyboard walk, `mathSpeech`, `studentGradesRaise`. On main `sides`, `loading` and the phone keyboard walk fail as they should. With their fix taken out, `mathSpeech` and `studentGradesRaise` fail too.
- Faults planted: 13, and 12 went red (11 in the platform tests, 1 only in the browser's `loading`). The one that did not: raising only the first question mark when a label has two.
- No test is looser. `studentGradesRaise` is stricter: it now draws the real "What changed" list, where a stand-in with its own margin hid the fault.
- The lane reports the whole suite on all 21 patches together: 22,184 run, 22,182 passed, 0 failed, 2 skipped. I did not run it again.

**Not run:** the rules suite, build:firebase, Firefox, Safari, a real screen reader, a Test question in the phone card (the practice test I could open does not use that card), a My Math Path session's first question (the made-up school has none ready), the Rational Exponents lesson itself (the label was seen on a test page).

**The questions to put to the owner**

1. On a phone, may a task with mathematics in it have a little more room under it, so the bottom of a fraction is not cut?
2. On Grades, may there be a gap between "What changed" and "Ways to raise your grade", which touch today?
3. On My Math Path and Tests & Exams, may the headings and lines start at the left, as on Home and Grades, where some are centred today?
4. If a student presses Tab to reach a button while a question is loading, may they stay on that button, where today the cursor jumps into the answer box?
5. In a label such as "x⁵ · x³ = x?", may the question mark be raised, to show that the power is what is asked for?

### NOT TO BE TAKEN, THE LANE WITHDREW THIS CUT: STUDENT-PAGES-FILL-THE-WINDOW `a25556cb…4030` (question screen lane, row 33, student half), read 2026-12-23: TAKE WITH CHANGE, once the owner says yes

**The lane is making a new cut** with the rule moved to `src/App.css`. Its message reached me after I had finished this one. What follows is about the withdrawn cut; the new one gets its own reading.

- sha256 read: `a25556cb0cf81fe933fea587f80ab564f2acd47cad8f5959d85d90151b584030`. It stands on the teacher half, POLISH-33-PAGE-WIDTH `7611b7ad…09a5`, and cannot land without it. On main `2e9ff54b9` plus that half (tree `7548b7816997`), the tree after is `27bd9d4e1ebb457a5f6e7b44ba7608e3e563905b`, as stated.
- Ledger 0 against the teacher half, lint 0. First load by content, its own bytes: **19 more on sign-in, 1 more on each Home**. The budget passes.
- The product change is two style rules. No grade, no word, no server function.

**Why a change is needed.** The note says windows of 1126px or less and phones do not change. They do: the 1px line at each side of the page goes, so every page gains 2px, and some lines of text break in new places. At 390 by 844, against the teacher half:

| Page | Height before and after | Things that moved |
| --- | --- | --- |
| My Math Path, Practice History | 5725 to 5785 | 145 |
| My Math Path | 4210 to 4190 | 40 |
| My Math Path, Mastery Overview | 2 more | 50 |
| My Rewards | 1056 to 1038 | 10 |

Nothing scrolls sideways and nothing is cut, but the brief is that nothing moves at phone width. The teacher half does the same to sign-in and the teacher's screen, because it is one rule.

**The exact change**, in `src/index.css`: put the rule inside a width limit.

```css
@media (min-width: 1127px) {
  #root:has(.mm-dashboard-shell, .mm-login, [data-authenticated-student-shell]) {
    width: auto;
    border-inline: 0;
  }
}
```

I built this and walked it. At 390 by 844 light and dark, 768 by 1024 and 820 by 1180, **nothing moved and nothing changed size** on any page both walks reached. At 1366 by 768 it matches the patch as sent. Both edited tests and the 85 related test files still pass (794 of 794). It costs 12 more bytes on each of the three first loads, so the patch's own would be 31, 13 and 13. The ledger will ask for the hunk to be recorded again. If the lane would rather keep the 2px, the note has to say so and the owner has to be told phones move.

**What I looked at**, teacher half against this patch, on the made-up school: Home, Assignments, Grades, a result, My Rewards, Tests, My Math Path with its five tabs, browse and a session's start page, Warm-Up, Classwork and Practice questions, the Live Challenge lobby and a round, the Recovery card and a Recovery question, a secure Test, and the teacher's "View as Student".

- **1366 by 768, 1366 by 633 and 1920 by 1080, light; 1366 by 768 dark; 1366 by 768 at 200% text:** the page reaches both edges, nothing scrolls sideways, nothing is newly cut. What is on the page keeps its width, except a lesson question, 36px wider.
- **Secure Test** at 1366, 1440 and 1920, with no tool, the reference sheet, the calculator, and both: no word is under a tool in any of the twelve. At 1366 with both open the question is the same width as before. **One thing to know:** the question now centres in what is left of the whole window, so opening one tool moves it further: at 1920 by about 220px to 240px, where it was about 20px to 40px.
- **A wide tool at 1920:** the page was 1560px, now 1920px. The tool keeps its own limit of 1480px.
- **My Math Path at 1920:** the title goes to the far left and the buttons to the far right, while the page under them stays in the middle. [Before, above; after, below](ll-audit-student-polish-pictures/fill-the-window-path-1920.png).

**Tests and faults**

- The lane's `pageFillsWindow` in the browser: 4 of 4 fail without the patch, 4 of 4 pass with it. `secureExamToolFocus`: 79 of 79.
- Faults planted: 5, and 4 went red. The one that did not: putting the side lines back. No test I ran holds that they are gone.
- **The edited tests are not looser.** The names in the rule are still held exactly, three instead of two. The 1560px check became a check that no page limit comes back, and the 1126px column is still held for every other screen.
- Two comments are now out of date and should be put right with this patch or the squeeze lane's: `src/platform/assessment/examToolLayout.js:17` and `tests/platform/examToolLayout.test.mjs:31` still say the app is a 1126px column at 1366.

**Not run:** the whole suite, the rules suite, build:firebase, Firefox, Safari, 200% text with my change, the secure Test on a phone by picture (only by its keyboard test), and the new student view, read in the code only: it already sets the same full width itself.

**The question to put to the owner:** on a laptop or a large screen, may a student's pages fill the window from edge to edge, with no blank strip down each side? What is on the page stays in the middle at about today's width. On a very wide screen the My Math Path title and buttons move out to the two edges.

### CHANGED TO TAKE WITH CHANGE, SEE THE TOP OF THE PAGE: GRADES-CAUGHT-UP (teacher first hour lane), recut, read 2026-12-23: TAKE, once the owner says yes

- sha256 read: `370ca61537410a90c89f49e0406ad3999e1bf41a65b122d86b822eac8c9074b4`. Tree on main `2e9ff54b9`: `cae79d599c546e48633b364ea40bf9c1aa14d34e`, as stated. It replaces `8065012a…e480`, whose verdict is further down.
- First load by content 0 on all three. Ledger 0, lint 0.
- **The change I asked for is made**, and nothing else under `src/` moved: a Test waiting for its teacher no longer counts as open work. The words are the same.
- **Its new test** takes a Test through eight stages by the app's own rules, and fails with the first cut's rule. I added the stage it leaves out, a Review still to do: Grades then says there is open work, which is right.
- Faults planted: 6, all red. 79 of 79 tests that touch Grades and its list. `studentGradesRaise` passes in the browser at 1366 by 768 and 390 by 844.
- **Not run:** the whole suite on this cut. The lane's full gates are queued and not in; its 22,158 passes were on the cut before. Also not run: the rules suite, build:firebase, Firefox, Safari.

**The question to put to the owner** is the one already asked below: when nothing can be made up but a student still has open work, may Grades say "Nothing to make up right now. You still have open work in Assignments." instead of "You're all caught up"?

### Batch 2, four recuts, read 2026-12-23: all TAKE, once the owner says yes

Read at `claude/lane-polish-student-screens` @ `fdd08e222`, rebuilt on main `2e9ff54b9`. Trees as the lane states. Ledger 0 and lint 0 for each. These replace the four TAKE WITH CHANGE verdicts in the batch 2 table below; the other six patches of batch 2 are byte for byte the ones I read.

**Bytes are each patch's own.** By the lead's ruling a patch may not lean on another's saving, so my earlier condition that rows 266 and 212 land after ROW-23 is withdrawn.

| Patch | sha256 read | Tree | Its own bytes on each Home | Verdict |
| --- | --- | --- | --- | --- |
| SHARES-ADD-TO-100 | `375459e62e779c8be40f5dcf0012c1c2f5d997340f5a7376b7fd6928d065b0ef` | `f120e5d201aa6346eb083bccb6de502e0b4475bc` | 0 | **TAKE**, once the owner says yes |
| ROW-210-ROUND-NOT-DRAWN | `8890af027824796622d55b1d62c636ce32439083201cc78746a9a987429ee237` | `15590653f8b203b7f9cda125748e6ab24ad88f69` | 0 | **TAKE**, once the owner says yes |
| ROW-266-TEST-NOT-TAKEN | `74e09b6e55379baf9a13f1319fed645abd9fe7ef720276ec929a16373bf104b9` | `14f660d69fc9c0736282e36487e1eb0763e3d9c7` | 1 fewer | **TAKE**, once the owner says yes |
| ROW-212-PRACTICE-SPELLING | `268dedcbdffa1896a6d9945814bcf18a7166009bf05b6488f2bf6be9aca3f8f2` | `913b4fa98c3cc5a577dff32d55de8698c8689a46` | **1 more** | **TAKE**, once the owner says yes to the words and to the 1 byte |

- **Row 266 is new code, and I read it as new.** To save bytes it rewrites six more lines that work out what Grades shows. I ran main's version and this one side by side on 85,248 made-up cases: a Test at every stage, with and without scores, a teacher's own grade, a held grade, a held Recovery, excused, paused, locked, late and closed, and an ordinary lesson in the same states. Every field came out the same but one: the sentence for a Test not taken yet, in 288 cases, which is the change it is for. No grade, average or button moved.
- **Row 266, excused:** the check I asked for is there, and goes red when that part is broken.
- **Shares:** the rule is the one I wrote out, in a file of its own. A row that already adds to 100 is left alone, and its test tries every split of 0 to 12 in four sections.
- **Row 210** ends at "Tell your teacher." **Row 212** changed only its note, which now names the one line a teacher reads too.
- **Faults planted: 9, and 8 went red.** The one that did not: no test in the two files I ran holds a teacher's own grade on a Test that is not released. The 85,248 cases cover it, and the gap is on main too.
- **Tests:** the 25 files that use the Grades model, 393 of 393; the files that name the shares, 80 of 80.
- **Not run on the recuts:** the whole suite (the lane's is running, and the lane says nothing is ready until it ends), a browser, the rules suite, build:firebase.

The questions for the owner are the ones listed under batch 2 below, unchanged. For row 212, add: it makes Home's first load 1 byte larger.

### REPLACED BY THE RECUT ABOVE, kept for the record: GRADES-CAUGHT-UP `8065012a…e480`, read 2026-12-23: TAKE WITH CHANGE, once the owner says yes

- sha256 read: `8065012a6e39783d3b3dd24c31d927b498cb26194b0cf4e32e4b10a0499ce480`, `slice-patches/grades-caught-up.patch` on `claude/lane-review-teacher-first-hour`. Trees rebuilt: `143559eb305e0d58ad7302bc8c3837a21cea1215` on main `e9327740c` and `5744e22607a9cab1d8f9bf0b59ff85a0f8291063` on main `2e9ff54b9`, both as stated.
- First load by content 0 on sign-in and both Homes. Ledger 0, lint 0. No grade and no server function changes.

**Why a change is needed.** For a Test, the patch goes by the row's Start button, and that button is there even while the student can do nothing. I ran the app's own rules for eight stages of a Test:

| Stage of the Test | Can the student act? | With the patch | With the change below |
| --- | --- | --- | --- |
| Review done, the teacher has not opened the Test | no | **"You still have open work in Assignments."** | "You're all caught up" |
| Test ready, or in progress | yes | still open work | still open work |
| Corrections to do | yes | the list is shown | the list is shown |
| Submitted, retest being prepared, or passed | no | "You're all caught up" | "You're all caught up" |

**The exact change**, in `src/components/student/StudentGradeCenter.jsx`: in `hasOpenWork`, `(today && !today.testCycle` becomes `(today`. The dashboard already works out whether a Test can be worked on now. The comment and the check in `gradesCaughtUp.test.mjs` that says a Test's row button is the answer then need turning round: a Test that cannot be worked on now is not open work. I tried the change on all eight stages. The recut has a new hash, and I need to read it again.

**The question to put to the owner:** when nothing can be made up but a student still has open work, may Grades say "Nothing to make up right now. You still have open work in Assignments." instead of "You're all caught up"?

**What the lane asked**

- *Are the two edited tests looser?* No. (**Wrong for the browser check, see the top of the page.**) The browser check asks for the new words and refuses the old ones, where it only asked for the old ones. The other still pins the whole line that draws the list, with the new property in it.
- *Open work when nothing can be done, or the reverse?* For a Test waiting on the teacher, yes, as above. For ordinary lessons I found none by reading: work that is finished, excused, closed by the teacher, settled by a teacher's grade or waiting for a section to open is left out.
- *Only a Recovery left:* the dashboard counts that as work the student can do, so the sentence is true if it is ever shown. I read this and did not run it.

**What ran.** Its tests and the other Grades tests: 67 of 67. Faults planted: 9, all red. `studentGradesRaise` in the browser at 1366 by 768 and 390 by 844: 2 red on main, passes with the patch. **Not run:** the whole suite (the lane reports it green on `e9327740c`), the rules suite, build:firebase, Firefox, Safari. The sentence was seen on the test page, not in the running school.

### ASSIGNMENT-SHEET-BESIDE-QUESTION (secure Test squeeze lane), read 2026-12-23: TAKE, once the owner says yes

**It lands only together with ASSIGNMENT-SHEET-ON-A-PHONE**, by the lead's rule. That one is now read: see the entry above.

- sha256 read: `d64ab76431fa485f3b589b3add9757138d87f19c4d0a5c0b0566152ee4b8fd76`. Trees rebuilt: `e094a0e7ad4181c2980f047550edf77a35d0d5bf` on main `e9327740c`, as stated, and `882c5334fc4ab90f7598fd13079b3daf59812abb` on main `2e9ff54b9`.
- First load by content 0 on all three. Ledger 0, lint 0. One file under `src/`.
- **It does what it says.** Its browser check misses at 3 of 6 sizes on main (768 by 1024, 780 by 439, 844 by 390) and passes at all 6 with the patch. At 820, 1024 and 1366 the question is the same width as before. On main at 768 and at 844, a press on the answer box was refused because the sheet lay over it; with the patch it can be typed in.
- **Turning the screen with the sheet open** works both ways on a tablet, and from sideways to upright on a phone. Closing it gives the question back exactly what it had.
- Faults planted: 3, all red. The tests that name the sheet: 61 of 61.

**The question to put to the owner:** on an upright tablet, or a small screen held sideways, may the reference sheet sit beside the question, which gets narrower, instead of lying over half of it?

**Worth knowing, not from this patch.** In Work View at 768 wide the sheet still covers part of the answer box; main does the same. The sheet's Close button runs a few pixels past its own edge on a test page, with and without the patch.

**Not run:** the whole suite (the lane reports it clean), the sheet and the graphing calculator open together (my script could not find the calculator's button), the real assignment screen (I used the lane's test page with the real question engine), text at 200%, touch, Firefox, Safari, the rules suite, build:firebase.

### Batch 2 of the student screens lane, read 2026-12-23: ten patches

**Four of these were recut: SHARES-ADD-TO-100, ROW-210, ROW-266 and ROW-212. Their verdicts are in the entry above, and what is said here of their hashes, bytes, changes and landing order is out of date.**

Read at `claude/lane-polish-student-screens` @ `f7a1ec456b839e5ec1400decbcec37e5d074925c`, rebuilt on main `2e9ff54b9927ae09a6f1065fd8adde3a4ac47be6`. Every tree matches the one the lane states. The switch ledger exits 0 for each. Lint 0 on the ten together. No server function changes.

| Patch | sha256 read | Tree | Bytes on each Home | Verdict |
| --- | --- | --- | --- | --- |
| ROW-368-PATH-SAYS-NOT-CORRECT | `2087411386d3e77570fa544b304d1f96a95ce6d018c8b0a8e6bc38cf07fb1061` | `84358801cea7` | 0 | **TAKE**, once the owner says yes |
| ROW-180-WAITING-BUTTONS | `02b3becdcab530cb8a8945811968eaee772cc7d2d685c25091b6c83837783125` | `4117dfa9b9ad` | 0 | **TAKE**, once the owner says yes |
| ROW-109-LIVE-NOT-CORRECT | `f2e191f93847b2e551b34924b72c9c494e3743c7c9e928033b2b8bac9e074613` | `020298e3e3b2` | 0 | **TAKE**, once the owner says yes |
| ROW-235-PATH-COULD-NOT | `81375b6e167264355a9d02ff436737208889a9011870782e0508c03ec930d8c8` | `10cb477370ea` | 0 | **TAKE**, once the owner says yes |
| ROW-266-TEST-NOT-TAKEN | `60fafa5a8c58e432591e1cf47ed2f97cb34cae54b36e4811bd3f9770eecd2b40` | `ada56b87bb5a` | **+18** | **TAKE WITH CHANGE**, once the owner says yes |
| SHARES-ADD-TO-100 | `009faa3aeb9ab0b14b2118c8ede8778337d94b6a2e3a7e31b463acb21725c64a` | `b597a5ab370e` | **+9** | **TAKE WITH CHANGE**, once the owner says yes |
| ROW-210-ROUND-NOT-DRAWN | `306dc5aab06c8207651b611142c9be7775d3904d278712f68b7675fe16849ec2` | `5631a8d79710` | 0 | **TAKE WITH CHANGE**, once the owner says yes |
| TIED-MEDAL | `ce8e84edb26c28c8b27f7f1074990d98daa0080d87150e05f0ea2af342b95b23` | `4783ad112800` | 0 | **TAKE**, once the owner says yes |
| FOCUS-ON-ONE-BOX | `f89449ad5af4d4f0f029ff377e8c006c97760513c9c649253e63c53508ada5ee` | `8f2f731aee3e` | 0 | **TAKE**, once the owner says yes |
| ROW-212-PRACTICE-SPELLING | `38f7ae2a20b18bfdb1886b66691a62f534c26e3efa55502a413079b7ceea15fa` | `fa5417159db7` | **+1** | **TAKE WITH CHANGE**, once the owner says yes |

**The changes**

- **SHARES-ADD-TO-100.** The rounding rule changes shares that already add to 100, and makes them less true. A lesson worth 2, 8, 10 and 3 points shows 9, 35, 43 and 13 on main, which is right and adds to 100; the patch shows 9, 34, 44 and 13. Of 50,625 splits of whole points I tried, 4,241 were right on main and are changed. The note does not say so. The change: put the rule where the number is printed, in `src/components/student/GradeSectionBreakdown.jsx`, and leave `studentGradeCenterModel.js` alone. Round each share down, then give the points left over to the shares that lost most. I built that: 9, 9, 73 and 9 still comes out right, no split of 83,521 was more than a point off or failed to add to 100, no share that was right is changed, and it costs 0 bytes on Home instead of 9. The code:

```js
export const wholeShares = (shares) => {
  const parts = Object.entries(shares || {}).map(([key, share]) => ({ key, size: Number(share?.possibleWeight) || 0 }));
  const all = parts.reduce((sum, part) => sum + part.size, 0);
  if (!(all > 0)) return {};
  for (const part of parts) { part.exact = (part.size / all) * 100; part.whole = Math.floor(part.exact + 1e-9); }
  const over = 100 - parts.reduce((sum, part) => sum + part.whole, 0);
  [...parts].sort((a, b) => (b.exact - b.whole) - (a.exact - a.whole)).slice(0, over).forEach((part) => { part.whole += 1; });
  return Object.fromEntries(parts.map((part) => [part.key, part.whole]));
};
// and where it is printed: {wholeShares(shares)[key]}% of this grade
```

- **ROW-210-ROUND-NOT-DRAWN.** "…and be ready for the next round" is not true on the last round. The change: end the sentence at "Tell your teacher."
- **ROW-266-TEST-NOT-TAKEN and ROW-212-PRACTICE-SPELLING.** The code is right as it is. They add 18 bytes and 1 byte to Home's first load, and the rule is that nothing is added. The change is the order: neither lands before ROW-23-ONE-CONTINUE, which takes 72 off. For 266, please also add one check that an excused Test keeps its own sentence: I loosened that part of the rule and no test went red.

**The question to put to the owner, one for each patch**

1. Row 368: on My Math Path, may a wrong answer say "Not correct · 2 tries left" first, and an answer with some of it right say "Partly right"? The second tells a student that part of the answer is right, which this screen does not say today.
2. Row 180: may "Check my answer" and "Lock In Answer" be dark grey on pale grey while they wait, so they can be read?
3. Row 109: in Live Challenge, may a wrong answer say "Not correct" instead of "0% credit"?
4. Row 235: when My Math Path's server fails, may it say "Try again in a moment. If it keeps happening, tell your teacher this number: path-4821." and drop the words about an administrator?
5. Row 266: may a Test not taken yet say "Not counted yet — nothing has been recorded for this assignment." instead of "this assignment has no gradeable questions"?
6. Shares: may the section shares under a grade be rounded so that they always add to 100%? Two sections of the same size can then differ by one, such as 34%, 33% and 33%.
7. Row 210: if a Live Challenge round cannot be drawn, may the student read "This question can’t be answered here. Tell your teacher."?
8. Tied medal: may the medal for a tie be wider, so "T-1st" fits on one line?
9. Focus: may a question with one answer box stop saying "Focus on: Expression for y."?
10. Row 212: may students read "practice" and "colors" in the American spelling?

**What the lane asked**

- *Row 266, every other state keeps its sentence.* Yes in the code: it changes only the "no gradeable questions" reason, only for a Test, and only when no stage says it was sat.
- *Focus, a tool that reports one part.* Several do: card pairings, both roots, a graph on its target, a factor pair. What goes is a label such as "Focus on: Card pairings correct.", which tells the student nothing more. The message about the student's own mistake stays.
- *Row 212, did anything but words move?* No. I read every changed line. Keys such as `practised` and `ready_not_practised` are untouched, and no translation is looked up by these words. One line a teacher reads changes too ("Student can practice this", in the college and career tab), although the note says teachers' screens are left.
- *Rows 109 and 235, is each sentence true whenever it can appear?* Yes. Row 109 uses the end-of-game recap's own rule. In row 235 one form still says "the next secure question", which is an odd word for a student but was there before.
- *Row 368.* If sending an answer fails after an earlier miss, the earlier "Not correct" stays on screen beside the error, as the earlier explanation does today. The count of tries is still right.
- *Tied medal.* Measured at three sizes: "T-1st", "T-2nd" and "T-3rd" break over two lines and spill on main, and fit on one line after. An untied "2nd" can grow by one to three pixels, depending on the font; the note says untied medals do not change.

**Faults planted: 13, and 12 went red.** The one that did not is the excused Test above.

**The lane's browser checks, run by me at laptop and phone size**

| Check | On main | With the ten |
| --- | --- | --- |
| `showTheStep` (rows 368 and 180) | 4 red | all pass (155) |
| `liveChallengeChoiceKeyboard` (rows 109 and 180) | 4 red | passes |
| `pathSessionEnd` (row 235) | cannot load on main, as the lane says | passes |
| `submitAndFinishJourneys` (focus) | not run on main | all pass (53) |
| `myMathPathProgress`, `pathTopicBrowser`, `afterLastMiss` (row 212) | not run on main | all pass. The last (328 checks) was run on row 212 alone: its first run ended early because I had shut the test server |

**Automatic tests on the ten together:** the 401 platform test files that the patches change or that name a changed file, 4,417 tests: 4,416 passed, 1 failed. The failure is `testsAffected`, which fails the same way on plain main here because this container's copy has a short history.

**Not run or not seen:** the whole platform suite (the lane's second full run covers it); the rules suite; build:firebase; Firefox and Safari; the other browser workflows. I did not open row 266, row 210 or the shares on a screen: I read and ran their code. In the browser I ran the ten together, not each alone, except as said for row 212.

### INTERVAL-KEEPS-BOTH-ENDS, fourth cut, read 2026-12-23: TAKE, once the owner says yes

This replaces the verdict below, which was on a cut that is now withdrawn.

- sha256 read: `b56985893d5c43bf123b2d8369c8b93cef7dfecbeba01506d906805ad3f026f4`, at `claude/lane-polish-student-screens` @ `e12c013e`. Tree on main `2e9ff54b9`: `a423dbafa830ff260cab42742139526a7b6d96f1`, as I rebuilt it.
- It is the third cut (`d7e5a7de81ba7170b4646bba420eac9979ab1d8eb082f46d911faac1cbc267aa`) with test lines added and nothing else: I compared the two line by line. What I say below about the screen, the first load and the ledger was run on the third cut.
- First load by content 0 on all three. Ledger 0, lint 0.
- **The fault I found is cured**, in a better way than the change I wrote: "(domain: [0, ∞))" and "([0, 3) ∪ (5, 8])" are drawn as written.
- **No choice stands out.** I had said the heavier brackets were only a matter of looks. The worksheet lane saw what I missed: they could point at the right answer. I set closed, open and half-open choices side by side, with whole numbers, letters and fractions, and their brackets look the same in weight and height. [Picture](ll-audit-student-polish-pictures/interval-third-cut.png)
- **Read aloud** says the right ends for every mixed and closed form I tried: whole numbers, negatives, fractions, letters, roots, unions and "x ∈". The patch does not touch it. An open interval is read as a point; that is on main today and is in my polish notes.
- Of the 1,498 stored strings with a square bracket, 233 go from wrong to right and none from right to wrong. In 150,000 made-up strings, none that main drew rightly came out wrong.
- Its 7 tests pass, and its browser check passes at both sizes. Faults planted: 6, and 5 go red on this cut. The added lines hold the intervals inside round brackets and the pair with no comma, which I had asked for. The one that stays green leaves the closing bracket as typed, and the tests find it is still drawn.
- Not run: the whole suite on it, the rules suite, build:firebase, Firefox, Safari, dark mode.

**The question to put to the owner:** when a question shows an interval such as [0, ∞), may it be drawn with both its brackets, as it is written?

### WITHDRAWN CUT, kept for the record: INTERVAL-KEEPS-BOTH-ENDS `42d5776b…3228`, read 2026-12-23: TAKE WITH CHANGE, once the owner says yes

- sha256 read: `42d5776bb0750c4d1e775e1ccb8b0d794fae217f0e78ee3b7bc3184da89a3228`, at `claude/lane-polish-student-screens` @ `56a99ea26`. Main `e9327740ce0d`. Tree rebuilt: `01ea5eedf103f21079608359af04fec643775d72`, as stated.
- First load by content: 0 on sign-in, the student Home and the teacher Home. Ledger 0, lint 0. No grade, stored answer or spoken word changes.

**Why a change is needed.** An interval with two different ends, inside another pair of round brackets, is worse with the patch than on main:

| Written | On main | With the patch | With the change below |
| --- | --- | --- | --- |
| (domain: [0, ∞)) | (domain: 0, ∞)) | **nothing at all** | (domain: [0, ∞)) |
| ([0, 3) ∪ (5, 8]) | (0, 3) ∪ (5, 8]) | **nothing at all** | ([0, 3) ∪ (5, 8]) |
| (x ∈ (0, 5]) | (x ∈ (0, 5])) | (x ∈ ”(”0, 5”]”)) | (x ∈ (0, 5]) |

Seen in a browser at 1366 and 390. MathLive counts brackets even when they are quoted, so its reader loses its place, and in the first two it never finishes. No lesson stored in the repository has this shape today; a teacher's own question could.

**The exact change**, in `intervalEndsToMathMarkup`, `src/mathDisplayFormat.js`. Replace the line `if (matched ? … : !start.comma) return;` with:

```js
      if (!start.holdsMended && (matched ? !/^\[\s*[A-Za-z]/.test(text.slice(start.index)) : !start.comma)) return;
      // The reader counts brackets, quoted or not: a pair round a mended mixed pair is written the same way.
      if (open.length && (!matched || start.holdsMended)) open[open.length - 1].holdsMended = true;
```

and add the three values in the table to the first test in `intervalEndsDisplay.test.mjs`. With this change the patch's own 5 tests and its browser check pass, and all three draw rightly. [Main at the left, the patch with the change at the right](ll-audit-student-polish-pictures/interval-main-and-with-the-change.png). The patch then has a new hash and tree, and I need to read it again.

**The question to put to the owner:** when a question shows an interval such as [0, ∞), may it be drawn with both its brackets, as it is written? The mended brackets look slightly heavier than the usual ones.

**What the lane asked**

- *Brackets that are not an interval.* I ran all 1,498 strings with a square bracket in the repository's lesson, bank and test files through MathLive before and after. 261 change. 233 of them go from wrong to right, and none goes from right to wrong. The other 28 are sentences and blanks such as [[width]], which are wrong either way as plain math. Forms such as 6[x²(x + 5) − 4(x + 5)] and [A]⁻¹ are mended too.
- *A value that holds a quotation mark* is left alone, as said, and a test holds it.
- *Does it look right?* Yes at reading size. The mended brackets are a little bolder, and a little space follows one that comes after a word or a sign.

**Tests.** The lane's browser check is red on main and green with the patch, at both sizes. 47 platform test files that touch this drawing: 519 of 519. **Faults planted: 8, of which 6 went red.** One of the two that stayed green changes nothing that is drawn. The other shows a gap: no test holds that a pair such as (a + b], with no comma, is left as written.

**Not run:** the whole platform suite, the rules suite, build:firebase, Firefox, Safari, dark mode.

### Batch 1 of the student screens lane, read 2026-12-23: five patches, all TAKE once the owner says yes

Read at `claude/lane-polish-student-screens` @ `2dd596ca9955d6eb369fe527f07505c109e3fa2a`. Rebuilt on main `e9327740ce0d4e8ab2805dd6f0a304740c2a7eb0`. Main has since moved to `2e9ff54b9` (one server grading fix and its tests, none of these files); all five still apply there in order, and I ran nothing on it. I came to every number below myself.

| Patch | sha256 read | Tree rebuilt | First load by content, student Home | Verdict |
| --- | --- | --- | --- | --- |
| ROW-24-YOUR-ANSWER | `991b99dde6f4d6a53c572c4e5e63ce334ac4543578288a68dad30aeb57660c65` | `ae6a04882a3ce9f9eb02078dd6524a5cb372469f`, as stated | 0 | **TAKE**, once the owner says yes |
| ROW-23-ONE-CONTINUE | `9f99aad585e3046a82a2f0f445c8f2f857ad3efcc810cf36b34c85db97901941` | `461f0fa760e446688e39a9fe2db538333adb4d9a`, as stated | 72 fewer | **TAKE**, once the owner says yes |
| ROW-168-ASSIGNMENTS-OPENS-ON-WORK | `cec584528d7d975cce5c2447cb9599c13f8b213e1fdda3e8ac2c8f2430c75066` | `4ab5fdf170a34cc1e7644b8b801a189ce2e4cdf2`, as stated | 0 | **TAKE**, once the owner says yes |
| ROW-55-DUE-TODAY-ONCE | `0f4c65723bd78aa424f22364c29083472f484450488b7f3765ebe8c71a028153` | `c468a3930b97b59d3aabe8b072d7415737761453`, as stated | 9 fewer | **TAKE**, once the owner says yes |
| ROW-246-RADICAL-FACTORS | `ba2384362427c8f5989421b3aabe8722be8587c9c49d1f15d1add1dc4a3d73de` | `6dcc1b0e15d63397bcc70e85893a7d2dee10eedb`, as stated | 0 | **TAKE**, once the owner says yes |

All five stacked: tree `8d5596bf3d965e5cbfd322b6b8a9f5eeafbe9563`, as stated, and 81 bytes fewer on the student Home and the teacher Home. Sign-in is 0. The first-load budget is within baseline for each. The switch ledger exits 0 for each and for the five. Lint 0. No server function, rule, grade or teacher screen is changed by any of them.

**The question to put to the owner, one for each patch**

1. Row 24: over the box where a student types an equation, may the heading say "Your answer" instead of "Literal Equations", and the empty box say "Type your answer" instead of "type expression for y"?
2. Row 23: when a student finishes a section, may the gold card say "Next: Classwork" in words, leaving one blue Continue button in the bar instead of two? A section of one question would say "You finished the Warm-Up question."
3. Row 168: when a student has new work and nothing started, may Assignments open on Upcoming, where the work is, instead of on an empty Active list?
4. Row 55: when one lesson is due today, may Home say so twice instead of four times, with "DO THIS NEXT" over the big card and without the extra "1 Due today" button?
5. Row 246: on a phone, may Radical Workshop keep its two answer boxes side by side, with the boxes a little narrower on very small phones?

**What the lane asked me to look at hardest**

- **Row 23, a screen with the gold card and no Continue in the bar: I found none.** The bar puts Submit and Continue in the same place, from the same rule that draws the card's words. The one layout that hides the bar (a "solver workspace" mode) is never switched on anywhere in `src`. Driven: laptop, upright phone, and phones held sideways at 844 by 390 and 667 by 375, finishing on a right answer in the demo school, and with three tall tools on the Work View test page. When a section had just been finished, Continue could be seen and pressed every time. Opening a section finished earlier on a sideways phone, Continue is a short scroll down the left column; the card's own button was off the screen there on main too. [Picture](ll-audit-student-polish-pictures/row-23-phone-sideways-after.png)
- **Row 23, the changed test is not weaker.** The old line only checked that the button's words were in the file. The new ones check the bar's rule, its label and where it goes. I sent the button elsewhere, took it out of the bar, and made it do nothing: red each time.
- **Row 168, the marking period and Back.** With no tab chosen, a closed marking period with nothing active or upcoming shows Active, as today. "All marking periods" shows Upcoming when Active is empty. Back from a lesson keeps the student on Upcoming. A tab the student pressed is still there after Back, empty or not. Checked at 1366; the phone went through the lane's own journey only.
- **Row 55, the hidden count is always the card's own lesson.** Every lesson the card can call "due today" is counted as due today, so a count of one can only be that lesson. With two, the button is there and opens both.

**Faults I planted: 16, and 16 went red.** Row 24: 2. Row 23: 5. Row 168: 4. Row 55: 5. Row 246 has no automatic test, only its browser check: that is red on main (5 questions) and green with the patch.

**The lane's browser checks, run by me, with the same check on main and on the five**

| Check | On main | With the five |
| --- | --- | --- |
| `submitAndFinishJourneys` | 8 red, all of them rows 23 and 24 | all pass (59) |
| `findWorkJourneys`, `newWork` | 2 red | all pass (6); the whole file passes too (72) |
| `studentHomeToday` | 4 red | passes |
| `radicalWorkshop`, `phone` | 5 red | all pass (46) |

Also green with the five: `studentScreenChange`, `staarModeJourneys` (light only), `workViewTerminalTransition`, `workBarPrimaryLabel`.

**Automatic tests on the five together:** 1,028 of the 2,414 platform test files, 10,574 tests: 10,572 passed, 1 skipped, 1 failed. They are every file the repository's own tool and my search tie to the changed code. The one failure, `testsAffected`, fails the same way on plain main here: it needs more history than this container's copy has.

**Worth knowing, not a reason to hold**

- Row 246, at double text size on a phone: the boxes narrow to 133 pixels, and a long factor such as 36x^4y^2 no longer shows whole while typing. On main it does. At normal size it fits down to 320 wide. Pictures, main at the left: [320 wide](ll-audit-student-polish-pictures/row-246-at-320-wide.png), [double text](ll-audit-student-polish-pictures/row-246-at-double-text.png)
- Row 246's test page lets the tool grow wider than a narrow phone, because of the page's own wrapper. I first took that for a fault in the patch. In the real lesson screen the width is held and the boxes shrink.

**Not run**

- The whole platform suite: my first run was lost when the container restarted, so I ran the affected files instead. The lane reports one full run.
- The rules suite, build:firebase, Firefox and Safari, dark mode for these changes, and the other browser workflows that CI would run for these files.
- Finishing a whole section on the STAAR screen: its journeys pass, and its Continue comes from the same bar, but I did not finish one.
- The pairs the lane names as untried (with NO-EMPTY-FORMULA-BOX and with NO-STAMP-OVER-ANSWER).

## Status, 2026-12-23

- The rig is running and proved: 13 of 13 checks, Chromium 159, on main `e9327740ce0d4e8ab2805dd6f0a304740c2a7eb0`. The demo school is served on it too. Nothing outside answered.
- Read on that main as a student: Home, a lesson (Classwork 1), Practice, My Math Path, Grades, Assignments, My Rewards, Tests & Exams, at 1366 by 768 and 390 by 844. No screen scrolled sideways and no page threw an error.
- The demo school has no stand-in for some server functions. The red "teacher harness" text on Tests & Exams, and failures to send answers, come from that and are not rows below.
- Not looked at: the new student view (its build switch is off), an open Test, answering and submitting, dark mode, large text, Firefox and Safari.

## Polish notes

Seen on main `e9327740c`, in the demo school (`fullClass=1&demo=1&questions=real`), as the made-up student Oakley Garza. That is the rig's build of the demo school, not the preview's own. Every row but the skill cards one is about the app's own words and layout, so it does not depend on the build; the skill cards row was opened again on the preview's own build.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Lesson on a phone, Home, Continue, Classwork 1 | The bottom of the fraction 6/8 in the task touches the Vocabulary button, and its foot is cut. [Picture](ll-audit-student-polish-pictures/phone-fraction-touches-vocabulary.png) | yes | student, visitor | the task panel: `src/components/student/MobileViewportContainer.jsx:533` (the rule that does it was not traced) | Systems of Equations, Lesson 3 |
| Lesson on a laptop, any typed answer | The blue glow round the answer box is missing on the left and top, because the box around it cuts it off | no | student | `src/MathInput.jsx:881` (that box has overflow hidden) | the same |
| My Math Path, laptop | In the "This week" box and the session cards, titles and sentences are centred while the labels above them are at the left; "Your path" below is all at the left | yes | student, visitor | `src/components/student/WeeklyPathGoalPanel.jsx`; centring comes from `src/index.css:82`. The new student view has a like row | the same school |
| My Math Path, phone | The page title sits hard against the blue bar, the buttons are pushed to the right in two rows, and the five tabs take two more rows, so the week starts half way down | yes | student, visitor | not looked up | the same school |
| My Math Path, "This week" | "0 of 4 done", "Finish 4 more sessions" and "0 of 4 weekly sessions done — 4 to go" say one thing three times; "Practising" is the British spelling | no | student | `src/components/student/WeeklyPathGoalPanel.jsx:438` | the same school |
| My Math Path, the skill cards | "Transformations of exponential and logarithmic graphs" says Start in session 1 and COMING SOON, "Practice for this skill is being prepared", lower on the same page. **Seen again on the preview's own build** (`claude/preview-new-student-view` @ `19a69d6a`, phone width, both views): seven COMING SOON cards beside four Start buttons, so a visitor does see it. Whether it happens with a filled question bank is still not checked | yes | visitor; student not known | `src/platform/path/pathMap.js:200` | Devon Hale and Yael Castillo, the preview's students |
| Grades | "What changed" and "Ways to raise your grade" are two boxes that touch, one title bold and one not. Already noted for the new student view; today's view has it too | yes | student, visitor | `src/components/student/WhatChangedList.jsx:65`, `src/components/student/StudentGradeCenter.jsx:226` | the same school |
| Grades, foot of the page | "Past Marking Periods" is centred while every other heading is at the left | no | student | `src/components/student/StudentGradeCenter.jsx:664` | the same school |
| Tests & Exams | The page title is at the left; "My Course Tests" and "College & Career Practice Tests" under it are centred, and the row of buttons starts further left than the title | yes | student, visitor | `src/components/assessment/StudentSecureExamDashboard.jsx:145` | the same school, no tests given |
| My Rewards, phone | The page has a different header from Grades and Assignments: the title is in a card above the buttons, and the student's name is said twice | no | student | not looked up | the same school |
| Read aloud and screen readers, any question with an open interval among its choices | (0, 5) is spoken as "the point 0, 5", while [0, 5) beside it is spoken as an interval. Found while reading the interval patch, by running the app's own wording code; not heard on a screen | no | student using Read aloud or a screen reader | `src/platform/language/mathSpeechLabel.js` | made-up intervals; no build needed |
| The screen shown when an account does not load | The heading "MathMaster could not load your account" takes two lines, and the lines overlap | yes | student, visitor | `src/app/shell/SessionGate.jsx:26` | the rig's made-up school, main `2e9ff54b9` with row 33 |
| A lesson question with a reference sheet, laptop, References | On the sheet's own Close button the word "Close" runs out over the button's right edge | yes | student, visitor | `src/components/assessment/AssignmentReferenceSheet.jsx`, the header's button | the made-up school at 1366 by 768, main `2e9ff54b9`, with a sheet put on a question for the audit |
