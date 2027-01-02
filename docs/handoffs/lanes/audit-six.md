# Audit six: verdicts

Independent audit lane for the integrator, beside audit four. Newest first. Every number below is this lane's own unless it says otherwise.
Product code and tests are never changed here; what is owed is listed for the lane that made the patch.

Queue, in the integrator's order: the teacher boundaries; the mastery fix (`claude/lane-mastered-needs-right`) when it comes; LIVE-CHALLENGE-SOUND; WRITING-STANDARD; the twelve rules-reads fixes;
the student-view and teacher-view slices are audit seven's. The operations re-cut and the moving-explanations slices are still open too.

Main is `53cb8403c` since #895. On `7410a50b033d` (#893), each teacher-boundary patch and LIVE-CHALLENGE-SOUND still applies there alone, and so do TIPS-RENAME, WRITING-STANDARD and the ten main patches of the twelve together. My runs below are on the main each row names.

## Polish notes

Raised only; none of these holds a patch unless its row says so.

| Screen | What a person sees | Why it reads unfinished | Who meets it |
| --- | --- | --- | --- |
| Test Cycle results of a Test shared by two teachers | "Only the teacher of record for every assigned class may publish this lesson's generated resources." | They were opening results, not publishing anything; no next step is offered | Either teacher of a shared Test |
| Release feedback, lesson shared with a colleague (after the first 1c; the re-cut names the class) | "Kx9fQ2LmZ7: not one of your classes, so its students could not be checked" | A class shown by its internal id | The teachers of a shared lesson |
| Release feedback, same lesson (today) | "Every assigned student has finished." | Untrue: the colleague's class was never checked | The same teachers; 1c corrects it |
| Assignments, a marking period set for a selection (after 1a) | "Bulk update failed" with the database's own error text | Does not say which lesson stopped it; nothing in the selection is changed | A teacher who ticks one lesson of a class they do not teach |
| Live Challenge, teacher's audio panel, two tabs open (after LIVE-CHALLENGE-SOUND) | The button says "Audio Ready" while this tab is silent | The other tab took the sound over, and nothing says so | A teacher with the game open in two tabs |
| Live Challenge, Rush games and Graph the Line (after LIVE-CHALLENGE-SOUND) | No sound button during the round | A student has to wait for the round to end to turn sound off | Students in those games |

## 19e, nothing lies on the graphing calculator's keys (polish fixes lane, 2 January)

**Final cut: `2de92cd4d7f0`, at `0bf43504f1`. TAKE.** Only the ledger's box and note differ from the cut below: they now name the owner's yes, Q1025. It gives `261cd45ad920` on the list's end tree and `8da728fbec12` on main. Ledger clean. The yes itself I know only from the lane's page; the integrator holds the record. All below was run on the first cut, whose code and check are the same.

`19e-NOTHING-ON-THE-GRAPHING-KEYS.patch`, `d9029875567c`, at `a2c7954dee`. I built the list's end tree `a709300a41d6`: with it, `110a87e1db3c`; main gives `144eff39e8d2`. Ledger clean against each. **TAKE, once the owner's yes is recorded.** A student sees it, in the new view only.

- The fault is real. On main the resize button covers Enter's middle at 1366 and 1280 wide. Once moved, in a window 560 tall, seven keys are out of sight.
- I measured eight window sizes, from 844 by 390 to 820 by 1180, with the calculator as it opens, moved to each side, made narrow and short, and at double text. At the size it opens, nothing covers any key. No key is under 44 wide, and the page does not scroll sideways. Dragging the button and its arrow keys still work.
- **The 32 wide press area is right.** It is 44 tall, clear of every key, and works by keyboard. It is also what a finger gets on a tablet; that is a fair trade for a free Enter.
- All three rules are needed: with any one taken out, the check goes red. With the old style sheet, 46 of 48 fail.
- The whole frame part 214 of 214, tools 64, accessibility 6. Of 531 platform tests that touch these files or the calculator, 525 pass. The other 6 fail without the patch too: they need a package this machine lacks.
- Left as it was: a student who makes the calculator shorter in a tall window still loses the last row of keys until they make it taller.
- Small cost: pushed to the window's right edge, the round button loses about 3 pixels of its edge.
- Not run: the whole suite, a real Chromebook or iPad.

## Patch 22, cut again, after Monday (polish fixes lane, 2 January)

`22-ADDRESSES-AND-LATE-WORK-ON-BOTH-VIEWS.patch`, `b9a6df3cd948`, at `1fdfb55103`. **TAKE**, after 19d, 20 and 21. It replaces `a88fa36ad930`.

- Its four browser checks are byte for byte the ones I took. Only the job's division is gone, which is now 19d.
- In order on pull request 1044's head, all four trees are as stated, ending at `404bb155389e`. 567 platform tests in the files that read these checks or the workflows pass.
- To watch: on both views the new job's 10 minutes may become about 21, with its start about 22 of 25. Read its time on the first run there.
- Not run again: the four checks in a browser on this base.

## 19d, the web address job in two (polish fixes lane, 2 January)

`19d-WEB-ADDRESS-JOB-IN-TWO.patch`, `f05fd3d690c5`, at `de35f525d3`. Sum as stated; on pull request 1044's head it gives `6469ad86b0be`. Ledger clean. **TAKE.** The workflow and one platform test.

- The job was stopped by its 25-minute clock, in the scratchpad step. Every step before that had passed.
- Nothing is lost: I compared the two files step by step. All 19 checks are there, 15 and 4, each once. No other job and no limit changed.
- One step's setting differs, rightly: "Screen changes" now comes first after the harness starts, so it no longer runs when that start fails. The address check, first before, had the same.
- By that run's own times, about 15 minutes stay and 10 move. The scratchpad step had not ended, so the second is a little more.
- The scratchpad step, which had no result on 1044, passes here: 26 of 26.
- CI's own planner calls the whole workflow for 1044, so the new job will run.
- With the scratchpad step taken out of the new job, the platform test goes red. 562 platform tests in the files that read the workflows pass.
- Not run: the new job on GitHub, which only a push to 1044 can do, and the other 18 checks here.

## 19c, the supports check waits for Translate (polish fixes lane, 2 January)

`19c-SUPPORTS-CHECK-WAITS-FOR-TRANSLATE.patch`, `14e08cc67542`, at `8c1dc54693`. Sum as stated; pull request 1044 gives `73fcd920c234`, main gives `5bd1bf82dc73`. Ledger clean. **TAKE.** Tests only, one file.

- The red on 1044 is this one line, on the Chromebook size: 699 of 700, and green at the phone size in the same run.
- Translate comes a moment after the other tools. Held back 0.9 seconds, the old line is red at both sizes and the new one green at both.
- It is stricter. With Translate taken away it goes red. With Read aloud taken away it goes red too, and the old line stayed green.
- The button's exact name is safe in the browser CI uses: another check waits for the same button there, with no stand-in for the speech engine, and passed on 1044.
- The whole script here: all 700 checks, but for 34 that count page errors and are red only on web fonts blocked on this machine. 377 platform tests in the files that name the script pass.
- Not run: the script in CI's own older browser, which I cannot fetch here, and the whole suite.

## 19b, two checks that read too early (polish fixes lane, 1 January)

`19b-TWO-CHECKS-WAIT-FOR-FULL-SCREEN-TO-END.patch`, `ad8fb5812b76`, at `93ef3da184`. Sum and all four trees as stated; on Monday's whole list it gives `c51c170b4713`. Ledger clean. **TAKE, and it may ride Monday.** Tests only.

- The secure Test check, whole, four runs, two at a time, in the small headless browser CI uses: 193 of 193 each time.
- It is no looser. With the event lost in the new view, all four screens go red; with one event too many in the new view, all four go red.
- Log Out from a question in full screen: red four times of four without the patch, green four of four with it. With both of the app's calls that end full screen taken out, it goes red. With only one taken out it stays green, because either call is enough.
- The new platform test goes red with the old wait put back. 18 platform tests that name these two scripts pass.
- No comparison changed, and every wait has an end.
- Not run: the rest of the question script, and the whole suite.

## The secure Test check that goes red now and then (asked by the integrator, 1 January)

`newStudentViewSecureTest.mjs`, "trying every way out is as many integrity events as today", on Monday's whole list, `7f01064137d2`. **It is the check's timing. My word on the new student view stands: no blocker found; 14 may go in.**

- The event is "left full screen". The browser leaves full screen when it asks "Leave this page?", in both views alike.
- The check counts at once. The page hears of the change 20 to 130 thousandths of a second after the address is typed, and saves the event a moment later. The view that is read first can still say 0.
- It goes both ways. Three runs as written, all red: on one screen each in the first two, today's view 1 and the new view 0; in the third, that on one screen and the other way round on another.
- "The saved words are today's", red beside it, fits the same cause: the message about the event is up in one view and not yet in the other. It was red in two of the three runs, each time on the screen where the count was.
- Saved in every one of 32 tries where the student stays, 16 in each view.
- The code that records the event and the secure Test screen are the same files for both views, and Monday's list does not change them.
- Asked by the polish fixes lane: can the new view take the exam screen down, or stop its recording, where today's would not? Not found. On eight running Tests, four in each view, I left full screen, changed the window size six times, turned on dark colors, went offline and back, and changed the saved view choice. Each time the same screen stayed and the next event counted once.
- It shows only in the small headless browser. The full browser here, with and without a window, does not leave full screen for that question, so the check passes there and proves less.
- With a wait of a second and a half before the count: four runs, all green. With the event then taken out of the new view on purpose, all four screens go red, so the wait hides no lost event.
- For the lane, after Monday and tests only: wait until the count has settled, in both views, then compare. Do not skip or loosen it.
- Not tried: a real server, a real Chromebook, Safari or Firefox. The script's last part, `own`, was not run.

## The classic view is really checked (records lane, 1 January)

`slice-patches/classic-view-checks/CLASSIC-VIEW-IS-CHECKED.patch`, `1b9bb9c56bb2`, at `950005150a`. Built on Monday's whole list, `7f01064137d2`, it gives `a87b3492e4f5`, as stated. Ledger clean. **TAKE.** Tests only.

- Both scripts whole on that tree: 217 checks, with today's view seen on 16 pages, and 522, seen on 36.
- With the address taken out, all 16 pages of the blank Submit check turn red, and 23 of the 36 in the other script. Most of the rest are My Path sessions, which that fault cannot reach, as the README says.
- The signs hold: no part of the new frame, and a button only today's view shows. Nothing is loosened: no wait changed, no check removed.
- The line in `newStudentViewPlacesMain.jsx` changes no result and may stay: the page then asks for what it says it shows.
- No other script found that opens today's view without asking for it by name.
- Not run: the whole suite.

## The checks that saw only today's student view, 20 to 22, after Monday (polish fixes lane, 1 January)

`on-main/after-monday/`, at `85dbf43678`. Trees match on `5345eedd37a9`: `e8069805bba2`, `1b40ba32f2e8`, `093bda51b5f6`. Ledger clean. Tests and one workflow file.

| Patch | Sum | Verdict |
| --- | --- | --- |
| 20, cut again | `d4ff306e225b` | TAKE |
| 21 | `e321a166affa` | TAKE |
| 22 | `a88fa36ad930` | TAKE, if the owner says yes to dividing the job |

- **All 33 checks run here in both views, on the first cut.** All pass but three. `recoveryHoldJourneys` and `recoveryDraftCrossDeviceJourneys` fail here only on web fonts this machine may not fetch. The third is the next line.
- **The first 20 (`a6ebaf480af4`) had two faults, both mended.** `familyListReloadJourneys` was red in 3 of 5 runs in the new view: it pressed "Show progress" in the moment before a laptop's list hides it. And `prerequisiteEarlyJourneys` looked on the new Home for "OPEN NOW", which that Home never says: with a lesson offered to a student who had not met its prerequisite, it stayed green. On the new cut that fault turns it red, and the other passes 3 of 3.
- **Faults of mine in the app turn the checks that differ by view red:** the TEAMS number gone, the first student's initials kept for the second, a reopened row without its words.
- **22 loosens nothing.** Four steps move to `app-urls-2` with the same limit. A step dropped turns its test red.
- To watch: `student-grade-journeys` reached 11.6 minutes in its last 33 green runs, so about 18 of its 20 after 21.
- `noDatabaseTextJourneys` watches a little less in the new view, as its comment says. I accept it.
- Not run: the whole suite; on GitHub's own machines.

## Patch 15, cut again (polish fixes lane, 1 January)

`a3f1f9176495`, pushed at `bc65969eef`. **TAKE.** With it the whole set, 01 to 19 with 12b, is taken; 16 to 19 are the files I took on 31 December. On the keypad set with `main-8` the trees are `858496087eb2` after 15 and `5345eedd37a9` at the end, as stated. Ledger clean after each.

- **The fault is mended.** Each of the three imports is now chosen by the page's own switch, so a test page that names no view is today's. Against the cut I refused, only the tests and their harness differ.
- Run whole on the end tree: `oneNextButtonJourneys` 34 checks, `warmupReopenJourneys` 141 and `teamsGradeJourneys` 191, the three that got nowhere before; and in both views `phoneSaveLineJourneys` 186, `latePassStepJourneys` 180, `closedUnansweredJourneys` and `secureExamToolFocus`. Frame 145.
- Two faults of mine in the harness, every page swapped again and the choice turned round, each turn the new unit test red.
- By the lane's own count 45 checks that open a student page and name no view pass. Not run by me: the rest of those, and the whole suite on this tree, which the lane is to run.

## The last cut of the new student view, 12b and 15 to 19, and my final word (polish fixes lane, 31 December)

At `4f861e05e8`. Every sum and tree matches, on main and on the keypad set with `main-8` (base `ac7ae5b9bf62`, after 14 `75a695be87c8`, end `54f075c5cd72`). Ledger clean.

**My final word on Q926: no blocker found.** In my trials nothing in 14 stops a student from working, loses work or gives a wrong grade, on a laptop or a phone. 14 may go in.

| Patch | Sum | Verdict |
| --- | --- | --- |
| 12b, cut again | `ac6d8a4045b1` | TAKE |
| 13 and 14 | `f47a9b23b152`, `ca68eb932885` | TAKE, same files as before |
| 15 | `45bef5685116` | **DO NOT TAKE**; a new cut is coming |
| 16 | `46e37156b7f4` | TAKE |
| 17 | `59690fd06c40` | TAKE |
| 18, words cut again | `80bc874a1b32` | TAKE |
| 19 | `5f7e229b3376` | TAKE |

- **12b.** The bar over a live round is gone: at 320 by 568 and 390 by 844, 200% text, a save problem and a Rush game together, the whole round shows and its Exit can be pressed. The line I asked for is not needed.
- **15 is not to be taken as cut, and it is a fault of the tests only.** It gives the teacher harness the on-demand Home for every page, but only pages that go through `studentView.mjs` set the switch. Any other student page in that harness stops at "Something went wrong on this screen". The same drivers for 85 seconds each, before 15 and after: `warmupReopenJourneys` 43 checks and 0, `teamsGradeJourneys` 187 and 0, `oneNextButtonJourneys` 18 and 0. By a text search about 40 drivers in the workflows open a page that way. The shipped app sets both together and is not touched. With each import chosen by the page's own switch, all three got at least as far as before 15. The lane has built the same mend and is running it; I read that cut when it is pushed.
- **15, an earlier fault, mended.** In `phoneSaveLineJourneys` a second student signs in with no page load, so today's view was never asked for. It failed three times out of three here, and passed with their view set first.
- **The student journeys that 15 changes all passed in both views** on the end tree, but for that one; its cut-again form I did not run whole. With the switch withheld, two of them turn red, as they should.
- **16 loosens nothing.** A limit of 45 minutes on the third job, and a journey left out of it, each turn its test red.
- **18.** At 1366 by 520, 1280 by 600 and 1366 by 633 every key of the graphing calculator is in sight, 34 pixels tall; without it 7 to 14 are hidden. Taller windows and tablets are unchanged. At 200% text 21 keys still need a scroll, with it or without.
- **19.** All six real-rules checks pass on the shipped view. With the switch left out of its harness the lesson check turns red.
- On the end tree with `main-8`: Frame 145, Places 486, Question 309 of 309, the bar at every text size, and the real-rules lesson, 27. On the end tree without it: 3,492 unit tests in 265 files. First load is within its limit.
- Not run: the whole suite, which the lane is reading; a real phone; the other five real-rules checks with `main-8`.

## A long save problem on a phone, 12b (polish fixes lane, 31 December)

`on-main/12b`, `513d91dcd3bd`, tree `4460d7409f0b`, after 12 and before 13, at `d51ca140d`. The trees are then `a41d00ea7ab7` after 13 and `d324dfcf7023` after 14; those two files are unchanged. **TAKE. One line to add in a live round, which does not hold the release.**

