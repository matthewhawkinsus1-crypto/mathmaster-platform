# Lane: Recovery turn-in rule and gradebook wording (build)

Newest first. Branch `claude/lane-recovery-turn-in-build`. Each entry names its own base.

## 2026-12-28, 01:49 UTC: audit one: TAKE stands on O80 `b835aa88756a`

Main's new label (`typedOn`) does not reach what a Recovery saves: what is kept is byte for byte the same with it and without it. The audit ran `recoveryDraftCrossDeviceJourneys` with O80, its test-only patch and the phone patch on top: 160 checks, no failure. So O80 has been seen on a screen with that repair, by the audit, not by me. The whole job `teacher` has not run on this main.

**The fourth set's end tree is now `d7fe73f8391b`** (one test file differs), by the audit; the set trees in the entry below are void. The audit's trees there: O80 `b12b8277eb22`, test-only `a49586fdf36c`, phone `f0b546937ce9`, ledger 0 on each. My other files' trees there are not made yet.

## 2026-12-28, 01:41 UTC: everything held on main `e621c17f0d0d` and on the fourth set there (`f80367512598`)

The set: `claude/lane-polish-fixes-assignments-library` at `762f0d3f25de`, `slice-patches/fourth-set-on-main-e621c17f/`. "Tests": the platform tests that name a changed file, and the ledger's order test; every run exit 0. Ledger from main in one step 0, but for the gradebook words. No browser job (the lead's order).

| File | sha256 | Tree on main | Tests | Tree on the set | Tests |
| --- | --- | --- | --- | --- | --- |
| **O80, CUT AGAIN**, `on-main-e621c17f0/` | `b835aa88756ab55ef7d7ab55fe18ab2d36e8ab9a5a9375397f7a7a77c40ec7d6` | `51194ff7de6d` | with the next: 2,814 | `0b052e35259c` | with the next two: 2,949 |
| test-only, after it | `0d5a87f3214b`, unchanged | `4a243d1c9cb0` | | `1afaace618ab` | |
| phone, after both | `287a6581a866`, unchanged | set only | | `66c5fd01c5ec` | |
| plain Recovery words | `b5184399d9fa`, unchanged | set only | | `548caa406327` | 1,418 |
| gradebook words | `2e9e88b2423e`, unchanged | set only | | `4724ea17e0ab` (from main in one step the ledger is 1: the set merges first) | 151 |
| who is working now | `5b36523844b6`, unchanged | `79876579558c` | 243 | `42862fa6a45a` | 243 |
| **sign-in asks first, CUT AGAIN**, `on-main-e621c17f0/`, after the top-twenty lane's `e592740dbfb2` | `5e4f5cb534e51cc52148aa0faaf75e47df6ccc8110417fb7155bd12e8174e44a` | `ac69fd900bd8` | 372 | `756ff3a35e58` | 372 |
| Export again stays | `169596f2d0ad`, unchanged | `fc4977532c90` | 49 | `584a7df38525` | 49 |

- **O80, what moved: not records only.** Main's answer repair (`ANSWER-KEPT-FOR-ITS-QUESTION`) and O80 each add an optional setting at the same place in `src/QuestionEngine.jsx`; both now stand, main's first. No added or removed line of O80 differs. That repair also puts a label (`typedOn`) on each answer a question reports. By reading: O80 takes the answer out of the report with `normalizeCheckpointResponse`, which reads the answer's own fields only, so the label is not saved with a Recovery's answer. **Not yet seen on a screen on this main:** the Recovery journeys are in the browser job `teacher`.
- **Sign-in, what moved:** one ledger record. Its 372 tests ran on a form of the two files that differs from this one in one ledger record; the ledger and its order test ran on the trees named.

## 2026-12-26, 23:29 UTC: audit one's words on everything but one file

They stand on main `7205e19b49f0`, since the files are unchanged. **O80 `68f3bab9b949`: TAKE stands** (records only), its test-only patch too. **Export again `169596f2d0ad`: TAKE on the owner's yes.** Phone `287a6581a866`, plain words `b5184399d9fa`, gradebook words `2e9e88b2423e`: the earlier words stand. The join `8e9869c84dac`: read right, **only for one pull request with the fourth set**; if the set merges first, leave it out (with it the ledger is then 1).

**Sign-in asks first `374fd5320529`** (row 177): the worksheet audit's TAKE of 25 December stands, by the lead's word; it waits only for the owner (N26). **The plan for the gradebook words:** the fourth set first, then the patch alone, without the join. **No browser job until the lead names the row.**

## 2026-12-26, 23:27 UTC: everything held on main `7205e19b49f0` and on the fourth set's new end tree `88e52fb3442d`

