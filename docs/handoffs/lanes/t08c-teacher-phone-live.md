# Track 8, lane C: the live day, TEAMS, Families and Setup on a phone

Branch `claude/lane-t08c-teacher-phone-live`. **Base: `afc3f8d442e6` (tree `55914f0884f7`) with lane A's 01 to 05 from `on-the-line-afc3f8d44/`, end tree `da09958ff70c`,** rebuilt here from the files and equal. Rig `946e22f43098`, ended "proved". Made-up school only, Chromium.

## Plan, in order

| # | Page | Today, at 390 by 844 | On a phone | Kind |
| --- | --- | --- | --- | --- |
| C1 | Files (CSV) | 10.1 screens for one class, 52.6 for all | 7.8 and 41.6: a lesson's lines take the whole width, its mark and buttons share a line; classes and counts are rows that slide | reflow |
| C2 | Live room | 11.7 screens; the class starts 1,390px down | the class first, the lesson controls under it; shorter student blocks; 10.0 screens | order changes: question LC1 |
| C3 | Class page | 10.5 | one short line for each student in the roster | reflow |
| C4 | Attendance, Conduct | 6.6 and 6.1 | a student's name with the buttons beside or right under it | reflow |
| C5 | Live Challenge | 4.5 | short choices two to a line | reflow |
| C6 | TEAMS with a linked class | not yet seen | to be walked first | |
| C7 | Setup, then Families | Accounts 43.3; the course table slides | a student's line shorter; each period a block | reflow |

The bell times are the visitor walk's W7 and are not redone.

## Found, in the new teacher view as it is today (no switch)

- **Files (CSV), any phone:** tick a lesson and the bar with "Clear" and "Review export…" is under the row of places at the foot, whole (69 of its pixels; at 200% text 92). It can be pressed only at the very end of the page.
- **Live room, 360 wide, or text at 150%:** the lesson controls and "Live Teaching" are cut off at the right edge, and the page does not slide to them.

Both are cured in these layouts, when the switch is on, and by themselves in `LC5-TWO-FAULTS-NOT-APPLIED.patch`.

## Owner questions

- **LC1** On a phone, may the Live room show the class first and the lesson controls under it (`live-before-after.jpg`)? Recommended: yes.
- **LC2** On a phone, may Files with "All classes" open with each class folded to one line, opened by a tap? Recommended: yes. Not built; Files is still 41.6 screens without it.
- **LC4** The other pages on a phone as in `live-day-new.jpg` and `teams-setup-families-new.jpg` (in `slice-patches/t08c-teacher-phone-live/pictures/`)? Nothing is moved to another place or reworded: shorter lines, bigger buttons. Recommended: yes.
- **LC5** May the two faults above be mended now, for every teacher in the new view (`two-faults-before-after.jpg`)? Recommended: yes. (The export bar comes out from under the foot; the Live room is no longer cut off.)
- **LC3** Files on a phone as in `files-before-after.jpg`? Recommended: yes.

## Cut again after the audit's TAKE WITH CHANGES

Hashes, trees and what is withdrawn: the README of `slice-patches/t08c-teacher-phone-live/`. The audit (student polish) read the first C1 and C2.

| The audit's point | Now |
| --- | --- |
| Files: with a lesson ticked, the keyboard's place goes under the export bar | cured; 70 stops, none under it. By a margin on the controls, not the audit's rule on the page, which the unit test on phone sheets refuses |
| Live room: the keyboard goes up in a student's block | cured without `reading-flow`: nothing changes its order any more, here or in Attendance |
| Live room: "Home" was 32px | 44px, and in the check |
| The chosen class out of sight in a row that slides | brought into sight on opening and when it changes; a row slid by hand stays put (Files, Conduct, the Live room) |
| Live room turns over on a slow line | the class comes first in the page itself, and the sheet is waited for up to 1.5 seconds: with it one second late, or never there, the room is drawn once and does not move. Slower than that, the class still stays first but the blocks shorten once |