- **I had missed this fault.** At 200% text on a small phone, a save problem filled the screen in the new view and no button on Home could be pressed. So my words on Q926 in the sections below were too early. 12b mends it. **My final word on Q926 waits** until the lane has read the last of its student journeys.
- **The mend holds.** With the save problem showing, at ten sizes and text scales on Home, and at 200% on a 320 by 568 phone on Assignments, an assignment, Grades, My Path, Rewards and Tests, no button in view is covered. The phone turned on its side and back, and the text made larger and smaller mid-page, both come out right. A question answered at 200% on two small phones is marked right, in both views.
- **To add: a full-screen live round starts behind the bar.** The unpinned bar keeps its layer, 800, over the round's 700. At 320 by 568 about 40 pixels of the round show, and at 390 by 844 about half; its Exit is covered. The page can still be scrolled to clear it, but the round is timed. It needs 200% text, a phone, a save problem and a Rush game together. Before 12b the small phone could not join at all; the larger one had half the round and its Exit in sight. Hiding the bar during such a round while it is unpinned gave the whole round and its Exit, in one line of `studentNext.css`.
- With the bar pinned again by hand, 3 of the 12 checks of the new scene turn red. Frame 142 of 142; 171 of 171 tests in the files that reach it. Ledger clean after 12b, 13 and 14.
- Not run: the tree with the keypad set, the whole suites, a real phone.

## The guard moved from 14 to 13 (polish fixes lane, 31 December)

`on-main/13`, `f47a9b23b152`, tree `c01c547cc21c`, and `on-main/14`, `ca68eb932885`, tree `7670a7b5ef14`, at `fce5556fd`. They replace the 13 and 14 below. **TAKE, both.** After 14 the app and the tests are the same, line for line, as in the cut I took; only a note and two ledger words differ. So the browser runs below still hold, and I did not repeat them. With 13 alone the link can no longer open the new view in a browser that cannot draw it. Ledger clean from main after each. 378 of 378 tests after 13, 379 of 379 after 14; without the guard its test is red in 13 too. Not run: the tree with the keypad set, and the whole suites.

## The new student view for every student, with the guard (polish fixes lane, 31 December)

`slice-patches/new-student-view/on-main/14`, sha256 `e9d4ef0ed893`, tree `4921373f090a`, at `0a1da479c`. It replaces the 14 of the section below. **TAKE. All 14 and 57x may go in.** Of the owner's condition (Q926): I know of nothing in 14 that stops a student from working, loses work or gives a wrong grade.

- **The change is made.** A browser without the CSS rule `:has()` keeps today's view, even when the link asks for the new one or the device had it before. Eight runs against the real rules, laptop and phone size: today's view in the six without the rule, the new view in the two with it, and the answer saved and right in all eight. The old browser was imitated, not a real one.
- Only the guard, its test, the unit tests' own page and one note differ from the cut before. Sum and tree match, and the ledger is clean from main.
- 379 of 379 tests in the files that reach it. With the guard taken out, its test turns red.
- Not run by me: the tree with the keypad set under it, and the whole suites. The lane has those in hand.

## The new student view for 4 January, on main (polish fixes lane, 31 December)

`slice-patches/new-student-view/on-main/`, 01 to 14, and `teacher-classic-choice/57x`, on main `39c9edb0c258`, tree `64c2a6711931`. Read at `2927bac8a6`, and 14 again as recut at `745d6274d` (`21d6268dd016`, end tree `ea8fc09c979d`). **01 to 13: TAKE. 57x: TAKE. 14: TAKE WITH CHANGES, one small guard.**

**The owner's condition on 14 (Q926).** I found no blocker for every student: nothing that stops every student from working, loses work or gives a wrong grade. I found one that stops some students: those on a laptop or Chromebook with a browser too old for the CSS rule `:has()`.

- **The change asked for in 14: keep today's view where the browser has no `:has()`.** Chrome has had it since 105, Safari since 15.4, Firefox since 121. The frame's laptop layout hangs on it. Without it the list of places covers the middle of the page, Home is far below, and a press on the answer box does not land: the student cannot answer. Today's view works there, and a phone-size screen works in both. There is no button back; only `?classic=1`. Tried by taking `:has()` out of the served styles, not with an old browser. I do not know how many such devices the district has. A guard of one line in `studentViewOptedIn` (`CSS.supports('selector(:has(a))')`) mended it: today's view, answer saved, and other browsers still get the new view. The unit tests' own page says no to that question, so nine tests need it answered yes.
- **01 to 11:** no line of the app or of a test differs from what I took on the launch line. 13 turns the switch on. 14 changes the default in one file. Every sum and tree matches, and the ledger is clean from main after 12, 13, 14 and 57x.
- **Against the real rules and server code,** in today's view and in the new one, laptop and phone: a wrong answer, a right one after a reload, and a two-part answer half right gave the same saved record. An answer sent offline, with the tab closed, arrived at the next sign-in in both views (laptop).
- **Mid-question at the release:** the typed answer and "2 of 3 tries left" are there in the new view, and the answer counted as the second try. **Storage cleared at sign-out:** the typed answer came back, as today.
- **The frame's file slow or refused:** today's screens within 10 seconds in my runs. The answer typed was kept and graded.
- **A secure Test, a live round:** their checks pass (Secure Test, Frame, Places). **An exit ticket that closes on a typed answer:** the same in both views, and nothing is turned in. **A Recovery on a phone:** the answer is saved in both, and at 375 by 667 the new view shows 8 number keys at once where today's shows 3.
- **Storage blocked or full:** the app does not get past sign-in in either view. Not new.
- **The first cut of 14 turned Places red,** which CI runs, and Screens: both opened "today's view" at a plain address. The recut mends both and no line of the app differs. Places 486 of 486, Screens 115 of 115.
- **What CI does not cover:** the real-rules journeys and the plain harness leave the switch out, so they go on testing today's view after 13 and 14. I ran mine with the switch set by hand. Worth a journey on the new view soon; it does not hold the release.
- 496 of 496 tests in the 40 files that reach the student set, and 198 in those that reach 57x. Six faults of mine in 14 and two in 57x each turned a test red. Question, Grades and Bar Text pass. With the switch off, 0 of 830 built files differ after 12. First load is within its baseline. Eleven test names go, each replaced by one for the new behaviour.
- **57x (`d0cf356f1db7`)** alone on main gives tree `609df160b25f`, with the same lines as the launch list's.
- Not run: the whole suites, the emulator jobs of the repository, a real old browser, and the sets that may merge under these.

## The second set on the release line, and the exit ticket patch mended (polish fixes lane, 30 December)

`slice-patches/new-student-view/release-line/`, 01 to 25, at `427451f48`, on tree `d2941fbe7e47`; end tree `b1937ff8e7e6`. **TAKE, all 25 as a whole.**

- **24, the exit ticket told in the top bar (`56b9acbcb113`; the same file is `after-44/14`): both changes made.** The words for a screen reader come about half a second after their region, in three loads of three with a Warm-Up already open. On a lesson's page at 360 wide the bar is one row, 53 pixels, at "12:53" too, for both kinds. It replaces `9a74711797c2` in the section below. I had no screen reader to hear it with.
- **01 to 23:** sixteen are byte for byte the files I took. The other seven, 06, 07, 17, 20, 21, 22 and 23, differ only in switch ledger records: every line of code, test and note is the same.
- **25 (`63c579ba0710`), records only.** Three of the four boxes "a" asked about are right: `QuestionEngine.jsx`, `PathSessionPlayer.jsx` and the Live Challenge shell each hold a line students see at once. **One to correct when 25 is next cut:** `studentPlaces.css` should be box "b". Only the new view loads that file and it is not in the build while the switch is off. Marked "a" it claims more than is so, which harms nobody.
- The base rebuilt from the release list's own order, and every sum and tree matches. Ledger clean for each of the 25, and from main `23f5bdcca` for the whole.
- 1,903 of 1,903 tests in the 180 files that reach the set. Browser: Places all pass, Question 308 of 308, both with 24 as first cut; Frame 172 with 24 as it is now. With the switch off, 24 changes 0 of 746 built files.
- Not run: the whole suites, the emulator jobs, the bytes. The lane is running the whole. The base moves once more, so the trees are to be read again there.

## The exit ticket told in the top bar (polish fixes lane, 30 December)

`slice-patches/new-student-view/after-44/14-EXIT-TICKET-TOLD-IN-THE-TOP-BAR.patch`, sha256 `9a74711797c2`, tree `db35d7826575`, and `15`, records only, `233cedb95597`, tree `a730b728f213`, at `5035f987d` after C22. Q821 and Q823. They replace the 14, 15 and 16 of the two sections below. Switch off. **TAKE WITH CHANGES: two small ones, both before any device is switched on.**

- **Mended: the second lesson's exit ticket.** My own case again: the first lesson's tried once and not finished, the student on that lesson. The notice for the second lesson comes, and the bar keeps the first. The Warm-Up has the same mend.
- **To change: the words for a screen reader are there before anyone listens.** A region that is read out has to be on the page, empty, before its words. When a student opens the app with a section already open, the usual case for a Warm-Up, the region and its words arrive in the same step: three loads of three, and once more on a lesson's page. Many screen readers say nothing then. The unit test starts with nothing open, so it does not see this. The mend: put the words in a moment after the region is drawn. I had no screen reader to hear it with.
- **To change: the bar's two rows on a lesson's page at 360 wide.** As in the section below: still 101 pixels.
- Trees match; ledger clean for the patches and for the set; lint 0 errors; the whole Frame run, 170 checks; 324 of 324 tests that reach it. With the switch off, 0 of 745 built files differ.
- Four faults of mine, each red: the lesson not asked, a section said twice, a section said to a student already on it, the wrong kind asked.
- Not run: the whole suites, Places, Question.

## The timer named on a phone (polish fixes lane, 30 December)

`slice-patches/new-student-view/after-44/16-TIMER-NAMED-ON-A-PHONE.patch`, sha256 `0f0b688567a8`, tree `e379ce091c30`, at `350d0577f` after 15. Q823. Switch off. **TAKE WITH CHANGES.**

- **To change: on a lesson's own page the bar takes two rows on a phone 360 wide.** It was 53 pixels tall and is 101, for a Warm-Up and for an exit ticket, because "Assignments" has the Up arrow before it there. From 375 wide it is one row. Nothing is cut off or covered. The patch's own scene goes to five places, all at 360, and not to a lesson's page.
- A mend I tried: 8 pixels at the chip's sides in place of 12 gives one row at 360, with nothing to spare. A time of ten minutes or more is one figure longer and by my sum needs the dot left out as well.
- At 320 wide the Assignments page and a lesson's page take two rows too. I would leave that.
- Sound: the words are the ones the owner said yes to; a screen reader's name for the button is the same as before, "Warm-Up open 7:53 left Go to Warm-Up"; with countdowns hidden it says "Warm-Up open"; at 200% text all of it is on the screen.
- The two older checks that changed asked for the time alone, which is what Q823 ends. No test removed.
- Trees match; ledger clean for the patch and for the set; lint 0 errors; 175 of 175 tests that reach it; four browser scenes, 41 checks. With the switch off, 0 of 745 built files differ. The line put back as it was: red in the unit test and in the scene.
- Not run: the whole suites, the whole Frame run, Places, Question.

## No exit ticket notice in the new view (polish fixes lane, 30 December)

`slice-patches/new-student-view/after-44/14-NO-EXIT-TICKET-NOTICE.patch`, sha256 `5f8376fcdcb2`, tree `33e9fd2f3f1c`, and `15-RECORDS-IF-13-AND-14-GO-TOGETHER.patch`, `29eeaed6f9c9`, tree `d7127aae9dcd`, at `e1cedff39` after C22. Q821. Switch off. **TAKE WITH CHANGES.**

- **To change: a second lesson's exit ticket can go unsaid.** The bar names one, the first to close, and any exit ticket in the bar holds back every lesson's notice. Two lessons of one class close at the same bell. Measured: the first tried once and not finished, the student on that lesson. Today's view gives the notice for the second. The new view gave none in 40 seconds, and the bar still led to the first. The bar moves on only when the first is finished, so a student who leaves it unfinished is not told. Home does show both. The mend: hold back only the notice of the lesson the bar names.
- **Before the switch goes on: a screen reader is no longer told.** The notice is read out when it comes. The bar's chip is not in a region that is read out, so the opening goes by in silence.
- **Both are so for the Warm-Up as well,** in B2 (`0a696fbc41c3`), by its code; I did not see it when I took it. B2 may stay on the list with the switch off. Mend both there too before any device is switched on.
- Sound: every other case asked about. Bar not drawn, code lost, code on its way, a Warm-Up in the bar that closes sooner, an excused or closed lesson: the notice comes or the bar says it.
- Trees match; ledger clean for the patch and for the set; lint 0 errors; 266 of 266 tests that reach it; its browser scene, 12 checks. With the switch off, 0 of 745 built files differ. Two faults of mine, each red. The scene with two lessons asks only that no notice comes, so it did not see the gap.
- Not run: the whole suites, Places, Question.

## The second set, third cut: B1, B2 and C21 (polish fixes lane, 30 December)

`slice-patches/new-student-view/SECOND-SET.md` at `d35b7afef`. B1 `89fc3fc7142b`, B2 `50c8f82145e2`, C21 `e16313ae1301`; the other sums are as read before. End tree `e5372b201550`. **TAKE, the whole set.**

- Every sum and tree matches; ledger clean for the set, lint 0 errors.
- **C21, mended:** the bar sticks. At 375 by 667 and at 360 by 640 Submit is on the screen as the question opens, and with the keypad open the bar waits under its keys. On those two phones it lies over part or all of a Recovery's answer box until the student scrolls; a tap on the box brings it up, with more of its keys in sight than before.
- **B2, mended:** the notice comes at once where the bar is not drawn, and it comes when the frame's code could not be fetched.
- **B1:** one platform test follows the new name of a press. No product code changed.
- **One line of the set's page is no longer so:** with the switch off, B1 and B2 no longer build the same files. `useSchoolClock.js` gains a pair of braces, two bytes in the Home file, and so 610 of 745 files get new names or point to one. Nothing acts differently. To correct on the page, or to fold.
- **Folded since, at `0d8adafda`: B2 is now `0a696fbc41c3`, end tree `918f97119e0f`. TAKE.** One line of code changed. With the switch off, 0 of 745 built files differ. All trees and the ledger match, 274 of 274 tests that reach it pass, and its browser scene passes. The lane reports its whole suites on this set: 25,901 platform tests, none red, two skipped; tools 2,169 of 2,169.
- Browser checks: Places 504, Frame 136, Question, all pass. 950 of 950 tests that reach the three. Four faults of mine, each red: the engine a scroller again, the bar over the keys, a lost bar taken for one on its way, nobody told when the bar goes.
- Not run: the whole suites, the emulator jobs, the bytes.

## The calculator on a short Chromebook window (polish fixes lane, 30 December)

`slice-patches/new-student-view/WAITS-N20-CALCULATOR-SHORT-SCREEN.patch` at `6db11407b`, sha256 `a0afddc0765bec4ccb20ce16f45a620fb3cb14f585e564a9f301bc8da8b1b6c1`. Q744. No switch: today's students see it at release. **TAKE.**

- The step it adds to `pass3-student-screens` was weighed: it runs `newViewsSchoolHeights.mjs`, starts its own server, and took one minute here. The job has 35. The file is on the job's list in `ciAreas.mjs` as well.
- On the release list the join by `--3way` is sound: 01 to 57v on `6d31bab28` gives `eadd2d82bc7a`, and with the patch `0ca9ac0c6e6a`, no conflict. Its added and removed lines are the patch's own. Ledger clean, lint 0 errors.
- Joined to the same patches on `3c48a26ae`: the browser check passes, and 842 of 842 tests in the suites that read its files. Without its product code 22 of the 28 browser checks are red.
- Not run: the whole suites, the emulator jobs, the bytes.

## The new student view and the fixes to today's screens, second set (polish fixes lane, 30 December)

`slice-patches/new-student-view/SECOND-SET.md`, commit `6db11407b`, on `ad2e1ba374` with its list 02 to 60 (tree `49ded93b210f`). Q741 to Q745.

| | Verdict |
| --- | --- |
| A, B1, B2, C1 to C22, as cut at `0d8adafda` | **TAKE** |
| B2 and C21 as first cut | not these: the findings below |

