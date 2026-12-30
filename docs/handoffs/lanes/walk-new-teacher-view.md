# Lane: walk-new-teacher-view

Branch `claude/lane-walk-new-teacher-view`. A visitor walk of the NEW teacher view, made-up demo school only. Newest entry on top.

## 2026-12-30 06:55 UTC: set 1 is cut on the after-release line

Asked by the lanes lead: set 1 has the owner's yes (W1, W2, told to me by the lead on 25 December) and goes on `origin/claude/lane-after-release-set`, tip `7e54fc738c6c4fc6cf15fce44d57395a3db03af1`.

- **File:** `slice-patches/walk-new-teacher-view/on-after-release-7e54fc738/SET-1.patch`, sha256 `5e223e8a0f1316266c8199383a5b78234ebe769b2e05bb51b47c15301de673b2`, tree `bb68af84a813`. Its three parts stand beside it, in order 1, 2, 3.
- **What moved:** nothing. Every added and removed line is the same as in the last set 1 (`200d031e3947`).
- **Ledger, one step from that tip:** exit 0. **Edited existing checks:** none. **Server functions touched:** none.
- **Whole platform suite on `bb68af84a813`,** ended 07:30: 25,567 tests, 25,565 pass, 0 fail, 2 skipped by the tests themselves.
- **`npm run audit:theme-colors`: red, and it is the base's own.** All its lines name `GoalEvidencePage.jsx`, which set 1 does not touch.
- **Worksheet audit, 30 December: TAKE,** read line by line; 359 near tests, 0 fail; 3 planted faults, 3 red.
- **Where the owner's yes stands:** the lanes lead's board, OWNER'S ANSWERS, group 13, 16:22 UTC on 25 December. W1 is its T1; W2 is its T2, T3 and T4.
- **`teacher-new-view` passes on `bb68af84a813`,** run once on 30 December, ended 07:41: 3 of 3 commands exit 0, no alarm; 132 journeys, 0 findings, set 1's `tabInSight`, `left` and `unlinked` among them. On the shared rig at `8590bdb9345e`, which starts and is proved on this tree. **Not run:** the other browser jobs, `polish-screens` among them.
- **Sets 2 to 7** wait for the owner and are cut once, after his answers.

## 2026-12-30 06:52 UTC: fit on the new line, tried and not cut; W3 to W16 are still open

- **New line:** `origin/claude/lane-after-release-set` at `7e54fc738c6c`. All new work is cut from it. It holds neither set 1 nor the lanes' fourth set.
- **Tried in order, set 1 first, then patches 4 to 17, without the rest of the fourth set.** 3 of set 1 and patches 6, 8 and 17: clean. Patches 4, 5, 7, 9, 11, 12, 13, 14, 15 and 16: code clean, ledger rows to join. **Patch 10: one line of code to join,** the message after "Assign to class" in `TeacherWorkspace.jsx`, which has a second form there for a district with no Google Classroom (behind a switch that is off). My sentence fits both forms.
- The set files as they are do not apply there, because of those rows and the journeys file; each needs one new cut. **Nothing was cut, no test was run.**
- **The owner's answers:** none of W3 to W16 is on `docs/commercial/owner-decisions.md` (read to Q724, 30 December).

## 2026-12-28 01:20 UTC: the fourth set mended its test; my files stand; the audit takes all six

- **The fourth set's end tree is `d7fe73f8391b` now** (its file 0060 mended the test I reported). My six files apply there unchanged. Trees after sets 2 to 7: `7bd543337389`, `e51f4d660946`, `dd9be2a6e984`, `ce2979179821`, `1d21e62d93ca`, `11a39bf69f8d`. Ledger in one step from `main`: exit 0. `gradeExportReasonWords.test.mjs` passes there: 3 of 3.
- **Worksheet audit:** set 4 `9a04cdb7e577` CONFIRMED; set 7 `978250501af2` TAKE, on the owner's yes to W16. So all of sets 2 to 7 have its TAKE. It ran 35 near files on `11a39bf69f8d`: 309 tests, 0 fail.
- **Open:** only the owner's answers, W3 to W16. **Not run:** any browser job on this base.

## 2026-12-28 01:10 UTC: sets 2 to 7 on the fourth set, rejoined on main e621c17f0d0d

Base: end tree `f80367512598` (`claude/lane-polish-fixes-assignments-library` at `762f0d3f25de`, `slice-patches/fourth-set-on-main-e621c17f/`, 82 files on `main` `e621c17f0d0d`). Files are in `slice-patches/walk-new-teacher-view/on-fourth-set-on-main-e621c17f/`. **They replace every older cut.**

| Patch | Tree after it | What moved | sha256 |
| --- | --- | --- | --- |
| `SET-2.patch` | `39270a1cf780` | unchanged | `9a7cc73f3dbd7fa69e272c17a81ff08e6a5b80d064e3c5515788280dbb4fb4fe` |
| `SET-3-AFTER-SET-2.patch` | `9e5448d1cd98` | unchanged | `6d1f07c1ca6e872429901aa03e9077d2051e82cf0160bf167b166676733b4a58` |
| `SET-4-AFTER-SETS-2-AND-3.patch` | `bfb483622283` | new cut: one ledger row beside mine in `SignInAccess.jsx.json`; every line of mine is the same | `9a04cdb7e577008f0176a3d3ae548a67f30fff5fbd1efb3fcfcd9e7ecd782066` |
| `SET-5-AFTER-SETS-2-TO-4.patch` | `d9e6534e82ad` | unchanged | `475ed147095f0f3fbb3ddc83324fa6a85eb1f44e537228e5269e7762640fc06a` |
| `SET-6-AFTER-SETS-2-TO-5.patch` | `f141ab8c138f` | unchanged | `881af193eeff3dad99e9c4b742c8138e03106aae466a41b1ece8bee52e733c22` |
| `SET-7-AFTER-SETS-2-TO-6.patch` | `ccda5f0b018b` | unchanged | `978250501af2a71ec8aa05f6d3ef8b2634c05a9d4e1ee2f309a94de7cd614819` |
| `SETS-2-TO-7.patch` | `ccda5f0b018b` | the six in one file | `8b91b90ef3790ca04fe49ba337b0c274bf3c7c0b70f3b72d18bceae93573b24f` |

- **Ledger, one step:** from `main` exit 0; from the fourth set's end tree exit 0, after set 4, 5, 6 and 7 each.
- **Near platform tests** on `ccda5f0b018b`, 584 files: 5,623 tests, 5,622 pass, **1 fails, and it is the fourth set's own:** `gradeExportReasonWords.test.mjs`, "the stored reason has plain words…". The bare fourth set fails it too, without my patches. `main`'s commit `b1f0f3d2e` changed the file it reads.
- **Not run on this tree:** any browser job, by the lanes lead's order.

## 2026-12-26 22:57 UTC: sets 2 to 7 apply unchanged on the fourth set, rejoined on the new main

Base: end tree `88e52fb3442d` (`claude/lane-polish-fixes-assignments-library` at `a6d6a54bd4ae`, `slice-patches/fourth-set-on-main-7205e19b/`, 82 files on `main` `7205e19b49f0`). The files are the same ones, in `slice-patches/walk-new-teacher-view/on-fourth-set-on-main/`; no sha256 changed.

| Patch | sha256 begins | Tree after it |
| --- | --- | --- |
| `SET-2` | `9a7cc73f3dbd` | `3993862f564d` |
| `SET-3-AFTER-SET-2` | `6d1f07c1ca6e` | `d72650490e1a` |
| `SET-4-AFTER-SETS-2-AND-3` | `9f21a21414b7` | `a83bfe32b9a2` |
| `SET-5-AFTER-SETS-2-TO-4` | `475ed147095f` | `71677174a19f` |
| `SET-6-AFTER-SETS-2-TO-5` | `881af193eeff` | `e053641a433d` |
| `SET-7-AFTER-SETS-2-TO-6` | `978250501af2` | `b00e3c03dd55` |

- **Ledger, one step:** from `main` exit 0; from the fourth set's end tree exit 0.
- **Near platform tests** on `b00e3c03dd55`, 577 files: 0 fail.
- **Not run on this tree:** any browser job or journey, by the lanes lead's order.
- No patch adds a callable, a trigger, a server write or a role-wide browser list. None touches the district files.

## 2026-12-26 14:21 UTC: set 7, "Give extra time" keeps the keyboard's place (row N18)

- **Row N18 as written is gone on this base.** I looked at 1366 and 390 wide: the app does not slide the heading under the top bar, and one button at a time says "Give extra time". It is in the Gradebook, on a student's details, not on Home.
- **What was left:** each press takes its own button away and the keyboard's place with it, to the top of the page. On a laptop the form's own button opened below the screen. Both are cured.
- `slice-patches/walk-new-teacher-view/on-fourth-set-on-main/SET-7-AFTER-SETS-2-TO-6.patch`, one patch (17), sha256 `978250501af2a71ec8aa05f6d3ef8b2634c05a9d4e1ee2f309a94de7cd614819`, tree `4ae04895612d`, OWNER-GATED (W16). File: `src/components/teacher/StudentExtraTimeControl.jsx`.
- **Ran:** `extraTimeKeepsPlace`, light and dark, 1366 and 390, passes; without the patch it fails at both sizes. 562 near tests, 0 fail. Ledger over sets 2 to 7 in one step: exit 0. No existing check is edited.
- **A limit:** pressed in the first moment, while the lines above are still being read, a late line can push the form down again, by 58 pixels when I tried it. The first cut of this set (`0ecc17f3213e`) had a check that missed this; it is void. The check waits for the page now, and looks again at the end. The app's code is the same in both.
- **With another lane:** `REFUSED-SAVES-SAID-PLAINLY` (empty, loading and error states) changes the import lines and one other line of the same file. Not tried together.
- **Not run:** CI's jobs, `privateControlsJourneys.mjs`, which presses this control too. **Audit:** not read yet.