**Every page's check now also holds that the keyboard goes the way the eye does,** and passes.

| Check, sealed rig, 390 light and 360 dark, text at 100, 150 and 200% | On the tree of C7 | On C8 |
| --- | --- | --- |
| Files 39, Class page 23, Attendance and Conduct 54, Live Challenge 59, TEAMS 37 (35 before C7B), Setup and Families 85 | all pass | not run again |
| Live room 68 | | all pass |
| Each of 32 pages the same alone and after all the others, 33 | all pass | all pass |

- **Off:** each of the seven trees was built, and each is the launch line's build byte for byte. **First load** 133,820 / 628,908 / 758,421, change 0 / 0 / 0. **Ledger** 0 and **lint** 0 at each.
- **On, at 601, 768 and 1366:** the same pictures off and on. Files, Attendance, Conduct and the Live room were compared again on the new cuts; the others on the cuts before, whose stylesheets have not changed since (C7's rules for Class settings excepted, compared again). Schedule at 601 and Sync at 1366: see the README; Sync comes out as either of two pictures one shade apart, off and on alike.
- **Breaks by hand:** 46 on these cuts and the ones before (some on lines since replaced), all red but two: one broke a line that did nothing, now removed; one showed a missing case (a long name), now in the check and red.
- **LC5's fix:** 12 findings before, none after, at 390, 360 and 700 wide; at 768 and 1366 the same pictures; 3 breaks, 3 red; near tests 73 of 73; ledger 0; first load 0 / 0 / 0. It adds two lines of style to files the new view and TEAMS fetch after opening.
- **One red not explained for certain:** Failure notices at 360 once did not say the same words as on a laptop, and did in every later run. It was probably still loading; the check now waits up to ten seconds.
- **Left as they are:** the bell times' table (W7), Google Classroom, Math Tools, Path Simulator, Demo.
- **Not seen:** a raised hand, a lesson taught live, a student with supports or a review signal, Outlook with its forecast, "Extensions to decide", a game against a real server, any engine but Chromium, a real phone.
- **Whole suites on C7's tree, `85bd9dc50510`,** alone on the machine, ended 00:14 UTC, 31 December: `tests/platform` 25,715 tests, 25,713 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165. Running next: C8's tree, `5bed55130ab3`, then LC5's.
- **Not run:** CI's other browser jobs, the emulator suites.

## The audit's word, 00:25 UTC, 31 December, and what followed

`docs/handoffs/lanes/ll-audit-student-polish/` on `claude/lane-ll-audit-student-polish` at `43a25c8008`.

- **C1, C3, C4, C5, C6, C7: TAKE.** With the green suites above they are **READY, switched off**.
- **LC5: TAKE once the owner says yes.** Not READY: its whole suites are owed.
- **C8: TAKE WITH CHANGE.** Changed by the audit's one-line patch and cut again: `720f564d6b45`, tree `5bed55130ab3`. The unit test files that name `TeacherHome.jsx` pass, 436 tests; its browser check 68 of 68; off, the build is the line's. Owed: the audit's read of the new hash, the whole suites, the integrator's word.
- **C7B:** four of the browser checks could not fail. The audit's patch, unchanged. Broken by hand here: 3 of the 4 seen red by name; the fourth (the height of the TEAMS headings) was not broken by itself.
- **A count put right:** the check on pages keeping their own layout has 33 checks for 32 pages. "35" and "33 pages" above counted one check three times.
- **A figure from the audit:** switched ON, the teacher's Home is 244 bytes more with all seven. Off: 0.

**Seconds for each browser check, one at a time on this machine:** Files 41, Class page 33, Attendance and Conduct 80, Live Challenge 120, TEAMS 57, Setup and Families 134, pages keeping their own layout 245, Live room 86, the separate fix 61.

## Conduct does not follow the class chosen at the top: cured, NOT APPLIED, NOT READY

Found by the student-polish audit; ordered first by the lanes lead, 00:25 UTC, 31 December. Not from this lane's pieces: it is on main today, in the new teacher view.

- **What happens today:** Conduct is open, the teacher chooses another class at the top. The top says the new class; the list and its buttons stay on the first. A violation pressed then is recorded on a student of the first class. Picture: `slice-patches/t08c-teacher-phone-live/pictures/conduct-class-before-after.jpg`.
- **The cure:** the page follows the top when it changes, as the Class page already does. "All classes" leaves it on the class it shows. Its own class buttons work as before. A violation still being saved stays on its own class.
- **CF1, for the owner:** May Conduct change to the class a teacher chooses at the top, so a violation goes on the class the top names? Recommended: yes.
- **Failing first:** unit test 3 of 3 red, browser check 6 findings (laptop and phone), on main and on the fourth step's end. With the cure: 4 of 4 and 10 of 10 on both.
- **Nothing half typed is lost:** the student search, the principal's details and an administrator's test student IDs, the only things typed on the page, all stay when the class changes (a fourth unit test, green from the start; it is red when any of the three is cleared).
- **Breaks by hand:** 7. One stayed green at first (a cure that made the page's own class buttons useless); the test now has that case, and all 7 are red.
- **Run:** near tests 172 of 172 on main and 173 of 173 on the end; ledger 0 and lint 0 on both. **First load:** main 137,745 / 667,380 / 788,057, change 0 / 0 / 0. On the end 133,820 / 629,042 / 758,594, change 0 / +1 / +1: the only built file whose code differs is Conduct's own, which no first load holds, so the byte is in the names of files (found: below).
- **Owed:** the audit, the whole suites (running on main's tree first), the owner's yes.

**The same fault elsewhere:** every page of the new view (32) and every one of the classic view that has the class bar (9) was opened on one class, the class changed at the top, and compared with the page opened on the new class.

| Page | Finding |
| --- | --- |
| Conduct | the fault above |
| To review, "Restore a student's saved work" | its Class box stays on the first class. The box names its class and nothing is done until an assignment is chosen too. Cured below, NOT APPLIED |
| Live Challenge | does not take the class at the top at all, not even when it opens: its own Class box starts on the teacher's first class. Not cured: the question is with the integrator |
| Attendance and all the others | follow, or do not depend on the class |

The classic view has no class bar on Discipline Tracker, so it cannot happen there. Dialogs and boxes opened inside a page were not walked.

**The audit, 00:49 UTC:** C8 `720f564d6b45` TAKE (switched off, with the integrator's word); C7B TAKE. Owed for C8: the whole suites on `5bed55130ab3`, and the integrator's word on `src/TeacherHome.jsx`.

## The lanes lead's four orders, 01:06 UTC, 31 December

**What happens on Conduct to a half-typed note or an open dialog when the class changes at the top.** Conduct has no note box and no dialog of its own. What can be typed there (the student search, the principal's details, an administrator's test student IDs) stays, letter for letter; tested. The student search therefore also filters the new class's list. The two fold-outs, family messages and the principal's report, stay open and show the new class. The one dialog is the browser's own "are you sure" when an administrator turns family messages live: it holds the whole page, so the class cannot be changed while it is open (from how the browser works; not tested).

**The one byte on the fourth step's end: found.** Two built files are both called QuestionEngine and differ only in the code at the end of their names. Those codes change whenever any file they lead to changes. `measure.mjs` tells the two apart by size, then by name, so the changed names swap the stand-in it writes inside the teacher Home's file, and that compresses one byte longer. No code moved: Conduct's own file is the only one whose code differs. The byte comes from the measuring, not from the app.

**"Restore a student's saved work", cured, NOT APPLIED, NOT READY.** The box follows the class at the top until an assignment is chosen; from then on it stays, because the recovery under it can hold a typed reason. "All classes" empties the box.

- **CF2, for the owner:** May "Restore a student's saved work" name the class a teacher chooses at the top, until an assignment is chosen? Recommended: yes.
- **Failing first, on main:** unit test 2 of 3 red, browser check 2 findings (laptop and phone). With the cure: 3 of 3 and 6 of 6.
- **Breaks by hand:** 4, all red. Near tests 126 of 126; ledger 0; lint 0. **First load** on main 137,745 / 667,381 / 788,058, change 0 / +1 / +1: the same byte of names; To review's own file is the only one whose code differs.
- **Not run on the fourth step's end:** it applies there; nothing more was done.
- **Owed:** the audit, the whole suites, the owner's yes.

**Live Challenge's Class box:** not changed, as ordered.

**Whole suites, one after another, alone on the machine:** Conduct on main (running), C8, LC5, Conduct on the fourth step's end, Restore on main.

**The audit on Conduct, 01:11 UTC:** `75bf83ade041` TAKE once the owner says yes. Owed: the whole suites, the owner's yes. Known and left: the page's own class buttons do not move the class at the top.

**The audit on Restore, 01:18 UTC:** `841f023182ea` TAKE once the owner says yes. The auditor ran its browser check on the fourth step's end over Conduct's cure (`33a572a25a31`): 6 of 6, and Conduct's 10 of 10. Owed: the whole suites, the owner's yes.

**Conduct's whole suites on main's tree, `7099c63d9fae`,** alone on the machine, ended 02:08 UTC, 31 December: `tests/platform` 25,070 tests, 25,068 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165. With the audit's TAKE, `75bf83ade041` is **READY on main, NOT APPLIED: it waits only for the owner's yes, CF1.** On the fourth step's end its whole suites are still to run.

## Three checks that went red by the clock: C7C, tests only

`C7C-ONE-CLOCK-TESTS-ONLY.patch`, sha256 `77fc1316f832`, after C7B: tree `01b3812b344c`. Found by the audit of lane A's WORKFLOW file. Class page, Files, and Setup and Families compare the phone's words with the laptop's; the phone's page opens later, so a time on it could be a minute on. No page was wrong. It also explains the red above that was "not explained for certain" (Failure notices at 360).

**The cure, agreed by the lanes lead:** every page of a run opens at the same instant, 11:00:00, and the date it reads stays inside that minute: its own pace for fifteen seconds, a hundredth of it after. The words are compared exactly as before; nothing is masked. Only my own helper changes, not the clock other drivers share.

| Sealed rig | A real minute passes before the phone's page, without the cure | The same, with it | With it, the phone's clock one minute wrong |
| --- | --- | --- | --- |
| Class page | 21 of 23 | 23 of 23 | red (21) |
| Files | 37 of 39 | 39 of 39 | red (37) |
| Setup and Families | 83 of 85 | 85 of 85 | red (83) |

- **As committed:** Class page 23, Files 39, Setup and Families 85, Attendance and Conduct 54, Live Challenge 59, TEAMS 37, pages keeping their own layout 33; the Live room 68 with C8 on top. All pass.
- **Timers keep their own pace:** 43 seconds after opening, a wait of 3,000 ms took 3,001, a 100 ms interval ran 30 times and 181 frames were drawn, while the date moved 30 ms.
- **Tried and not taken:** a date that stands still (Files loses "Changed since export", since later work reads as done at the same moment); forty seconds instead of fifteen (Home's "50 min left" is rounded, so it turns at the half minute).
- **Its limit:** a page kept open more than about twenty-five minutes would pass the half minute. The longest check here takes under five.
- **Withdrawn:** the first cut, `4b80bf07282d`, which read every time as one. No check may ask less.
- Near unit tests 215 of 215, lint 0, ledger 0. No whole suite on this tree: it differs from C7B's by this one browser helper, which those suites do not run.

**The audits on C7C `77fc1316f832`:** 03:51 UTC, student polish: TAKE; waits of 65 and 310 real seconds all green, all eight checks pass with C8. 03:37 UTC, lane B's auditor, second read: sound; with all of track 8 in one tree (`dda85bb4b57f`) the four CI jobs pass. **C7C is READY** (tests only; no whole suite on its own tree, as above). A later piece, agreed: the check on pages keeping their own layout may drop its own mask of times.

## Main moved: `06614a7ee2e2`, tree `20e7f785377b` (pull request 1040), 03:55 UTC

Both cures apply to it unchanged, and 1040 touched none of the files they touch.

| | Tree on the new main | Near tests | Ledger | Lint |
| --- | --- | --- | --- | --- |
| Conduct `75bf83ade041` | `857300c13f35` | 99 of 99 | 0 | 0 |
| Restore `841f023182ea` | `40cf0cd4a26c` | 112 of 112 | 0 | 0 |
| Restore after Conduct | `ef1afa64ed9e` | not run | not run | not run |

Near tests here are the unit test files that name the page or its new test. Not run again on the new main: the browser checks and the first load. Whole suites on the new main: queued, Conduct's then Restore's, as soon as C8's end; then LC5, then Conduct on the fourth step's end.

**C8's whole suites, tree `5bed55130ab3`,** alone on the machine, ended 04:17 UTC, 31 December: `tests/platform` 25,717 tests, 25,715 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165. With the audit's TAKE, C8 `720f564d6b45` is **READY, switched off, once the integrator says yes to its lines in `src/TeacherHome.jsx`.** Lane A cuts its CI step.

**Conduct's whole suites on the new main, tree `857300c13f35`,** alone on the machine, ended 05:15 UTC, 31 December: `tests/platform` 25,072 tests, 25,070 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165. **READY on `06614a7ee2e2`, NOT APPLIED: it waits only for the owner's yes, CF1.** Restore on the new main is running next.

**Restore's whole suites on the new main, tree `40cf0cd4a26c`,** alone on the machine, ended 06:13 UTC, 31 December: `tests/platform` 25,071 tests, 25,069 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165. With the audit's TAKE, `841f023182ea` is **READY on `06614a7ee2e2`, NOT APPLIED: it waits only for the owner's yes, CF2.** LC5 is running next, then Conduct on the fourth step's end.

**LC5's whole suites, tree `d13fd5257e6d` (on `afc3f8d44`),** alone on the machine, ended 07:14 UTC, 31 December: `tests/platform` 25,709 tests, 25,707 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165. With the audit's TAKE, `1f00bab474c1` is **READY on `afc3f8d44`, NOT APPLIED: it waits only for the owner's yes, LC5.** It also applies clean to main `06614a7ee2e2` (tree `e92125e248ea`); nothing was run there. Last in the queue: Conduct on the fourth step's end.

## The switch ledger as ONE landing, 08:30 UTC, 31 December

All files squashed to one commit on the base, then `node scripts/switch-ledger.mjs --base <base>`: exit 0 each time, every hunk boxed, none unexplained, none gone; `switchLedger.test.mjs` 14 of 14 each time. "All C" is C1, C3 to C7, C7B, C7C. Lane A's five are under them, because they are the ground these stand on.

| In one landing | Base | End tree |
| --- | --- | --- |
| lane A's five, all C | `afc3f8d442e6` | `01b3812b344c` |
| the same and C8 | `afc3f8d442e6` | `a76cd8d5423a` |
| the same and LC5 | `afc3f8d442e6` | `bb78cd0812ae` |
| LC5 alone | `afc3f8d442e6` | `d13fd5257e6d` |
| Conduct and Restore | main `06614a7ee2e2` | `ef1afa64ed9e` |
| lane A's five, all C, C8 | the fourth step's end `d2941fbe7e47` | `2ad10ce63f15` |
| the same, LC5, Conduct, Restore | the fourth step's end `d2941fbe7e47` | `73c6b4d9a7a2` |

No records-only file is needed. Not tried: together with lane B's files or lane A's later ones.

**Conduct's whole suites on the fourth step's end, tree `2883ab2a7710`,** ended 09:01 UTC, 31 December: `tests/platform` 26,186 tests, 26,184 pass, 0 fail, 2 skipped; `tests/tools` 2,175 of 2,175. (The platform suite was started again from the beginning after the machine restarted.) `75bf83ade041` is READY there too, NOT APPLIED, waiting for CF1.

## Where the lane stands, 09:02 UTC, 31 December

Every piece has its audit's TAKE, and no whole suite is owed.

| Piece | Waits for |
| --- | --- |
| C1, C3 to C7 (switched off), C7B, C7C (tests only) | nothing; to switch on, the owner's PH1, LC3, LC4 |
| C8 (switched off) | the integrator's word on `src/TeacherHome.jsx`; to switch on, PH1 and LC1 |
| LC5, Conduct, Restore (no switch, NOT APPLIED) | the owner's LC5, CF1, CF2 |

LC2 (Files with each class folded) is asked and not built. Live Challenge's Class box is with the integrator. When the integrator posts the new main, Conduct and Restore are to be checked on it again.

## Main moved again: `39c9edb0c258`, tree `64c2a6711931` (pull request 1041), light check, 31 December

| On the new main | Applies | End tree | Ledger in one step | Lint | Near tests |
| --- | --- | --- | --- | --- | --- |
| Conduct `75bf83ade041` | unchanged | `21a19b12c34d` | 0 | 0 | 113 of 113 |
| Restore `841f023182ea` | unchanged | `77df135e71c5` | 0 | 0 | 126 of 126 |
| LC5 `1f00bab474c1` | unchanged | `4927c0045701` | 0 | 0 | 183 of 183 |
| all three | unchanged | `a510ef2d0a75` | 0 | 0 | not run |

1041 touched none of the files they touch. Near tests are the unit test files that name the page or the stylesheet, and `switchLedger`. By the lead's order nothing was cut again and no whole suite was run; no browser check either. LC5 was cut on `afc3f8d44`, not on main; its whole suites ran there only.

# 2 January 2027: on Monday's end tree `a709300a41d6`, by the owner's order of 02:50 UTC

CF1 and CF2: the owner's yes. Base built from the Monday list, each sum and tree exact. Files, trees, sums, what changed and what was run: `slice-patches/t08c-teacher-phone-live/on-monday-a709300a41d6/README.md`.

| Label | Behind it | State, 03:40 UTC |
| --- | --- | --- |
| CF1 | `CONDUCT-CLASS` | applies unchanged; whole suites queued |
| CF2 | `RESTORE-CLASS` | applies unchanged; whole suites running |
| LC1 | C8 | cut again; audit and whole suites owed; the integrator's word on `src/TeacherHome.jsx` |
| LC2 | C9, new, **on a recommendation, not yet the owner's** | audit and whole suites owed |
| LC3 | C1 | cut again; audit and whole suites owed |
| LC4 | C3 to C7 | cut again, C7 with a cure; audit and whole suites owed |
| LC5 | `LC5-TWO-FAULTS-NOT-APPLIED` | applies unchanged; whole suites on this base queued |

- **LC2, worded again:** On a phone, may Files with "All classes" show each class as one line, opened by a tap (`files-folded.jpg`)? Recommended: yes. 41.6 screens become 1.5. Nothing is lost: what is ticked stays ticked and the line says how many; a search, a count or one class shows its lessons at once.
- **Found on this base:** Accounts had lost its phone layout (the README says why); cured in C7.
- **Whole suites, one after another:** Restore, Conduct, then all of C1 to C9 (tree `80be88c2dca6`), then LC5.
