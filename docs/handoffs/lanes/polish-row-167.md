# Polish row 167: the Action Center on a phone, and the bell schedule

**The owner said yes to four rows here on 24 December, 00:37 UTC (Q347):** 167, 446 for the Bell Schedule, 475, and 476 as option A. I read it in `docs/commercial/owner-decisions.md` at `24cc8422e` and on the page answered, `docs/commercial/owner-polish-eight-groups.md` at `dd806fbbd`, with the long list it links to. **It is a yes to merge once checks are clean. It is not a release.** The integrator merges.

## Row 60 is on track 3's line, 29 December, 22:00 UTC

Files, trees, hashes and results: [`slice-patches/track-3-row-60/README.md`](../../../slice-patches/track-3-row-60/README.md). The line's full end is `fb27995c347f`; the finisher (row 59's lane) runs the whole suite. Row 583 has the owner's yes (N94) and goes on after `0097`.

- **On `fb27995c347f`, sealed rig, proved, no alarm:** the ride at 844 by 390, 3 of 3; `polish-screens` 28 of 28 steps; `polish-screens-2` 31 of 31.
- **First load,** sign-in / student Home / teacher Home: 138,273 / 662,952 / 787,246, which is 0 / 1 / 1 bytes smaller than before row 60.
- **The student-polish audit:** TAKE stands on row 60 (21:55 UTC). On row 583, TAKE once the owner says yes.
- **Row 583: the owner said yes to N94,** by the lanes lead's board (23:27 UTC): to the words and to building, not to a merge, a release or a switch. The file is `slice-patches/track-3-row-60/0006`, `e1975e65bc69`. The finisher places it first after `0097` once its running suite is in; then both halves of `polish-screens` run here on the new end.
- **Row 583 is on the line as `0099`,** the same bytes. **On the new full end `fc3d062eb302`, 30 December, 01:27 UTC, once each, sealed rig, proved, no alarm:** `polish-screens` 28 of 28 steps, `polish-screens-2` 31 of 31, `teacher-new-view` 4 of 4; the last one opens the late answers list, light and dark, at 390 and 1366.
- **Nothing else is claimed.** These notes hold no other polish item in the files this lane has on the board.

## Track 3, "a sleek, consistent look": the new base, 29 December, 20:30 UTC

Base by the lanes lead: `c7d76ab2144f` (tree `eb25ffd68496`) on `claude/lane-after-release-set`. The track's one line is `claude/track-sleek-look`; its finisher is row 59's lane; these patches are cut last, on that line's end, when the finisher calls. **On the bare base, first look:** it holds none of the six. B, Bar and Late answers apply unchanged. A and L stop only at ledger records. The Bell Schedule stops in code, in its test edit and in its record, because the heading row it joins comes with the fourth set, which is not in the base.

**To do at the re-basing:** in one line with the set, the ledger is measured from the base in one step, and there the Bell Schedule's rewritten line fails it. So the cut must also join that record.

## On main `e621c17f0d0d`: the order in force, 28 December, 02:00 UTC

Base, by the lanes lead, rebuilt here with every tree the same: row 47 `b398cd51a4dc` (`1b57d754512e`), the fourth set's 82 files (`79734f098976`), the eleven `c8f34c47dd21` (`34256a3192b9`), row 30 (`75bb687a218d`). **L is cut again, for the ledger record of `QuestionEngine.jsx` only;** no code line moves.