## 2026-12-26 14:10 UTC: sets 2 to 6 are on the fourth set, rejoined on main; set 1 is in that set

**This corrects the first entry of today.** What was merged as #1016 is another set. The lanes' fourth set is still to land: `claude/lane-polish-fixes-assignments-library` at `cb83a9a5b67b`, `slice-patches/fourth-set-on-main/`, 82 commits on `main` `f92c3c2183ee`, end tree `25d7b23ae8eb`. **Set 1 is its commit 0031, so set 1 is not to be landed by itself.** I took the folder `on-main-f92c3c218/` away again: nothing in it is to be used.

Base: that end tree. Files are in `slice-patches/walk-new-teacher-view/on-fourth-set-on-main/`. **They replace every older cut.**

| Patch | Tree after it | What it is | Waits for the owner on | sha256 |
| --- | --- | --- | --- | --- |
| `SET-2.patch` | `6b29cf8ff810` | the file the audit took | W3, W4, W5, W6 | `9a7cc73f3dbd7fa69e272c17a81ff08e6a5b80d064e3c5515788280dbb4fb4fe` |
| `SET-3-AFTER-SET-2.patch` | `9ff88f16804b` | the file the audit took | W7, W8 | `6d1f07c1ca6e872429901aa03e9077d2051e82cf0160bf167b166676733b4a58` |
| `SET-4-AFTER-SETS-2-AND-3.patch` | `22524ce32ac7` | the file the audit took | W9, W10, W11 | `9f21a21414b75eec669012740cf46e5ce7e6f90bcfc7ea19a3c777550f6f27ab` |
| `SET-5-AFTER-SETS-2-TO-4.patch` | `1af96d7c2243` | new cut: every changed line is the same, two ledger rows beside them moved | W12, W13 | `475ed147095f0f3fbb3ddc83324fa6a85eb1f44e537228e5269e7762640fc06a` |
| `SET-6-AFTER-SETS-2-TO-5.patch` | `ea6a93f7e827` | the file the audit took | W14, W15 | `881af193eeff3dad99e9c4b742c8138e03106aae466a41b1ece8bee52e733c22` |
| `SETS-2-TO-5.patch` | `1af96d7c2243` | the four in one file | W3 to W13 | `608f7d70bd24b114565ed7fc6e575b24e36fde080a10c24c699909e0be0b91ad` |
| `SETS-2-TO-6.patch` | `ea6a93f7e827` | the five in one file | W3 to W15 | `3fce944ebe324e7e5f17488b12f4d8e25c7f43b71c0ff66057d5c3b2c37ef1a8` |

- **Ledger, one step each from that end tree, exit 0:** set 2 alone; sets 2 to 5; sets 2 to 6.
- **Worksheet audit, final word: ALL TAKE** on sets 2 to 6 on the earlier fourth set, on the owner's yes to W3 to W15. **Confirmed on this cut too:** it rebuilt all five trees, and they equal these.
- **Edited existing check, one in all:** `tests/platform/assignmentLibrary.test.mjs`, line 191, in patch 10.
- **Near platform tests** on `ea6a93f7e827`, 577 files, ended 14:16: 5,582 tests, 0 fail. A run on bare `main` was stopped and counts for nothing.
- **Not run on this tree:** any browser job, by the lead's order: the sets wait for the owner.

## 2026-12-26 14:08 UTC: all six sets are cut on the new main; set 1 is NOT on main