Every file applies unchanged on both. The set's folder: `claude/lane-polish-fixes-assignments-library` at `a6d6a54bd4`. "Ledger" is one step from main `7205e19b49f0`. "Tests" are the platform tests that name a changed file, and the ledger's order test; every run exit 0. No browser job (the lead's order).

| File | sha256 | Tree on main | Tests there | Tree on the set | Ledger | Tests there |
| --- | --- | --- | --- | --- | --- | --- |
| O80, `on-1015-1d0c8fcc1/` | `68f3bab9b949` | `643b9e1dbf11` | with the next: 2,806 of 2,806 | `42359c004267` | 0 | with the next two: 2,941 of 2,941 |
| test-only, after it | `0d5a87f3214b` | `bdadedb5810d` | | `76dc7b2622ab` | 0 | |
| phone, after both, `on-fourth-set-25d7b23ae/` | `287a6581a866` | set only | | `d6751e8c7229` | 0 | |
| plain Recovery words, same folder | `b5184399d9fa` | set only | | `c17b80fb7e0d` | 0 | 1,418 of 1,418 |
| gradebook words, same folder | `2e9e88b2423e` | set only | | `e2d48215ec5a` | **1, and 0 with the join below** | 151 of 151 |
| who is working now, `on-1013-3ddc81501/` | `5b36523844b6` | `1bd7b1e95e92` | 243 of 243 | `9f18a333e8a6` | 0 | 243 of 243 |
| sign-in asks first, same folder, after `6a3e619d6f07` | `374fd5320529` | `337d3c33dade` | 357 of 357 | `f8f363925a5c` | 0 | 357 of 357 |
| Export again stays, `on-main-f92c3c218/` | `169596f2d0ad` | `85374c218181` | 49 of 49 | `ca8335f84f6f` | 0 | 49 of 49 |

**The join, records only, no code:** `on-fourth-set-88e52fb34/RECORDS-ONLY-join-AFTER-gradebook-words.patch`, sha256 `8e9869c84dac5dd586a4f8fb0520079126de37c5143050d18b83e4f396956d54`, tree `0ee143c35818`. The set and the gradebook words change one same long line of `gradebookTabView.jsx`. Two ways to land: the set merged first, then the gradebook words alone (ledger 0 against the set, no join); or both in one pull request, then the join after them. **It puts one row in place of two, and one of the two is the set's own** (`987871c1ba7e65a0`); the new row keeps the words of both.

Nothing here adds a callable, trigger, server write or role-wide browser list. The plain words change message text in two files under `functions/shared`.

## 2026-12-26, 15:20 UTC: O80 is proved on main `f92c3c2183ee`

`slice-patches/on-1015-1d0c8fcc1/O80-recovery-unsaved-answer.patch`, sha256 `68f3bab9b94901922b1fc9cd5abf742f06af0e03e0c86582d724007e81d7c4c0`, tree `d14760a3817b` (on the fourth set's end tree: `34d884f164da`). Website only: no server function, rule or index. The owner's yes to build: group 4, 16:00 UTC, 25 December.

Run once on `d14760a3817b`, each command's own exit code 0: lint; build; first load (no file's content changes on any of the three pages); related platform tests 4,919 of 4,919; ledger in one step; browser jobs `teacher` (it holds the Recovery journeys), `polish-screens`, `polish-screens-2`: 3 asked, 3 ran, 3 passed, the alarm proved first. **Owed:** audit one's word on this cut (its ledger record is all that moved since the one it took).

## 2026-12-26, 14:34 UTC: the same files on the fourth set as rejoined (`cb83a9a5b6`, end tree `25d7b23ae8eb`)

Three meet a file that set changes, so they are cut again on its end tree, in `slice-patches/on-fourth-set-25d7b23ae/`. The rest apply unchanged. Ledger exit 0 for every line; O80, test-only and phone as one step also 0.

| File | sha256 | Tree on `25d7b23ae8eb` | What moved |
| --- | --- | --- | --- |
| O80 | `68f3bab9b949`, unchanged | `34d884f164da` | |
| test-only, after it | `0d5a87f3214b`, unchanged | `4adbd6b1a507` | |
| **phone, after both** | `287a6581a8664eae4e2444b12add3ac97b0d9e4f46e4c64524e818b534add0dd` | `1e5597eb5e8b` | ledger record only |
| **plain Recovery words** | `b5184399d9fad49704b071a668ca117869c25f714da1bcc2c91961bccf4c6ec9` | `edad40e2db2c` | ledger record only |
| **gradebook words** | `2e9e88b2423e1c76c9cf19766e108132f7b4b7e72d767892122ff2b3b3a733d0` | `92beda8f138f` | one long line of `gradebookTabView.jsx` that both change, and its record. Joined word by word: my added and removed words in that file are exactly the old ones |
| who is working now | `5b36523844b6`, unchanged | `3aa1ed22c3bd` | |
| sign-in asks first, after `6a3e619d6f07` (alone `923d73f9f57b`) | `374fd5320529`, unchanged | `1fe91452ebdd` | |
| Export again stays | `169596f2d0ad`, unchanged | `78e60546a1c2` | |

Tests that name a changed file, on each new cut: phone 574 of 574; plain words 1,418 of 1,418; gradebook words 151 of 151. No browser job: all three wait for the owner.

## 2026-12-26, 14:19 UTC: everything held applies on main `f92c3c2183ee`; row 486 built and shown on a screen

None of what is held here is on main yet. (O78, O79 and O2 are, since #1014.) **Nothing had to be cut again.** Ledger exit 0 from main in one step for each line; O80, its test-only patch and the phone patch as one step.

| File | sha256 | Tree on `f92c3c2183ee` (tree `ad62c9cc72ec`) | Waits for |
| --- | --- | --- | --- |
| O80, `on-1015-1d0c8fcc1/` | `68f3bab9b949` | `d14760a3817b` | its one run on this tree (going) |
| test-only for O80, after it | `0d5a87f3214b` | `1984bc828547` | |
| phone, third form, after both | `9b9528bceda6` | `b3d5f549e459` | the owner (N56) |
| who is working now | `5b36523844b6` | `d29d0d26585a` | the owner |
| gradebook words | `7a4d494c2446` | `7b26c69a4d6e` | the owner |
| plain Recovery words | `be1d796ce6a6` | `0c399876d92d` | the owner |
| sign-in asks first, after the top-twenty lane's `6a3e619d6f07` (alone `f1340fb5e135`) | `374fd5320529` | `2401754a133c` | audit one; the owner (N26) |
| **NEW: Export again stays (row 486), `on-main-f92c3c218/OWNER-GATED-export-again-stays.patch`** | `169596f2d0ad448fe1b3d53db4315452ffd203dcba3e0d14c7e58df62314032e` | `c53ca9bea353` | audit one; the owner |

**Finished before the stop, on the older base:** O80 on `cb4d1dfa2337` (`1d0c8fcc1c88`): related tests 4,915 of 4,915; `teacher`, `polish-screens` 2 of 2; first load nothing added. Phone patch on `5dafe93ea016` (`07714767a9ef`): `teacher`, `polish-screens` 2 of 2; related tests 4,913 of 4,919. **The six reds were my checkout, not the patch:** its link to the server packages pointed at an old set without the newer package. The files those six are in, run again on the same tree with the link right: 30 of 30. The whole list was not run again.

### Row 486: "Export again" stays on a lesson already uploaded

- **The fault, seen on main at 1366 by 768 and 390 by 844** (made-up school, sealed browser; the script took one student's work on one lesson out of the store, opened Grade Export, chose "All marking periods", pressed Export, Download ZIP and Mark uploaded, then scrolled the row into sight): the row turns to "Needs review" and "Export again" is gone. The first export of the same lesson, with the same student, went through. A student who never opened the lesson is enough.
- **The change:** one condition in `src/platform/gradeTransfer/gradeTransferHistory.js`. The button is back on a lesson that was exported before and has grades to send. Its tick box can be ticked too, so "Select all N exportable" counts it.
- **What the file holds:** four files of 7 rows each for a class of 8, `district ID,grade`, the same as the first time. **The student with no grade has no row: not a zero, not an empty one.** If an earlier file held a grade for that student, the district's gradebook keeps it. The review box before the download does not name that student; the row does, under "Held back, excused or needing review (1)". That is so for a first export too.
- **Unchanged:** every grade, file and word. Still blocked: a missing or shared district ID; a lesson never exported that needs review; a lesson with no grade to send.
- **Ran on `c53ca9bea353`:** ledger 0; lint 0; every platform test that names grade export, and the ledger's order test, 1,392 of 1,392; the browser check red on main and green here, both sizes. Four faults planted in the condition: each red. First load: no file's content changes on any of the three pages. Not run: the whole browser jobs (they wait for the owner's yes, by the lead's order 4).
- **CI:** the browser check is inside `gradeExportWordsJourneys.mjs`, which the job `app-urls` already runs. No workflow change.
- Pictures: `recovery-turn-in-build/pictures/row-486/`.

## 2026-12-25, 23:38 UTC: trees on the third set's newer head, `07714767a9ef` (tree `8ef84cfa0259`)

It adds two test files' changes to `1d0c8fcc1c88`; no file of mine touches either. All apply unchanged. Files as in the 22:44 entry; ledger exit 0 for the first three together.

| File | Tree |
| --- | --- |
| O80 `68f3bab9b949` | `f59a4ad5c494` |
| test-only for O80, after it | `8edb058825af` |
| phone, third form, after both | `5dafe93ea016` |
| plain Recovery words `be1d796ce6a6` | `77d519eb6a07` |
| who is working now | `f06637a95dd2` |
| gradebook words | `a615805f02a1` |
| sign-in asks first, after the top-twenty lane's file | `2f7738ac28b7` |

- **Running:** O80 on `cb4d1dfa2337` (started before this head came; finished there). **Queued, on this head:** the phone patch on `5dafe93ea016`: related tests, first load, `teacher`, `polish-screens`.
- **N98 is not this lane's:** the coordinator reports lane has it. Nothing was built here.

## 2026-12-25, 23:34 UTC: the phone patch's three browser jobs pass; row N98 measured on the third set

**Phone patch, third form** (`9b9528bceda6`, tree `792c2f0e0348` on `28507a816231`; rig `308fa23a5` with the audited cure; the alarm proved first): `teacher`, `polish-screens` and `pass3-student-journeys`: 3 asked, 3 ran, 3 passed, exit 0; `recoveryDraftCrossDeviceJourneys` is in the first. With the related tests (4,446 of 4,446) and audit one's TAKE, **only the owner's answer to N56 is missing.** No browser job has run on its tree on `1d0c8fcc1c88` (`e7c25dbdf107`).

**O80 on `cb4d1dfa2337`:** lint, build 0; first load nothing added. Related tests running, then `teacher` and `polish-screens`.

**N98 (new teacher view, a phone, text at 200%), measured on `1d0c8fcc1c88`:** of the four places in the row, one is left. The search box on Plan, Assignments runs from 25 to 445 on a screen 390 wide. Library, Failure notices and Schedule have nothing past the edge now, nor has any other tab. How: a script opened every tab at 390 by 844 with the page's base text size set to 200% by a style, not in the browser's own settings, and listed each button, box, list, title and paragraph whose right side is past the screen and in no box that scrolls. Nothing was scrolled first. Made-up school only.

## 2026-12-25, 22:44 UTC: every held file on the third set (`1d0c8fcc1c88`, tree `8ef06aa10ad9`)

Two files met another change in a ledger record and are cut again, in `slice-patches/on-1015-1d0c8fcc1/`. No product, test or note line of either differs (compared line by line, ledger records aside). The rest apply unchanged. Ledger exit 0 for each step and for the first three together from the base; order test 14 of 14.

| File | sha256 | Tree on `1d0c8fcc1c88` |
| --- | --- | --- |
| **O80, CUT AGAIN** (record of `QuestionEngine.jsx`) | `68f3bab9b94901922b1fc9cd5abf742f06af0e03e0c86582d724007e81d7c4c0` | `cb4d1dfa2337` |
| Test-only for O80, unchanged, after it | `0d5a87f3214b2899faebbc13fe9e13753edf1d935dc5f2fc6faa373281ddb452` | `a531fb92cfb6` |
| Phone, third form, unchanged, after both | `9b9528bceda6b06083b9d59a18bc5666aa3485ef635cc63d4a2b7b114feaf82c` | `e7c25dbdf107` |
| **Plain Recovery words, CUT AGAIN** (record of `LessonPreflightModal.jsx`) | `be1d796ce6a6a96d1c592ce36eb023f2234546a986bc19cf7799ec4c8da15c4b` | `4daf94fe075a` |
| Who is working now, unchanged (`on-1013-3ddc81501/`) | `5b36523844b6` | `09f14fb5a6a3` |
| Gradebook words, unchanged (`on-1013-3ddc81501/`) | `7a4d494c2446` | `7bd190c4ffa0` |
| Sign-in asks first, unchanged, after the top-twenty lane's `6a3e619d6f07` (alone `ae9b7cd4aa92`) | `374fd5320529` | `07aeb3eb5460` |

- **Phone patch, third form, so far** (tree `792c2f0e0348`, on `28507a816231`): lint, build 0; first load nothing added; related tests 4,446 of 4,446, exit 0. `teacher` and `polish-screens` running since 22:37 UTC, then `pass3-student-journeys`.
- **Queued after it:** O80 on `cb4d1dfa2337`: lint, build, first load, related tests, `teacher`, `polish-screens`. The third set changes `QuestionEngine.jsx` too, so this is run and not assumed. Until then O80 on this base has only its ledger and near tests.

## 2026-12-25, 22:34 UTC: audit one: TAKE on the phone patch, third form, on the owner's yes

`9b9528bceda6`, trees `792c2f0e0348` on `28507a816231` and `127301c695f1` on `a76f6c2ec6d0`. Its near tests 3,378 of 3,378, and the journeys 6 of 6 at both sizes. **It still waits for** the owner's answer to N56 and for this lane's own related tests and three browser jobs on this form (started again at 22:22 UTC after a restart of the machine).

## 2026-12-25, 22:20 UTC: N95 is NOT this lane's; what was cut is withdrawn

The lead withdrew it: the new teacher view walk lane already holds it, built and audited (`1-TAB-IN-SIGHT.patch`, rows N15, N95, N97, on `claude/lane-walk-new-teacher-view`). My two cuts of 22:19 UTC are in `slice-patches/withdrawn/`. They were never seen on a screen and never sent to an audit. Do not use them.

## 2026-12-25, 22:17 UTC: a Recovery fits a phone, third form

`on-1014-28507a816/OWNER-GATED-recovery-fits-a-phone-THIRD-AFTER-O80-AND-TEST-ONLY.patch`, sha256 `9b9528bceda6b06083b9d59a18bc5666aa3485ef635cc63d4a2b7b114feaf82c`, tree `792c2f0e0348`, same base and order. Ledger 0. **`1016e0c6dc61` is void.**

- **One move of lines, nothing else:** an existing test (`actionBarFocusReveal.test.mjs`) asks that the bar's own hook stand last before the page returns. My new lines stood between. They now stand above it; the test is not edited. Audit one and my own run (4,445 of 4,446) found the same red.
- **Audit one on the second form,** on real questions in today's view at 390 by 844 and 320 by 568: a graph with six parts and a multi-part one scroll inside the frame with "Save answer" in it. Not tried: a table, and these in the new view.
- #1014's head is now `a76f6c2ec6d0`. All three files apply there unchanged; trees `524d1842973d`, `10d4c654449d`, `127301c695f1`.
- **Running:** related tests again on this form; `teacher`, `polish-screens`, `pass3-student-journeys` on the second form, which differs by that move only.

## 2026-12-25, 21:44 UTC: a Recovery fits a phone, second form

`on-1014-28507a816/OWNER-GATED-recovery-fits-a-phone-SECOND-AFTER-O80-AND-TEST-ONLY.patch`, sha256 `1016e0c6dc613565234e5ec2dcf5165db10491fcdcd7bf180bd8fe017586ddb4`, tree `343163553ad0`, same base and order as below. **The first form, `356378979c50`, is void** (`void/`).

- **First load: nothing added now.** The first form added 9 bytes to both Home pages: a style file of its own is listed there by name. The rules are now in `MathToolMobileLayout.css`, which every question loads. No first-load file's content changes.
- **A question taller than the screen** put "Save answer" 29 pixels under the new view's menu. The frame is now that much shorter. Seen with a number box stretched to 1,200 pixels, not with a real graph.
- **After Submit** the result is seen from its title (handed to this cut by the worksheet lane, whose frame fix does not reach it).
- The first form also held a scratch script of mine by mistake (`zzWalkHold.mjs`); it is out.
- "phoneFits" measures all of it, and goes red for each rule taken out.
- **Being proved:** related tests and three browser jobs.

## 2026-12-25, 21:22 UTC: a Recovery fits a phone (built, being proved); the walk of Recovery in the new student view

**The walk** (tree `2bd896380c79`, O80 on `92c7fee40ce2`; 1366 by 657 and 390 by 844; the script signs in with the new view on, goes Grades, See results, Continue, answers, leaves by Back, returns, submits): it works end to end. No wrong mark, no lost work. A held Recovery with a replacement question takes an answer never saved by hand: 38 of 38. So nothing of O80 is untried on a screen now. `polish-screens` on that tree: passed.

**`on-1014-28507a816/OWNER-GATED-recovery-fits-a-phone-AFTER-O80-AND-TEST-ONLY.patch`**, sha256 `356378979c50d731589d926f1889ba3854dda7abada2491a7847fedc35906a90`, tree `608728095bd9`. Base: pull request 1014's head `28507a816231`, then O80, then its test-only patch (both apply there unchanged; trees `0582001a0b92`, `864017bf61b1`). Ledger 0.

- On a phone, "Save answer" and Submit were below the screen or behind the new view's menu, under an empty gap. Now the question, "Save answer" and Submit are on one screen at 390 by 844. Pressing the answer box brings its number keys into view. Both views; laptop unchanged.
- The Recovery's title starts at the same edge as the line under it.
- **Owner-gated, one part:** the new view's "Second chances" no longer says "You have one here." after the Recovery is finished.
- Seen at 100% and 200% text, new view and today's (390 by 844, touch). My first form hid the answer box behind the button; I had measured only the buttons. A new journey, "phoneFits", measures the box too, and goes red without either rule.
- **Being proved:** related tests, first load, `teacher`, `polish-screens`, `pass3-student-journeys`.

**Left to others:** a page that opens part-way down (worksheet lane, N38); "Closed" beside 90% after a finished Recovery (`nextView`, posted by the lead).

**Traced, not touched:** the browser's Back after "Done" passes through leftover entries. A Recovery's own Back and Done close it by writing a new history entry (`src/App.jsx` `onExit`, `src/app/student/useStudentBrowserHistory.js`) where they could step back, so each visit leaves two presses that change nothing.

## 2026-12-25, 20:29 UTC: O80's untried case is seen on screen: a newer answer from another Chromebook

`on-second-set-92c7fee40/TEST-ONLY-O80-a-newer-answer-on-another-Chromebook-ON-TOP-OF-O80.patch`, sha256 `0d5a87f3214b2899faebbc13fe9e13753edf1d935dc5f2fc6faa373281ddb452`, tree `7b315e315253` on O80. A browser journey and one line of the note; no product line. O80 is READY without it.

- **It holds.** At 1366 and 390, 14 of 14 checks: with 99 standing on this Chromebook and the right answer saved later on another, the right one is marked: after going on to the next question, after the lid is opened and closed again, and at Submit. The script writes the other Chromebook's save into the made-up school's stored copy; it does not open two windows.
- With the three guards taken out of the code, the journey goes red.
- **Still not tried on a screen:** a held Recovery with a replacement question.

## 2026-12-25, 20:25 UTC: READY: O80, Submit hands in a finished answer

`slice-patches/on-second-set-92c7fee40/O80-recovery-unsaved-answer.patch`, sha256 `96f0867a3902ea9ffb23d04688c3c54ba61b12636eeed1c7aa3f1ab6cb624169`, base `92c7fee40ce2`, tree after `2bd896380c79`, ledger 0.

- **The owner's yes:** O80, group 4, the lanes lead's chat, 25 December, 16:00 UTC. His yes to merge is still to be asked. A finished answer is saved when the student leaves the question or the page too, not only at Submit.
- **Audit one:** TAKE, 17:29 UTC. The code and tests are the same as it read, by patch-id; ledger records alone were joined.
- **Browser jobs on #1013's head** (tree `dca8757ac52a`, all of mine joined), 5 asked, 5 run, 5 passed: `teacher`, `polish-screens`, `teacher-case-review`, `app-urls`, `pass3-student-journeys`. Rig `308fa23a5` with the audited cure, alarm proved first, no alarm in any log.
- **Release:** website only; no server function and no rule.
- **Not tried on a screen:** a newer answer from a second Chromebook, and a held Recovery with a replacement question.

## 2026-12-25, 20:01 UTC: on the second joined set, `92c7fee40ce2`

Base: `claude/pr-second-set-25-december`, `92c7fee40ce2` (tree `4332f4695177`). O78, O79 and O2 are in it (set A), in their second form.

| Patch | sha256 | Tree after |
|---|---|---|
| `on-second-set-92c7fee40/O80-recovery-unsaved-answer.patch` (new file) | `96f0867a3902ea9ffb23d04688c3c54ba61b12636eeed1c7aa3f1ab6cb624169` | `2bd896380c79` |
| `on-second-set-92c7fee40/OWNER-GATED-recovery-plain-words.patch` (new file) | `1606d97b422740c3f7e85f8639d71a29da32e44159d1e83c39b2413fc05fe6dc` | `83799537b111` |
| `on-1013-3ddc81501/OWNER-GATED-assignment-page-working-now.patch`, unchanged | `5b36523844b6` | `ade4e2d74162` |
| `on-1013-3ddc81501/OWNER-GATED-gradebook-words.patch`, unchanged | `7a4d494c2446` | `00672be8f08c` |
| `on-1013-3ddc81501/OWNER-GATED-sign-in-asks-first-….patch`, unchanged, after `reset-pin-looks-off` | `374fd5320529` | `c8a4a0f8ee29` |

- The two new files joined ledger records only; code and tests are the same by patch-id. Ledger 0 for all five. Own tests: O80 44 of 44, plain words 19 of 19.
- **On #1013's head, all of mine joined** (tree `dca8757ac52a`): related tests 7,521 of 7,522 (the one was a package not installed here; 17 of 17 with it), Recovery server tests 39 of 39, first load nothing added (compressed: sign-in 6 bytes smaller, student Home 280, teacher Home 276). The tests ran before two test files were corrected (row 177's journey, row 10's address). Browser: `teacher`, `polish-screens`, `app-urls` passed; the other two are in the entry above.

## 2026-12-25, 19:10 UTC: row 10 of set A, second form (made-up address corrected)

`slice-patches/on-1013-3ddc81501/O78-O79-AND-O2-row-10-of-set-A-SECOND.patch`, sha256 `083612d6ed9f0ed36991c705d511049486ddb79ed4cbeda0d677802dcf0263f1`, base `3ddc815015ae`, tree after `d86d36df47df`. **Every earlier form of O78 is void.**

- One line of one test file differs: `tests/integration/sectionRecoveryTurnIn.test.mjs`, a made-up address corrected. No product line.
- Run again on it: the Recovery server tests, 39 of 39 on the emulators; ledger 0; 47 of 47 in the four platform files that read it.
- `O80-ON-TOP-OF-row-10.patch` applies on it unchanged.

## 2026-12-25, 18:41 UTC: row 177 seen on screen; the rig mended for the new base

- **Row 177, new cut:** `on-1013-3ddc81501/OWNER-GATED-sign-in-asks-first-ON-TOP-OF-reset-pin-looks-off.patch`, sha256 `374fd5320529c7d1e6712c71a9517c641338ac5c2679d009aa77850ea58b0324`, tree `bd1febe6b953`. The first form, `5cae516dc32b`, is void: its journey expected "Marisol Testerling" where the page writes "Testerling, Marisol". No product line changed.
- **Seen in the real page** at 1366 and 390 (the script opens Student Access, searches the name, presses the button, presses Enter, then presses again and says yes): each button asks first and names the student, Enter alone changes nothing, a yes does it once, and with no PIN the button is off and faded. N7 passes at both sizes. Related tests 2,541 of 2,541 on the old base.
- **The rig stopped on the new base** before any page opened: it signed in as the administrator by an address the app no longer holds (#974). `slice-patches/RIG-stand-in-administrator-ON-4d671f00d.patch`, sha256 `733d0809617b2ecd814bc352a9f646490b9c84720665fca3d5b2a16d96f47ba1`, puts the repository's own made-up administrator in place for the emulators only. The seal is untouched and was proved again. **WITHDRAWN at 18:45 UTC by the lead's ruling:** the new student view walk lane's cure (`RIG-MADE-UP-ADMINISTRATOR.patch`, `18a5faafce7c`, rig `308fa23a5`) was audited first and is the one for all. Only N7 above ran on mine; every later browser result is on theirs.
- **All of mine joined** is now tree `130968bb4b26` (that one journey file).

## 2026-12-25, 18:26 UTC: everything is cut on the new base, the head of #1013

By the lead's order of 18:40. Base `3ddc815015ae` (tree `5093e2820604`). Folder `slice-patches/on-1013-3ddc81501/`. Ledger 0 for each on its own base.

| Patch | sha256 | Tree after |
|---|---|---|
| `O78-O79-AND-O2-row-10-of-set-A.patch` | `b9b858214764c50a8200083a03c973362628060f3492ca66949bdde2de663f32` | `079daaa3ce9e` |
| `O80-recovery-unsaved-answer.patch` | `abd88070e22f389f5c0137b87d5a649c83f4c0a039c5cb0b1a17d404be22a20f` | `cdcfe5f7c19c` |
| `O80-ON-TOP-OF-row-10.patch` | `4fad46bf9410929a39f25ad398f671dc35f699ee3df4511f32f95abcca7638f9` | `4f0ce97c50a4` |
| `OWNER-GATED-assignment-page-working-now.patch` | `5b36523844b6bb04f8c74dc2d02f1db251f3cfa79ab33402d31ecfa09d9707a5` | `6026cddf51f1` |
| `OWNER-GATED-gradebook-words.patch` | `7a4d494c2446ed0b73e8c5c56f30b1ce4d1c69d9d41581c672d02b9fe68c6f17` | `609a6bbff63b` |
| `OWNER-GATED-recovery-plain-words.patch` | `595c1140bde087d5a5ba86822120f175d24be6f8e150a5177f69f73ef2342554` | `3cbaacf6e582` |
| `OWNER-GATED-sign-in-asks-first-ON-TOP-OF-reset-pin-looks-off.patch` | `5cae516dc32b474f3bcede66a397fdee483e2b0a82610d500dff2bda5e401b84` | `bf91e96b8335` |

- **No line of code, test or server file differs from what audit one read** (compared by patch-id for each). Only ledger records were joined. Sign-in asks first has not been audited yet.
- **Row 10 of set A** (O78, O79, O2): its first form, `0165d2fe8c65`, fails a plain apply on this base in one ledger file (`src/QuestionEngine.jsx.json`), because #1005 is in. The form above has it joined.
- **O80 no longer waits for #1005.** It fits beside row 10 (its own form) and alone.
- **All joined:** tree `c693cdeef71d`. Its runs have started: 718 test files, the Recovery server tests, first load, five browser jobs.
- **On the old base, joined tree `6c723fef6db5`:** `teacher`, `teacher-case-review`, `polish-screens` and `app-urls` passed; `pass3-student-journeys` is still running.
- **Row 177 on the old base:** 2,541 of 2,541 related tests. Its screen check waits for that browser run.

## 2026-12-25, 17:34 UTC: polish row 177: "Reset PIN" and "Unlink Google" ask first (built, not proved)

`slice-patches/held/OWNER-GATED-SIGN-IN-ASKS-FIRST-ON-TOP-OF-reset-pin-looks-off-ON-ec2d0ec57.patch`, sha256 `731d8e384773ed057b46529338f312f4e997f8309a97db4315475b07f216e326`. Base: main `ec2d0ec5700a` with the top twenty lane's `reset-pin-looks-off` (`6a3e619d6f07`); tree after `5093cb586ac1`. Ledger 0. No server change.

- **Waits for the owner's yes** to the words of the two questions (sent to the lead).
- Own tests pass, and go red when either question is skipped or the guide is put back. **Not run yet:** the related tests, and the new journey N7 on a screen (`studentNameJourneys.mjs`). Not with the auditor yet.
- The guide's own walk (`teacherGuides/walk.mjs`) is changed to press twice and has not been walked; the guides are switched off.
- Joins the coordinator lane's TEACHER-ACCOUNTS-FIRST and the keyboard lane's patch 2 in code; both need the ledger record joined.

## 2026-12-25, 17:29 UTC: READY ON MAIN: O78, O79 and O2 as one pull request

| | |
|---|---|
| Patch | `slice-patches/on-bbd2fce5a/O78-O79-AND-O2-ONE-PULL-REQUEST.patch` |
| sha256 | `0165d2fe8c65f9a7c9c3a015fad9bca6adb0b06732275afaa56f7916d68cbff1` |
| Base, tree after | main `ec2d0ec5700a`, tree `eccd6e2d41fd`, ledger from main in one step 0 |
| The owner's yes | O78, O79, O2: group 4, the lanes lead's chat, 25 December, 16:00 UTC. His yes to merge is still to be asked |
| Audit one | TAKE, 17:29 UTC, 25 December |
| Checks | the entry below (run on main `bbd2fce5a9fd`; #1006 touches none of these files) |
| Release | server functions before the website, `finalizeStudentResponseCheckpoints` first |

**Audit one also says TAKE to:**
- **O80** (`O80-recovery-unsaved-answer-ALONE.patch`, `7a851a7230c0`; on top of the three, `2f2f40c8c23d`). It waits for #1005, then is cut again. In its own pull request the ledger is 0; all four in one give 1. Not tried on a screen by anyone: a newer answer from a second Chromebook, and a held Recovery with a replacement question.
- **Cut 10** `5b36523844b6`, **gradebook words** `7a4d494c2446`, **Recovery in plain words** `72b82d986ec0`. Still owner-gated: three questions are with the lead.

## 2026-12-25, 17:20 UTC: O78, O79 and O2 are PROVED; they wait only for audit one

On the three together, tree `dfc04353ce47` on main `bbd2fce5a9fd`. No red in the product.

| What ran | Result |
|---|---|
| Related platform tests, 259 files | 3,211 of 3,211 (exit 0) |
| Recovery server tests, 5 files | 39 of 39 (exit 0) |
| District jobs and rules emulators, on the earlier end tree `b281b74f0e86` | 15 of 15 and 483 of 483; no server file has changed since |
| Browser jobs, asked / ran / passed | 4 / 4 / 4: `teacher`, `polish-screens`, `teacher-case-review`, `pass3-student-journeys`. Rig `4d671f00d`, alarm proved first, no alarm in any log |
| Lint, build | exit 0 |
| First load, names still, compressed | sign-in 6 bytes smaller, student Home 282 smaller, teacher Home 278 smaller |

- The platform run first stopped before any test (exit 97): my list named O80's test, which is not in this tree. With that name out it ran once.
- **Main is now `ec2d0ec5700a`** (#1006). It touches none of these files. The same patch files apply, ledger 0: O78 tree `55c415dce96d`, O79 `dc0770c8192f`, the two as one `cf307da84810`, the three as one `eccd6e2d41fd`.
- **Everything this lane holds joined, O80 too** (tree `6c723fef6db5`): 6,909 of 6,909 related tests, first load nothing added. Five browser jobs on it have started.

## 2026-12-25, 16:20 UTC: the owner said yes to O78, O79, O80 and O2; O80's fault is fixed; new cuts of all four

**His yes:** "Yes to group 4 (Recommended)", the lanes lead's chat, 25 December, 16:00 UTC, as written on the lead's board (`claude/lanes-lead`, `docs/handoffs/lanes-lead.md`, OWNER'S ANSWERS). Read there, not heard here. The ledger rows and notes now say so. The yes to merge is still asked by number.

Base: main `bbd2fce5a9fd`. Folder `slice-patches/on-bbd2fce5a/`. **Not READY yet:** proving runs and the audit.

| Patch | sha256 | Tree |
|---|---|---|
| `O78-recovery-turn-in-cut-1.patch` | `21a065e11162f0b7b06d061838d5edd32c259ff8fca45481229ce94d36f2f103` | `b7ee5bb51313` |
| `O79-recovery-review-heading.patch` | `e122227e7285ed642bdd48deed9f1caa7b49d0ad16d4e43b7e3492e67cf058a5` | `2ab12101479d` |
| `O78-AND-O79-ONE-PULL-REQUEST.patch` | `89c0f5f13170cbd44bf9b4a69dbe04acc37d5c62758b14c6490ddd32075b6ca2` | `8db86d2a7389` |
| `O78-O79-AND-O2-ONE-PULL-REQUEST.patch` | `0165d2fe8c65f9a7c9c3a015fad9bca6adb0b06732275afaa56f7916d68cbff1` | `dfc04353ce47` |
| `O2-recovery-limit-ON-TOP-OF-O78-AND-O79.patch` | `426cc3da6e23f5700dcb96e2865a79e2dc9381bfc65e233851ca61f17f47b157` | `dfc04353ce47` |
| `O80-recovery-unsaved-answer-ALONE.patch` | `7a851a7230c0cbcc121b8bf781c8824828937b32d53fb15da589ac99d819ba3c` | `99c67b9b0840` |
| `O80-recovery-unsaved-answer-ON-TOP-OF-O78-O79-AND-O2.patch` | `2f2f40c8c23d289f4661ac85610837b7f5420a15b8953450916930e169847ca4` | `6a5a6b4e5978` |

**All older forms of these four are void,** moved to `held/older-form/`.

- **O80 was wrong, and audit one found it.** Save 3, change to 99, change back to 3: 99 was handed in. And a finished answer left by Back was not saved. Both are fixed, and both are in a new browser journey, "unsavedBack": 16 of 16 checks at 1366 and 390 (rig `4d671f00d`; the script saves, types 99, waits 1.6 s, sets the page hidden and visible again for question 2, types the saved answer back, finishes question 3 and presses Back at once). With the old code back it goes red: 40, not 100.
- **Also closed, found while fixing it:** an answer left on one Chromebook could have been written over a newer one saved on another, as the first page closed again. What is saved for the student is now dated when they typed it.
- **How:** `QuestionEngine.jsx` gets one optional signal (the submitted answer is on the screen again) that only the Recovery page passes. 15 breaks of the code each turn a test red. The engine's own line numbers are outside #1005's.
- **O80 waits for #1005 to land,** by the lead's ruling, and is then cut again. In one step together with O78 it needs one ledger record joined; that is done in that cut.
- **O78 changed in its test only:** its server test cleaned up by an id that merely contains its prefix, which main has refused since today (`integrationCleanupOwnDocuments.test.mjs`). My earlier list of 258 files did not hold that test; a wider run found it. No product line changed.
- **Emulators on the earlier end tree** `b281b74f0e86`: Recovery 39 of 39, district jobs 15 of 15, rules 483 of 483. No server file has changed since; Recovery's run again, because its test changed.
- **Everything joined with cut 10, the gradebook words and the plain words** (3,913 tests): one red, the clean-up above; the rest passed. Those three are not in the digest, so they are still owner-gated.

## 2026-12-25, 15:53 UTC: the rest of what this lane held is on today's main: three more patches

Base: main `bbd2fce5a9fd`. All in `slice-patches/held/`, all owner-gated (words), all sent to audit one. **Not READY yet:** the proving runs are going.

| Patch | sha256 | Tree | The owner's question |
|---|---|---|---|
| Cut 10 (polish row 369): `OWNER-GATED-cut-10-assignment-page-working-now-ON-bbd2fce5a.patch` | `5b36523844b6bb04f8c74dc2d02f1db251f3cfa79ab33402d31ecfa09d9707a5` | `e500a4da1bdd` | May the assignment's panel say "Checking who is working now…" until it knows? |
| Gradebook words, cuts 2, 4 and 5 as one: `OWNER-GATED-GRADEBOOK-WORDS-cuts-2-4-5-ONE-PULL-REQUEST-ON-bbd2fce5a.patch` | `7a4d494c2446ed0b73e8c5c56f30b1ce4d1c69d9d41581c672d02b9fe68c6f17` | `bfc3414fa166` | May a student's Details show their own answers after a Recovery, a closed lesson say "Closed", and each part of the lesson have a heading? |
| **New:** Recovery in plain words (polish rows 114, and 91 for its Recovery sentence): `OWNER-GATED-RECOVERY-PLAIN-WORDS-ON-bbd2fce5a.patch` | `72b82d986ec05a4b8fbebaa0e44e76b80cda118f59160f067ef4b4003d1f97b1` | `4fe9a94e8505` | May "Question Family" read "MathMaster makes fresh versions of this question"? |
| The same, for after the Recovery set and cut 6: `OWNER-GATED-RECOVERY-PLAIN-WORDS-ON-TOP-OF-O78-O79-AND-O2-ON-bbd2fce5a.patch` | `8051e0c3883130bd80ae206881c29588cfdbdba8bd24a9d1797705729e6a1452` | (cut again 25 December) | the same |

- The first three go on main in any order, alone or together (together: tree `999c3a003117`). The first two also go on top of the Recovery set as they are. Everything this lane holds, joined: tree `db0d04d03815`; ledger from main in one step 0, order test and all 13 changed test files 144 of 144.
- **What changed in the gradebook cuts since the last form:** joined on main's new table, and the mark for a waiting Recovery says "Grade Export", as the menu does.
- **The new cut.** A teacher reviewing a lesson read "none of its 2 questions reference a generator-backed Question Family". Now: "MathMaster cannot make fresh versions of any of its 2 questions, so students will not be offered a Recovery." Four Recovery notes said "Grade Transfer"; they say "Grade Export". Four old tests expect the new words, none is loosened. It takes in the old cuts 8 and 11. Each changed file put back turns its test red.
- **Server words:** `previewRecoveryContentUpgrade` and `commitRecoveryContentUpgrade` keep the old words until they are released. Nothing breaks if they are not.
- **Withdrawn:** cut 8B. On main a closed lesson no longer lists its questions, so there is nothing left for it to change.
- **Known limit, in the gradebook note:** a student's own extension loads after the lesson, so for a moment (or for as long as that record cannot be read) their row can say "Closed" though they can still work. The grade is not affected.
- **Checked first:** no open pull request touches the assignment panel, the gradebook table, the readiness words or the Recovery notes.

**The Recovery set (entry below):** its platform tests on the end tree `b281b74f0e86` are in: 258 files, 3,211 of 3,211. Emulators, first load and browser jobs are still running.

## 2026-12-25, 15:43 UTC: the work order of 25 December: O80 is built; O78, O79 and cut 6 are on today's main

Base: main `bbd2fce5a9fd` (tree `6af0a9685736`). All in `slice-patches/held/`, all owner-gated, all with audit one. **Not READY yet:** the proving runs on the end tree have just started.

| Patch | sha256 | Tree | The owner's question |
|---|---|---|---|
| Cut 1: `ONE-PULL-REQUEST-cut-1-with-1C-and-1D-ON-THE-FIRM-BASE-0ebb70319.patch`, unchanged | `a1166c4394ef26017ba2c3082853abbc423e2701709efd8eb82f90790f96ffda` | `83a1668d61ee` | O78: its nine sentences |
| **O80, new:** `OWNER-GATED-O80-recovery-unsaved-answer-ON-bbd2fce5a.patch` | `692090992813663dccdd105ec91f1de5a9bf3f6798aa298c6401a39eb009b00a` | `48228a2af4ef` | May Submit hand in a finished answer that the student did not press "Save answer" on? |
| O79: `OWNER-GATED-O79-recovery-review-heading-ON-bbd2fce5a.patch` | `7a508cf319f379ed4ef7952094a78bd366bc17abca77ed418f5fe1f9d4442553` | `68e0c9bc7d35` | O79: "Review all parts, then save your answer" |
| Cut 6: `OWNER-GATED-O2-cut-6-recovery-limit-said-ON-bbd2fce5a.patch` | `c95299698af28919e69a509dda1be745cbe3e3a5c1411505c5a6a6ac9f282e78` | `e1ddbac93279` | O2: the Warm-Up's 85% |
| **The set, one pull request:** cut 1, O80, O79: `OWNER-GATED-SET-O78-O80-O79-recovery-ONE-PULL-REQUEST-ON-bbd2fce5a.patch` | `a1a5732365e773999008bf2ac68458f81d1694f44b1836b7ce0e70e11e168495` | `33d0a21ade1a` | O78, O80 and O79 |
| Cut 6 on the set: `OWNER-GATED-O2-cut-6-ON-TOP-OF-THE-RECOVERY-SET-ON-bbd2fce5a.patch` | `f06714a71e6c1aa57d7ce26be68aa4a9c5b806d2f79522bc39ef33d1ed3b5798` | `b281b74f0e86` | O2 |

Ledger from main in one step: exit 0 for each alone, for the set, and for the end tree; the ledger-order test 0. Each alone applies to main; two alone do not stack (they meet in one ledger record), so take the set for more than one.

### O80: a finished answer the student did not save is handed in

- **Submit** waits 1.3 seconds for the last keystrokes to be reported, saves any finished answer still unsaved, then goes on as before. **Leaving a question,** or the page going out of sight, saves a finished answer too. No new words, no marking code, no server function.
- An unfinished answer, or one finished and then emptied, is not handed in, and Submit warns about it as before. After the final submission date nothing is saved this way.
- **One choice inside it:** if a student saved an answer and then changed it on the screen, the changed one is handed in once it is finished.
- **Still lost:** when time ends with a finished answer never saved, on the question in front of the student (cut 1 turns in only what was saved before the close).
- **Files:** `src/components/student/SectionRecoveryRunner.jsx`; new `src/platform/recovery/unsavedRecoveryAnswers.js`; `tests/platform/recoveryUnsavedAnswer.test.mjs`; `tests/browser/teacherWorkflow/recoveryDraftCrossDeviceJourneys.mjs`, a new journey "unsaved" and an option not to press save. No old expectation is changed.
- **Seen in the real page** (demo-school test page, rig `4d671f00d`, 1366 and 390): the journey passes, 20 of 20 checks, Submit pressed the moment the third answer was finished. That was before the line about the close was added. Eight breaks of the code each turn a unit test red.
- **Checked first:** no open pull request changes the Recovery page; the polish walk has no row for it.

**Main already holds the teacher's half of cut 6** (`finishedRecoverySaysItsLimit.test.mjs`), but not the student's sentence, so cut 6 is still needed.

## 2026-12-24, 16:16 UTC: cut 1 and O79 are PROVED on the firm base; both wait only for answers

Base `0ebb7031917e` (tree `62ee00308b54`). Each ran once; no red, no re-run. Rig `ea9fbd901`, alarm proved first, no alarm in any log.

| | Cut 1 alone, `a1166c4394ef…`, tree `0bec59f71a87` | O79, HELD, `9da9419f7f43…`, tree `9c58ad53114c` |
|---|---|---|
| Platform files | 185 files, 2,266 of 2,266 | 115 files, 1,507 of 1,507 |
| Emulators | Recovery, 5 files: 39 of 39. `test:district-jobs:emulator`: 15 of 15. `test:rules`: 483 of 483 | not needed: nothing on the server changes |
| Browser jobs, asked / ran / passed | 3 / 3 / 3: `teacher`, `teacher-case-review`, `pass3-student-journeys` | 2 / 2 / 2: `teacher`, `submit-and-finish` |
| First load | nothing added; student Home 293 bytes smaller compressed, teacher Home 292 | no file's content changes |
| Audit one | CONFIRMED: take | CONFIRMED: take |
| Waits for | the owner's yes to its words (O78) | the owner's yes to its words (O79); the integrator on `MultiAnswerGrader.jsx:214` |

Not run, by the rules on usage: the full list on either. Release cut 1's server functions before Hosting, `finalizeStudentResponseCheckpoints` first (its note says why). Nothing of mine is running.

## 2026-12-24, 15:09 UTC: design only: the Recovery's Submit and an answer not saved

Asked for by the lanes lead. **Nothing is built and no file is touched;** it is a claim on the lead's board, waiting for the integrator. Read from the code, not tried.

1. **What Submit does (recommended).** It first saves a finished answer the student typed and did not save, the same way "Save answer" does, then goes on as today: it checks the account, warns about questions with no answer, and submits. Saving marks nothing; the server marks what is handed in, as now.
2. **How it knows.** The question already tells an ordinary lesson about a finished, changed answer (`onResponseCheckpoint`, `QuestionEngine.jsx`), never one the student only opened. The Recovery page would listen too and keep the newest for each question, so a finished answer on a question the student moved away from is kept as well. Submit has to wait for the last keystrokes to be reported.
3. **Words.** None new. An answer with a part empty cannot be saved, so today's warning still counts it: "1 question has no saved answer and will count as incorrect."
4. **The other choice, if Submit should not save by itself:** the warning says "Question 3 is answered but not saved." with the buttons "Save and submit" and "Keep working". New words, so the owner's yes.
5. **Files:** `src/components/student/SectionRecoveryRunner.jsx` only, with a test, a note and its ledger row. No marking code, no server function, nothing in `QuestionEngine.jsx`. It stands beside cut 1, which changes the same file.

- **What the owner would be asked for choice 1:** may Submit hand in a finished answer that the student did not press "Save answer" on?
- **What it leaves:** when time ends (cut 1), only saved answers are turned in, so a finished answer never saved is still lost there. Saving finished answers as the student works would cover both, and is a larger change.

## 2026-12-24, 15:08 UTC: cut 1 and O79 are cut once on the firm base

**Firm base:** commit `0ebb7031917ed283e6f5aa3ebf93d7661b2333ce` (tree `62ee00308b54`): main `0949942742b6` with polish set A on top. It is not main, and no CI run on it is known green.

| Patch, in `slice-patches/held/` | sha256 | Tree |
|---|---|---|
| **Cut 1, alone:** `ONE-PULL-REQUEST-cut-1-with-1C-and-1D-ON-THE-FIRM-BASE-0ebb70319.patch` | `a1166c4394ef26017ba2c3082853abbc423e2701709efd8eb82f90790f96ffda` | `0bec59f71a87` |
| **O79, HELD:** `HELD-NEEDS-THE-INTEGRATORS-WORD-recovery-review-heading-ON-THE-FIRM-BASE-0ebb70319.patch` | `9da9419f7f431ce87847696cdc4f08178d5b1360add0f1dc7b1ac2d0e9f8551d` | `9c58ad53114c` |

- **Neither fault is mended in the firm base already.** I looked for both.
- **Both clashed in ledger records only.** The words added and taken out in code and tests are the same as before, compared word by word. Ledger 0, ledger-order test 0. Both apply together, in this order.
- **O79's note and three reasons now say** that the integrator's list allows the heading and the one value, that line 214 is asked for and not answered, and that the owner's yes is not given.
- **Audit one CONFIRMS both on the firm base:** TAKE when the proving runs and the answers are in. Together, cut 1 then O79, they give tree `af245df9dbe7`, ledger 0. On screen together the heading matches the button, and Submit is 25 and 5 px inside. 1,061 of 1,061 nearest tests. Before, it had CONFIRMED cut 1 (`03523d4dd182`) and read O79 (`20ab1f32800f`) right on `8397800f19fe`. It had also CONFIRMED cut 6 (`46bdaa854053`), not to land before the 85% answer.
- **What proves each, once, running now.** Cut 1: 185 nearest platform files; the five Recovery emulator files; `test:district-jobs:emulator`; `test:rules`; first load; browser jobs `teacher`, `teacher-case-review`, `pass3-student-journeys` (3). O79: the 115 files around its marking; first load; browser jobs `teacher`, `submit-and-finish` (2). Rig `ea9fbd901`.

**The cheap check on the firm base, for my other audited patches. None is cut again:**

| Patch | On the firm base | What clashes |
|---|---|---|
| Cut 6 `46bdaa854053` | needs a new cut | ledger record of `SectionRecoveryRunner.jsx` |
| Cut 10 `4fbb7bbac433` | needs a new cut | ledger record of `AssignmentHub.jsx` |
| Cut 2 `fa8d4672eeb8` | needs a new cut | `gradebookTabView.jsx` and its ledger record |
| Cuts 4 and 5 `bab98b18fb02`, `8eb244cd166e` | not tried: they stand on cut 2 | |

**Audit one's further point on O79, raised with the lanes lead:** the new words help, but "Submit anyway" still turns the Recovery in without the answer on the screen.

## 2026-12-24, 14:51 UTC: cuts 7 and 9 WITHDRAWN; the plan for cut 1 and O79 is agreed

- **Cuts 7 and 9 are withdrawn** (the lanes lead): the polish fixes lane has patches for the same rows, `CLOSED-RECOVERY-NOT-READY` and `RECOVERY-SAYS-THE-CAP`. The files are in `slice-patches/withdrawn/`. Anything below that calls them held is out of date.
- **Cuts 8 and 8B stand on cut 7, so they no longer apply as they are.** They stay held, with nothing done on them.
- **Agreed for cut 1 and the O79 draft:** no new cut and no full run now. When the firm base, tree `62ee00308b54`, has a ref, the lanes lead says so; each is then cut on it once, and what proves it runs once. O79 will need a join in `QuestionEngine.jsx` with the integrator side's HOME-WITHOUT-GRADERS.
- **O79 stays HELD** until the integrator answers on `MultiAnswerGrader.jsx:214`; line 404 and the one value have its OK. The owner's yes to the words is still needed too.
- Nothing of mine is running.

## 2026-12-24, 14:50 UTC: STOPPED by the owner's rules; this lane keeps cut 1 and the O79 draft, and nothing else

The owner's direction and the integrator's rules are on `claude/district-platform-phase2` (`docs/handoffs/priority-list.md`). The lanes lead's order to this lane: keep only what serves lost work.

**Kept, both for lost work:**
- **Cut 1, alone form** `03523d4dd182…` on `8397800f19fe`, tree `828f35e372a4`: a student's saved Recovery answers are turned in when time ends. With audit one; its words wait for the owner (O78).
- **The O79 draft** `20ab1f32800f…` on `8397800f19fe`, tree `32b81d003c33`: a right answer lost by following the heading. Line 1b of the priority list. The list says "O79 claim: OK" for `MultiAnswerGrader.jsx` line 404 and the one value in `QuestionEngine.jsx`, and to cut on the firm base. The note inside the patch still says that word is not given; it is mended when the patch is cut on the firm base. `MultiAnswerGrader.jsx:214`, which names the value, is one line more than the list says: the lanes lead agrees and names all three places in the request to the integrator, whose answer on that line is not in yet. With audit one; its words wait for the owner.

**Stopped, and where each stood:**

| Work | Where it stood | On the new or the old teacher view |
|---|---|---|
| Cut 10 `4fbb7bbac433…` | its 69 commands on `8397800f19fe` (tree `a5f3b0adf1ce`) stopped at 14:49 UTC: 2 done, both exit 0 (`test:challenge-finish`, platform part 4 of 4); parts 1 to 3 had no result. Before that: 12 of 12 browser jobs; audit one says take when the commands are in and on the owner's yes | **Both:** the lesson's panel opens in both |
| Cuts 2, 4, 5 `fa8d4672eeb8…`, `bab98b18fb02…`, `8eb244cd166e…` | audited; 5 of 5 browser jobs on `45f9341d7e24`; in the older stack's 69 commands on `df50a21a8c9c`, exit 0 | **Both:** in the new view, Grades still opens this same screen. The new Class grid is a screen of its own and is not changed |
| Cut 6 `46bdaa854053…` | waits for the 85% answer | A student's page |
| 7, 8, 8B, 9, 11 | held; no run | Both, by the code. Polish fixes has patches for the same two rows as 7 and 9 |
| Cut 3 | withdrawn | |
| The stack without cut 6, `d8c7c807de36` | its browser jobs and commands never started | |

- **Nothing of mine is running.** No new cut before the firm base (main after polish set A, tree `62ee00308b54`). Main is `0949942742b6`; I have not tried my patches on it.
- **Checked for the same faults:** the polish walk pages and the files of 21 open pull requests. None does what cut 1 or O79 does. #962 changes `QuestionEngine.jsx` and `SectionRecoveryRunner.jsx` too, for scratchpad drawings, so both of mine must be tried after it.

## 2026-12-24, 14:49 UTC: the review heading, a HELD draft that nobody may land yet

`slice-patches/held/HELD-NEEDS-THE-INTEGRATORS-WORD-recovery-review-heading-ON-8397800f1.patch`, sha256 `20ab1f32800f4dfa47c5e2ab5cd1fd49a8f96d887fedcdcb0236e1df6e69a8c9`, base `8397800f19fe`, tree `32b81d003c33`. It stands on none of my other patches.

- **It waits for two things:** the integrator's written word for `src/MultiAnswerGrader.jsx` and `src/QuestionEngine.jsx`, and the owner's yes to O79.
- **What it does.** In a Recovery turned in as a whole, "Review all parts, then submit" becomes "Review all parts, then save your answer", on the screen and for a screen reader. An exit ticket, a Test and practice say what they said.
- **What it touches in the two files:** the heading (`MultiAnswerGrader.jsx:404`, with a comment above it), the value handed over (`QuestionEngine.jsx:2969`), and `MultiAnswerGrader.jsx:214`, the list of what the component is given, where the new value must be named. No marking line.
- **Tests.** `recoveryReviewHeading.test.mjs`: red with the heading as on main, with the value not handed over, and with a Test getting it too. Every platform test that names `MultiAnswerGrader`, its marking function or the Recovery page, with the ledger's own: 115 files, 1,507 of 1,507. Ledger exit 0.
- **On a screen,** rig `ea9fbd901`, 1366 and 390: the new heading above "Save answer", no page errors. The warning is as before. Pictures: `review-then-submit/held-draft-1366.jpg`, `…-390.jpg`.
- **First load:** no file's content changes; 0 bytes uncompressed on all three pages.
- **Not done:** the full list, CI's browser jobs.
- The secure Test's same heading over "Save answer" is a row in Polish notes.

## 2026-12-24, 14:28 UTC: where else "Review all parts, then submit" stands above "Save answer"; the draft is STOPPED for a file

From the code on main `8397800f19fe`; only the Recovery was reproduced on a screen. **#954 renamed the button in one place only: the Recovery** (`src/components/student/SectionRecoveryRunner.jsx:920`).

| Place | Heading | Button | Can the answer on the screen be lost as in the Recovery? |
|---|---|---|---|
| **Recovery, turned in as a whole** | `src/MultiAnswerGrader.jsx:404` | "Save answer" since #954 | **Yes, reproduced** |
| Recovery Practice | "Review all parts": right or wrong is shown at once, so no "then submit" | "Submit — …" | No |
| Ordinary lesson, Warm-Up, Exit ticket, Quiz | The same line; "then submit" only where right or wrong is withheld | "Submit — your only try" and the like (`src/QuestionEngine.jsx:3159`); the page gives it no other name (`src/app/student/assignmentWorkspaceView.jsx:1454`) | No. The words match, and a search finds no second Submit for the whole section |
| Secure Test, an answer in a tool | The same line | "Save answer" (`src/components/question/RichQuestionRuntime.jsx:705`), **from before #954** | No. The Test saves as the student types, before every move and before its own Submit (`src/components/assessment/SecureExamContainer.jsx:505` and `:1029`). The words still do not match |
| Secure Test, typed fields | `src/components/question/RichQuestionRuntime.jsx:324` | None; Previous and Next move on | No, for the same reason |
| Secure practice exam, an answer in a tool | `src/MultiAnswerGrader.jsx:404` | "Record answer" (`RichQuestionRuntime.jsx:705`) | Not looked into further: the button records the answer |

**Stopped before cutting.** The heading is in `src/MultiAnswerGrader.jsx`, which also marks answers (it calls `gradeMultiAnswerResponse`), so I read it as grading code, which I may not touch without the lanes lead's written word for the file. The change would be the heading at line 404, and one value handed to it at `src/QuestionEngine.jsx:2969`, the name of the button. No marking line changes. `SectionRecoveryRunner.jsx` alone cannot do it.

## 2026-12-24, 14:27 UTC: cut 1's wording table; "Review all parts, then submit" can cost a student a right answer on main; cut 3 WITHDRAWN

**CUT 3 IS WITHDRAWN, every form of it** (the lanes lead: the owner's words under Q455, "No assignment open", win). All four files are in `slice-patches/withdrawn/`. Anything below that calls cut 3 held or ready is out of date.

### Cut 1's words, each with today's beside it

None has the owner's yes. Pictures are under `recovery-turn-in-build/pictures/`.

| # | Who reads it, and where | Today, on main | With cut 1 | Picture |
|---|---|---|---|---|
| 1 | Student, while working on a Recovery, on the row of "Question 1 of 3" | Nothing on this page. The card before it says "Open until Mon, Dec 21, 11:59 PM" | "Closes Mon, Dec 21, 11:59 PM. When time ends, your saved answers are turned in. A question you leave blank earns no credit." | `cut-1-words/1-closing-line-1366.jpg`, `…-390.jpg` |
| 2 | The same place, for a Recovery started before the release | Nothing on this page | "Closes Mon, Dec 21, 11:59 PM. Submit before then. Saved answers are not turned in for you." | `cut-1-words/2-closing-line-started-before-release-1366.jpg`, `…-390.jpg` |
| 3 | Student, page open as time ends, an answer saved; first five minutes | The questions stay. Submit answers: "The final submission date has passed, so this Recovery can no longer be submitted. Your original score stands." | "Time is up. Your saved answers are being turned in. Your result will show here in a few minutes." | `cut-1-words/3-time-up-answers-saved-1366.jpg`, `…-390.jpg` |
| 4 | The same, no answer saved to the account | As 3 | "Time is up. No answer was saved to your account in time, so your original score stands." | `cut-1-words/4-time-up-nothing-saved-1366.jpg`, `…-390.jpg` |
| 5 | The same as 3, after five minutes with no result | As 3 | "Time is up. No result has reached this page yet. Your original score stands for now." | `recovery-no-result-yet-after-laptop-opens.jpg` (earlier form, same words) |
| 6 | Student, the result of a Recovery turned in this way | Cannot happen today | "Time ended, so your saved answers were turned in." | `recovery-result-after-laptop-opens.jpg` (earlier form, same words) |
| 7 | Teacher, Grades, Details, the student's Recovery, first five minutes after time ends | "Closed — not submitted by the final submission date (original stands)" | "Time ended — any saved answers are being turned in" | none |
| 8 | Teacher, the same place, once turned in | Cannot happen today | "Completed — saved answers turned in when time ended" | `recovery-teacher-after-laptop-scrolled.jpg` (earlier form, same words) |
| 9 | Nobody on a screen, by a search of the code: kept in the Recovery's stored history | Nothing | "Time ended, so the saved answers were turned in." | none |

### On main alone: "Review all parts, then submit"

Main `8397800f19fe`, a made-up student, demo-school test page with the shared grading code, rig `ea9fbd901`, 1366 x 768 and 390 x 844, the same at both. The student has answered every part of a question and has not pressed "Save answer". The page says "Review all parts, then submit"; the question's button says "Save answer"; the one button that says Submit is the Recovery's own.

| Pressed the Recovery's Submit | The warning | What is handed in after "Submit anyway" |
|---|---|---|
| on question 3, right answers on the screen, 1 and 2 saved | "Submit Exit ticket Recovery? 1 question has no saved answer and will count as incorrect." [Keep working] [Submit anyway] | Questions 1 and 2. **Question 3 is stored as unanswered, 0.** Recovery 70%, final 70%; with it saved, all three were right |
| on question 2, right answers on the screen, 1 saved | the same, "2 questions have…" | Question 1 only. Recovery 40%, final 40% |

- The Recovery is then complete: "Nice work finishing your Recovery." The student cannot reopen it from that page.
- The warning does not say which question, or that the answer on the screen is the one not saved.
- Before #954 the question's own button said "Submit — your only try", so the heading matched it.
- Pictures: `review-then-submit/reviewed-1366.jpg`, `warning-1366.jpg`, `result-1366.jpg`, and the same at 390. Script: `recovery-turn-in-build/review-then-submit-check.mjs`. **No patch.**

## 2026-12-24, 14:11 UTC: cut 6 WAITS for the owner's answer on the 85%

The lanes lead's rule: if cut 6 shows a student or a teacher the 85% anywhere main does not, it waits for that answer. **It does, for a student.**

- **Student, main `8397800f19fe`:** nothing says the limit; a Warm-Up Recovery above it reads "Final 85%" with no reason. Cut 6 adds "A Recovery counts up to 85%." on the results card and on the page that finishes a Recovery.
- **Teacher, main:** already reads "Recovery (counts up to 85%)" in a student's Details (`src/platform/recovery/teacherRecoveryAudit.js:304`). The 85 is main's rule (`functions/shared/recoveryPolicy.mjs:71`).
- If a lesson sets another limit, cut 6 shows that number.
- Cut 6's records (`46bdaa854053…`) already say this; no new form. **While it waits, cut 1 goes in its alone form,** `03523d4dd182…`, tree `828f35e372a4`.
- **The landing stack to test is now without cut 6:** cut 1 alone, joined 10, 2, 4, 5, test-only on `8397800f19fe`: trees `828f35e372a4`, `6728a1afc380`, `6dcf76fe8248`, `26c382b3aa7c`, `a55e75dac038`, `d8c7c807de36`; each applies, ledger 0. The two Recovery browser jobs and the 69 commands run on `d8c7c807de36` after cut 10's list, not on `c4fe0cac5807`.

## 2026-12-24, 14:10 UTC: cut 6's reasons mended, every reason checked, and Submit fully in sight on question 2; new forms of cuts 6 and 1

**Do not use:** cut 6 `a0b08da703c6`; cut 1 `8317b19339c6` and `f616f1806062`. All are in `held/older-form/`. On `8397800f19fe`, for audit one:

| Patch, under `slice-patches/` | sha256 | Tree |
|---|---|---|
| Cut 6, records only: `cut-6-recovery-limit-said-ON-8397800f1.patch` | `46bdaa854053655e6caba96fe03b2c9a3e46cf074168ff60aca3d229cd518e98` | `06e9f5621eb6` |
| Cut 1 on cut 6: `held/ONE-PULL-REQUEST-cut-1-with-1C-and-1D-ON-TOP-OF-CUT-6-ON-8397800f1-SECOND.patch` | `b66ead174bd013f47ae50160e693ed235cd52c8f18521435991c908d07198aa8` | `713252b1b35b` |
| Cut 1 alone: `held/ONE-PULL-REQUEST-cut-1-with-1C-and-1D-ON-8397800f1-SECOND.patch` | `03523d4dd1820772912c11dc8e25a4d0a98f466c3cae053b8264e83251a37a20` | `828f35e372a4` |

- **Everything stacked on the new cut 6 applies,** ledger 0 and order 0 at each step: joined 10, 2, 4, 5 and the test-only patch, same sha256. New landing stack `c4fe0cac5807`; nearest tests 2,042 of 2,042.
- **Reasons that name the owner or a decision: 71 ledger rows, and 20 lines of notes, in all my patches, read against the decisions page (24 December, to Q485).** Eight rows and three note lines said too much; all are mended:
  - Cut 6, three rows: Q347 covers "A Recovery counts up to 90%." only. They now say so, and that the 85% waits.
  - Cut 1, two rows named Q196 for marking which questions ran out of tries (1C). No decision names that. They now say it is this lane's own.
  - Cut 1, one row said only 1D's sentence needs a yes. None of cut 1's words has one: Q196 covers showing the closing time, and Q205 leaves "the wording table" to come with pictures.
  - Cut 1, two rows add a sentence to the Recovery's history and did not say that it needs a yes.
  - Cut 1's notes: "words the owner approved with cut 1" (nothing records that), Q205's "the wording is approved from pictures", and Q196 in quotation marks but not as the page has it.
- **The pixels are won back, no word changed.** The closing line's own two lines stand closer together. Same script and rig, main alone on `8397800f19fe`, an answer saved, page not scrolled, Submit's lower edge inside a 1366 x 768 screen:

| | main alone | last form | new form |
|---|---|---|---|
| Question 1 | 41 px | 15 px | 26 px |
| Question 2 | 20 px | **6 px below the screen** (audit one) | **5 px inside** |
| A Recovery started before the release, 1 and 2 | 41, 20 px | 41 px, not measured | 41, 20 px |

- On a phone it adds 59 px to main's 434 (was 74). Taking the spacing out turns the test red.
- **Seen on the way, main's own:** on a question with parts, just above "Save answer", the page says "Review all parts, then submit". A row in Polish notes; picture `submit-or-save/question-2-saved-1366-main-alone.jpg`.
- **Cut 3 meets a newer decision.** Q455 (24 December, 07:12 UTC) approves tiles that read "No assignment open" on teacher Home the morning after a lesson. Cut 3 changes those words to "No lesson open". It stays held; raised with the lanes lead.

**Results.** Gradebook cuts 2, 4 and 5 on `45f9341d7e24`, tree `5e3a8d5c2e91`, rig `ea9fbd901`: 5 jobs asked for, 5 ran, 5 pass, #928's `accessibilityFixes` among them. The stack with cut 1's last form on `8397800f19fe`, `03ffcb2ead6a`: 2 asked for, 2 ran, 2 pass. No alarm in either.

**Runs, on `8397800f19fe`:** cut 10's 69 commands; then the new stack's two Recovery browser jobs and its 69 commands.

## 2026-12-24, 13:58 UTC: audit one CONFIRMS cut 1's new forms on `8397800f19fe`

- **Cut 1** on cut 6 (`8317b19339c6`, `b43af74ef510`) and alone (`f616f1806062`, `2402d9e13ef2`): CONFIRMED. At 200% text nothing overlaps or runs off the side; with every try used the two lines share the row on a laptop and stack on a phone; with no closing date the count stands where main has it, at six sizes. On the emulator, both forms: persistence, turn-in, cross-device drafts, platform failure, misconception evidence, the two late-pass suites, and district-jobs 15 of 15. #988 touches none of the functions cut 1 changes.
- **A correction to my measure.** "15 px inside" is question 1. On question 2, saved, Submit ends 6 px below a 768 px window (main: 20 px inside). Most of the button shows, and it can be read and pressed. The closing line costs 26 px, where the box cost 97. My note in the patch gives question 1's figure only; at the next cut it will say so.
- **Cut 6, the ledger's reason.** Its three rows name Q347 for the limit sentence with "the number of that Recovery's own limit". Q347 covers "A Recovery counts up to 90%."; the Warm-Up's 85% is still being asked. The patch stays as it is, by the lanes lead's ruling, and the rows are mended when the answer comes. No code changes.

## 2026-12-24, 13:20 UTC: no browser result of mine came from an empty run

The rig's `ci.mjs --only` exits 0 when a name matches no job. I read the logs of every browser result I have reported: **5 of 5, 4 of 4, 12 of 12, 12 of 12, and the earlier 21, 32, 48 and 1, each ran the number of jobs asked for.** From here each result gives that number. The two sets now running and next match 5 and 2 jobs. The phone's hidden Submit is a row in Polish notes, as the lanes lead asked: no draft, no question.

## 2026-12-24, 13:20 UTC: main is now `8397800f19fe`: only cut 1 needed a new cut, for one ledger record

`8397800f19fea62024cdef9401ab31f10c8258f4` (#988). Its CI run 51591620183 had just started when the lanes lead wrote: **not known green**. None of my patches is on it.

| Patch | On `8397800f19fe` | Tree |
|---|---|---|
| Cut 6 `a0b08da703c6…` | applies, same sha256 | `1929903fb966` |
| **Cut 1 joined, on cut 6** | **new cut** `held/ONE-PULL-REQUEST-cut-1-with-1C-and-1D-ON-TOP-OF-CUT-6-ON-8397800f1.patch`, `8317b19339c6f33edc019e8819c53310e6c68a3215bfae262bfb2069948344bb` | `b43af74ef510` |
| **Cut 1 joined, alone** | **new cut** `held/ONE-PULL-REQUEST-cut-1-with-1C-and-1D-ON-8397800f1.patch`, `f616f18060627001e7c0c0fae2b3fba557f88252c47b12ee7815322f9ceb95c5` | `2402d9e13ef2` |
| Cut 10 joined `4fbb7bbac433…` | applies, same sha256 | `a5f3b0adf1ce` |
| Cuts 2, 4, 5 `fa8d4672eeb8…`, `bab98b18fb02…`, `8eb244cd166e…` | apply, same sha256 | `29b395afd787`, `323b8b258c2a`, `b48831311fae` |
| Cut 3 (held) `f73cef5feeb6…` | applies, same sha256 | `9f95cdfd11bd` |
| 7, 8, 8B (held) | apply, same sha256 | `df7a8c48a104`, `cc32f804ed25`, `09702700ea02` |
| 9 (held) | applies, same sha256 | `c90d7296b8bf` |
| 11 (held) | needs a new cut, as before | |

Each: ledger on its parent exit 0, ledger-order test exit 0.

- **Cut 1** carries the closing line on the question-count row, as in the entry below. Every word it adds or takes out in the code and tests is the same as in `3813f41ba099` and `701223cb0113`, which it replaces. The record is main's `gradingFunctions.js` rows with mine on top.
- **Files #988 also changed:** `functions/gradingFunctions.js` and `tests/integration/districtJobs/offPathShapes.mjs`, both only in cut 1. #988 changes the teacher's override, the late-answer list, grade transfer and the TEAMS copy there; cut 1 changes none of those functions. `test:district-jobs:emulator`, which reads the second file, runs with the full list.
- **Tests on the landing stack, `03ffcb2ead6a`:** nearest tests with every platform test #988 changed: 2,454 of 2,454.
- **Runs.** The five gradebook browser jobs go on, on `45f9341d7e24`. Not started, so now on `8397800f19fe`, in this order: two Recovery browser journeys on the stack, the stack's 69 commands (cut 1 touches a file #988 changed), cut 10's 69 commands. Cut 10 touches none of #988's files; its list is owed on this form, not run again because main moved.

## 2026-12-24, 13:07 UTC: on a laptop the hidden Submit was cut 1's doing; cut 1 has a new form that cures it, with no word changed

**The lanes lead asked for the same measure on main alone.** After one saved answer, page not scrolled, the bottom edge of the page's Submit button against the bottom of the window:

| | main alone | cut 1, closing line in a box | cut 1, new form |
|---|---|---|---|
| 1366 x 768 | **in sight, 41 px to spare** | **out of sight, 56 px below** | **in sight, 15 px to spare** |
| 1366 x 768, a Recovery started before the release | in sight, 41 px to spare | out of sight, 56 px below | in sight, 41 px to spare |
| 390 x 844 | out of sight, 434 px below | 571 px below | 508 px below |

- **Laptop: cut 1 made it worse, so cut 1 cures it.** The closing line is now plain text on the row of "Question 1 of 3", not a box above the question. Same words. No question for the owner on this.
- **Phone: main alone hides Submit too.** There, not scrolled, neither button is in sight, so no student reads "submit" with only "Save answer" to press. Cut 1 still adds 74 px on a phone, down from 137.
- **How measured:** main `45f9341d7e24` alone; the stack `48ac7418e649` (box); the stack `0838734de9d3` (new form). Same script, page, rig `ea9fbd901` (each start proved), Chromium and CI's fonts; the script scrolled to the top and took focus away. Side by side: `recovery-turn-in-build/pictures/submit-or-save/side-by-side-one-saved-1366.jpg` and `…-390.jpg`.
- **15 px is not much.** A longer date, larger text or a taller question can still push Submit below the screen, as a taller question can on main. This was question 1, one number to type.

**New forms of cut 1, for audit one. Do not take the box forms** (`0ef3899af7b6`, `d60b9be7723c`, now in `held/older-form/`):

| Form | sha256 | Tree |
|---|---|---|
| on cut 6: `held/ONE-PULL-REQUEST-cut-1-with-1C-and-1D-ON-TOP-OF-CUT-6-ON-45f9341d7-CLOSING-LINE-ON-THE-COUNT-ROW.patch` | `3813f41ba099ce3dcb7bea6780cadc1d2284af5c3f4341340afc339fc8ddf4f3` | `7deca7c700c3` |
| alone: `held/ONE-PULL-REQUEST-cut-1-with-1C-and-1D-ON-45f9341d7-CLOSING-LINE-ON-THE-COUNT-ROW.patch` | `701223cb01139d82450cdb712e20302c1804d61ccba7ab063fab9524cf26bdab` | `b9d8b436ea41` |

- **What differs from the box forms:** one place in `SectionRecoveryRunner.jsx`, its one ledger row, a note, and a check in `sectionRecoveryTurnIn.test.mjs`. With no closing date the question count stands in the middle as on main (by the code; not looked at). Nothing under `functions/`.
- **Checks:** ledger 0 and order 0 on both; two breaks (the box back; the row undone) each turn the new check red. Landing stack `0838734de9d3`, nearest tests and #954's: 2,361 of 2,361.
- **Not done:** the full list and browser journeys on it, 200% text.

**Runs, all on `45f9341d7e24`:** I stopped the last run just after its start to measure, and began again: five gradebook browser jobs, two Recovery journeys on the new stack, cut 10's 69 commands, the new stack's 69 commands.

## 2026-12-24, 12:49 UTC: yes, a student can read "submit" with only "Save answer" in sight; cut 10 passes its 12 browser jobs

**The lanes lead asked:** in a Recovery with #954 in, is there a place where a student reads "Submit" and the only button in sight says "Save answer"? **Yes, one: a laptop, after an answer is saved, at the top of the page.**

| Width | When | Words in sight | Buttons in sight |
|---|---|---|---|
| 1366 x 768 | question open, nothing saved, not scrolled | "Save each answer, then submit when you are done." and the closing sentence | "Save answer" and "Submit Exit ticket Recovery (0/3 saved)" |
| **1366 x 768** | **an answer saved, not scrolled** | **the same, and "Answer saved to your MathMaster account — you can change it until you submit."** | **"Save answer" only** |
| 1366 x 768 | the same, scrolled 96 px to the end | the closing sentence and "…until you submit." | both |
| 390 x 844 | any time, not scrolled | the same sentences | neither |
| 390 x 844 | an answer saved, scrolled 506 px | none that says submit | "Save answer" only |
| 390 x 844 | scrolled to the end (588 to 611 px) | none that says submit | both |

- **Whose words.** "Then submit when you are done" and "until you submit" are main's, and are there with or without cut 1. Cut 1's "Submit before then. Saved answers are not turned in for you." is there only for a Recovery started before cut 1 is released, and meets the same gap. A Recovery started later says "When time ends, your saved answers are turned in.", so there the saved answers still count if the button is missed.
- **Why it opens.** The line "Answer saved…" pushes the page's last button below the edge. Cut 1's closing box takes room above it too; whether main alone has the gap was not measured.
- **What a student who presses Submit early sees:** "Submit Exit ticket Recovery? 3 questions have no saved answer and will count as incorrect." with "Keep working" and "Submit anyway".
- **How it was measured.** Demo-school test page, stand-in database, landing stack `48ac7418e649` on `45f9341d7e24`, rig `ea9fbd901`, alarm and rig proved first; Chromium, CI's fonts, no page errors. Nothing focused; the script scrolled to the top, then down 60% of the window at a time, and at each stop listed the text and buttons not covered or outside the window. In this container's own fonts the older kind just fits at 1366, so it is a matter of a few pixels. Not measured: 200% text, other browsers, Work View, a second question.
- **No patch.** The words, or a Submit that stays in sight, are the owner's to choose. Pictures: `recovery-turn-in-build/pictures/submit-or-save/`; script: `recovery-turn-in-build/submit-or-save-check.mjs`.

**Cut 10, new form, on `96734c77e0d3`, tree `4146a2898726`, rig `ea9fbd901`: 12 of 12 browser jobs pass,** no alarm. Its 69 commands on `45f9341d7e24` are still to run.

**Audit one on `45f9341d7e24`:** cut 6 (`a0b08da703c6`) and both joined forms of cut 1 (`0ef3899af7b6`, `d60b9be7723c`) CONFIRMED. It saw cut 1's new sentence with "Save answer" at 1366 and 390 and found they agree. Cut 3 (`f73cef5feeb6`) stays on hold: `newTeacherView.test.mjs` is red with it, as known.

**Runs.** The two-hour limit stopped the last one; nothing was lost. Now, on `45f9341d7e24`: the five gradebook browser jobs for cuts 2, 4 and 5, cut 10's 69 commands, then the landing stack's.

## 2026-12-24, 11:26 UTC: main is now `45f9341d7e24`: cuts 6, 1 and 3 needed a new cut, for the ledger only

`45f9341d7e242a6bf29a254cc9389d5b92122ceb` (#954). **It is green:** CI run 51573339698, first attempt, 102 passed, 0 failed, 3 skipped, read by the lanes lead at 11:56 UTC. None of my patches is on it.

| Patch | On `45f9341d7e24` | Tree |
|---|---|---|
| **Cut 6** | **new cut** `cut-6-recovery-limit-said-ON-45f9341d7.patch`, `a0b08da703c630d1909fbe23ae8e1c57320d8a44d7fe6bcb44332dfd4148c5f6` | `df74b793beec` |
| **Cut 1 joined, on cut 6** | **new cut** `held/ONE-PULL-REQUEST-cut-1-with-1C-and-1D-ON-TOP-OF-CUT-6-ON-45f9341d7.patch`, `0ef3899af7b6ef39109bdfbdc890bc3da013635a84dc0c39d3f0ae0bb53c2bcc` | `43647ee65462` |
| **Cut 1 joined, alone** | **new cut** `held/ONE-PULL-REQUEST-cut-1-with-1C-and-1D-ON-45f9341d7.patch`, `d60b9be7723ca897f2ae3f2b44872e195a24841cc815586cb959e1d67b105544` | `4fa5f493b3b1` |
| **Cut 3 (held)** | **new cut** `cut-3-WORDING-B-no-lesson-open-ON-45f9341d7.patch`, `f73cef5feeb64943ff044a43642beb048fa582516d9a08cc509a8942d9380a65` | `9c318c23ba2c` |
| Cut 10 joined `4fbb7bbac433…` | applies, same sha256 | `71205d27793d` |
| Cuts 2, 4, 5 `fa8d4672eeb8…`, `bab98b18fb02…`, `8eb244cd166e…` | apply, same sha256 | `c76c0dc1b49f`, `603eaf7964b3`, `5e3a8d5c2e91` |
| 7, 8, 8B (held) | apply, same sha256 | `d2d0cc2598b9`, `0eaf9f0bc317`, `0e3dacf5dda2` |
| 9 (held) | applies, same sha256 | `586faa301db6` |
| 11 (held) | needs a new cut, as before | |

Each: ledger on its parent exit 0, ledger-order test exit 0. The new cuts go back to audit one. Older forms are in `held/older-form/`.

- **Why.** #954 gives `SectionRecoveryRunner.jsx` its first ledger record, where my patches made one, and adds a row to `LiveClassMonitor.jsx`'s. **The code of my patches applied as it was.** The records are main's with my rows added; no row of main's is dropped or changed.
- **Files #954 also changed:** `SectionRecoveryRunner.jsx` (cuts 6 and 1) and `LiveClassMonitor.jsx` (cut 3).
- **Read together:** in a Recovery turned in as a whole, main's button on each question now says "Save answer". Cut 1's "Submit before then." means the button for the whole Recovery, which still says Submit, so the two agree. Read, not looked at on a screen.
- **Tests on the landing stack, `48ac7418e649`:** nearest tests with every platform test #954 changed, 219 files: 2,361 of 2,361.
- **Cut 6 alone on `96734c77e0d3`, tree `e81bc9def0be`, rig `ea9fbd901`: 4 of 4 browser jobs pass,** no alarm in any log. That is its older form, with the same code.
- **Runs.** Cut 10's 12 browser jobs go on, on `96734c77e0d3`. Not started, so now on `45f9341d7e24`: the five gradebook jobs for cuts 2, 4 and 5; cut 10's 69 commands; the landing stack's 69 commands.

## 2026-12-24, 10:48 UTC: the landing stack passes its whole list on `df50a21a8c9c`; audit one CONFIRMS cuts 2, 4 and 5 on `96734c77e0d3`

- **Landing stack** (cut 6, joined 1 on 6, joined 10 new form, 2, 4, 5, the test-only patch) on `df50a21a8c9c`, tree `25a5a62e8dc2`: **69 of 69 commands exit 0.** Platform 22,948 tests, 22,946 pass, 0 fail, 2 skipped; tools 2,035; the emulator commands 1,904, 0 fail. No red, no re-run. This is cuts 2, 4 and 5 in their older form, with the same words; it is not a run of any one cut alone.
- **First load, that stack against `df50a21a8c9c`:** nothing added. Sign-in 431,862 to 431,823 bytes, student Home 2,170,769 to 2,170,701, teacher Home 2,519,832 to 2,519,733, uncompressed; smaller compressed too.
- **Audit one: cuts 2, 4 and 5 CONFIRMED** (`fa8d4672eeb8`, `bab98b18fb02`, `8eb244cd166e`): three pull requests in that order; 5 does not go without 2 and 4. It rendered the filter with #928's sentence: "Showing 3 students: not finished." on a closed lesson, "in progress" on an open one. 177 of 177 nearest tests; no browser.
- **Cut 6 alone on `96734c77e0d3`, tree `e81bc9def0be`, rig `ea9fbd901`, alarm proved first:** `teacher-case-review` passes, and **`teams-family-emails` passes**, so my one student red was the old rig's. `teacher` and `pass3-student-journeys` were cut off by the two-hour limit and run again now.
- **Next in the same run, `96734c77e0d3`:** cut 10's 12 browser jobs; for cuts 2, 4 and 5 (tree `25892b56a018`) the five that open the gradebook, #928's `accessibilityFixes` among them; then cut 10's 69 commands.

## 2026-12-24, 10:13 UTC: the empty-list trap is closed in my scripts

The lanes lead's rule: `node --test` with an empty list runs every test file, emulator suites included. **None of my runs did this.** The two lists I build by command held files in every run I still keep (15 and 42 emulator tests ran, not all). Three things could have, and are changed:

- **The nearest tests** now run only through a script that stops if the list is empty, a name is not a file, or a name is not a platform test. I tried all three: each stopped, exit 97, with nothing run.
- **The emulator list** in my full run is now built from five named files, and stops if fewer than three are there.
- **My older scripts** now stop at their first line.
- The run under way on `df50a21a8c9c` keeps its old script to the end: its list had files, and that step is done.

## 2026-12-24, 09:52 UTC: main is now `96734c77e0d3`: only the three gradebook patches (2, 4, 5) needed a new cut

`96734c77e0d321606b80371dcf2bb1457fea74e2` (#928, accessibility group 1). **It is green:** CI run 51557320966, first attempt, 102 passed, 0 failed, 3 skipped, read by the lanes lead at 10:39 UTC. None of my patches is on it.

| Patch | On `96734c77e0d3` | Tree |
|---|---|---|
| Cut 6 `62f8c7911c29…` | applies, same sha256 | `e81bc9def0be` |
| Cut 1 joined, alone `5be23b5430dd…` | applies, same sha256 | `b6cfad7e9455` |
| Cut 1 joined, on cut 6 `0fa03fec1f3b…` | applies, same sha256 | `4bae57bf03f0` |
| Cut 10 joined, new form `4fbb7bbac433…` | applies, same sha256 | `4146a2898726` |
| Cut 3 (held) `21375ce07af6…` | applies, same sha256 | `f52fb39de8c2` |
| 7, 8, 8B (held) | apply, same sha256 | `5c946d6b7b36`, `2a962e2b07ae`, `b33df0b9515b` |
| 9 (held) | applies, same sha256 | `98aa53a90e69` |
| **Cut 2** | **new cut** `cut-2-gradebook-recovery-rows-ON-96734c77e.patch`, `fa8d4672eeb8cf130fcf067b9e032715369df15868f27b25a6d37f88b309be83` | `ba012a401c26` |
| **Cut 4, on cut 2** | **new cut** `cut-4-gradebook-after-final-deadline-ON-TOP-OF-CUT-2-ON-96734c77e.patch`, `bab98b18fb02274f1b13935ce6d6d0fe7d542cbe41dae5f94677c1e76d0e3497` | `f16b8e6fe6bc` |
| **Cut 5 (held), on cut 4** | **new cut** `held/cut-5-HELD-gradebook-part-headings-ON-96734c77e.patch`, `8eb244cd166e61f3bcd43f9c5feea40c8e7c26cb6283afff3711fefa70adc95f` | `25892b56a018` |
| 11 (held) | needs a new cut, as before | |

Each: ledger on its parent exit 0, ledger-order test exit 0. The landing stack: `e1f9395f70a7`.

- **Why 2, 4 and 5 clashed.** #928 changes the same long lines of `gradebookTabView.jsx`, two lines of `GradebookAssignmentBar.jsx`, and both files' ledger records. **Every word my cuts add or take out under `src/` is the same as before,** compared word by word. The records are main's with my rows on top; all of main's rows remain. The older forms are in `held/older-form/`. **They go back to audit one.**
- **Where they meet on the screen.** #928 tells a screen reader which filter was pressed, in the filter's own words. With cut 4, on a closed lesson, by the code it says "Showing 3 students: not finished." where main says "in progress". Not listened to.
- **Tests on the landing stack, `e1f9395f70a7`:** nearest tests, #928's changed `appShellSplit` test and cuts 2 and 4's own: 2,039 of 2,039.
- **Owed for 2, 4 and 5:** #928's own browser check, `accessibilityFixes`, which opens this gradebook.
- **Runs.** The landing stack's list on `df50a21a8c9c` (tree `25a5a62e8dc2`) goes on: 34 commands in, all exit 0. Not started, so now on `96734c77e0d3`: cut 6's 4 browser jobs, then cut 10's 69 commands and 12 browser jobs. Rig `ea9fbd901`.

## 2026-12-24, 09:38 UTC: audit one reads the new cut 10 right

**Audit one on `4fbb7bbac433…`, tree `a790eb6b6fa4`: "READ RIGHT. TAKE when its commands and 12 browser jobs are in on this form, and on the owner's yes."** My script there: 8 of 8. Its own, in the present and the new teacher view: a 95-second drop, a 3-second blip and coming back, all right; a second tab too, in the present view only. **First load: 0 bytes,** all three of its measurements.

- **A gap that stays:** if the server stops answering while the connection stays open, the browser is never told, and after 80 s the panel says "0 working now, 9 not signed in". By reading, main does the same, so it does not hold the cut. My note says the numbers go "if the connection drops"; at the next cut it will say "if the browser learns that the connection dropped".
- **A hole in the tests, for the next cut:** taking out `presence.cancel()` when the panel closes turns no test red.
- **The patch is not changed for either.** Its 69 commands and 12 browser jobs are still mine to run.

## 2026-12-24, 08:48 UTC: the saved-copy check found two false counts in cut 10; both are fixed in a new joined form

**New form: `held/ONE-PULL-REQUEST-cut-10-with-10A-10B-and-10C-ON-df50a21a8.patch`**, sha256 `4fbb7bbac433b05906a15cf532181e0a5fcd2bc809ebd7570ef5bf775d72487c`, base `df50a21a8c9c`, tree `a790eb6b6fa49e269dff322949f923ab1b23362c`. The earlier joined form (`a6b26b2b2895…`) and 10A and 10B alone are in `held/older-form/`: do not take them. The new form is held for audit one and for the owner's yes. **It has no new words,** so the question already asked is unchanged. No function changes, so no function to release.

**How it was checked:** the real app on the emulators, real rules, a real browser (Chromium, 1366x768, the present teacher view), rig `ea9fbd901`, alarm and rig proved first, nothing reached. Nine made-up students; the panel opened by a click on the lesson; its words read every 30 ms. The script held back only the presence requests, by 3 or 12 seconds, to make the old copy show if it could. Script: `recovery-turn-in-build/saved-copies-check.mjs`.

| Case | Before (tree `6db7f9d6dd96`) | New form's code |
|---|---|---|
| From Assignments: saved copy says 6 working, the slow server says 2 | "Checking who is working now…", then 2 | the same |
| From Assignments: hour-old saved copy, new page, the slow server says 5 | "Checking…", then 5 | the same |
| Opened with no connection, 15 s; then it comes back | "Checking…", no number; then 4 | the same |
| **Over the class page, hour-old saved copy, the slow server says 5** | **"0 working now, 9 not signed in" until the server answers** | "Checking…", then 5 |
| **The connection drops while the panel is open, 100 s** | **4 working stands, then after 72 s "0 working now, 9 not signed in"** | "Checking…" after 1 s, no number |

- **Why.** The panel took what Home and Classes hold as an answer, and they may still hold an old copy. And it ignored word that the connection had dropped, so the last answer aged.
- **Now** only the server's answer to the panel itself counts, and a drop withdraws it. Over the class page on an ordinary connection "Checking…" stood for about 10 ms.
- **Not worse than main:** main says both false counts too, and more. But my note said this could not happen, and it could.
- **Tests:** two are new in `assignmentPanelPresence.test.mjs` and one in `classPresence.test.mjs`. **Two of my own unmerged checks said the opposite and are replaced:** that Home's numbers show at once, and that the last answer stands when the line drops. Five breaks of the code each turned the tests red. Nearest tests and the ledger's own on `a790eb6b6fa4`: 2,019 of 2,019. Ledger on its base: exit 0.
- **Not done on the new form:** its 69 commands and 12 browser jobs (the results on `6db7f9d6dd96` are the old form's), first load, and the new teacher view, which opens the same panel.

**Landing stack, cut again with the new form,** `df50a21a8c9c`, tree `25a5a62e8dc26d4c649c98d0e15f0447105650f6`; each patch applies and its ledger is exit 0. I stopped the run on `0f6d842125e3` about 17 minutes in and started this one. (My messages about this entry said 08:58; the clock said 08:48.)

## 2026-12-24, 08:15 UTC: joined cut 10 passes its whole command list; `df50a21a8c9c` is green; the rig is now `ea9fbd901`

- **Joined cut 10** (`a6b26b2b2895…`) on `60a4f37aa616`, tree `6db7f9d6dd96`: **69 of 69 commands exit 0.** Platform: 22,568 tests, 22,566 pass, 0 fail, 2 skipped. Tools: 2,031 of 2,031. The 41 emulator commands: 0 fail. `test:challenge-finish` is the re-run of 06:55; its first run hung and I stopped it. With the 12 browser jobs (old rig), its run list on this cut is complete.
- **Still not done for cut 10:** an hour-old saved copy, then offline, on a real Firestore emulator in a real browser. It also waits for the owner's yes.
- **Main `df50a21a8c9c` is green** (run 51521541943, read by the lanes lead). My results on it stand.
- **Under way:** all commands on the cuts nearest to landing (cut 6, joined 1, joined 10, 2, 4, 5 and the test-only patch), `df50a21a8c9c`, tree `0f6d842125e3`. One is in: `test:challenge-finish`, exit 0.
- **Next browser run uses rig `ea9fbd901`**, not `c37cab0f2`. I read what differs in its scripts: comments only. No run had started on `c37cab0f2`.

## 2026-12-24, 07:03 UTC: the new rig, `c37cab0f2`, is in place for the next browser run

Every browser result above this line ran on the **old rig** (`5b720c821`), with CI's fonts. From here each result names its rig. No browser job was under way when I took the new one.

**Next browser run, rig `c37cab0f2`, after the command lists now running:** cut 6 alone on `df50a21a8c9c`, tree `e1631959b3f0`: `teacher`, `teacher-case-review`, `pass3-student-journeys`, and `teams-family-emails` once, because the new rig no longer rings for answers a driver makes up itself. If it is clean, my one student red is settled; a line in `log.txt` that begins `!!! REACHED`, or anything but 0 in the last column of `commands.tsv`, now means stop and tell the lead, whatever the exit code.

## 2026-12-24, 06:55 UTC: the hung command passes on its re-run; audit one CONFIRMS both joined forms of cut 1 on `df50a21a8c9c`

- **`test:challenge-finish`, joined cut 10, `60a4f37aa616`, tree `6db7f9d6dd96`: exit 0, 710 of 710, in 458 s,** with nothing beside it. `dolExtraTimeServer.test.mjs` is among them. That was its one re-run; the reason was the hang of 05:57. The platform suite is running now.
- **Audit one confirms** `5be23b54…` (tree `825bf9c71331`) and `0fa03fec…` on cut 6 (tree `7aa3e5ed1371`): only the one ledger record differs. It reads the same as I do that a Recovery's turn-in never goes through main's late-answer path, and its two saved documents have ids of their own. On the emulator, in both orders: the turn-in, drafts, platform-failure, late-pass and persistence files, 72 pass, 0 fail each. Cuts 6, 10, 2, 4, 5, 7, 8, 8B and 9 apply there too. Its page: `claude/lane-rostering-designs` `b9223a1d1`.
- **Still mine to run:** the full emulator list on this main.

## 2026-12-24, 06:30 UTC: cut 10's run stopped by its two-hour limit and started again

Main is still `df50a21a8c9c`. The limit cut off the platform suite part way, so it has no result yet and runs again from its start. Nothing was left running. **First in the new run, with nothing beside it: the one re-run of `test:challenge-finish`** on tree `6db7f9d6dd96`. Then cut 10's other commands, then all commands on the cuts nearest to landing, `df50a21a8c9c`, tree `0f6d842125e3`.

## 2026-12-24, 06:15 UTC: which cuts meet the nine merges; one server test hung in cut 10's run

**Meets a merged change:** the joined cut 1, in `functions/gradingFunctions.js` (#945), a different function of it. Cut 6 and cut 1 change the Recovery page, which draws questions, and the merges changed tools and `MultiAnswerGrader.jsx` that a question can draw. No other cut shares a file with the merges. **Alone on `df50a21a8c9c`:** cut 6 (`e1631959b3f0`) 2,010 of 2,010 nearest tests; the joined cut 10 (`d7936e00b269`) 2,018 of 2,018.

**Cut 10's run on `60a4f37aa616`, `test:challenge-finish`: exit 1, by my own hand, not settled yet.** `tests/integration/dolExtraTimeServer.test.mjs` hung: eleven minutes with no processor time and no network connection, after several "Transaction lock timeout" lines in the emulator's log. I stopped that one process at 06:09. The other 702 of 703 pass. Cut 10 changes no file under `functions/`, and the same command passed on cut 6. **It gets its one re-run, alone, when the list ends,** because a stopped test proves nothing either way. If it hangs again I run it on main alone too.

## 2026-12-24, 06:05 UTC: main is now `df50a21a8c9c`: cut 1's two joined forms are cut again for one ledger record; cut 10 passes its 12 browser jobs

`df50a21a8c9c63e1d60e53d56339f216e6e459f3` (#945, #956 to #959, #963, #967 to #969). None of my patches is on main.

**The clash:** #945 added rows to the ledger record of `functions/gradingFunctions.js`, where cut 1 adds 19. The code merges by itself. Both files start from main's record: its 21 rows are all there, with my 19 in key order. No line of mine changed.

| Use from now on, in `slice-patches/held/` | sha256 | On | Tree | Audit one |
|---|---|---|---|---|
| `ONE-PULL-REQUEST-cut-1-with-1C-and-1D-ON-TOP-OF-CUT-6-ON-df50a21a8.patch` (if cut 6 lands first) | `0fa03fec1f3bba3550680fef17cfbd0b15231b3387aaa351277a5f87cfb9376a` | main + cut 6 (`e1631959b3f0`) | `7aa3e5ed1371` | to be read, a second form of `3e77011d…` |
| `ONE-PULL-REQUEST-cut-1-with-1C-and-1D-ON-df50a21a8.patch` (if cut 1 goes first) | `5be23b5430dd35c221ef6aadbcc2bbdf6ac688cea4857876baf6a8f7e805f05b` | main alone | `825bf9c71331` | to be read, a second form of `99496769…` |

- **Ledger 0 for both,** on their base and against main; the ledger-order test is green after each. Nearest tests with cut 6 and the first form: 2,034 of 2,034.
- **Behaviour, read and not only merged:** main now holds an answer that arrives after the close for the teacher. That is in `ingestOneSubmission`, the path of ordinary answers. A Recovery's answers, saved or turned in, do not go through it, and cut 1 calls nothing of it. The emulator suites will show it on this main.
- **Every other patch keeps its sha256.** Trees: cut 6 alone `e1631959b3f0`; joined cut 10 `d7936e00b269`; cuts 2 and 4 `6a63e4a713fc`, `a34f36325bc0`; cut 3 `9dbf859b54bb` (held); 7, 8, 8B `ec23407e3e11`, `67461b189426`, `8175f2627c69`; 9 `0477cd902c28`.
- The single files of cut 1, 1C and 1D for one at a time are not cut again: 1 may not land without 1D, and the joined files hold all three.

**Joined cut 10, `60a4f37aa616`, tree `6db7f9d6dd96`, in CI's fonts: 12 of 12 browser jobs pass,** `ci.mjs` exit 0. Its 69 commands are running there and are not stopped.

**The new-teacher lane walked 10A** (05:07 UTC; its made-up school, 1366x768, the counts read every 30 ms for 4 s after the click, from Home and from Assignments, both views): the section was absent, then came once with its final numbers, 21, 1, 1 and 8 of 30, at 247 to 341 ms. Never a false count. Not covered by it: saved copies, offline, opening from the Gradebook, a phone, 10B.

**Next, on `df50a21a8c9c`:** all commands on the cuts nearest to landing together (6, joined 1, joined 10, 2, 4, 5, the test-only patch), tree `0f6d842125e378bd7543e1a3f23516188ef5b1f2`. This takes the place of the run on `0140b71f42fd`, which had not started.

## 2026-12-24, 04:32 UTC: CUT 6 ALONE IS THROUGH ITS FULL RUN; it waits only for the owner's word on 85%

`slice-patches/cut-6-recovery-limit-said-ALONE-ON-MAIN-5083a3cd6.patch`, `62f8c7911c29150e41a03cb8c5f4f615c4c6b4257c5db7c6228e951d3fd7fed9`, on `498674247c56` (a green main), tree `71e24956ef3e5dcc8634dcdb3c7b1f593f29623a`:

- **69 commands, every one exit 0,** each code read from the command itself: the platform suite 22,552 tests, 0 fail, 2 skipped; the tools tests 2,031; the plain checks; both builds; the budget; lint; and the 41 emulator commands (rules 481, `test:challenge-finish` 710, callable boundaries 113, student deletion 48 among them). No test failed anywhere.
- **Browser, in CI's fonts: 5 of 5 jobs pass.** First load by content: 0 bytes, no file changed.
- **Audit one:** TAKE, on two conditions: the browser jobs, now in, and the owner's word.
- It changes no server function.
- **Still to do, by the rule for #965:** on `60a4f37aa616`, tree `ec4f3b870115`, the three jobs that open a student's Recovery (`teacher`, `teacher-case-review`, `pass3-student-journeys`). They follow the runs for cut 10, which have started.

## 2026-12-24, 04:15 UTC: audit one CONFIRMS the joined cut 10

`a6b26b2b…`, tree `6db7f9d6dd96`, takes the place of 10A and 10B; its TAKE stands when the browser jobs that open the page are in and the owner has said yes to the two sentences. **On a real Firestore:** on 23 December the audit ran the older hook, with its own edit, in a browser on the emulator: with saved copies "Checking…", then the true six after 0.14 s; offline with nothing kept, "Checking…". That was not my final file, so the check is still owed on it.

## 2026-12-24, 04:12 UTC: the lead rules: 10A must NOT land by itself; one patch for both is cut

**Why not by itself:** with 10A alone, one student who cannot be read takes every live count away without a word, over Home too, where main shows them. It would happen every time for a class with one student whose record names another teacher or none. They land together, after the owner's yes to the two sentences. If the owner says no to the sentences, I go back to the lead first.

| To land | sha256 | On | Tree | Ran |
|---|---|---|---|---|
| `slice-patches/held/ONE-PULL-REQUEST-cut-10A-with-10B-ON-60a4f37aa.patch` | `a6b26b2b289504ff0236c0eebe24e3dd1dc55c2dee34b73cc8cb976f9c733268` | main `60a4f37aa616` alone | `6db7f9d6dd96a520ac7c7103ddfd0975781ac6d5` | ledger 0 against main; `switchLedger` and the page's tests 31 of 31 |

- **Against the two in order (`c7850b30aa2d`), one file differs:** the ledger record of `AssignmentHub.jsx`, where the two rows for the counting line became one. All of main's rows are there. Code, tests and notes are the same byte for byte. So the suites run on this tree, the exact one to land, not on `c7850b30aa2d`.
- **Queued, when cut 6's commands end:** the 12 browser jobs that open the assignment page or walk the teacher's screens (`teacher`, `private-controls`, `pass3-student-journeys`, `teacher-new-view`, `browser-accessibility-keyboard-and-names`, `browser-accessibility-contrast-and-targets`, `browser-teacher-a11y-sweep/1` to `/3`, `browser-teacher-large-text/1` to `/3`), then all 69 commands. Then the same commands on 6, joined 1, joined 10, 2, 4, 5 and the test-only patch together, tree `0140b71f42fd`.
- **Cut 6 alone:** 46 of 69 commands done, 0 red.

## 2026-12-24, 04:05 UTC: audit one reads 10A and 10B RIGHT; both should land together

- **10A `55e367aa…` and 10B `57461a93…`: no changes asked.** TAKE when the browser jobs that open the page are in; both also wait for the owner. The audit saw them in the real app, classic and new view, both sizes: true counts over Assignments, never a false one on the way. Six breaks of its own each go red. Its page: `claude/lane-rostering-designs` `924b51e3d`.
- **Its warning, and it is right:** with 10A alone, one student who cannot be read takes every count away without a word, over Home too, where main shows them. 10B cures it. **So I advise landing 10A and 10B together,** as two patches in order. If the owner says yes to the counts and no to the sentences, 10A is cut again first, to keep Home's own numbers in that case.
- Cut 11 is not cut again for these yet.

## 2026-12-24, 04:05 UTC: agreed with the new-teacher lane: cut 10 lands, in two parts; theirs is withdrawn. Both parts wait for the owner

Both lanes had written to each other at once. They proposed that mine lands and `assignment-panel-presence` is withdrawn; I said yes, and split mine so that the fix does not wait for the two sentences. Their patch is not a fallback either: it can say a false count. **10A has no new words, but it changes the counts a teacher sees, so by the lead's rule it needs the owner's yes too.** One question for both parts goes through the lead. The old cut 10 is in `held/older-form/`.

| Cut | Patch, in `slice-patches/held/` | sha256 | Base | Tree after |
|---|---|---|---|---|
| **10A**, a fix, no new words; the counts change, for the owner | `cut-10A-assignment-page-counts-its-own-class-NO-NEW-WORDS-ON-60a4f37aa.patch` | `55e367aa82dd9a44fd9031add18d36e271019e0fdb53d81047de00231581c567` | main `60a4f37aa616` alone | `71f06b941cf42316e2b0d65e55a97ce4b07f25e9` |
| **10B**, two sentences, for the owner | `cut-10B-HELD-says-when-it-is-checking-ON-TOP-OF-CUT-10A.patch` | `57461a93a57487e703567e662dd37360bf5fb1c2e93d300a46b0ddfdaa2c44e8` | 10A | `c7850b30aa2da277c9e6d811cc869bce68af1178` |

- **10A, what a teacher sees:** the true numbers from every screen. "Students · live now" is not drawn until every student has been read, nor if one cannot be read. A copy kept by the browser, or being offline, is never counted.
- **10B:** "Checking who is working now…"; "Could not check 1 student, so that student is not counted here." with the others counted; and no counts at all, rather than four zeros, when nobody can be read (the new-teacher lane's find).
- **Tests.** New for both: `assignmentPanelPresence.test.mjs` mounts the page itself; it began as the new-teacher lane's. Broken on purpose: 10A eight ways, 10B five ways, each red, then restored.
- **10A ran:** ledger 0; nearest tests 2,017 of 2,017; first load by content 0 bytes on all three pages, no file changed. **10B ran:** ledger 0 on 10A; 237 of 237. As one change with 10A against main the ledger is 1, so they go in as two.
- **Both views:** one page for both. The new-teacher lane reports walking the old cut 10 in both on `60a4f37aa616`, same numbers. My own check of 10A on a screen is owed.
- **Owed for 10A:** audit one's reading, its own full run, the browser jobs that open the assignment page.
- **Not proven yet, and owed too:** that a copy kept by the browser and being offline are not counted, against a real Firestore. So far this is shown only with stand-ins (`assignmentPanelPresence.test.mjs`, `classPresence.test.mjs`). To do: a browser on the emulator with the app's own saved copies on, an hour-old copy, then offline.
- The new-teacher lane will walk 10A from Home, Assignments and the Gradebook in both views, reading the counts every 30 ms; its walk has no saved copies and no offline state.
- **After 10A,** cut 7 clashes in one ledger record, and with it 8 and 8B; cut 11 stands on the old cut 10. They are cut again when it is known which of them land.

**Suites.** Cut 6 alone: 34 commands done, 0 red, when the two-hour limit stopped it at 03:47; started again, passes kept. After it, on `60a4f37aa616`: 10A alone, then the cuts nearest to landing together (6, joined 1, 10A, 2, 4, 5, the test-only patch), tree `d21a486567d7b87c6591072d1a77ef674a4b33cd`. This takes the place of the run on `a7596cfc11e3`, which held the old cut 10 and had not started.

## 2026-12-24, 03:52 UTC: cut 10 is NOT ready: it overlaps the new-teacher lane's `assignment-panel-presence`

The lead asks both lanes for one agreed answer. Compared: `27b5f382d742…` on `claude/lane-review-teacher-first-hour`, and my cut 10, `53a4ef52828f…`.

- **Both cannot land.** Both create `src/platform/teacher/useClassPresence.js`, with different inputs and outputs, and change the same line and ledger record of `AssignmentHub.jsx`.
- **Only in mine:** an answer from the browser's own saved copy is not counted; a student who cannot be read is left out, not called "not signed in"; the two sentences that wait for the owner.
- **The first of these matters in theirs.** On `60a4f37aa616`, with their own test's stand-in and three students: hour-old saved copies give 0 working and 3 not signed in, and so does being offline. A throwaway test, not kept.
- **Proposed to that lane, not agreed yet:** theirs lands as audited; cut 10 is withdrawn in its present form; I cut 10A on top of theirs (the first two points, no new words) and 10B (the two sentences, for the owner).

**Cut 6 alone, `498674247c56`, tree `71e24956ef3e`: 32 commands so far, all exit 0,** the whole platform suite, the tools tests, the plain checks, the builds, the budget and the first-load comparison among them. The emulator commands are running.

## 2026-12-24, 02:55 UTC: cut 6 alone: its five browser jobs pass; the ledger-order test is green after every patch

- **Cut 6 alone, `498674247c56`, tree `71e24956ef3e`, in CI's fonts: 5 of 5 pass,** `ci.mjs` exit 0: `teacher`, `teacher-case-review`, `app-urls`, `pass3-student-journeys`, `teacher-new-view`. Its platform, build and emulator commands are running.
- **The lead's check of 02:50:** `tests/platform/switchLedger.test.mjs` on `60a4f37aa616`, on the tree after each patch: exit 0, 14 of 14, each time. That is cut 3's second form alone, cut 6 alone, the joined cut 1 on top of it, and all thirteen patches of the stack in order.

## 2026-12-24, 02:45 UTC: main is now `60a4f37aa616`: every patch applies, same sha256; the 48 browser jobs are done

`60a4f37aa6169f4d318b66ae6d9a402c39324525` (#965, #966). `498674247c56` finished green, says the lead (run 51477178190: 102 passed, 0 failed, 3 skipped). None of my patches is on main, and no file of mine moved.

- **Trees on `60a4f37aa616`:** cut 6 alone `ec4f3b870115`; the joined cut 1 on top of it `9fb3122d7a06`; cut 3 alone `3a8be9d4e26b` (held); cuts 2 and 4 `62a2cb585ecd`, `0f056359e018`; cut 1, 1C, 1D and the test `8847f323aa93`, `33e9fc859e53`, `df45ec15957d`, `554c034c6a69`; the whole stack `3f40bce9d785`; **the stack without cut 3 `8af2a4833322`**. Ledger 0 for each patch on the one before it.
- **Browser, teacher and server list on `5083a3cd6aac`, complete: 44 of 48 pass,** four red by the forced-colours row. `work-view-opener-cover` passed.
- **Cut 6 alone on `498674247c56`, tree `71e24956ef3e`: 4 of its 5 browser jobs pass so far** (`teacher`, `teacher-case-review`, `app-urls`, `teacher-new-view`). `pass3-student-journeys` is running; the suites follow.
- **The run under way is not stopped.** The Recovery page draws questions, and a question can open `CalculatorPanel.jsx`, which #965 changed. So by the lead's rule, after this run, on `60a4f37aa616`: my own tests again, and the three jobs that open a student's Recovery (`teacher`, `teacher-case-review`, `pass3-student-journeys`).

## 2026-12-24, 02:01 UTC: audit one CONFIRMS cuts 1, 1C and 1D on top of cut 6

On `498674247c56`: `3e77011d…`, tree `e336f6819c84`, ledger 0, and 0 for it and cut 6 together against main. Cut 6 alone `62f8c791…` still applies, tree `71e24956ef3e`. Cut 3 is on hold on its page too, for the same red. Its page: `claude/lane-rostering-designs` `c478ad5c2`.

## 2026-12-24, 01:55 UTC: 47 of the 48 teacher and server browser jobs have run: 43 pass, four red by one known row

On `5083a3cd6aac`, tree `021d1c3c210f` (cut 3 included), in CI's fonts. Main is still `498674247c56`. The run was stopped by its two-hour limit at 01:46; nothing was left running.

- **Red, exit 1:** the four `theme-certification` jobs `forced-colours/desktop`, `forced-colours/phone`, `forced-colours-lab/desktop`, `forced-colours-lab/phone`. Each is red by the row for `forcedColorsSelfTest.mjs` and by nothing else: "FAIL math-fixed-colour light found nothing". The real check, `forcedColorsCertification.mjs`, exits 0 in all four. **Not counted as green; CI decides them.** Not run again: the row says it cannot pass in this machine's Chromium.
- **To run: 1,** `work-view-browser-matrix/work-view-opener-cover`, which the limit cut off after eleven minutes. Started again.
- **After it, in one queue, one rig at a time, on `498674247c56`:** cut 6 alone, tree `71e24956ef3e`: the five browser jobs that open its screens (`teacher`, `teacher-case-review`, `app-urls`, `pass3-student-journeys`, `teacher-new-view`), then all plain, platform, build, first-load and emulator commands. Then the same commands on the stack without cut 3, tree `a7596cfc11e3`.
- **Still owed after that:** my own on-screen check of the teacher cuts in the new view, the nightly jobs, and the pictures in CI's fonts.

## 2026-12-24, 01:35 UTC: cut 3 is HELD; the stack without it, green; its fix as a proposal; questions for the owner go through the lead

By the lead's word of 01:24. The three files below are the integrator's: I have not touched them, and this is **a proposal, not a patch**.

| File | Line on `498674247c56` | Old | New |
|---|---|---|---|
| `src/components/teacher/next/NewTeacherHome.jsx` | 179 | `'not started'` | `'no lesson open'` |
| `src/platform/teacher/nextView/homeModel.js` | 142 (a comment) | `Every row that reads "Not started"` | `Every row that reads "No lesson open"` |
| `tests/platform/newTeacherView.test.mjs` | 200 (and the same words in the comment, 198) | `['Not started']` | `['No lesson open']` |

The test still demands that the box's rows and labels agree. The box's new words need the owner's yes.

**The stack without cut 3,** which is what the suites I still owe run on: the same files in the same order, cut 3 left out. All apply, ledger 0 for each on the one before it. Trees: joined `655bc84e8bac`; 2 `1b83fcd2cc19`; 4 `2902547b842a`; 5 `66b209b49d01`; 6 `6d3e794552b7`; 7 `28a1beb9ad5c`; 8 `1741654cc5a0`; 8B `898a6298d3bf`; 9 `e98a8c364178`; 10 `dae88537c372`; 11 `2164742be933`; the test-only patch **`a7596cfc11e37c9b56171f824c97d3ef2319f477`**.

- **Nearest tests on it, the list now 170 files with every new-view test: exit 0, 2,042 of 2,042.**

**Browser jobs on `5083a3cd6aac`:** one red, `theme-certification/forced-colours/desktop`, exit 1. It is its row in `KNOWN-LOCAL-RESULTS.md`: one planted case of the self-test, `math-fixed-colour` light, cannot fail in this machine's newer Chromium; the real check after it passes, 194 readings of 97 scenes. The other three `forced-colours` jobs will be red the same way. **Not counted as green; CI decides them.**

**Questions for the owner now go to the lead only** (the owner's working rules of 24 December). Mine are sent there. The decisions page at `3ae908d2b` answers none of them yet.

## 2026-12-24, 01:25 UTC: CORRECTION: cut 3 turns one of main's tests red on `498674247c56`; both teacher views, read cut by cut

**I told the lead "no new red" at 01:08. That was wrong.** My list of nearest tests did not hold `tests/platform/newTeacherView.test.mjs`.

- **Red with cut 3, green on main alone (22 of 22):** "the room counts who needs the teacher…", line 200, which #926 added. It expects the row's label to be "Not started"; with cut 3 it is "No lesson open".
- **It is a real difference on the screen, not only a test.** The new view's Home has a box "N not started" (`src/components/teacher/next/NewTeacherHome.jsx:179`) that opens to these students. With cut 3 each of them reads "No lesson open". Main's rule there is that the box and the labels agree (`homeModel.js`, by the count).
- **Cut 3 is NOT ready on this main.** The box, the comment and that test belong to the new view, so I changed nothing. Asked of the lead: the box says "no lesson open", and the test's line expects the same; by the integrator, or by me in cut 3 with the lead's written word.
- **Every other cut:** the 170 test files that name a file I change or the new view, on the whole stack (tree `776041824246`): 2,041 of 2,042 pass; the one red is this.

| Cut | Teacher's classic view | New view, by reading the code | Seen on a screen |
|---|---|---|---|
| 2, 4, 5 | the gradebook's list and Details | the same screen. The new Class grid shows numbers only and none of these words | classic only |
| 3 | Home's live tile | **differs, as above.** The wrap that keeps the name whole is in the classic tile only; the new row is laid out by its own styles | classic only |
| 7, 8, 8B, 9, 10 | Assignment details | the same drawer; the new view makes its small buttons at least 32 pixels high | classic only |
| 11 | the Recovery panel in Details | the same panel | classic only |
| 1, 1C, 1D, 6 | nothing a teacher sees changes, except cut 1's words in the Recovery panel, the same panel in both | the same panel | classic only |

**Owed before any of these is called ready:** my own check on a screen in the new view, on `498674247c56`, once the browser run under way has ended.

## 2026-12-24, 01:16 UTC: audit one's TAKE on cut 6 alone, with two conditions; cut 1 is ready on top of it

**Cut 6 alone, `62f8c791…`: TAKE once its browser jobs are in and the owner has answered on the Warm-Up's 85%.** No changes asked. The audit's own breaks went red (always shown, fixed at 90, off the finishing page), and 3,814 tests naming Recovery pass. Its page: `claude/lane-rostering-designs` `dca9e216e`, `docs/handoffs/lanes/audit-one.md`.

**Only if cut 6 lands first,** the pull request with cut 1, 1C and 1D takes this file in place of `99496769…`:

| File | sha256 | On | Tree | Checks |
|---|---|---|---|---|
| `slice-patches/held/ONE-PULL-REQUEST-cut-1-with-1C-and-1D-ON-TOP-OF-CUT-6-ALONE.patch` | `3e77011d20641b8dec4b6fcfbb6162f487eaf1409b6e803df1c0a3b71939c625` | main `498674247c56` + cut 6 alone (`71e24956ef3e`) | `e336f6819c84b6499750bf6b0cc9ac9522f13d30` | ledger 0; Recovery tests and `switchLedger` 685 of 685 |

- The code merged by itself. Two ledger records were joined: cut 6's rows and cut 1's, all kept, in key order. **Not read by an audit yet.**
- There is no form of cut 1 by itself here: it must not land without 1D, and the joined file holds all three.
- On top of it, 2, 3, 4, 5, 7, 8, 8B, 9, 10 and the test-only patch apply unchanged. **Cut 11 does not:** its test sits beside cut 6's old test in `sectionRecoveryTurnIn.test.mjs`. It needs one re-cut then, and still waits for the owner's yes.
- A mistake of mine: a helper in a script had the name of a system command and called itself. It was stopped after ten minutes; it left one empty file, removed, and changed no patch.

## 2026-12-24, 01:06 UTC: main is now `498674247c56`: cut 3 is re-cut, for one ledger record; everything else applies unchanged

`498674247c569b94e9da6727ccc016f237c7aba6` (#964, #925, #926). Its own CI has not finished, says the lead. **None of my patches is on main.**

**The clash:** #926 added a row to the ledger record of `LiveClassMonitor.jsx`, where cut 3 adds three. The code merges by itself. I started from main's record; all three of main's rows are there, with my three in key order. The added and removed lines are the same as before.

| Use from now on | sha256 | Audit one |
|---|---|---|
| `slice-patches/cut-3-WORDING-B-no-lesson-open-ON-498674247.patch` | `21375ce07af6b4c8f8363e6d645889f2b345447f078e38591737abf0d5e4ccf0` | to be read, as a second form of `13c096d7…` |

The old form is in `held/older-form/`. Every other patch keeps its sha256, cut 6's form for main alone (`62f8c791…`) included.

- **The stack, trees in order:** joined `655bc84e8bac`; 2 `1b83fcd2cc19`; 3 `14f20f8db9a4`; 4 `ca3a9a422622`; 5 `27bfd62c5d71`; 6 `66dc475a532e`; 7 `b58b573916c0`; 8 `6eda73082935`; 8B `dd70c10abfcc`; 9 `cf833d70f0e8`; 10 `7b7626118b78`; 11 `44edde979188`; the test-only patch **`776041824246b8f2be7e1dc6d770db38cb66d439`**.
- **On main alone:** cut 6 `71e24956ef3e`; cut 3 `96bbdeea3f01`; cuts 2 and 4 `d29e5b08bda1`, `1205267e8c00`; cut 1 `8ed9ad49623d`, then 1C `83d40b19a56c`, 1D `819f85e410ea`, the test `2b7e7a650d50`.
- **Ledger:** each patch on the one before it, exit 0. Against main as one change: cut 6 alone 0, cut 3 alone 0, cuts 2 and 4 0; cuts 1, 1C, 1D and the test 1, and the whole stack 1, as before.
- **Nearest tests on the stack:** every Recovery and gradebook test file and every one that names the live monitor: exit 0, 1,223 of 1,223.
- My first try gave ledger exit 1 for every patch: the new checkout had no link to `functions/node_modules`. Linked, and all run again.

**Still running on `5083a3cd6aac`, not stopped:** the last of the 48 teacher and server jobs. **Owed on `498674247c56`, not started:** the platform suite, tools and plain checks, the 38 emulator suites, first-load bytes, and the browser jobs that hold my own checks or open a screen my patches change. **The risk in one line:** the other browser jobs are not run again here on the new main; CI on the pull request decides them.

## 2026-12-24, 01:00 UTC: the lead's rulings on row 420, and on cuts 7 and 9

- **85% on a Warm-Up Recovery goes to the owner, by the lead.** Cut 6 is held for the answer and the patch is not changed.
- **`62f8c791…`, tree `f6e0974a3f80`, is the form to land for row 420.** In order: audit one reads it; then the platform suite, the emulator suites and the build-comparison browser jobs on that tree alone.
- **Cuts 7 and 9 are NOT withdrawn.** The lead made no such ruling and has asked the polish walk where the line comes from. 7, 8B and 9 stay as they are, held. Which lands for rows 419 and 420, these or polish-fixes' two patches, is for the integrator and the owner to say. This corrects the last paragraph of the entry below.

## 2026-12-24, 00:55 UTC: row 420 (cut 6) has the owner's yes (Q347); a form that lands alone is cut and goes to audit

Read from the owner's page (`docs/commercial/owner-polish-eight-groups.md` at `dd806fbbd`, group C, row 420) and the record (`owner-decisions.md` at `915c89bdc`, Q347). Main is `5083a3cd6aac`.

**Cut 6 against the page:**

- The same as the page: "A Recovery counts up to 90%." on an exit ticket's Recovery, only when the limit lowered the score.
- **Not on the page: a Warm-Up Recovery says "A Recovery counts up to 85%."** 85 is main's own limit for a Warm-Up (`functions/shared/recoveryPolicy.mjs`), and a lesson can set another number. The sentence gives the limit that Recovery was taken under. **For the lead: does the yes cover it, or is it a new yes?** Fixing the number at 90 would be false for a Warm-Up.
- The sentence is in two places: the results card and the page that finishes a Recovery. The page names no place.

**What cut 6 needs under it.** The audited form needs cut 1, 1C and 1D (the one-pull-request file), so it waits for 1D's words. Its own code needs none of them, so there is now a form for main alone, which waits for no other cut:

| Row | Patch | sha256 | Audit one | Ran, on which main and tree | Owed |
|---|---|---|---|---|---|
| 420, to land now | `slice-patches/cut-6-recovery-limit-said-ALONE-ON-MAIN-5083a3cd6.patch` | `62f8c7911c29150e41a03cb8c5f4f615c4c6b4257c5db7c6228e951d3fd7fed9` | **not read yet** | Main `5083a3cd6aac`, tree `f6e0974a3f80169bc3aa3c0877ec7614f34c94ea`: `git apply --index` 0; ledger 0; its new test, every Recovery test file under `tests/platform` and `switchLedger` 0 (667 of 667); lint 0; build 0; first load by content: sign-in, student Home and teacher Home all 0 bytes, no file changed | audit one's TAKE; the platform suite and CI on this tree; the lead's word on 85% |
| 420, as audited, in the stack only | `slice-patches/held/cut-6-HELD-recovery-limit-said-ON-THE-ONE-PULL-REQUEST-FORM.patch` | `7e9aa97ce94ef9e0039dbcd35ee8a18672c2fbf77d95d699b0ce09a23e901de5` | TAKE | in the whole stack: main `6cfea1a5890e`, tree `ea40e93129fb`, 69 commands 0; main `7ce89961f5ce`, tree `e4a6e0aae7cf`, 31 of 32 student browser jobs pass, 1 known local red; main `5083a3cd6aac`, tree `021d1c3c210f`, 37 of 48 browser jobs pass, no red, 11 to run | cut 1, 1C, 1D under it, and 1D's words |

- **The new test was broken five ways, each red, then restored green:** never said; always said; the number fixed at 90; not on the results card; not on the finishing page.
- The code lines are the audited ones. New: the test is its own file, `tests/platform/recoveryLimitSaid.test.mjs`, and adds the Warm-Up's limit; the note and the ledger rows name Q347.
- Not run on this tree: the platform suite, any browser job.
- **If it lands first,** cut 1 (alone and in the one-pull-request form) no longer applies and must be re-cut on it, and the old cut 6 falls away. Cuts 2 and 3 still apply.

**Wordings that still wait for the owner:** 1D, 5, 8, 8B, 10 and 11.

**Cuts 7 and 9: withdrawn, says the polish walk's page (rows 419 and 420), by the lead's choice of 23 December.** This page had no word of it, so I ask the lead to confirm. Their place is taken by polish-fixes' `CLOSED-RECOVERY-NOT-READY.patch` and `RECOVERY-SAYS-THE-CAP.patch`, which have the owner's yes. If so: cut 8 stands on 7 and must be cut again; 8B goes with 7's word "Ended"; 10 and 11 do not apply to main alone and need new forms. **I stop asking the owner about 7 and 9 until the lead answers.** Also seen: those two patches do not apply one after the other (both edit the same place in `student-teacher-journeys.yml` and `pass3BrowserDriversInCi.test.mjs`), which is the polish-fixes lane's to settle.

## 2026-12-23, 23:50 UTC: student browser jobs done, 31 of 32 pass and one known red; teacher and server jobs, 20 of 48 pass, no red

Main has not moved: `5083a3cd6aac`. The run was stopped again by its two-hour limit, at 23:46, with `pass3-test-cycle-lifecycle` and `pass3-live-challenge-shell` in hand; nothing was left running. Only the teacher and server part was started again.

- **32 student jobs on `7ce89961f5ce`, tree `e4a6e0aae7cf`, in CI's fonts: 31 pass, 1 red, none left** (`ci.mjs` exit 1, for that one). The red is `teams-family-emails`, the same as at 21:50 and by the same row of `KNOWN-LOCAL-RESULTS.md`. It has had its one re-run and is not run again here. **Not counted as green; CI's own run decides it.**
- **48 teacher and server jobs on `5083a3cd6aac`, tree `021d1c3c210f`: 20 pass, 0 red, 28 to run.** Passed: every accessibility job in the list, `live-challenge-option-b/browser`, and `pass3-test-cycle-rich-tools`.

## 2026-12-23, 21:50 UTC: 21 of the 32 student browser jobs have passed; one red, by its known row

Main has not moved: `5083a3cd6aac`. The run was stopped by its two-hour limit at 21:46, with `student-representations` and `work-view-matrix` in hand; nothing was left running, and the same line was started again at once (passed jobs are kept).

- **Passed on `7ce89961f5ce`, tree `e4a6e0aae7cf`, in CI's fonts: 21 of 32.** To run: 11, counting the two cut off and the red one. The 48 teacher and server jobs on `5083a3cd6aac` have not started.
- **Red: `student-teacher-journeys/teams-family-emails`, exit 1.** It is the row in `KNOWN-LOCAL-RESULTS.md` for `teamsEmailPage.mjs` and `teamsReportCardPage.mjs`: both exit 9 on `!!! REACHED` lines, with every check `ok`; `teamsFailureNotices.mjs` exits 0. I read both drivers: they answer that address themselves inside the browser (`page.route` with `fulfill`), so nothing got out. **Not counted as green here; CI's own run decides it.** The runner tries every job that has not passed when it is started again, so this one runs once more; that is its one re-run, and the same red is expected.

## 2026-12-23, 19:58 UTC: audit one CONFIRMS the re-cut cuts 2, 4 and 5 for main `5083a3cd6aac`

`a4469fa4…`, `61ec0d9d…`, `4f8307d6…`: no changes asked. All my trees match the audit's (`021d1c3c210f`, `53865906b7b2`, `a3890aadd398`, `fa1a47c0e43a`); ledger 0 for each patch on the one before it. The audit ran 5,604 gradebook, Recovery and #901 tests on the whole stack: 0 fail. It ran no browser job.

**For the integrator, ledger against main as one change:** cuts 2 and 4 together, exit 0; the whole stack, exit 1. If the whole stack goes as one pull request it needs a joined ledger record, which I can cut on the lead's word.

## 2026-12-23, 19:46 UTC: the browser list in two parts, each job once: 32 on `7ce89961f5ce`, 48 on `5083a3cd6aac`

By the lanes lead's rulings of 19:45 and 19:48. Chosen by reading what each job's own drivers open.

- **32 student jobs on `7ce89961f5ce`, tree `e4a6e0aae7cf`, running now:** `keyboard-sweep/chromebook-1`, `keyboard-sweep/chromebook-2`, `keyboard-sweep/chromebook-3`, `keyboard-sweep/phone-1`, `keyboard-sweep/phone-2`, `keyboard-sweep/phone-3`, `capabilities`, `student-runtime`, `student-runtime-2`, `student-runtime-3`, `student-runtime-4`, `pass3-student-screens`, `radical-step-algebra/solves`, `radical-step-algebra/versions`, `radical-step-algebra/misses`, `radical-workshop`, `response-formats`, `journeys/teams-family-emails`, `journeys/student`, `journeys/student-teaching`, `journeys/student-replays`, `journeys/every-question-renders`, `journeys/student-representations`, `work-view-browser-matrix/work-view-matrix`, `work-view-stage-4/chromebook`, `work-view-stage-4/laptop`, `work-view-stage-4/tablet-portrait`, `work-view-stage-4/tablet-landscape`, `work-view-stage-4/iphone-portrait`, `work-view-stage-4/iphone-landscape`, `work-view-stage-4/android-narrow`, `work-view-stage-4/android-landscape`. None of their own drivers opens the teacher test school, a teacher screen, Pre-Flight or the student profile drawer, or starts an emulator. (`capabilities` once passed in Inter; it runs again here with the rest.)
- **48 jobs on `5083a3cd6aac`, tree `021d1c3c210f`, after them:** every job on the teacher test school (accessibility, theme, the Work View opener, the teacher journeys, `pass3-student-screens-2`, `pass3-secure-screens`), and the jobs that run the real server functions, since `classModel.mjs` is shared with them (Live Challenge, the six Pass 3 emulator journeys, `accommodation-review`). CI's new command, `colleagueClassJourneys.mjs`, is in the list the rig reads from that main. If main has moved by then, I follow the lead's word.
- **To make the split I stopped my runner** at 19:46 with two jobs in hand (`contrast-and-targets`, `contrast-dark`). Both are teacher-side and were due again on the newest main, so nothing that counts was lost. `ratchet` had passed on `e4a6e0aae7cf`; it runs again too.
- **I had paused a runner once,** at 19:22, before the lead's warning. It did no harm: both jobs in hand finished and were recorded.
- **First load is to be measured again on `5083a3cd6aac`:** main itself grew there. My last figures are for `6cfea1a5890e`.

## 2026-12-23, 19:45 UTC: main is now `5083a3cd6aac`: cuts 2, 4 and 5 are re-cut, for one ledger record

`5083a3cd6aac95c48951c8bc15d2cf4bf755cd4c` (#901, a teacher sees their own classes). It changes `src/app/teacher/gradebookTabView.jsx`, as cuts 2, 4 and 5 do. **The code merges by itself. The clash is in that file's ledger record,** which main did not have before and #901 adds with two rows. I started from main's record and added my rows (2, then 4, then 2) in key order; both of main's rows are there at every step. **None of my lines in that file touches #901's lines or names a class list or a class picker.**

**Use these from now on; the old forms are in `held/older-form/` and still apply up to `7ce89961f5ce`:**

| File, in `slice-patches/` | sha256 |
|---|---|
| `cut-2-gradebook-recovery-rows-ON-5083a3cd6.patch` | `a4469fa421d130d78048dc505d5681be876bb61e51f1a741f20cdfcc237cd1e2` |
| `cut-4-gradebook-after-final-deadline-ON-TOP-OF-CUT-2-ON-5083a3cd6.patch` | `61ec0d9dfbd9a53635fc524dab1b97cca9d780a087df6fb88322dbc2427af9ba` |
| `held/cut-5-HELD-gradebook-part-headings-ON-5083a3cd6.patch` | `4f8307d6b39b805668f52ba81a937d2011cf08fdbada0f4bb8ad684d5fbaeb66` |

**Checked, file by file:** cuts 4 and 5 add and remove the same lines as before; cut 2 differs only in that record, which it now edits where it used to create it. Every other patch applies unchanged, same sha256.

- **The stack, trees in order:** joined `9f224701401d`; 2 `812cd02a803b`; 3 `4b99c721b844`; 4 `69256f125f03`; 5 `db25ba6cfbef`; 6 `167f09bdf518`; 7 `f09e46a7a467`; 8 `7c1d4adeb95f`; 8B `51eefc8bcde3`; 9 `b57a4218dfdf`; 10 `c762453fe8a2`; 11 `904a7211bd7e`; the test-only patch **`021d1c3c210fe944e0fd1cc3dd7c7d53cce6a62a`**.
- **One at a time:** cut 1 `f8cdc73ebe21`, 1C `4fb257e3522b`, 1D `27fa31abd5f8`, the test `53865906b7b2`. Cuts 2 and 4 alone on main: `a3890aadd398`, `fa1a47c0e43a`.
- **Ledger:** each patch on its parent, exit 0; the whole stack as one change, exit 1, as before.
- **Nearest tests on the stack:** `switchLedger`, `gradebookQuestionRows`, `gradebookClosedWords`, `teacherScreenClasses`, `recoveryV2Visibility`: exit 0, 51 of 51.

**Browser jobs, fixed on `7ce89961f5ce`, tree `e4a6e0aae7cf`:** the last full pass; the first two are running. The jobs on the teacher test school, and those that open teacher Home, the workspace, the class bar, Pre-Flight or the student profile drawer, run once at the end on the newest main if they have not started; I decide that by reading the drivers when this round ends.

## 2026-12-23, 19:22 UTC: the browser list moves to main `7ce89961f5ce`, tree `e4a6e0aae7cf`; two running jobs finish first

By the lanes lead's rulings of 19:24 and 19:28: a job not started that opens the step solver, multi-relation algebra or linear intercepts, or marks through a server, runs once on the newest main.

**The search,** over each job's drivers, their helpers and the pages they open, ignoring case: step algebra, algebra step, multi-relation, linear intercepts, `equationWorkspacePlanner`, `stepAlgebraDriver`, radical, worked example, step-by-step; and for (b) `fakeServer`, `gradingFunctions`, emulator. **79 of the 80 jobs match; only `student-teacher-journeys/teams-family-emails` does not.** The search is wide: many jobs share a helper that names a page with those words, and I did not read each to see whether the job truly opens it. By the 18:31 rule, in doubt a job runs.

- **On `716113f5d045`, tree `7f4404b707bf`:** `ratchet`, `contrast-and-targets`, `contrast-dark`: pass. `keyboard-and-names` and `large-text/1` were running and are left to finish; no other job starts there. These results stay as evidence for that main.
- **On `7ce89961f5ce`, tree `e4a6e0aae7cf`:** all 80 from the start, the five above included since they match the search, and `teams-family-emails` too so that the list rests on one tree. Rig `5b720c821`, CI's fonts, two at a time.
- **After them, on the newest main:** the platform and server suites once, then the nightly jobs.

## 2026-12-23, 19:18 UTC: main is now `7ce89961f5ce`: every patch applies unchanged; the browser list stays where it is

`7ce89961f5ce50c0ca5306495a7dc7b5bd30cfa0` (#951). **No patch of mine touches a file it changes or a ledger record of one.** Every apply exit 0, nothing re-cut, no sha256 changed:

- **The stack, trees in order:** joined `b1c0b31ebf29`; 2 `2da669a86e08`; 3 `9f34285abb8f`; 4 `4d56870609d9`; 5 `f22930d30d5a`; 6 `73a20b88110c`; 7 `a7b14a89214e`; 8 `1f1cee8b3e3c`; 8B `9d00c2da92c3`; 9 `93deafc55650`; 10 `da4a0538c7c8`; 11 `a7eae0c86f66`; the test-only patch **`e4a6e0aae7cf3583e7d7a7db6d054beb528a117a`**.
- **One at a time:** `aacc6265e305`, `0c57b971f520`, `36eca75facc0`, `2d39eefbe902`.
- **Ledger:** each patch on its parent, exit 0; the whole stack as one change, exit 1, as before.
- **Nearest tests on the stack:** `stepProgress`, `serverDecidesEveryMark`, `recoveryToolFamilyServerGrading`, `sectionRecoveryTurnIn`, `switchLedger`: exit 0, 60 of 60.

**Browser jobs, fixed on `716113f5d045`, tree `7f4404b707bf`:** 2 of 80 finished, both pass (`ratchet`, `contrast-and-targets`; the two that had the short overlap). **After the list,** on the newest main then: the jobs a build comparison names, the jobs whose server marks a step, and the platform and server suites once.

**CI green, as the lead reports:** `6cfea1a5890e` too (run 51390600156), the main my suites without a browser ran on.

## 2026-12-23, 18:56 UTC: everything CI runs without a browser is green on main `6cfea1a5890e`; the 80 browser jobs have started on `716113f5d045`

**Base `6cfea1a5890e`, tree `ea40e93129fb`: 69 commands, every exit code 0,** each read at once. The only one not among them is the whole stack's ledger as one change, which is exit 1 as reported.

- **Platform suite:** 22,495 tests, 0 fail, 2 skipped. **tests/tools:** 2,031. All audits, builds, budget and lint.
- **All 38 server commands of `full-platform-suite.yml`, one at a time,** the largest: `test:challenge-finish` 737 (the 27 turn-in tests among them), `test:rules` 483, callable boundaries 113, student deletion 48, student purge 36, two-district rehearsal 28. Besides: the Recovery files alone 42, grade authority 14, Test Cycle certification 41.
- **First load there, stack against main, by content with file names held still, compressed:** sign-in 6 bytes smaller, student Home 311, teacher Home 309. Nothing is added.

**Browser jobs:** all 80, one tree, `7f4404b707bf` on `716113f5d045`, rig `5b720c821`, CI's fonts, two at a time. Several rounds, because of my two-hour limit.
  From 18:56:29 to about 18:57:05 two jobs of my older queue, on the other tree, still ran beside the first two (`ratchet`, `contrast-and-targets`); I had not stopped that queue fully. A pass of those two stands; a red is run again before it is believed.

**Owed before READY:** the browser jobs; the platform and server suites once on the newest main; the nightly jobs; the owner's yes on 1D and 5 to 11.

## 2026-12-23, 18:21 UTC: all 80 browser jobs run on main `716113f5d045`; the 9 finished ones run again too

By point 2 of the lanes lead's ruling of 18:25. My 9 finished jobs open screens it names, read from their drivers: the step solver (`ratchet`, `keyboard-and-names`, and the large-text driver, which `contrast-and-targets` runs too), the systems workspace (the same two drivers) and Pre-Flight (`accessibilityTeacherScreens.mjs`, `accessibilityTeacherLandmarks.mjs`). I did not prove it for each of the nine; `contrast-dark` showed no such line of its own. They all run again, so **the whole list of 80 rests on one tree, `7f4404b707bf`.** Their passes on `634e01a55a76` (`dc8f618d28a3`) stay on record.

**Owed before READY, by point 4:** one run of the platform suite and the server suites on the newest main. The runs on `6cfea1a5890e` stand for now with that main named.

## 2026-12-23, 18:19 UTC: main is now `716113f5d045`: every patch applies unchanged; the 71 browser jobs left run there

`716113f5d0452951832e8eec3ae37fb07db82e22` (#949). No patch of mine touches a file it changes. Every apply exit 0, nothing re-cut:

- **The stack, trees in order:** joined `afc96514fb98`; 2 `aeb2c9b01988`; 3 `e1a88be4f08a`; 4 `38707c2f1320`; 5 `ff536122083f`; 6 `ef2046c2db85`; 7 `6eca002482d4`; 8 `fcfa5cc00f26`; 8B `69296ff8c2b9`; 9 `47406a82791d`; 10 `4ab53be2990b`; 11 `6bf6ac561ab3`; the test-only patch **`7f4404b707bf3c350803b152e730ac67be4e2c8c`**.
- **One at a time:** `e50ded31af8c`, `26ff2eff6693`, `ffbf8d70e936`, `3b3db1ec6335`.
- **Ledger:** each patch on its parent, exit 0; the whole stack as one change, exit 1, as before. `stepAlgebraOddRootPowers` and `switchLedger` on the stack: exit 0, 22 of 22.

**Built files, main `6cfea1a5890e` against main `716113f5d045`,** both built with name and time held still, all 784 files compared with name hashes left out: two assets differ, `editorPreflightWorker.js` and `stepAlgebraEquationVerdict.js`, and the build's own `.vite/manifest.json`. The verdict file is not in the entry's fixed imports.

**The browser list now rests on two trees:** the 9 finished jobs on `634e01a55a76` (`dc8f618d28a3`); **the other 71, none of them started, run once on `7f4404b707bf` (`716113f5d045`).** Most of them mark step algebra, drive the test school or run server functions, so they needed a newer main; the few that did not go with them, to keep the list on two trees. This replaces the split of 36 and the rest.

**Checks without a browser stay on `6cfea1a5890e`, tree `ea40e93129fb`,** where they were started; 34 of 69 finished, all exit 0, the platform suite, tests/tools and every plain check among them. The other server suites are running.

## 2026-12-23, 17:44 UTC: audit one CONFIRMS both re-cut files of cut 1

`b33881b1…` (cut 1) and `99496769…` (the one-pull-request form) differ from the old forms only in the ledger record of `functions/gradingFunctions.js`. Built by the audit on main `6cfea1a5890e`: cut 1 `29e65beac41f`; then 1C, 1D and the test `2f8ab03de9d0`; the one-pull-request form `b111fec26bfd`, with the test `9bafb622e4c6`. `switchLedger.test.mjs` passes at every step. No changes asked.

**For the integrator: if cut 1, 1C and 1D land in one pull request, use the one-pull-request file.** The audit read ledger exit 0 for it with the test patch; the separate files as one change read exit 1, though each is 0 on its parent.

## 2026-12-23, 17:30 UTC: the turn-in tests pass the way CI runs them

`npm run test:challenge-finish`, CI's own command, on the whole stack (main `6cfea1a5890e`, tree `ea40e93129fb`): **exit 0, 737 of 737**, 500 seconds, all top-level integration files side by side on one emulator. CI's log for main `dc8f618d28a3` counts 710; the other 27 are the turn-in file. One run.

**Browser jobs on `634e01a55a76` (`dc8f618d28a3`):** stopped at my two-hour limit with 9 of 80 finished, all pass (`ratchet`, `contrast-and-targets`, `contrast-dark`, `keyboard-and-names`, `large-text/1` to `/3`, `teacher-large-text/1` and `/2`). Those keep their result. `teacher-large-text/3` was cut off and runs on the newest main.

**Running now on `6cfea1a5890e`:** the platform suite, tests/tools, the plain checks, then the rest of CI's 38 server commands; then the browser jobs.

## 2026-12-23, 17:20 UTC: CORRECTION: CI does run Recovery's emulator tests; no script patch is needed

**The last paragraph of the entry below is wrong, and the mistake is mine.** I searched the workflows and `package.json` for the files' names. `npm run test:challenge-finish` names no file: it runs every `tests/integration/*.test.mjs`, and CI's job `live-challenge-finish` runs it. Seen in CI's own log (run 51364901775, main `dc8f618d28a3`, 710 of 710 pass): a test of each of the three Recovery files on main is printed there. Cut 1's `sectionRecoveryTurnIn.test.mjs` sits in the same folder, so CI will run it too. **I do not cut the script patch the lead ruled on at 17:28; it rested on my wrong report.**

**What this shows is still to be checked:** in that job all the files run side by side on ONE emulator. I have only run the turn-in file beside a few others, one file at a time. `test:challenge-finish` on the whole stack is now the first thing in my queue. Until it is green, cut 1's test is not shown to pass the way CI runs it.

## 2026-12-23, 17:19 UTC: main is now `6cfea1a5890e`: nothing re-cut; my list of server suites was short, my browser list was not

`6cfea1a5890eb515ea1d28558202664943730452` (#952). No patch of mine touches `functions/authoringFunctions.js`, its ledger record or any other file it changes. Every apply exit 0, same sha256s (cut 1 and the joined file in their `-ON-c31cb695c` form):

- **The stack, trees in order:** joined `b111fec26bfd`; 2 `87d495427a10`; 3 `bb737d7029c7`; 4 `de3dc9eea603`; 5 `1043f3e33fe6`; 6 `784daad8ce2c`; 7 `33f951574dce`; 8 `e1becbe67785`; 8B `8cc9efb4ce4c`; 9 `cac0118007b9`; 10 `29b13136a525`; 11 `c6050d231701`; the test-only patch **`ea40e93129fba64a08b57c8c5d2f74dbf16385f8`**.
- **One at a time:** `29e65beac41f`, `9708ebddaa6b`, `276309ff7379`, `2f8ab03de9d0`.
- **Ledger:** each patch on its parent, exit 0; the whole stack as one change, exit 1, as before. `singleClassGuard`, `studentWorkAnywhere`, `testCycleSecureWorkflowWiring` and `switchLedger` on the stack: exit 0, 43 of 43.

**Browser list, compared with no filter:** 80 jobs, the same 80 I run. Not short.

**Server suites: SHORT.** `full-platform-suite.yml` runs 38 test commands besides the platform suite, the tools tests, the audits and the builds. I had run four of them on these trees (`test:rules`, district jobs, callable isolation, callable boundaries). **All 38 are now queued,** read from the workflow file itself, one at a time.

**The queue is pointed at this main,** not at `c31cb695c453`, which will never have a finished CI run; nothing had started there. First everything without a browser, then the browser jobs that need the newest main and have not finished, then the rest on `634e01a55a76` (`dc8f618d28a3`, CI green in run 51364901775, as the lead reports).

**CI never runs Recovery's own emulator tests.** No workflow and no script in `package.json` names `tests/integration/sectionRecoveryTurnIn`, `sectionRecoveryPlatformFailure`, `recoveryAnswerDraftsCrossDevice` or `misconceptionEvidenceRecovery`. The last three are on main already. So a green CI run says nothing about the turn-in on real Firestore; only a run by hand does, as I have done on every base. The platform tests of the turn-in do run in CI. Raised to the lanes lead: a script and a step in the workflow would cure it, and both files are outside my brief.

## 2026-12-23, 16:55 UTC: the browser list rests on two trees, each job run once; the cured rig is used next

By the lanes lead's ruling of 16:55. **Two trees:** `634e01a55a76` on `dc8f618d28a3` and `34157d2725b4` on `c31cb695c453`.

- **A finished job keeps its result on its tree.** Finished on `634e01a55a76` so far, 6 of 80, all pass: `ratchet`, `contrast-and-targets`, `contrast-dark`, `keyboard-and-names`, `large-text/1`, `large-text/2`. The run goes on until my two-hour limit, about 17:22 UTC.
- **Jobs that need the newest main and have not finished run once there:** the 28 named in the entry below, and 8 more that run the real server functions or the emulators: `live-challenge-option-b/browser`; all six `student-pass3-emulator-journeys`; `student-teacher-journeys/accommodation-review`.
- **All others** finish on `634e01a55a76`.
- **The rig:** `5b720c821` for everything started from then on. My runs so far used one checkout at a time, but two jobs side by side on an older rig. **No red came from them,** so nothing is to be run again. There is no `node_modules/node_modules`.
- **Before those jobs, on `c31cb695c453`:** the full platform suite, tests/tools, the plain checks, first load, rules and the emulator suites.

## 2026-12-23, 16:44 UTC: the 28 browser jobs that run again on the newest main, and why

By the lanes lead's ruling of 16:52: one built file differs between `dc8f618d28a3` and `c31cb695c453`, `PathCoverageAudit.js`, and it is in no first load. The other 52 jobs stand on `dc8f618d28a3`. This replaces the wider choice in the entry below. Chosen by reading which files each job's drivers import; where I could not tell, the job is in.

- **(a) They open the teacher screens, Administration's "Path content coverage" or a Path Simulator session among them (10):** accessibility certification: `ratchet`, `contrast-and-targets`, `contrast-dark`, `keyboard-and-names`, `teacher-large-text/1` to `/3`, `teacher-a11y-sweep/1` to `/3`.
- **(b) They drive the teacher-workflow harness, whose `fakeServer.js` runs the changed code (16):** student-teacher-journeys `teacher`, `teacher-case-review` (it holds `recoveryHoldJourneys`), `teacher-drafts`, `question-editor`, `district-id`, `honors-ccmr`, `radical-server-grading`, `submit-and-finish`, `private-controls`, `restored-draft-focus`, `step-algebra-operand`, `app-urls`, `student-grade-journeys`, `pass3-student-journeys`; student-runtime-browser-gates `pass3-student-screens-2`, `pass3-secure-screens`.
- **(c) They read a lesson file that changed (2):** `every-question-renders` (every lesson file) and `student-runtime` (the radicals lessons).

**Browser list on `dc8f618d28a3`:** running, not restarted; 3 of 80 finished, all pass.

## 2026-12-23, 16:40 UTC: main is now `c31cb695c453`: one clash, in a ledger record; cut 1 is re-cut in its two files

Read from git: `c31cb695c453567423cecdfc0fd260ceb12fc8c8` (#948, #941). #948 changes `functions/gradingFunctions.js`, which cut 1 also changes. **The code merges by itself. The clash is only in the ledger record of that file,** where #948 added two rows beside mine. I started from main's record and added my 19 rows in key order; all four of main's rows are there.

**Use these two from now on; the old forms are in `held/older-form/` and still apply on `dc8f618d28a3` and before:**

| File, in `slice-patches/` | sha256 |
|---|---|
| `cut-1-WORDING-B-no-result-yet-ON-c31cb695c.patch` | `b33881b1dab2b7f79fa567abbf9672fcc4cec433f1e40e4de91fc3382e02df56` |
| `held/ONE-PULL-REQUEST-cut-1-with-1C-and-1D-ON-c31cb695c.patch` | `9949676948b2604d628d775de846a7be9330a14ec53320de34fd089a140e87e4` |

**Checked:** in both files the added and removed lines are the same as in the old form, file by file (23 and 26 files); only the lines around them and the positions moved. Every other patch applies unchanged, same sha256.

- **The stack, trees in order:** joined `25b64c6f2fe8`; 2 `1d5948dc0749`; 3 `a0112b28f2f7`; 4 `aa254e89091e`; 5 `a7f05d36c05c`; 6 `3d299c817b75`; 7 `c3b041b5a21c`; 8 `04949d5e43c5`; 8B `1feeea47c271`; 9 `18155fa2eca5`; 10 `e7ea75a5461e`; 11 `ad44ddf197f3`; the test-only patch **`34157d2725b4535d4d0b99bc7cfeca6cfd98acaa`**.
- **One at a time:** cut 1 `5b6c6e0719d3`, 1C `f09bcd0b76c8`, 1D `f484e5d28904`, the test `48fdf8c21a4d`.
- **Ledger:** each patch on its parent, exit 0; `switchLedger.test.mjs` exit 0 on cut 1, on the joined file and on the stack; the whole stack as one change against main, exit 1, as before.
- **What #948 does near mine:** it decides whether a late answer to a reopened Warm-Up is kept. It is in `ingestOneSubmission`; cut 1's turn-in is a separate path and does not call it.

**The browser list is not restarted.** It runs on `dc8f618d28a3`, tree `634e01a55a76`: 2 of 80 finished, both pass. **After it, on the newest main:** the jobs that use the teacher-workflow harness (`fakeServer.js` changed, so the journeys, `recoveryHoldJourneys` among them), and any job that loads the student or teacher bundle: the generated Path manifest changes there by a release id, a hash and a date. **Not yet run on `c31cb695c453`:** the platform suite, tests/tools, plain checks, rules and emulator suites. They wait for the machine, because two browser jobs are running.

## 2026-12-23, 16:18 UTC: every check without a browser is green on main `dc8f618d28a3`; the 80 browser jobs are running

Tree `634e01a55a760fa0c6d5aad56ea97857b97e62ae`, all thirteen patches. Each exit code was read at once; **all are 0:**

- **Platform suite, four shards:** 22,368 tests, 22,366 pass, 0 fail, 2 skipped. **tests/tools:** 2,031 of 2,031.
- **Plain checks:** path release, seeds, authority, DOK, quality, coverage, SAT, ACT, TSIA2 (two), CCMR; V5 validator, authoring boundary, legacy source, theme colours, answer acceptance; build, first-load budget, `build:firebase`, lint.
- **`test:rules`:** 483. **Emulator suites, one at a time:** the Recovery, answer draft, misconception and grade-write files 42; grade authority 14; Test Cycle certification 41; district jobs 15; callable isolation 5; callable boundaries 108.
- **First load, stack against main, by content with file names held still, compressed:** sign-in 6 bytes smaller (39 raw), student Home 311 smaller (77 raw), teacher Home 309 smaller (160 raw). Nothing is added; the baseline is not touched.

**Exit 1, as before:** the switch ledger of the whole stack as one change; each patch on its parent is 0.

**Running:** all 80 browser jobs on this tree, in CI's fonts, rig `0464cf0ad`, two at a time, started 16:17 UTC. Then nightly.

## 2026-12-23, 15:58 UTC: cut 3's wrap is needed in CI's fonts too; the full platform suite is green on the new main

**Cut 3 stands, unchanged** (sha256 `13c096d7…`). Its live tile on teacher Home, base `dc8f618d28a3`, tree `634e01a55a76`, text drawn in Liberation Sans as on CI, math fonts served:

| Text size | Window | With cut 3 | The same page without the two lines |
|---|---|---|---|
| 100% | laptop and phone | no name cut, headline beside the name | the same: the wrap does nothing |
| 200% | phone, 390 wide | no name cut, headline under the name | all 8 names cut: "Gray Ellis" gets 99 of the 149 pixels it needs |
| 200% | laptop, 1366 wide | 7 of 8 names whole; one name wider than the whole tile is still shortened (231 of 244 pixels) | all 8 cut: "Gray Ellis" gets 41 of 168 |

"Blake Ortiz", put into the same tiles, is cut at 200% without the lines and whole with them. No sideways scroll on the phone at either size (not measured on the laptop). So the red first seen in Inter was real.

**How it was measured:** the repository's invented school (`tests/browser/teacherWorkflow`, `?reset=1&recovery=p0`), both classes in session, four students with "No lesson open" in each. The script opened Home and pressed each class; it scrolled only for the pictures, and set the browser's default text size to 32 pixels for 200%. "Without" is the same page with the old two styles put back by a style tag, not a build of main. Run through `ci.mjs` (rig `0464cf0ad`, block proved) from a throwaway copy, never offered. Pictures, in CI's fonts: `pictures/ci-fonts/live-tile-*`.

**Full platform suite on `dc8f618d28a3`:** four shards, exit 0 each: 22,368 tests, 22,366 pass, 0 fail, 2 skipped. tests/tools exit 0. The plain checks, rules and emulator suites are running; the 80 browser jobs follow.

## 2026-12-23, 15:22 UTC: main is now `dc8f618d28a3`: every patch applies unchanged; the browser list moves there

Read from `git ls-remote`: `dc8f618d28a3abd9c4eacbcfd8cffc52409ca311` (#936 and #946). **No patch of mine touches a file those two change**, nor any file changed on main since `c9734b4b6bbe`. No clash, no file re-cut, no sha256 changed; every apply exit 0:

- **The stack, trees in order:** joined `c662a6ceeef3`; 2 `d3c80e32e477`; 3 `9f51ecd80c98`; 4 `8e8855b15c50`; 5 `c01ee3182545`; 6 `48cd49139dd3`; 7 `afb2c1c0e933`; 8 `c760ce9fe8e0`; 8B `3c23ff78fcb5`; 9 `e0c651d075a8`; 10 `0087ee0b5381`; 11 `329fb8773004`; the test-only patch **`634e01a55a760fa0c6d5aad56ea97857b97e62ae`**.
- **One at a time:** cut 1 `58adbd679ca7`, 1C `0b68556a293c`, 1D `b5214fea8a79`, the test `b62876e9d13f`.
- **Ledger:** each patch against the one before it, exit 0, thirteen of thirteen; the whole stack as one change against main, exit 1, the same 4 and 8 hunks as before.

**Browser jobs:** 10 of 79 were finished on `c9734b4b6bbe` (tree `6b48a610d996`, CI's fonts, all pass), under a quarter, so by the ruling the list was stopped and starts again on the new main, all 80, rig `0464cf0ad`.

**Running there first:** the full platform suite, because #946 changes answer checking that Recovery's grading uses; tests/tools; the plain checks; first load by content; `test:rules`; the Recovery, grade and Test Cycle emulator suites, district jobs, callable isolation and boundaries. Then the browser jobs. Beside them, once the platform suite ends: cut 3's live tile measured in CI's fonts, through `ci.mjs`, from a throwaway copy that is never offered.

## 2026-12-23, 14:59 UTC: the math fonts load in my browser jobs; no further result waits

By the lanes lead's ruling of 14:58. My worktrees do reach `node_modules` through a symlink, but `ci.mjs` resolves it and mounts the real folder inside each job's own copy of the tree, so the servers there see a folder. Checked on the running jobs, not only read: one request for `mathlive/fonts/KaTeX_Main-Regular.woff2` to each server, inside its sealed network. The teacher-workflow harness (port 5188) and the plain server (5199) both answered 200, `font/woff2`, 26,272 bytes. I asked for the file; I did not ask the page which font a formula is drawn in. The mount is the same for every job of this runner.

- **Browser jobs:** none waits for this reason.
- **My older pictures and measurements** came from other servers over a symlink, most with the folder check turned off, and I have not proved the math fonts there. They are not counted already, because of the text font. They will be taken again on a tree with a real copy of `node_modules` and both kinds of font checked in the page.
- **In CI's fonts so far:** 6 of 79 finished, all pass.

## 2026-12-23, 14:37 UTC: the font ruling settled; one line of cut 3 rests on a red seen in Inter

**Correction to the entry below:** Inter is not always the easier font. Most student and teacher screens ask for "Segoe UI", which CI draws in Liberation Sans, narrower than Inter; `system-ui` text is wider on CI. So a red in Inter may be false too.

**Where it touches my work, once:** cut 3 (unchanged, sha256 `13c096d7…`). On a phone at 200% text the longer headline cut "Blake Ortiz" to "B…" on teacher Home's live tile, drawn in Inter. So the cut also lets the headline go under the name when both do not fit (`LiveClassMonitor.jsx`, `nameRowStyle` and the headline's span). **To do in the next pause of the browser run:** measure that tile in CI's fonts, with and without those two lines. The wrap acts only when the two do not fit, so I recommend it stays; nothing is held or changed. No other cut was changed because of a layout red. No patch changes monospace text.

**Browser jobs in CI's fonts,** rig `933dde7ac`, tree `6b48a610d996` on `c9734b4b6bbe`: started 14:16 UTC; each job's log says DejaVu Sans; 2 of 79 finished, both pass. The next round uses the rig at `d0076d4e5`. `interactive-capability-certification/certify/capabilities` passed in Inter and is kept (it measures nothing on the page).

**Mains with a green CI run, as the lead reports:** `c9734b4b6bbe` (51305968648) and `480698680928` (51336252151).

## 2026-12-23, 14:18 UTC: my browser results were drawn in the wrong font and are NOT COUNTED; the run starts again

By the lanes lead's ruling of 14:12: these containers draw in Inter, CI in DejaVu Sans, which is wider. I had not set `FONTCONFIG_FILE`, so I am affected.

**Not counted, neither pass nor fail (drawn in Inter):**

- The browser jobs finished on base `c9734b4b6bbe`, tree `6b48a610d996`: all of the accessibility certification (large text, teacher large text, contrast, targets, keyboard sweeps, focus not obscured, the math tools lab, the new teacher view) and `live-challenge-option-b/browser`. None was red.
- The 21 student-teacher-journeys jobs on the older base `2e9ff54b9927`, `recoveryHoldJourneys.mjs` among them: most of the drivers in those jobs measure boxes, so I do not split them. All run again.
- My own measurements: every "no sideways scroll" beside my pictures; the headline of cut 3 that goes under the name on a phone with large text; the pop-up's 53%, 17% and 18% of the window; and the polish rows on words that run together, wrap or run out of their box ("OriginaRecoveryFinal", "ClassworkPracticeDOL", "1/6 ANSWERED", the question card titles, the "Establishing Baseline" pill, columns cut off on a phone).
- **Every picture in `recovery-turn-in-build/pictures/`, `pictures/held/` and `visitor-walk/` is drawn in Inter.** The words in them stand; the fit does not.

**Kept, labelled "drawn in Inter" (reads behaviour or data only):** `interactive-capability-certification/certify/capabilities`, whose driver measures nothing on the page, if it passes: it was running when the ruling came and is left to finish.

**Not affected:** every check without a browser, on all three mains.

**Running next:** the other 79 of the 80 jobs, all from the start, with the rig at `933dde7ac`, on the same tree and base (`6b48a610d996` on `c9734b4b6bbe`, the newest main with a green CI run). Then my own measurements and the owner's pictures in CI's fonts.

**Main is now `0d0883f236ff`** (#944). Every patch applies there, exit 0, nothing re-cut. The stack: joined `a596b31e9216`; 2 `a18b28d53531`; 3 `b54b12cbecec`; 4 `401492378bac`; 5 `ac43439ab636`; 6 `afc409fcda8f`; 7 `28df0194b6b4`; 8 `8ee41ec35dcf`; 8B `ddeeea7878c5`; 9 `23b8a400b298`; 10 `c2a89acb4ace`; 11 `12c83303a256`; test-only `eb1807009e52`. One at a time: `3b8048f88246`, `af36b2b01234`, `f3739fc399fd`, `e3f87dfb83aa`. No check has run on that base yet.

## 2026-12-23, 13:34 UTC: every check without a browser is green on the two newest mains

Each exit code was read at once.

**Base `474dd9eef5ed`, tree `8a9c1d531262`, all exit 0:** tests/tools 2,031 of 2,031; the platform files near the patches and those #942 changed, 1,856 of 1,856 (`switchLedger` among them); path release, seeds, authority, DOK, quality, coverage, SAT, ACT, TSIA2 (two), CCMR; V5 validator, authoring boundary, legacy source, theme colours, answer acceptance; build, first-load budget, `build:firebase`, lint. The full platform suite was not run on this base.

**First load there, stack against main, by content with file names held still, compressed:** sign-in 7 bytes smaller (39 raw), student Home 312 smaller (77 raw), teacher Home 309 smaller (160 raw). Nothing is added; the baseline is not touched.

**Base `480698680928`, tree `51c8126cccf1`, all exit 0, one emulator suite at a time:** `test:rules`; seven emulator files 53 of 53 (turn-in, platform failure, answer drafts across devices, misconceptions, Test on hold, device report bounds, grade writes); grade authority 14; Test Cycle certification 41; district jobs 15; callable isolation 5; callable boundaries 108. While the first of these ran, the plain checks for the newer main ran beside them; those use no emulator. #942 changes no server function and no rule, so the emulator suites are not run again on `474dd9eef5ed`.

**Browser jobs, base `c9734b4b6bbe`, tree `6b48a610d996`:** taken up again at 13:32 UTC, 17 passed before, 63 to go, two at a time. After them: the emulator-backed jobs nearest Recovery on the newest main, then nightly.

## 2026-12-23, 13:20 UTC: main is now `474dd9eef5ed`: every patch applies unchanged

Base change by the lead's ruling of 13:16 (#942, `474dd9eef5ed02152dbe2b71477019801cc1e3ea`, read from `git ls-remote`). **No patch of mine touches `src/App.jsx`, `src/app/lazyScreens.js` or `vite.config.js`**, nor any other file #942 changes. Every apply exit 0, no file re-cut, no sha256 changed:

- **The stack, trees in order:** joined `6bfeffdfce56`; 2 `d885baa92822`; 3 `25690bb1270c`; 4 `c6a23848f1a5`; 5 `3bba6b631301`; 6 `d9df3b96c987`; 7 `6ffd133e6d42`; 8 `8a512d9ee4b8`; 8B `28c448db520a`; 9 `be9611585e5e`; 10 `6a0b30785840`; 11 `c00af1175d8b`; the test-only patch **`8a9c1d531262d7155764bb53e30418b2f20af1af`**.
- **One at a time:** cut 1 `6c2a7a72f0f5`, 1C `a0aa38d67d8d`, 1D `1b5180bd3dc2`, the test `92bac1cf007d`.
- **Ledger:** each patch against the one before it, exit 0, thirteen of thirteen; the whole stack as one change against main, exit 1, the same 4 and 8 hunks as before.
- **Running there now, not finished:** tests/tools, the platform files near the patches and those #942 changed, the plain checks, first load by content.

**Done on base `480698680928`, tree `51c8126cccf1`, each exit code read at once, all 0:** tests/tools 2,031 of 2,031; 144 platform files near the patches 1,813 of 1,813; the plain checks, build, first-load budget, `build:firebase`, lint; `test:rules`. The emulator suites are running there.

**Browser jobs, base `c9734b4b6bbe`, tree `6b48a610d996`:** stopped at my two-hour limit with 17 of 80 finished, all pass. Two phone keyboard jobs were cut off part way and start again. The run is taken up after the emulator suites.

## 2026-12-23, 12:58 UTC: main is now `480698680928`: every patch applies unchanged

Base change by the lead's ruling of 12:55 (#943 and #902; it takes the place of `5e709c6d28ac`, where the tools tests and plain checks were not run). The full id is `48069868092857b38a79a375f80ecead12663f8c`, so the 12-character form is `480698680928`. **None of my patches touches `functionsCommon.js`, `testCycleFunctions.js` or `firestore.rules`.** They do touch five other files under `functions/`, so the rules and emulator suites run again. Every apply exit 0, no file re-cut, no sha256 changed:

- **The stack, trees in order:** joined `4c8f170cc77f`; 2 `c44c43a84bda`; 3 `738d7e5ccbc8`; 4 `7ae5bbbcc7d0`; 5 `35ddc54f80b9`; 6 `faf490c7f595`; 7 `a71f4ac61386`; 8 `5d5be99fb110`; 8B `426b058b07c4`; 9 `7ccb7eff97db`; 10 `988e86075008`; 11 `16a77127c846`; the test-only patch **`51c8126cccf16bd31c03b016ea49499a34c6cb48`**.
- **One at a time:** cut 1 `85b778b83d94`, 1C `4d0b9629c200`, 1D `c6ba56af3afa`, the test `db8cd7a17249`.
- **Ledger, each patch against the one before it:** exit 0, thirteen of thirteen. **The whole stack as one change against main: exit 1** (4 hunks without a box, 8 recorded hunks gone), as reported before: later cuts change lines earlier ones recorded. One pull request per patch passes; a single pull request needs a joined ledger, which I can cut.

**Queued on that base, not yet run:** tests/tools, 144 platform files near the patches (`switchLedger` among them), CI's plain checks, `test:rules`, the emulator files that read a changed file, grade authority, Test Cycle certification, district jobs, callable isolation and callable boundaries. Then the emulator-backed browser jobs nearest Recovery.

**Still on base `c9734b4b6bbe`, tree `6b48a610d996`:** 16 of the 80 browser jobs finished, all pass, 64 to go. My background task has a two-hour limit, so the run is taken up again after the checks above; what passed is not run twice. Main alone on `c9734b4b6bbe` is green in CI (run 51305968648, as the lead reports).

## 2026-12-23, 11:40 UTC: main is now `5e709c6d28ac`: every patch applies unchanged

#940 changes four files, none of them mine (`functionOperationsMath.mjs`, its ledger file, a note, a tools test). Every `git apply --index` exit 0, no file re-cut:

- **The stack, trees in order:** joined `c7b6fb301812`; 2 `600eb04b7185`; 3 `d1905137b7fd`; 4 `0b1311e6644c`; 5 `5cbf5d3da202`; 6 `aaf892eef518`; 7 `41a918d8e31d`; 8 `ead8badf78c2`; 8B `edb06c0cc519`; 9 `9b95444cd369`; 10 `122756fd07fe`; 11 `adccd25009c5`; the test-only patch **`fa89f4c5ba236bad832fb99b1419afdd2e09aee4`**.
- **One at a time:** cut 1 `0e585562985e`, 1C `09a2ee2122dc`, 1D `9fe47075977f`, the test `21dba0cf4c48`.
- `tests/platform/switchLedger.test.mjs` on the stack there: exit 0.
- **To do there when the browser jobs end:** tests/tools, CI's plain checks, and the one platform file that opens the changed code (`algebra2RichReviewTools`).

**Finished on base `c9734b4b6bbe`, tree `6b48a610d996`:** platform shard 1 again, exit 0, 5,708 of 5,708; so the full platform suite has no red left on that code. The whole turn-in emulator file, exit 0, 27 of 27. Audit one confirms the three IN-ORDER files and takes the test-only patch.

**Running on that same base, not restarted (the lead's ruling):** the 80 browser jobs; 2 finished, both pass.

## 2026-12-23, 11:08 UTC: everything CI runs without a browser, on the new main: one red, its cause mended

On tree `31594f6cf892` (main `c9734b4b6bbe` with all the cuts; the final tree `6b48a610d996` has the same code, the ledger rows in order and more tests). Each exit code was read at once.

| What | Exit | Result |
|---|---|---|
| `tests/platform`, four shards | 1, 0, 0, 0 | 22,260 tests, 22,257 pass, 1 fail, 2 skipped. The fail is the ledger row order, mended; shard 1 runs again on the final tree |
| `tests/tools` | 0 | 2,029 pass |
| Path release, seeds, authority, DOK, quality, coverage, SAT, ACT, TSIA2 (two), CCMR | 0 each | |
| V5 validator, authoring boundary, legacy source, theme colours, answer acceptance | 0 each | |
| `npm run build`, first-load budget, `build:firebase`, lint | 0 each | within the baseline; the baseline is not touched |
| `test:rules` | 0 | 455 pass. Part of it ran while my own short emulator runs did, which the one-suite rule forbids; it was green all the same |
| Recovery emulator files (turn-in, platform failure, answer drafts, misconceptions) | 0 | 34 pass |

**First load, stack against main `c9734b4b6bbe`, by content, file names held still:** sign-in 7 bytes smaller compressed (39 raw), student Home 312 smaller (77 raw), teacher Home 309 smaller (160 raw). Nothing is added. Smaller because the bundler now joins two small files into others (`gradeEvidence` and one of the two `sectionRecoveryService`).

**Still running or to come, on `6b48a610d996`:** the whole turn-in emulator file with the three new cases, shard 1, the 80 browser jobs, then nightly.

## 2026-12-23, 11:10 UTC: a damaged saved answer, seen in Recovery's own emulator run; what the student and teacher read

**The test-only patch has a new form; use this one.** `slice-patches/held/TEST-ONLY-damaged-saved-answer-is-held-AFTER-CUT-1C.patch`, sha256 `15a51eaa2a0036ddeea2f5a8d92153a424e9929bade3e2ca20d29898cb5c3563`. Tests only, last in the stack. Final tree on `c9734b4b6bbe`: **`6b48a610d996f863b427f0759ad3c6f169edf7ee`**. One patch at a time (cut 1, 1C, 1D, then this): `3218d7229533`. The first form is in `held/older-form/`: its "too long" case passed on the old main too, so it did not test #939's change.

- **In the emulator** (`tests/integration/sectionRecoveryTurnIn.test.mjs`): a Complex Plane Lab lesson, Recovery started, the answer saved as the page saves it, the final date passed, the real one-minute job run. Cut short: held, no score, reason `unreadable-response`. Too long: held, no score, `oversize-response`. Whole: completed, 100. With `toolResponseContract.mjs` from before #939, the first two are red and the third green. The new cases run alone: 3 pass; the whole file is running.
- **In the platform test:** the same two, and one the device already marked as too long. Each was run alone and seen red: the first two on the file from before #939, the third with the mark dropped.
- **Old tests in those two files:** nothing they assert is changed; the emulator file's `lesson` and `begin` helpers now take the questions to use.

**What they read, with cuts 1 to 11 on, after the close** (printed from the app's own models; the sentence in the page's panel is read from `SectionRecoveryRunner.jsx`; not seen on screen):

- **Student:** badge "Under review"; heading "Recovery submitted."; "Your completed Recovery work has been saved. MathMaster could not grade one or more required questions, so your Recovery is being held for review."; "Nothing you did caused this, and nothing MathMaster could not grade will count against you. Your teacher will let you know what happens next."
- **Teacher:** "Held for review — MathMaster could not grade one or more questions"; "MathMaster has work from the student that it could not grade."; DOL Q1 "Needs your review — not counted against the student", "MathMaster could not read the student's saved answer."; "Review it, then extend the student's final submission date (it has passed, so they could not answer one) and then issue a replacement question, or keep the original score. Until then no Recovery score counts, and Classroom and Grade Export wait."
- **Whose words:** only "Classroom and Grade Export wait." is mine (cut 11). The rest is main's.
- **One thing to weigh, nothing changed:** "Recovery submitted." and "Your completed Recovery work" are said to a student who never pressed Submit: time ended, and the server turned it in. True enough to stand, but not exact.

**Two more of main's changes reach Recovery** through the shared graders, #930 and #932. From audit one, not run by me: of 931,993 answers on shipped boxes 14 change, all bracketed unfinished sums now refused, as #932 intends. In `literalWorkspace.mjs` (#939) only the reason stored with a held answer differs.

## 2026-12-23, 11:00 UTC: CORRECTION: the two re-cuts of 10:35 are wrong in row order; take the ones below. One small test added

**What was wrong.** I put my 19 ledger rows above main's two instead of in key order. The ledger's own check exits 0 on that, and audit one confirmed the files, but `tests/platform/switchLedger.test.mjs` is red ("one entry per line, sorted by key"). The full platform suite caught it. Main's two rows are still word for word the same. The wrong files are in `held/older-form/DO-NOT-USE-…`.

**1C has a new form too**, for landing one patch at a time: in key order, a row of main's falls between its lines. In all of them, only the one ledger file differs from the audited patches.

| | Patch, in `slice-patches/` | sha256 |
|---|---|---|
| Joined cut 1, 1C, 1D | `held/ONE-PULL-REQUEST-cut-1-with-1C-and-1D-ON-c9734b4b6-IN-ORDER.patch` | `3ffed0d301d215000704653f4f9a5c618e090616a8475210d3f3bf2578aed7d3` |
| Cut 1 alone (never without 1D) | `cut-1-WORDING-B-no-result-yet-ON-c9734b4b6-IN-ORDER.patch` | `c63388a59ecdae7cf0f1cb3f5a7a005cc268207e4903d0eeac01369a1e33e159` |
| 1C, after cut 1 alone | `held/cut-1C-HELD-recovery-tries-used-up-ON-c9734b4b6.patch` | `efcb5b03ee59bd347ce0e5e5133e93b29e85d675fbc32c58396a9d994e6bb2d6` |
| Test only, after cut 1 | `held/TEST-ONLY-damaged-saved-answer-is-held-AFTER-CUT-1.patch` | `62d74abc3d0a2ff9163c4eb3f06414b227266b285061e3eb83058dd5ac5d3bbb` |

**The stack on `c9734b4b6bbe`, each exit 0:** joined `ca254ef9c32e`; 2 `508198e2b180`; 3 `b3fa88609684`; 4 `abca90462223`; 5 `ae656637e15a`; 6 `fba7bdc51cf5`; 7 `5039f37886ea`; 8 `c4dc0b640e64`; 8B `b7adcebeed59`; 9 `77371b80e67d`; 10 `23c08c881b20`; 11 `6ecdfbae75f1`; the test **`9c5d6f449647bac3ec315eae23690cefb9cc9097`**. One at a time: cut 1 `9c144d45f828`, 1C `07cc4ee544a0`, 1D `cc377654507f`, the test `4baee3280b45`. Ledger exit 0 for joined, cut 1 and 1C; the ledger's test passes on the stack (14) and on 1C.

**A second correction: #939 does reach Recovery** (audit one; I had said it does not). `recoveryAnswerDraft.mjs` calls `normalizeToolResponse`, which #939 changed. A saved tool answer that was cut short or too long used to be read as empty and scored 0; now the Recovery is held for a teacher. That is better for the student and needs no change in my patches.

**The new test** keeps it so. It adds one test to `tests/platform/recoveryToolFamilyServerGrading.test.mjs` and changes no old one. Broken three ways, red each time, the other three tests green: main's file from before #939; the too-long mark dropped; the cut-short text emptied. Restored: 4 pass.

**Ran on `31594f6cf892`** (the same code; only the ledger order and the new test differ): `tests/platform` 22,260 tests, 22,257 pass, 1 fail (the row order above), 2 skipped, shard exits 1, 0, 0, 0; `tests/tools` 2,029 pass, exit 0. Plain checks, builds, rules, emulators and first load are still running there. **Next, on `9c5d6f449647`:** shard 1 again, then the 80 browser jobs, then nightly.

## 2026-12-23, 10:35 UTC: on the new main `c9734b4b6bbe`: two re-cuts, in one ledger file only; the whole stack applies

**Why two re-cuts.** Main's #939 made the ledger file for `functions/gradingFunctions.js`, which cut 1 also makes. The two new files add my 19 rows above main's two. Main's lines are untouched (19 added, 0 removed), and every other line of both patches is the same as before. No existing check is edited that the old cuts did not already edit.

| | Patch, in `slice-patches/` | sha256 | Tree on `c9734b4b6bbe` | Ledger |
|---|---|---|---|---|
| Joined cut 1, 1C, 1D | `held/ONE-PULL-REQUEST-cut-1-with-1C-and-1D-ON-c9734b4b6.patch` | `2c137b77865d2b60f887377b2d5d268291951fc735688482e8202d275c517f9a` | `9adc550526f3` | exit 0 |
| Cut 1 alone (never to land without 1D) | `cut-1-WORDING-B-no-result-yet-ON-c9734b4b6.patch` | `57f5af9fbc049fde7c4aeb31d2aa7ae7701ec332925f09630e5a888826f5c303` | `debbc4490ee8` | exit 0 |

**The stack, every file but the first unchanged, each `git apply --index` exit 0** (`apply-in-order.sh`, exit 0): joined `9adc550526f3`; 2 `c80a1aa276c6`; 3 `f4b8791ae933`; 4 `5f837a466185`; 5 `43233b4a2840`; 6 (one pull request form) `c44a882e4dbe`; 7 `ebd11bf645e5`; 8 `c098613efd34`; 8B `254d1098746c`; 9 `39ebc8acc472`; 10 `d0454b57ce7c`; 11 **`31594f6cf89298809166b7f8eccea6060244e7b2`**.

- **Alone on the new main, unchanged:** cut 2 `4eeceb39420f`, 3 `5712f6b7f006`, 7 `05c33a5cf2e5`, 9 `2eb42688b501`. On the new cut 1: 1C `8c2b10956ae7`, then 1D `38bdcda1dad3`. The others need the cuts before them, as they always did.
- **Files of mine that main changed:** `functions/gradingFunctions.js` and its ledger file, no other. My code still goes in cleanly. Main now has the server refuse a device's own mark in `submissionIngestion.mjs`; Recovery is marked by `serverResponseGrading.mjs`, which main did not change, and never goes that way. That is from reading; the emulator run below is the check.
- **CI's jobs:** 80 for this stack now (78 before; `work-view-matrix` and `work-view-opener-cover` are new in the rig's list). Main added one step to `student-teacher-journeys.yml`. Main changed `App.jsx` and `QuestionEngine.jsx`, which most jobs open, so I call none untouched and run all 80.

**Not done on this stack yet, all queued:** `tests/platform`, `tests/tools`, CI's plain checks, rules, the Recovery emulator files, first load, the 80 browser jobs, the nightly jobs. Until they are in, Recovery is not proven in CI's browser checks.

**On the old base only (`4e073354fe94` on `2e9ff54b9927`), through `ci.mjs`:** 20 of 21 journey jobs finished, 19 pass. `recoveryHoldJourneys.mjs` exit 0 inside CI's own job `teacher-case-review`. The one red, `teams-family-emails`, is the known local result: `teamsEmailPage.mjs` and `teamsReportCardPage.mjs` exit 9, `REACHED` lines only, every check ok. `pass3-student-journeys` was still running. The other jobs will not be run on that base.

## 2026-12-23, 08:49 UTC: every tree I have reported, checked again; the script fixed

**One report was wrong: "all fourteen, `47fffd398dac`".** Every other tree is right.

**The new script,** `recovery-turn-in-build/apply-in-order.sh`, applies each patch by itself, reads its exit code at once, and stops at the first failure. With `EXPECT=<tree>` it also refuses a tree that differs. Shown failing twice: on my false fourteen it stops at cut 6, script exit 1; given a wrong tree it says DIFFERS, script exit 1.

**Checked again with it, all exit 0, and each tree is the one I had reported:**

| Base | Trees |
|---|---|
| main `761c10b81bf7` | cuts 1, 2, 3, 4 and the four: `861627a905a7`, `b51f4ba9dce3`, `389bb1dd11f7`, `2bd33b1dcd99`, `148daecb7878` |
| main `e9327740c` | the four `ba4eda619f96`; 5 `96996f09d88a`; 6 `931348f34664`; 5 and 6 `89036b8e774f`; 1C `21f2ff541a17`; 9 `155c2aaf104a`; 7 `9d614b890f04`; 8 `303cf52c21d8`; 8B `a989ab09d43c`; the older 7 and 8 `459f9eba9f0e`, `384d4175f736` |
| main `e9327740c`, where suites ran | nine patches `580d029d69ad` (full suite, 22,188 pass); ten `7ab62a873e87` (461 files, 5,966 pass) |
| main `2e9ff54b9927` | the four `bafa8b88e1cf`; **all ten `1ab7277a6697` (full suite, 22,198 pass)**; **eleven with 8B `4a56aac14482`**; with cut 10 `4fa0fe2b68d5`, with 11 `03f1c27a38e8`; 1 with 1D `9438f4065afb`; joined `bf6ea3f2c5b9`; joined with 2 to 5 `8e52018bc1cd`; and the new 6 `a3e4bd2435d3`; **the stack `4e073354fe94`** |

- **Audit one also rebuilt, by itself:** `ba4eda619f96`, 5, 6, 5 with 6, 1C, 9, 7, 8, 8B, `7ab62a873e87`, `4a56aac14482`, cut 10, cut 11, 1D and the joined patch.
- **Suites and first-load figures** were taken in checkouts of those same trees, so they stand. The two-teacher run on the real rules was on `03f1c27a38e8`, which holds cuts 1 to 11 without 1D.
- **First load has not been measured on the final stack `4e073354fe94`.** I will, once the browser jobs leave the machine free.

## 2026-12-23, 08:47 UTC: CORRECTION: my "all fourteen" was twelve; the stack rebuilt, with cut 6 cut again

**What I said, and what was true.** In the entry below I wrote that all fourteen patches apply on main, each exit 0, tree `47fffd398dac`. That was wrong. Cuts 6 and 11 had failed to apply, so that tree held twelve. My script read the exit code after another command had run, which the owner's rules forbid, and it hid the error text. Audit one found it by rebuilding.

**What that touches:**

- The green run of `recoveryHoldJourneys.mjs` (450 checks) and the 17 browser journeys were on the twelve, without cuts 6 and 11. Audit one ran the hold journey itself on the whole stack, with 1D, and it never fails there on "incorrect". I am running all of it again on the real stack.
- CI's jobs that had passed on that tree are thrown away.
- Earlier trees (nine, ten, eleven patches) were rebuilt by audit one from the files and matched.

**Why cut 6 failed:** cut 6 and 1D each add a row at the same place in one ledger file. So cut 6 has a second form, for the one pull request:

| | Patch, in `slice-patches/held/` | sha256 |
|---|---|---|
| Cut 6, to take | `cut-6-HELD-recovery-limit-said-ON-THE-ONE-PULL-REQUEST-FORM.patch` | `7e9aa97ce94ef9e0039dbcd35ee8a18672c2fbf77d95d699b0ce09a23e901de5` |
| Cut 6, as audited before, only if 1D were not there | `older-form/cut-6-HELD-recovery-limit-said-ON-THE-FOUR-WITHOUT-1D.patch` | `85d523712414f28f157dbc067c1505fd0ef2789f750c7f760e4506c7ededc62a` |

Its code, tests and words are the same; one ledger file differs. Ledger exit 0 on its base.

**THE ORDER, on main `2e9ff54b9927`.** Each line was run by itself with `git apply --index`, its own exit code read at once, stopping at the first failure. Every one is exit 0:

1. `held/ONE-PULL-REQUEST-cut-1-with-1C-and-1D.patch`
2. `cut-2-gradebook-recovery-rows.patch`
3. `cut-3-WORDING-B-no-lesson-open.patch`
4. `cut-4-gradebook-after-final-deadline-ON-TOP-OF-CUT-2.patch`
5. `held/cut-5-HELD-gradebook-part-headings.patch` (tree `8e52018bc1cd31e86eba36bca16e5acad88423a5`)
6. `held/cut-6-HELD-recovery-limit-said-ON-THE-ONE-PULL-REQUEST-FORM.patch` (tree `a3e4bd2435d323732321324a5c28c0f788731308`)
7. `held/cut-7`, `cut-8`, `cut-8B`, `cut-9`, `cut-10`, `cut-11`, in that order (tree **`4e073354fe94a80804ee2481e208a16b0c2f84fe`**)

Also checked there: cuts 7 to 11 come off again cleanly, one by one, and the code of every cut is found in the tree. The 94 tests in the platform files my patches change pass.

**Running now, on that tree:** CI's own browser jobs for these changes, with the shared runner (`ci.mjs --base origin/main`), journeys first. Main alone is green in CI's run 51261092933. The three nightly jobs are run on main and on the stack. Then the full platform suite.

## 2026-12-23, 07:58 UTC: CUT 1 MUST NEVER LAND WITHOUT CUT 1D; cut 10 again; cut 11

### Cut 1 alone turns a CI browser check red, and the check is right

**My miss:** I had never run the browser journeys on cut 1. `tests/browser/teacherWorkflow/recoveryHoldJourneys.mjs` on main `2e9ff54b9927` alone: exit 0. With my patches: exit 1, findings S1 and T2, "the student never reads 'incorrect'".

**Why.** Cut 1's line on the Recovery page ended "A question with no saved answer counts as incorrect." MathMaster leaves out, or holds, a question it cannot show; that one has no saved answer either, and is never marked wrong. For it the sentence was untrue.

| | Patch, in `slice-patches/held/` | sha256 | Tree after, on main `2e9ff54b9927` |
|---|---|---|---|
| **1D**, on cut 1 | `cut-1D-HELD-blank-earns-no-credit-MUST-TRAVEL-WITH-CUT-1.patch` | `dcded94f47a32f539ca7a6162a3d0bdf8f835112ac4346a26614a277cab14d3a` | `9438f4065afb9d61c6da345ad52e901a9fbd419d` |
| **One pull request:** cuts 1, 1D and 1C, with their ledger rows joined | `ONE-PULL-REQUEST-cut-1-with-1C-and-1D.patch` | `e3d5b00fc529fd3ec3cf20933055072bc9aebaaf90e0893f177eefb324d8b8b1` | `bf6ea3f2c5b9b0208a580f2f006b12404810f75d` |

- **The new words, for the owner:** "Closes Mon, Dec 21, 11:59 PM. When time ends, your saved answers are turned in. A question you leave blank earns no credit." They replace words approved with cut 1, so they need a yes of their own.
- **The check is not touched.** With 1D on the whole stack: exit 0, 450 checks at every size, no findings. 1D's platform test was red first; now 14 pass. Lint exit 0. Ledger exit 0 on cut 1.
- **The joined patch** has exactly the code and tests of the three, and only ledger rows differ. Switch ledger against main `2e9ff54b9927`: exit 0. Cut 1's own file and hash stand.

**Every other place that says a question without an answer counts as wrong or as 0, on the whole stack:**

| Where | What it says | True there? |
|---|---|---|
| `SectionRecoveryRunner.jsx:737` (on main), the question before Submit | "2 questions have no saved answer and will count as incorrect." | Yes. It counts only what the student left; a question MathMaster could not show is taken out first, and is named in the next sentence as not counting |
| `SectionRecoveryRunner.jsx:911` (on main), under a question | "Every try on this question is used, so it will count as incorrect." | Yes |
| `gradebookClosedWords.js` (cut 4), the gradebook after the final deadline | "The 2 unanswered questions count as 0." | Yes. It speaks of the lesson's own questions, not a Recovery's |
| `SecureExamSubmitReview.jsx:106`, `secureExamNavigationModel.js:652`, `:653` | "Questions left blank count as zero." | Not a Recovery; not mine, not changed |
| The teacher's Recovery notes, class list and notices | nothing of the kind | |

### Cut 10 again, after audit one

**Its find:** the browser keeps old copies of these records and answers from them first, and my page counted that answer. Only the server's answer counts now.

| | |
|---|---|
| sha256 | `53a4ef52828f8326200a3f9ddb30b236d30281cd658f0eb48a967a6330be4131` (same file name; the old hash `7c241d67...` is dead) |
| Base; tree after | main `2e9ff54b9927` with my eleven (`4a56aac14482`); `4fa0fe2b68d557c4e8613e092aaf868db456580a` |

- **Ran:** 7 tests of its own, the new ones red first; 20 of 20 faults red; ledger, lint and build exit 0; first load 0 bytes on all three pages.
- **On the emulators with the real rules, real sign-in and the real app,** two teachers sharing one lesson:

| What was tried | What came back |
|---|---|
| Each teacher reads a record of their own student, by token | 200 and 200 |
| Each teacher reads a record of the other's student | **403 and 403** |
| First teacher opens the lesson from Assignments | 8 in class: 4 working, 4 not signed in |
| Second teacher, on their own class | 3 in class: 2 working, 1 not signed in. The browser asked for their own three records and no other |
| Second teacher, on the first teacher's class button | "0 in class", all zeros: no number of the first teacher's |
| An hour-old copy on the device, then the class starts working | "Checking who is working now…" at 57 ms, 4 working at 255 ms. The false zero never showed |
| No network, for 14 seconds | "Checking who is working now…" throughout |
| One, then two students given to another teacher while the page is open | "Could not check 1 student, so that student is not counted here." / "Could not check 2 students, so they are not counted here." |

Pictures: `pictures/held/live-checking-*`, `live-could-not-check-1-*`, `-2-*`, `live-second-teacher-*`. For "checking", the script added six seconds to every request.

### Cut 11, held: "Grade Transfer" becomes "Grade Export" in the Recovery notes

| | |
|---|---|
| Patch | `cut-11-HELD-recovery-names-grade-export-ON-TOP-OF-CUT-10.patch` |
| sha256 | `9de272bc202e53c3c8441e150237c26957b283cdc64df767de99ceba9a083e6b` |
| Tree after | `03f1c27a38e849c4c53b8feeeb2a0f654230623a` |

- **Words:** "... Until then no Recovery score counts, and Classroom and Grade Export wait." (three places) and "The change is recorded with your name and sent on to Classroom and Grade Export."
- **An expectation moved to the new name, nothing loosened:** `recoveryHoldJourneys.mjs:438` now asks for the new words and also refuses the old name.
- **Ran:** its test red first, then 16 pass; 4 of 4 faults red; ledger, lint and build exit 0; first load 0 bytes.

### Where the whole stack stands

All fourteen patches on main `2e9ff54b9927`: every `git apply` exit 0, tree `47fffd398daccb3b5e296057c6302e565a577a36`.

**Still running:** the browser journeys that touch my files, on main alone and on the fourteen. Until that list is here, every patch of mine is **not proven in CI's browser checks**. The full platform suite has not been run on the fourteen; the last full run was on ten.

## 2026-12-23, 07:13 UTC: cut 10, held: the assignment page's live numbers are true from every screen; answers to rows (B) and (C)

### (A) "0 working now, 30 not signed in"

**The fault is real, and wider than reported.** On the visitors' own demo build (preview `e8dc866bb`, unchanged, behind the proved block), every one of the eight lessons I opened from Assignments said nobody was signed in, not only the lesson in session. Live presence is streamed only behind Home and Classes. The gradebook opens the same page, so by reading it has the same fault there.

| | |
|---|---|
| Patch | `slice-patches/held/cut-10-HELD-live-numbers-on-the-assignment-page-ON-TOP-OF-ALL.patch` |
| sha256 | `7c241d67822fc8485124860200ff2f5875d3157d2fe5396ff38c409146397cde` |
| Base | main `2e9ff54b9927` with my eleven patches (tree `4a56aac1448279504756dfbbdcf8fe20113f6a9d`) |
| Tree after | `688a79665db96ba69d6b985f422003de0f118961` |

- **Now** the page listens to the class it shows while it is open on a lesson that is not closed, and stops when it closes. With the patch, the same lesson reads 22 working now and 8 not signed in; other lessons of that class read 22 on other work. Where a class has nobody there, it still says so.
- **It counts nobody until every student has answered,** so it never shows the false zero while it loads.
- **`useTeacherPresence.js` is not touched.** The design is the assignments and Library lane's. New files: `src/platform/teacher/classPresence.js` and `useClassPresence.js`. Changed: `AssignmentHub.jsx`.

**The new words, for the owner:**

- "Checking who is working now…", while it asks
- "Could not check 1 student, so that student is not counted here." and "Could not check 2 students, so they are not counted here."

| Check | Result |
|---|---|
| Its test, `tests/platform/classPresence.test.mjs` | red without the code; now 6 pass |
| Code broken on purpose | 17 of 17 red |
| Platform files that name the page, its panels or presence | 2,472 pass, 0 fail |
| Lint; switch ledger on its base | exit 0; exit 0 |
| `npm run build`, then `check-first-load-budget.mjs` | exit 0; exit 0, "within baseline" |
| First load by content against its base, all three pages | 0 bytes |
| Full platform suite, all twelve on main `2e9ff54b9927` | **still running** |

- **Cost:** one read for each student of the class each time the page opens over a screen that does not stream them, then one for each change. Over Home and Classes the browser already holds the same records; that is how Firestore is documented to work, not something I measured.
- **Not run:** the emulator with the real rules. The page reads the same records, one student at a time, as Home does today. The two new sentences were not seen on screen: the demo answers at once.
- **For the integrator:** it adds rows to a ledger file of cut 7, so cut 7 comes first.

**Pictures:** `pictures/held/live-from-assignments-before-*` and `-after-*`, laptop 1366 by 768 and phone 390 by 844. The script pressed the lesson in Assignments and scrolled the live section to the middle. No sideways scroll, no page errors.

### (B) "Ready: a student who needs it can recover" above "6 closed" (P55)

**Cuts 7 and 8B cure it wholly.** On a closed lesson with "Show who can recover" pressed, the panel says Recovery has ended, the heading and both chips say "ended", and no question says "ready", above the same closed counts. Seen at 07:02 UTC on the visitors' own build. Nothing is left of it. One sentence stays on purpose: a closed lesson with a question that was never ready still says "Not fully Recovery-ready yet", which is true.

### (C) Words, listed only; nothing cut

**"Grade Transfer", in `src/platform/recovery/teacherRecoveryAudit.js`** (on my stack line 321 is 325):

| Line | It would read |
|---|---|
| 169 | "... Until then no Recovery score counts, and Classroom and Grade Export wait." |
| 170 | the same ending |
| 187 | the same ending |
| 321 | "... The change is recorded with your name and sent on to Classroom and Grade Export." |

**"Certified Recovery family", on the server: the integrator's word is needed.**

| Where | Today | It would read |
|---|---|---|
| `functions/shared/recoveryContentPlan.mjs:334` | "DOL Q1 is not a kind of question any certified Recovery family can recognize yet, so MathMaster cannot make fresh versions of it." | "MathMaster cannot make fresh versions of DOL Q1 yet, because it does not know this kind of question." |
| `recoveryContentPlan.mjs:335` | "Give it a Question Family: "Fix for Recovery" in Pre-Flight, or Edit Questions before students start it." | "Use "Fix for Recovery" in Pre-Flight, or change the question in Edit Questions before students start it." |

**The same words elsewhere, found while looking; not in my files unless the lead says so:** `questionGenerationPreflight.js:607` and `:644` ("certified Recovery family"; a test pins 644), `RecoveryUpgradeModal.jsx:169`, `:183` and `:202` ("Question Family", "checked Recovery family"), and on the server `recoveryCertification.mjs:134` and `:165` and `sectionRecoveryReadiness.mjs:58`, `:60` and `:62`.

## 2026-12-23, 07:02 UTC: cut 8B, held; the full suite is green with all ten on main `2e9ff54b9927`

**Cut 8B** (ruled by the lanes lead): under the grey "Ended" a question no longer says "ready".

| | |
|---|---|
| Patch | `slice-patches/held/cut-8B-HELD-no-ready-under-ended-ON-TOP-OF-CUT-8.patch` |
| sha256 | `b56a37cad0c1a44ae48499842a983ede7e6e85355767c86621671878d6c07490` |
| Base | main `e9327740c`, the four approved patches, cuts 7 and 8 (tree `303cf52c21d8796669f28fbc3c3b62c525d31135`) |
| Tree after | `a989ab09d43c32cf20defc34342f50b5befc1092` |

**The exact words after it, for the owner,** on a closed lesson only:

- "Warm-Up Q1: MathMaster makes fresh versions of this question"
- "Warm-Up Q1: prepared Recovery versions", for a question whose versions were prepared

Unchanged, word for word: an open lesson, Pre-Flight, a lesson with no final date, a section that is not ready, and a question that is not ready. The same function decides it as for the heading and the panel.

- **Ran:** its test was red before the change; now exit 0, 14 pass. 5 of 5 faults red. Lint exit 0. Ledger exit 0 on its own base. Build exit 0. First load 0 bytes against the four.
- **All eleven on main `2e9ff54b9927`:** `git apply` exit 0, tree `4a56aac1448279504756dfbbdcf8fe20113f6a9d`. The 1,145 platform tests in the files that name this panel, the assignment page or Pre-Flight all pass.
- **For the integrator:** cut 8B rewrites rows of cut 8, so in one pull request with it the ledger exits 1. Merged after it, 0.

**Full platform suite, all ten (without 8B) on main `2e9ff54b9927`,** tree `1ab7277a6697`: exit 0 in each of four parts, 22,198 pass, 0 fail, 2 skipped. This is the first full run with cut 1C in it. It was not run again with 8B.

**Audit one has TAKEN** cuts 7 and 8 as they stand. With 1C, 5, 6 and 9 that is all six; cuts 5 to 9 still need the owner's yes to their words. Cut 8B is not audited yet.

**Pictures:** `closed-lesson-after-8B-*`, taken the same way on the visitors' own demo build with all eleven. No sideways scroll, no page errors.

## 2026-12-23, 06:22 UTC: cuts 7 and 8 again, now with the grey heading; all ten apply on main `2e9ff54b9927`

**The hashes of cuts 7 and 8 in the entry below are replaced by these.** Same base: main `e9327740c` with the four approved patches (tree `ba4eda619f96`). Both are held: no owner's yes, not yet audited.

| Cut | Patch, in `slice-patches/held/` | sha256 | Tree after |
|---|---|---|---|
| 7 | `cut-7-HELD-recovery-ended-on-a-closed-lesson.patch` | `0ce5f14f13b0b754a5d2d17abc020d2733edf0ddffaa8cea60bdf5237c305d98` | `9d614b890f047189bafd819c7b120dc130e02e3c` |
| 8, on top of cut 7 | `cut-8-HELD-fresh-versions-words-ON-TOP-OF-CUT-7.patch` | `25ec7799eb4aafd8ca64df66675834b0c77a8f8251d42a86e95c0ea97119bb21` | `303cf52c21d8796669f28fbc3c3b62c525d31135` |

- **What changed in cut 7:** the grey heading reads "Warm-Up Recovery ended · DOL Recovery ended" on a closed lesson. One function, `recoveryEndedOn`, decides it for the heading and for the panel. `AssignmentHub.jsx` changes in two lines (233 and 235), as the lanes lead ruled at 06:20 UTC.
- **Cut 8 did not apply on the new cut 7** (one ledger file), so it is cut again. Its code, test and words are the same.
- **Ran, each cut:** its test file exit 0, 14 pass; lint exit 0; ledger exit 0 against the four and against main `e9327740c`; build exit 0; first load 0 bytes against the four. Cut 7 broken on purpose: 12 of 12 red. Cut 8 changes one string, and its test pins it.
- **Audit one has TAKEN cuts 1C and 9** as they are. Cut 9 still needs the owner's yes to its words.

**On main `2e9ff54b9927`,** each `git apply` exit 0:

| What | Tree | Ledger |
|---|---|---|
| The four approved | `bafa8b88e1cfc84590fb11da2b68e7507c174e4f` | exit 0 |
| All ten: the four, 1C, 5, 6, 7, 8, 9 | `1ab7277a66971226ea9181758ab62d6adb2b9661` | exit 0 against the four |

That main (#929) touches no file of mine. All ten there: build exit 0; first load against that main 39, 77 and 160 bytes smaller (sign-in, student, teacher). The full platform suite on all ten there: see the entry above.

**Pictures:** the `-after` pictures of `closed-lesson` and `class-list` are taken again the same way (visitors' own demo build, proved block), with the phone at 200% text added. No sideways scroll, no page errors.

## 2026-12-23, 06:14 UTC: cut 1C and three small cuts, all HELD; the "opens again" design is CONFIRMED by audit one

**None of these four has the owner's yes or an audit yet.** Base for all: main `e9327740c` with the four approved patches in order (tree `ba4eda619f96f18243453c7b3192537ac33747ea`). The four keep their hashes.

**LANDING RULE (the lanes lead): cut 1C must be on main before the release that first carries cut 1.**

| Cut | Patch, in `slice-patches/held/` | sha256 | Tree after |
|---|---|---|---|
| 1C: a turned-in Recovery records which questions ran out of tries | `cut-1C-HELD-recovery-tries-used-up.patch` | `2181f5dcd881a8b5db44fe78e8cd78bf4d2d8b043a0b0b3aa70f62d6705ad2c9` | `21f2ff541a1730d7a2860768289205c261d8e212` |
| 7: a closed lesson does not say "Ready" | `cut-7-HELD-recovery-ended-on-a-closed-lesson.patch` | `0c0ab1ea6078de523585238bc827c200d65622597fd5cbf0198acd424bd4c561` | `459f9eba9f0e6010304c182d68f5ba8892a685ed` |
| 8: "its own Question Family" in plain words, **on top of cut 7** | `cut-8-HELD-fresh-versions-words-ON-TOP-OF-CUT-7.patch` | `b90268b1db6ecf30c1750461ad9bf1f9cd5d7bd3aca928391b66bd4c357af23c` | `384d4175f7366af6266390ecf9a9eafdf46f5f57` |
| 9: the class list says why 100% became 90% | `cut-9-HELD-limit-said-to-the-teacher.patch` | `d32e422ae6e9f63536cdf71b85fe4e5745303803a91c53f85fea835276b9312e` | `155c2aaf104a967d53fc9c9c584e0cf8ea329809` |

All ten (the four, 1C, 5, 6, 7, 8, 9) on main `e9327740c`: tree `7ab62a873e87221c8426f6824e73d4fa6156edab`, switch ledger against the four exit 0.

**Files, for the integrator.** Cut 1C: `functions/gradingFunctions.js` (`turnInOneSectionRecovery`, two lines) and `functions/shared/sectionRecoveryActions.mjs` (`submitRecoveryAnswers`). Server functions: `finalizeStudentResponseCheckpoints`; `advanceSectionRecovery` shares the code and its answers do not change. Cut 7 has one line in `src/components/teacher/AssignmentHub.jsx`; the Assignments and Library lane holds no lines there.

**The new words, for the owner:**

- Cut 7: "This lesson closed on Dec 21, 2026, so Recovery has ended for the class. A student you give more time can still use it." Each green "Ready" becomes a grey "Ended".
- Cut 8: "Warm-Up Q1: ready — MathMaster makes fresh versions of this question".
- Cut 9: "Finished. The higher of the original and the Recovery is recorded. A Recovery counts up to 90%."
- Cut 1C: none. Nothing on a screen changes.

**What ran:**

| Check | 1C | 7 | 8 | 9 |
|---|---|---|---|---|
| Its own platform tests | exit 0, 4 pass | exit 0, 14 pass | exit 0, 14 pass | exit 0, 9 pass |
| Code broken on purpose | 5 of 5 red, one of them on the emulator | 9 of 9 red | 1 of 1 red | 4 of 4 red |
| `npm run lint` | exit 0 | exit 0 | exit 0 | exit 0 |
| Switch ledger, base: the four (cut 8: cut 7) | exit 0 | exit 0 | exit 0 | exit 0 |
| Build | exit 0 | exit 0 | exit 0 | exit 0 |
| First load against the four, all three pages | 0 bytes | 0 bytes | 0 bytes | 0 bytes |

- **Full platform suite** on the four with cuts 5 to 9, in four parts: exit 0 each, 22,188 pass, 0 fail, 2 skipped. **Without cut 1C.**
- **Cut 1C with all the others:** the 461 platform files that name Recovery or the grading file, exit 0 in each of four parts, 5,966 pass. The full suite was not run again.
- **Emulator, on cut 1C:** `sectionRecoveryTurnIn` exit 0, 24 pass; `sectionRecoveryPlatformFailure` and `misconceptionEvidenceRecovery` exit 0, 8 pass. Not run: the rules suite and the other emulator files.
- **For the integrator:** cut 1C rewrites rows of cut 1, so in one pull request with it the ledger against main exits 1. Merged after it, 0. Cuts 7, 8 and 9 exit 0 against main too.

**Not finished in cut 7** here: the grey heading. Done in the entry above.

**The design** (`docs/plans/2026-12-23-recovery-opens-again-design.md`): audit one, on the third version: CONFIRMED, "ready to build from". Its four small corrections are in. The test written ahead has 29 tests, 25 red on purpose. Nothing is built; it waits for the integrator's word on the files, the marking fix, cut 1 and cut 1C.

**Which build my demo rows were seen on (the lanes lead's rule of 06:03 UTC).** The walk of 04:18 used the shared rig's own build of the school. I opened the Recovery rows that rest on the demo's data again on the visitors' own build (`scripts/demo-school.mjs --new-student-view`, preview `19a69d6ac` unchanged, behind the proved block): the green "Ready" over "30 closed", the class list, "Question Family", the integrity choice, the code names on the cards, the student's 21, 100 and 90%, and one finished Recovery and none open. **All stand.** "Could not be loaded" was already seen on that build.

**Pictures**, `pictures/held/`: `closed-lesson-*` and `class-list-*`, before and after, on that same build; "after" is the preview with all ten patches. Laptop 1366 by 768 and phone 390 by 844, normal text only. The script scrolled the Recovery section to the top of the drawer, and the sentence to the middle. No sideways scroll, no page errors, and nothing in the browser's block log but the proof's own ten lines.

## 2026-12-23, 05:20 UTC: "opens again" design, second version, back with audit one; cuts 5 and 6 taken by audit one

- **The design** (`docs/plans/2026-12-23-recovery-opens-again-design.md`) takes in audit one's G1 to G5 as the lanes lead ruled, and one more I found, G6: the browser's copy of a student's dates drops the Late Pass mark, so the page would say "open" where the server refuses. It names every reader of a finished Recovery and each sentence that would be untrue.
- **Two questions for the owner** stand at its top: a support plan corrected later, and a final date removed. I recommend no to both.
- **The test written ahead** now holds 21 tests: 17 red on purpose, 4 green guards, on main `761c10b81bf7` with cut 1. Not offered. Nothing under `functions/` or `src/` is started.
- **Cuts 5 and 6:** audit one's verdict is TAKE for both, on the owner's yes to the words. That yes is not given yet.
- **Rows 1, 2 and the teacher half of row 4:** cleared by the lanes lead for three files, one held patch a row. Not cut yet.

## 2026-12-23, 05:12 UTC: two small cuts, HELD for the owner's yes; the "could not be loaded" page is the demo's fault, not the product's

**Neither cut has the owner's yes, on words or to a merge.** They go on top of the four approved patches, whose hashes are unchanged. Base: main `e9327740c` with cuts 1, 2, 3 and 4 in that order (tree `ba4eda619f96f18243453c7b3192537ac33747ea`).

| Cut | Patch, in `slice-patches/held/` | sha256 | Tree after, alone on the four |
|---|---|---|---|
| 5: a heading for each part of the lesson; the exit-ticket note under its own heading | `cut-5-HELD-gradebook-part-headings.patch` | `429aa9247e3555bdc0e778955b54e78c55ed4c73a6dcefdacc6cf7f752d86c66` | `96996f09d88ae9859afc5a9aa34db28e4e3e2cf8` |
| 6: the student is told why 100% became 90% | `cut-6-HELD-recovery-limit-said.patch` | `85d523712414f28f157dbc067c1505fd0ef2789f750c7f760e4506c7ededc62a` | `931348f3466483812735329c17987aa02712e71d` |

All six in order on main `e9327740c`: every `git apply` exit 0, tree `89036b8e774f11a3946beb076c7eca631a82469f`, the tree tested below. No server function changes in either.

**The new words, for the owner:**

- Cut 5, headings over the question cards in a student's Details: "Warm-Up", "Classwork", "Practice", "Exit ticket (DOL)", "Quiz", "Test", "Review", "Corrections". The approved Recovery sentence is unchanged; only its place moves.
- Cut 6, on the student's result card and on the finished page, only when the limit lowered the score: "A Recovery counts up to 90%."

**What ran:**

| Check | Cut 5 | Cut 6 | Both on the four |
|---|---|---|---|
| Its own test file | exit 0, 8 pass | exit 0, 15 pass | in the full suite |
| Code broken on purpose | 7 of 7 red | 4 of 4 red | |
| `npm run lint` | exit 0 | exit 0 | not run |
| Switch ledger, base: the four | exit 0 | exit 0 | exit 0 |
| Full platform suite, four parts | | | exit 0 each: 22,187 pass, 0 fail, 2 skipped |
| Build | exit 0 | exit 0 | exit 0 |
| First load against the four, all three pages | 0 bytes | 0 bytes | 0 bytes |
| First load against main, names held still | | | sign-in 39, student 77, teacher 160 bytes smaller |

- **For the integrator:** cut 5 rewrites rows of cut 2, so with cut 2 and cut 5 in ONE pull request the switch ledger against main exits 1. Merged one after the other it exits 0. As one pull request, cut 5's ledger rows need a re-cut.
- **Not run:** the rules and emulator suites; neither cut touches anything they read.

**Pictures**, `pictures/held/`: `headings-*`, `results-*`, `finished-*`. Laptop 1366 by 768 and phone 390 by 844, and the phone at 200% text. The script scrolled each heading to 120 pixels below the top of the window and the limit sentence to the middle; `finished-*` is at the top of the page. No page scrolls sideways, no page errors. The two gradebook and result pages are the demo school (preview `19a69d6ac` with all six cuts), student Quinn Adler; the finished page is the test school's student `910975`, who answered three questions and pressed Submit. All behind the shared rig, "proved" first; the browser's block log holds only the proof's own ten lines.

**"Your answers could not be loaded right now": the demo is broken, the product is not.**

- **The real server answers.** The demo school's 703 records were put on the emulators and the real `loadMyReviewWork` was called with the same student's sign-in: 29 questions came back for Remainder & Factor Theorems. An open lesson was refused in the right words. The call was made directly; the page itself was not opened on the emulators.
- **The visitors' demo fails.** Run with its own command (`scripts/demo-school.mjs --new-student-view`, unchanged preview `19a69d6ac`), the page shows the sentence for Quinn Adler (`pictures/held/row-5-real-demo.jpg`). Of 13 lesson results opened as Devon Hale, Oakley Garza and Quinn Adler in today's view, this was the only one that failed.
- **Why.** `functions/lib/reviewMyWork.js:723` asks for a Practice Pass id, which is made with `createHash` from `node:crypto`. A browser page has none: "createHash is not a function". It is reached only for a closed lesson that has Practice questions and is past every other check.
- **Where the fix goes:** `scripts/lib/previewReviewMyWork.mjs`, in `STAND_INS`, on the preview branch. Not my file; not changed.
- **I was wrong before** that the demo has no answer for this call. It has one, and it breaks.

**Rows 1, 2 and the teacher half of row 4 need files I am not cleared for:**

| Row | Files |
|---|---|
| 1, green "Ready" on a closed lesson | `src/platform/recovery/recoveryReadinessCopy.js`, `src/components/teacher/RecoveryReadinessPanel.jsx`, `src/components/teacher/AssignmentHub.jsx` |
| 2, "its own Question Family" | `src/platform/recovery/recoveryReadinessCopy.js` |
| 4, teacher half: the 90% limit in "Finished." | `src/platform/recovery/teacherRecoveryRoster.js` |

## 2026-12-23, 04:26 UTC: every picture taken again behind the block; the old ones are gone

**`pictures/` now holds only pictures taken behind the block**, 87 of them: "before" is main `761c10b81bf7`, "after" is the same with the four approved patches. **Entries below this one speak of the older pictures.** Those were taken on emulators with a made-up project, without the block and without a log; they are removed from this folder and stay only in this branch's history. The dropped wordings have no picture any more.

| Pictures | Cut |
|---|---|
| `home-tile-before`, `-after` | 3 |
| `details-before`, `-after` | 2 |
| `closed-before`, `-after` | 4 |
| `recovery-working-before`, `-after`; `recovery-time-up-before`, `-after`; `recovery-result-after`; `recovery-no-result-yet-after`; `recovery-teacher-after` | 1 |
| `popup-covers-page-main` | none: the pop-up claim, on main |

- **How.** The shared sealed rig, its proof passed first; my emulators, dev servers and browser all inside its sealed network. The same steps as before: laptop 1366 by 768 and phone 390 by 844, normal and 200% text; `-opens` at the top of the page, `-scrolled` with the changed part in the middle. For `recovery-working` with large text the script first closed the pop-up.
- **What the log says.** No page asked for another machine: the page block's ten lines are all its own proof. The browser program itself, not a page, tried `accounts.google.com`, and the emulators tried npm's registry and Google's metadata address. All were refused. Nothing outside answered.
- **Nothing changed in what they show.** Every sentence reads as in the approved table, no page scrolls sideways, no page errors. The pop-up measures the same: 53%, 17% and 18% of the window, gone in about 10 seconds.
- **The design read** is queued with audit one (the lanes lead, 04:14 UTC).

## 2026-12-23, 04:18 UTC: the Recovery screens walked as a visiting teacher; ten polish rows

**Tree:** the demo school on `claude/preview-new-student-view`, commit `19a69d6ac`, with my four cuts applied. **Behind the block:** the shared sealed rig from `claude/lane-safari-firefox-walk`. Its proof passed before any page opened, every check in it, and during the walk no page asked for another machine: the last line in the block's log is the proof's own.

**How it was walked.** 1366 by 768, one window for the teacher and one for the student. Grades, Algebra II — Period 3, the lesson "Remainder & Factor Theorems", the row with the "R", its Details, then Assignment details and "Show who can recover"; then the same student's Grades and results. The script scrolled the named part into view for each picture. No page errors.

**Worst for a demo:** the assignment page says in green that a student can recover, on a lesson where nobody can, with "30 closed" right below it.

**One is mine.** Cut 2's new note stands above Question 1 and speaks of the exit ticket, which is Questions 28 and 29 at the far end. On the short lesson I took my pictures from, that did not show. I have not changed cut 2: it is approved and in the lanes lead's gates.

**Not walked:** the Recovery settings when a lesson is assigned, a phone, large text, and a Recovery in progress, which the demo school does not have.

**Correction about earlier pictures.** Those in `pictures/` were taken on emulators with a made-up project, without this block and without a log, so I cannot show that no page asked for anything else.

**Design read:** the lanes lead has been asked to pass `docs/plans/2026-12-23-recovery-opens-again-design.md` to audit one.

## 2026-12-23, 04:03 UTC: the second grading cut's test is written ahead; it found a hole in the design

**The delivery is unchanged:** the four files below. Their stale "not given yet" line is corrected later, in one note-only re-cut, when the integrator names the landing main (the lanes lead, 04:02 UTC).

- **Both readings confirmed by the lanes lead:** an answer already turned in cannot be changed, and a Late Pass does not open a Recovery.
- **Hole in my design, now closed on the page.** I had written that the score could not go down by construction. It could: a new answer that cannot be graded can put the whole Recovery on hold and take its score off. The cut needs one guard for that. The list of files does not change.
- **The test:** `tests/platform/sectionRecoveryOpensAgain.test.mjs`, a made-up lesson and student. **Red on purpose, on this branch only, not offered.** On main `761c10b81bf7` with cut 1 applied: 6 of 8 red for want of the rule, 2 green as guards. Alone on this branch it cannot load, because cut 1 is not in it.
- **Nothing under `functions/` or `src/` is started.** It waits for the integrator's word on the files, then the marking fix, then cut 1.

## 2026-12-23, 03:58 UTC: the owner's words are approved; the delivery is four files on main `761c10b81bf7`

**The owner's answers** (about 03:45 UTC: "Accept 261-271 and group 1,2,4"; `docs/handoffs/lanes/owner-answers-groups-1-2-4.md`, commit `c2659d840`): the words of cuts 1, 2 and 4, wording B for cut 1's five-minute sentence, and wording B for cut 3. **None of this is a yes to a merge.**

| Cut | Patch, in `slice-patches/` | sha256 | Tree on `761c10b81bf7` |
|---|---|---|---|
| 1 | `cut-1-WORDING-B-no-result-yet.patch` | `84a13778fdac25fa0d05614a5fbe28988b45c875dc13e54c127a87cfd05f7512` | `861627a905a7e77ab32635b4b0ae12813b85130e` |
| 2 | `cut-2-gradebook-recovery-rows.patch` | `1b680cc396524a794c7796fae9b64d8246b358adc95f6258e03ccea596ec668b` | `b51f4ba9dce39c3f8dc9b3f6a59bcd879f872eab` |
| 3 | `cut-3-WORDING-B-no-lesson-open.patch` | `13c096d7cce2bdd38091227d73e29ea8011a01a9f1fcf9f451168a593eca6037` | `389bb1dd11f7b025cc13ebaf9a770dc43e60143d` |
| 4, on cut 2 | `cut-4-gradebook-after-final-deadline-ON-TOP-OF-CUT-2.patch` | `93ee4b57fe062a768c239b062016efab4468d0ae8a6fc6fd00b8d9dd290e85b4` | `2bd33b1dcd99778666ff0a6ff770f07f8a2957b0` |

All four, in order: tree `148daecb78785b567b9ce6c2444dd41b47d7cc75`. Switch ledger, `--base 761c10b81bf7`: exit 0 for each and for all four.

The two dropped patches (wording A of cuts 1 and 3) are in `slice-patches/not-to-be-opened/`.

- **#914, and the others since `06dfdc16382a`, touch no file of mine.** #914 changes `firestore.rules`, so the rules suite ran again, with the three Recovery emulator files: exit 0, 454 pass, and exit 0, 31 pass, on all four cuts.
- Main has since moved to `3a13c5140` (#924). It touches no file of mine either.
- **The approved patches still say "the owner's yes is not given yet"** in their notes and ledger rows. I have not changed that: it would change every hash.

**The second grading cut** (question 2.3) is designed, not started: `docs/plans/2026-12-23-recovery-opens-again-design.md`, with its files, its order and two points to confirm.

## 2026-12-23, 02:39 UTC: all four cuts apply on main `06dfdc16382a`; both wordings are ready to take

**The owner's answers to the four questions are still to come.** Whatever they are for questions 2 and 4, the patch is already cut.

**What #908, #919 and #927 touched:** no file that any of my cuts touches. One change matters all the same: `functions/shared/answerEquivalence.mjs`, the grader a Recovery's answers go through. So the suites that touch grading ran again.

| Cut | Patch, in `slice-patches/` | sha256 | Tree on `06dfdc16382a` |
|---|---|---|---|
| 1, wording A | `cut-1-recovery-turns-in-saved-answers.patch` | `ce90c58a57f5c016989052998ce3db525fe8623eecc3ea31dfb2b7b8e00ede65` | `96c9ddf2f18ad86c01c8ed82ea780b49ab8041ef` |
| **1, wording B** | `alternates/cut-1-WORDING-B-no-result-yet.patch` | `84a13778fdac25fa0d05614a5fbe28988b45c875dc13e54c127a87cfd05f7512` | `3d314b44d7f0fcf1c35e3a82a30c50e804c2e7c9` |
| 2 | `cut-2-gradebook-recovery-rows.patch` | `1b680cc396524a794c7796fae9b64d8246b358adc95f6258e03ccea596ec668b` | `57dc690267daeac0819041d3137d888537c14ee5` |
| 3, wording A | `cut-3-home-not-in-a-lesson.patch` | `fa5aaa71a3b92a5603e377093693bede868cf5b7a82329569dda54c3ad58dffb` | `fddccc6d653c549211a2cc5ecb188cdd782a416f` |
| **3, wording B** | `alternates/cut-3-WORDING-B-no-lesson-open.patch` | `13c096d7cce2bdd38091227d73e29ea8011a01a9f1fcf9f451168a593eca6037` | `91f38c34c0f9703947953119ec22ee876d7ff946` |
| 4, on cut 2 | `cut-4-gradebook-after-final-deadline-ON-TOP-OF-CUT-2.patch` | `93ee4b57fe062a768c239b062016efab4468d0ae8a6fc6fd00b8d9dd290e85b4` | `eea12fdad920a093190275f263bb950006d98fa0` |

A is my wording, B the audit's, as in the tables below. **Take one of the two for each cut, never both.** All four cuts together:

| Cut 1 | Cut 3 | Tree |
|---|---|---|
| A | A | `f749acd66e640f174ebc811a09ae94b8f8da781c` |
| A | B | `7d4ffa224cb97107fec74cf9f1bce64b1a0e3928` |
| B | A | `63dc11b726085f3af4eb0cda4509bbe832e0832e` |
| **B** | **B** | `9b06fad59178038e1b6ad8060eedf4b523420df5` |

**What B changes.** Cut 1: one sentence, its name in the code, its test and the note. Cut 3: the headline, the label, the first advice line, their tests and the note. Cut 3's words are longer, so three values that are only ever read as yes or no are no longer converted first; without that the teacher's first load grew by 8 bytes.

| Check, on `06dfdc16382a` | Which | Exit | Result |
|---|---|---|---|
| Switch ledger | each patch alone, all A, all B | 0 | |
| 12 emulator test files that touch grading | all A | 0 | 151 pass |
| `test:district-jobs:emulator` | all A | 0 | 15 pass |
| Platform tests of my cuts and of the three merges, 12 files | all A | 0 | 155 pass |
| Every platform test naming a file cut 3 changes | cut 3 B | 0 | 500 pass |
| Full platform suite, 4 shards | all B | 0, 0, 0, 0 | 5,462, 5,630, 5,434 and 5,652 pass; 2 skipped |
| Lint | all B | 0 | |
| Build and first-load budget | all A, all B | 0 | |
| Mutations of the new words | cut 1 B, cut 3 B | | 4 of 4 red |

The full platform suite was not run on all A here, because no file of mine changed. The emulator suites were not run on B: it changes no file under `functions/`.

**First load** (raw / gzip, names held still):

| | signIn | studentHome | teacherHome |
|---|---|---|---|
| Cut 1 B | -39 / -7 | -68 / -293 | -99 / -297 |
| Cut 3 B | 0 / 0 | -9 / -10 | -61 / -1 |
| All A | -39 / -7 | -68 / -298 | -167 / -302 |
| All B | -39 / -7 | -77 / -303 | -160 / -298 |

### Claim: a pop-up covers half the page on a phone with large text

**Claim.** On main, a student with two Recoveries open signs in on a phone with large text, and the "2 Recovery opportunities" pop-up covers **53% of the window**, from just under the top bar, for 10 seconds. What the student came to read is behind it.

| Window | Covers | Goes by itself after |
|---|---|---|
| Phone, 390 by 844, large text (200%) | **53%** | 10.1 s |
| Phone, normal text | 17% | 10.0 s |
| Laptop, 1366 by 768, large text | 18%, bottom right | 9.7 s |

- **Correction:** my first note said it stays until it is closed. It does not: it closes after 10 seconds, and shows once on each device for the same news.
- **Why it is so big.** The message lists the full title of every lesson, so it grows with each open Recovery: `src/platform/recovery/studentRecoveryNotices.js:133`. The size of the pop-up is in `src/ui/uiKit.css:15` to `:80`.
- **Who meets it.** A student who uses large text on a phone. It also fell over the "time is up" page of a Recovery, where it hid the only sentence.
- **Pictures**, from untouched main `06dfdc16382a`: `popup-covers-page-main-phone`, `-phone-large-text`, `-laptop-large-text`, in the pictures folder.
- **How it was measured.** The page as it opened after sign-in: nothing scrolled, focused or closed. The pop-up's own box against the window, 0.7 seconds after it appeared; then the time until it left the page. Invented school. No page errors.
- **Not fixed:** the files are not mine.

## 2026-12-23, 01:31 UTC: cut 1 re-cut after the second reading; all four cuts now stand on main `5f52032a5c5c`

**The owner's yes on the words of all four cuts is still not given.**

| Cut | Patch, in `slice-patches/` | sha256 | Tree after, on `5f52032a5c5c` |
|---|---|---|---|
| **1, new** | `cut-1-recovery-turns-in-saved-answers.patch` | `ce90c58a57f5c016989052998ce3db525fe8623eecc3ea31dfb2b7b8e00ede65` | `bc3a40b586e880e44fca5a42ddd0725d769723b3` |
| 2 | `cut-2-gradebook-recovery-rows.patch` | `1b680cc396524a794c7796fae9b64d8246b358adc95f6258e03ccea596ec668b` | `f2923e04c9b8ce5d857451144342316333e4f1f8` |
| 3 | `cut-3-home-not-in-a-lesson.patch` | `fa5aaa71a3b92a5603e377093693bede868cf5b7a82329569dda54c3ad58dffb` | `4038fdbef0264418ea0e6a5da6fecf15a71e2d80` |
| 4, **on top of cut 2** | `cut-4-gradebook-after-final-deadline-ON-TOP-OF-CUT-2.patch` | `93ee4b57fe062a768c239b062016efab4468d0ae8a6fc6fd00b8d9dd290e85b4` | `b3460d3c54494b1c33d82adc58b08cd70cffb935` |

All four together, in order: tree `dd590d83f9e9caabcab72b2fd7c7ede6766a700d`. Cuts 2 to 4 are the same bytes as before: they apply on this main unchanged. Cut 1 on `870b3d781`, the base the audit named: tree `b0a577d3f88b3c17d713f72b9123570805bbd16c`.

**The order for the gradebook file changed** (the integrator, 01:10 UTC): cuts 2 to 4 no longer wait for A11Y-D-GRADEBOOK. Whichever lands second in a shared line is cut again by its own lane. The lines are in the 22:25 entry below; they are the same on this main.

**The audit's second reading of cut 1** (00:06 UTC): take with one change.

| Asked | Done |
|---|---|
| **After a row gives up at 30 days, a new date for the class is missed too.** | Fixed. The assignment trigger also opens rows settled as `recovery-nothing-saved` or `recovery-invalid-context`, with thirty new days. The turn-in still decides everything itself. Two tests: given up, class extended, saved, closed, turned in; and given up while out of the class. A finished Recovery is never opened. |
| One line of test for the trigger's early return | Added: a lesson saved with no date changed asks for no rows |
| The daily look on a lesson with no final date had no end | It now gets the same looks and the same 30-day end. A date set on the lesson wakes the row at any time. |
| The five-minute sentence is false in two rare cases | For the owner, below |
| Design only: the function that grants one student's extension wakes the row | `docs/plans/2026-12-23-extension-wakes-recovery-design.md`. There are three such functions, not one. |

**What ran**

| Check | Cut 1 alone, on `870b3d781` | All four, on `5f52032a5c5c` |
|---|---|---|
| Full platform suite, 4 shards | exit 0, 0, 0, 0: 5,567, 5,476, 5,608 and 5,470 pass; 2 skipped | exit 0, 0, 0, 0: 5,580, 5,392, 5,606 and 5,573 pass; 2 skipped |
| 12 emulator test files that touch grading, cut 1's own 23 tests included | exit 0: 151 pass | exit 0: 151 pass |
| `test:district-jobs:emulator` | exit 0: 15 pass | exit 0: 15 pass |
| `test:rules` | exit 0: 449 pass | exit 0: 454 pass |
| `callable-isolation`, `warmup-reopen`, `callable-boundaries` | exit 0, 0, 0: 5, 1 and 101 pass | not run: no file under `functions/` differs between the two mains |
| Lint, build, first-load budget, switch ledger | exit 0 each | exit 0 each; the ledger also for each cut alone |
| Mutations of cut 1 | 37 of 37 red | |

**First load, on `5f52032a5c5c`** (raw / gzip, names held still):

| | signIn | studentHome | teacherHome |
|---|---|---|---|
| Cut 1 | -39 / -7 | -68 / -305 | -99 / -302 |
| Cut 2, and cut 4 on it | 0 / 0 | 0 / 0 | 0 / 0 |
| Cut 3 | 0 / 0 | 0 / -5 | -68 / -5 |
| All four | -39 / -7 | -68 / -310 | -167 / -307 |

### For the owner: the sentence five minutes after a Recovery closes

A student saved an answer, time ran out, and no result has reached the page. This should be rare.

| | Words |
|---|---|
| **A**, in the cut now | "Time is up. Your saved answers were not turned in, so your original score stands for now." |
| **B**, from the audit | "Time is up. No result has reached this page yet. Your original score stands for now." |

**I recommend B.** A is untrue in two rare cases: a page that lost its connection at the close, whose answers were in fact turned in; and a device whose clock is more than five minutes fast. B is true in both. A yes to B changes one sentence and the test that holds it. Pictures of A: `recovery-not-turned-in-after-...`. Pictures of B: `recovery-no-result-yet-wording-b-...`, taken the same way; for the two with large text the script first closed a pop-up that lay over the page.

With either, "your original score" speaks of a score that is not there when the student never answered the original section. The same holds for the sentence shown when nothing was saved. It is listed in the note's Limits.

## 2026-12-22, 23:40 UTC: cut 1 re-cut on main `870b3d781`, every run green; cuts 3 and 4 have new hashes

**The owner's yes on the words of all four cuts is still not given.**

| Cut | Patch, in `slice-patches/` | sha256 | Base | Tree after |
|---|---|---|---|---|
| **1, new** | `cut-1-recovery-turns-in-saved-answers.patch` | `16d8884d9849ab7cdbb9167fdff0fce747769ffb385963a803b7f5b14ff51270` | `870b3d781` | `4783d6c89798a846109d3ca870ed4e74e6d9ce6c` |
| 2, unchanged | `cut-2-gradebook-recovery-rows.patch` | `1b680cc396524a794c7796fae9b64d8246b358adc95f6258e03ccea596ec668b` | `3c11bfcef` | `73732f8a64225aa8cc1ed2485b2a5a1dd3a287f5` |
| 3, note only | `cut-3-home-not-in-a-lesson.patch` | `fa5aaa71a3b92a5603e377093693bede868cf5b7a82329569dda54c3ad58dffb` | `3c11bfcef` | `f449554a071ba5b34d8839744a635267516ea580` |
| 4, note and one test, **on top of cut 2** | `cut-4-gradebook-after-final-deadline-ON-TOP-OF-CUT-2.patch` | `93ee4b57fe062a768c239b062016efab4468d0ae8a6fc6fd00b8d9dd290e85b4` | `3c11bfcef` | `7d5a7822baa9558c0b32e7248811b27bba7cc7ca` |

All four also apply together on `870b3d781`. Cuts 2 to 4 still wait for A11Y-D-GRADEBOOK's hash.

**What ran on cut 1, on `870b3d781`:**

| Check | Exit | Result |
|---|---|---|
| Full platform suite, 4 shards | 0, 0, 0, 0 | 5,567, 5,476, 5,608 and 5,470 pass; 2 skipped |
| 12 emulator test files that touch grading, its own 20 tests included | 0 | 148 pass |
| `test:district-jobs:emulator` | 0 | 15 pass |
| `test:rules` | 0 | 449 pass |
| `callable-isolation`, `warmup-reopen`, `callable-boundaries` emulator suites | 0, 0, 0 | 5, 1 and 101 pass |
| Lint, build, first-load budget, switch ledger | 0, 0, 0, 0 | |
| Mutations | | 31 of 31 red |

**First load, cut 1** (raw / gzip, names held still): signIn -39 / -7, studentHome -68 / -305, teacherHome -99 / -302.

**The audit of cuts 2 to 4** (lanes lead, 22:19 UTC): 2 and 4, take once the owner says yes to their words; 3, take with one question on its words.
- **Cut 4, the limit.** A student's own extension is a separate record that the teacher's page loads after the lesson. Until it arrives, that student can read "Closed ... count as 0" though still open. The page **can** keep today's words until it has loaded: `src/App.jsx` already knows whether those records are loading, ready or unreadable. It costs no extra read: one value handed through the teacher workspace, a few bytes of first load, and one test. Those files are not in my list, so it is not done. The note says this.
- **Cut 4, the test.** One added: a student whose plan gives extra time is open until their own later date. Red when the profile is ignored. The file: 7 pass. Nothing else was run again for it.
- **Cut 3, the question,** is the first one below.

### For the owner: which words on the Home tile?

The tile is the same at the start of class, before a student has opened the lesson, and at the end, after they have finished and left. Home cannot tell which.

| | Headline and label | Advice |
|---|---|---|
| **A**, in the cut now | "Not in a lesson now", label "Not in a lesson" | "They may have finished" / "Check Grades, then the device and the sign-in." |
| **B**, from the audit | "No lesson open", both | "They may have finished, or not opened it yet." / the same second line |

**I recommend B.** At the start of class A gives every student who has not opened the lesson the least likely reading. B is true at both moments, and its headline is shorter. A yes to B changes these words and the tests that hold them, and nothing else.

Pictures: `home-wording-mine-...` is A, `home-wording-audit-...` is B, each at `start` (one minute into the period) and `end` (48 minutes in), laptop and phone, normal and large text, `-opens` and `-scrolled`. The school's one invented class was seeded with its period that far along; the students pictured have no lesson open, and I did not walk one through finishing a lesson for the `end` pictures.

**New words in cut 1**, `recovery-not-turned-in-after`: "Time is up. Your saved answers were not turned in, so your original score stands for now." The page shows them from five minutes after the close. For the picture the page was open with one answer saved, and the lesson's date was then set to six minutes earlier, with the minute job not run.

## 2026-12-22, 22:48 UTC: audit of cut 1 said NOT YET; the fault is fixed and the re-cut is in its final runs

**The lanes lead's audit** (22:18 UTC, of patch `f0a43d26...`, tree `3784a447d27f`): the grading is right; one fault, one question for the owner, missing tests. Do not use that patch.

| Audit point | Now |
|---|---|
| **Fault: a second close was never turned in, though the page promised it.** With nothing saved at the first close, the job settled the row for good. A later extension opened the Recovery again, and nothing was turned in when it closed. The same for a student moved out of the class for a while, or an answer saved after the first close. | Fixed. A row is settled for good only when its Recovery no longer waits. Until then it is looked at again: at once when the lesson's dates change; otherwise hourly for two days, then daily, for 30 days. |
| What looking again costs, and how it ends | 8 or 9 document reads a look, 77 looks at most: about 700 reads for one unfinished Recovery in all, at most about 215 a day in the first two days and about 9 a day after. It ends when the Recovery is finished, or 30 days after the first look that found its time over. |
| Test owed: nothing saved, close, extend, save, close | Three: the class's date, one student's extension kept on the lesson, and one kept only in their own document |
| Test owed: moved out and back | Added, with a lesson made secure and back |
| Test owed: the late path taking an answer saved after the close | Added: one millisecond after the close is refused, at the close is taken |
| Test owed: a replacement never answered completed with a 0 | Added: it stays held |
| Tests owed: the date moving between the two reads, a settled row, no longer assigned, a secure lesson | Added, one each |
| Two unused names, `gradingFunctions.js:712` | Gone |
| The student's page could promise a result for good | After five minutes it now says: "Time is up. Your saved answers were not turned in, so your original score stands for now." |
| The owner's question | In the note's Limits, and below |

All of these are mutation-checked: 31 mutations, 31 red.

**The full suite also found a fault in one of my tests**, on `3c11bfcef`: `integrationClockFakes` forbids an emulator test from replacing the clock, and my time-limit test did. The test now really spends the 20 seconds.

### Question for the owner

**If a teacher extends the date after the close, should a Recovery that was turned in for the student open again?**

- **Why it comes up.** Today an unfinished Recovery opens again when the date moves later. With cut 1, a student with one saved answer of three is turned in, the Recovery is complete, and a later extension does not open it. A student who saved nothing does get it back. No score goes down either way.
- **I recommend yes.** An extension is the teacher deliberately giving more time, and otherwise the student who saved some work is worse off than the one who saved none.
- **Yes costs** a second grading cut after this one, with its own audit: open the turned-in Recovery again with its saved answers, keep the score already earned unless the new one is higher, and send Classroom the higher one. About half the size of cut 1.
- **No costs** one sentence where the teacher gives extra time, saying that a Recovery already turned in stays closed.

Cut 1 does not depend on the answer.

## 2026-12-22, 22:25 UTC: cut 1 is with the audit and applies on main `870b3d781`; cuts 2 to 4 wait

- **Cut 1** applies unchanged on main `870b3d781` (tree `64b45191617c`). Tree after: `9ba865a6ba15f2f2e95d0303f58b41d36b2ad5fe`. Switch ledger, `--base 870b3d781`: exit 0. Its platform test there: 12 pass. Nothing else ran on that main.
- **Order for `src/app/teacher/gradebookTabView.jsx`** (the integrator's page, 22:05 UTC, relayed by the lanes lead): the integrator's A11Y-D-GRADEBOOK first, then cuts 2 to 4, then the teacher-data polish lane's rows. I re-cut 2 to 4 on main plus that patch once I have its hash and branch. Until then they stay as they are.

**What cuts 2 and 4 touch in that file.** Line numbers are main's, before the patches. Cut 3 does not touch it.

| Cut | Line | Edit |
|---|---|---|
| 2 | after 37 | import of `gradebookQuestionRows` |
| 2 | 246 (one long line, the Details view) | four edits: `const questionRows = ...` after `const activity = ...`; the note paragraphs after the reduced-workload line; `studentGrades[index]` becomes `questionRows.tracker[index]` in `const record = ...`, and again before the "Inspect Response / Override Grade" button |
| 4 | after 22 | import from `gradebookClosedWords.js` |
| 4 | 24 | `explainGrade` leaves the import |
| 4 | after 140 | one prop on `GradebookAssignmentBar`: `closed={...}` |
| 4 | 213 (one long line, the class table) | one edit: `explainGrade(gradeSplit)` becomes `gradeSentence(gradeSplit, ...)` in `const gradeExplanation = ...` |

## 2026-12-22, 21:58 UTC: all four cuts delivered on main `3c11bfcef`

**Replaced by the entry at the top: cuts 1, 3 and 4 have new hashes.** Base of every patch here: `3c11bfcef` (tree `ea6e56bc51e6`). Checked by applying each patch file to that commit. **The owner's yes on the words is not given.** Every visible change is in ledger box (a), marked as asked for.

| Cut | Patch, in `slice-patches/` | sha256 | Tree after |
|---|---|---|---|
| 1 | `cut-1-recovery-turns-in-saved-answers.patch` | `f0a43d26edc03ec93b308f705951aaf700d2a8342d4cc4c059538aa2c1f82be7` | `3784a447d27f` |
| 2 | `cut-2-gradebook-recovery-rows.patch` | `1b680cc396524a794c7796fae9b64d8246b358adc95f6258e03ccea596ec668b` | `73732f8a6422` |
| 3 | `cut-3-home-not-in-a-lesson.patch` | `8914970d0e686f55f83b30a96e1bdd01b925856560c935d5e2c861c3e3b8006f` | `a7f8e8f9b951` |
| 4, **on top of cut 2** | `cut-4-gradebook-after-final-deadline-ON-TOP-OF-CUT-2.patch` | `c95fcc80f7d4cfffb1b39a6546b1f030b9c044530963d7977abbc11f1cb42a5f` | `40550a49e12a` |

All four together, in order: tree `bbb0c471f1be`.

### Cut 1 is a grading rule

Audit it from its ledger note, `docs/plans/switch-ledger/notes/recovery-turn-in.md`, inside the patch. It stands alone.

**Server functions that change:** `advanceSectionRecovery`, `resolveHeldSectionRecovery` (callables), `finalizeStudentResponseCheckpoints` (every minute), `expediteCheckpointsOnSectionClose` (on an assignment change). Release `finalizeStudentResponseCheckpoints` first, and all four before Hosting. Cuts 2 to 4 change no server function.

**One line added twice in a district file, with written permission.** `tests/integration/districtJobs/offPathShapes.mjs` pins the exact queries of the minute job, and cut 1 gives it one more. The integrator's answer, relayed by the lanes lead at 21:13 UTC: yes, twice, "a new query added to a pinned list loosens nothing", and nothing else in those files. `districtJobs.test.mjs` is not touched.

**Lines of `functions/gradingFunctions.js` that cut 1 touches**, after the patch, for ordering it with the solver lane's 3B-CALLER:

| Where | Lines |
|---|---|
| The `firebase-admin/firestore` import (adds `Timestamp`) | 7 |
| New code before `finalizeStudentResponseCheckpoints` | 422-591 |
| `finalizeStudentResponseCheckpoints` | 606-617, 645 |
| New `expediteRecoveryTurnIns`, and one call in `expediteCheckpointsOnSectionClose` | 700-723, 730-731 |
| New `enrollRecoveryTurnInRow` | 1449-1458 |
| `advanceSectionRecovery` | 1467, 1515-1516, 1523, 1527, 1588-1591 |
| `resolveHeldSectionRecovery` | 1669, 1673, 1693-1694, 1699, 1703, 1813-1815, 1819-1821 |

**Changed since 19:55:** the callable's misconception write is main's own text again; the job reads the class schedule once for both halves; the Recovery half may start work for 20 seconds only, so a large batch cannot use up the exit tickets' run. That limit is tested on the real job: the first Recovery uses up the time, the second waits, the exit ticket is still decided, and the next run takes the second.

### What ran

All on base `3c11bfcef`.

| Check | On | Exit | Result |
|---|---|---|---|
| Full platform suite, 4 shards | all four cuts | 0, **1**, 0, 0 | one failure: my time-limit test replaced the clock, which `integrationClockFakes` forbids; fixed in the re-cut above |
| 12 emulator test files that touch grading, cut 1's own included | cut 1 | 0 | 139 pass |
| `test:district-jobs:emulator` | cut 1 | 0 | 15 pass |
| `test:rules`, with the new test that a student cannot change the row | cut 1 | 0 | 442 pass |
| `callable-isolation`, `warmup-reopen`, `callable-boundaries` emulator suites | cut 1 | 0, 0, 0 | 5, 1 and 101 pass |
| `npm run lint`, build, first-load budget | all four | 0, 0, 0 | |
| Switch ledger, `--base 3c11bfcef` (cut 4: on cut 2) | each cut, and all four | 0 | |


- **Mutations:** cut 1, 16 of 16 red, on its final code. Cuts 2 to 4, 13 of 14; the 14th showed a filter that did nothing, now removed.
- **Not covered by a test:** the last change to cut 3 is layout. The pictures show it.
- On the earlier base `4d3a1e29f` the four shards also passed: 5,464, 5,531, 5,477 and 5,644. Shards 1 and 3 ran there before the last change to cut 3.
- `callable-isolation` and `warmup-reopen` failed once there, both because of my picture rig (it held a port, then used up the memory). Each passed on its one re-run.

**First load**, `compare.mjs` from the answer-checker lane, same commit and build time, file names held still (raw / gzip bytes against main):

| | signIn | studentHome | teacherHome |
|---|---|---|---|
| Cut 1 | -39 / -7 | -78 / -310 | -109 / -307 |
| Cut 2 | 0 / 0 | 0 / 0 | 0 / 0 |
| Cut 3 | 0 / 0 | 0 / -5 | -68 / -5 |
| Cut 4 (on cut 2) | 0 / 0 | 0 / 0 | 0 / 0 |
| All four | -39 / -7 | -78 / -315 | -177 / -312 |

### Words and pictures, for the owner

Pictures are in `recovery-turn-in-build/pictures/`, named `<screen>-<before or after>-<laptop or phone>[-large-text]-<opens or scrolled>.jpg`. Laptop is 1366 by 768, phone 390 by 844, large text is the browser's text size at 200%.

| Cut | Screen in the file name | Before | After |
|---|---|---|---|
| 1 | `recovery-working` | no closing time | "Closes Sun, Dec 27, 5:59 PM. When time ends, your saved answers are turned in. A question with no saved answer counts as incorrect." |
| 1 | no picture | no closing time | A Recovery open on release day: "Closes {date}. Submit before then. Saved answers are not turned in for you." |
| 1 | `recovery-time-up` | "Submit Exit ticket Recovery (1/3 saved)", which is then refused | "Time is up. Your saved answers are being turned in. Your result will show here in a few minutes." |
| 1 | no picture | the same | With nothing saved: "Time is up. No answer was saved to your account in time, so your original score stands." |
| 1 | `recovery-result` | none | "Time ended, so your saved answers were turned in." |
| 1 | `recovery-teacher` | "Closed — not submitted by the final submission date (original stands)" | "Completed — saved answers turned in when time ended" |
| 1 | no picture | the same | For the first five minutes: "Time ended — any saved answers are being turned in" |
| 2 | `details` | "90% credit" on every question; "Teacher assigned · 90%" after full credit | "Incorrect · 0%", "Correct ✓", "Teacher assigned · Correct ✓" |
| 2 | `details` | none | Above the questions: "Exit ticket: Recovery 100% recorded at the 90% recovery cap (original 70%). The questions below show the original answers." The middle is the Recovery record's own sentence. |
| 3 | `home-tile` | "Not started" (headline and label) | "Not in a lesson now" (headline), "Not in a lesson" (label) |
| 3 | `home-tile` | "Has not started" / "No activity recorded for this assignment. Check the device and the sign-in before assuming this is about the mathematics." | "They may have finished" / "Check Grades, then the device and the sign-in." |
| 4 | `closed` | "1 of 6 answered, 100% correct on those. The 5 unanswered questions are missing evidence, not wrong evidence." | "Closed. 1 of 6 answered, 100% correct on those. The 5 unanswered questions count as 0." |
| 4 | `closed`, `-opens` on the laptop | "In progress" / "Nobody has finished yet." | "Not finished" / "Closed. Nobody answered every question." |

**The pictures changed cut 3.** On a phone with large text the longer headline cut "Blake Ortiz" to "B…". Where both do not fit, the headline now goes under the name.

**How they were taken.** Emulators with the real rules and functions, and the repository's invented school. "Before" is main; "after" has all four cuts. For `-opens` the script scrolled to the top and cleared the focus. For `-scrolled` it scrolled the changed part to the middle of the window; there is none where that part already showed. It resized one window from laptop to phone width. In `details`, Question 1 already had full credit from the teacher. For `recovery-time-up` the page was open when the time ended. The emulators run no schedules, so the script ran the minute job once itself; the page then showed the result without a reload. No page scrolled sideways, and no page errors.

### Not done, not verified

- The pictures were taken on the earlier base `4d3a1e29f`, not on `3c11bfcef`.
- Three wordings of cut 1 have no picture, marked above. `recovery-teacher` and `recovery-result` have an after picture only; the teacher's before words are read from main's code.
- Cut 1's readings as of the close ran on the emulator, not on real Firestore.
- The same finding in the new teacher view and in the Walkthrough is not cut; see "Findings, not cut" below.

## 2026-12-22, 19:55 UTC: first full suite found three failures; two were mine and are fixed; final runs going

**First full platform run, cuts 2 to 4, by shard** (this is the re-run; the first try hit my time limit):

| Shard | Exit | Passed | Failed |
|---|---|---|---|
| 1 | 1 | 5,462 (2 skipped) | 1 |
| 2 | 0 | 5,531 | 0 |
| 3 | 0 | 5,494 | 0 |
| 4 | 1 | 5,615 | 1 |

- **Shard 4, mine:** `teacherIdentityArchitecture` finds the end of a function by the text of a condition that cut 3 had shortened to save bytes. The line is restored; the test is untouched.
- **Shard 1, not the code:** `testsAffected` samples old pull requests, and this clone had no history. It failed the same way on untouched main. With the history fetched it passes, 5 of 5.
- **Cut 1, mine:** in its own run, `districtStampStoredUnmerged` went red. The turn-in row was stamped without the stored row being read in the same transaction. It now is. I did not add it to that test's list of exceptions.

**Cut 3's tile label is now "Not in a lesson"** (the headline stays "Not in a lesson now"). That keeps the first load from growing: raw / gzip, names held still, signIn 0 / 0, studentHome 0 / -5, teacherHome -64 / -2.

**Passed on cut 1 before that last fix, so being run again:** grading emulator suites 137 of 137, rules suite exit 0 with a new test that the real rules refuse a student every change to the turn-in row.

**Running now:** the full platform suite on all four cuts together (they share no source file except cut 4 on cut 2), and cut 1's emulator, rules and callable suites. **Then:** the owner's pictures, and delivery.

## 2026-12-22, 19:23 UTC: files cleared; all four cuts built, checks still running; nothing delivered

**The integrator's written go-ahead, by file** (relayed by the lanes lead, 19:06 UTC). Cut 1: `functions/gradingFunctions.js`, `functions/shared/sectionRecoveryActions.mjs`, `functions/shared/sectionRecoveryRecord.mjs`, new `sectionRecoveryTurnIn.mjs`, new `recoveryAnswerDraft.mjs`, and the design's screen files. Cuts 2 to 4: `gradebookTabView.jsx`, new `gradebookQuestionRows.js`, `livePresence.js`, `liveCoaching.js`, `LiveClassMonitor.jsx`, `GradebookAssignmentBar.jsx`, new `gradebookClosedWords.js`, `TeacherHome.jsx` and new `lastSessionNote.js` (the last two are not needed and not touched). The new teacher view belongs to the integrator's lane.

**The owner's answers, Q205** (relayed the same way): (a) a held Recovery given a replacement question turns in the answers to the questions the student now has, the replacement included; (b) Recoveries already open on release day close the old way; (c) the wording table waits for pictures: as the page opens, both widths, and large text.

**The design changed in three places.** Its page still shows the first version; the ledger note in the cut 1 patch is the current one.
- Question 1 is settled by (a), so `resolveHeldSectionRecovery` changes too.
- Question 2 is settled by (b), **against my recommendation**. Only Start and a teacher's replacement question enrol a Recovery. The page promises a turn-in only for an enrolled one; any other reads "Submit before then. Saved answers are not turned in for you."
- A final date moved earlier is now acted on at the new date. The design had listed that as a limit. It adds `expediteCheckpointsOnSectionClose` to the functions that change, in a file already cleared.

| Check | Cut 1 | Cut 2 | Cut 3 | Cut 4 (on cut 2) |
|---|---|---|---|---|
| Ledger, `--base 4d3a1e29f` | exit 0 | exit 0 | exit 0 | exit 0 |
| Its own platform test | 11 pass | 7 pass | in two existing files | 6 pass |
| Its own emulator test (real callables, job, triggers) | 9 pass | none | none | none |
| Mutations | 13 of 13 red | in the 14 below | in the 14 below | in the 14 below |

First load, measured with the answer-checker lane's `compare.mjs`, same commit and build time, names held still:

| | Cut 1, raw / gzip | Cut 3, raw / gzip |
|---|---|---|
| signIn | -39 / -7 | 0 / 0 |
| studentHome | -78 / -311 | -1 / -8 |
| teacherHome | -109 / -308 | -61 / -2 |

Cuts 2 and 4: no first-load file changes, by my own measure below; to be repeated with `compare.mjs`.

**The full platform suite has no result yet.** Its first run was stopped by my 30-minute limit after 16,767 passes and 1 failure. That failure was a temporary emulator config I had left in the repository root; without it the test passes. The one re-run is going, on cuts 2 to 4 together. Cut 1 has not had its full run.

**Still to do before delivery:** the rest of the suite, the emulator suites that touch grading, the rules suite, a check that a student cannot change the turn-in row (so far only read from the rules), and the pictures for the owner.

## 2026-12-22, 18:35 UTC: design ready, cuts 2 to 4 drafted, nothing delivered

(The drafts and pictures named in this entry are replaced by the delivery above and removed from the branch.)

**Delivered: nothing.** No file is under `slice-patches/`. The integrator has not cleared the files, and the owner has not seen the words.

- **Cut 1:** design page `docs/plans/2026-12-22-recovery-turn-in-design.md`. Not cut. It waits for the go-ahead by file and for two answers from the owner.
- **Cuts 2 to 4:** working drafts, kept in `recovery-turn-in-build/drafts/` so they are not lost. **Do not apply them.** They have no ledger rows yet. The same drafts are also committed in this branch's `src/` and `tests/`, as a backup only: they are not a delivery, and this branch is not to be merged.

### What I reproduced, and how

Auth, Firestore and Functions emulators, with the repository's real rules and real functions. The app ran on a Vite dev server with only `src/firebase.js` and `src/firebaseApp.js` pointed at the emulators. Central time, 1366 by 768. The school is the repository's invented one (`tests/browser/teacherWorkflow/fixture.js`, `recovery=p0`), written into Firestore. The driver is not committed. The emulators do not run scheduled jobs, so the exit ticket's own one-minute job was read, not driven.

| Finding | Steps | Seen on main |
|---|---|---|
| 27 | Grades, Period 1, a lesson with a finished Recovery, Details | Two wrong answers and one right: all three say "90% credit". After Grant Full Credit on Question 1: "Teacher assigned · 90%". Stored answers are unchanged. |
| 28 | A student opens a lesson, answers, goes back to Home | The live record is deleted. The teacher's tile: "Not started", "Has not started. No activity recorded for this assignment...", the same after a reload. |
| 29 | A student saves 1 of 3 Recovery answers; the final date is moved to 6 seconds ahead | 22 seconds after it: still "Submit Exit ticket Recovery (1/3 saved)". Pressing it is refused. Stored: `inProgress`, no score, the answer still in the draft. |
| 30 | The final date is moved to the past; Grades | "In progress", "Nobody has finished yet.", "...missing evidence, not wrong evidence" beside 17%, which counts 5 blanks as 0. |

In 29, my first check said a closing time was shown. It had matched the words "until you submit". The code confirms there is none on that page.

### Words, for the owner (all are box (a); no yes is claimed)

| Cut | Before | After |
|---|---|---|
| 2, a wrong question | "90% credit" (the section's score) | "Incorrect · 0%" |
| 2, a right question | "90% credit" | "Correct ✓" |
| 2, after full credit | "Teacher assigned · 90%" | "Teacher assigned · Correct ✓" |
| 2, new line above the questions | none | "Exit ticket: Recovery 67% replaced the original (0%). The questions below show the original answers." The middle sentence is the Recovery record's own, so it changes with the case. |
| 3, tile headline | "Not started" | "Not in a lesson now" |
| 3, tile label | "Not started" | "Not in a lesson" |
| 3, advice box | "Has not started" / "No activity recorded for this assignment. Check the device and the sign-in before assuming this is about the mathematics." | "They may have finished" / "Check Grades, then the device and the sign-in." |
| 4, under a grade | "1 of 6 answered, 100% correct on those. The 5 unanswered questions are missing evidence, not wrong evidence." | "Closed. 1 of 6 answered, 100% correct on those. The 5 unanswered questions count as 0." |
| 4, box | "In progress" | "Not finished" |
| 4, class line | "Nobody has finished yet." | "Closed. Nobody answered every question." |

- **Cut 3** changes words only. The tile stays red. Home does not hold saved answers, so it cannot tell a student who finished from one who never opened the lesson. The words are true of both. The headline is shared code, so **the new teacher view's Home shows it too**.
- **Cut 4** goes by each student's own final date, extensions included. The box and the class line change only when nobody unfinished can still work. It never changes a Test Cycle or a grade the teacher set for the whole assignment.
- **Cut 2** also removes "Inspect Response / Override Grade" from a question the student never answered in the original. It showed there only because the Recovery's score had been written on it.

Pictures, 1366 by 768, in `recovery-turn-in-build/`, each as `-before` and `-after`: `27-after-grant`, `28-tile`, `30-gradebook`, `30-bar-all-closed`. Also `29-after-the-close-before`. The script scrolled the card, tile or row into view. In 27 it first pressed Grant Full Credit; in `30-bar` it scrolled to the summary.

### First load, by content, hash names held still (bytes, gzip)

| | signIn | studentHome | teacherHome |
|---|---|---|---|
| main | 135,310 | 697,678 | 807,913 |
| cuts 2 and 4 | +0 | +0 | +0 |
| cut 3 | +0 | -8 | -3 |

No file joins or leaves. Cut 3 does not grow because the new words are shorter and a helper in `livePresence.js` lost an argument nothing used.

### What ran

- The four touched test files: 42 pass, 0 fail. Against main's code: 4 fail (two because the new files are not there).
- 14 mutations: 13 went red. The one that did not showed a filter that did nothing; it is removed.
- `npm run build`: exit 0.
- Full platform suite: running in four shards, no result yet.
- **Not run yet:** lint on the whole tree, the rules suite, the emulator suites that touch grading, the ledger check, each cut alone on the base.

### Findings, not cut

- **New teacher view, finding 28** (`src/platform/teacher/nextView/homeModel.js:99` to `:106`, `src/components/teacher/next/NewTeacherHome.jsx:157`): a student with no lesson open still counts as "not started", then as "need you" after five minutes.
- **Live Class, Walkthrough** (`src/platform/teacher/walkthroughMonitor.js:47`): "Not started" for the same student. Same cause as 28.
- **Assignment details** (`src/components/teacher/AssignmentHub.jsx`): its own "In progress" box; by the code, unchanged after the final date.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
| Student, a secure Test, a question with more than one part answered in a tool, after the last part | "Review all parts, then submit" above a button that says "Save answer". Nothing is lost: by the code the Test saves as the student types, before every move and before its own Submit. From before #954. Read in the code, not watched | no | student | heading `src/MultiAnswerGrader.jsx`:404, button `src/components/question/RichQuestionRuntime.jsx`:705 | none |
| Student, a Recovery turned in as a whole, a question with more than one part, after the last part | "Review all parts, then submit" just above a button that says "Save answer". Pressing the Recovery's own Submit there, then "Submit anyway", turns it in without the answer on the screen. On main `8397800f19fe` alone (`recovery-turn-in-build/pictures/submit-or-save/question-2-saved-1366-main-alone.jpg`) | yes | student | `src/MultiAnswerGrader.jsx`:404 and `src/components/question/RichQuestionRuntime.jsx`:324, `reviewHeading` | demo-school test page, a made-up student, rig `ea9fbd901` |
| Student, a Recovery on a phone (390 x 844), just after saving an answer, not scrolled | "Answer saved… you can change it until you submit", but no Submit button: it is 434 px below the edge, and "Save answer" is out of sight too. On main `45f9341d7e24` alone (`recovery-turn-in-build/pictures/submit-or-save/side-by-side-one-saved-390.jpg`, left) | no | student | `src/components/student/SectionRecoveryRunner.jsx`, the last row of `AssessmentRunner` | demo-school test page, a made-up student, rig `ea9fbd901` |
| Home and a class page, when the teacher's connection drops for more than 75 seconds, or is slow just after opening | The last known answers age: students who are working turn into "not signed in" or "Disconnected", and nothing says the connection is gone. Seen in the assignment panel over the class page; for Home itself read in the code, not watched | yes | teacher, visitor | `src/app/teacher/useTeacherPresence.js` | nine made-up students on the emulators |
| A teacher whose lesson is also given to another teacher's class: Assignments, press the lesson | A button for the other teacher's class, and the page may open on it: "Students · live now, 0 in class", all zeros, as if the class were empty | no | teacher | `src/components/teacher/AssignmentHub.jsx`, `assignedClasses` | two made-up teachers sharing a lesson, on the emulators |
| Student, a Recovery just turned in, phone, 200% text | "Original", "Recovery" and "Final" run into each other above the scores: "OriginaRecoveryFinal" (`recovery-turn-in-build/pictures/held/finished-phone-large-text.jpg`) | no | student | `src/components/student/SectionRecoveryRunner.jsx`, the three columns on the finished page | test school, tests/browser/teacherWorkflow fixture, behind the proved block |
| Grades, any class, Details for a student, the question cards | Our own code names in each card's title: "Question 28 · polynomialWorkshop · Grade ×1.75", "Question 29 · multiAnswer". At 200% text on a phone the long one runs out of its card (`recovery-turn-in-build/pictures/held/headings-last-laptop.jpg`, `headings-last-phone-large-text.jpg`) | yes | teacher, visitor | `src/app/teacher/gradebookTabView.jsx` | demo school: preview `19a69d6ac` with my six cuts, behind the proved block |
| Grades, Algebra II — Period 3, Remainder & Factor Theorems, Assignment details, Warm-Up & DOL Recovery | In green: "Ready: a student who needs it can recover the Warm-Up and the DOL with fresh questions." Now cut 7, held. The lesson closed on Dec 18, so nobody can. Press "Show who can recover" and the numbers right below say 30 closed and 29 closed (`recovery-turn-in-build/visitor-walk/15-hub-roster.jpg`) | yes | teacher, visitor | `src/platform/recovery/recoveryReadinessCopy.js:64` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| Same place, press the Completed number | "Adler, Quinn. Finished. The higher of the original and the Recovery is recorded." The student's Recovery was 100% and 90% is recorded: the 90% cap is not mentioned. Now cut 9, held (`recovery-turn-in-build/visitor-walk/18-hub-roster-end.jpg`) | yes | teacher, visitor | `src/platform/recovery/teacherRecoveryRoster.js` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| Same place, the list under "Ready" | "Warm-Up Q1: ready — its own Question Family", five times: our own word, which no visitor knows. Now cut 8, held | yes | teacher, visitor | `src/platform/recovery/recoveryReadinessCopy.js:32` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| Grades, same lesson, Details for Adler, Quinn | The first thing in a good student's record is "Academic integrity consequence", with "Prohibited cellphone use" already chosen. The Recovery and the answers are below it (`recovery-turn-in-build/visitor-walk/12-details-recovery.jpg`) | yes | teacher, visitor | `src/app/teacher/gradebookTabView.jsx`, `AssignmentGradeOverrideControls` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| Same Details, the question cards | The note says "Exit ticket: ... The questions below show the original answers." It stands above Question 1, a Warm-Up question. The exit ticket is Questions 28 and 29, at the far end, and no card says which part of the lesson it belongs to. The missing labels are on main; the note is my cut 2. Now cut 5, held (`recovery-turn-in-build/visitor-walk/13-details-questions.jpg`) | yes | teacher, visitor | `src/app/teacher/gradebookTabView.jsx` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| Same Details, "Back to class list" | A plain grey browser button among styled ones | no | teacher | `src/app/teacher/gradebookTabView.jsx` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| Grades, class table, the DOL column | A small "R" touching the next column's "Standard". What it means shows only when a mouse rests on it (`recovery-turn-in-build/visitor-walk/11-gradebook-row.jpg`) | no | teacher | `src/app/teacher/gradebookTabView.jsx` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| As the student Quinn Adler: Grades, See results, Remainder & Factor Theorems | "Original 21%, Recovery 100%, Final 90%", with no word on why 100% became 90%. Now cut 6, held (`recovery-turn-in-build/visitor-walk/22-student-results.jpg`) | yes | student, visitor | `src/components/student/SectionRecoveryPanel.jsx:141` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| Same page, "Your answers and solutions" | "Your answers could not be loaded right now. Try again." Pressing Try again three times changes nothing. Checked: the demo only; the real server answers. Any closed lesson with Practice questions is affected (`recovery-turn-in-build/visitor-walk/22-student-results.jpg`) | yes | visitor | `scripts/lib/previewReviewMyWork.mjs`, preview branch: `createHash` is not there in a page | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| The whole demo school | One student has a finished Recovery and none has one open, so a visitor can never be shown a student taking one | no | visitor | `tests/browser/teacherWorkflow/demoSchoolAlgebraTwo.js:300` | demo school: preview `19a69d6ac` with my four cuts, behind the proved block |
| Student, any page just after signing in, with two Recoveries open; phone, large text | The "2 Recovery opportunities" pop-up covers 53% of the window for 10 seconds, the sentence being read included (claim and pictures: entry of 2026-12-23, "a pop-up covers half the page") | no | student | `src/platform/recovery/studentRecoveryNotices.js:133`, `src/ui/uiKit.css:15` | invented school, tests/browser/teacherWorkflow fixture |
| Teacher dashboard, top of every page | "Assignments, eight class periods, DOL schedules, inclusion supports, and evidence reports" under the title, whatever the class or school | yes | teacher, visitor | `src/app/teacher/TeacherWorkspace.jsx:1042` | invented school, tests/browser/teacherWorkflow fixture |
| Grades, class table, Overall column, laptop | "1/6 ANSWERED" and "100% ON THOSE" break over two lines inside tall ovals, so a row fills a third of the window | yes | teacher | `src/app/teacher/gradebookTabView.jsx` | invented school, tests/browser/teacherWorkflow fixture |
| Student: Grades, See results, Continue, a finished Recovery; phone, large text | "Original", "Recovery" and "Final" run into each other | no | student | `src/components/student/SectionRecoveryRunner.jsx:758` | invented school, tests/browser/teacherWorkflow fixture |
| Student: the same page, when time ran out (only once cut 1 is live) | "Nice work finishing your Recovery." above "Time ended, so your saved answers were turned in." | no | student | `src/components/student/SectionRecoveryRunner.jsx:755` | invented school, tests/browser/teacherWorkflow fixture |
| Teacher Home, live tiles; laptop, large text | The "Establishing Baseline" pill runs past the edge of its tile | no | teacher | `src/components/common/StudentPerformanceBadge.jsx:57` | invented school, tests/browser/teacherWorkflow fixture |
| Grades, class table; phone | Columns to the right are cut off mid-word | yes | teacher | `src/app/teacher/gradebookTabView.jsx`:213 | invented school, tests/browser/teacherWorkflow fixture |
| Teacher Home, a live tile for a student with no lesson open | A red tile with the same label twice, "No assignment open", an advice box and five buttons, one of them "Parent follow-up". For a student who finished, it reads as an alarm | yes | teacher | `src/components/teacher/LiveClassMonitor.jsx` | invented school, tests/browser/teacherWorkflow fixture |
| Grades, Details, question cards | "Question 1 · multiAnswer · Grade ×4": an internal code for the kind of question | yes | teacher | `src/app/teacher/gradebookTabView.jsx`:246 | invented school, tests/browser/teacherWorkflow fixture |
| Grades, class table; laptop, 1366 wide | Column headings run together: "ClassworkPracticeDOL" | yes | teacher | `src/app/teacher/gradebookTabView.jsx`:213 | invented school, tests/browser/teacherWorkflow fixture |
| Grades, Details | "DOL Recovery" in one box and "Exit ticket" in the next name the same thing | no | teacher | not looked up | invented school, tests/browser/teacherWorkflow fixture |