| # | Patch in `slice-patches/` | sha256 | Tree after it |
| --- | --- | --- | --- |
| 1 | A, `VERDICT-READABLE-IN-DARK-AFTER-THE-ELEVEN` | `b6ae5fd0eb64` | `d29c7f3f0c60` |
| 2 | B, `VERDICT-IN-SIGHT-ON-A-PHONE-NOT-BESIDE-GATE-RIDER` | `00cce05e09a5` | `e0dfbd506987` |
| 3 | `BELL-SCHEDULE-PHONE-AFTER-SET-4-3` | `3fff83be75b5` | `4f00b3302972` |
| 4 | L, `VERDICT-IN-THE-LAST-TRY-LINE-AFTER-ROW-47`, **cut again** | `459f4b8e31a6d5df2abae7374881bc620b8c8bea7592a63127bc6658e3db0b77` | `2234f0401855` |
| 5 | Bar, `BAR-CLEAR-OF-THE-LAST-TRY-LINE-AFTER-SET-4-AND-B` | `18129a103fb5` | **`41c9f09ae224c20090aa3cf9afafba91f0ed9e2f`** |
| 6 | Late answers, row 583 (needs the owner's yes) | `f9eabcce2147` | **`88b57bea9eb6e4f5269511fd8a08bf51446ae048`** |

Ledger 0 at each step from row 30's tree. Tests that read the changed files, 533 files, on `88b57bea9eb6`: 5,265 of 5,265. The audit: TAKE on the new L, 02:04 UTC.

## Row 60: B moved Gate Rider's ride, and B is cut again, 27 December

**The fault was B's.** `gateRiderApp.mjs`, `ONLY=RIDING SIZE=844x390`, three rounds each by the student screens lane: green 9 of 9 on the three trees before B, red 3 of 3 on B. After a last miss on a phone held sideways, B put the page at the verdict and left 25% of the ride's picture in view. **`88a72d299186` must not land.** The cure is inside the new B: beside Gate Rider, which places the page itself, the closed card is revealed as before B. The cost: beside that tool, on a phone, the verdict still goes off the top, as today. Everywhere else B is as it was. The files after B apply unchanged.

| # | Patch in `slice-patches/` | sha256 | Tree after it, on row 30's `75540ee679c3` |
| --- | --- | --- | --- |
| 1 | A, `VERDICT-READABLE-IN-DARK-AFTER-THE-ELEVEN` | `b6ae5fd0eb64` | `79b900449b2e` |
| 2 | B, `VERDICT-IN-SIGHT-ON-A-PHONE-NOT-BESIDE-GATE-RIDER`, **new** | `00cce05e09a59b093952340a4dbe713fd2ad2a6b80f85632c504ea1d352ac8f1` | `29b26edbf94b` |
| 3 | `BELL-SCHEDULE-PHONE-AFTER-SET-4-3` | `3fff83be75b5` | `2fbcf4b81034` |
| 4 | L, `VERDICT-IN-THE-LAST-TRY-LINE-AFTER-ROW-30` | `ee89545d6816` | `fb10d1b188f1` |
| 5 | Bar, `BAR-CLEAR-OF-THE-LAST-TRY-LINE-AFTER-SET-4-AND-B` | `18129a103fb5` | **`8575bec480e18a68d7044d4647082d4fb78eb370`** |
| 6 | Late answers, row 583 (needs the owner's yes) | `f9eabcce2147` | `49815227ff5c` |

Ledger 0 at each step. The new unit check in `closedVerdictInSight.test.mjs` goes red four ways: not stepping aside, a wrong name, the rule turned round, the tool renamed. In CI `gateRider.mjs` runs the ride itself. 

| Run once, sealed rig, proved, no alarm | Tree | Result |
| --- | --- | --- |
| The ride, `ONLY=RIDING SIZE=844x390`, three times | B `29b26edbf94b` | 3 of 3 green, 30 checks each |
| The same, three times | end `8575bec480e1` | 3 of 3 green |
| `pass3-student-screens-2`, `gateRider.mjs` and the real-app ride inside it | end | 22 of 22 steps, 43 minutes |
| `polish-screens`, `polish-screens-2` | end | 28 of 28 and 31 of 31 steps, 15 and 16 minutes |
| The whole unit suite, no browser | end | platform 24,965 run, 24,963 pass, 0 fail, 2 skipped (they need an emulator); tools 2,201 of 2,201 |

Three earlier rides on B were green too and are not counted: the checkout's `node_modules` was a link, so that server refused the math fonts. The counted runs had a real copy.

## After row 30: the order in force, 27 December

The lead ruled that row 30 (student screens) lands before these. Base: `c925e7689171` below, then row 30's eleven files: tree `75540ee679c3`, rebuilt here and the same. **L is cut once more, for the ledger record of `QuestionEngine.jsx` only;** the other five apply unchanged. Ledger 0 at each step from that base; own tests 56 of 56.

| # | Patch in `slice-patches/` | sha256 | Tree after it |
| --- | --- | --- | --- |
| 1 | A, `VERDICT-READABLE-IN-DARK-AFTER-THE-ELEVEN` | `b6ae5fd0eb64` | `79b900449b2e` |
| 2 | B, `VERDICT-IN-SIGHT-ON-A-PHONE-AFTER-SET-4` | `88a72d299186` | `07d5a90a79cb` |
| 3 | `BELL-SCHEDULE-PHONE-AFTER-SET-4-3` | `3fff83be75b5` | `98fc89f86510` |
| 4 | L, `VERDICT-IN-THE-LAST-TRY-LINE-AFTER-ROW-30`, **cut again** | `ee89545d6816b9889ec50e07492b24d107d1e9a71d9021d0547756b5a43fb011` | `5a1b5a4dcd5a` |
| 5 | Bar, `BAR-CLEAR-OF-THE-LAST-TRY-LINE-AFTER-SET-4-AND-B` | `18129a103fb5` | **`dca25390fcb350c5e9dd5a4dd49850095f8b7f46`** |
| 6 | Late answers, row 583 (needs the owner's yes) | `f9eabcce2147` | **`22096ca92f4a49034deb23e33a255166c1034ce1`** |

The student-polish audit runs the whole unit suite on `dca25390fcb3`; it is not repeated here. No browser job yet, by the lead's order.

## In the lead's final landing order: 27 December, morning

Base, by the lanes lead: main `7205e19b49f0`, `721e2925d01f`, `a228a77881dc`, the fourth set (82 files), the eleven `116dc19acbfa`: tree `c925e7689171`, rebuilt here and the same. **A and L are cut again, for the ledger record of `QuestionEngine.jsx` only:** both sides' entries kept, in key order; every other line is the same. The other four apply unchanged.

| # | Patch in `slice-patches/` | sha256 | Tree after it |
| --- | --- | --- | --- |
| 1 | A, `VERDICT-READABLE-IN-DARK-AFTER-THE-ELEVEN`, **cut again** | `b6ae5fd0eb64ae2af1d74124a6a005ca4840f8e3215e5ce67d6f00fec5cdf870` | `081f9ad82d14` |
| 2 | B, `VERDICT-IN-SIGHT-ON-A-PHONE-AFTER-SET-4` | `88a72d299186` | `2111ece9089c` |
| 3 | `BELL-SCHEDULE-PHONE-AFTER-SET-4-3` | `3fff83be75b5` | `e424bbef0d4d` |
| 4 | L, `VERDICT-IN-THE-LAST-TRY-LINE-AFTER-THE-ELEVEN`, **cut again** | `d0bbeadd62583bcbf435445927a28fc9774ac76ec50dfb48458b00b956112028` | `cb6b84695f30` |
| 5 | Bar, `BAR-CLEAR-OF-THE-LAST-TRY-LINE-AFTER-SET-4-AND-B` | `18129a103fb5` | **`cf0a29f9fc47cc054aaeb9432828158cdc09f0a4`** |
| 6 | Late answers, row 583 (needs the owner's yes) | `f9eabcce2147` | **`dc6100e969b9656dd94fa0373d5e176d94080a47`** |

Ledger 0 at each step from that base. In one step from main it exits 1, for the Bell Schedule only: it rewrites a line the fourth set recorded, so it lands in a pull request after the set. Near tests, 529 files: 5234 pass, 0 fail. No browser job, by the lead's order.

## On the new main, `7205e19b49f0`: 27 December

The fourth set there ends at `88e52fb3442d` (rebuilt here from its 82 files). **All six files apply after it unchanged,** ledger 0 at each step, near tests 3,709 of 3,709. No browser job was run on this base, by the lead's order.

| # | Patch | sha256 | Tree after the set | Tree on bare main |
| --- | --- | --- | --- | --- |
| 1 | A, dark theme | `fd29aef5e669` | `73c9945ef472` | `ddb364397dae` |
| 2 | B, phone | `88a72d299186` | `2884610f025c` | `6fccf6fa62f6` |
| 3 | Bell Schedule | `3fff83be75b5` | `cf5b7d7bbb09` | **does not apply:** it joins the heading row the set brings |
| 4 | L, last-try line | `fbef39a8718f` | `771f67f6bd9f` | `086e243955b1` |
| 5 | Bar | `18129a103fb5` | **`06e8a886ebf791aaafae18fddfb5b6624b123b8c`** | `bff75c498c73` |
| 6 | Late answers, row 583 (needs the owner's yes) | `f9eabcce2147` | **`ec2a288c4429a36c22dc81c27f3daf7262c2bdcf`** | `3b1626936e33` |

Without the Bell Schedule the other five apply on bare main, ledger 0 and near tests 3,691 of 3,691. From bare main with the set in one step the ledger exits 1, for the Bell Schedule only, as before: they land as a pull request after the set.

## Row 583: the list of answers that arrived after the close, 26 December

**`slice-patches/LATE-ANSWERS-LOOK-AFTER-ROW-60.patch`**, sha256 `f9eabcce21470b66fbc7d47c33fd2a9eca62e5aabf4247ed9aeffe48bc484988`, on the five below (tree `32786021760a`): tree `5fb997d7371e8a6aedcb67e58cbb6cf5f0f9db8e`. A visible change: it waits for the audit and for the owner's yes.

- **What was wrong:** on a tablet and a laptop the two buttons were squeezed into a ragged stack; the student, the lesson and three full dates ran on as one line; on a phone a date broke in the middle and the question's Cancel fell to a line of its own; on the classic Home the list touched the card below.
- **What changes:** the buttons stand side by side while they fit; the three times stand under the student and the lesson, a little smaller, each one whole; a little more room in a row; 16 pixels before the next card on the classic Home.
- **What does not:** any word, what a button does, the order of decisions, what is counted, and where a decided row's line stands (the accessibility lane's change, on main).
- **Pictures, made-up students:** [phone, before and after](polish-row-167/late-answers-phone-before-after.jpg), [laptop](polish-row-167/late-answers-laptop-before-after.jpg).
- **Checked:** both teacher views at 390, 768 and 1366, and at 390, 360 and 1366 with text at 200%: no page slides sideways. Four breaks made on purpose each turn the `late` journey red (buttons squeezed, a date broken, no room under the buttons, Cancel alone). Near tests 3,497 of 3,497. Ledger 0. First load by content: 0 on sign-in, student Home and teacher Home. The `teacher-new-view` job, whole, once, on `5fb997d7371e`: 4 of 4 commands pass, no alarm. The audit: TAKE once the owner says yes.

## After the fourth set, on main `f92c3c2183ee`: 26 December, 17:01 UTC

Base: the fourth set's end tree `a03ea60b50c375b462d625d2dcf92d77ac0adfd1`, rebuilt here. **Five patches, all taken by the audit (16:49 UTC for the Bell Schedule); the sixth is withdrawn.** Ledger 0 at each step, near tests 3,351 of 3,351 (every platform test that names `tests/browser` among them). None of the five is on main yet.

| # | Patch in `slice-patches/` | sha256 | Tree after it | What moved |
| --- | --- | --- | --- | --- |
| 1 | A, `VERDICT-READABLE-IN-DARK-ON-1d0c8fcc1` | `fd29aef5e669bffe59e57421a1bfc6c955e15b7587a092da68d3b49f61a32d65` | `a42cbc6cb525` | nothing |
| 2 | B, `VERDICT-IN-SIGHT-ON-A-PHONE-AFTER-SET-4` | `88a72d2991867009e66b177c3f3de9a2558cd1d8e39b701abc9bc10f1716b741` | `2ae1d71ef168` | one ledger record |
| 3 | `BELL-SCHEDULE-PHONE-AFTER-SET-4-3` | `3fff83be75b5db7322c97c7f1894050690b317bc221c916b7e9833e33fa3e192` | `b93c9682ef4b` | **code:** the heading row, joined with the teacher walk's set 1; **and one check of main's,** below |
| 4 | L, `VERDICT-IN-THE-LAST-TRY-LINE-ON-1d0c8fcc1-AFTER-A` | `fbef39a8718f5a540312f41e9d2982626bbef9041ac410405f1fad043b15175f` | `c4cc5079f8c9` | nothing |
| 5 | Bar, `BAR-CLEAR-OF-THE-LAST-TRY-LINE-AFTER-SET-4-AND-B` | `18129a103fb551054f76e44493124edb7742059fc5fcfcfb8bf766397a5fe046` | **`32786021760a7b1b21d26eed1513ea6826878251`** | one ledger record |

- **They land as a pull request after the fourth set, not inside it:** the Bell Schedule rewrites a line that set recorded, so in one step from bare main the ledger fails.
- **Withdrawn: `NEW-VIEW-SAYS-WHERE-ON-A-QUESTION-2`, `dc63cf64e4c1`. Do not land it.** Main now has the new student view's own question screen, which lays that row out itself. The worksheet lane measured main alone: 58 of 72 places right, 6 with no such row and 7 with the words kept for a screen reader, all by design, and one small overlap left (769 by 1024, larger text and browser text at 200%: "Question" touches Overview). It withdrew its patch on top of mine too.
- **`BELL-SCHEDULE-PHONE-AFTER-SET-4`, `95e6a8969b88`, must not land: it turns the `teacher-new-view` job red.** The teacher walk's set 1 brought a check that each bell-time heading stands over its boxes, at 1366 and at 390. On a phone this patch draws cards and no heading row, so that check has nothing to measure. The new cut keeps it as it was from 768 up and, below that, checks the cards: no heading row drawn, "Meets", "Start" and "End" each in its own box, each at the left, each whole on the screen, and each box starting within 4 pixels of where its cell's contents start (or, for the tick box beside its word, of where the word ends). The audit asked for that last measure; the cut before it, `52a0c4b53dbf`, is replaced. Nine breaks made on purpose each turn it red (a time box or the tick box moved 20 pixels, one word gone, one word wrong, words centred, heading row drawn, all words gone, table wide again, and a heading at the left on a laptop). No product line differs from the first cut.

| Run once, sealed rig `308fa23a5` with the audited cure, proved | Tree | Result |
| --- | --- | --- |
| `keyboard-and-names`, `student-runtime-2`, `submit-and-finish`, `polish-screens`, `polish-screens-2`, `student` | `17870806cb88` | 6 of 6 jobs pass |
| `teacher-new-view` | `17870806cb88` | 3 of 4 commands pass; the fourth fails only at the check above |
| **`teacher-new-view`, whole, with the new cut** | **`32786021760a`** | **4 of 4 commands pass, no alarm** |
| that check, as cut again, 1366 and 390, light and dark | the product lines of `32786021760a` | 4 of 4 |
| `closedVerdictChip` | `17870806cb88` | 142 of 142 |
| `bellSchedulePhone` | `17870806cb88` | all 7 settings |
| `closedVerdictInSight`, today's student view | `17870806cb88` | all pass |
| the same, new student view | `17870806cb88` | 148 of 148, on the second run |

The first run of that last line had 16 time-outs: my copy of the script waited for "Log Out" on the page, which the new view keeps in the account panel. It now waits for the signed-in page. `17870806cb88` and `32786021760a` differ in one file, the teacher-view check. First load was not measured on this base; it was 0 / 0 / 0 on the three before it, and the only code change since is attributes on the bell-time heading row.

## The third joined set, `1d0c8fcc1c88` (tree `8ef06aa10ad9`, pull request #1015), told 22:38 UTC on 25 December

**A and L are cut again, for the ledger record of `QuestionEngine.jsx` only; the other four apply unchanged.** Ledger 0 at each step and over the six. Own tests, `touchSurvivesScreenshots`, `pass3BrowserDriversInCi` and `switchLedger`: 205 of 205.

| # | Patch in `slice-patches/` | sha256 | Tree after it |
| --- | --- | --- | --- |
| 1 | A, `VERDICT-READABLE-IN-DARK-ON-1d0c8fcc1`, **cut again** | `fd29aef5e669bffe59e57421a1bfc6c955e15b7587a092da68d3b49f61a32d65` | `c57458d78b81` |
| 2 | B, `VERDICT-IN-SIGHT-ON-A-PHONE` | `185975bf8859f507db1720bf8a6db9e20f1dc683e265a6485d605c1d0bdf2655` | `17a74ead06eb` |
| 3 | `BELL-SCHEDULE-PHONE-ON-bbd2fce5a` | `bf81076676f3199b35bd2fb7bd7244af9884724587e2db15e6346cefb4974761` | `4dec13feaa85` |
| 4 | L, `VERDICT-IN-THE-LAST-TRY-LINE-ON-1d0c8fcc1-AFTER-A`, **cut again** | `fbef39a8718f5a540312f41e9d2982626bbef9041ac410405f1fad043b15175f` | `edb809abc976` |
| 5 | Bar, `BAR-CLEAR-OF-THE-LAST-TRY-LINE-AFTER-B` | `039301c24a2dea9e5f5e3a0bb9b8cfd328d9935a4cd2f2aea30f4b87fe7a3686` | `afcec8ee50b1086951cb1d357f35495ffe7b355f` |
| 6 | `NEW-VIEW-SAYS-WHERE-ON-A-QUESTION-2` | `dc63cf64e4c1620a5949deabe45821cccb1c21caf8a56e8d9aa00319efd646b7` | **`36fb8d6b8ba95b15c48e493ab223d821103de9a1`** |

The browser runs below stay on their own trees, by the lead's note. The only change to `QuestionEngine.jsx` since then: its question dialogs check that the student is still on that question.

## Where the six stand on the second joined set's newest head, `28507a816231` (tree `5510b7af0109`), 25 December, 21:50 UTC

**All six apply unchanged,** the same files as in the table below; ledger 0 at each step. Trees in order: `1dc65cf9ca04`, `7ae121299537`, `4b6a0e9f596a`, `653776681e7a`, `8a72a07457f15b791d0757337bb3c594f788a639` (the five), **`b8bbcc271c84dc93bcaca4f1e42315bc81942b26` (the six).**

| Check | Tree | Result |
| --- | --- | --- |
| The full platform suite, 2,668 files behind the guard | `2d617bdf478e`, on `92c7fee40ce2` | 24,465 run, 24,454 pass, **9 fail, all nine the base's own,** 2 skipped (they need a Firestore emulator) |
| The six files those nine are in | `92c7fee40ce2` alone | the same nine fail, by name |
| The same six files | `b8bbcc271c84` | 52 of 52: the integrator's four later commits mend the counts |
| The platform tests those commits changed, and my own, `touchSurvivesScreenshots` among them | `b8bbcc271c84` | 180 of 180 |
| Ten browser jobs, `polish-screens` among them | `e0787f437bfe`, on `3ddc815015ae` | 10 of 10 pass, no alarm |

**My own checks on `b8bbcc271c84`, rig proved, no alarm:** `closedVerdictChip` 142 of 142; `bellSchedulePhone` passes in all 7 settings; `newStudentViewBarText` 54 of 54; `closedVerdictInSight` 148 of 148 in today's student view and 148 of 148 in the new one. **Then six browser jobs, 6 of 6 pass, no alarm (22:09 to 23:20 UTC):** `polish-screens`, `submit-and-finish`, `student`, `student-runtime-2`, `pass3-student-screens-2`, `keyboard-and-names`. `polish-screens` took 29 minutes here beside another job; CI stops it at 30. The full suite is not repeated.

## The base before it: the integrator's second joined set, `92c7fee40ce2` (tree `4332f4695177`), told 20:00 UTC on 25 December

#1013 is merged. **L is cut again** for the ledger record of `QuestionEngine.jsx`, and the sixth for the fault below; the other four apply unchanged. Ledger 0 at each step and over the six, own tests and `switchLedger` 76 of 76.

| # | Patch | sha256 | Tree after it |
| --- | --- | --- | --- |
| 1 | A, `VERDICT-READABLE-IN-DARK-ON-3ddc81501` | `04ab6a6cefc5`, unchanged | `cdb6395e3dd6` |
| 2 | B, `VERDICT-IN-SIGHT-ON-A-PHONE` | `185975bf8859`, unchanged | `096b872eeb94` |
| 3 | `BELL-SCHEDULE-PHONE-ON-bbd2fce5a` | `bf81076676f3`, unchanged | `0f9dfc3754e8` |
| 4 | L, `VERDICT-IN-THE-LAST-TRY-LINE-ON-92c7fee40-AFTER-A`, **cut again** | `1d0622f4e983e0a4dc3dd23f7b45063490656b93428bf75425fd98675e06541b` | `2fe5d3e233b7` |
| 5 | Bar, `BAR-CLEAR-OF-THE-LAST-TRY-LINE-AFTER-B` | `039301c24a2d`, unchanged | `911573151c83d1d75809f2199537b62dfe8d2be4` |
| 6 | `NEW-VIEW-SAYS-WHERE-ON-A-QUESTION-2`, **cut again 21:00 UTC** | `dc63cf64e4c1620a5949deabe45821cccb1c21caf8a56e8d9aa00319efd646b7` | **`2d617bdf478ed25d37459c69a59a01088760731f`** |

**A fault of mine, found by the worksheet lane at 20:59 UTC:** the sixth patch as `85e273ffdf0b` turns `touchSurvivesScreenshots.test.mjs` red, because one screenshot in its browser check did not use the helper that keeps touch. **That file must not land.** The new cut uses the helper; two lines differ, both in the browser check, and no product line. My list of near tests had missed a test that scans all of `tests/browser`, so the whole platform suite runs on this tree before anything is called ready.

The question screen changed on this base (an answer with nothing entered is not a try). The ten browser jobs under way on `e0787f437bfe` finish there; then `polish-screens` and the nearest question-screen jobs run once here.

## The cuts for the head of pull request #1013, `3ddc815015ae` (tree `5093e2820604`), 25 December, 18:26 UTC

By the lanes lead's order this is the base until #1013 merges. **Six patches, in this order;** ledger 0 at each step and over the six:

| # | Patch in `slice-patches/` | sha256 | Tree after it | The owner's yes |
| --- | --- | --- | --- | --- |
| 1 | A, `VERDICT-READABLE-IN-DARK-ON-3ddc81501`, cut again | `04ab6a6cefc5eed80d2dcb4b5a906704fa413875fec347c18ae5e22ee77b9f78` | `b72ea5d0ac9f` | Q347 |
| 2 | B, `VERDICT-IN-SIGHT-ON-A-PHONE` | `185975bf8859f507db1720bf8a6db9e20f1dc683e265a6485d605c1d0bdf2655` | `fea2c7371b1d` | Q347, Q356 item 6 |
| 3 | `BELL-SCHEDULE-PHONE-ON-bbd2fce5a` | `bf81076676f3199b35bd2fb7bd7244af9884724587e2db15e6346cefb4974761` | `cd657a661380` | Q347 |
| 4 | L, `VERDICT-IN-THE-LAST-TRY-LINE-ON-3ddc81501-AFTER-A`, cut again | `fd6bce75179747f401d6a3bb123f75faaf1973cf4125399a08fa74c09e8ba576` | `e2203046a412` | O21 |
| 5 | Bar, `BAR-CLEAR-OF-THE-LAST-TRY-LINE-AFTER-B` | `039301c24a2dea9e5f5e3a0bb9b8cfd328d9935a4cd2f2aea30f4b87fe7a3686` | **`2aeb58497b347af0041264184501237837c55964`**, the five | O20 |
| 6 | **New:** `NEW-VIEW-SAYS-WHERE-ON-A-QUESTION` | `85e273ffdf0b278e4976944accbb7d536e7e006d6c595ba5b5b65a7551a37b3d` | **`e0787f437bfeb820eb2738e4d220a6da64757ed8`**, the six; alone `0da2404b6535` | none yet: behind the new student view's switch, no new word |

In 1 and 4 only the ledger record of `QuestionEngine.jsx` moved. L is not to land without the bar patch.

**The new one.** In the new student view, "Classwork, Question 3 of 4" ran under the Previous button on a question: from 769 to 912 wide, and to 1024 for a student with larger text. Now the words are whole. On a tablet they read "Classwork" and "Q3 of 4", as on a phone; a screen reader is still told "Question 3 of 4". Its check sits in `newStudentViewBarText.mjs`, which CI runs. **My first runs of it (18:28 to 18:45 UTC) do not count:** the rig had not ended in "proved" on this base, and I missed it. The sealed network held and no page asked for anything outside. It was run again on the cured rig; those figures are below. `NEW-VIEWS-SCHOOL-HEIGHTS` writes the same ledger record (`studentNext.css.json`); whoever joins the set joins those rows. (Walk patch 8 did too, and is withdrawn.)

![Where a student is, before and after](polish-row-167/where-on-a-question.jpg)

**First load of the six** against the base: 0, 0, 0 bytes; no file's content changed. **What ran on `e0787f437bfe`,** rig `308fa23a5` with `RIG-MADE-UP-ADMINISTRATOR`, proved, no alarm:

| Check | Result |
| --- | --- |
| `newStudentViewBarText`, with the new check | 54 of 54; with the stylesheet put back, 22 of the 54 red |
| `closedVerdictChip` | 142 of 142 |
| `bellSchedulePhone` | passes in all 7 settings |
| `closedVerdictInSight --laptop=line --phone=stop`, today's student view | 148 of 148 |
| the same, new student view | 148 of 148 |
| Ten browser jobs with `polish-screens` | started 19:15 UTC |

**On #1013's newer head, `6a770f227557`** (one line of one test more), all six apply with the same sha256: the five `fc663f359b07b7c6d67edaaa3fce196660f47aaf`, the six `687d71804476ca092d2ac9169696626c27ce9ef0`, ledger 0. By the lead's ruling nothing is run again for it.

**The student polish audit, 19:18 UTC: TAKE for all six,** every tree and hash the same as its own; the browser jobs are owed.

**The price of the sixth patch:** for a student with larger text on a tablet 769 wide, the row is now 86 pixels high in place of 57, because Show progress goes to a second line.

**The lead's rulings, 18:54 UTC:** the sixth patch needs no further yes, because it mends a fault, brings no new word and is in a view whose switch is off. The yes to O21 covers "Almost." as well as "Incorrect.".

## The cuts for main `bbd2fce5a9fd` (tree `6af0a9685736`, 25 December, the work order of 15:35 UTC)

**Four new cuts. In each only a ledger record moved;** every changed line of code, test and note is the same as in the cut before. Ledger 0 from main and `switchLedger` 14 of 14 on every tree. No full platform suite, by the work order: no product line changed.

| Patch in `slice-patches/` | sha256 | Tree | The owner's yes |
| --- | --- | --- | --- |
| A, `VERDICT-READABLE-IN-DARK-ON-bbd2fce5a` | `93a52f51106304a5eeb532c2954c6c6621ebfeb048e8b49ba15c78f6fdf2d788` | `431f724af846` | Q347 |
| B, `VERDICT-IN-SIGHT-ON-A-PHONE`, unchanged | `185975bf8859f507db1720bf8a6db9e20f1dc683e265a6485d605c1d0bdf2655` | `38d0fdcad667` | Q347, Q356 item 6 |
| `BELL-SCHEDULE-PHONE-ON-bbd2fce5a` | `bf81076676f3199b35bd2fb7bd7244af9884724587e2db15e6346cefb4974761` | `a94c69640a7e` | Q347 |
| **The set: A, B, Bell Schedule** | | **`69f24fe557d8007c153d8e2756e9d56b1259322f`** | |
| L, `VERDICT-IN-THE-LAST-TRY-LINE-ON-bbd2fce5a-AFTER-A` | `feba3ac3464ce92016a8a068ff8223a6bd7a664d334e2ad07c1e7f7a57427fd7` | with A `5966dd64221e`; after the set `ee8170640005` | yes, O21 |
| C, `VERDICT-IN-SIGHT-ON-A-LAPTOP-ON-bbd2fce5a-AFTER-A` | `2817b7868fdbe2f7a09585d6bddcbaaa7680f169e677825da7cfa7fdfb487dd6` | with A `f98d2b2fc4b1` | not chosen: dropped |
| Bar, `BAR-CLEAR-OF-THE-LAST-TRY-LINE`; `-AFTER-B`, both unchanged | `e8004ab9cb40`; `039301c24a2d` | alone `eb0f3f90076a`; after the set and L `22d5d217f3b9` | yes, O20 |
| `ACTION-CENTER-PHONE-ROWS-AFTER-GROUP-4`, unchanged | `c74ca7383ddc` | `92762d51737f` | Q347. It applies now: landing file 04 is on main. **The new teacher view does not draw this screen,** so by the work order nothing more is run for it |

`FOUR-JOINED` and the strip that goes after it are the squeeze lane's, not this lane's. `VERDICT-IN-THE-STRIP` here is row 476's option B, which the owner did not choose.

**The set to land is five** (25 December): the owner said yes to O20 (the bar patch, 16:00 UTC, group 4) and to O21 as L, not C (16:06 UTC), as the lanes lead's board records. Order: A, B, Bell Schedule, L, then the bar patch as `-AFTER-B`. C is dropped. **L is not to land without the bar patch** (below).

| Main | End tree of the five | What ran there |
| --- | --- | --- |
| `bbd2fce5a9fd` | `22d5d217f3b914a6237b411f063e5d198179e939` | Ledger 0 in one step; own tests and `switchLedger` 68 of 68; first load 0, 0, 0 bytes by content. **Browser jobs, 10 of 10 pass:** `polish-screens`, `submit-and-finish`, `student`, `student-teaching`, `pass3-student-journeys`, `teacher-new-view`, `student-runtime-2`, `pass3-student-screens`, `pass3-student-screens-2`, `keyboard-and-names`. The student polish audit: TAKE |
| `6542e086487e` (#1006, #1007) | `3eba075b5a5fa5fe06ddc8fd7dc3a425bc3f6285` | The same files, same sha256. Ledger 0 in one step; 68 of 68. `polish-screens`, `submit-and-finish` and `keyboard-and-names` started 18:26 UTC |

The Bell Schedule after "Use B Day Today" and "Clear Today Override", on a phone in both teacher views: the chosen day follows, the cards stay cards, nothing scrolls sideways.

**My own checks, rig `308fa23a5`, no alarm:**

| Check | Tree | Result |
| --- | --- | --- |
| Platform tests of the three patches, #954's, and main's `closedVerdictChipPlacement` | the set | 18 of 18 |
| `closedVerdictChip` | the set | 142 of 142 |
| `bellSchedulePhone` | the set | passes in all 7 settings |
| `closedVerdictInSight --laptop=line --phone=stop`, today's student view | the set and L | 148 of 148 |
| the same, **new student view** | the set and L | 146 of 148; the two are below, and are main's |

**Main's green "Correct".** Main now says "Correct" in this same place when a student comes back to a question they got right. With A it stays green in both themes: 5.2 to 1 in light, 9.1 to 1 in dark, read on the page. "Incorrect" reads 6.7 and 8.9 to 1.

**Found: in the new student view, on a tablet held upright (820 by 1180), the last-try line is behind the bottom bar after a graph.** The menu at the side leaves the bar less room, so it takes two rows. The page stops for a bar of one row, and neither the verdict nor the line is on the screen. Main alone does it too. **The bar patch cures it:** with it, 35 of 35 at that size. So O20 is not only about a short laptop screen, and L needs the bar patch beside it.

![Main, and with the bar patch and L](polish-row-167/last-try-line-new-view-tablet.jpg)

## Where this lane stood on 24 December, 12:40 UTC: A, B and the Bell Schedule READY on main `45f9341d7e24`

**Two cut again, ledger records only: Bell Schedule and L.** With mine first the tree is `4899edbb7a15`; after the student screens lane's set one, `9c7c14575475`. What ran, and what did not, is under "The newest main". **The audit's TAKE carries to the new Bell Schedule cut, and L has a TAKE for if the owner says yes** (as the lead reported at 12:03 UTC).

| Patch in `slice-patches/` | sha256 | State | Waits on |
| --- | --- | --- | --- |
| A, `VERDICT-READABLE-IN-DARK-ON-498674247-AFTER-ROW-23` | `69da9a6ad96c` | ready, approved (Q347) | set one to land first, the lead's order |
| A, `VERDICT-READABLE-IN-DARK-ON-498674247` | `2f34fc6f6ddb` | ready, approved (Q347) | nothing: use this one if mine land before set one |
| B, `VERDICT-IN-SIGHT-ON-A-PHONE` | `185975bf8859` | ready, approved (Q347, Q356 item 6) | nothing |
| `BELL-SCHEDULE-PHONE-ON-45f9341d7` | `d73b96b07468` | approved (Q347) as `8c5e8caaaa53`; the same code, tests and note; ready | nothing |
| `ACTION-CENTER-PHONE-ROWS-AFTER-GROUP-4` | `c74ca7383ddc` | held, approved (Q347) | landing file 04 on main; then its own checks on that cut, in CI's fonts |
| `BAR-CLEAR-OF-THE-LAST-TRY-LINE`; with B, `…-AFTER-B` | `e8004ab9cb40`; `039301c24a2d` | held, not approved | the owner's answer. I recommend yes |
| L, `VERDICT-IN-THE-LAST-TRY-LINE-ON-45f9341d7-AFTER-A` | `4dcfbd5cd9c4` | held, not approved | the owner's answer on the laptop: L, C or neither. I recommend L |
| C, `VERDICT-IN-SIGHT-ON-A-LAPTOP-ON-498674247-AFTER-A` | `f93cea2584fc` | held, not approved | the same answer |

Every other file of this lane in `slice-patches/` is an older cut or was not chosen.

**To pick up again:** the rest of row 446 is accepted but not begun: Students, Weekly Path, TEKS & Mastery, Secure Exams, and the question table in review. Each is cut after the other lanes' patches in its files have landed, `StudentsRoster.jsx` only on the integrator's word, and each comes back held, with pictures, for its own yes. The course table and the proctor monitor come when the lead orders them. The next browser run takes rig `c37cab0f2`. If a patch clashes only in a ledger record, `polish-row-167/tools/rec.py` puts its entries into main's record in key order, and `same.py` shows that nothing else differs.

## What the yes covers, and what it does not

| Patch | Row | Covered? | What the owner's pages say, and what the patch does |
| --- | --- | --- | --- |
| `ACTION-CENTER-PHONE-ROWS-AFTER-GROUP-4` `c74ca7383ddc` | 167 | **Yes,** this exact file is named. It applies only after landing file 04, which is on the integrator's account | The same: each line a card, words wrap, buttons as wide as the card, only under 768 pixels, no words changed |
| `BELL-SCHEDULE-PHONE` `8c5e8caaaa53` | 446, part | **Yes,** this exact file is named | The same: each period a card with its times in sight, only under 768, no words changed |
| A, `VERDICT-READABLE-IN-DARK` `2c66b6dcf519`; after the 26, `bdccc3150c07` | 475 | **Yes.** The first file is named; the second differs in a ledger record only | The page names "Incorrect — review below". The patch cures "Almost — review below" in the same place too |
| B, `VERDICT-IN-SIGHT-ON-A-PHONE` `185975bf8859` | 476, option A | **Yes, all of it.** This exact file is named for a phone (Q347), and the two further things it does were approved after that (Q356, item 6), below | On a phone the page stops at the verdict, with the student's own answer under it. No new cut is needed for that |
| The bar patch, `BAR-CLEAR-OF-THE-LAST-TRY-LINE` `e8004ab9cb40`, `-AFTER-B` `039301c24a2d` | none | **No. It was never asked** | On a short laptop screen the bottom bar no longer covers "That was your last try" |
| L, `VERDICT-IN-THE-LAST-TRY-LINE`, every cut | none | **No. The laptop was not asked** | "Incorrect." or "Almost." joins the last-try line |
| C, `VERDICT-IN-SIGHT-ON-A-LAPTOP`, every cut | none | **No. The laptop was not asked** | The other laptop choice |
| B2, `VERDICT-IN-THE-STRIP`, every cut | 476, option B | **No. Not chosen** | Withdrawn by the owner's choice of A |

**What B does that the page does not say.** The page says "on a phone".

1. **It goes by the size of the window, not the device:** 768 pixels wide or less, or a phone held sideways. So a small tablet held upright, or a laptop window made that narrow, gets the same stop.
2. **A touch on the solution no longer moves the page.** Today, when a closed question is opened again, touching its solution makes the page jump. The audit asked for this.

Both are the same cure, and add no words. **Both are approved: Q356, item 6** (24 December, about 01:06 UTC, the owner's words "Yes to 356, 357, 358"; read in `owner-decisions.md` at `3ae908d2b`, with the item in `owner-polish-follow-up-2026-12-24.md` on `claude/lane-polish-walk`). B needs no new cut and is no longer held for them.

**How much of the student's answer shows,** in the pictures from this lane's check: after a graph at 390 by 844, all of it; at 360 by 740, the top part of the graph, and the rest is a short scroll away.

**Ready, and only what the yes covers:** Action Center, Bell Schedule, A and B. On main `5083a3cd6aac`:

| Stack | Tree | Ledger |
| --- | --- | --- |
| A, B | `6593099fae8a` | 0 |
| A, B, Bell Schedule | `1a4a8507c236` | 0 |
| the 26, A, B | `61ac553afdce` | 0 |
| the 26, A, B, Bell Schedule | `b7037f41988d` | 0 |

- **The Action Center patch is not in them:** it goes on after the teacher data lane's landing file 04 (group 4), and does not apply without it.
- **Main has moved since: the tree to deliver is now `193c4b3c4707`,** under "The newest main". What follows was written for `1a4a8507c236`: main `5083a3cd6aac` with A, B and the Bell Schedule, and nothing else (the lead, 01:14). It can land whatever happens to the student screens lane's nine. **Running on it since 00:52, one after another:** the 38 emulator commands, the full suite with `tests/tools` and the plain checks, the first load, the chip and bell schedule checks, B on a phone in the real app, then the 27 browser jobs. When the nine's own tree comes, I show only that A's second file applies there, with ledger 0, and that its tests pass.

**None of these four patches needs any of the 26 under it.** They change other lines, and mostly other files. The one shared file is `QuestionEngine.jsx`: only A's ledger record there depends on what went before. **No new cut is needed:**

| What lands first | A's file | B and Bell Schedule | Tree on main `5083a3cd6aac`, with A, B and Bell Schedule | Ledger |
| --- | --- | --- | --- | --- |
| nothing | `VERDICT-READABLE-IN-DARK` `2c66b6dcf519` | the same files either way | `1a4a8507c236` (A and B alone `6593099fae8a`) | 0 |
| the student screens lane's set one: `LABEL-BESIDE-ITS-BOX` `7cef6ad5f5bb`, then its nine, `SET-ONE-STACKED` `9b70bcdca0aa`; its tree `e345ffc49009`, provisional | `VERDICT-READABLE-IN-DARK-AFTER-STUDENT-26` `bdccc3150c07` | the same files | `09d5e1aa96e6`. A alone `d4c0c8d69c8b`, A and B `ac26d0d92840` | 0 against set one |

**On set one's real tree** I rebuilt both of its steps and got its trees. A, B and the Bell Schedule apply as they are; `switchLedger.test.mjs` and the three patches' own platform tests pass there, 23 of 23. (The tree I had first, `1bb71ee9c6b8`, was on nine I stacked myself, and is replaced by this.)

**For whoever opens the pull requests: against main, set one's ledger exits 1,** with or without mine. `LABEL-BESIDE-ITS-BOX` and that lane's `ROW-24` change the same line of `LiteralGrader.jsx`, so one entry has no box and two are stale. Against the label patch it exits 0. So they are two pull requests, one after the other; or, for one pull request, that lane's `LEDGER-IF-ONE-PULL-REQUEST` (`d79205c16b12`, one ledger record, no code) goes on last. With it and then my three the tree is `743d96ff5065`, ledger 0 against main. Mine, after set one is on main, are not touched by it.

The Action Center patch shares no file with the 26. It needs landing file 04 and nothing else.

**What ran on which tree.** The last full runs below are on `494627bb618f`, which also holds the bar patch and L and does not hold the Bell Schedule. I built both with name and time held still:

- **4 built files of 741 differ** (and the build's list of files): `QuestionEngine`, `ToolShell`, the Spanish words `es`, and `ClassScheduleSettings`.
- **First load of `b7037f41988d`:** against the 26 alone, 0 bytes, no file changed. Against main `5083a3cd6aac`: sign-in 0, student home and teacher home 502 bytes less each, which is the 26.
- **69 of the 82 browser jobs open a file that differs,** because one of the four is the question screen itself. My search follows imports, so it can miss a page opened another way.
- **27 of them have a check that names what differs:** the verdict or card of a closed question, the last-try line, the bottom bar's height, or the Bell Schedule. **These 27 were chosen to run on `b7037f41988d`; they run on `1a4a8507c236`:** `contrast-and-targets`, `keyboard-and-names`, the student large-text jobs (3), the teacher ones (3), focus not obscured, `student-runtime-2`, `pass3-student-screens` 1 and 2, `pass3-secure-screens`, `submit-and-finish`, `student`, `student-teaching`, `pass3-student-journeys`, `teacher-drafts`, `work-view-opener-cover` and Work View stage 4 (8).
- **The rest are not to be run again.** They are listed below with the tree each stands on.
- **To run first:** the 38 emulator commands, the full suite, the plain checks, the chip check and the bell schedule check. I had written 39 to the lead; it is 38, I had left out one install step when I subtracted.

**The 43 jobs that open a file that differs and are not run again, and the tree each stands on.** The integrator can ask for any of them.

| Jobs | This lane passed it on | The student screens lane passed it on, with the 26 alone |
| --- | --- | --- |
| `browser-accessibility-ratchet`, `browser-accessibility-contrast-dark`, `browser-teacher-a11y-sweep/1`, `browser-teacher-a11y-sweep/2`, `browser-teacher-a11y-sweep/3`, `browser-accessibility-math-tools-lab`, `browser-accessibility-math-tools-lab-contrast`, `browser-accessibility-math-tools-lab-contrast-dark`, `browser-accessibility-new-teacher-view`, `teacher`, `teacher-case-review`, `district-id`, `honors-ccmr`, `app-urls` | not run here | `31a7c19c3bce` |
| `browser-keyboard-sweep/chromebook-1`, `browser-keyboard-sweep/chromebook-2`, `browser-keyboard-sweep/chromebook-3`, `browser-keyboard-sweep/phone-1`, `browser-keyboard-sweep/phone-2`, `browser-keyboard-sweep/phone-3`, `question-family-cases`, `radical-step-algebra/solves`, `radical-step-algebra/versions`, `radical-step-algebra/misses`, `radical-workshop`, `response-formats`, `student-replays`, `every-question-renders`, `student-representations`, `work-view-matrix` | `191d9e97daca` | `cc74c092faba` |
| `live-challenge-option-b` | `191d9e97daca` | `2e756e409ab7` |
| `secured-tool-browser-contract` | `74b60151db11` | `cc74c092faba` |
| `student-runtime`, `student-runtime-3`, `student-runtime-4` | `191d9e97daca` | `31a7c19c3bce` |
| `radical-server-grading`, `restored-draft-focus`, `student-grade-journeys` | `494627bb618f` | `31a7c19c3bce` |
| `browser-readability` | not run here | `31a7c19c3bce` |
| `forced-colours/desktop`, `forced-colours/phone`, `forced-colours-lab/desktop`, `forced-colours-lab/phone` | not run here | red on `31a7c19c3bce`, a known local fault: one planted case that this kind of container's newer browser does not show; that lane says it is red on main alone too, and the certification beside it passes |

**The 12 that open none of those files,** by my search:

| Jobs | This lane passed it on | The student screens lane passed it on, with the 26 alone |
| --- | --- | --- |
| `certify/capabilities` | `191d9e97daca` | `cc74c092faba` |
| `pass3-test-cycle-rich-tools`, `pass3-graph-feature-rush`, `pass3-systems-rush-screens`, `pass3-graph-the-line` | not run here | `2e756e409ab7` |
| `pass3-test-cycle-lifecycle`, `pass3-live-challenge-shell` | `191d9e97daca` | `2e756e409ab7` |
| `accommodation-review` | not run here | `cc74c092faba` |
| `question-editor`, `private-controls` | not run here | `31a7c19c3bce` |
| `teams-family-emails` | not run here | red on that lane's machine, a known local fault |
| `step-algebra-operand` | `494627bb618f` | `31a7c19c3bce` |

The trees: `191d9e97daca` and `494627bb618f` are the 26, A, B, the bar patch and L, on main `7ce89961f5ce` and `5083a3cd6aac`; `74b60151db11` is the same on `716113f5d045`. The student lane's are the 26 alone: `cc74c092faba` on `7ce89961f5ce`, `31a7c19c3bce` on `5083a3cd6aac`, `2e756e409ab7` on `6cfea1a5890e`; read on its page at `6459d8a77`. The student lane's list has ended: 82 jobs, 77 exit 0, and 5 exit 1 for known local reasons (`last-full-pass.md` on its branch at `c30b0a7c0`). **Every one of these has all 26 on it, so none is the tree that will land.**

**What differs in `QuestionEngine.jsx` between `494627bb618f` and the nine with A, B and the Bell Schedule: two things.**

1. **L goes out,** and its lines go back to main's.
2. **The student lane's `FOCUS-ON-ONE-BOX` (row 297) goes out.** It hid "Focus on: w." under a question with one box; the line comes back, as on main.

The bar patch is not in that file: it is in `MobileViewportContainer.jsx`. Beside it, that lane's sixteen other patches that are not approved go out of their own files. One of them, `PHONE-TASK-FRACTION`, changes how the task is drawn on a phone, above the verdict that B holds in sight, so B's check on a phone runs again on the tree that lands.

**The rest of row 446,** the tables on Students, Weekly Path, TEKS & Mastery and Secure Exams, and the question table in the review before assigning: **this lane takes them.** Each comes back held, with pictures, for its own yes. Other lanes have patches in most of those files (the table further down), so I cut each one after those have landed.

**Cause:** `src/App.css:389` gives every teacher table 640px at any width. **These patches do not touch that rule.** Each overrides it for its own table only, below 768 only. The other tables it reaches are rows in the Polish notes.

## The Action Center and bell schedule files

**These two wait for the integrator's new landing cut.** The set they were built on says "Do not land this cut" in its own README, and main has moved to `0d0883f236ff`. On that main alone `BELL-SCHEDULE-PHONE` goes on as it is (tree `9c4bc0fda09f6863c214b2b3e0f70a5b50984eb8`), and so does `ACTION-CENTER-PHONE-ROWS-ON-MAIN` (tree `b28a4916dfe08d39f0a5db4b883dfe0c3f09641e`).

**What they need from the new cut:** if it still holds the teacher data lane's three Action Center patches at the same lines, `ACTION-CENTER-PHONE-ROWS-AFTER-GROUP-4` goes on after it, and I check it as soon as the cut is pushed. If those three are left out, use the `-ON-MAIN` one. The bell schedule needs nothing from it.

**The polish groups the owner said yes to on 23 December hold three of the Action Center patches in one landing file, `04-GROUP-4` (`c5adfb2f`). When that lands, use the first patch here.** The next two do not apply after it.

| Patch file in `slice-patches/` | Goes on | sha256 | Tree after |
| --- | --- | --- | --- |
| `ACTION-CENTER-PHONE-ROWS-AFTER-GROUP-4` | main `2e9ff54b9`, then landing file 04, alone or in the whole set of eight | `c74ca7383ddcd43d37ab9d11e847c8fc428d9c46b27b2caabcfdf65dcb124227` | after 04 alone `65a3839197fbdca3545f4f67cd709eac5445e073` |
| `ACTION-CENTER-PHONE-ROWS` | main `2e9ff54b9`, then the teacher data lane's `ACTION-CENTER-TABLE` (`5cc2b7d3`), `ACTION-CENTER-EMPTY-WORDS` (`2e02a295`), `ACTION-CENTER-STILL-CHECKING` (`4a9b612b`), in that order. All three are needed | `4c3b6ddddfaf397659fcd8e56015b8d80955c2181cac083dc918eb1ae740e6c4` | `a51fbc94efe06869740b38c3d126c2e1b2b3bd41` |
| `ACTION-CENTER-PHONE-ROWS-ON-MAIN` | plain main `2e9ff54b9`. Only instead of the two above, never with them: none of the teacher data lane's Action Center patches applies after it | `44feab18ece9d1941fe0d582b787184700b24ac6677c31c0e57d467ecbca03ae` | `e6a72a716d6a5f3d31bacfa71590f550f5cb89a4` |
| `BELL-SCHEDULE-PHONE` | plain main `2e9ff54b9`, or after the whole landing set and the first patch (tree `9408bf36a180da8c499287578e6a94f617a6b245`) | `8c5e8caaaa5390538910671ebb2ccacfa72db2f32e25299af6be14bec1ca2b47` | `3c0e75ac2f2bd3052a75be05a3209c94294250ab` |

All were applied with `git am` to a fresh checkout and gave these trees. Withdrawn: `a65e7964`, `ab7a3fc6`, `a801cfef`, `153c5979`, `dd0e1cd4` and, for the bell schedule, `bb009332`. Server functions: none. No rules, nothing under `.github/`.

## The newest main, `45f9341d7e24` (tree `91a552ff0ea1`, #928 and #954; green: CI run 51573339698, 102 passed, 0 failed, as the lead read it)

Ledger 0 against main and `switchLedger` 14 of 14 after each:

| Stack | sha256 | Tree |
| --- | --- | --- |
| A | `2f34fc6f6ddb`, unchanged | `59b579567ab0` |
| B | `185975bf8859`, unchanged | `1203725d2ccb` |
| **Bell Schedule, cut again** | `8c5e8caaaa53` is now **`d73b96b07468`** | `a8631470c53d` |
| **A, B, Bell Schedule** | | **`4899edbb7a15`** |
| Not approved: the bar patch | `e8004ab9cb40`, unchanged | `06dee2eeba47` |
| Not approved: A, **L, cut again** | `0c0d30b32996` is now **`4dcfbd5cd9c4`** | `d0510b4b103a` |
| Not approved: A, B, bar, L | `039301c24a2d` for the bar, unchanged | `48026a767f56` |
| Not approved: A, C | `f93cea2584fc`, unchanged | `68052b211abe` |

- **In both new cuts only a ledger record moved.** #954 wrote entries into the same two records, `ClassScheduleSettings.jsx.json` and `QuestionEngine.jsx.json`. Every changed line of code, test and note is the same as before, compared file by file with `tools/same.py`.
- **The Action Center patch** `c74ca7383ddc` still waits for landing file 04.
- **After set one:** A as `69da9a6ad96c`, unchanged, then B and the new Bell Schedule: `ec7a2f00a1dc`, `bf19028972e5`, `9c7c14575475`. Ledger 0 against set one, own tests and `switchLedger` 29 of 29. **Set one itself no longer goes on as it is:** its `ROW-23` clashes in the records of `App.css` and `QuestionEngine.jsx`, and its `ROW-55` in that of `StudentDashboardView.jsx`. Records only, no code. I joined them in a scratch copy (label `94578a671e6b`, set one `48c376343227`); that lane makes its own cut, and the trees here follow it.

**What ran on `4899edbb7a15`, rig `ea9fbd901`, no alarm:**

| Check | Result |
| --- | --- |
| The three patches' own platform tests, #954's `classTwinAndBellTimes`, `switchLedger` | 29 of 29 |
| First load against main `45f9341d7e24`: sign-in, student home, teacher home | 0, 0, 0 bytes; no file's content changed |
| `bellSchedulePhone` | passes in all 7 settings |
| `closedVerdictChip` | 142 of 142 |
| B on a phone in the real app | the verdict is on the screen 4 times of 4 |
| **The full platform suite, 12:02 to 12:37 UTC** | **23,011 run, 23,007 pass, 0 fail, 4 skipped, 0 cancelled**; all 24 parts exit 0 |

- **The list went through a guard,** `tools/platform-list-guard.sh`: 2,511 files. It stops on an empty list, a name that is not a file, or an emulator suite; tried with the first two, it stopped.
- **The four skipped:** two needed old commits this clone did not hold. With the history fetched, their two files pass whole, 77 of 77, none skipped. The other two run only with a Firestore emulator, and did not run.

**Not run on this main:** CI's browser jobs, the emulator suites, `tests/tools` and the plain checks. They stand on the earlier trees named below, and on CI at the pull request. On the after-set-one tree only the ledger and the patches' own tests ran.

### The Bell Schedule with #954's refusal, looked at on the screen

Save now refuses half a period's times and says so above the button. Looked at in both teacher views at 1366 and 390, light, and at 390 also dark and with the text at 200%, on the made-up school.

**They read right together.** The refusal says "Not saved. Period 1 has no end time on A Day. Fix this, then save again." The card on a phone is headed "Period 1", its box "End", and the button above it "A Day": the same words.

- **The patch makes the refusal easier to follow on a phone.** On main alone, the box it asks for is off the right edge, and once it is scrolled to, the periods' names are off the left edge. With the patch the name and the box are on one card.
- The words are drawn whole, nothing scrolls sideways, they go as soon as the times are put right, and Save then says "A/B schedule saved". With a fault in both tables it names both, "on A Day" and "in today's special times".
- At 1366 the table is as it was, and the refusal stands under it.
- **One thing that is main's, not the patch's:** in the new view on a phone, the words push the Save button down, so it can end up behind the bar at the foot of the screen until the page is scrolled a little. The refusal itself stays in sight. Nothing is changed for it here.

![On a phone](polish-row-167/bell-refusal-phone.jpg)

![At 1366](polish-row-167/bell-refusal-laptop.jpg)

## The main before it, `df50a21a8c9c` (tree `1219022437d2`, told 05:56 on 24 December; its own CI had only started)

**Nothing has to be cut again.** The same files, same sha256; ledger 0 against main and `switchLedger` 14 of 14 after each:

| Stack | Tree |
| --- | --- |
| A `2f34fc6f6ddb` | `3901e7973c45` |
| B `185975bf8859` | `c3c6102165ef` |
| Bell Schedule `8c5e8caaaa53` | `66fafbe952ea` |
| **A, B, Bell Schedule** | **`27344c6b10ff`** |
| Not approved: the bar patch | `d11a7f5f811d` |
| Not approved: A, B, bar, L | `2c53f865753e` |
| Not approved: A, C | `98ed101bcc56` |

- **After the student screens lane's set one, the order the lead noted:** I carried its two steps from `498674247c56` onto this main. Both go on with no conflict: `c4b25173d4aa`, then `f5ed22fc5e45`, for that lane to confirm. Then A as `69da9a6ad96c` `f1d87ee5631c`, B `7e67b666caf7`, Bell Schedule `c6095c3ab697`. Ledger 0 against set one, 23 of 23 of the patches' own tests and `switchLedger`.
- **The Action Center patch** `c74ca7383ddc` still waits for landing file 04, which is not in this main.
- **The nine merges change no source file these patches change.** They do change the question screen around them: the graphing calculator, the save status, the coordinate plane.
- **What ran on `27344c6b10ff`, all of it clean (06:01 to 07:12):**

| Check | Result |
| --- | --- |
| First load against main `df50a21a8c9c`, sign-in, student home, teacher home | 0, 0, 0 bytes; no file's content changed |
| The verdict chip, `closedVerdictChip` | 142 of 142 |
| Bell Schedule on a phone, `bellSchedulePhone` | passes in every setting |
| B on a phone in the real app | the verdict is on the screen 4 times of 4 |
| `submit-and-finish`, `student`, `student-teaching`, `pass3-student-journeys`, `student-runtime-2`, `keyboard-and-names` | 6 of 6 pass, none was red |

- **Which rig:** the old rig, for these and for the 28 and the 7 before them. No log of the 41 jobs has a `REACHED` line. My next browser run takes rig `c37cab0f2`, the commit the lead corrected to.
- **Not repeated here, by the lead's rule (05:56):** the full platform suite, the other browser jobs and the emulator suites. They stand on the trees named below.

## The main before it, `60a4f37aa616` (tree `65da90c03a85`, told 02:38 on 24 December)

**Every patch applies unchanged, same sha256, ledger 0 on each.** Trees: A `3dd98db1d2c5`, B `9d80ca9124a3`, Bell Schedule `20edea0b4539`; **A, B and the Bell Schedule `b9353954a176`**; the bar patch `2fb8b279fbca`; A, B, bar, L `136d296f52a4`; A, C `62dfe6b16a96`. `switchLedger` and the three patches' own platform tests: 23 of 23.

**One file main changed is opened from the question screen:** `CalculatorPanel.jsx`, which now closes on Escape in the first moment after it opens. My patches touch none of it. By the lead's rule (02:38), after the present run I run on `b9353954a176` only the keyboard-and-names job, which holds both my verdict check and the calculator's keyboard check, and the six keyboard sweeps, whose driver main changed. Everything else stands on `498674247c56`, whose own CI is green: run 51477178190, 102 success, 0 failed, 3 skipped, as the lead read it.

**Those seven ran on `b9353954a176` and all pass,** none was red (05:12 to 06:00).

## The main these patches are tested on, `498674247c56` (tree `74a92766b67d`, 00:53 on 24 December)

Three pull requests came in: #964, #925 and #926. **None of my patches is on main through them.** Main's own CI on it is green.

| Patch | Here | Tree | Ledger |
| --- | --- | --- | --- |
| **A** | **No longer applies: cut again, once,** `VERDICT-READABLE-IN-DARK-ON-498674247`, sha256 `2f34fc6f6ddb1c684591939fd9780baff4ea1debabbb56f7fe25e8d2ecab73c4`. The old one is `2c66b6dcf519` | `ec5ec817755a` | 0 |
| B, `VERDICT-IN-SIGHT-ON-A-PHONE` | same sha256 | `b1c2c89833c7` | 0 |
| `BELL-SCHEDULE-PHONE` | same sha256. Its time boxes on a phone: **44 pixels high in the classic view, 37 in the new view.** It stays as it is (the lead, 01:22) | `d44c5b1a893b` | 0 |
| **A, B and the Bell Schedule: the tree to deliver here** | | **`193c4b3c4707`** | 0 |
| The bar patch, both cuts | same sha256. Not covered by the yes | alone `07496b197380` | 0 |
| L | Cut again: `VERDICT-IN-THE-LAST-TRY-LINE-ON-498674247-AFTER-A`, `0c0d30b329964645299c2746d837a73a5fc764692d82243bc16c1f7dd7d76ec8`. Not covered by the yes | on A `6bc4b72a2c5d` | 0 |
| C | Cut again: `VERDICT-IN-SIGHT-ON-A-LAPTOP-ON-498674247-AFTER-A`, `f93cea2584fc84fe644193ba5ae2b81714e8e713959c017c75d1b780b68c4d9d`. Not covered by the yes | on A `c819665a5c2e` | 0 |
| A, B, the bar patch and L | | `67683e159ec5` | 0 |
| B2 | Does not apply, and is not cut again: the owner chose option A | | |
| `ACTION-CENTER-PHONE-ROWS-AFTER-GROUP-4` | same sha256; waits for landing file 04, as before | | |

**The ledger's order, checked on each new cut** (the lead, 02:50): `tests/platform/switchLedger.test.mjs` passes after A, after A and L, and after A and C, on `498674247c56` and on `60a4f37aa616`, and after the second form of A on set one.

**Why, and what the new cuts change:** #925 added six entries to the ledger record `QuestionEngine.jsx.json`, beside the lines A, L and C write. Each new cut is made from main's own record with my entries put in, in key order. **Every changed line of code, test and note is the same as in the old cut,** compared file by file; only that record differs.

**After the student screens lane's set one on this main** (`LABEL-BESIDE-ITS-BOX` with both sides of #925's two lists kept, `32f8985554d1`; then `SET-ONE-STACKED` `5e4c7c4c6870`, `344495a4528b`; both trees rebuilt here, the same): its `ROW-23` writes the same record two lines above A's, so A has a second file for that order, `VERDICT-READABLE-IN-DARK-ON-498674247-AFTER-ROW-23`, sha256 `69da9a6ad96ce142fd33ff0aca7981d8ff58f672e1da76591a67e3e31923189f`. Again only that record differs. With B and the Bell Schedule, unchanged: tree `d627fc2d9c7c`, ledger 0 against set one, 23 of 23 of their own tests and `switchLedger`. That lane calls the set provisional: the label patch has still to be cut again by its own lane.

**So: mine first, `…-ON-498674247`; after set one, `…-ON-498674247-AFTER-ROW-23`. The order the lead noted (01:22): set one first, then these with A as `69da9a6ad96c`.** The runs stay on `193c4b3c4707`.

**Classic and new teacher view** (the lead's rule of 01:16; #926 put the new view on main). Checked on `193c4b3c4707` in CI's fonts, nothing asked for outside this machine:

| Patch | Classic view | New view |
| --- | --- | --- |
| `BELL-SCHEDULE-PHONE` | **Checked:** its browser check passes at all 7 settings. Each period is a card; time boxes 125 by 44 | **Checked, the same steps under Setup, Schedule: the fault was there too, and the patch mends it.** On main at 390 and 360 both tables run off the side by 232 to 292 pixels; with the patch every time is on the screen, and the keyboard's ring is whole. **One difference: at ordinary text the time boxes are 37 pixels high, not 44,** because the new view's own rule for a phone (at least 32) is stronger than the patch's. The tick boxes are 44 by 44 in both. With text at 200% they are 54 high |
| `ACTION-CENTER-PHONE-ROWS`, every cut | Checked before, on the older landing set | **Not drawn there:** the new view has its own page, To review, in its place. The patch changes nothing a teacher sees in it, and I have not looked at that page on a phone |
| A, B | Student screens only | |

![Bell Schedule on a phone at 390: the new view on main, the new view with the patch, the classic view with the patch](polish-row-167/bell-schedule-both-views.jpg)

**The full suite on the exact tree to deliver, `193c4b3c4707`, is clean** (ended 02:28 on 24 December):

| What ran | Result |
| --- | --- |
| `tests/platform` | 22,558 run, 22,556 pass, 0 fail, 2 skipped; 24 parts, each exit 0 |
| `tests/tools` | 2,031 of 2,031 |
| The 22 plain checks | each exit 0 |
| First load against main `498674247c56`, by content | sign-in 0, student home 0, teacher home 0; no file changed |
| `closedVerdictChip.mjs`, A and B | 142 of 142 |
| `bellSchedulePhone.mjs` | exit 0, all 7 settings |
| B on a phone in the real app, 390 by 844 and 360 by 740, each with and without fewer things on the screen | the verdict is on the screen in all 4 |
| Emulator suites, on `1a4a8507c236`, main `5083a3cd6aac` | **All 38 have passed.** 37 the first time; `line-graph-launch` was red once by the test's own transport, then passed 4 of 4 three times out of three, alone: twice with the patches, once on main without them. So that red was chance |
| 28 browser jobs | **all 28 pass**, none was red (02:33 to 05:12; stopped once by a two-hour limit and carried on) |

**What runs where,** by the lead's rule of 00:55:

- **The emulator suites have ended (01:44): 37 of 38 exit 0. One is red, `test:line-graph-launch:emulator`,** 2 of its 4 tests. The test itself says why: "test transport fault, not the product", a pretend device's connection died in the test's own transport during the class of 35; the second failure is its report, which found that round missing. **I did not count it as cleared on those words.** Run again alone, after the full suite, it passed 4 of 4 each time: twice with the patches, once on main alone (02:33).
- They ran where they began, on `1a4a8507c236`, main `5083a3cd6aac`. None of the four patches touches a server function, a rule or a script, and main changed nothing under `functions/` in this move.
- **Everything not yet started runs once here,** on `193c4b3c4707`: the full suite with `tests/tools`, the plain checks, the first load against `498674247c56`, the chip and bell schedule checks, B on a phone, then **28 browser jobs:** the 27 named below and the new `teacher-new-view`, whose `newTeacherViewParityJourneys` names the bell schedule. The other new checks that load a screen of mine, `calculatorKeypadJourneys` among them, are in jobs already on the list, or reach it only through the whole app.
- **The risk, in one line:** the other browser jobs that open the question screen are not run on this main with these patches; CI on the pull request has the last word.

## The main before it, `5083a3cd6aac95c48951c8bc15d2cf4bf755cd4c` (19:27 on 23 December)

**Every patch still applies, same sha256, the Action Center and bell schedule ones too; none shares a file or a ledger record with what main changed; ledger exits 0 on each and on the whole stack.** On the whole order `switchLedger` and the two platform tests main brought (`feedbackReleaseHold`, `teacherScreenClasses`) pass, 29 of 29. Trees: A `4e4f0d1fda6d`, B `4b5118ce436c`, B2 `4b8e99710f33`, C `11c918cf3666`, the bar patch `759cd86180ef`, L `3c222fc42efb`; A, B, bar, L `6eab46b1dc8d`; **the whole ruled order `494627bb618f`**; bell schedule `616d48c24ed1`, Action Center `2535d0b6333f`.

**The browser list is finished: every one of the 50 has passed on the whole ruled order, in CI's fonts, and none was ever red.** The 51st stands on `716113f5d045`.

**The 50 browser jobs, split for this main** (the lead's rulings of 19:45 and 19:48). I followed each driver's imports, and the imports of the pages it opens, to the files main changed.

- **36 stand on the main below,** tree `191d9e97daca`, and **all 36 have passed there, no red** (the last at 22:43). Their pages load none of the changed screens or the demo school. The one shared file some of them load, `classModel.mjs`, changed only inside `studentsInClass`, and only for a class marked `sharesPeriod`, which the teacher screens set.
- **14 ran once, last, on this main,** tree `494627bb618f`, 22:44 to 00:09, **and all 14 passed, no red:** `radical-server-grading`, `submit-and-finish`, `restored-draft-focus`, `step-algebra-operand`, `student-grade-journeys`, `pass3-student-journeys`, `contrast-and-targets`, `keyboard-and-names`, `pass3-student-screens-2`, `work-view-opener-cover`, the student large-text jobs (3) and focus not obscured. They open the demo school or a teacher screen, or their drivers load its files. Five of them have already passed on the main below: the first two, `contrast-and-targets`, `keyboard-and-names` and `pass3-student-screens-2`.
- CI's new command, `colleagueClassJourneys`, is in a teacher job, so it is not among these.

**The last full suite, on `494627bb618f`, done 00:44 on 24 December.** `tests/platform`: 22,522 run, 22,520 pass, 0 fail, 2 skipped (24 parts, each exit 0). `tests/tools`: 2,031 of 2,031. The 22 plain checks exit 0.

**First load, against main `5083a3cd6aac`,** by content: the whole ruled order adds nothing. Sign-in 0 bytes; student home and teacher home each 502 bytes less (74 less compressed), which is the 26. **Against the 26 alone, A, B, the bar patch and L together: 0 bytes, no file changed.**

**The emulator suites were begun here on `494627bb618f` and stopped after about three minutes, with none finished,** when the lead ruled that the tree to deliver is `b7037f41988d`. They run on `1a4a8507c236`, one at a time, each in a network with no way out.

- **The squeeze lane's tree does hold these exact patches.** Its two sheet files (`3294c5909dba…` and `c4eeaecd69c3…`), applied to my trees, give its own top trees: `191d9e97daca` becomes `1d73a31df128` on main `7ce89961f5ce`, and `494627bb618f` becomes `f65920f80845` on `5083a3cd6aac`. My trees are made from A `bdccc3150c07…`, B `185975bf8859…`, the bar patch `039301c24a2d…` and L `b51a6fc93602…`.
- Its finished emulator run is on `1d73a31df128`. The one on the newest main was not in when my suite ended, so by the lead's rule I run them myself.

## The main the browser list runs on, `7ce89961f5ce50c0ca5306495a7dc7b5bd30cfa0` (19:13 on 23 December)

**Every patch still applies, same sha256; none touches a file main changed, or its ledger record; ledger exits 0 on each and on the whole stack.** On the whole order `switchLedger` and the five step-algebra platform tests main changed pass, 97 of 97. Trees: A `d2ec9ed934be`, B `c358a7b9cba4`, B2 `0f235c5c3e67`, C `2fed95b10bb3`, the bar patch `638c810645e3`, L `0a959bcf5fe8`; A, B, bar, L `841e5656bcb4`; **the whole ruled order `191d9e97daca`**; bell schedule `60e4ec75e849`, Action Center `52fcaf02b02c`.

**50 of the 51 browser jobs run on this main,** tree `191d9e97daca`, by the lead's rulings of 19:24 and 19:28. I searched each job's drivers, their helpers and the pages they open, ignoring case, for: step algebra, step solver, multi-relation, linear intercepts, `equationWorkspacePlanner`, `stepAlgebraDriver`, Solver Race and the test servers. It followed imports widely, so it names too many jobs rather than too few.

- **40 had not finished on `716113f5d045`,** and every one is named by the search. They run once, here. `question-family-cases` had just begun there and was stopped.
- **10 that passed there run again here, last:** the student large-text jobs (3), focus not obscured and the keyboard sweeps (6). They open or answer a step-algebra question.
- **1 stands on `716113f5d045`:** `secured-tool-browser-contract`. The search finds step algebra in its drivers only as questions for tools CI does not ask it to open; CI runs it for the data modeling lab, the regression calculator and four registry tools.

**Passed here so far, 21, no red** (19:24 to 21:24, in CI's fonts): `contrast-and-targets`, `keyboard-and-names`, `capabilities`, `live-challenge-option-b`, `question-family-cases`, `pass3-test-cycle-lifecycle`, `pass3-live-challenge-shell`, `student-runtime` 1 to 4, `pass3-student-screens` 1 and 2, `pass3-secure-screens`, `radical-step-algebra` (3), `radical-workshop`, `response-formats`, `radical-server-grading`, `submit-and-finish`. My own two-hour limit then stopped the list with `restored-draft-focus` and `step-algebra-operand` unfinished; neither counts. The rest went on at 21:25, split as the section above says.

**Then 20 more passed here, no red** (21:25 to 22:43): the keyboard sweeps (6), `student`, `student-teaching`, `student-replays`, `every-question-renders`, `student-representations`, `work-view-matrix` and the Work View stage 4 jobs (8).

**Owed after them:** one platform suite and one set of emulator suites on the top of the order.

## The main before it, `716113f5d0452951832e8eec3ae37fb07db82e22` (18:02 on 23 December)

**Every patch still applies, same sha256; none touches a file main changed; ledger exits 0 on each and on the whole stack.** Main's new test, `stepAlgebraOddRootPowers`, and `switchLedger` pass on the whole order, 22 of 22. Trees: A `00ba2e916a2f`, B `26ad6bf1d4fe`, B2 `2a5c3635f8d4`, C `32f32d1c8171`, the bar patch `3b888e20d3fa`, L `3a2bed77e107`; A, B, bar, L `760bb44c12be`; **the whole ruled order `74b60151db11`**; bell schedule `af75bd68ae54`, Action Center `e71131704a67`.

**Planned for this main, all 51; 11 ran here before the rest moved to the newer one.** tree `74b60151db11`, by the lead's ruling of 18:25. Two built files differ from the main before: `stepAlgebraEquationVerdict` and `editorPreflightWorker`.

- **31 that had not finished run once, here:** the 10 Work View jobs, the 6 keyboard sweeps, the 3 student large-text jobs, focus not obscured, `radical-workshop`, `response-formats`, `student-teaching`, `student-grade-journeys`, `pass3-student-journeys`, `student`, `every-question-renders`, `student-representations`, `question-family-cases`, `capabilities` and `secured-tool-browser-contract`.
- **16 that had passed run again here,** because their drivers mark a step or open the step solver, the systems workspace, the Representation Bridge or a worked example: `radical-step-algebra` (3), `radical-server-grading`, `step-algebra-operand`, `student-replays`, the keyboard and names job, `student-runtime` 1 to 4, `pass3-student-screens` 1 and 2, `contrast-and-targets`, `live-challenge-option-b` and `pass3-live-challenge-shell`. Where I could not tell, I run it.
- **The other 4 run again too, last:** `pass3-secure-screens`, whose driver makes moves in Step Algebra inside a secure test (the lead, 18:29; **I had written that it does not, which was wrong**), and `submit-and-finish`, `restored-draft-focus` and `pass3-test-cycle-lifecycle`, about eight minutes together, so that nothing rests on my reading of a driver.

## The main before it, `6cfea1a5890eb515ea1d28558202664943730452` (17:09 on 23 December)

**Every patch still applies, same sha256; none touches a file main changed; ledger exits 0 on each and on the whole stack.** The three platform tests main changed (`singleClassGuard`, `studentWorkAnywhere`, `testCycleSecureWorkflowWiring`) and `switchLedger` pass on the whole order, 43 of 43. Trees: A `7b5ba45b6a1f`, B `01a19ba15db8`, the bar patch `f0e3e48120a9`, L `d9f3e839efde`; A, B, bar, L `cff378564f22`; **the whole ruled order `715d8ecfe52f`**; bell schedule `187bb634cb8d`, Action Center `b9a14e2f01ad`. No browser job of ours needs this main: none deletes a lesson.

**The list of browser jobs is whole:** the 82 are what the rig names with no filter, 51 run here and 31 cited.

**Not run by this lane:** CI's emulator suites in `full-platform-suite.yml` (about 40: rules, districts, deletion, Test Cycle, Live Challenge launch). A, B, the bar patch and L change no server function, rule or script. CI runs them when the landing is made.

## The main before it, `c31cb695c453567423cecdfc0fd260ceb12fc8c8` (16:32 on 23 December)

**Every patch here still applies as it is, same sha256, and none touches a file that main changed.** `npm run ledger:switches` exits 0 on each and on both whole stacks; `switchLedger.test.mjs` passes, 14 of 14.

| On that main | Tree |
| --- | --- |
| A; B; B2 | `85bfdca7df71`; `a246549999fa`; `5bc489da0afa` |
| C; L; the bar patch | `b4e866503fe3`; `b97ffac1ee4e`; `25ba8095a545` |
| A, B, the bar patch, L, without the 26 | `12cd2aa2ca1d` |
| The 26 (`65a9933c70c3`); and A; and B; and the bar patch | `b404ade08991`; `6245512d94f8`; `aae83f9dfef0`; `7e9419baec97` |
| **The whole ruled order** | `ff999f3812c1` |
| Bell schedule; Action Center `-ON-MAIN` | `328a57bca8f7`; `c7ec3a265da8` |

**The browser list goes on where it is,** on `20d09d1732c8`, by the lead's rule. **18 of the 51 run on this main,** tree `ff999f3812c1`, by the lead's ruling of 16:52, and 16 of them only here (16:50): they had not run on the tree before. `student-runtime` and the keyboard and names job run on both. The ruling: a job runs again if its test server runs code that changed, or its pages read a lesson or a Path question that changed. No built file of ours differs for any of them. Picked by reading each driver and its page, not by a run:

| Runs on this main | Why |
| --- | --- |
| `radical-server-grading`, `submit-and-finish`, `restored-draft-focus`, `step-algebra-operand`, `student-grade-journeys`, `pass3-student-journeys` | The demo school's stand-in server runs the changed marking code |
| `live-challenge-option-b`, `pass3-test-cycle-lifecycle`, `pass3-live-challenge-shell` | They run the real server functions, `gradingFunctions.js` among them, and play questions from the Path bank |
| `student-runtime`, `pass3-student-screens-2`, `radical-step-algebra` (3), `student-teaching`, `student-replays` | Their pages read lesson files that changed |
| `contrast-and-targets`, the keyboard and names job | They open Administration's Path coverage screen, which holds the one built file that differs. **I first wrote that none of my jobs opens it; that was wrong** |

**The other 33 run or stand on the tree before.** The keyboard and names job passed there first; that pass stays, with its label, and it runs again here (the lead, 16:56). Checked where it was close: the student large-text jobs and focus not obscured take one Path question, and it is the same one, unchanged; the pages `closedVerdictChip.mjs` and `closedQuestionEnter.mjs` open use a question written in the page itself. **My two checks that are in no workflow,** `closedVerdictInSight.mjs` and `closedLineClearOfBar.mjs`, submit in the demo school, so they run again too. The tools tests, plain checks, nearby tests and first load on this main wait for the list to end, so that nothing loads the machine beside it.

## The main before it, `dc8f618d28a3abd9c4eacbcfd8cffc52409ca311` (15:09 on 23 December)

**Every patch here still applies as it is, with the same sha256.** None touches a file that main changed. `npm run ledger:switches` exits 0 on each.

| Patches, on that main | Tree |
| --- | --- |
| A | `6d5f80121282` |
| B | `640a097677a6` |
| B2 | `eff21939152a` |
| C | `cbf849264c48` |
| L | `b71ca400d5df` |
| The bar patch | `fc063006802d` |
| A, B | `84d0cf7d4ff8` |
| B, the bar patch (`-AFTER-B`) | `77516158c1c2` |
| A, B, the bar patch, L (`-AFTER-A`) | `e2182ebb9d15` |
| Bell schedule | `d301cdb1caf3` |
| Action Center, `-ON-MAIN` | `85526ced6271` |

**On the student screens lane's new cut of the 26** (`ALL-26-STACKED` `65a9933c70c3`, tree `a9f7a54f7263`; the cut before it, `a44690d43dc5`, is withdrawn), in the ruled order. **None of my cuts for after the 26 had to change:** same sha256, ledger 0 at each step, `switchLedger` and `listenerLifecycleGuard` pass, 23 of 23.

| After each step | Tree |
| --- | --- |
| The 26, A | `2aa9aac2d580` |
| and B | `a3fc6f0a0f3b` |
| and the bar patch | `18494568e1eb` |
| and L | `20d09d1732c8` |

**The 51 browser jobs run once, on the whole ruled order** (the 26, A, B, the bar patch, L; tree `20d09d1732c8`), by the lead's ruling of 15:29, which replaces the one of 15:27 to run them without the 26. Rig `0464cf0ad`, two at a time. The last cut of the 26 came before any job had started, so they run on it from the first job and nothing has to run twice.

**Finished on that same tree, `20d09d1732c8`:** the whole of `tests/platform`, 22,361 run, 22,359 pass, 0 fail, 2 skipped (24 parts, each exit 0). `tests/tools` 2,031 of 2,031. The 22 plain checks exit 0. First load, against the 26 alone: 0 bytes, no file changed. **The browser jobs are running.**

**Finished on the main before it, `0d0883f236ff`: the whole ruled order** (the 26, A, B, the bar patch, L; tree `8d23f7e31d43`). Platform suite 22,323 run, 22,321 pass, 0 fail, 2 skipped. `tests/tools` 2,031 of 2,031. The 22 plain checks exit 0. Bar check 12 of 12. First load of the bar patch 0 bytes, no file changed.

## Which browser results count: run again in CI's fonts, 14:14 to 14:41 on 23 December

These containers draw `system-ui` in Inter; CI draws it in DejaVu Sans, which is wider. By the lead's ruling a layout result drawn in Inter is not counted. **Run again in CI's fonts, no patch went red and no standing changed.** Shared rig at `933dde7ac`, `tests/browser/support/ciFonts.conf`. The numbers in this table replace the older ones further down.

| Check, in CI's fonts | Without the patch | With it |
| --- | --- | --- |
| `closedVerdictChip.mjs`, A and B on the 26 (tree `262bfe43162e`) | Main `0d0883f236ff`: 24 of 142 red | 142 of 142 pass |
| `closedVerdictChip.mjs`, B2 on main `2e9ff54b9` | 6 red | 110 of 110 pass |
| `closedVerdictInSight.mjs --laptop=line`, L's fourth cut on `474dd9eef5ed` | Main `0d0883f236ff`: 106 of 140 red | 140 of 140 pass |
| `closedVerdictInSight.mjs --laptop=stop`, C on `2e9ff54b9` | Main `0d0883f236ff`: 9 of 16 red | 16 of 16 pass |
| `closedLineClearOfBar.mjs`, the bar patch on `0d0883f236ff` | 5 of 12 red; at 1366 by 633 the line is at 506 to 533 and the bar starts at 514, as before | 12 of 12 pass, twice |
| `resizeLoopJourneys.mjs`, the bar patch | Not run again | Passes |
| **The whole ruled order** (the 26, A, B, the bar patch, L; tree `d721305ac882`): laptop and phone verdict check, and the bar check | | 148 of 148 and 12 of 12 pass, with the first cut of the bar patch |
| `actionCenterPhoneRows.mjs`, all 10 settings | Red on the landing set without the patch | Passes on the old landing set |
| `bellSchedulePhone.mjs`, all 7 settings | Red on the landing set without the patch | Passes on the old landing set |
| `actionCenterReopenJourneys.mjs`, with part R4, at 390 and 1440 | Not run again | Passes on the old landing set |

**The laptop table, counted again:** the verdict word is on the screen in 6 of 16 on main (7 in a second run; Work View comes to rest at one of two places), 16 with C, 16 with L. "The worked solution is below" is on the screen in 13 of 16 on main (was 12 in Inter), 3 with C, 13 with L.

**Still not counted, because not run again in CI's fonts:** the Action Center and bell schedule box comparisons at 768, 1024 and 1366; how often main rests 36 pixels too low by itself (4 of 21); and every size in the Polish notes.

**Stands, drawn in Inter:** the colour contrast (8.89 to 1, was 1.34). **Not affected, no browser:** platform tests, tools tests, plain checks, ledger, first load. **The 51 browser jobs:** none had run; they run on the new rig.

**Pictures taken again in CI's fonts:** both Action Center ones, the bell schedule, `verdict-b-or-b2`, `verdict-laptop`, `laptop-three-choices`, `laptop-third-option-all` and `last-try-line`. The Action Center ones now also show the lesson's name in a row, from landing file 04. **Still in Inter:** the four pictures under the Polish notes and "other screens".

**What the page itself uses,** read from Chromium on a student's question: "Segoe UI", then sans-serif, on the assignment screen. Without CI's font file that was drawn in Inter, and with it in Liberation Sans, which is what CI draws and is narrower. `system-ui` text went from Inter to DejaVu Sans, which is wider. Of about 2,420 letters there, 712 were Inter. **I first wrote here that "Segoe UI" text was never in Inter; that was wrong.**

**Nothing was changed or held because of a red seen only in Inter:** every fault these patches cure is red again in CI's fonts, the last-try line under the bar and the cut-off keyboard ring among them.

**The formulas' fonts were right.** My test folders share one `node_modules` through a link, which the lead asked every lane to check at 14:58. All my servers, and the rig's, are set to serve files from outside the folder. Asked in the browser on the three kinds of server these results came from: every formula font answered 200, none was refused, and KaTeX's own faces were loaded. So nothing here waits for that.

**Fixed-width text:** the bell schedule's time boxes are drawn by the browser in a fixed-width font, and which one CI uses is not known. The patch does not change that font, but its cards are laid out round those boxes. At 360 each time box has a row of its own, so a wider font has room there; at 390 two stand side by side.

## What a teacher sees change, on a screen narrower than 768 only

- **Action Center:** each row is a card. Its words wrap, and its buttons are as wide as the card and at least 44px high.
- **Class & Bell Schedule, both bell-time tables:** each period is a card, with its box and its start and end times on the screen, at least 44px to touch.
- **Words:** no new ones. Today's headings stand on each card.
- **For the owner to know:** a card is taller than a row. The audit measured 34 rows at 390 as about four more screens to scroll.

![Action Center at 390](polish-row-167/action-center-390.jpg)

![Action Center at 360](polish-row-167/action-center-360.jpg)

![Bell schedule: main at 360, then with the patch at 360, 390 and 390 dark](polish-row-167/bell-schedule.jpg)

## What ran

| Check | Action Center, both cuts | Bell schedule |
| --- | --- | --- |
| Browser check without the patch | Red at every phone size | Red at every phone size |
| Browser check with it: 390 and 360, light, 390 dark, both with text at 200%, then 768 and 1366 | Passes | Passes |
| The same at 480, 600 and 700 | Passes | Not run |
| `actionCenterReopenJourneys.mjs` with its new part R4, at 390 and 1440 | Passes; R4 is red without the patch | Not touched |
| Layout boxes and colours at 768, 1024 and 1366, text at 100% and 200% | The same: 382 boxes, light and dark (plain main: light) | The same: 138 boxes, light and dark; the time boxes were left out |
| Its new platform test, and planted faults | Passes. Of 16 faults the browser check catches 14; the other 2 left the date whole, so there was nothing to catch | Passes. All 7 faults caught, the cut-off keyboard ring among them |
| Switch ledger against its parent | Exit 0 | Exit 0 |
| Build, first-load check | Exit 0 | Exit 0 |
| First load by content, names held still | 0 bytes on sign-in, Student home and Teacher home; no file changed | The same |
| Lint | Exit 0, whole repository, on the first cut; the changed files again after | The changed files: no error |
| Full platform suite, on all eight landing files with both on top (main `2e9ff54b9`, tree `9408bf36a180da8c499287578e6a94f617a6b245`), finished 07:24 UTC, 23 December | **22,263 run, 22,261 pass, 0 fail, 2 skipped**, in 24 parts, each exit 0, counts added up. The two skipped are the Teams grade tests the teacher data lane also reports | The same run |

The layout, build and first-load checks ran on main `e9327740c`; since then main changed no file these patches touch, and the Action Center re-cut changed only browser tests.

**On the whole landing set with both patches on top** (tree `8e6c7277`): all three browser checks pass, and the Action Center check is red on the set without them. 402 boxes at 768 and 1366 are the same, light and dark. 0 bytes on the first load, by content. Ledger, build, first-load check and lint exit 0. The lesson's name is in that set and is whole on a phone.

**The last re-cut changed one line of one browser check,** `actionCenterPhoneRows.mjs`: it finds the button named "Open Grade Transfer" or "Open Grade Export". The demo evidence lane's `ACTION-CENTER-GRADE-EXPORT-NAME` (`a90a614c`) renames it. The check passes at all ten sizes with either name; the older line is red with the rename. That patch's ledger record needs a re-cut to go on after these. The Action Center checks above ran on trees that differ from the delivered ones by that line only.

- **The rows** are every kind the page can show: 12 titles over the 8 action types, open, and 3 completed. All invented.
- **CI** runs the reopen journey already, so R4 is covered there. The two new drivers, `actionCenterPhoneRows.mjs` and `bellSchedulePhone.mjs`, are in no workflow.
- **Ledger against main, the four Action Center patches together:** exit 1, because patches on the same lines join into new hunks. The three without this one also exit 1. Whoever joins them boxes those once.
- **`ACTION-CENTER-STILL-CHECKING` after the first patch:** its product change applies; its ledger record does not, and needs a re-cut by its lane. `ACTION-CENTER-WORDS` also needs one.
- **`BELL-SCHEDULE-PHONE`** changes `ClassScheduleSettings.jsx`. No open pull request and no lane's patch file I could find changes it.

**Limits:** Chromium only; no real iPhone and no Safari, whose time boxes are drawn differently: **the bell schedule is to be seen on a real iPhone.** The three lists above the Action Center's rows are still under 44px high.

## Verdicts received

| Patch | Verdict | What was done |
| --- | --- | --- |
| Action Center, first cuts `a65e7964` and `ab7a3fc6` | Take with changes, tests only (`claude/lane-ll-audit-row-167` at `98e37026`): two browser checks did not wait for the discipline rows | They now wait for a row of each source. With that answer 2.5 seconds late, the old cut is red and the new one passes. 480, 600 and 700 added. The driver's "passed" list was also wrong when settings ran side by side; its exit code was right |
| Action Center, second cuts `a801cfef` and `153c5979` | Take (`f4db12bd4`) | One test line changed since, on the lead's ruling |
| `ACTION-CENTER-PHONE-ROWS-AFTER-GROUP-4` `c74ca738`, and the alternatives `4c3b6ddd` and `44feab18` | **Take** (`d1f61e389`) | The first is the one to land. The same phone rules, on landing file 04's lines |
| `BELL-SCHEDULE-PHONE`, first cut `bb009332` | Take with changes (`f4db12bd4`): the keyboard ring round the time boxes was cut off, and no test saw it | The audit's cure is in, for the time boxes on a phone only; the shared rule at `src/index.css:298` is not touched. The browser check now Tabs through all 48 boxes and asks for a whole ring; with the cure out it is red, and so is the platform test |
| `BELL-SCHEDULE-PHONE`, the re-cut `8c5e8caa` | **Take** (`d1f61e389`), nothing left to change | |
| `VERDICT-READABLE-IN-DARK` `fdacc968` | **Take** (student polish audit, `5fc9337d0`), on the owner's yes and the full suite | |
| **A, the cut for main `498674247c56`, `2f34fc6f6ddb`** | **The same patch as `2c66b6dc`: the TAKE carries over** (student polish audit, 01:15 on 24 December). Every added and removed line is the same. It gets the same trees, `ec5ec817755a` and, with B and the Bell Schedule, `193c4b3c4707`, ledger 0; first load 0 by content; the three patches' own tests 9 of 9 | **The audit's own runs on `193c4b3c4707` ended with no red (01:39):** 498 nearby platform files, 4,909 of 4,909; in the browser `closedVerdictChip` 142, `bellSchedulePhone` at all seven settings, submit and finish 51, main's new calculator keypad check 96, `feedbackTeaches` 154. Ready waits for the full suite on `193c4b3c4707`. The Bell Schedule's own TAKE is the row 167 audit's, for this exact file. L `0c0d30b3` and C `f93cea25` are line for line what it read before. `69da9a6ad96c`, A for after set one: **the TAKE carries over to it too** (01:20), with the same tree `d627fc2d9c7c`, ledger 0. It also tried the other order: if this lane's patches land first, set one clashes in `QuestionEngine.jsx.json`, the ledger record only |
| `VERDICT-IN-SIGHT-ON-A-PHONE`, first cut `003ec383` | Take with change (`5fc9337d0`): a touch on a solution opened again threw the page up to the verdict | The audit's line is in, and the browser check now opens a closed question again and touches it, first and second time |
| C `8f40878b` | Reads right; checks owed (student polish audit) | The three cuts above were made for its point about the shared record. It also saw Work View at 1366 by 768 come to rest at one of two places 112 pixels apart, on main and on C alike |
| B, the re-cut `185975bf`, and B2 `a6887fdc` | **Take**, one or the other (`6692c9fcf`), on the owner's yes and the full suite. The audit would choose B | With B2 and text at 200% on a phone, the word takes a second line and the work loses 52 pixels |
| L, the fourth cut `6d5d8b83`, and in the landing order `b51a6fc9` and `fbeff6a7` | **Take**, on the owner's yes. Its 4,511 nearby platform tests pass and eight planted faults are red. Its browser runs (35 of 35, phones 4 of 4) came before the font ruling, and it ran them again in CI's fonts: 35 of 35 at each laptop size, 4 of 4 on each phone with B | The full suite is in: with A and B on `474dd9eef5ed`, 22,275 run, 22,273 pass, 0 fail, 2 skipped; tools 2,031 of 2,031; 22 plain checks exit 0 |
| The bar patch, first cut `c926761f` and `8c7cb372` | **Take with change,** on the owner's yes: `listenerLifecycleGuard.test.mjs` went red, because it takes a function named `watch…` for a subscription that must be released. 4,766 of 4,767 nearby platform tests pass, that one red; its ten planted faults are red; first load 0 | **Cut again:** the function is named `keepActionBarHeight`. Nothing else changed but the ledger's records of those lines. That guard, its own test and the ledger test pass, 28 of 28, on the whole order. The first cut is withdrawn |

## A question that closes on a miss: cut, NOT delivered yet

**HELD, each on its own yes. Base main `0d0883f236ff` (23 December).** Main moved five times today, and the last four changed nothing near these patches: every one goes on this main as it is. They change files under `src/` and `tests/` only: no server function, no rules, and none of `App.jsx`, `lazyScreens.js` or `vite.config.js`. **Still running:** see "What is still running".

### Which files to land: two orders, for the integrator

**Ruled by the lanes lead: the student screens lane's 26 patches land first.** Two of them, `ROW-23-ONE-CONTINUE` and `FOCUS-ON-ONE-BOX`, write the ledger record that A and L write.

| Order | Files, with plain `git am` after the first | Tree on main |
| --- | --- | --- |
| **The 26 first (ruled)** | `ALL-26-STACKED` (`e388b4fbfbe0`, from the student screens lane, with `git apply --index`) | `835fc339357f8f14f3e1b48e5e4bcdbfa1c94d62` |
| then A | `VERDICT-READABLE-IN-DARK-AFTER-STUDENT-26` | `9656ccbba07cd111ca6684d1c45d14d8a01c1f3a` |
| then B | `VERDICT-IN-SIGHT-ON-A-PHONE`, the same file either way | `262bfe43162e0c8b7853c69d6a15ccc31269da55` |
| then L, if the owner chooses it | `VERDICT-IN-THE-LAST-TRY-LINE-AFTER-STUDENT-26-AND-A`, or without A `VERDICT-IN-THE-LAST-TRY-LINE-AFTER-STUDENT-26` | `0fdccea3363f3fb77b8e6da286d7acd4b4c1e804` |
| **Only if the 26 are not taken** | `VERDICT-READABLE-IN-DARK`, `VERDICT-IN-SIGHT-ON-A-PHONE`, then `VERDICT-IN-THE-LAST-TRY-LINE-AFTER-A` | A, B `424260c41347b951589df1a4be39a77f1a3efe5d`; A, B, L `d0c5bbcc57b551d847905caa094e0e226fc969ac` |

| Cut for after the 26 | sha256 |
| --- | --- |
| `VERDICT-READABLE-IN-DARK-AFTER-STUDENT-26` (A) | `bdccc3150c07b2701a5474ddcedc9f63b04db1d2629da12aa42af944d0a85377` |
| `VERDICT-IN-THE-LAST-TRY-LINE-AFTER-STUDENT-26` (L, without A) | `fbeff6a79a34f072bc5ca784978a06a2c7d50f9e79c4772c5215f05ef552e4b5` |
| `VERDICT-IN-THE-LAST-TRY-LINE-AFTER-STUDENT-26-AND-A` (L) | `b51a6fc93602f6e93cdcd8cabd97d9f8e76e7c6987aecb0e1d26b4176803dc06` |

Each differs from its plain cut in that ledger record only, confirmed by the student polish audit, which rebuilt the trees. B2 and C have no cut for after the 26: they write the same record, and I make one if the owner chooses either.

### The cuts for plain main: only if the 26 are not taken

| | Patch file in `slice-patches/` | sha256 | Tree on main |
| --- | --- | --- | --- |
| A | `VERDICT-READABLE-IN-DARK` | `2c66b6dcf519c388a022d9ec6beac16b3eefea4523c7e77cd43fb9275d74475f` | `6ab4143ec051ab18e63aed28dd47a5c392650570` |
| B | `VERDICT-IN-SIGHT-ON-A-PHONE`, the re-cut | `185975bf8859f507db1720bf8a6db9e20f1dc683e265a6485d605c1d0bdf2655` | `5dffde4def9ec3a56b0f9a21d490a7fc3a938ac1` |
| B2 | `VERDICT-IN-THE-STRIP` | `fb2c67c47a08ba2190e31359ebe2003510460d18ea4cb8351e2550a0aa34be08` | `33123c56bad2744888b70eba7fdd0f87f0b04611` |
| C | `VERDICT-IN-SIGHT-ON-A-LAPTOP` | `a84751ecc688457669efd1ed4fa8030a4e78e9d220d584d10c4c56af93f459a6` | `30428299e163b9fdd0354be828b131c65f15b3f5` |
| L | `VERDICT-IN-THE-LAST-TRY-LINE` | `6d5d8b834fe74a92e37a304360484e63d608d847d6b1112e5a0a2844aa875978` | `1b982e6e0848c4c6aa0f6302b68695bc99d8d34f` |

**B or B2, never both. C or L, never both.** A stands with any of them.

**L is a re-cut, and is NOT checked yet.** Its first cut, `56cf69a7` and `7d769231`, is withdrawn: the full suite turned `attemptFeedbackAnnounced.test.mjs` red (22,230 run, 22,227 pass, 1 fail, 2 skipped). I had put the verdict beside the outcome words, and that test holds that they are written once. The verdict is now part of those words, the test is as it was, and it passes. A second cut, `2850392c` and `336dd814`, is withdrawn too: the audit found that the two words had no Spanish, which a test on main is meant to keep. They now have it, and that test calls for them. The third cut, `04c2578a` and `8a4c5754`, passed the full suite on `5e709c6d2` with A and B (22,230 run, 22,228 pass, 0 fail, 2 skipped, 24 parts, each exit 0), and is withdrawn because it clashed in product code with the student screens lane's `FOCUS-ON-ONE-BOX`. This fourth cut joins the word to the sentence one line higher, and does not. It also says nothing if a teacher gives an extra try. Its full suite and real-app check are running.

 Withdrawn: the first cut of B, `003ec383`, and the cuts for the older main `2e9ff54b9`: A `fdacc968`, B2 `a6887fdc`, C `8f40878b`, and the three order cuts `30ae07fb`, `da4c9a8a` and `eb01091a`.

### Which cut to use

**A, B2, C and L all write the ledger record `docs/plans/switch-ledger/src/QuestionEngine.jsx.json` at the same lines, so the plain cuts above do not go on after each other, in either order.** The product code does not clash. These cuts differ from the plain ones in that record only:

| Patch file | Goes on after | sha256 |
| --- | --- | --- |
| `VERDICT-IN-SIGHT-ON-A-LAPTOP-AFTER-A` (C) | A, with or without B | `94e9106a6075bef32719a57cc80989e4cd9f092fce12d8770f23266c299f9f9d` |
| `VERDICT-IN-THE-LAST-TRY-LINE-AFTER-A` (L) | A, with or without B | `55e13c42375ef3b7d7f5cd4418081ef3c475b422231175057587e9f7324562da` |
| `VERDICT-IN-THE-STRIP-AFTER-A` (B2) | A | `8bbdaec448a9472b2efe55d4c8a09ea50cb88c8cc4e8ed5f8751178f607c8703` |
| `VERDICT-IN-SIGHT-ON-A-LAPTOP-AFTER-A-AND-B2` (C) | A, then B2 | `b373bc9cbab9b4cd291fc093989b413049a8d16ac5d2935aa2797b41285c7951` |

| Order, with plain `git am` on main | Tree |
| --- | --- |
| A, B (or B, A) | `424260c41347b951589df1a4be39a77f1a3efe5d` |
| A, B, C (or A, C, B) | `0507174fa94713a2a00d33586c0d30c2110d198a` |
| A, B, L (or A, L, B) | `d0c5bbcc57b551d847905caa094e0e226fc969ac` |
| A, B2 | `3b5ada898e4fb93f5e1ca046713a4d327cde929b` |
| A, B2, C | `3f84195389e087368dbceb692a0baa446290200e` |

There is no cut of L for after A and B2: it clashes there in that record only, and I cut one if B2 is chosen. `tests/platform/switchLedger.test.mjs` passes, 14 of 14, on each patch alone and in these orders (A, B, B2, C, L and the stacks), on this main or on `c9734b4b6`.

**What ran on `c9734b4b6` with A and B** (tree `87cb8acb10c4`), finished 11:23 UTC: `tests/platform` 22,224 run, 22,222 pass, 0 fail, 2 skipped, in 24 parts, each exit 0; `tests/tools` 2,029 of 2,029; the other 21 commands of CI's `audits-and-builds` and `switch-ledger` jobs, each exit 0. The emulator suites were not run: A and B touch no server function and no rules.

**`npm run ledger:switches` on every patch and every order on this page, on `0d0883f236ff`:** exit 0.

**Done on `5e709c6d2` with A and B:** `tests/tools` 2,031 of 2,031, the other 21 plain commands each exit 0, and `switchLedger.test.mjs`.

**On `474dd9eef5ed` with A and B:** `tests/tools` 2,031 of 2,031 and the other 21 plain commands, each exit 0.

**What is still running** is at the top, under the newest main.

**Browser jobs: which run here, and which are cited.** The planner names 82 for the tree that would land: main `0d0883f236ff`, the 26, A and B, tree `262bfe43162e0c8b7853c69d6a15ccc31269da55`. The bar patch gets the jobs near it after its audit, and L after that. The student screens lane runs all 82 on its 26 alone (`ALL-26-STACKED` `e388b4fbfbe0`, tree `835fc339357f`). By the lead's ruling this lane runs only the jobs that load a file these patches change, and cites that lane for the rest, each job only once that lane has sent its result.

- **Built files that differ between the two trees:** 3 of 740, `QuestionEngine`, `ToolShell` and `SupportedText`, and the build's list of files.
- **Of the 82 jobs,** by following the imports of the pages each names: 62 name a page that directly imports a changed source file, 17 can reach one only through the whole app, on demand, and 3 none. This counts every page a check mentions, so 62 is the most it can be.
- **Run here first, nearest first, 40 jobs:** the keyboard and names job (it holds `closedVerdictChip.mjs`), the 12 student runtime jobs, submit and finish, question families, the student journeys, the 10 Work View jobs, the student large-text jobs, contrast and target size, and focus not obscured. **None has run yet.**
- **The other 42, by the lead's ruling:** 28 directly import a changed file, 11 reach one only on demand and 3 not at all (I first told the lead "about 29 and 13"). The 14 are cited from the student screens lane. The 28 were read, below: **11 join the run here, which makes 51; 17 are cited, which makes 31.** Nothing is cited as passed until that lane has sent the result. It is running all 82 again in CI's fonts, so nothing it sent before 14:14 is cited.

**Cited so far, 4 of 31,** passed on the student screens lane's last cut of the 26 alone (tree `2e756e409ab7` on `6cfea1a5890e`, rig `8893149f8`, CI's fonts; its message of 18:18, and earlier on `a9f7a54f7263`): `pass3-test-cycle-rich-tools`, `pass3-graph-feature-rush`, `pass3-graph-the-line`, `pass3-systems-rush-screens`. No red there so far.

**Passed on `74b60151db11` (main `716113f5d045`), 11 of 51, no red (19:20):** the student large-text jobs (3), focus not obscured, the keyboard sweeps (6) and `secured-tool-browser-contract`. All but the last measure the bottom bar, and the audit asked for them with the bar patch on.

**Passed before the move to `716113f5d045`, 20 of 51, no red (18:20):**

- On `20d09d1732c8`: the keyboard and names job, which holds `closedVerdictChip.mjs`; `student-runtime` 1 to 4; `pass3-student-screens`; `pass3-secure-screens`.
- On `ff999f3812c1`: the keyboard and names job and `student-runtime` again; `contrast-and-targets`; `pass3-test-cycle-lifecycle`; `live-challenge-option-b`; `pass3-live-challenge-shell`; `radical-step-algebra` (3); `pass3-student-screens-2`; `radical-server-grading`; `submit-and-finish`; `restored-draft-focus`; `step-algebra-operand`; `student-replays`.

**Emulator suites:** the squeeze lane runs them on the top of the order, by the lead's ruling of 17:25. They are cited here once it reports.

The three questions, asked of each of the 28: does any step (1) close a question so a verdict is drawn, (2) reach a last try, (3) open a question on a phone or upright tablet and close it, or measure the laptop's bottom bar? Read from the drivers, not from a run. The student-polish audit read the drivers of the 17 cited rows too and moved none. Where I could not rule it out I wrote yes.

| Job | Any yes? | What its checks do |
| --- | --- | --- |
| keyboard-sweep, chromebook 1, 2 and 3 | **Yes: run** | Answers every tool with keys inside the assignment screen and presses every Submit, so a question can close; walks past the bottom bar |
| keyboard-sweep, phone 1, 2 and 3 | **Yes: run** | The same at 390 by 844 with touch |
| interactive capabilities, `capabilities` | **Yes: run** | The 3 by 3 systems check submits a finished answer and waits for "Correct" |
| live-challenge-option-b, `browser` | **Yes: run** | A pupil at 390 by 844 answers rounds in the real question screen, and each round closes |
| secured-tool-browser-contract | **Yes: run** | Submits right answers, one of them at 390 by 844, and measures the page after the question has closed |
| pass3-test-cycle-lifecycle | **Yes: run** | Corrections are answered wrong, then right, with verdicts shown |
| pass3-live-challenge-shell | **Yes: run** | A Solver Race on two phones waits for the verdict of a real Submit |
| accessibility-ratchet | No: cite | Opens questions, a test and a live round, and reads them unanswered; its own keyboard page holds no question |
| accessibility-contrast-dark | No: cite | The same scenes in the dark theme; no question is answered, so the verdict A recolours is never drawn |
| teacher-large-text 1, 2 and 3 | No: cite | Teacher screens only; the text and target-size checks, no Submit |
| math-tools-lab, lab-contrast and lab-contrast-dark | No: cite | Each tool is opened fresh in the teacher's lab, and enlarged; no Submit |
| new-teacher-view | No: cite | The new teacher view's own screens; no question answered |
| browser-readability | No: cite | Tools opened fresh and drawn on, then app screens in light and dark; no Submit |
| forced-colours, desktop and phone | No: cite | The same unanswered scenes, and drawings, under forced colours |
| forced-colours-lab, desktop and phone | No: cite | The lab's tools opened fresh |
| pass3-test-cycle-rich-tools | No: cite | A secure test at three sizes. It is handed in from the review page and goes to "Test submitted"; no closed question and no verdict is ever drawn |
| pass3-graph-feature-rush and pass3-graph-the-line | No: cite | The games' own full-screen rounds, not the question screen A and B change |

 Main's own CI run on `c9734b4b6` (51305968648) passed: 101 jobs, 0 failed, 3 nightly ones skipped. It is the only green main to cite: the runs on the later ones had not finished at 13:16.

**Not L's fault, and being cured by a patch of its own:** at 1366 by 633, after a table, the page now and then rests 36 pixels too low and the bottom bar covers the last-try line. The page scrolls before the bar's new height, `--mm-action-bar-height`, is published. Taking turns on two identical servers: main 2 of 12, L 1 of 12. The audit saw main 2 of 9, L 0 of 8. On main it hides "That was your last try".

**Everything below, unless it says otherwise, ran on the older main `2e9ff54b9`,** and the trees named there are on it.

### The bottom bar over "That was your last try": a patch of its own

**HELD.** The lead ordered it apart from L. It is needed with L or without it: on main the bar covers "That was your last try".

| Patch file | Goes on | sha256 | Tree |
| --- | --- | --- | --- |
| `BAR-CLEAR-OF-THE-LAST-TRY-LINE` | main `0d0883f236ff`, or the 26, or A | `e8004ab9cb40c7c67995f328c12e935496488379d559ee67764600d0795fcbb5` | on main `61d4eb702c922599d77851a8c85488cfe43f9cc5` |
| `BAR-CLEAR-OF-THE-LAST-TRY-LINE-AFTER-B` | after B, on any of those; L goes on before or after it | `039301c24a2dea9e5f5e3a0bb9b8cfd328d9935a4cd2f2aea30f4b87fe7a3686` | on main with B `41f224d0470f2a3973b979566b7c0912b7fc0993` |

- **What a student sees change:** on a short laptop screen the line is never under the bar. No words, no colours.
- **How:** the bar's height is read again when what it holds changes, before the page is scrolled. A new file, `src/platform/layout/actionBarContents.js`, called from `MobileViewportContainer.jsx`. In `stickyHeightRef.js` it would have cost 78 bytes on the first load, so it is not there.
- **Where it meets others:** B (line 310) and the question frame lane's `05-A` (near 510) change `MobileViewportContainer.jsx` too. No line is shared; all three write its ledger record.

| Check | Result |
| --- | --- |
| `tests/browser/teacherWorkflow/closedLineClearOfBar.mjs`, new, in the real app at 1024 by 768, 1366 by 768, 1366 by 633 and 820 by 1180. It holds the bar's own height report back, so it does not depend on luck | Main: 5 of 12 red in every run. At each size the page is scrolled for a bar of 67 pixels that is 119 high; at 1366 by 633 the line rests at 506 and the bar starts at 514. With the patch: 12 of 12, twice, and the line rests at 469 |
| New platform test | 5 pass; 8 of 8 planted faults red |
| Platform tests that name the bars or the question screen | 348 pass |
| `resizeLoopJourneys.mjs`, which CI runs | Passes on main and with the patch |
| Ledger, `switchLedger.test.mjs`, first load | Exit 0; exit 0; 0 bytes |

**Browser jobs it gets after the audit's verdict:** at least the ones that measure the bottom bar, named by the audit: the six keyboard sweeps, focus not obscured and the student large-text jobs, on tree `d80a44ee35f8` (the 26, A, B and this).

**How often its watcher wakes,** measured by the audit: once as a question opens, 2 in all for two points and a long drag on a graph, and none while typing, scrolling or idle.

**The second cut, `e8004ab9`:** the audit reads it right, **take, on the owner's yes** (15:27); the full suite is in, with 0 fail (top of this page). Its browser check on the whole ruled order (tree `8d23f7e31d43`), in CI's fonts: 12 of 12. The new browser check is in no workflow. Chromium only.

### What a student sees change

- **A:** in the dark theme "Incorrect — review below" can be read: 8.89 to 1, was 1.34.
- **B:** on a phone, either way up, and a tablet held upright, the page stops while the verdict is still on the screen. No new words. Touching the solution of a closed question that was opened again no longer makes the page jump (the audit's change).
- **B2:** the page goes to the solution as today, and the strip that stays in sight says how the question ended.

![Main, B and B2 at 390, after a graph closed on its third miss](polish-row-167/verdict-b-or-b2.jpg)

### The words B2 would add, for the owner

| How the question ended | The strip says today | With B2 |
| --- | --- | --- |
| Right | Question complete | Question complete **Correct** |
| Wrong on the last try | This question is closed | This question is closed **Incorrect** |
| Wrong on the last try, half credit or more | This question is closed | This question is closed **Almost** |
| Tries left, results held, section locked, or closed with nothing graded | as it is | as it is, nothing added |

### What each costs

- **B:** the solution is further away. After a short question at 390 its first lines still show; at 360 it starts just under the screen; after a graph it is about 950 pixels below the verdict, two or three screens.
- **B2:** three words in a new place, and it does not name the solution. A student with the reduced-clutter support gets nothing from it (below). A question closed with nothing graded still says "Incorrect" in the first row of the work, as on main; I found that while testing and changed nothing there.

### Where the verdict is when the page stops

| Screen | Main, short question | Main, after a graph | B, both | B2, both |
| --- | --- | --- | --- | --- |
| 390, 360, 844 by 390, 768 by 1024 | off the top | off the top | on the screen | the strip is on the screen |
| 1024 by 768 (touch and mouse), 1366 by 768, 820 by 1180 | on the screen | **off the top** | the same as main, to the pixel | after a graph the strip is off the top too |

**A student with the reduced-clutter support, on a phone.** Every student marked for inclusion has it. The strip is never drawn for them. When a question closes on a miss today, "Incorrect" and "That was your last try" are both off the top at 390 and 360, so nothing on the screen says how it ended. **B covers them:** both lines are on the screen. **B2 does not:** they see what they see today.

### Laptops: patch C

In the real app, on the last miss. "Hidden" means that "Incorrect — review below" (or "Almost") is off the screen or behind a bar.

| How it closed | 1024 by 768 | 1366 by 768 | 1366 by 633 | 820 by 1180 | With C |
| --- | --- | --- | --- | --- | --- |
| Short choice question | in sight | in sight | **hidden** | in sight | in sight at all four |
| Graph, on the page | **hidden** | **hidden** | **hidden** | **hidden** | in sight at all four |
| Graph, in Work View (it closes itself) | in sight | in sight | in sight | **hidden** | in sight at all four |
| Table | **hidden** | **hidden** | **hidden** | **hidden** | in sight at all four |

![Main and C at 1366 by 768, after a graph closed on its third miss](polish-row-167/verdict-laptop.jpg)

- **What a student sees change:** where the verdict would go off the screen, the page stops at the verdict. Where it is in sight today, it is at the same place, to the pixel.
- **The cost:** after a graph or a table, "That was your last try" and the solution are below the screen. On main that line is in sight.
- **The audit's view:** leave the laptop as it is unless the owner chooses C. Main stops at the student's work with "That was your last try. The worked solution is below" in sight, which the audit calls a sensible place. At 1366 by 633 C pushes that line off even after a short question.
- **Not changed:** a miss with tries left, a right answer, a phone, a tablet held upright, and every word.
- **How:** a new file, `src/platform/student/closedVerdictReveal.js`, called from `QuestionEngine.jsx` right after today's reveal. `attemptResultsReveal.js` is not touched: the question screen lane holds it.
- **With that lane's `CORRECT-KEEPS-THE-WORK` (`2b894445`):** clean in both orders, the same tree each way, and all 16 laptop checks pass with both on.
- **A correction:** I first gave the table as in sight at 820 by 1180. That was a separate test page; in the real app it is hidden there.

#### The owner's choice for laptops: today, C, or a third option

![Today, C and the third option at 1366 by 768, after a graph closed on its third miss](polish-row-167/laptop-three-choices.jpg)

**The third option is now patch L, `VERDICT-IN-THE-LAST-TRY-LINE`, held, instead of C.** The page stops where it stops today. The line it stops at says the verdict first, in the words the page already uses:

- "**Incorrect.** That was your last try (3 in all). The worked solution is below."
- "**Almost.** That was your last try (3 in all). The worked solution is below." (half credit or more)
- With one try: "**Incorrect.** That was your only try. The worked solution is below."

| At the four sizes, after a choice, a graph, Work View closing and a table | Verdict word on the screen | "The worked solution is below" on the screen |
| --- | --- | --- |
| Today | 6 of 16 | 13 of 16 |
| C | 16 of 16 | 3 of 16 |
| Third option | 16 of 16 | 13 of 16 |

- **After Work View closes** the page rests at the top, so the verdict is seen in its usual place and the last-try line is below. The other 12 show it in the line.
- **After a short question** the word is on the screen twice, except at 1366 by 633.
- **Reduced clutter keeps it.** The line is in the solution card, not the strip. Checked on a laptop at all four sizes, after a graph, Work View and a table.
- **On a phone it does not replace B:** after a graph the line is off the top at 390 and 360.
- **Nothing is added** when a question closed with nothing graded, when a try is left, or when a closed question is opened again. "Almost" goes by the same rule as the row above the work. A screen reader hears the word once, with the line.
- **My Math Path and Recovery practice are left as they are.** They send a sentence of their own to that place, and Recovery's starts "Not quite." So on a laptop My Math Path does not gain the word.
- **New Spanish words, for the owner to check:** "Incorrecto." for "Incorrect." and "Casi." for "Almost." No place was found where a student is shown this line translated today.
- **A question for the owner:** after a short question, should the word show once or is twice fine? Once would mean leaving it out of the line while the row above the work is in sight, so the line's words would depend on the screen's size. As cut, it shows twice.
- **Counts:** one run each in CI's fonts: today on `0d0883f236ff`, C on `2e9ff54b9`, L on `474dd9eef5ed`. Work View comes to rest at one of two places, so today's count is 6 or 7.

![L with the reduced-clutter support, and after a short question](polish-row-167/last-try-line.jpg)

| Check on L, its FIRST cut (the re-cut is being checked) | Result |
| --- | --- |
| `closedVerdictInSight.mjs --laptop=line`, new mode, in the real app on `c9734b4b6` | 140 of 140 pass with L; 106 of 140 red on main; 148 of 148 with A, B and L, which adds a phone at 390 and 360 |
| New platform test | 6 pass; 8 of 8 planted faults red, again on the fourth cut |
| Ledger, first load | Exit 0; 0 bytes, no file changed |

![The third option at all four sizes](polish-row-167/laptop-third-option-all.jpg)

| Check on C | Result |
| --- | --- |
| `tests/browser/teacherWorkflow/closedVerdictInSight.mjs`, new, in the real app | 10 of 16 red on main, 16 of 16 pass with C |
| The same at 390 and 360, with a student who has the reduced-clutter support | Main: no verdict for either student. With B: both students have it. With B2: the strip says it for the first; the second still has none, and the check says so by name |
| New platform test | 9 pass; 10 of 10 planted faults red |
| Ledger, first load | Exit 0; 0 bytes, no file changed |

**The new browser check is in no workflow.** Adding it is the integrator's, under `.github/`. Chromium only.

### What ran

| Check | A | B | B2 |
| --- | --- | --- | --- |
| `tests/browser/closedVerdictChip.mjs`, which CI runs, extended | Red on main in dark, green with it | 23 red on main, 138 of 138 with it: 390 and 360 light and dark, 844 by 390, 768 by 1024, 1024 and 1366 | 6 red on main, 110 of 110 with it |
| New platform test | 1 pass | 6 pass | 5 pass |
| Planted faults | 3 of 3 red | 6 of 6 red in the platform test; the touch line taken out is red in the browser check at every phone and tablet size | 9 of 9 red in the platform test |
| Ledger against main | Exit 0 | Exit 0 | Exit 0 |
| First load by content | 0 bytes; no file changed | The same | The same |
| Contrast of the new words | | | 5.24 to 1 or better, light and dark |

**Chromium only.** That B's stop ends the smooth scroll the submit began has not been seen in Safari or Firefox.

**Full platform suite with A and B**, on the eight landing files and my two phone patches (tree `b5b848fc51824644a414c2a28d1b8e0477a071c9`), finished 09:28 UTC, 23 December: **22,270 run, 22,268 pass, 0 fail, 2 skipped**, in 24 parts, each exit 0. The two skipped are the Teams grade tests, as before.

**The same with A and B2** (tree `3eda387a6c415aba2af3b737c2d744a0e998b2fe`), finished 09:59 UTC: **22,269 run, 22,267 pass, 0 fail, 2 skipped**, in 24 parts, each exit 0.

**The same with A, B and C** (tree `129eb9981db4e93880115b5dcd0e2349a6a8c7fc`), finished 10:32 UTC: **22,279 run, 22,277 pass, 0 fail, 2 skipped**, in 24 parts, each exit 0.

**`closedVerdictChip.mjs` in CI:** B's longer check adds a little over a minute. Its job has a 30 minute limit and took 19 to 22 in the last three successful runs (October).

### Where they meet other patches

- **B has a second file, `src/components/student/MobileViewportContainer.jsx`, one line at 310.** The student view question frame lane's `05-A` also changes that file, 200 lines lower, at 510. No line is shared. Both add its ledger record, `docs/plans/switch-ledger/src/components/student/MobileViewportContainer.jsx.json`, which the second to land must re-make.
- **After the eight landing files and my two phone patches,** A and B go on in either order (tree `b5b848fc51824644a414c2a28d1b8e0477a071c9`). A and B2 clash only in the ledger record `docs/plans/switch-ledger/src/QuestionEngine.jsx.json`; re-made, the tree is `3eda387a6c415aba2af3b737c2d744a0e998b2fe`.
- **Tried in both orders on main** with #923, `COMBINED-NINETEEN`, `ROW-23-ONE-CONTINUE`, `FOCUS-ON-ONE-BOX`, `NO-STAMP-OVER-ANSWER`, `TEST-TOOL-DIRECTIONS-NAMED` and `A11Y-I-ANSWER-BOX`. **B goes on clean every time.** A and B2 clash only in that `QuestionEngine` record, and B2 not at all with `FOCUS-ON-ONE-BOX`.
- **#925, `COMBINED-FOURTEEN` and `-FIFTEEN`** do not go on this main by themselves. On top of B or B2 they clash only in ledger records.
- **C** goes on clean with B and with `FOCUS-ON-ONE-BOX`. With A, B2 and the others above it clashes only in ledger records. On the landing set after A and B, with that record re-made, the tree is `129eb9981db4e93880115b5dcd0e2349a6a8c7fc`.
- **Not tried:** accessibility groups 2 and 3 and `A11Y-Q-DECLUTTER`, which need patches of their own first.

## The same fault on other screens: who holds the file

Looked up on 23 December in every lane's patch files and status pages and in the open pull requests. **None is free, so none is cut here.** The same method would cure each.

| Screen and table | File that draws it | Held by |
| --- | --- | --- |
| Secure Exams, Test progress by student | `src/components/teacher/TestCycleControls.jsx:849` | teacher data (`TEST-CHECKS-FOLD`, in landing file 04; `TEST-CHECKS-WORDS`); classroom faults (`ITA-secure-test-item-analysis`); student Chromebook day (`LATE-TEST-ANSWERS-2-TEACHER-ROW`) |
| Secure Exams, live proctor monitor | `src/components/assessment/ProctorLiveMonitor.jsx:48` | teacher data (`SECURE-EXAMS-BUTTONS`, in landing file 04; `PROCTOR-MONITOR-WORDS`); grades 6 to 8 tools (`proctor-submit-asks`) |
| Class & Bell Schedule, Course & rigor by class | `src/components/teacher/ClassCourseSettings.jsx:15` | polish top twenty (`course-table-says-what-it-does`); demo evidence screens (`HONORS-MIX-READS-SECTIONS`) |
| Analytics, strand table | `src/components/analytics/DistrictAnalyticsView.jsx:8` | teacher data (`ANALYTICS-FITS-THE-CLASS`, in landing file 01; `ANALYTICS-WORDS`); coordinator reports (`EV-1`) |
| Students | `src/components/teacher/StudentsRoster.jsx:352` | pull request #925; teacher data (in landing file 01; `STUDENTS-INTRO-WORDS`); polish fixes; coordinator reports (`EV-1`); teacher first hour (form F) |
| TEKS & Mastery, matrix | `src/TexasStandardsDashboard.jsx:394` | teacher data (in landing file 01; `TEKS-WORDS`) |
| Weekly Path, goals by student | `src/components/teacher/WeeklyPathControls.jsx:260` | goal setting (`WEEKLY-PATH-PRACTICE-EXISTS`); polish fixes (`WEEKLY-PATH-WEEK`); teacher first hour (`weekly-path-no-class-words`) |

## Polish notes

Walked on main `e9327740c`, today's teacher view, at 390 by 844 and 360 by 740: the first screen of each of the 22 pages in the side menu and of the four classes. No page scrolls sideways itself.

![Students, Weekly Path, TEKS & Mastery, Analytics, Secure Exams, Class & Bell Schedule at 360](polish-row-167/other-pages-360.jpg)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| New student view, an open question, 820 by 1180 with the browser's own text at 150% (found by the audit) | "Classwork, Question 3 of 4" still runs under the Previous button, as it does without the sixth patch. The new view is then in its phone layout, which that patch leaves alone, and the phone rules in `App.css` stop at 768 pixels. **Cured by the worksheet lane's `NEW-VIEW-SAYS-WHERE-AT-LARGER-TEXT`,** which goes on top | yes | student | `studentNext.css`, `App.css` | the plain test school |
| New student view, an open question, a tablet held upright, or a small laptop with larger text | "Classwork, Question 3 of 4" at the top is under the Previous button. **Cured by `NEW-VIEW-SAYS-WHERE-ON-A-QUESTION`** | yes | student, visitor | `studentNext.css` | the plain test school |
| Class & Bell Schedule, on a phone: the bell times | Start and end times are off the right edge. **Cured by `BELL-SCHEDULE-PHONE`, held** | yes | teacher | `ClassScheduleSettings.jsx:32` | the plain test school |
| Class & Bell Schedule, on a phone: Course & rigor by class | Each class's course level is off the right edge | yes | teacher | `ClassCourseSettings.jsx:16` (held by the polish top twenty lane) | the plain test school |
| Students, on a phone | Mastery is cut, and Supports, Math Path and Open are off the edge. The student's name opens the same page and is in reach | yes | teacher | `StudentsRoster.jsx` (held by pull request #925 and the teacher data lane) | the plain test school |
| Weekly Path, on a phone | The weekly goals table is cut after "Complete" | yes | teacher | `WeeklyPathControls.jsx:260` (held, see above) | the plain test school |
| TEKS & Mastery, on a phone | The matrix shows only the students' names; every figure is off the edge | yes | teacher | `TexasStandardsDashboard.jsx` (held by the teacher data lane) | the plain test school |
| Analytics, on a phone | The strand table's figures are off the edge | yes | teacher | `src/components/analytics/DistrictAnalyticsView.jsx:8` (held, see above) | the plain test school |
| Secure Exams, on a phone | The Test progress and proctor tables are cut. With no rows, even "No students are assigned this Test Cycle yet" is cut | yes | teacher | `TestCycleControls.jsx:849`, `ProctorLiveMonitor.jsx:48` (held, see above) | the test school with `innerScreens=1` |
| Action Center, Status "Completed" | A finished retest is never listed, though finished follow-ups and check-ins are | no | teacher | `src/platform/teacher/teacherActionCenter.js`, the retest rows' `actionRequired` filter | a made-up finished retest |

### Screens without a table of their own

Walked on main `2e9ff54b9`, today's teacher view, at 360, 390 and 768: Home, its live room (Room, Walkthrough, Attention), a class page and its lesson drawer, Assignments with its action menu and Create and Assign, the four steps of the review before assigning, and Parent Contacts. **No button, box or link is off the screen, covered or out of reach at any of the three.** The first screen of each only, with nothing pressed further. These are cut or crowded:

![The live room, the review's Delivery step and Parent Contacts at 360](polish-row-167/no-table-screens-360.jpg)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Review before assigning, Delivery, on a phone | The "Adaptive preview by question" table is cut at "Developing": 294 of 620 pixels show, and nothing says it scrolls. The same fault as row 167 | yes | teacher | `src/components/teacher/AdaptivePreview.jsx:66` (held by pull requests #925 and #928) | a lesson file from the repository |
| Home, the live room, a student's tile, at 360, 390 and 768 | The lesson's name is cut to "Systems of Equations…", so Lesson 2 and Lesson 3 read the same | yes | teacher | `src/components/teacher/LiveClassMonitor.jsx:263` (held by pull request #926) | the test school with a full class |
| Review before assigning, every step, on a phone | The assignment's name is cut in the blue bar, and the file's name after it does not show | no | teacher | `src/components/teacher/LessonPreflightModal.jsx:2680` (held by pull requests #901, #923, #926 and #928) | a lesson file from the repository |
| Review before assigning, every step, on a phone | The bar at the foot, with two sentences and two buttons, takes about a quarter of a 740 pixel screen, so little of the review shows at once | no | teacher | the same file | the same |
| Parent Contacts, Record contact, at 360 | The two date boxes stick out of their card's right edge by 3 pixels | yes | teacher | `src/components/teacher/ParentContactCenter.jsx:161` (`PARENT-CONTACTS-FORM`, in landing file 04, changes this form; not checked whether it cures this) | the plain test school |

### Sign-in, the student's screens and Administration

Walked on main `2e9ff54b9`, today's student view, at 360, 390 and 768, at 390 in dark, and at 390 with the browser's text at 200%. **Ranked, worst first.** Sign-in was on the real app with the emulators; the rest in the plain test school. Chromium only, with no on-screen keyboard: on a real phone less of each page shows.

![1. the verdict in dark; 2. the verdict gone at 360; 3. the sign-in error gone at 360; 4. the teacher's form pushed off; 5. a class's roster pushed off](polish-row-167/walk-student-signin-admin-1.jpg)

![6. a question at 360; 7. the calculator at 390 and with text at 200%; 8. the graph's instruction; 9. grade details](polish-row-167/walk-student-signin-admin-2.jpg)

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| **1.** A question, wrong on the last try, in dark mode | "Incorrect — review below" is pale pink on pale pink and cannot be read (contrast 1.4). Its background is a fixed light colour. "Almost" is built the same way (read in the code) | yes | student, visitor | `src/QuestionEngine.jsx:4073` (file held by pull requests #923 and #925 and the accessibility lane; none of the patch files I searched changes this line) | a choice question with one try |
| **2.** The same, on a phone, light or dark | The page moves down to the solution, so "Incorrect" is out of sight above the work at 390 and 360 (and at 768 upright: seen later). The first thing seen is "This question is closed" | yes | student, visitor | the same | the same |
| **3.** Sign-in, "First time here?", PINs that differ or a wrong class code, at 360 or with text at 200% | The message is above the screen, so pressing "Set my PIN and sign in" seems to do nothing. At 200% every message I tried is out of sight. The same fault as P50 on a short laptop | yes | student, teacher | `src/LoginScreen.jsx`; pull request #928 scrolls to the error (read, not run). It does not do so for the notices, such as "First time here? Enter your class code" | the made-up class |
| **4.** Sign-in, teacher, "Reset password" with a long email, text at 200% on a phone | The sentence repeats the email, which does not wrap. The whole form is pushed off the right edge and cut | no | teacher | `src/LoginScreen.css:475` (pull request #928 changes the page, not this rule that I saw) | an invented address of 26 letters |
| **5.** Administration, Classes & rosters, a class's list, text at 200% on a phone | The card is wider than the screen: teacher's name, "Move to" and "Remove from class" are cut at the right, and the page does not scroll sideways | no | administrator | `src/components/admin/ClassesAdmin.jsx` (held by polish fixes, polish top twenty, first release readiness and district roles) | a class of 6 |
| **6.** Any question at 360 | "Show progress" drops to a row of its own. With the task and the tools, about 400 of 740 pixels are left for the work. Seen before in the new view only | yes | student | `src/app/student/assignmentWorkspaceView.jsx` (the integrator's file) | four question kinds |
| **7.** A question on a phone, Calculator open | It covers the answer box and most of the number keys. With text at 200% it covers nearly all the work and part of the task. It has a handle to move it | no | student | `src/components/CalculatorPanel.jsx` (held by classroom faults and the two student view frame lanes) | the same |
| **8.** A graph question, text at 200% on a phone | The instruction is a tall blue oval, with "0/2" run up against its words and its edge. The graph starts below the middle of the screen | no | student | `src/tools/graphing2/Graphing2.jsx:83` (file held by the accessibility, blank submit, grades 6 to 8 tools and question screen polish lanes) | "Graph the line y = −2x + 3" |
| **9.** Grades, a lesson's details, text at 200% on a phone | "CLASSWORK" sticks out of its box | no | student | `src/components/student/StudentAssignmentResult.jsx` (held by pull request #937 and the accessibility lane) | a closed lesson |
| **10.** Buttons under 44 pixels high on a phone | Sign-in: "First time here?", "Reset password" and "Back to Google" are 35. Administration: "Teacher View" is 27, "Log Out" 35, its tabs 40, and most buttons 38 to 42. The calculator's keys are 42 | no | student, teacher, administrator | the files above | none needed |
| **11.** Any student page, text at 200% on a phone | The student's name is cut to "Harper D…" and the period does not show | no | student | `src/components/student/StudentIdentityBar.jsx` (held by the accessibility lane) | an invented student |

**Clean at every size walked:** Home, Assignments (its search was opened on phones only), Grades and "How this grade is figured", and My Math Path's five tabs, but for rows 9 and 11 and those other lanes already hold. Nothing on them is off the screen, covered or scrolls the page sideways. On sign-in, a wrong PIN shows its message at 390, up to "Too many incorrect PINs".

**Not reached:** a My Math Path question (the test school did not open a session); the result of a table question, which needs all four of its steps; "Connect your account" after Google; the graph and table with an answer marked right; sign-in in Safari.