- **Set 1 did not land.** The fourth set was merged (#1016) without its commit 0031. `TeacherTopBar.jsx` on `main` does not slide its tabs, and set 1's test file is not there. So set 1 is delivered again, by itself.
- **None of my six sets is on `main`.**

Base: `main` `f92c3c2183ee5547309746815f2a1fe81f87eb3c`. Files are in `slice-patches/walk-new-teacher-view/on-main-f92c3c218/`. **They replace every older cut.**

| Patch | Tree after it | Waits for the owner on | sha256 |
| --- | --- | --- | --- |
| `SET-1.patch` | `ce9136450038` | nothing: W1, W2 are yes | `5e223e8a0f1316266c8199383a5b78234ebe769b2e05bb51b47c15301de673b2` |
| `SET-2-AFTER-SET-1.patch` | `04122bd48bb4` | W3, W4, W5, W6 | `507acd6b59aaf036f746a30a18e711c7240f82b0dd1e824e98c26eae3c08c6ba` |
| `SET-3-AFTER-SETS-1-AND-2.patch` | `4e35bd7e241a` | W7, W8 | `14fb0aadebd61ca80c166e719c398d954cdb9c01d808a84016e4de11d4fdabbb` |
| `SET-4-AFTER-SETS-1-TO-3.patch` | `187d8f5021f9` | W9, W10, W11 | `ae075ab705ea199e8ddb4c5d1b590265c48db89e3915983698f47becc6dd1161` |
| `SET-5-AFTER-SETS-1-TO-4.patch` | `e560beeb51a2` | W12, W13 | `c8e58d9bc3ae8ef4fb6348a553acac21a0fd9a310a6fdf5844b483410b88dd62` |
| `SET-6-AFTER-SETS-1-TO-5.patch` | `f27330f94b8e` | W14, W15 | `2c2f43129fb9b7e949d4eb618f13e6bc3f76d750ee0a87d376ec8e006dc8e836` |
| `SETS-2-TO-6-AFTER-SET-1.patch` | `f27330f94b8e` | W3 to W15 | `52e97322a1d2ab60d6eddf11276b07d8e081d2a9524f8db015436df84ba292b3` |
| `ALL-SIX-SETS.patch` | `f27330f94b8e` | W3 to W15 | `8464cd7a586fa23b354cea25a5e93a373cf7ef8379bc97254fb3bcc7b4257c92` |

- **What moved: ledger rows only.** I compared the lines of code, tests and notes with the cuts the audit took: none differs. The small patch `0-SET-1-NOTES-SAY-YES` is gone; set 1's own notes say it.
- **Ledger, one step each, all exit 0:** set 1 alone; sets 2 to 5 and sets 2 to 6 on a made-up merge of set 1; all six.
- **Worksheet audit, final word on sets 2 to 6, on the fourth set (`a6adaf3e2c67`): ALL TAKE,** on the owner's yes to W3 to W15. Its run: 6 browser jobs, 91 commands, no alarm; near tests 4,763 and tools 2,201, 0 fail; planted faults in sets 4, 5 and 6 all caught.
- **My CI run on `a6adaf3e2c67`,** ended 00:14: `polish-screens` (with `noticesAboveFooterJourneys`), `teacher-new-view` and `teams-family-emails` pass. **`pass3-student-journeys` FAILS, 1 command:** `assignmentChromeJourneys.mjs` looks for a heading "Literal Equations" on a student's question and does not find it. None of my patches touches that screen. Not looked into further; not run on the bare fourth set.
- **Running now:** 562 near platform test files on all six sets, then `polish-screens` (both halves) and `teacher-new-view` on set 1 alone. The sets that wait for the owner are not run in a browser again until he answers.

## 2026-12-25 23:22 UTC: near tests pass on the fourth set; one red command on set 1 alone, not explained yet

- **Near platform tests on `a6adaf3e2c67`** (sets 2 to 6 on the fourth set), 572 files: 5,528 tests, 0 fail.
- **CI on set 1 alone, `main`'s tree `2ebffaeaca03`:** `teacher-new-view` passes. **`polish-screens` FAILS, 1 command of its 59:** `noticesAboveFooterJourneys.mjs`, one check, at 1366 and 1024 wide ("why nothing was saved, and the buttons under it, are clear of a notice"). It found no notice on the screen at all: 0 where it wants at least one. The buttons were clear.
  - **Likely, not proved:** the notice had timed out. I ran three other test runs on this machine at the same time, and the job took 2,529 s where it took 1,894 s before. The same command passed on `58aff8bf5d98`, which holds set 1 too. Set 1 touches neither that screen nor the notices.
  - The run below runs it again, on the tree that will land.
- **Running now, on `a6adaf3e2c67`, with nothing beside it:** `polish-screens`, `teacher-new-view`, `teams-family-emails`, `pass3-student-journeys`.

## 2026-12-25 23:00 UTC: sets 2 to 6 are cut on the fourth set

Base: the end tree of the fourth set, `1b5c06bf98b357fd32366fe046db5f6afef8f5aa` (`claude/lane-polish-fixes-assignments-library` at `487e4253f727`, 82 commits on `1d0c8fcc1c88`). Set 1 is its commit 0031. Files are in `slice-patches/walk-new-teacher-view/on-fourth-set/`. **They replace every older cut.**

| Patch | Tree after it | Waits for | sha256 |
| --- | --- | --- | --- |
| `SET-2.patch` | `20927a356861` | W3, W4, W5, W6 | `9a7cc73f3dbd7fa69e272c17a81ff08e6a5b80d064e3c5515788280dbb4fb4fe` |
| `SET-3-AFTER-SET-2.patch` | `02f1ebff3561` | W7, W8 | `6d1f07c1ca6e872429901aa03e9077d2051e82cf0160bf167b166676733b4a58` |
| `SET-4-AFTER-SETS-2-AND-3.patch` | `236ee1478e13` | W9, W10, W11 | `9f21a21414b75eec669012740cf46e5ce7e6f90bcfc7ea19a3c777550f6f27ab` |
| `SET-5-AFTER-SETS-2-TO-4.patch` | `f471ede403de` | W12, W13 | `0983cc6b61519b79fb7b3d0958106ff177d88b1d92bd4fcb63a1fde7e0862e0c` |
| `SET-6-AFTER-SETS-2-TO-5.patch` | `a6adaf3e2c67` | W14, W15 | `881af193eeff3dad99e9c4b742c8138e03106aae466a41b1ece8bee52e733c22` |
| `SETS-2-TO-5.patch` | `f471ede403de` | W3 to W13 | `8d89ff1811f8afda80d9391f3526be4acce3abfb5aaeca30177367427ee2d444` |
| `SETS-2-TO-6.patch` | `a6adaf3e2c67` | W3 to W15 | `a1a39920769885948d7489692176f80fbfe423a1d0013eb6a990245f412e6da9` |

- **What joined:** ledger rows only; no line of code by hand. The cut on `1d0c8fcc1c88` had one join in code, in patch 14, and it stands.
- **New in set 2:** `0-SET-1-NOTES-SAY-YES.patch`, two notes pages that now say the owner said yes to W1 and W2. No code.
- **Ledger, one step each from that tree:** sets 2 to 5 exit 0, sets 2 to 6 exit 0, set 2 alone exit 0.
- **Edited existing check, one in all:** `tests/platform/assignmentLibrary.test.mjs`, line 191, in patch 10, for W9.
- **Not run on this tree yet:** any test or browser job.

## 2026-12-25 22:53 UTC: set 1 is in the fourth set already

- **Commit 0031 of the fourth set is set 1, whole** (`claude/lane-polish-fixes-assignments-library`, `slice-patches/fourth-set/`). Code and tests are the same line for line; only the wording of two notes and their ledger rows differs. So `SET-1.patch` is not to be landed by itself, and the strip of tabs is not built twice.
- **Sets 2 to 6 on that fourth set**, tried on its 65 commits (tree `4c94f3fe4252`): no code joined by hand, only ledger rows; ledger exit 0 after set 2 and after set 6. No file is delivered for it yet, because the fourth set is not finished. The files in `on-third-set/` stand until then.

## 2026-12-25 22:41 UTC: all six sets on the integrator's third set

Base: `1d0c8fcc1c88495a7b2b5031a8b34150ae78fa4a` (#1015), as the lanes lead ordered at 22:38. Files are in `slice-patches/walk-new-teacher-view/on-third-set/`. **They replace every older cut.**

| Patch | Tree after it | What changed | sha256 |
| --- | --- | --- | --- |
| `SET-1.patch` | `c864f1931b21` | same file as on main; by itself | `200d031e394778a107afc91fba1f4eb4412e11cdb8f5debfb5fb4c12e7fda542` |
| `SET-2-AFTER-SET-1.patch` | `32431b8a81ea` | same file | `ec95d5bfa16c34408232908092679b1ebc681273f0f3154bb7b2ef334bb19422` |
| `SET-3-AFTER-SETS-1-AND-2.patch` | `934bc3dc4c44` | same file as on main | `48d442cc3419a76479704305d2cba36359ce94a911d8a7cf2e9c8d35d4132275` |
| `SET-4-AFTER-SETS-1-TO-3.patch` | `879695a2130a` | cut again: ledger rows of `StudentsRoster.jsx` joined; no line of code differs | `cbad60bac16be6e8aaea250c11fab2d3c49eb6d740775158e1f34b450996c705` |
| `SET-5-AFTER-SETS-1-TO-4.patch` | `89d7468bed43` | cut again: see below | `d47ffc6793d4c0b8d4a5f554901b034cc93fe78c5a6485b7ed093c4f7fa55463` |
| `SET-6-AFTER-SETS-1-TO-5.patch` | `539a6250b4e5` | cut again: only the lines around it moved | `2c2f43129fb9b7e949d4eb618f13e6bc3f76d750ee0a87d376ec8e006dc8e836` |
| `SETS-2-TO-5-AFTER-SET-1.patch` | `89d7468bed43` | the four in one file | `013ecd7ecc9ba63b3889457d8191348888a299bfbb58a7f2290ae2edb8afb67e` |
| `ALL-FIVE-SETS.patch` | `89d7468bed43` | the five in one file | `cd644c8370e21edccc95f69239837dff18f8823a0ed10a7ea8586f07e92b14fd` |

- **The one join in code, patch 14:** #1015 makes Cancel and Back to Creator in the assignment review call `leaveReview` (it asks first). Those two buttons keep that and take the app's look from mine.
- **Ledger, one step each, all exit 0:** set 1 alone; sets 2 to 5 on a made-up merge of set 1; sets 2 to 6 on the same; all six.
- **Running now, on `main`'s tree and not on this base:** `polish-screens` and `teacher-new-view` on set 1 alone, tree `2ebffaeaca03`. **Not run on this base yet:** any test or browser job.

## 2026-12-25 22:39 UTC: set 1 can land by itself; all sets are cut on main; set 6 is new

Base: `main` `e079f93ece87` (#1014, the integrator's second set). Files are in `slice-patches/walk-new-teacher-view/on-main-e079f93/`. **They replace every older cut.**

| Patch | Tree after it | What changed | sha256 |
| --- | --- | --- | --- |
| **`SET-1.patch`**, by itself | `2ebffaeaca03` | only its notes and ledger records: they say that the owner said yes to W1 and W2 | `200d031e394778a107afc91fba1f4eb4412e11cdb8f5debfb5fb4c12e7fda542` |
| `SET-2-AFTER-SET-1.patch` | `531875dc66d1` | same file | `ec95d5bfa16c34408232908092679b1ebc681273f0f3154bb7b2ef334bb19422` |
| `SET-3-AFTER-SETS-1-AND-2.patch` | `e42ece8c6da8` | same change; a neighbouring ledger row differs | `48d442cc3419a76479704305d2cba36359ce94a911d8a7cf2e9c8d35d4132275` |
| `SET-4-AFTER-SETS-1-TO-3.patch` | `36e015953abf` | same file | `33dcfb36421ae867b9b0ac20be0cd60aa8d726f0718eb1536260464d2f36d5b7` |
| `SET-5-AFTER-SETS-1-TO-4.patch` | `9fb5e2c2d8ba` | same file | `79505f177588f7a477ebf826ec17d108ee9ec18aa4385fda004ac9c4ef11ea09` |
| `SET-6-AFTER-SETS-1-TO-5.patch` | `13501bb89ecc` | **new** | `ae1a7e39aafb37bfa4d648bfcf05feca15836c7b55ce05e479a638f014057b2d` |
| `SETS-2-TO-5-AFTER-SET-1.patch` | `9fb5e2c2d8ba` | the four in one file | `33262852d44040abe7c80cbd2ee9dd65acb312ffd25d6779e1741c11f8516dc0` |
| `ALL-FIVE-SETS.patch` | `9fb5e2c2d8ba` | the five in one file | `6590b42d7e971024f25ebcc4c59ae03abb667f5c8c98fe5239d1464da21adf5a` |

- **Audit:** the worksheet audit takes the stricter set 5 (`79505f177588`) on the owner's yes, and finds that set 1 can be listed by itself. Audit one is asked to read sets 1 and 2 line by line.
- **Ledger, in one step each, all exit 0:** set 1 alone on `main`; sets 2 to 5 on a made-up merge of set 1; sets 2 to 6 on the same; all six on `main`. `switchLedger.test.mjs` on set 1 alone: 14 pass.
- **Running now:** `polish-screens` and `teacher-new-view` on set 1 alone.

**Set 6, OWNER-GATED, one question each** (rows 33 and 34), found by a script that presses each kind of button and asks whether the answer is on the screen:

- **15:** in Failure notices, the answer to "Save as my default" and to "Send through TEAMS" stands by the button (W14).
- **16:** on Pacing, a skill that is pressed stays where it is (W15).
- **Ran on `92c7fee40ce2`:** `teamsFailureNotices.mjs` 105 checks pass, and without the patch its two new checks fail in all four runs (two sizes, two themes); `pacingHolds` passes, light and dark, 1366 and 390, and fails at both sizes without the patch. No existing check is edited; `teamsFailureNotices.mjs` gets new ones.
- The script saw 31 places at both sizes, and three tabs of a student's page. Not seen by it: the tabs Assignments, My Math Path and Supports of a student's page, and what opens inside panels.

## 2026-12-25 22:15 UTC: the audit's word is TAKE on sets 3, 4 and 5; one check in set 5 is stricter

- **Worksheet audit, final word: TAKE** for set 3 `88b99b7bf7be`, set 4 `33dcfb36421a` and set 5 `5c295ff00109`, on the owner's yes, and all five sets as ONE pull request. Its runs on `58aff8bf5d98`: 7 browser jobs, 85 of 86 commands. The one red, `testInClassJourneys` in `app-urls`, is the base's own and green on the integrator's `a76f6c2ec6d0`.
- **Its note on `toolSeen` is taken up:** the check stayed green if the whole page was emptied while a tool loads. It watches the tools' list now. With that fault planted it fails at both sizes; with the patch it passes, light and dark, 1366 and 390. **Only that test file changed**, no app code. The audit has not read this new cut.
- **Its other note stands:** patch 14's buttons outside Review / Edit Setup are held by no test.

| File in `slice-patches/walk-new-teacher-view/on-second-set/` | sha256 |
| --- | --- |
| `SET-5-AFTER-SETS-1-TO-4.patch`, replaces `5c295ff00109` | `79505f177588f7a477ebf826ec17d108ee9ec18aa4385fda004ac9c4ef11ea09` |
| **`ALL-FIVE-SETS.patch`**, the whole in one file | `43186a04dbb2587fa650a6fb357c42c1fcd58de231cf2b21a50238af72b00434` |

End tree on `92c7fee40ce2`: `5359ad02384c`. On `a76f6c2ec6d0` the whole applies unchanged: tree `2d2cb81b7bc4`. Ledger from `92c7fee40ce2` over the whole: exit 0. CI's jobs were not run again for the changed check, and nothing was run on `a76f6c2ec6d0` but the apply.

**Which question each patch waits for:**

| Patch | Question |
| --- | --- |
| 1-TAB-IN-SIGHT | none |
| 2-READS-FROM-THE-LEFT | W1, answered yes |
| 3-WORDS-THAT-LEAD-SOMEWHERE | W2, answered yes |
| 4-CLASSES-IN-PERIOD-ORDER | W3 |
| 5-SETUP-AND-WEEKLY-PATH-FIT | W4 |
| 6-QUESTION-LIBRARY-PLAIN-WORDS | W5 |
| 7-PANEL-LEFT-AND-RENAME | W6 |
| 8-TABLES-ON-A-PHONE | W7 |
| 9-QUESTION-EDITOR-LEFT | W8 |
| 10-LESSON-CARD-WORDS | W9 |
| 11-STUDENT-ACCOUNT-TAB | W10 |
| 12-MASTERY-AND-NAMES-ON-A-PHONE | W11 |
| 13-MATH-TOOL-ON-SCREEN | W12 |
| 14-OWN-BUTTONS | W13 |

## 2026-12-25 21:53 UTC: two more CI jobs and the build pass on all five sets

On the end tree `58aff8bf5d98`: `pass3-student-journeys` and `teams-family-emails` pass (2 of 2 jobs). `npm run build` exit 0, first-load within baseline. **Not run:** the other browser jobs.

## 2026-12-25 21:20 UTC: CI's two jobs and the platform suite are done on all five sets

On the end tree `58aff8bf5d98` (all 14 patches on `92c7fee40ce2`):

- **`polish-screens` and `teacher-new-view` pass:** 2 of 2 jobs, 62 of 62 commands exit 0. That includes the new journeys `toolSeen` and `ownButtons`.
- **The whole platform suite:** 24,454 tests, 24,443 pass, 9 fail, 2 skipped by the tests themselves. **None of the nine is mine:** the bare base fails the same nine. They count built-in worksheets, and the joined set takes two lessons away. The integrator's newer commit `692792e8d1e6` corrects the counts; all 110 tests of the worksheet and answer-key files pass there.
- **The integrator's branch has moved** to `28507a816231`. The same five patch files apply there unchanged.
- **Running now:** `pass3-student-journeys` and `teams-family-emails`, which open screens patch 14 changes. **Not run:** the other browser jobs, the build on this base.

## 2026-12-25 20:06 UTC: sets 3 and 4 are mended after the audit, all sets are cut on the new base, set 5 is new

Base: `92c7fee40ce24baabbc5dcf44386c213a37c425c` (`claude/pr-second-set-25-december`), as the lanes lead ordered at 20:00. Files are in `slice-patches/walk-new-teacher-view/on-second-set/`. **The set 3 and set 4 files in `on-1013/` are void.**

| Patch | Tree after it | What changed | sha256 |
| --- | --- | --- | --- |
| `SET-1.patch` | `913dc1642a6b` | same change; `teacherNext.css.json` joined, both sides kept | `ebbb651739a0e6d30c2c3351124d67ac4a2ffa4f27692fa046d3aed85baee3c5` |
| `SET-2-AFTER-SET-1.patch` | `abffdf1c1ec5` | same file as on #1013 | `ec95d5bfa16c34408232908092679b1ebc681273f0f3154bb7b2ef334bb19422` |
| `SET-3-AFTER-SETS-1-AND-2.patch` | `4095de2d571e` | **recut:** the `slides` check | `88b99b7bf7be4939b9829c08a89ee49ab4cd9029e12f49732b203a774b5d95a2` |
| `SET-4-AFTER-SETS-1-TO-3.patch` | `70cf41ec4d8a` | **recut:** patch 12 | `33dcfb36421ae867b9b0ac20be0cd60aa8d726f0718eb1536260464d2f36d5b7` |
| `SET-5-AFTER-SETS-1-TO-4.patch` | `58aff8bf5d98` | new | `5c295ff0010923a915bf0e47242994bcae081bd276819fc8d6cfd8f6c334be2c` |

**The audit's two findings were right, and both are cured:**

- **Set 3, patch 8:** my `slides` check took a picture in a way that turns touch off, and `touchSurvivesScreenshots.test.mjs` was red. It takes it through `screenshotKeepingTouch` now. That check is not edited. My list of near tests had missed it, because it reads the whole folder and names no file: I run the whole platform suite from now on.
- **Set 4, patch 12:** on a phone 320 wide, or with large text, the moved row of Mastery's buttons went under the top bar. The bar is measured now, and the row stands below it. `masteryPart` asks for that at 320 wide and at 150% and 200% text. On the old patch it fails with the audit's own numbers: buttons at 116, bar down to 159.

**Set 5, new** (rows 29 to 31, from the second pass):

- **13, Math Tools:** on a phone, ten of the 27 tools seemed not to open: the page jumped to its top and the tool stood two screens lower. The tool you press is on the screen now.
- **14:** buttons and boxes that were the browser's own have the app's look, in Review / Edit Setup, Failure notices and six more places.

**The dark theme** is walked: all 32 tabs at both sizes, all classes, and at 1366 also with one class; and 25 panels and dialogs at both sizes. No words too faint for the contrast rule and no box left over from the light theme. What the rule found was only the hidden values of three sliders.

**Ran on this base:** ledger after each of the five sets, exit 0. `masteryPart` and `slides`, light and dark, 1366 and 390: pass. `toolSeen` and `ownButtons`, light and dark, both sizes, pass on the #1013 cut; on the base alone `toolSeen` fails on the phone and `ownButtons` at both sizes. **Running now:** the whole platform suite on the end tree. **Not run yet:** any CI browser job on this base, the build.

## 2026-12-25 19:31 UTC: CI passed on all four sets; #1013's head moved and nothing had to change

- **`polish-screens` and `teacher-new-view` pass on the end tree `1fe2f79f9cd5`** (all 12 patches on `3ddc815015ae`): 2 of 2 jobs, 61 of 61 commands exit 0.
- **#1013's head is now `6a770f227557`.** It changes one line in one test file that none of my patches touches. The same patch files, same sha256, apply to it. Trees there: after set 1 `c3f1de29245e`, set 2 `1f56e42df132`, set 3 `6b594f52644c`, set 4 `855200d04aa6`. Ledger from that head over all 12: exit 0. CI's two jobs were not run again for that one line.
- **Now:** a second pass of the walk: the dark theme, tab by tab, and the buttons the first pass missed.

## 2026-12-25 19:00 UTC: all four sets are cut on pull request #1013; set 4 is new

Base: the head of #1013, `3ddc815015ae15e78e2d525cc786ba8148faa0cb`, as the lanes lead ordered at 18:40. All files are in `slice-patches/walk-new-teacher-view/on-1013/`. The older cuts stay valid for the bases they name.

| Patch | Tree after it | Stands | sha256 |
| --- | --- | --- | --- |
| **`SET-1.patch`** | `dddef582df20` | ready on main; W1, W2 answered yes | `3a26402f1e997a78d514dd2bc0a33174924d648b01217c91bb9ec5c8eb8c45c8` |
| **`SET-2-AFTER-SET-1.patch`** | `847c390673ed` | audit one: take, on the old base; W3 to W6 wait | `ec95d5bfa16c34408232908092679b1ebc681273f0f3154bb7b2ef334bb19422` |
| **`SET-3-AFTER-SETS-1-AND-2.patch`** | `9d73c5f89293` | waits for audit one, W7, W8 | `14a72a336d3d4701239e8ae0a25208e7b5eb4013f61ab378e3ae899ee9ecfeae` |
| **`SET-4-AFTER-SETS-1-TO-3.patch`** | `1fe2f79f9cd5` | new; waits for audit one, W9 to W11 | `439d2eafdbc39b7d7b707c089feab707afa4f35b714f9c388a1210bd0b2d8cfd` |
| part `1-TAB-IN-SIGHT.patch` | | | `04e7cf6c7bea9ce7300bbe18c6c074016647c8963254d645fc313abada1561f9` |
| part `2-READS-FROM-THE-LEFT.patch` | | | `963a30b68918245a39d7ab2477050958fe496819731f94241455b8109578e5ca` |
| part `3-WORDS-THAT-LEAD-SOMEWHERE.patch` | | | `99887e1245e20e6b6c5ddb9f8564bac37aef44d12d1e15d61b7ad69a790825a2` |
| part `4-CLASSES-IN-PERIOD-ORDER.patch` | | | `864a5218505569df84e25261b4e67a7e88a35e42b4719b792fbc26d5538cef99` |
| part `5-SETUP-AND-WEEKLY-PATH-FIT.patch` | | | `1b81ae9052e0e6da33bc2e35b7b72e0b8e11a1408cf41f3bae32da6bd6598caf` |
| part `6-QUESTION-LIBRARY-PLAIN-WORDS.patch` | | | `2d6ac63ae4d8622effc5991d54a243ca53e36742153ec8e3a4510b6863081845` |
| part `7-PANEL-LEFT-AND-RENAME.patch` | | | `89ec30b9afe79dfad1f3e1098810e705e86d040d7efaf8f4a2071684f52b89b4` |
| part `8-TABLES-ON-A-PHONE.patch` | | | `c08ab42b00c6929e07170f8f0c04dc133a9670bab4bbf1a26794afd3203e6a5f` |
| part `9-QUESTION-EDITOR-LEFT.patch` | | | `542e26fe871d8619c81a23960e451768dac36b083fce1b238b2573c2f5d5ffc5` |
| part `10-LESSON-CARD-WORDS.patch` | | | `78d0b5bd1d25348d64315d5fdccc4101bc1680ea92309bf94fbfcf5785efd250` |
| part `11-STUDENT-ACCOUNT-TAB.patch` | | | `1f797199c25e336211aa82458147c061613fe75cb1186c515b8954c48f2cec4d` |
| part `12-MASTERY-AND-NAMES-ON-A-PHONE.patch` | | | `d260c4da8b55b3d08e36bbc7c2f8a068f2e9c1e63c2adbbe50ac0ec44c61a45b` |

**Set 4** (rows 6, 20, 22, 25, 26, 27; pictures are in the questions table):

- **10, lesson card:** the badge says ACTIVE, LATE WINDOW, SCHEDULED or CLOSED, not ONTIME; the three date boxes look like every other box; the message over the tabs is one short line.
- **11, a student's Account tab:** one sentence and a button that opens the page it speaks of.
- **12, on a phone:** the part of Mastery you press comes on to the screen (new view only); Save name and Cancel stand together (both views).

**ONE EXISTING CHECK IS EDITED, in patch 10.** `tests/platform/assignmentLibrary.test.mjs`, line 191, the last line of its test. Old: `/publish the saved Google Classroom post, notes, resources, and grade-passback settings/`. New: `/'Choose the class and dates',\s*'The lesson stays in the Library, to use again\.'/`. It asks for the title and the whole message, where the old one asked for part of the message. The base's own copy of the file fails at that line only. The change of words is question W9.

**What joined by hand:** patch 8 and #1013 both add to `teacherNext.css`: both sides are kept. Set 1 meets #1013 only in ledger record files.

**Ran on the end tree `1fe2f79f9cd5`:**

- Journeys `lessonCard`, `account`, `masteryPart`, `nameForm`, light and dark, 1366 and 390: 16 of 16 pass, in a rig proved on this same tree. On the base alone, light only, 6 of 8 fail: `lessonCard` and `account` at both sizes, the other two on the phone.
- The 153 platform and tools test files that name a changed file, and the new ones: 1,467 tests, 0 fail. The first run found 6 failures, all mine: five were in patch 12, which is wired another way now, and one was the check named above.
- Ledger from the base over all 12 patches: exit 0. `switchLedger.test.mjs`: 14 pass. Build 0, first-load within baseline.
- **The rig** needed the student-view walk lane's cure for its made-up administrator (sha256 begins `18a5faafce7c`). Before that cure existed I ran some pages in a rig that had not ended in "proved". That run counts for nothing and was done again in a proved one.

**Running now:** `polish-screens` and `teacher-new-view` on this tree. **Not run:** the other browser jobs the planner names, `tests/tools` as a whole, CI's plain checks, the whole platform suite. Sets 1 to 3 were not run one by one on this base, only all together with set 4.

**Set 3 on its own cut** (`447e5bef5509`, `main` `6542e0864`): both CI jobs passed, 57 of 57 commands, no alarm.

## 2026-12-25 18:10 UTC: set 1 is READY ON MAIN; set 3 is cut again for audit one

- **Set 1:** the lanes lead lists it as ready on `main` (its row 20). **Set 2:** waits for audit one and W3 to W6.
- **Set 3, audit one: "not yet", one fault, and it was right.** In the question editor every button had been given its own colour, so an arrow that cannot be pressed looked like one that can. It is pale again, and `editorLeft` asks for it: with the paleness taken out it fails at both sizes. **The set 3 hashes in the entry below are void.**

| Set 3, on sets 1 and 2 over `main` `6542e0864` (#1007) | sha256 |
| --- | --- |
| `set-3/WHOLE-SET-AFTER-SETS-1-AND-2.patch`, tree `3fbb6358afbc8a6b509841df58de5acce907f91e` | `447e5bef5509c4ba7a2fbdf2b0b94713e6817f91b5389c4f9ed12eb8c4021ab9` |
| `8-TABLES-ON-A-PHONE.patch`, the same change as before | `32f63237de87a8f7761aa86c3ae5642b7f16dc1ac25c78560b2b2a42a49d95d0` |
| `9-QUESTION-EDITOR-LEFT.patch` | `eaba0f5c059b831ebfb844789681a0eb1cfa7c19e4865e98bab54b7347af2950` |

- **Ran:** `editorLeft`, light and dark, 1366 and 390: pass. 800 near tests, 0 fail. Ledger over the three sets exit 0, 42 hunks; `switchLedger.test.mjs` 14 pass. Build 0, first-load within baseline. The code joins with `EDITOR-TWO-TOGETHER` in either order.
- **Running now:** `polish-screens` and `teacher-new-view` on that tree. The run on the old cut was stopped by me before it ended and counts for nothing.

## 2026-12-25 18:01 UTC: set 2 passed CI; set 3 is cut

| What | sha256 |
| --- | --- |
| **Set 3, on top of sets 1 and 2:** `set-3/WHOLE-SET-AFTER-SETS-1-AND-2.patch`, tree `3c0567d12aa32e508ad4201b60a39b8d1cedd788` on `main` `ec2d0ec5700a` | `f6c531e91b6e5e3c093c1b7444472c6c5240ec12ddc08331244cd607b8c29a16` |
| `8-TABLES-ON-A-PHONE.patch`, rows 7, 24 and 28, OWNER-GATED (W7) | `cdeaa382fa37cc4b33ac68cab64163193e00df94e04bdf9c1300c6d262da2d99` |
| `9-QUESTION-EDITOR-LEFT.patch`, row 21, OWNER-GATED (W8) | `9ac5c004ef7cb4a0031d74c8df03a2467b4b7fafbc3eed1d3341a924e1b7ce86` |

- **Set 2:** `polish-screens` and `teacher-new-view` pass on `main` `ec2d0ec5700a` with sets 1 and 2 (tree `bd5fefa3e9c3`), 57 of 57 commands, no alarm. That tree holds set 1 too. Set 2 waits for audit one and W3 to W6.
- **Set 3 ran:** the 80 platform and tools test files that name a changed file, and the new ones: 800 tests, 0 fail. Ledger from `main` over the three sets: exit 0, 42 hunks; `switchLedger.test.mjs` 14 pass. Build 0, first-load within baseline. Its journeys `slides` and `editorLeft`, light and dark, at 1366 and 390, pass; without it `slides` fails on a phone and `editorLeft` at both sizes. (`slides` finds nothing to check at 1366, where these tables fit.) After those runs one selector was written another way and one constant moved; CI's run covers them.
- **Found on the way, and mended in patch 9:** in the question editor, the red words on "Throw Out Safely" and, in the dark theme, the words on "Standards & Difficulty" and "Exclude" were too faint for the contrast rule (WCAG 1.4.3). They are so on `main` today.
- **With other lanes:** the code of all three sets joins with `EDITOR-TWO-TOGETHER` in either order. The record files `teacherNext.css.json` and `AssignmentQuestionEditorBase.jsx.json` will need both sides' rows kept.
- **Limit:** the shade is drawn behind a table's contents, so where a white box or a coloured heading reaches the edge it is covered there.

**Running now:** the same two CI jobs on set 3. **Not run:** the other browser jobs the planner names, `tests/tools` as a whole, CI's plain checks. **Audit's word on sets 1, 2 and 3:** none yet.

## 2026-12-25 17:16 UTC: CI passed on the corrected set 1; the walk is finished; CI runs on set 2

- **Set 1 (`f37751bd4462…`, tree `77e20b563e38`):** CI's `polish-screens` and `teacher-new-view` both pass, 57 of 57 commands, no alarm. It waits for audit one.
- **Main is `ec2d0ec5700a` since #1006.** None of its files is mine. Both sets apply there unchanged: tree after set 1 `5f153abae2724cc294a1381f639db095611780ab`, after set 2 `bd5fefa3e9c3961cfbd682e54f723605f8ab2128`. Ledger over both sets from that main: exit 0.
- **Running now on that last tree:** the same two jobs, for set 2.
- **Walked since:** the six other tabs of a student's page, More and the foot of a lesson's panel, the start of a case review, Create and Assign, Productivity review, at both sizes. Phone buttons: up to 16 kinds a tab, on one class, seen with both sets on. I stopped that script before its last tabs: Weekly Path, Demo and Path Simulator were cut short or not reached on a phone, Math Tools was left out as before. Every button that changed nothing was one already chosen, a filter with nothing in it, a Refresh, or a form that asks for a student first.

## 2026-12-25 16:41 UTC: the owner said yes to W1 and W2; one patch for the preview

- **W1 and W2 are answered yes**, 16:22 UTC on 25 December, group 13, lines T1 to T4 on the lanes lead's board. Set 1 shows exactly those lines, so **patches 2 and 3 are no longer owner-gated.** The yes to merge is still the integrator's to ask. The patches' own notes still say "for the owner's yes": they were cut before it.
- **For the preview's branch, not for `main`:** `slice-patches/walk-new-teacher-view/DEMO-LESSONS-KEEP-THEIR-EXAMPLES-for-the-preview.patch`, sha256 `e1c96d125e3a05d3cf2cf5379829195316d232b491bba5674e049cde9659d017`, cut on `claude/preview-new-student-view` `728cd6e16`. It cures row 19.
  - The demo's set-up copies a lesson's sections and leaves out its worked examples. `main`'s newer copy of the 3×3 lesson names them, so Review / Edit Setup refuses it.
  - **The preview does not show this today:** its copy of the lesson is older and names none. It would after the next time it takes `main`.
  - The new test is red on `main` with the demo's files and green with the cure. On the preview as it stands it passes either way. All 11 tests of that file pass on the preview with the patch. Not seen in a browser.

## 2026-12-25 16:35 UTC: set 1 is cut again, and set 2 is cut on top of it

**The set 1 hashes in the two entries below are void.** Patch 2 moved the bell times' headings ("Meets", "Start", "End" on Setup, Schedule) 46 to 114 pixels away from their boxes. I found it after CI's two jobs had passed. The headings now say that they are centred, and the `left` journey measures them. Patches 1 and 3 have the same code as before.

| What | sha256 |
| --- | --- |
| Set 1 alone on `main` `bbd2fce5a9fd`: `set-1/WHOLE-SET.patch`, tree `77e20b563e3851290104168764c3effb94fa6d2c` | `f37751bd44621427f2515b5b29f22a2cd3e88e99117dd38196a5c1989ec7a29e` |
| Set 1 after the first-hour cure and `EDITOR-TWO-TOGETHER`: `set-1/WHOLE-SET-AFTER-FIRST-HOUR-AND-EDITOR-TWO.patch`, tree `58496e5f11c40d1b4f5fae6970093cc2368e5f53` | `bdd24c808f0611afb4e1ec4560a72a80a5908b494a07f65974f8bc7e5fc0738a` |
| Its parts: `1-TAB-IN-SIGHT.patch` | `d5011bfcaf3c7689903220c556f44dc407d2fdd893f8277de79b110f695766ba` |
| `2-READS-FROM-THE-LEFT.patch`, OWNER-GATED (W1) | `6ae9f8b2c868382c1e74dc846bb11438b35d6a6bcbb689496658387eda0a3a9a` |
| `3-WORDS-THAT-LEAD-SOMEWHERE.patch`, OWNER-GATED (W2) | `d4f12b267d3016668f3d5ca18d05d8f48bb0c9af54b39ad4e963349cd2164c33` |
| **Set 2, on top of set 1 alone:** `set-2/WHOLE-SET-AFTER-SET-1.patch`, tree `2c49383a7a921ecfd43e228424dd92d264602992` | `d82d980848904f0c0d4da0dae918a9b6d26d3c12f41b71054f950ae9e019cd8b` |
| Its parts: `4-CLASSES-IN-PERIOD-ORDER.patch`, OWNER-GATED (W3) | `ad2bb351414de10c7d7c7b06ac152ea14ed05d51845b6aa199f852bd79352210` |
| `5-SETUP-AND-WEEKLY-PATH-FIT.patch`, OWNER-GATED (W4) | `1712965ab139ebcc26c78b7c5ac1375620fbc29dbd7f83f79657a794a8eea485` |
| `6-QUESTION-LIBRARY-PLAIN-WORDS.patch`, OWNER-GATED (W5) | `ec54d1786c816fae4b4b36226ec7612836db873d78d87eda155dfd6dc711de54` |
| `7-PANEL-LEFT-AND-RENAME.patch`, OWNER-GATED (W6) | `fd173240145aa726290fff82850dc5661c40e4f8caff9f51452d2bc6542182f3` |

All paths are under `slice-patches/walk-new-teacher-view/`. No server function is touched. No existing check is edited; new ones are added.

**Ran:**

- **The new `left` check is real:** on `main` with only my left rule it fails at both sizes, on the bell times' headings. With the cure it passes.
- **Every table I could reach, `main` against mine, at 1366:** 27 column headings with all classes and 41 with one class; none stands further from its cells than on `main`. Two headings of the course table have no pair: set 2 renames or drops them. Phone tables were not compared this way.
- **Set 2's journeys** `setupFits`, `pathRow`, `rename`, light and dark, and `panelLeft`, light, at 1366 and 390: pass. On `main`'s `src/` each fails at both sizes.
- **Set 2's unit tests:** class order and Question Library: on `main`'s screens both fail, with the patch they pass.
- **On the set 2 end tree:** the 76 platform and tools test files that name a changed file, and the new ones: 778 tests, 0 fail. Build exit 0. First-load within baseline.
- **Switch ledger, from `main`:** set 1 exit 0, 11 hunks; the joined form exit 0, 18 hunks; sets 1 and 2 together exit 0, 34 hunks. `switchLedger.test.mjs` 14 pass on each.

**Running now:** `polish-screens` and `teacher-new-view` on the new set 1. **Not run:** those two on set 2, any browser job on the joined form, the other browser jobs the planner names, `tests/tools` as a whole, CI's plain checks. **Audit's word:** none yet.

## 2026-12-25 16:12 UTC: set 1 in a second form, joined after the two sets that land before it

The lanes lead's order: the first-hour lane's `teacherNext.css` cure, then the assignments lane's `EDITOR-TWO-TOGETHER`, then this set.

| What | Value |
| --- | --- |
| Joined patch | `slice-patches/walk-new-teacher-view/set-1/WHOLE-SET-AFTER-FIRST-HOUR-AND-EDITOR-TWO.patch`, sha256 `3b0c37dca97e4a1870bda24aa4a46502fdc4e797e31839824e3ef92149fd1ddd` |
| Goes on | `main` `bbd2fce5a9fd` + `new-view-keeps-shared-button-look.patch` (sha256 begins `806312391fd9`) + `EDITOR-TWO-TOGETHER.patch` (sha256 begins `bd043224ca1d`): tree `8635445181a80593b6badc3ed6703e7cd0cfc7dc` |
| Tree after | `e0e67ae14f1e7d7a5a4513ce81fe2f25b3db2b68` |
| What differs from set 1 alone | one record file, `teacherNext.css.json`: both lanes' rows kept, in key order. No line of code or test. `EDITOR-TWO-TOGETHER` does not touch the Library's file, so nothing had to be joined there |

- **Ran on the joined tree:** switch ledger from `main` over all three sets, exit 0, 17 hunks, all boxed; `switchLedger.test.mjs`, 14 pass; the platform test files that name a changed file, all pass.
- **Not run on the joined tree:** any browser job, the build.
- **CI's `teacher-new-view` on set 1 alone:** passed (796 s, 3 commands). `polish-screens` is still running.
- **Other lanes' patches, code only, tried in both orders with set 1:** `TEACHER-RAIL-SCROLLS` (`af6c6926e4df`), `IPHONE-BOX-ZOOM` (`5929f7f9b6bf`) and `MASTERY-BAND-NEEDS-WORK` (`b73f583be1a5`) all join. A plain `git apply` fails on `teacherNext.css.json` for each: keep both rows. The keyboard lane has no branch pushed that I can find, so its patch was not tried.

## 2026-12-25 15:55 UTC: set 1 is cut and waits for audit one

| What | Value |
| --- | --- |
| Base | `main` `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9` |
| Whole set in one patch | `slice-patches/walk-new-teacher-view/set-1/WHOLE-SET.patch`, sha256 `d65481e6010a7ea7855373e3a57d5c5e128efb33688ecc091823e844da867010` |
| 1, tab in sight | `1-TAB-IN-SIGHT.patch`, sha256 `56b8fedfec9539d35db5639268260f99bd3d925bde1a8a3714af7dd9ca060c7a` |
| 2, reads from the left | `2-READS-FROM-THE-LEFT.patch`, sha256 `47afba735a8cc566697cdfea141e9463357b938f0f09687b020cb3a2ba966c83`. OWNER-GATED |
| 3, words that lead somewhere | `3-WORDS-THAT-LEAD-SOMEWHERE.patch`, sha256 `f2b1dd5f8ee75190ae32ee29c84bbe21fe1dcc41cba8e1e952953c40ad60d837`. OWNER-GATED |
| Order | 1, then 2, then 3: they share one browser test file |
| Tree after all three | `780fa6fb4a0bf4a51fa840516f6000074765c052` (the whole-set patch gives the same tree) |
| Server functions touched | none |
| Edited existing checks | none. Three journeys and one test file are added |

**Ran, on the end tree unless said:**

- New browser journeys `tabInSight`, `left`, `unlinked` in `newTeacherViewParityJourneys.mjs`, light, 1366 and 390, in CI's fonts: 6 of 6 pass, 0 findings. The same file against `main`'s own `src/`: 5 findings, 1 pass. The one pass is `tabInSight` at 1366, where all tabs fit.
- New `tests/platform/newTeacherViewPlainPlaces.test.mjs`: 2 pass; on `main`'s `src/` both fail.
- The 22 platform and tools test files that name a changed file: all pass (run before the ledger records were added; `src/` has not changed since).
- Switch ledger from `main` over the whole set: exit 0, 10 hunks, all box a. `switchLedger.test.mjs`: 14 pass.
- `npm run build`: exit 0. First-load check: within baseline. The bytes by content were not measured.

**Running now:** CI's jobs `polish-screens` and `teacher-new-view`, through the shared rig.

**Not run:** the other browser jobs the planner names for these files, `tests/tools` as a whole, CI's plain checks, the full platform suite. **Audit's word:** not yet.

## Questions for the owner

| No. | Question | My recommendation |
| --- | --- | --- |
| W1 (yes, 25 Dec) | In the new teacher view, may every page start at the left edge? Today five pages centre their titles and paragraphs. | Yes |
| W2 (yes, 25 Dec) | May these lines change? (a) On four TEAMS tabs, for a class with no TEAMS section: "This screen fills in once the class has its TEAMS section." with a button "Add it on the Sync tab". (b) On the Gradebook, before a class is chosen: "The class you pick stays chosen as you move to other pages." (c) In the Library: "active", "late window", "scheduled", "closed" or "not assigned yet" instead of "onTime". (b) and (c) also show in the classic view. | Yes to all three |
| W3 | May the class page and Grade Export list classes by period, as Home does? Today they stand in the order they were stored. Both views. [Picture](walk-new-teacher-view/set2-14-class-order.jpg) | Yes |
| W4 | On Schedule, may one sentence that stands in all eight rows be said once above the table, the "Meaning" column show only when a period is Honors (named "Honors sequence"), and today's special times say "Wednesday, December 16" instead of "2026-12-16"? And may Weekly Path's four choices stand in line? Both views. [Schedule](walk-new-teacher-view/set2-08-schedule-laptop.jpg), [Weekly Path](walk-new-teacher-view/set2-12-weekly-path.jpg) | Yes |
| W5 | In Live Challenge's Question Library, may the file codes move under "If you write question files yourself", with plain words for a teacher in their place? Both views. [Picture](walk-new-teacher-view/set2-13-question-library.jpg) | Yes |
| W6 | May a student's panel start at the left, and may Rename in the Path Simulator use a box on the page instead of the browser's own? Both views. [Panel](walk-new-teacher-view/set2-09-panel-after.jpg), [Rename](walk-new-teacher-view/set2-17-rename-after.jpg) | Yes |
| W7 | On a phone, in the new teacher view, may a table that is wider than the screen be shaded at the side where it goes on, and may the bell times leave out the small clock so Start and End both fit? [Students](walk-new-teacher-view/set3-07-students-phone.jpg), [bell times](walk-new-teacher-view/set3-24-bell-times-phone.jpg) | Yes |
| W8 | May the question editor start at the left, and may the buttons on each question have one shape, with words that can be read in the dark theme? Both views. [Picture](walk-new-teacher-view/set3-21-question-editor.jpg) | Yes |
| W9 | In Assignments, may a lesson's badge say Active, Late window, Scheduled or Closed instead of "ONTIME", may its date boxes look like the other boxes, and may the message after "Assign to class" be one line: "The lesson stays in the Library, to use again."? Both views. [Laptop](walk-new-teacher-view/set4-06-lesson-card-laptop.jpg), [phone](walk-new-teacher-view/set4-06-lesson-card-phone.jpg) | Yes |
| W10 | On a student's Account tab, may it say "A student's PIN and Google sign-in are set on the Accounts page." with a button "Open Accounts"? In the classic view both name that view's page, Student Access. [Laptop](walk-new-teacher-view/set4-25-account-laptop.jpg), [phone](walk-new-teacher-view/set4-25-account-phone.jpg) | Yes |
| W11 | On a phone, may the page move so that the part of Mastery you press is on the screen (new view), and may Save name and Cancel stand together (both views)? [Mastery](walk-new-teacher-view/set4-26-mastery-phone.jpg), [Edit name](walk-new-teacher-view/set4-27-edit-name-phone.jpg) | Yes |
| W12 | In Math Tools on a phone, may the page move so that the tool you press is on the screen, with "Opening the tool…" while it loads? Both views. [Before and after](walk-new-teacher-view/set5-29-math-tool-before-after.jpg) | Yes |
| W13 | May the plain grey browser buttons in Review / Edit Setup and six more places, and two boxes in Failure notices, have the app's own look? No words change. Both views. [Before and after](walk-new-teacher-view/set5-30-review-before-after.jpg) | Yes |
| W14 | In Failure notices, may the answer to "Save as my default" and "Send through TEAMS" stand under those buttons? Today it is above the list of students, out of sight, and it holds the next step: open the extension and press Send queued emails. No words change. Both views. [Before and after](walk-new-teacher-view/set6-33-notice-answer-before-after.jpg) | Yes |
| W15 | On Pacing, may a skill stay where it is when you press Open now, Recommend, Make priority or Hide? Today it jumps to the top of the list at once and the page can jump with it. It would come first only when the page is opened again. Both views. [Pressed, today, and after](walk-new-teacher-view/set6-34-pacing-pressed-before-after.jpg) | Yes |
| W16 | In the Gradebook, when "Give extra time" is pressed on a student's details, may the page move just enough that the whole form can be seen? No words change. Both views. [Picture](walk-new-teacher-view/set7-35-extra-time-form.jpg) | Yes |

## How it was walked

- The shared rig at `308fa23a5`, proved sealed before the first page. CI's fonts.
- The demo school's files come from `claude/preview-new-student-view` at `728cd6e16`, joined by hand onto `main`'s tip. This is the rig's build, not the preview's own command. Where a server function has no stand-in here (creating a lobby, a practice test, a join code, messaging a family), the screen was not judged.
- Every tab, at 1366 x 768 and 390 x 844, with "All classes" and with one class: seen.
- Buttons: a script pressed the buttons of each tab once, at 1366 only, on one class. It was slow and I do not claim it reached every one: Math Tools was left out, at most 45 kinds of button a tab were tried, and what opens inside a panel or dialog was not pressed. Phone buttons: see the entry above. Later, eighteen things that open inside panels, menus and dialogs were tried at both sizes; four did not run (three tabs of a student's page, and More on a lesson's panel) and are still to be seen.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| 1. Any place with many tabs, on a phone, come back to it from Home (390) | The tab you are on is out of sight, so none looks chosen. [Picture](walk-new-teacher-view/01-tab-in-sight.jpg). Fixed in set 1 | yes | teacher, visitor | src/components/teacher/next/TeacherTopBar.jsx | none needed |
| 2. Live Challenge, Google Classroom, Math Tools, Schedule, Gradebook with no class (1366, 390) | Titles and paragraphs centred, on pages between others that start at the left. [Laptop](walk-new-teacher-view/02-google-classroom.jpg), [phone](walk-new-teacher-view/02-math-tools-phone.jpg). Fixed in set 1 | yes | teacher, visitor | src/components/teacher/next/teacherNext.css:427 | demo school |
| 3. TEAMS: Differences, Routes & make-ups, Outlook, TEAMS gradebook, classes not linked (1366, 390) | Each card says "Enter this class's TEAMS section to start" with no box, then sends you to another tab with nothing to press. [Picture](walk-new-teacher-view/03-teams-not-linked.jpg). Fixed in set 1 | yes | teacher, visitor | src/components/teacher/TeamsSyncClassCard.jsx:431 | all four classes |
| 4. Gradebook, All classes (1366, 390) | Names pages this view does not have: "Classes", "Grades", "Grade Export". [Picture](walk-new-teacher-view/04-gradebook-choice.jpg). Fixed in set 1 | yes | teacher, visitor | src/components/teacher/GradebookAssignmentBar.jsx:36 | demo school |
| 5. Plan, Library (1366, 390) | "onTime" under each lesson, even one given to no class. [Picture](walk-new-teacher-view/05-library.jpg). Fixed in set 1 | yes | teacher, visitor | src/AssignmentLibraryBase.jsx:434 | six lessons |
| 6. Plan, Assignments (1366, 390) | A green badge "ONTIME" on each lesson. [Picture](walk-new-teacher-view/06-assignments-ontime.jpg). Fixed in set 4 | yes | teacher, visitor | src/app/teacher/assignmentsTabView.jsx:253 | four lessons |
| 7. Students, on a phone (390) | The Mastery column is cut: "Establishing Basel". The other columns and Open are out of sight, and nothing says the table slides. [Picture](walk-new-teacher-view/07-students-phone-cut.jpg). Fixed in set 3 | yes | teacher, visitor | src/components/teacher/StudentsRoster.jsx | whole school |
| 8. Setup, Schedule, on a phone (390) | "Course leve" is cut at the edge. [Picture](walk-new-teacher-view/08-schedule-phone-cut.jpg). Fixed in set 2 | yes | teacher, visitor | src/components/teacher/ClassScheduleSettings.jsx | none needed |
| 9. Any student's name, the side panel (1366) | The name is centred over a line that starts at the left. [Picture](walk-new-teacher-view/09-student-panel-centred.jpg). Fixed in set 2 | no | teacher, visitor | src/components/teacher/StudentProfileDrawer.jsx | Kai Adler |
| 10. Setup, Schedule, Special bell schedule for today (1366) | "…for 2026-12-16 only": a computer's date. [Picture](walk-new-teacher-view/10-special-bells-date.jpg). Fixed in set 2 | no | teacher, visitor | src/components/teacher/ClassScheduleSettings.jsx:244 | none needed |
| 11. Gradebook, a lesson, press "0 Complete" (1366) | Headings with no row and no word under them. Seen before, first-hour walk row 11. [Picture](walk-new-teacher-view/11-gradebook-empty-filter.jpg) | yes | teacher, visitor | src/app/teacher/gradebookTabView.jsx | Algebra II, Period 3 |
| 12. Plan, Weekly Path (1366) | Four boxes in one row at three heights; the round numbers are drawn as tall ovals. [Picture](walk-new-teacher-view/12-weekly-path-boxes.jpg). Fixed in set 2 | no | teacher, visitor | src/components/teacher/WeeklyPathControls.jsx:138 | Algebra I, Period 1 |
| 13. Live Challenge, open Question Library (1366) | A programmer's text: "Give a question a pathToolId", seven code names, "Upload JSON". [Picture](walk-new-teacher-view/13-question-library-codes.jpg). Fixed in set 2 | yes | teacher, visitor | src/components/liveChallenge/ | none needed |
| 14. Class page, All classes (1366, 390) | Period 3, Period 3, Period 1, Period 5. Home and the chooser go by period. The Sync tab has the same mixed order. [Picture](walk-new-teacher-view/14-class-order.jpg). Fixed in set 2 | no | teacher, visitor | src/ClassesWorkspace.jsx | four classes |
| 15. Grading, Readiness (1366, 390) | "n=0 evidence-qualified", "2 unique students". [Picture](walk-new-teacher-view/15-readiness-n0.jpg) | yes | teacher, administrator, visitor | src/components/analytics/DistrictAnalyticsView.jsx:9 | Algebra II, Period 3 |
| 16. Assignments, on a phone (390) | Each lesson's tick box has a line to itself. Seen before, row 251. [Picture](walk-new-teacher-view/16-assignments-phone.jpg) | no | teacher, visitor | src/app/teacher/assignmentsTabView.jsx | four lessons |
| 17. Setup, Path Simulator, Rename (1366; read in the code) | The browser's own grey question box, not one of the app's. Fixed in set 2 | no | teacher, visitor | src/components/teacher/PathSimulator.jsx:656 | none needed |
| 18. Setup, Math Tools (1366, 390) | Two titles for one page, "Math Tools Lab" and "Math Tools Preview Bench". On a phone the second title's two lines touch. Picture: row 2, phone | no | teacher, visitor | src/dev/MathToolsLab.jsx:127 | none needed |
| 19. Assignments, a lesson's menu, Review / Edit Setup (1366, 390) | A red message: "…names no lessonSupports.examples entry". The review does not open. **The demo's data, not the app:** see the entry on the preview's patch. Seen on `main` with the demo's files; the preview as it stands does not have it. The app's message is still in a programmer's words, for a lesson that really is broken. [Picture](walk-new-teacher-view/19-review-setup-program-words.jpg) | yes, once the preview takes `main` | visitor | tests/browser/teacherWorkflow/demoSchoolSeed.js:242; src/platform/assignments/libraryAssignmentReuse.js:49 | 3×3 Systems |
| 20. Library, Assign to class, on a phone (390) | A long message covers the class box, Find and the tabs. [Picture](walk-new-teacher-view/20-message-over-tabs-phone.jpg). Fixed in set 4 | yes | teacher, visitor | src/ui/Toast.jsx | Two-Step Equations |
| 21. Assignments, Edit Questions (1366, 390) | Title and paragraph centred, buttons at the right; "Existing question IDs and indexes are protected". [Picture](walk-new-teacher-view/21-question-editor-centred.jpg). Fixed in set 3 | yes | teacher, visitor | src/AssignmentQuestionEditorBase.jsx | 3×3 Systems |
| 22. Assignments, Dates & Classes; Library, Assign to class (1366, 390) | Three date boxes with the browser's grey sunken edge, unlike every other box. [Picture](walk-new-teacher-view/22-date-boxes-bare.jpg). Fixed in set 4 | no | teacher, visitor | src/app/teacher/assignmentsTabView.jsx | 3×3 Systems |
| 23. Gradebook, Details (1366, 390) | "Back to class list" is a bare grey browser button. Held: polish walk row 352, top twenty lane. [Picture](walk-new-teacher-view/23-back-button-bare.jpg) | no | teacher, visitor | src/app/teacher/gradebookTabView.jsx | Logan Dunn |
| 24. Setup, Schedule, bell times, on a phone (390) | The End box is out of sight and nothing says the table slides. [Picture](walk-new-teacher-view/24-bell-times-phone.jpg). Fixed in set 3 | yes | teacher | src/components/teacher/ClassScheduleSettings.jsx | none needed |
| 25. A student's page, Account (1366, 390) | One sentence, "Student PIN and Google-link support is available from Student Access.", with nothing to press. The new view calls that page Accounts. Seen before, rows 90 and N91. [Picture](walk-new-teacher-view/25-student-account.jpg). Fixed in set 4 | yes | teacher, visitor | src/components/teacher/StudentsRoster.jsx | Oakley Garza |
| 26. Mastery, press TEKS Registry or another part, on a phone (390) | What was asked for opens below the screen, so little or nothing seems to happen. [Picture](walk-new-teacher-view/26-mastery-part-below-phone.jpg). Fixed in set 4 | yes | teacher, visitor | src/TexasStandardsDashboard.jsx | Algebra II, Period 3 |
| 27. Setup, Accounts, Edit name, on a phone (390) | "Last name" shares its line with Save name, and Cancel drops alone below. [Picture](walk-new-teacher-view/27-edit-name-phone.jpg). Fixed in set 4 | no | teacher | src/SignInAccess.jsx | Kai Adler |
| 28. Weekly Path, the table, on a phone (390) | Academic profile is cut, and the grade and engagement are out of sight. The same fault as row 7. [Picture](walk-new-teacher-view/28-weekly-path-phone.jpg). Fixed in set 3 | yes | teacher, visitor | src/App.css:388 (every table keeps 640 pixels) | Algebra II, Period 3 |
| 29. Setup, Math Tools, press a tool, on a phone (390) | For ten of the 27 tools nothing seems to open: the page jumps to its top and the tool is two screens lower. [Before and after](walk-new-teacher-view/set5-29-math-tool-before-after.jpg). Fixed in set 5 | yes | teacher, visitor | src/dev/MathToolsLab.jsx | none needed |
| 30. Assignments, Review / Edit Setup (1366, 390) | Cancel, Select all and Clear are grey browser buttons beside the app's own, and "Save Setup" takes two lines. The same kind in six more places, read in the code. [Before and after](walk-new-teacher-view/set5-30-review-before-after.jpg). Fixed in set 5 | yes | teacher, visitor | src/components/teacher/LessonPreflightModal.jsx:2868 | 3×3 Systems |
| 31. Families, Failure notices, Message (1366, 390) | The Subject and Message boxes have the browser's own sunken edge. [Picture](walk-new-teacher-view/31-notice-boxes.jpg). Fixed in set 5 | no | teacher | src/components/teacher/teamsFailureNotices.css:29 | made-up class |
| 32. Path Simulator, Rename, then New or Delete (read in the code) | The open "New name" form stays and would name another simulation. My own patch 7's fault. Fixed in set 5 | no | teacher | src/components/teacher/PathSimulator.jsx:661 | none needed |
| 33. Families, Failure notices, "Save as my default" (1366, 390); "Send through TEAMS" (harness) | The answer is above the list of students, out of sight of the button, and it says what to do next. [Before and after](walk-new-teacher-view/set6-33-notice-answer-before-after.jpg). Fixed in set 6 | yes | teacher | src/components/teacher/TeamsFailureNotices.jsx:218 | made-up class |
| 34. Plan, Pacing, press Recommend beside a skill (1366, 390) | The skill jumps to the top of the list and the list with it; for the last skill, on a phone, the page falls to its top. [Pressed, today, and after](walk-new-teacher-view/set6-34-pacing-pressed-before-after.jpg). Fixed in set 6 | yes | teacher, visitor | src/components/teacher/PacingControls.jsx:191 | Algebra I, Period 1 |
| 35. Gradebook, a student's Details, Give extra time (1366, 390) | The form's own button opens below the screen on a laptop, and by keyboard the place is lost at every press. [After](walk-new-teacher-view/set7-35-extra-time-form.jpg). Fixed in set 7 | no | teacher | src/components/teacher/StudentExtraTimeControl.jsx | Harper Dunn |

**Left to others:** page titles, picture characters, the repeated Failure notices button (teacher-view-standard lane, Q503); Mastery's six buttons (first-hour lane); the attendance messages (rows 469, 521); "Compact roster first" and "canonical student ID" (polish-fixes-teacher-data).