- Every sha256 and tree matches, and the ledger is clean after each patch. A is the calculator as read before. C1 also goes on the base alone. No test name was taken out. B1 and B2 change nothing with the switch off: 745 built files, no difference.
- **C21, first:** `tests/platform/pathHorizontalViewportLock.test.mjs` is green at C20 and red at C21. It wants the page's wrapper with nothing between `ref` and `style`, where the new mark now stands.
- **C21, second:** the bar does not stay in view. `.mathmaster-question-engine` hides its overflow, so `position: sticky` has nothing to stick to. At 390 by 844, the one size the browser check has, Submit is in sight because the question is short. At 375 by 667 a Recovery's Submit is wholly below the screen (667 to 711 pixels), and a My Path session's is cut at its foot (633 to 677). It is better than today at every size, but the page of the set says more. If the bar is made to stick, see that it does not lie over the open keypad: with `overflow: clip` it did at 375 by 667.
- **B2, first:** in another lesson's question on a phone the notice comes 30 seconds late; before the patch it came at once. The bar goes after the reminder has asked for it, and nothing asks again until the app's next half minute.
- **B2, second:** if the frame's code never loads, the notice never comes. "Still on its way" and "failed" read the same.
- **B2, third:** its own browser scene cannot pass. It moves to `a-today-2` in a way that opens no question, and that lesson is made only with `twoToday=1`. So neither fault above was seen.
- **Cut again at `471702834`,** before these findings reached the lane: only the tests of B2 (`0497562c574f`) and C21 (`89d1afda0bfd`) changed. All trees match, to `e3070266e810`. Mended: C21's red test, no looser than it was, and B2's scene, which now passes and goes red when the notice never comes. B2's note now says "within half a minute", which is true and is accepted. **Still open: C21's bar, and B2 when the frame's code never loads.**
- C12, a note only: where a tool gives no details, the card is the question itself, and a question with " Responses: " in it would lose its end. No question in the repository has it.
- 691 test files that reach the set: 6,601 pass, one red (C21's). Undone one by one, 21 patches with unit tests go red; so do seven smaller faults of mine.
- Browser checks: Places 492, Question 308, and the save-retry, saves-what-is-shown, exit ticket words, tool outcome and Live Challenge keyboard checks pass, and so do the 24 support journeys. Frame: 133 pass, one red (B2's scene). The secure Test: 34 red, all of them font files that my own folder setup refused, nothing else.
- Not run: the whole suites, the whole Live Challenge check and the other emulator jobs, the bytes.

## The new student view, groups 5 to 9, for the launch line (polish fixes lane, 30 December)

`slice-patches/new-student-view/`, commits `03b78643e` and `b935b1308`, on `c24eba13a39c`. Switch off. **1 to 11: TAKE.** The three apart are sound for what they say, and each still waits for the owner's own yes.

- sha256 and every tree match, on the base, on 11 and on the trial line's 01 to 17. The page's base, `c24eba13a3fd`, does not exist; it is `c24eba13a39c`. To correct on the page.
- On the trial line as it is now (01 to 25, and 02 to 33) patch 1 does not go on with `git apply --index`: Grab the Graph put a line beside it in `scripts/lib/ciAreas.mjs`. `--3way` joins it with no conflict, and 2 to 11 follow. On 01 to 25 with it: 1,281 of 1,281 tests that reach it.
- **Off is off:** two builds with one stamp, 830 files, no difference, with 1 to 10 and again with 11. Switched on, the first-load check passes: a student's Home is 34.3 KB under its limit.
- Read: every file students have today that it changes, the joins, the new Grades, places and styles, the changed tests and the default. Every change in today's files is folded away. The five test names that went were each replaced by one for the new behavior, none loosened.
- The two test sets kept apart hold what they say: switched on, 3,716 of 3,716; for every student, 3,717 of 3,717; the calculator's, 4,135 of 4,135. On the set itself 3,716 pass; the other 88 need an emulator, which was not running.
- Browser checks, in CI's fonts: Frame 130, Grades 139, Places, Screens, bar text, secure Test 209, Question 302, and 306 with patch 11. The calculator on a short screen passes, and is red 22 times without its patch.
- Thirteen faults of mine. Twelve go red; the page that scrolled and Submit out of sight are red in the browser checks only. One does not: taking a browser check out of the CI file is noticed by nothing. That was so before this set. `newStudentViewScreens.mjs` is in no CI file for that reason, and passes by hand.
- `recordsWithoutDistrict.test.mjs` is red on the set and on its base alike; it is mended on the line.
- Not run by me: the whole suites (the lane: 25,653 of 25,656 on 1 to 10, that one red and two skipped; tools 2,165 of 2,165; 11's are still running), the emulator jobs, the walk with the made-up school.

## A finished make-up after a Recovery only (support-records lane, 30 December)

`slice-patches/teams-card-part-never-done/0002`, commit `54632d3d68ad`, sha256 `72a6f7e6fbb3`, tree `19ec32dccd67` on `ef6131163` with 0001. The mend for Q725. **TAKE.**

- Only the two reasons that mean "never done" are raised. Held work, work under review and a missing ID stay as they were; a blank with no finished make-up stays blank, and no zero is sent.
- The state 0001 added goes, rightly: the card now promises what Sync sends. A raise lost between 28 December and this patch comes back at the next publish.
- 139 test files that reach it: 2,023 pass; one file needs an emulator. Three faults of mine, each red: the mend undone, every reason raised, the publish's words changed. Ledger clean. It also goes on the trial line at 02 to 33.
- Not run: the whole suite, the emulator jobs, the page's browser journeys.

## Three mends found while filming, 03 cut again (demo school administrator lane, 30 December)

`slice-patches/found-while-filming/03-after-33.patch`, commit `9b5899f09`, sha256 `f3a88a63214a`, tree `d7f7d834e4a6` on `d84b42b9a` with 02 to 33. **TAKE.** Also the same change for `7e54fc738`, sha256 `3bdfcf905546`, tree `cc5f61b05d66`: **TAKE.** One or the other, not both.

- All three points below are mended. In the cut for the trial line, number 33 does two of them, and both are there.
- 1,630 and 1,473 tests that reach them pass; three faults of mine, each red. Ledger, lint and writing checks clean. Not run: the whole suite, the build sizes.

## Three mends found while filming (demo school administrator lane, 30 December)

`slice-patches/found-while-filming/`, commit `0d01ef444`, on `7e54fc738`. Trees after 01, 02, 03: `f1df8339e5ce`, `db79e879d1e8`, `ea25b0dd345e`. The files are separate, so 01 and 02 can go without 03.

**01 Regression Calculator: TAKE. 02 the Status label: TAKE. 03 the district's words: TAKE WITH CHANGES.**

- 01, in full Chromium at seven widths from 1536 to 390, table open, before and after: the table was 640px in a box of 252, and the graph lost 91 to 261px on its right from 720 wide up. After, both fit at every width, and the open Work View is side by side again above the phone width. Lessons do not change: a student's question already sets every table to `min-width: 0 !important`, and the stacking is only for the Lab.
- 02: at 150 to 230px wide the words fell under the circle before, and stay beside it after; the circle keeps its size.
- 03, must change: two sentences on a student's result page still say "your Google Classroom score" to a district without it, `src/components/student/StudentAssignmentResult.jsx:365` and `:370`. Any closed assignment shows one of them. The switch is off, so nobody reads this today.
- 03, to correct in its note: the notes request a teacher copies still names Google Classroom once, in the contract text added at its end.
- 03, right as it is: with the switch off every sentence is today's. "Not counted in this grade" is true in both places it is drawn, because missing work is never in that average. An answer with notes only is accepted when it is pasted back.
- Seven faults of mine, each red. 169 test files that reach these: 2,035 of 2,035. The Lab's list journey: green. Ledger and writing checks clean, lint no errors. Nothing removed or loosened.
- Not run: the full platform suite, the build sizes, `regressionCalculatorPhone.mjs`, the other browser walks.

## The student's TEAMS card, a part never done after a Recovery only (support-records lane, 30 December)

`slice-patches/teams-card-part-never-done/`, commit `99a39abb6257`, sha256 `429c19798d7a`, tree `247203f94616` on `4be36a3b6`. **TAKE.**

- Read: only `functions/shared/myTeamsGrades.mjs` changes in the product, +8 -3. The new reason is written only where the student has a Recovery and no other work on the lesson, and never for a part the teacher graded, so work a student did is not called missing.
- Through the real publish builder and the server's own check of what is stored: the three parts read "missing" and the estimate is 32. A student with the same Recovery and one wrong Classwork answer also gets 32; one who did nothing gets 16.
- A state of its own is right: Sync does not raise such a part, and treating it as "nothing turned in" makes the card promise a raise that is not sent (its test goes red).
- Six faults of mine, each red: the match removed, the state made the same as nothing turned in, the missing status dropped, the Late Pass line dropped, the publish's words changed, every held grade read as left blank.
- 54 platform and tools test files that reach these modules: 829 of 829. Ledger, lint and writing checks clean. Nothing removed or loosened.
- Not run: the full platform suite, the emulator jobs, and the browser journeys of the card, whose made-up data has no such part.

`slice-patches/teams-makeup-after-recovery-only/`, commit `455f446edb5e`: a failing test with no mend, waiting for Q725. **It reproduces**: green before `b1f0f3d2e`; red on it, on `e621c17f0`, on `4be36a3b6` and with the card patch. No verdict to take: it must not join a release without its mend.

## The full-screen Log Out checks (after-release lane, 29 December)

`slice-patches/full-screen-check/`, tests only, for after release two, on `c7d76ab21`.

- First cut `c930a2a16`: TAKE WITH CHANGES. It turned `tests/platform/logOutCheckWaitsForFullScreen.test.mjs` red, which held the old line.
- Second cut `da38f483a`, sha256 `d90bb4096148`, tree `605fa68970c3`: **TAKE.** The browser driver is the first cut's. In full Chromium and in the headless shell: the Log Out checks 4 of 4 runs each, `--part=frame` 153 of 153 each; red in both when leaving full screen does nothing and when entering is refused. The platform test and `studentQuestionFrame`: 18 of 18, and red with three faults of mine. Not run: the full platform suite, the driver's other parts.

## Approved work of 23 and 24 December, cut again (polish fixes lane, 27 December)

`claude/lane-polish-fixes` at `2b60f7cd266f`, `slice-patches/december-24/`, on main `7205e19b49f0`. **TAKE all five. Nothing owed.**

| Patch | sha256, tree | Owner's yes | Verdict |
|---|---|---|---|
| Typed sets and bars, #970 | `105c3b8b5235`, `e7658d15ccbc` | Q340, Q400 | **TAKE** |
| State test words, #971 | `77c68f029824`, `9fc7725e7a2d` | Q353, Q381 | **TAKE** |
| Shorter hints, #972 | `6c269775ed64`, `1a1161e35ba5` | Q354, Q393 | **TAKE** |
| Accessibility gaps, #947 | `fc7289bc4e92`, `14f1e5c1881e` | Q287 | **TAKE** |
| Server: a lab is named by its lesson, #987, alone on main | `622cde434684`, `286330690c03` | Q431 | **TAKE.** Its functions release is a separate yes, after the count script has run |

- **Same as approved:** every hash and tree is as stated. Outside the ledger, each patch has the lines of its pull request, but for the four points below. I read each yes in the owner's decisions.
- **The combining test (a):** it asks for the button's new spoken name, "Combine with another account: " and the student. It still needs a name after the colon, so it is no looser.
- **The two state test sentences (b):** word for word the same; main had moved them to `texasStandardFacts.mjs`.
- **The saved hints (c):** 75 lines differ and every one is a hint. The test that compares them with what the site deals passes.
- **The left-out line of #947 (d):** main already stops that mark, and `marksStopBlinking` finds no other that pulses without end.
- **Tests:** on the four, 13,064 near tests; on #987, 6,417. In each, 1 fails, only because my install lacks one AI package. The lab emulator tests pass, 16 of 16, and the isolation suite, 5 of 5. Ledger is clean at every step.
- **Browser checks on the four, all clean:** combining accounts, the accessibility gaps, the notes PDF, typing on a real keyboard, the test-style screen.
- **Faults planted:** six, all caught. One in the set typing (`{x|x|, 2}`) is caught only by the real keyboard check, not by a unit test.
- **On the joined merges (`26c1c1a7f`):** two ledger record files clash, no code (`SignInAccess.jsx.json` and `mathPathFunctions.js.json`): keep both sides' records. The ledger is then clean, and none of 2,990 near tests fails.

**Raised:** no test holds #971's new words.

**Not run:** the full suites, the nightly operand race, and the other browser jobs.

## The next merges, joined: #1019, #1020, #1018, R2 and #1021 (27 December)

`claude/lane-after-release-set` at `26c1c1a7f` (tree `9b2c49740650`), on main `7205e19b49f0`; R2 at `4e2e566c7`. Only the hand-mended lines and the joined behaviour were read.

**TAKE. Nothing owed.**

- **Hand-mended lines** (`07d3f8e86`, `894d6737b`, `45ad6b94a`): `mathPathFunctions.js` keeps both imports. `teachingSettingsStore.test.mjs` keeps R2's sign-in lines and both export names. No ledger record is lost: four import records became two, each with both texts. The #1020 and #1021 joins needed no mending.
- **Run records (#1018) with R2:** all 17 scheduled jobs go through R2's wrapper. I ran each in the emulator on an empty database, with the record switched on and R2 as shipped: each left one record, with the right job and district. A district the server does not know is recorded as refused, and the other district still runs. Switched off, nothing is written.
- **Triggers:** the nine from before and `writeLessonRules` all have R2's district wrapper. I ran `writeLessonRules` with its switch on. A lesson or class with no district label still gets its rules, as R2's one-district ruling says. One that names another district gets none.
- **`stampCreatedAskTeacherQuestion` has no wrapper, on purpose:** its work is to correct the label.
- **Sign-in words (#1019):** R2 changes no file under `src/`. Its own refusals are shown word for word, and the Q591 sentences still appear.
- **Kept answers (#1021):** R2 changes neither the browser code that keeps an answer nor `gradingFunctions.js`, where the job that turns it in lives. Read, and covered by the existing tests; not walked in a browser on this tree.
- **Tests on this tree:** 3,102 in 330 files on districts, sign-in, scheduled jobs, answers, Recovery and Classroom; all pass. Ledger, lint and writing check are clean.

**Raised, for when the run records are switched on:** if the list of districts cannot be read, or names none, a job fails before any record is written. It is only in the log.

**Not run:** the full suites and browser jobs (the lane runs the suites).

## The after-release set, complete (27 December)

`claude/lane-after-release-set` at `30a30e5c8` (tree `19510c07ac0c`), on main `7205e19b49f0`. **TAKE. Nothing owed in the code.**

- **The ledger record owed is in** (`56df93573`), and the ledger is clean.
- **Classroom patch, `b1f0f3d2e`:** the same as its audited file `85d33365f601` (audit ten: TAKE).
- **Rules line, `30a30e5c8`:** the same as its audited file `17c15f52c6d8` (audit nine: TAKE). It is last, so it can be left out. It must be live before `LESSON_RULES` is turned on. A copied lesson leaves its rules behind, so the line does not stop a teacher copying one.
- **Two faults planted, both caught:** without the new check on updates, the lesson rules test goes red; without the "left blank" check, two Recovery tests go red.
- **Tests on this tree:** 5,273 related tests; 1 fails, only because my install lacks one AI package, and 2 are skipped without an emulator. Those 2 pass with one. All 496 rules tests pass. Ledger and writing check are clean.
- **With R2:** all 498 rules tests pass at `7aaf620ee9d1`. At R2's newer tip `90400803e` the one clash is still `teachingSettingsStore.test.mjs`; with it settled, the ledger is clean and 2,259 Classroom, Recovery, district and settings tests pass.

**For the integrator to confirm** (the first two were raised below):

- Case review words beyond Q604's two sentences.
- With the Recovery fix, a student's average can go down.
- The Classroom patch's own words for teachers: "Left blank: Recovery only", the notice before a Reconcile, and the reason in Grade Export. **Answered: Q622, read in the owner's decisions.** The first two points are asked again with the merge of #1019 (the integrator).

**Not run:** the full platform suite and browser jobs. The lane is running the full suites.

## The after-release set, joined (27 December)

`claude/lane-after-release-set` at `a5ef6808a`, on main `7205e19b49f0`. Only the joining was read; each patch has its own audit, except the sign-in words, which I read here.

**CHANGES: two lines of text. The joining itself is sound.** The Classroom patch (Q603) and the rules line are still to come and are not covered.

- **Second look, `4d7761abf` (tree `b8a59d3ca8e6`): one ledger record owed.** Both lines below are corrected and the lesson rules test names a known district: 16 of 16 on this tree and joined with R2. But the changed comment gives that hunk a new key, so the switch ledger is red. In `docs/plans/switch-ledger/src/auth/authErrorText.js.json`, `73eff2f7e581f84b` becomes `8d62a85704a523aa`; with that it is clean.
- **Owed:** `src/auth/authErrorText.js:16` says "PROPOSED WORDS, for the owner to approve", and `docs/plans/switch-ledger/notes/signin-error-words.md` says they are not approved. They are, word for word: Q591.
- **For the integrator to confirm:** Q604 records two case review sentences. The patch shows four more, and new labels ("Late Pass", "Later last day set", "own last day", "this student's own date"). I find no yes on record for those. Nor for one effect of the Recovery fix: a lesson that was left out now counts, so a student's average can go down.
- **Each commit equals its audited file.** The added and removed lines are the same in all ten, ledger included; demo patch 5 is so after `a5ef6808a`. Nothing was mended by hand. `14b11c3de` adds ledger records only, and its box is right.
- **Sign-in words, read here:** the three sentences are Q591's. Errors that already had words keep them, and the code goes to the browser's log.
- **Recovery with settings step 2:** tried with a lesson that carries rules, switch off and on. The grade is the same (exit ticket 60, untouched parts blank), and the Late Pass is still named. Nothing reads the rules yet.
- **Deletion, export and demo undo:** they share no record type that clashes. The new log action `demo_people_add_undone` names a class, never a student.
- **Tests on this tree:** 5,260 in the files these patches touch or that cover the same areas; 1 fails, only because my install lacks one AI package. Ledger, lint and writing check are clean.

**With district R2 (`7aaf620ee9d1`):** no new callable is added. The one new trigger, `writeLessonRules`, has its district wrapper and is on every list. One file clashes, and one test needs a word:

- `teachingSettingsStore.test.mjs`: keep R2's sign-in lines and this set's two export names.
- `lessonRules.test.mjs`, the "OFF as shipped" test, goes red: its made-up lesson says `north-district`, which R2 refuses. With a known district there it passes, 14 of 14.
- With R2 on, the wrapper reads a lesson's class and teacher before the switch is asked. So "it ends before it reads anything" is no longer exact. No screen changes.
- On the joined tree: 5,349 tests, 2 fail (the one above, and the missing package). Seven emulator suites pass, 269 tests: demo writer, record district, student purge, district export and purge, backfill and its undo, callable boundaries.

**Raised:**

- `google-sign-in-blocked` (polish top twenty) changes the same line with other words, and does not apply on this. Q591's words are here, so it should be dropped.
- `repair-match-recognitions.mjs --assume-current-district` refuses once any other district has a record. Run it before the demo district's record is written, or label the matches first.
- `studentAuditTargets.test.mjs` does not see an action written through a constant, so it missed `demo_people_add_undone`.

**Not run:** the full platform suite, browser jobs, and the rules line. The lane is running its own.

## OWN-LESSON-QUESTIONS and OWN-LESSON-EXAMPLES, in the place-7 series on #1013

**`d04f6b792e33` then `9d6ec33b4125`: TAKE both, nothing owed.** The second is cut again: four examples in `lessonPolynomials.test.mjs` have new numbers, and no other line differs. All four are right by hand; the file passes, 10 of 10. Tree after it `ceba0f273874`, as the lane says. Ledger and writing check are clean.

The cut before it, `1c33de5a58cb`, was TAKE too. In the first, the new cut adds the fix owed below and changes nothing else.

- **Trees match:** `a5ae8ea1eebf` after patches 1 to 4, then `d3e158d386b3`, then `55fe5cd4b609`. Patch 1 also changed; it is not mine to read.
- **Ran on the new end tree:** 560 tests, 0 fail: every test file the two patches change, with the two that count lesson files. The 266-file run below was not repeated: one test file is all that changed in these two. Ledger and writing check are clean.

The first cut on this base, `ba22b3cf9f40`, was TAKE WITH CHANGES:

- **Owed, in the first:** `tests/platform/lessonLinksPreflight.test.mjs` goes red. It is new with #1013 and asks for 57 files in `teacher-import-jsons`; the patch leaves 55. It passes on `3ddc815015ae` and on the series up to patch 4. With the sweep reading `tests/fixtures/lessons` too, it passes, 10 of 10, with the minimum unchanged.
- **Trees match:** on `3ddc815015ae` with patches 1 to 4 (`71afa3dc37ac`), then `69415d47f116`, then `b14becd7c121`. The fix will change the last two.
- **What differs from the cuts I took:** nothing in the first; two switch-ledger files in the second. Ledger over both and writing check are clean.
- **Ran:** all 266 test files that read a lesson file or use a shared lesson fixture: 3,229 tests, 3,228 pass, 1 fail (the one above).
- **Not run on this tree:** browser drivers, `polish-screens`, the full platform suite.

## OWN-LESSON-QUESTIONS and OWN-LESSON-EXAMPLES, cut again for place 7

**`d3f4f83aea38` then `4bc2d2db1da8`: TAKE both, nothing owed.** The lane reports the owner's yes for both (Q528).

- **Corrected:** I first gave TAKE on `bb55369ad31c`. It turned `worksheetPrintsNoAnswer.test.mjs` red, a test that came to main after the first cut. The lane found that; I had not run the test. The new cut changes only that file: the sweep reads our own test lessons too, and its minimum of 57 lessons is the same. With that change taken back out, the test is red (55 lessons).
- **Ran on the new end tree:** all 262 test files that read a lesson file or use a shared lesson fixture: 3,160 tests, 0 fail.

- **Trees all match:** base `155c9526a419` (main `ec2d0ec5700a`, both place-7-second sets, 1-late-answers), then `f6cb3f097c8c`, then `a64176621abf`.
- **What differs from the cuts I took:** the first adds and removes the same lines, but for the test file above. The second differs only in one switch-ledger file, where its records join the small-decimal ones. The ledger over both in one step is clean.
- **Writing check:** clean.
- **Not run:** the full platform suite, the browser drivers and the CI job `polish-screens`.
- **Test names:** 18 reworded and 1 added, as before. None lost.

## OWN-LESSON-EXAMPLES, after OWN-LESSON-QUESTIONS

**`15dbd5c054fe`: TAKE, nothing owed.** Its merge needs the owner's own yes, with the first.

- **Trees:** `01f337f3fda0` on `4db7302ec45f`, as the lane says. On the firm base `0ebb7031917e`, after OWN-LESSON-QUESTIONS, `a345f571bbfa`.
- **What runs:** 13 of the 15 `src/` and `functions/` files are the same code once comments are removed. The other two change text only: one line of the honors backlog, and the examples in three messages of `toolSchemas.js`. The check that prints those messages accepts all three new examples.
- **The two new questions:** every key is right by hand and by machine, and so are the hints, back-up step and review lines. I planted three wrong keys, one at a time; each turned a lesson test red.
- **The sweep's 54 texts:** the same shapes and the same exponents, with no duplicates (1,672 and 3,338 shapes, as before). The full sweep, `SIMPLIFY_SWEEP=full`, passes.
- **Ran:** 190 tests in the files it changes and the ones beside them, 0 fail. Switch ledger, lint and writing check are clean. Browser: both lesson drivers, `feedbackTeaches`, `afterLastMiss` and `divisionReplay` pass.
- **Not run:** the full platform suite and all of `tests/tools`. The lane reports both green.
- **Test names removed:** none.

## OWN-LESSON-QUESTIONS (`claude/lane-blank-submit` at `bfb8712b4`)

**OWN-LESSON-QUESTIONS `da32f97e0e21`: TAKE, nothing owed.** It replaces `5989db774cd6`, which was TAKE WITH CHANGES. The questions, keys, standards and marking are right. The merge is the owner's own yes. Two lesson files are replaced with our own.

**The new cut** adds the owed test and changes nothing else. Trees: `4db7302ec45f` on `df50a21a8`, `c6d1206d1f27` on main `8397800f1`, as the lane says. The test lists all 18 cards with their groups. I moved one card in each sort again: it goes red both times. All 15 tests in its file pass on both trees; ledger, lint and writing check are clean.

**The first cut, `5989db774cd6`:** base main `df50a21a8`, tree `1219022437d2`; with the patch and its two `git rm` lines, tree `c09c24314c96`, as the page says. It applies unchanged on main `45f9341d7` too (tree `86db34cea2c5`).

- **Owed then, now in: a test that holds the two sorts to their right groups.** The worked-step test used to name the group of every card in the lesson's two sorts. It now does that for two sorts written inside the test, so nothing holds the lesson's own (`polyops-cw-1` and `polyops-pr-3`, nine cards each). I put one card of each in a wrong group: all 346 tests in the 32 files that read these lessons still passed. The same fault in the old lesson turns `kSteps_lessonWorkedSteps` red on main. All 18 cards are in the right group today. A list of each card and its group in `algebra2OperationsOnPolynomialsLesson.test.mjs` is enough.
- **Every question, all 65, worked by hand:** answers, options, hints, back-up steps and worked solutions. No error found. All 32 are A2.7B and all 33 are A2.7C.
- **The same by machine:** a separate algebra program divided all 15 Workshop divisions and worked the nine add, subtract and area-model questions again. It read 196 equations out of the hints and solutions. 181 hold as written; the other 15 are lines that name a value or an equation to solve, or are decimals, and are right by hand.
- **Marking, on the server's grader, 91 boxes:** each key is right; so is each typed key with raised powers, with spaces, and with its terms in another order. A wrong value, a changed sign and an empty box are each refused. Of the 57 options, only the key is right.
- **Other faults planted:** a wrong typed key, a false worked step and the new folder missing from the CI list each turn a test red. A wrong key on a question answered in words (`polydiv-pr-7`) does not. It did not on main either, so that one is raised, not owed.
- **No other test is weaker.** The sweeps over lesson files read the new folder as well, and no minimum went down. The Recovery Practice families are not touched, and all 12 warm-up and exit-ticket questions are bound to the same families as before.
- **`src/`:** one comment and six maintainer's notes, words only. No screen changes.

**Run here:** switch ledger clean on main `45f9341d7`; lint has no errors; the writing check passes; the 32 test files that read the lessons (346 tests) on that main; the lesson import (6 of 6) and the demo school (21 of 21) on the emulators. Browser: both lessons' own drivers, `afterLastMiss`, `feedbackTeaches`, `divisionReplay`, dividing polynomials on a phone, and all 65 questions in `everyQuestionRenders`. All pass.

**Test names removed:** none is lost. 18 tests in the changed files have a new name, each with its new form in the same file, and one is added. By the same count, NEW-VIEW-CHECK, NEW-VIEW-CHECK-IN-CI and #972 (at `c6e4f1fdc`) remove none.

**The landing order after #992:** I built #990, #991, #992 and LATE-ANSWERS-ON-RESULTS on main `8397800f1` and got the four trees the integrator gives, to `edc9d1cfa7a8`. LATE-ANSWERS-ON-RESULTS was then cut again (`770f174d30e3`), and I built that step again: `465e2491bbad`, as given. This patch applies there unchanged and shares no file with what the new cut changed. I did not build the later steps.

**Full platform suite on `c09c24314c96`:** 22,897 tests, 22,895 pass, 2 skipped, 0 fail; tool tests 2,035, 0 fail. It was not run again on the new cut, which adds one test.

**Not run:** the other five journeys the lane names on the teacher and student harness, and `everyQuestionRenders` over every lesson.

## The #972 join: PLATFORM-WORDS with main `df50a21a8`

**JOIN-972-df50a21a8 `d5c74b91ef9c`: TAKE, nothing owed.** The three steps on `3ac9caa73252` give tree `0d0a29d39be9`, as the lane says. Full platform suite on it: 22,898 tests, 22,896 pass, 2 skipped, 0 fail; tool tests 2,035, 0 fail.

- **The join changes nothing that was approved.** Outside the list of long texts and the three saved copies, every line the pull request adds or removes is the same before and after it.
- **The list is what the tool makes.** I started from main's list and ran `check:writing -- --shrink`: the same file, byte for byte. 1,374 lines out, none in. The three saved copies differ from the new main in "hints" alone.
- **The hints, on the new main and on the join:** the four places the owner kept are the same in all 93 showings in the lesson files, in English and Spanish, and in all of theirs in 5,066 other questions. No hint or tip is less translated. The same 16 My Math Path questions lose their one empty hint, and nothing else changes in number.
- Ledger, lint and writing check clean.

## NEW-VIEW-CHECK-IN-CI, after NEW-VIEW-CHECK

**Cut again as `46d64b0f5d8d`: TAKE stands, and it still needs the owner's own yes.** Only the place changed. It adds and removes the same 27 lines, in the same order, as `09661af1f482`; the two `ciAreas.mjs` lines now sit after `workedExamplePlayer*` in the same list. After NEW-VIEW-CHECK `f58ac550f67d` I get the lane's trees: `e02ec29be2b6` on main `094994274` and `b37ab9f06b46` on the firm base `0ebb7031917e`, where `ciPlan.test.mjs` passes (23 of 23). No test name is removed. The lane's 521 tests and browser check were not run again here.

**NEW-VIEW-CHECK-IN-CI `09661af1f482`: TAKE, with the owner's own yes, because it changes a workflow.** After `f58ac550f67d` on main `60a4f37aa616`, tree `56c332eae596`; with PLATFORM-WORDS `da149bc55922` too, tree `ec32adcaad05`; both match. Nothing owed. Three files, no product code.

- **Can the step go green without the check running? Not by any way this patch adds.** The step runs after an earlier failure, and a server that does not start fails the job. With no server, or no Playwright, the check exits 1. Red in the contract test: `|| true` after the command, no address, the wrong port, the plain server in place of this one, no `!cancelled()`. Red in the area test: the file out of the area.
  One way stays open, for every driver there and not only this one: `continue-on-error: true` on a step turns no test red. Raised, not owed.
- **The port edit loosens nothing.** It adds this server to a rule and keeps the old one: the emulator-config driver (`secureAccessParity`) pointed at another port still goes red.
- A pull request that changes the check, its lesson, either config, the frame, the moving board, the example player or the note cards runs the job.
- I ran both steps' own commands: 76 of 76 in 67 seconds. The job took about two and a half minutes on main's last two runs, of 20 allowed.
- Ledger and lint clean.
- Full platform suite with this patch in: the lane's own run, not mine, on tree `56c332eae596`, without PLATFORM-WORDS: 22,558 tests, 22,556 pass, 2 skipped, 0 fail.
- Not run: the workflow itself on GitHub, and the Playwright version CI installs. The first pull request that carries it is its first real run.

## NEW-VIEW-CHECK (`claude/lane-design-moving-explanations` at `401e82a4b`)

**NEW-VIEW-CHECK `f58ac550f67d`: TAKE, nothing owed.** Test files only. On main `60a4f37aa616`, tree `d146b41821d5`; with PLATFORM-WORDS `da149bc55922` after it, tree `25d71fdbd848`; both match. It replaces `2608f7085af5`, dead, and differs from it in `tests/browser/movingNotesInNewView.mjs` alone.

- Both things owed are done. The new view is looked for on the graph's page too, and a named button that is not drawn now fails the check by name.
- Run here: 76 of 76. My two faults that used to pass are red: the graph's page in the classic view (2 failures) and Play hidden in the product (18). Ledger and lint clean. The tests that read the browser folder pass on this cut: 3157 tests, 0 fail.
- Full platform suite on the cut before with PLATFORM-WORDS `da149bc55922`, on main `60a4f37aa616` (tree `e7d5df5a8696`): 22,558 tests, 22,556 pass, 2 skipped, 0 fail; tool tests 2,031, 0 fail. No platform test runs the one file that differs. NEW-VIEW-CHECK-IN-CI is not in this run.

The cut before:

**NEW-VIEW-CHECK `2608f7085af5`: TAKE WITH CHANGES.** Test files only. On main `60a4f37aa616`, tree `8290743b0571`; with PLATFORM-WORDS `da149bc55922` after it, tree `e7d5df5a8696`; both match.

Owed, both in `tests/browser/movingNotesInNewView.mjs`:

1. **It can pass without the new view on the graph.** The frame is looked for once, on the notes page. I opened the graph's page in the classic view (`classic=1`) and all 72 checks still passed. After each page it opens, it should look for `[data-student-frame-places]`.
2. **"Play and Next are in view" passes with no Play button.** Only buttons that are drawn are measured. I hid Play in the product and all 72 passed. On a step that moves, Play has to be there.

What holds:

- The browser check passes here on `60a4f37aa616`: 72 of 72, twice, and the picture shows the new view. The lane had not run it on this main.
- It goes red with the new view off in the server, with the notes page in the classic view, and with something drawn over the example's buttons.
- **No other lesson sees a difference.** I built the made-up school's records on main and on the patch for ten lesson names (none, every existing one, and one that does not exist), each with and without a compiled lesson: identical. Only `questions=moving` differs. The note cards are added only for a lesson file that has them, and only the new one does.
- Ledger and lint clean.

Raised, not owed: no workflow runs this check, so it guards nothing until someone runs it by hand. NEW-VIEW-CHECK-IN-CI, above, answers this.

## PLATFORM-WORDS, cut again on main (`claude/lane-design-moving-explanations` at `58273ddf6`)

**PLATFORM-WORDS `da149bc55922`: TAKE.** On main `498674247c56`, tree `4c8fd16aab8f`, matches. It replaces `19af8422392b` (tree `d972b8e9da66`), on which everything below was run. I compared the two trees: one line differs, in `docs/plans/switch-ledger/notes/platform-words.md`, which now says that 16 My Math Path questions lose one empty hint (13 in Algebra 1, 3 in Grade 8; my count is the same). No code, test or list differs, so the full runs stand. Ledger and writing check run again on it: clean. `5f4f338bed78` is dead too. It has no switch: every student sees the new words. The owner approved the wording on 24 December (Q354); the merge is still a separate question for the owner. Full platform suite on it: 22,550 tests, 22,548 pass, 2 skipped, 0 fail; tool tests 2,031, 0 fail.

- **The four places the owner kept are word for word as on main, in English and in Spanish.** I dealt hints on both trees. In 2,481 groups of texts from the lesson files, all 93 showings of the four are the same and no group has more or fewer. In 5,066 other questions (stored, and drawn from the families) the systems, turning-point and absolute-value hints are the same in all of theirs. The story hint is in the lesson files only, 3 showings.
- **No hint in those 5,066 questions is worded in a way that is on neither main nor the cut the owner's table was made from.** No hint or tip, there or in the lesson files, is less translated than it is on main.
- **One claim is not exact: some questions do have one hint fewer, and that is a repair.** 16 My Math Path questions in Algebra 1 and Grade 8 (43,092 filled-in questions dealt) can show, on main today, a hint that says only "." or "Work from the graph of f(x) = x - 4: .". This patch drops it. Nothing else explains any difference in count. Nothing owed.
- **The new test holds.** Nine planted faults go red: each of the four shortened, the systems hint cut or made longer in front of its closing sentence, a fifth long hint. The systems pattern reads only the closing sentence, so for that hint it is the list of long texts beside it that catches the front.
  A tenth stayed green: a long fallback line in the systems family that no surveyed question reaches. The test measures what is dealt, not every line in the code. Raised, not owed.
- `long-explanations.txt` only loses lines (1,374). The three saved copies differ from main in "hints" alone. `supportFamily_systems.test.mjs` is main's. Ledger, lint and the writing check are clean, and 2,275 related tests pass.
- Not checked: this cut together with the moving and notes patches. No Spanish speaker has read the new Spanish.

## Teacher-boundary re-cuts at `91b29156a734`: replaced by the current cuts above

| # | Patch | sha256 | Tree | Verdict | Owed |
| --- | --- | --- | --- | --- | --- |
| 1c | TEACHER-SEES-OWN-CLASSES | `5d1428ab1765` | `0c27c9226205` on `d542afea7b2f` | **TAKE WITH CHANGES** | One ledger record in key order |
| 1a | ASSIGNMENT-CLASSES-OWNER | `69c08ace332d`, unchanged | `17d1b2212e0c` on `dc3ce3280282` | Nothing owed; waits for the runs below | Deploy only after 1c is released |
| 1b | TEST-CYCLE-RECORDS-OWNER | `ad55e31871d3` | `8656941c98e1` on `dc3ce3280282` | **TAKE WITH CHANGES** | A lock-out (below); one ledger record in key order |
| 2 | GRADE-MONITOR-OWN-CLASSES | `6b196bcde9cd` | `fdf417355617` on `dc3ce3280282` | **TAKE WITH CHANGES** | One ledger record in key order |

Every sha256 and tree matches. All four apply in that order on main `d542afea7b2f` (tree `1c088a0f69e3`).
- **Owed, 1c, 1b and 2: the platform suite goes red.** `switchLedger.test.mjs` wants each record's entries sorted by key. Not so in `classModel.mjs.json` (1c), `functionsCommon.js.json` (1b) and `classroomFunctions.js.json` (2). The ledger script does not check this and passes.
- **Owed, 1b: the rightful teacher can still be locked out.** I made it happen with the real callables. A record from before this deploys names no class; its student moves to another teacher; the rightful teacher then does anything to that record (I waived a review).
  The server now writes the student's *new* class on it as the class it was opened in. If it is the oldest record, the rightful teacher is refused the whole Test, and the colleague is let in once the list names their class. Write that field only when a record is created, and hold it with a test.
- **The new rule in 1b, which the lane asked me to look at hard, holds otherwise.** Tried with the real "save class", which always logs the teacher; no browser can read or write that log.
  A class handed over and taken off, with work from the remaining class: kept. A former teacher who points the Test back at another class of theirs: refused, until a student of that class begins it; 1a stops the re-pointing itself.
- **For the page and the owner, not owed:** the remaining class is refused if none of its students has begun, until one does or the administrator opens the Test. The same for last year's Test reused after its old class went to a colleague, and for a class whose teacher was never logged.
- **1c answers all I asked:** the class order is kept, the "not on any class roster" warning is back, a refused save says why and the review window stays open, and Release feedback names the class.
- **2 no longer asks for students by class.** It reads the roster rows on the teacher's own posts, before the newest 500 are taken. `singleClassGuard` passes.
- **Ran, all four together on main `d542afea7b2f`:** ledger, lint (no errors), build, first load (within its baseline), 20 tests in the changed platform files, callable boundaries 101 of 101, callable isolation 5 of 5, Test Cycle certification with 1b's own file 53 of 53. All pass.
  The full rules suite 467 of 467. **Running:** the whole functions emulator suite and the teacher browser journeys (so far colleagueClassJourneys C1 to C12, journeys and studentNameJourneys pass). **Not run yet:** the platform suite; I will run it on the next cut.

## PUBLIC-PAGES, third cut (`claude/lane-public-pages` at `67c0aa96c`): TAKE, switched off

sha256 `92b40f892f9e`; tree `08320133d799` on main `32a5b9bb41f4`, matches. It applies on current main `870b3d781`, where I ran everything below. Switch `PUBLIC_PAGES`, off.

- **All five things I asked for are done.** The only product code changed since the first cut is the words, a comment, and the draft notice, which now shows on any page that is not "approved".
- **The switch can no longer go on over a blank.** I went in the same way as before: the new test fails on 3 drafts and 15 blanks, and a second fails until `firebase.json` sends no-cache for the three addresses. Writing something else over the blanks and marking the pages approved fails too, because the owner's table must match and say "owner approved".
- **The corrected sentences agree with the code:** T-03 (email and password too), P-22 with the new P-49 (Student Spotlight, only if the student chooses Present Now), P-31 without the claim about teachers being told, and P-20 without "only". The stronger P-20 waits for 1c, 1a and TEACHER-READS-OWN-STUDENT.
- **Off is still main, byte for byte:** 783 files, my two builds.
- **Ran:** 314 tests in the files it reaches, the browser run 148 of 148, ledger, lint, writing check. Full platform suite on `870b3d781`: 22,129 tests, 0 fail, 2 skipped; tools tests 2,029, 0 fail.

- **Leaving `firebase.json` out is right.** The switch cannot fold it, so a line there would be live at the next deploy with the pages still off. The new test makes the two go out together.
- **`switchLedger.test.mjs` passing while the ledger script fails is not a gap worth a patch.** The test checks the list of switches, the form of the records and the script itself, on samples. Only the script compares a branch with main, and it runs as its own job on every pull request and every push to main (`full-platform-suite.yml:584`), so stale records stop there. A lane must run `npm run ledger:switches` itself, as `AGENTS.md` says; the test is no stand-in for it.

**Before the switch goes on, for the owner:** read all 75 sentences, fill the 15 blanks, and approve each page. "What MathMaster keeps about a student" still reads as a full list and is not one.

## PUBLIC-PAGES, first cut (`39c5e8666`), replaced: was TAKE WITH CHANGES

sha256 `57ea0ffa137b`; tree `811b10b0632d` on main `32a5b9bb41f4`, matches. It also applies on current main `3c11bfcef`, where I ran everything below. Switch `PUBLIC_PAGES`, off.

**Owed before it is taken (five):**
1. **Nothing stops the switch going on with a blank.** I turned it on and changed the one line of the fold test that says it is off. Every test of the three pages then passed, with all the blanks and the draft notice still there; only the switch list's own row was left to correct. The words test even requires the blanks on Contact and the draft mark. A test must fail when the switch is on and any page still has a blank or is still a draft, and the words test must allow a filled, approved page.
2. **T-03 is not true.** "Teachers sign in with Google": the sign-in page also offers teachers "Use email and password instead" (`src/LoginScreen.jsx:293`).
3. **P-22 is not true as written.** "Other students cannot see a student's grades or work": in Student Spotlight a teacher shows a student's work to the class with the student's name, once the student agrees (`StudentSpotlightView.jsx`), and P-24 on the same page says classmates can see scores in a game.
4. **P-31, its last part, is not true.** "Teachers are told not to type student information into AI directions": I found no screen that tells them. The only such line is in the request written for the AI (`LessonPreflightModal.jsx:1202`). Take the words out, or add the notice beside the boxes first.
5. **P-20 is not safe to publish yet.** "Teachers see the work, grades, supports and history only of students in classes they teach" rests on boundary fixes that are not on main: 1c, 1a and TEACHER-READS-OWN-STUDENT. Its row should tell the owner to wait for them.

**For the owner:**
- There are 15 blanks, not 14: Privacy 5, Terms 8, Contact 2.
- "What MathMaster keeps about a student" reads as a full list, and is not: it leaves out questions a student sends the teacher, learning goals and class points.
- You chose a public contact address on 16 December (Q16). The page leaves it blank, as the lane was told to.

**What holds:**
- **Off is main, byte for byte:** I built main and the patch, and all 783 files are the same.
- **Signed out, the three addresses reach only the three pages.** On a real build with the switch on, none asks for anything outside its own site, none loads the app's code or a sign-in box, and `/privacy/x` and `/teacher/privacy` go to sign-in as today. No rule or server file is changed.
- **Signed in,** the page still runs the ordinary sign-in check around it, which for a teacher asks the server for their role. The comments that say the page "calls no server" are true only signed out.
- **Every sentence has its row,** letter for letter, held by a test. The other sentences agree with the code or the claims ledger as far as I could check. No email, phone, district, school or person is on the pages; the company's name is.
- **Ran:** the lane's browser run, 148 of 148; 318 tests in the files it reaches; ledger, lint, writing check, first load. **Not run by me:** the full platform suite.

**Raise only:** a student who did not tick "Keep me signed in" is signed out in a new tab. The footer links open one, and that clears what the student's TEAMS card remembers on the device ("Up 4 since Monday"). Any new tab does this today; the links invite it. The no-cache list in `firebase.json` needs the three addresses when the switch goes on, as the lane says.

## Support records, N and R, cut on main `32a5b9bb41f4` (`claude/lane-accessibility-fixes` at `57b99ad45`): TAKE both

| Patch | sha256 | Tree, with groups 1 and 2 and what comes before it in group 3 | Verdict |
| --- | --- | --- | --- |
| A11Y-N-LARGER-TEXT-RECORD | `b967de1e58ed` | `add7d520345d` | **TAKE**, with the owner's own yes; its code and tests are the same as in `594bfe309293` |
| A11Y-R-EARLIER-RECORDS | `af7b9132b736` | `42f2164e42f4` | **TAKE**, in one release with M, O and Q, with the owner's own yes |

- **What I asked for on R is done.** A new high-contrast record now reads "Partly provided. Buttons and answer boxes have edges that can be seen in both themes; small grey text does not change."
- **For the owner:** this sentence is the lane's, on the integrator's ruling. The three on earlier records are the owner's own, unchanged.
- The sentences now also stand in the report's list of assignments and in "Support evidence that exists". The assignment's own support line and the case review's line for each assignment still say only "provided"; raised, not owed.
- **Ran:** both trees match; ledger, lint and the writing check pass; 1,685 tests in the files that touch support records and case review, 0 fail, 2 skipped; the browser case Q184. Planted faults, three, all red, the case review tab that nothing held before among them. The database rules tests ran on the cut before; N has not changed since. The full suite is audit eight's and the lane's.

## The cut before of N and R (`bcc09075c`), replaced: R was TAKE WITH CHANGES

| Patch | sha256 | Tree on `4d3a1e29f206` | Verdict |
| --- | --- | --- | --- |
| A11Y-N-LARGER-TEXT-RECORD | `594bfe309293` | `0d60f0a961a5` | **TAKE**, after M, with the owner's own yes |
| A11Y-R-EARLIER-RECORDS | `c343d7f9102f` | `46278432338b` | **TAKE WITH CHANGES** (one, below), with M, O and Q, with the owner's own yes |

I put on the lane's whole stack; every tree it names on the way, and the final one (`8b5cf8775457`), matches. I audited N and R, and in M, O and Q only what they write in a record. The rest of the stack is not audited here.

- **Owed, R: a new "High contrast: provided" record says more than is true.** The owner's sentence calls the old records "partly provided", one reason being that small grey text did not change. It still does not change, as the lane's own page says. In the light theme an assignment's edges were already dark and O leaves them so.
  Yet from R on a new record gets no words at all, so a report reads "partly provided" before the release and plainly "provided" after it. The lane noted this on its own page, but not in R's part of the delivery notes, where the owner would read it.
  **The integrator has ruled:** the lane adds a short sentence, so that a new record never reads as fully provided while that text is unchanged. The code comment that version 2 is "the whole of it" needs the same correction.
- **What is stored, in the running app:** a student with the three supports, and one with inclusion only, open an assignment. All three records say version 2, each under its own id. If the page is not larger or not decluttered, no version is claimed.
- **New high-contrast records claim version 2 without looking at the page, and that is enough.** An assignment turns high contrast on from the same plan the record is made from, and R cannot be in a release without O, which it is built on.
- **Nothing stored is changed.** The words are added as a record is read, and they are the owner's, word for word. A staff member's own record never gets them. Counts of assignments stay as they were.
- **Ran:** 22 of 22 support-record rules tests in the emulator, N's among them; 1,684 tests in the files that touch support records and case review, 0 fail, 2 skipped; ledger and lint; the browser case Q184. **Not run by me:** the full platform suite. Audit eight has the rest of the stack, and runs it.
- **Planted faults, six:** five go red in the platform tests. Taking the words off the two screens does not; the browser case covers the report, nothing covers the case review's support tab.

**Raise only:**
- N says no report changes. One small thing does: an assignment opened before and after the release reads "provided (2)" in the report's list of assignments.
- The words are missing from three places that still say "provided": the report's list of assignments, the case review's "Support evidence that exists", and the support line on an assignment. The printed case review has them, under its limitations, not beside the count.
- "Larger text. In 1 assignment: Larger text: partly provided." names the support twice.

## Content patches (`claude/lane-content-fixes`): TAKE all three, 1, 2 and 1B together, in that order

| # | Patch | sha256 | Tree on `4d3a1e29f206` | Tree on main `32a5b9bb41f4` | Verdict |
| --- | --- | --- | --- | --- | --- |
| 1 | CONTENT-FIXES-1-LESSON-MARKING | `5631867f97b1` | `511a8a15c7d4` | `20fc6c1f5285` | **TAKE** once the full suite passes (running) |
| 2 | CONTENT-FIXES-1-PATH-MARKING | `6be120570aec` | `3474189723b8` | `fed1b6f546a5` | **TAKE** with 1B on top; not alone |
| 1B | CONTENT-FIXES-1B-GRAPH-ESTIMATES | `98900d42b918` (second version; replaces `35f5ed536444`) | not built | `16ca82af540d` | **TAKE**, on top of 2 |

Every sha256 matches, and the trees of 1 and 2; the lane's tree for 1B is on a base I do not have, so I did not compare it. They apply on current main in the order 1, 2, 1B. Ledger, lint, writing check, build and first load pass; every build script gives back the committed files.

- **Was owed on 2, done in 1B: a graph reading 0.2 away is right in some versions and wrong in others.** On the four A.3G estimates, 1.5 typed as 1.7 is right and 2.5 typed as 2.7 is wrong: the limit is exactly 0.2 and decimals do not land on it exactly.
  Of 300 draws, an x that is 0.2 off was right in 93. The patch's test tries one draw and passes. A limit of 0.2001 cures it (I tried it); the test should try several draws, x and y, both ways. Nobody is worse off than today, when 0.2 off is always wrong.
  **1B, my own run:** 0.2 off is right and 0.21 off is wrong on all 500 draws, both versions of the savings question included. Its limit and test are its only changes. Put back to 0.2, its test goes red. Ledger, lint and release rebuild pass.

  **Correction: I passed a first version that broke a test, and missed it.** `algebra1FidelityV2Staged.test.mjs` allowed a limit of at most 0.2; with the first 1B it goes red (25 pass, 1 fails). My 1,154 tests did not include that file, and my full suite would not have shown it, because it runs on 1 and 2 only. The second version changes that test and nothing else: it now names each question's limit exactly (0.2001 four times, 0.15 once), which is stricter than the range it replaces. With it, 2,277 tests in the 217 files that touch the Path banks, drafts or limits pass, 0 fail.

- **Full platform suite:** run twice, on 1 and 2 and then on all three. Each time 22,218 tests, 0 fail, 2 skipped, and 2,029 tools tests, 0 fail.
- **On current main `3c11bfcef`** the three apply together, and the tests of the patches and the ledger pass (157). The full suite ran on `32a5b9bb41f4`, not there.
- **For whoever makes the branch:** each patch's switch ledger is clean against the one before it. Against main, 2 and 1B together leave 6 hunks with no box and 12 stale records, because 1B changes again four limits and the release stamp that 2 had changed. If they go in one pull request, the records must be written once more for the two together. No code changes.
- **1, tried on every typed box of the 38 changed lesson files** (86,537 answers, both graders): every key and accepted form is right; no other spelling of a right answer that was right before is refused now; page and server agree. Test pins that moved got tighter or name the new form.
- **1 reaches students only when a teacher imports a lesson from these files;** the site does not read them itself. What happens to a lesson already assigned I did not test.
- **2, by hand:** all 141 changed families read with a drawn instance and worked: the keys are correct. **By script:** 19,300 draws, 59,000 typed keys and accepted forms, 1,682 graph and tool answers, all right. The accepted forms I could compute equal the key, but for the budget question, where `0<=h<=10` is meant to pass beside `h<=10`. No choice list offers the same words twice; the right choice, and only it, is right.
  Nothing that was right is refused now, but for `2(1x+7)` for `2(x+7)`, and answers to 6.6J, 8.10C and the redrawn numbers, where the question itself changed.
- **2 changes nothing for a student until a Path release is published.** Student sessions read the published bank in the database, and I found no Path question in the built site.
  One other door, not on the lane's page: after an ordinary functions deploy, "Refresh course Path bank" (admin page, under Deprecated) installs the new questions without a release. Do not press it.
- **Planted faults, four, all red:** a wrong key in 8.10C, a graph limit of 0.6, the old regression limit in DOL 3, and `b>=420` accepted. The new tests: 56 of 56 and 61 of 61; without the patches 54 and 61 of them fail.
- **Browser drivers:** every question renders (508 questions, no finding) and math entry pass. The two that type Path keys into the math editor are red on main and with the patches, on the same entries: one key of 80 (`|x|`), and the same six spellings of 1,083 drawn keys, all in the Algebra II honors radicals test. The patches cause none of them. (The first also types unfilled templates as if they were answers; I left those out.)

**There before these patches, for the content lane:**
- `mm_A2_7F_v2_quotient-restriction-error-full-repair`, version 2, asks for every restriction of a quotient it never shows. No student can answer it.
- `mm_A_2C_v2_nonconsecutive-points-model`, version 2, says a student reported (2, 7) and shows (2, 6), the answer, beside it.
- `a2r1-p-9`, first box: a student who uses 3.14 for pi is a tenth off in most versions and is now refused. The question says "Use a calculator" and does not name pi's value.
- `{x | x ∈ ℝ, x ≠ 2}` is refused where `{x | x ≠ 2}` is right (A2.7F).

## Operations fix wave, re-cut (`claude/lane-review-operations` at `17060bc91318`): TAKE all six, in order

| # | Patch | sha256 | Tree on `53cb8403cfd7` | Tree on main `4d3a1e29f206` |
| --- | --- | --- | --- | --- |
| 1 | SIGN-IN-GUIDE | `d9f75ec008fb` | `5cca8d025ae0` | `985cecbd3c06` |
| 2 | LOGGER-MESSAGE-KEY | `69ea8207daf4` | `e7a130626772` | `d7ee00dc2a46` |
| 3 | WEEKLY-PATH-FAILS-LOUD | `849452c28aba` | `eafb12f71507` | `0ba0b2224382` |
| 4 | CLASSROOM-TOKEN-REVOKED | `13c1ba1c2a29` | `2ef2dd88cbbe` | `865172f448c6` |
| 5 | RUNBOOKS | `1dab67c1d763` | `60b11109f6d6` | `7bd8c599eebc` |
| 6 | DESIGNS | `d71cab9c44f5` | `d4c9fc46b9f9` | `933a228066a7` |

Every sha256 and tree matches the lane's. They apply on current main with `git am -3`; the ledger passes at each one. Everything I asked for is done.
- **The three red suites are green, on current main:** district jobs 15 of 15, callable boundaries 101 of 101, challenge finish 674 of 674.
- **4 is built differently now:** the push asks whether Google's answer is `invalid_grant` before it touches the Classroom library, so no test stand-in changed. Any other refusal still leaves the connection alone.
- **Planted faults, five, all red:** the two that stayed green last time (a returned failure not counted; a grade written but not returned), any refusal marking the connection, and the section trigger and the weekly sync not marking it.
- **The restore script, run as printed** on an emulator with two databases and ids containing dots: comparing writes nothing; restoring brings back that assignment's grade, answers and draft together and leaves the other assignment alone; an assignment the copy does not hold is refused; the saved record goes to the home folder, outside the clone.
- **Before a second district starts:** with record stamps on and `scopeJobWalks` off, the Monday job now ends as failed for one district. The fault was there before, unseen; the lane pins it and labels it a known gap. Turn the scoping on first.
- **The full platform suite, all six on `4d3a1e29f206`** (tree `933a228066a7`): 22,105 tests, 0 fail, 2 skipped (they need an emulator). `tests/tools`: 2,029, 0 fail.
- **Not run by me on this cut:** the other emulator suites (the lane reports all 42 pass); browser drivers; any Google or production call.

## MASTERED-NEEDS-RIGHT, re-cut with a third patch (`claude/lane-mastered-needs-right` at `8466cc349`, `slice-patches/recut/`): TAKE all three, both switches off

| Patch | sha256 | Tree on the stack at PLATFORM-WORDS (`ecd05385f4b7`) |
| --- | --- | --- |
| 01-mastered-needs-harder-right | `87143bb29f6c` | `b61578df9fe2` |
| 02-count-mastered-without-harder-right | `0afc3b0597f4` | `a9ffd9036d4f` |
| 03-assignment-average-secure-at-most (new) | `ec9ea80b5cb1` | `ebeb1991597a` |

They apply after the moving and notes patches, so the clash I raised is gone. 01 and 02 are the patches in the row below with one ledger entry moved. **03 is grading code.** The lane reports the owner answered "Yes to 167": with the rule on, the assignment average shows Secure at most.
- **Off:** no app file in the build differs in size from the same stack without the three. First load within baseline. The lane pins what main says for 600 made-up students in every reader.
- **01's rule is rewritten in 03:** the old rule is main's function again and the new one wraps it. My own probe from the row below, run again on 03: 149,826 answers, no wrong level, no moved estimate.
- **Six planted faults, all red:** the average still saying Mastered; the Path left to its own 0.9 cut-off; the Path saying Mastered from the average; a wrong DOK-3 answer counted; the assignment count laid over a server record; the count tool ignoring records stored split.
- **Emulator, 17 files:** 107 of 107 as shipped; 105 of 107 with both forced on. One is the lane's test of the shipped state; the other builds its students with the rule already on, so the tool rightly counts three drops where it expects one.
- **For the owner, before turning it on:** a skill that is Mastered only by the assignment average drops to Secure **that day**, with no new answer from the student, and its place on the Path can change. The count tool says how many; it reads real records, so only the operator can run it.
- **Two cut-offs at 90% stay as they are, and the lane's page says so:** the weekly plan still labels a skill at 90 or more as "Challenge" work (`recommendationV2.js:169`), and the server still lets a Challenge open at a stored estimate of 90 (`courseChallengeEarned`, `mathPathFunctions.js:1246`). Neither shows the word Mastered.
- **Full platform suite** on `ebeb1991597a` (the moving stack, PLATFORM-WORDS and these three): 22,148 tests, 22,146 pass, 2 skipped, 0 fail.
- **Not run:** the rules suite (no rules change); browser journeys.

## MASTERED-NEEDS-RIGHT, first cut (`00bd1b293`): replaced by the re-cut above; its checks stand

| Patch | sha256 | Tree on `7410a50b033d` |
| --- | --- | --- |
| 01-mastered-needs-harder-right | `203025082729` | `4cc6568f7066` |
| 02-count-mastered-without-harder-right (read-only count tool) | `e7a495bd6d03` | `ff2ec5a99010` |

Both apply on main `53cb8403c` (tree `986ef590134d`). It is grading code. The owner's yes is needed before either switch is turned on, not to land it off.
- **Off:** the new test pins what main gives over 30,003 scored answers. In the build one file grows, by 148 bytes, and the new checklist words are not in it. First load within baseline.
- **My own probe, not the lane's table:** 1,500 made-up histories, 149,826 answers, up to 170 answers each, so past the 60 rows a skill keeps, with the switches turned on and off part-way. No estimate moved. With the rule on, a skill was Mastered exactly when main says Mastered and a DOK-3 right is recorded or it was already Mastered. Switched off again, every level is main's.
- **Seven planted faults, all red**, two of them in the count tool.
- **Emulator:** the 17 integration files that touch mastery, rewards, goals or retention: 107 of 107 as shipped. With both switches forced on, 106 of 107; the one is the lane's own test of the shipped state.
- **Class Points:** `reachedMasteredEvidence` does not know the new rule, so it says yes for a skill the rule holds at Secure. It cannot pay: payment also needs the weekly history or the stored label to say Mastered, and neither does.
- **For the owner, before turning it on:** students can still see Mastered from their assignment average alone, from one question right (the lane's Q167). Until that is ruled on, the new rule will not reach every "Mastered" a student sees.
- **For the integrator:** it clashes with the moving-explanations patches in three files (the switch table, one ledger record, `vite.config.js`), on neighbouring lines only. Keep both sides; the ledger record must be made again. Whichever lands second needs a re-cut.
- **Not run:** the rules suite (it changes no rules), browser journeys.

## NOTES-CLOZE and PLATFORM-WORDS (`claude/lane-design-moving-explanations` at `9e154576d2f6`)

**TAKE all five below, in order, with their switches off.** Full platform suite on `1c5a6b663614`: 22,114 tests, 22,112 pass, 2 skipped, 0 fail (the lane's own run gives the same numbers).

**Later cuts, at `5add83dec1be`, on main `6279164f7980` (WRITING-STANDARD merged; tree `2d2ddb1623b7`, the tree my runs were built on):**

| Patch, in order | sha256 | Tree after it |
| --- | --- | --- |
| MOVING-EQUATIONS | `14074ed43b92` | `481d8aef6cf9` |
| MOVING-GRAPHS | `83cb4724af7f` | `982f1c782846` |
| MOVING-BACK | `34a1cd5a1949` | `09c2111b19f0` |
| NOTES-CLOZE | `7a57299d89ff` | `b09f677c55a7` |
| NOTES-TESTS | `01fab9a47e0a` | `1c5a6b663614` |

- **NOTES-CLOZE `7a57299d89ff`: TAKE, switch off.** It replaces `73ce11fe0295`, which is DO NOT TAKE: three platform tests were red, and I had read that cut and called it "nothing owed", wrongly.
  - The note cards now stand in `QuestionEngineGate.jsx`, outside the question's error boundary, which again holds the question's body directly. Saved notes are read through the checked read. The three tests pass.
  - The edit to `questionEngineStableProps` is no looser: it needs the new branch word for word, once, and then the old line right at the start. My three planted faults in the gate go red there.
  - Closed work that is practice only never opens on notes: the check on closed work still comes first.
  - Browser driver, 23 of 23 with the switch on. Build with it off: the notes are not in it, no app file but the example player (the moving patches) differs by more than 25 bytes, first load within baseline.
- **NOTES-TESTS `01fab9a47e0a`:** nothing owed, TAKE with NOTES-CLOZE.
- **PLATFORM-WORDS `5f4f338bed78`, dead, replaced by the cut above** (tree `1a2f6c089cc6` after NOTES-TESTS, matches; replaces `60b7e5f1a66e`, dead): **TAKE, with the owner's own yes, as before.** One tip changed, and its ledger record; I compared the two patches line by line.
  On a sort board, "Create a mathematical sorting rule. Choose a property you can check on every card. Say what each group shares." is now "Use one rule for each group. Say what the cards in a group share. Check that on every card." That is right on a board that names its groups and on one that does not. 837 tests that read the tips or the board pass, with ledger, lint and the writing check. I did not run the full suite again for one line.
- **PLATFORM-WORDS `60b7e5f1a66e`, the cut before** (tree `3ec99e4f0940`, matches; the earlier cuts `3ea05b30386b` and `6c832fe8583d` are dead): **TAKE, with the owner's own yes.** It has no switch: every student sees the new words. The full platform suite passes with it and the three mastery patches on the moving stack (`ebeb1991597a`): 22,148 tests, 0 fail. The lane's run of it alone there (`ecd05385f4b7`): 22,115, 0 fail. It also applies without the notes, straight after MOVING-BACK (tree `ec68cc953b4f`). No Spanish speaker has read its new Spanish. The asymptote sentence, its Spanish, the "Give" wording and both red tests are fixed.
  One of those tests asked for at least three lines naming log_0.5 and there are now two, because the shortened opening hint no longer repeats the function. It now requires exactly those two, word for word, and still checks how each is drawn: not weaker.

What follows was written on the earlier cut.

All six of the lane's patches apply in order on main `53cb8403c`: WRITING-STANDARD `2d2ddb1623b7`, MOVING-EQUATIONS `481d8aef6cf9`, MOVING-GRAPHS `982f1c782846`, MOVING-BACK `09c2111b19f0`, NOTES-CLOZE `2ee0c2ef6839`, PLATFORM-WORDS `50f493a13364`. The ledger is clean at NOTES-CLOZE and at PLATFORM-WORDS.

**NOTES-CLOZE (`73ce11fe0295`): what I checked on the dead cut (verdict above: DO NOT TAKE).**
- **Off:** nothing of the notes is in the build; three app files differ by at most 25 bytes; first load within baseline.
- **On:** I filled in 12 cards, with words such as "answer", "key" and "correct", and put the record through the real server guard: accepted, unchanged. The unsubmitted-work recovery reads it as a tool's workspace, never as an answer. Its browser driver passes, 23 checks.
- **Planted faults:** four go red. Three stay green in its unit tests: the cards still opening on a section that is locked or already worked; the DOL check in `QuestionEngine` removed (the role check behind it still holds); the record filed under question 1. Worth a test before the switch is turned on.
- **Optional:** a single card with one blank has a word bank of one word, so there is nothing to choose. A warning to the teacher would do.

**PLATFORM-WORDS (`3ea05b30386b`): TAKE WITH CHANGES, and it needs the owner's own yes. It has no switch: every student sees the new words.**
- **Owed, two tests go red** (both pass on its base): `module3AuthoringFixes.test.mjs` ("the substitution hint says…") and `typedLogBaseDisplay.test.mjs` ("the log question in Algebra II Honors L2 Day 1…"). Each looks for an old sentence. They need the new one, with the rest of each test kept.
- **Owed, one sentence:** the asymptote hint now ends "Look for a vertical one and a horizontal one." It is shown on 2ˣ, which has no vertical asymptote, in `L2_Day2_Transformations` (`q_warmup-1_1_3`) and `L2_Day1_Parent_Functions_Key_Attributes` (`q_classwork-2_2_8`), where "vertical x=0" is a wrong choice for 2ˣ. For example: "A function can have one, two or none." The Spanish changes with it.
- **Compared before and after:** 1,819 platform hints and tips in the real lessons, 1,525 of them changed, and 770 drawn family questions. Same number of hints, in the same places; nothing a lesson's author wrote changed.
- **Elimination:** four drawn questions now name the number to multiply by. The old sentence was held back there because it happened to contain a number from the answer; the new one does not, and the same guard still runs.
- **Spanish:** lesson hints and tips not fully in Spanish go from 46 to 17.
- **Optional:** the domain tip says "List every allowable input" and then asks for an interval; "Give" fits both. The absolute-value hint no longer says that zero gives one equation; no lesson question I found needs it.
- **Ran:** build, first load, lint with no errors. 78 test files that reach these words: 1,078 of 1,080 pass, the two above fail. **Not run:** the full platform suite on this patch, and its drivers.

## Teacher boundaries and rules-reads, current cuts (`claude/lane-review-rules-reads` at `6f39e1e88c16`, 1b at `3fe66b5e9`): TAKE, every one, in the order and with the yes the table names

| Patch | sha256 | Tree, on its base | Needs |
| --- | --- | --- | --- |
| 1c TEACHER-SEES-OWN-CLASSES | `e035f6088c4c` | `6d29df012267` on `d542afea7b2f` | Owner's yes; first to be released |
| 1a ASSIGNMENT-CLASSES-OWNER | `69c08ace332d` | `17d1b2212e0c` on `dc3ce3280282` | Owner's yes; a rules deploy, after 1c is released |
| 1b TEST-CYCLE-RECORDS-OWNER | `41692d3e7bb2` (lane at `3fe66b5e9`) | `d2c6eb0f45e7` on `dc3ce3280282` | Functions release |
| 2 GRADE-MONITOR-OWN-CLASSES | `459468269ab0` | `87f8bc261768` on `dc3ce3280282` | Functions release |
| TEACHER-READS-OWN-STUDENT | `3155cb71ad63` | `65bb5ac9ba87` on `73f7c5aeb75b` | Owner's yes; a rules deploy |
| CLASS-GRADES-ONE-MOVED | `58cf048f65b0` | `297ce3490405` on `73f7c5aeb75b` | |
| MASTERY-TEACHER-LIST-ON-C874FBE1D | `476d0f610bdc` | `18e975a6c63f` on `c874fbe1d87f` | Use this one, not MASTERY-TEACHER-LIST |
| SIGN-IN-ADDRESS-SERVER-ONLY (new) | `46415571cdda` | `b08e9158643a` on `7410a50b033d` | Owner's yes; a rules deploy |
| The `-880` versions of the two rules reads, 1a and the sign-in address | | all four together `e2a8ce0a5a53` on `7f193d5c404e` | Only if #880's rules go first |

The other seven of the twelve are unchanged. Every sha256 and tree I rebuilt matches the lane's.
All of it applies together on main `53cb8403c` (tree `007ad0866dab`): ledger clean, its record test and `singleClassGuard` pass.
- **1c and 2:** the code is the same as in the cut I audited below; only ledger records changed.
- **1b, the lock-out is closed.** My own reproduction now leaves the teacher in and keeps the colleague out. With the fix undone, the lane's new test goes red.
  The lane asks about one more case: an old record with no class, whose student moved and then *starts* the Test from the new class. I do not ask for it: only records from before the release can meet it, the Test must be open to the student in the new class, and the administrator can open the Test.
- **1b was cut once more by the lane:** the cut I first read here, `f54d410ec807`, made `districtStamping.test.mjs` fail. The new one only changes the order of one function's parameters; that file and the ledger test pass, 27 of 27. The void `f54d410ec807` must not be taken.
- **CLASS-GRADES-ONE-MOVED:** the fault that stayed green last time now goes red.
- **TEACHER-READS-OWN-STUDENT:** asks the record's own list first, and a test holds the TEKS dashboard's query, as I suggested.
- **MASTERY-TEACHER-LIST** keeps main's five ledger entries.
- **SIGN-IN-ADDRESS-SERVER-ONLY:** no browser may write `linkedEmail` on a student's row. Permanently deleting a student removes the sign-in account that field names, so a teacher could have pointed it at someone else's. I looked for a browser write of it in `src/` and found none, so nothing legitimate breaks; the two functions that write it are not bound by rules.
- **Ran:** 123 tests in the changed platform files; Test Cycle certification, 1b's file and 2's file, 60 of 60; lint on the boundary four, no errors.
  On the first re-cut, whose rules are the same and whose functions differ only in 1b's fix: the full rules suite with 1a, 467 of 467, and the whole functions emulator suite, 691 of 691. Journeys on 1c that pass so far: colleagueClassJourneys (C1 to C12), journeys, studentNameJourneys, appUrlJourneys, findWorkJourneys.
- **Full rules suite with every rules patch:** 481 of 481 on main, 468 of 468 on #880.
- **On the tree with everything (`007ad0866dab`), all green:** platform suite 22,102 tests, 22,100 pass, 2 skipped, 0 fail; `tests/tools` 2,029 of 2,029; the whole functions emulator suite 703 of 703.
- **Teacher journeys on the four boundary patches: 22 of 22.** `assignmentChromeJourneys` stopped the first time because I had not started its second server; with it, it passes.
- **Not run:** journeys on the rules-reads patches; browsers against real rules; anything on a live project.

## MOVING-GRAPHS and MOVING-BACK (`claude/lane-design-moving-explanations` at `83295af1f596`): TAKE after MOVING-EQUATIONS, switch off

| Patch | sha256 | Tree on `73f7c5aeb75b`, after the ones before it | Tree on main `d542afea7b2f` |
| --- | --- | --- | --- |
| MOVING-GRAPHS | `83cb4724af7f` | `77dd8cb65000` | `9269c1e8a63e` |
| MOVING-BACK | `34a1cd5a1949` | `bcbc2bc2257e` | `73418d6c5db6` |

Both sha256 and trees match the lane's. WRITING-STANDARD, MOVING-EQUATIONS, MOVING-GRAPHS and MOVING-BACK apply in that order on main; the ledger is clean and its record test passes.
- **With the switch off, does anything change? Nothing a student sees.** Built with and without: MOVING-GRAPHS adds 216 bytes to the example player, a hook the drawing does not use while off. MOVING-BACK adds nothing. None of the moving code is in either build.
- **Added to the first load? Nothing:** student home 691.0 KB before and after.
- **With the switch on:** the rise, the run, the point, the line and the shading come in one at a time. On the 66 plane examples the tool plays from the repository's lesson files, all 88 new lines grow from a point that lies on them.
- **MOVING-BACK closes both things I asked for** before the switch goes on: Back stops Play, and a workflow runs both moving drivers. Next no longer drops to a second row on a phone. The workflow step itself has not run on GitHub.
- **Planted faults:** red in the unit tests: everything counted as new. Red in the plane driver: a new line shown at once. The lane shows Back red without its fix. Green, both cosmetic and optional: "Why" shown twice, and shading listed before the line.
- **Ran:** both builds, first load, lint, planeReplayMoving 41 checks, stepAlgebraReplayMoving 29 checks. **Queued:** the full platform suite on the four together. The lane's own is not finished either.
- **NOTES-CLOZE (`b90504de79c1`) no longer applies on main** since TIPS-RENAME merged: `LessonPreflightModal.jsx` and its ledger record. It needs a re-cut. Not audited yet.

## MOVING-EQUATIONS (`claude/lane-design-moving-explanations` at `f65fa38da10f`): TAKE after WRITING-STANDARD (merged), switch off

sha256 `14074ed43b92`; tree `9899221991a0` on WRITING-STANDARD on main `73f7c5aeb75b`: both match. On main `7410a50b033d`, after WRITING-STANDARD, it applies with no conflict: tree `67525252f93f`.
- **With the switch off, does anything change? No.** I built with and without it and compared all 783 files. The example player gains two empty values (10 bytes), four files carry the build's own time and commit, and nothing else differs. None of the moving code is in the build.
- **Added to the first load? Nothing:** student home 691.0 KB and teacher home 802.0 KB, before and after.
- **With the switch on:** the picture shows the same lines as the still board. I tried eleven equations: the five the tool plays land the right tile and cross out the right pair, and the other six get no replay, as today. It moves only when asked, stops at "Why this step?" and at the end, and is still with reduced motion. The lane's driver passes, 28 checks, laptop and phone.
- **Before the switch is turned on (not for this merge):**
  1. Pressing Back while Play is running is undone: about two seconds later it goes forward again by itself. Back should stop Play.
  2. No workflow runs `tests/browser/stepAlgebraReplayMoving.mjs`, and only that driver holds "it does not play by itself" and "reduced motion is respected".
- **Planted faults:** in the unit tests, four red (shipped on, the wrong sign landing, the picture read aloud, drawn while off). Three stay green there: playing by itself and ignoring reduced motion, which the driver catches, and the sign check when crossing out, which I could not make show a wrong picture.
- As the lane says, Play pushes Next to a second row on a phone in this slice alone.
- **Ran:** ledger, lint (warnings only), both builds, first load, 141 example and replay tests, the driver. **Not run by me yet:** the full platform suite (the lane reports 22,049 pass). I will run it once on the whole stack of moving slices.

## LIVE-CHALLENGE-SOUND, second cut (`claude/lane-live-challenge-sound` at `3697bf825`): TAKE, with the owner's own yes

sha256 `5b2b97b0f731`; tree `8c6f303e91f6` on main `c874fbe1d87f`: both match. It replaces the row for the old cut below. No switch: teachers and students hear the change as soon as it is out.
- **It does what the lane says the owner asked.** The teacher's computer plays the music, "new leader" at most once at the end of a round, and "challenge complete". Every effect is off there. A student's device plays 3, 2, 1, GO and that student's own right or wrong answer, with a Sound on/off button. The dry run and the practice screens make none.
- **The planted fault I had left green is closed:** a sound on a board change now goes red.
- **Two tabs, tried in real Chromium** (the lane's test uses a stand-in for the browser's lock): the tab turned on last plays and the other falls quiet; Enable Audio takes the music back; leaving the game lets go.
  When the playing tab is closed, the other stays silent until Enable Audio is pressed, while its button says "Audio Ready". Small.
- **Planted faults:** eight red (effects on the teacher's computer, one more announcer line, an open Pace Race counted as ended, "new leader" repeating, both tabs playing, a sound on a board change, sound off ignored, part credit sounding wrong).
  One green, optional: a Sound button that does nothing when pressed.
- **For the owner:** sound starts on, and a wrong answer can be heard by neighbours. In the Rush games and Graph the Line the button is covered during a round. "New leader" speaks only when first place changes, so not after every round.
- **Ran:** all 884 Live Challenge platform tests, ledger, build, first load; lint on its folders. Browser drivers, all pass: liveChallengeShellQa, liveChallengeTeachingQa (68 checks), liveChallengeProjectorPrivacyQa (144 checks). **Full platform suite:** 22,087 tests, 22,084 pass, 2 skipped, 1 failed: `deploymentVouches.test.mjs`, on a log file my own browser run had left in the folder. With it removed that file passes, 13 of 13. **Not run:** real speakers.

## Teacher-boundary fixes, first cut (`claude/lane-review-rules-reads` at `b5d281dfbb21`): replaced by the re-cuts above

1a, 1b and 2 are unchanged since `772e6b78e`. All four of their sha256 match (`69c08ace332d`, `-880` `cc4a5d0a3979`, `8c69a8a43061`, `4670c2de7fea`), and so do the trees on `dc3ce3280282` and `7f193d5c404e`.
Each applies on main `c874fbe1d87f` (trees `cc0af75c9d42`, `c3623023b478`, `4f469947abaf`). The ledger is clean on each.

**1a, ASSIGNMENT-CLASSES-OWNER (rules; owner's yes and a rules deploy): the rule holds; one thing owed before it is deployed.**
- My own 26 rules cases, with the switches off and on. Refused, as it should be: every kind of edit by a teacher of none of the classes, taking a lesson by merge, by replacing it or inside a batch, a title change riding on a folder change, a class with no teacher. Allowed: the daily controls, a class list with a blank or a number in it, a folder rename over 30 lessons.
- **Owed: a save that is refused must say so.** "Save" under Dates & Classes (`handleSaveAssignmentDates`, `workspaceAssignmentActions.js:1506`) does not catch a refusal, because no teacher could be refused there until now. After 1a, the second teacher of a shared lesson who takes their own class off clicks Save and nothing happens. The message can go in 1c, if 1c is deployed first.
- **Owed on the page, or fixed:** a teacher who unticks and re-ticks their own class moves it to the end of the list, and so hands the class list to the other teacher without knowing.
- Its patch applies together with both rules-reads rules patches and FIRST-REVIEW-READ's option, on main.
- A district administrator without root who edits another teacher's lesson is let in for their own district only; a person who works in a class without being its teacher of record is locked out of its lessons. The page says both; the owner should read them.

**1b, TEST-CYCLE-RECORDS-OWNER (functions): TAKE WITH CHANGES.** It closes the harm, but I made it lock out the rightful teacher in two ways:
- **Owed, a fix:** a record a teacher makes before the student starts (review waived, extra time, fewer items) names no class. That is often the accommodated student, and often the Test's oldest record. If that student moves to another teacher, the teacher loses the whole Test. The page calls this rare; I do not think it is.
- **Owed, a decision, a test and the page:** a Test given to two periods of one teacher, and the first period is handed to a colleague and taken off the list. The teacher is refused the period they still teach, for good. On main this works.
- **Owed, wording:** the refusal says to ask the administrator which classes the Test is assigned to. That mends neither case. The administrator can open the Test, and the message should say that.
- **Suggested:** without 1a, a teacher who empties the class list can still archive the Test, because the no-class path skips the new check.

**2, GRADE-MONITOR-OWN-CLASSES (functions): TAKE WITH CHANGES.** What it does is right, but it turns the platform suite red, alone on main as well: `tests/platform/singleClassGuard.test.mjs` allows one query of student records by class in `classroomFunctions.js`, and this adds a second.
- **Owed:** ask without a new class query; the test's own rule is not to raise its count. Reading the roster rows of the students on the caller's own rows, and asking `classIdsOfStudent`, would do it.
- A disabled student of one's own stays listed. Cost: one read per student taught each time the monitor opens.

**1c, TEACHER-SEES-OWN-CLASSES (browser; owner's yes): TAKE WITH CHANGES.** sha256 `685018cf4944`; tree `4f5797f8eb24` on `dc3ce3280282` (matches) and `cbe106c9f653` on main `c874fbe1d87f`. Ledger and lint are clean.
- **Owed: keep the order of a lesson's classes.** In the setup editor, any tick puts the other teacher's classes first: on a lesson of [mine, theirs], "Select all" gives [theirs, mine, my second]. With 1a in, that hands the class list to the colleague. A test must hold the order.
- **Owed: keep a warning.** A teacher's student with no class record, in a period a colleague also teaches, was named on the class bar as "not on any class roster". With the short list they appear on the teacher's roster and the warning is gone, but the student still gets no lessons. That check needs every class of the school.
- **Owed, small:** in "Release feedback" on a shared lesson, the colleague's class is now named by its internal id (`feedbackReleaseHold.js:115`). Use the class's name from the whole list. The new warning itself is right: today that dialog says every student has finished without checking the colleague's class.
- **For the owner before release:** a live class with no teacher of record disappears from every teacher's screens. Look for one in Administration first.
- The lane's own question, the Library's controls with the short list: harmless, I agree. Pacing and weekly goals keep colleagues' entries.
- **Merging:** this patch and TIPS-RENAME both add `docs/plans/switch-ledger/src/components/teacher/LessonPreflightModal.jsx.json`; the second to land keeps both sets of entries.
- **Browser journeys that pass:** colleagueClassJourneys (C1 to C7), journeys (both widths), studentNameJourneys. The other teacher journeys will run on the re-cut.

**Ran, on main with 1a, 1b and 2 together:** the full rules suite with 1a, 448 of 448 on main and 454 of 454 on #880; the whole functions emulator suite, 686 of 686; callable boundaries, 101 of 101; callable isolation, 5 of 5.
**Planted faults in 1a:** eleven, all red (any teacher let in, the administrator left out, the class list open to any class's teacher, a change riding on a folder, folders closed, the limit moved or removed, the Library closed, the second or sixth class forgotten, an unverified address).
**Planted faults in 1b and 2:** seven, all red (the check never asked, the newest record deciding, a deleted class refusing, the student's own class not looked up; rows or the waiting count unfiltered, the root administrator filtered).
**All four rules patches together on main** (1a, both rules-reads patches and FIRST-REVIEW-READ's option): 481 of 481.
**The full platform suite** on one tree that carries everything (`c0b61f5ca97b`, ledger clean): 22,108 tests, 2 failures, both from these patches: patch 2's class query, and ledger entries out of order in 1b and 2. `tests/tools`: 2,029 tests; one failed because I switched commits in that worktree while it ran, and that file passes on its own, 28 of 28.

## TIPS-RENAME (`claude/lane-design-moving-explanations` at `edbb7ffc4`): TAKE; merged since, as #894

sha256 `974b428abba2`; tree `b9229e35d791` on `73f7c5aeb75b` and `46b430cb083f` on main `c874fbe1d87f`: all match.
- **No switch: teachers and students see it.** Only words change, in three files: the tips card, its buttons and its read-aloud name; Pre-Flight's section; one word in the sign-in page's sentence. Settings, lesson files and code names stay.
- The owner accepted the design's question 9 ("may we rename") with all 19 on 22 December. That is a yes to the design; the merge still needs the owner's own yes, as the patch says.
- **For the owner to read once:** the sign-in page will say "Algebra practice, tips, interactive graphing and daily …". "Tips" says less there than "guided notes" did.
- **Two places keep the old name,** neither a reason to hold it: the server's reason for a wording-only repair ("prompt or guided notes"), which the repair screens can show a teacher, and the authoring instructions given to a teacher's AI (`authoringContract.js`), where it names the lesson-file field.
- **What I ran, on main `c874fbe1d87f`:** ledger, lint, build, first load, and the 1,293 platform tests in the files that name these screens. All pass. No browser driver looks for the old words.
- **Planted faults:** the old name back on the sign-in page or in Pre-Flight goes red. "Previous note" back on a button stays green; too small to hold it.
- **The full platform suite and `tests/tools`** on one tree with these patches and the teacher-boundary ones, on main `c874fbe1d87f` (`c0b61f5ca97b`): no failure from this patch; the two there were belong to teacher-boundary 1b and 2.

## The twelve rules-reads fixes (`claude/lane-review-rules-reads` at `827da8b16`): answered by the current cuts above

All twelve sha256 match, and so do the trees on `73f7c5aeb75b` and `dc3ce3280282`, and both `-880` trees on `7f193d5c404e`, still the head of PR #880.
I read every diff. Nothing is wrong in what they do so far. These are my runs, on main `dd63511ff` with all ten main patches together (tree `7fed919560c5`):

- **Applying on today's main:** nine apply as they are. For `MASTERY-TEACHER-LIST` the lane added `MASTERY-TEACHER-LIST-ON-C874FBE1D` at `827da8b16` (sha256 `b4e0f3321d7f`). All ten then apply on main `c874fbe1d87f` (tree `4fbb54c99430`),
  the same as my own tree but for one record file. **Owed, small:** in `docs/plans/switch-ledger/functions/mathPathFunctions.js.json` the re-cut deletes the five entries of the goal-setting and key-form work. The ledger still passes, but they are kept nowhere else; leave them, or move them to `on-main/`.
- **With FIRST-REVIEW-READ** (`claude/lane-first-release-readiness`): its rules option applies on top of both rules patches, on main and on #880. On main they also pass together, with 1a: 481 of 481. On #880 I checked only that they apply.
- **Passing:** ledger for each patch, lint, build, first load, 102 tests in the changed platform test files, and the 10 emulator tests of the mastery list and its backfill.
- **The rules clause on a list:** the TEKS dashboard lists mastery profiles across students, and Firestore allows ten lookups per query. I tried it at 5 to 150 students, with and without former students: it still works, because on a list the lookup never answers and the access list decides (control: the lookup alone is refused even at 5).
  No test in the patch holds this. **Suggested, not owed:** put `authorizedTeacher()` before `teachesPresenceStudent(studentId)`, as `studentCcmrPlans` does, and add the list as a case.
- **Planted faults:** red for any error swallowed, a whole class refused, the Spotlight filter, any screenshot error swallowed, the stored list ignored, the class not asked.
  **One green, owed on `CLASS-GRADES-ONE-MOVED`:** with `gradebookNavigation.js` put back as it was, the hub gets a list where it now expects `{ students, notOpened }`, so a class's progress would not show, and all 211 related tests pass. One case has to hold what `loadClassGradeRecords` returns.
- **The rules, on main:** the full rules suite passes with both rules patches in, 433 of 433. For each of the five changed lines I let any teacher in, then took the new clause out: all ten go red (2 to 7 tests each). Leaving the image on a removed scratchpad page goes red too.
- **What the two rules patches open, for the owner's yes:** the teacher named on a student's roster row can read that student's scratchpads, mastery, retention schedule and evidence history, including work done under an earlier teacher. Read only. An earlier teacher, a teacher of another class, another student and a visitor stay refused. They need a rules deploy.
- **On #880 with both `-880` patches:** the full rules suite passes, 439 of 439, and the TEKS list works at 150 students with the district switch off and on.
- **Browser drivers, all pass:** liveChallengeShellQa, liveChallengeTeachingQa (68 checks), liveChallengeProjectorPrivacyQa (144 checks).
- **The full platform suite and `tests/tools`** on one tree with these patches and the teacher-boundary ones, on main `c874fbe1d87f` (`c0b61f5ca97b`): no failure from these fixes; the two there were belong to teacher-boundary 1b and 2.

## WRITING-STANDARD, third cut (`claude/lane-design-moving-explanations` at `4db23babe`): **TAKE**

sha256 `b60e56d56832`; tree `82471e2e2907` on `73f7c5aeb75b` (as its page says) and `1eb54c20bf4c` on main `dd63511ff`. This replaces both rows for it below.
- **The integrator's ruling is met.** I changed 60 listed texts of the real lesson files, one at a time: one word replaced passes in all 60 with nothing else to do; one word added fails in all 60.
- **How it works now:** the list has one line for each place a long text is shown, with its length. A corrected text is let be only in the same question and kind, and only up to its listed length. The list cannot grow, and a shortened text is held to its new length.
- **Planted faults, all red:** growth allowed; a shortened text not recorded; a line added to the list.
- Still only documents, scripts, the list, its test and one `package.json` script. Nothing under `src/` or `functions/`, so no teacher or student sees a change and the first load is the same.
- **Can anything still grow?** In one question with listed texts of 31 and 26 words, the short one cannot grow to 31 while the long one stays, and both cannot become 31. Three ways remain, none a reason to hold it:
  a new long text by the lesson's author passes in the place of a listed *platform* text of the same question and kind (I put a new 64-word hint where a 64-word platform hint was); adding who wrote it to `placeOf` would close this.
  The short one may grow to 31 if the long one is deleted. A listed text copied word for word to a new question passes, which lesson copies need.
- **Known limits, stated on its page:** renaming a lesson file or question after a correction brings the limit back for that text; a new number in a question can ask for the list to be brought up to date (one command).
- **What I ran:** its 12 tests on main, ledger and lint, all pass. **The full platform suite and `tests/tools`** on one tree with these patches and the teacher-boundary ones, on main `c874fbe1d87f` (`c0b61f5ca97b`): no failure from this patch; the two there were belong to teacher-boundary 1b and 2.

## LIVE-CHALLENGE-SOUND (`claude/lane-live-challenge-sound` at `84018c3a4`): replaced by its lane, no verdict

The lane is re-cutting after an owner ruling it reports: music and the announcer from the teacher's computer, effects from student devices only. I stopped here and will audit the new cut.
Three browser drivers had passed on this one (`liveChallengeShellQa`, `liveChallengeTeachingQa`, `liveChallengeProjectorPrivacyQa`). What I had found, for the old cut:

sha256 `2c4d0b4245a7`, tree `861d0fa00c97` on main `dd63511ff`: both match.
My runs so far: 1,426 tests in the 141 related files pass, and the ledger and lint pass.
**No verdict yet:** the browser drivers, the build and the first-load check are queued. What reading and the small tests show:

- **The teacher's screens are silent.** The one place that makes a host sound returns nothing with `LIVE_CHALLENGE_HOST_SOUND` off, the audio controls are gone from the console and the projector, and the practice and dry-run screens pass no sound.
  The classroom teaching timer's beep is separate and stays.
- **A student hears only the countdown and their own answers.** Every call to `playSound` on the student screen takes the clock, the student's own grading, or this device's own round feedback. The sound comes with the result on screen, so it gives nothing away early.
- **Stored settings** are as the lane describes: the teacher's old sliders stay stored and do nothing; a student's choice is kept per browser profile.
- **Planted faults:** six went red (host sound on; the host gate removed; a practice that sounds; GO after a cut-short countdown; part credit sounding wrong; reduced motion ignored).
  One stayed green: a sound on every leaderboard change in `LiveChallengeStudent.jsx`. The test looks for a few words on the same line as `playSound(`. Holding the exact list of `playSound` calls would close it. Small, and the code is right today.
- **For the owner,** as the lane says: a wrong answer makes a sound neighbours can hear, and sound starts on unless the device asks for reduced motion.

## WRITING-STANDARD, re-cut (`claude/lane-design-moving-explanations` at `77fa19eb6`): replaced by the third cut above

sha256 `34c0f4bcf5ef`; tree `1f927b46065b` on `73f7c5aeb75b` and `feb7df04c6af` on main `dd63511ff`: all match. This replaces the row for `862f4c410b3e` below.
- All four points owed are done. My "city bus" change to a prompt now passes, and money is no longer read as a formula. The list is 3,280 texts by the lane's count.
- A quotation is left out only when the quoted words are in that question, so a hint cannot hide its own length in quotation marks.
- Only documents, scripts, the list, its test and one `package.json` script change. No file under `src/` or `functions/`.
- The owner's yes to both designs is confirmed by the integrator, and is recorded in `docs/commercial/owner-decisions.md` on `claude/district-platform-phase2`. It is a yes to the designs, not to a merge.
- **Owed, by the integrator's ruling of 22 December (after my verdict):** a listed text may be corrected without being brought to the limit, so long as it does not get longer than its listed count. This re-cut does not allow that:
  I changed one word of a listed 21-word hint, still 21 words, and it fails. In the next one I will check that this passes and that one more word fails.
- **What I ran:** its 10 tests on main, ledger and lint, all pass. The full platform suite with it on main `dd63511ff` is queued, in place of the older one. The lane's own full gate had not run when it wrote.

## WRITING-STANDARD (`claude/lane-design-moving-explanations` at `dadd94cb6`): TAKE WITH CHANGES

sha256 `862f4c410b3e`, tree `fadd36cdeae6` on `73f7c5aeb75b`: both match. Applies on main `30508f5c2ae3` as it is (tree `792a1caa9e7a`).

**Switch off, first load:** no file under `src/` or `functions/` changes, so nothing a teacher or student sees changes and nothing is added to the first load. My build and first-load check on the lane's base pass.
It is a check on lesson files in the repository, and it stops only a developer's pull request, never a teacher.

**Owed before it goes in** (the first list is pinned by its sha256, so 1 and 2 are much cheaper to change now than later):
1. **A small wording change to a problem fails with a sentence its author did not write.** Some platform hints quote the problem ("Reread the situation: “A school bus can carry…”").
   I changed "school bus" to "city bus" in one lesson's prompt: the platform's own 38-word hint counts as new and too long. The lesson author cannot shorten it, and the list may not grow.
   A new lesson that gets such a hint meets the same thing. Leave the quoted problem out of the count and of the key.
2. **Two dollar amounts in one text are read as one formula**, so the words between them are not counted. 66 texts are affected; by my estimate about 16 of them should be on the list and are not.
   Example (`dol5-review-q17`): "each student ticket brings in $5 and each adult ticket brings in $9…". The words between are also left out of the key, so rewriting them is not seen.
3. The page says the platform's own texts are measured. Its feedback after a miss is not (the test skips it), and neither is any Spanish text. Say so on the page.
4. The page and the code point to the design document, which the patch does not carry. Bring it in with this one, as the lane's README says.

**By design, for the integrator to know:** 3,273 texts are on the list. Correcting even one word of a listed text means shortening it to the limit in the same pull request; I tried this and it fails.

**What I ran:** its 8 tests on the lane's base and on main, all pass; ledger on both; lint on main; build and first load on the lane's base. Faults of my own, all red: a raised hint limit, a loosened feedback sentence limit, a listed hint reworded.
**Not finished:** the full platform suite with this patch on main is queued. **Not run:** `tests/tools` with this patch, and any browser driver (no file they load changes).

## Operations fix wave (`claude/lane-review-operations` at `4d3bab2ed`): replaced by the re-cut above

**The verdicts stand; the lane is re-cutting, and the re-cut gets its own runs.** On this cut, two of the platform suite's four parts passed (10,982 tests, 0 failed) and I stopped the rest.
Browser drivers: testCycleLifecycleQa 81 checks and testCycleRichToolQa 490 checks pass. liveChallengeShellQa had 2 findings at its reconnect step on a heavily loaded machine; run again twice, it had none.

All six sha256 values match the lane's README, and all six trees match when applied in order on `dc3ce3280282`.
**On main `30508f5c2ae3` the wave does not apply with `git am`:** patch 2 stops at its second commit, because main now has its own switch-ledger
records for `accountsFunctions.js`, `authoringFunctions.js` and `mathPathFunctions.js` (pull requests 888 to 890). No product file conflicts.
I rebuilt it on main by keeping both sides' ledger entries: tree `14ed91a67e29`, and the ledger passes there. Runs marked "on main" are of that tree.

| # | Patch | sha256 | Tree on the lane's base | Verdict | Owed |
| --- | --- | --- | --- | --- | --- |
| 1 | SIGN-IN-GUIDE | `0d4b61818f6e` | `17aa1e21ae93` | **TAKE** | Nothing. Applies on main as it is (tree `397d8e5c5b0c`) |
| 2 | LOGGER-MESSAGE-KEY | `b3a2fc33ef4c` | `e62c26ef9d96` | **TAKE WITH CHANGES** | Re-cut on current main, both sides' ledger entries kept; update the district jobs suite (below) |
| 3 | WEEKLY-PATH-FAILS-LOUD | `e98b04f40dac` | `6dd97ad61e5c` | **TAKE WITH CHANGES** | Re-cut; update the district jobs suite; two test gaps (below) |
| 4 | CLASSROOM-TOKEN-REVOKED | `de8610e9a28e` | `6aa9087df254` | **TAKE WITH CHANGES** | Re-cut; the Classroom stubs of two suites (below) |
| 5 | RUNBOOKS | `457e0cb22b3d` | `60219e76dd4f` | **TAKE WITH CHANGES** | Four changes to `restore-one-student.md` (below) |
| 6 | DESIGNS | `9d8b134ef916` | `3ef5887497c3` | **TAKE** | Nothing. Options only; its three questions are the owner's |

### What I read and found

- **1.** Documents and one test. The address is now a placeholder; the guide points at the release tool.
- **2.** Compared both versions of all 16 files as syntax trees: 81 `message` keys renamed to `error`, each inside a logger call, and nothing else changed. No call now has two `error` keys.
  The new test also passes on main, so pull requests 888 to 890 added no new case. No teacher or student sees a change.
- **3.** Every class still gets its turn, then the run fails with one line. With several districts the wrapper also ends as a failure, so the failure is not swallowed there. No retry is turned on.
  **Owed:** the tests prove the job fails only when a class throws. Two planted faults stayed green: deleting the line in `publishWeeklyPathGrades` that counts a returned failure
  (a cut-short week, or grades Classroom refused), and dropping `RETURN_PENDING` from `classRunFailure`. The code is right today; one job-level case with a refused grade, and one `RETURN_PENDING` case, would hold it.
- **4.** Only `invalid_grant` marks the connection, and a failure to write the mark does not stop the grade's own record. No screen reads the stored value.
  For whoever builds the home notice: a push that started before a teacher reconnected can mark the new connection `reconnect_required`. Nothing shows it today.
- **5.** I ran the restore script as printed, on the emulator with two databases and ids containing dots: the compare writes nothing, and the restore replaces only that assignment. **Owed:**
  1. The script saves the student's record into `functions/`, inside a clone of a public repository. `.gitignore` does not cover it, and `firebase.json` would package it with a functions deploy. Save it outside the clone.
  2. The page should say what is not restored: the assignment's entries in `sectionRecoveryByAssignment`, `dolGradesByAssignment`, `classworkGradesByAssignment` and `teacherGradeOverridesByAssignment`, and the separate Recovery draft (`…-recovery`). In my run none of these came back.
  3. Say that the student should close the assignment on every device first. Not run: whether an open device writes over the restore.
  4. Write the grade record and its `responseDetail` in one batch, as the app does. The script writes them one after the other, so a stop between them leaves a grade without its answers. (Raised by audit four; I confirmed it by reading both.)
  - `rollback.md` gives the same raw rules command the release tool prints. AGENTS.md says never to use it alone, and the page does say "only together with the website". It should also say this is the one exception to that rule (audit four's point).
- **6.** Documents only.

### The district jobs suite goes red

`test:district-jobs:emulator`, with the whole wave on main: 10 pass, 5 fail. The lane's page does not list this suite.
Four failures are the weekly job now ending as failed, because the suite's Classroom stub returns no coursework id. One pins the log field `message`, now `error`.
The product behaviour looks right; the suite has to be updated with the patches. Plain main passes it, 15 of 15, so the wave causes them. With LOGGER-MESSAGE-KEY alone (on the lane's base) 14 pass and 1 fails: test 8, the log field. The other four (tests 1, 2, 7 and 9) are the weekly job's, so patch 3 owes them.

### The Live Challenge finish suite goes red (patch 4)

`npm run test:challenge-finish`, with the whole wave on main: 669 pass, 5 fail, all in `tests/integration/classroomPushPacing.test.mjs`. Plain main passes that file, 7 of 7.
The suite's Classroom stubs have no `noteRevokedAuthorization`, so both grade triggers throw. The deployed module has it, so this is a test gap, not a product fault.
With that function added to the stubs in `canonicalPersistenceHarness.mjs` and `testCycleCertificationHarness.mjs`, in a scratch copy, the file passes 7 of 7. **Owed with patch 4.**

### The callable boundaries suite goes red for the same reason (patch 4)

`test:callable-boundaries:emulator`, with the wave on main: 98 pass, 3 fail (tests 58, 60 and 62, `classroomReconcileRuns.test.mjs`). Plain main: 101 of 101.
Its stub refuses any call no test expects, `noteRevokedAuthorization` included. With that call answered, in a scratch copy: 101 of 101. **Owed with patch 4.**

### Planted faults

Red, as they should be: the job no longer fails; the mark removed from the whole-lesson trigger, the section trigger and the weekly sync (one each); any refusal marks the connection; one logger field put back; an address put back in the guide.
Green, so not held: the two named under 3.

### What I ran

- Done: the switch ledger for each patch against its parent, with the worktree at the patch's head, and for the stack on main: all pass. Lint on main: no errors seen in the output I kept, warnings only.
  `tests/tools` on main: 2,029 pass, 0 fail. The four test files the patches add or change, on the lane's base: 20 pass, 0 fail.
  Emulator suites, with the whole wave on main, all passing: teacher tokens 4, lesson import 6, callable isolation 5, Classroom push drain 6, grade authority 14, Test Cycle certification 41, canonical persistence 35, Warm-Up reopen 1,
  secure exam auto-finalize 11, secure exam navigation 26, Classroom re-grade report 7, district guard 11, account merge 7, student deletion 47, roster link 20, record district 13, Live Challenge launch 11, Graph the Line launch 4, demo people writer 21, two-district rehearsal 28, My Math Path journey 12.
  Red: district jobs, Live Challenge finish, callable boundaries, each explained above.
- Not run: the other browser drivers of `live-challenge-option-b` and `student-pass3-emulator-journeys`, which on the server side meet only the log-field renames; the rules suite (no rules change); the emulator suites not named here; any Google or production call.
